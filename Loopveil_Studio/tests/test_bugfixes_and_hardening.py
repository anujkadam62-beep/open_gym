"""Comprehensive regression & Playwright E2E suite covering BUG-001..BUG-012,
access-control hardening, billing idempotency, leaderboard, and recovery."""
import http.cookiejar
import json
import os
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import unittest
import uuid
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit
from urllib.request import HTTPCookieProcessor, Request, build_opener

from playwright.sync_api import expect, sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = REPO_ROOT / "loopveil-backend"
STUDIO_DIR = REPO_ROOT / "Loopveil_Studio"
sys.path.insert(0, str(BACKEND_DIR))
import app_access  # noqa: E402
import crm_service  # noqa: E402
import migrations  # noqa: E402
import server as lv_server  # noqa: E402


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_http(url, timeout_s=25.0):
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        try:
            with build_opener().open(url, timeout=2) as resp:
                if resp.status < 500:
                    return
        except Exception:
            pass
        time.sleep(0.2)
    raise RuntimeError(f"Timed out waiting for {url}")


class HttpClient:
    def __init__(self, base_url, origin=None):
        self.base_url = base_url.rstrip("/")
        self.origin = origin or self.base_url
        self.cj = http.cookiejar.CookieJar()
        self.opener = build_opener(HTTPCookieProcessor(self.cj))

    def req(self, method, path, body=None, expected=None, headers=None):
        hdrs = {"Origin": self.origin, "Referer": self.origin + "/"}
        if method.upper() not in ("GET", "HEAD", "OPTIONS"):
            csrf = next((c.value for c in self.cj if c.name == "lv_csrf"), "")
            if csrf:
                hdrs["X-CSRF-Token"] = csrf
        if headers:
            hdrs.update(headers)
        data = None
        if body is not None:
            hdrs.setdefault("Content-Type", "application/json")
            data = json.dumps(body).encode("utf-8")
        request = Request(self.base_url + path, data=data, headers=hdrs, method=method)
        try:
            resp = self.opener.open(request, timeout=10)
        except HTTPError as err:
            resp = err
        with resp:
            raw = resp.read().decode("utf-8")
            parsed = json.loads(raw) if raw.strip().startswith(("{", "[")) else raw
            if expected is not None and resp.code != expected:
                raise AssertionError(f"{method} {path}: expected {expected}, got {resp.code} ({parsed})")
            return resp.code, parsed


class BugfixesAndHardeningTest(unittest.TestCase):
    def _boot_stack(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="lv_hardening_"))
        self.addCleanup(lambda: shutil.rmtree(self.tmp, ignore_errors=True))
        self.lv_data = self.tmp / "lv_data"
        self.og_data = self.tmp / "og_data"
        self.lv_data.mkdir()
        self.og_data.mkdir()
        self.db_path = self.lv_data / "loopveil.db"

        self.gw_port = free_port()
        self.studio_port = free_port()
        self.og_port = free_port()
        self.crm_port = free_port()

        self.env = os.environ.copy()
        self.env.update({
            "LOOPVEIL_DB": str(self.db_path),
            "DATA_DIR": str(self.og_data),
            "LOOPVEIL_MASTER_KEY": "hardening-master-key-0123456789abcdef01",
            "LOOPVEIL_GATEWAY_HOST": "127.0.0.1",
            "LOOPVEIL_GATEWAY_PORT": str(self.gw_port),
            "LOOPVEIL_OPENGYM_JOIN_URL": f"http://127.0.0.1:{self.og_port}/gym-link",
            "LOOPVEIL_PUBLIC_ORIGIN": f"http://127.0.0.1:{self.studio_port}",
            "LOOPVEIL_CRM_ORIGIN": f"http://127.0.0.1:{self.crm_port}",
            "LOOPVEIL_HTTPS": "0",
            "ORIGIN": f"http://127.0.0.1:{self.og_port}",
            "RP_ID": "127.0.0.1",
            "PASSWORD_LOGIN": "on",
            "TRAINERS": "on",
            "LOOPVEIL_POLL_MS": "0",
        })

        subprocess.run(
            [sys.executable, str(BACKEND_DIR / "server.py"), "--init-operator"],
            env=self.env,
            input="Loopveil Ops\nops@loopveil.local\nOperatorPass#2026\n",
            text=True,
            check=True,
            capture_output=True,
        )

        self.procs = []
        self._start_servers()
        self.addCleanup(self._stop_servers)

    def _start_servers(self):
        self.procs = [
            subprocess.Popen(
                [sys.executable, "-u", str(BACKEND_DIR / "gateway.py"), "--host", "127.0.0.1", "--port", str(self.gw_port)],
                cwd=str(REPO_ROOT),
                env=self.env,
            ),
            subprocess.Popen(
                [sys.executable, "-u", str(STUDIO_DIR / "serve_web.py"), "--host", "127.0.0.1", "--port", str(self.studio_port), "--api", f"http://127.0.0.1:{self.gw_port}"],
                cwd=str(REPO_ROOT),
                env=self.env,
            ),
            subprocess.Popen(
                [sys.executable, "-u", str(BACKEND_DIR / "serve_opengym.py"), "--host", "127.0.0.1", "--port", str(self.og_port), "--api", f"http://127.0.0.1:{self.gw_port}"],
                cwd=str(REPO_ROOT),
                env=self.env,
            ),
            subprocess.Popen(
                [sys.executable, "-u", str(REPO_ROOT / "Loopveil_CRM" / "serve_crm.py"), "--host", "127.0.0.1", "--port", str(self.crm_port), "--gateway-host", "127.0.0.1", "--gateway-port", str(self.gw_port)],
                cwd=str(REPO_ROOT),
                env=self.env,
            ),
        ]
        wait_http(f"http://127.0.0.1:{self.gw_port}/api/public/gyms")
        wait_http(f"http://127.0.0.1:{self.studio_port}/")
        wait_http(f"http://127.0.0.1:{self.og_port}/")
        wait_http(f"http://127.0.0.1:{self.crm_port}/")

    def _stop_servers(self):
        for p in reversed(getattr(self, "procs", [])):
            if p.poll() is None:
                p.terminate()
        for p in reversed(getattr(self, "procs", [])):
            try:
                p.wait(timeout=5)
            except Exception:
                p.kill()
        self.procs = []

    def test_crm_billing_idempotency_upgrades_and_excess_credit(self):
        self._boot_stack()
        crm = HttpClient(f"http://127.0.0.1:{self.crm_port}")
        crm.req("POST", "/api/crm/login", {"email": "ops@loopveil.local", "password": "OperatorPass#2026"}, expected=200)

        # Create App Only gym -> Setup 9,000 + Monthly 1,250 = Rs 10,250 charged.
        _, created = crm.req("POST", "/api/crm/gyms/create", {
            "name": "Apex Iron", "slug": "apexiron", "pack": "App Only",
            "owner_name": "Vikram", "owner_email": "vikram@apex.local",
            "owner_password": "OwnerPass#2026", "timezone": "Asia/Kolkata",
        }, expected=200)
        gid = created["gym"]["id"]
        fin0 = created["gym"]["finance"]
        self.assertEqual(created["gym"]["setup_fee"], 900000)
        self.assertEqual(created["gym"]["monthly_fee"], 125000)
        self.assertEqual(fin0["total_charged"], 1025000)
        self.assertEqual(fin0["outstanding"], 1025000)
        self.assertEqual(fin0["advance_credit"], 0)

        # BUG-006: Saving unchanged subscription (even with charge_recurring=True for same period) MUST NOT duplicate charges.
        sub_start = created["gym"]["sub_start"]
        sub_end = created["gym"]["sub_end"]
        _, res_same = crm.req("POST", "/api/crm/gyms/subscription", {
            "gym_id": gid, "pack": "App Only", "sub_start": sub_start, "sub_end": sub_end,
            "setup_fee": 9000, "monthly_fee": 1250, "charge_recurring": True, "notes": "Metadata tweak",
        }, expected=200)
        self.assertEqual(res_same["gym"]["finance"]["total_charged"], 1025000)
        self.assertEqual(len(res_same["gym"]["charges"]), 2)

        # BUG-007: Upgrading App Only -> App + CRM loads Rs 2,000 monthly fee & adds only mid-cycle diff (Rs 750) without double setup.
        _, res_up = crm.req("POST", "/api/crm/gyms/subscription", {
            "gym_id": gid, "pack": "App + CRM", "sub_start": sub_start, "sub_end": sub_end,
            "charge_upgrade_diff": True, "notes": "Mid-cycle upgrade",
        }, expected=200)
        g_up = res_up["gym"]
        self.assertEqual(g_up["pack"], "App + CRM")
        self.assertEqual(g_up["monthly_fee"], 200000)
        self.assertEqual(g_up["finance"]["total_charged"], 1100000)  # 9000 + 1250 + 750 = Rs 11,000

        # Idempotency check on manual charge + void historical duplicate + custom pricing retention.
        _, c_res1 = crm.req("POST", "/api/crm/gyms/charge", {
            "gym_id": gid, "kind": "addon", "amount": "500", "description": "SMS Pack", "idempotency_key": "chg-idem-1",
        }, expected=200)
        _, c_res2 = crm.req("POST", "/api/crm/gyms/charge", {
            "gym_id": gid, "kind": "addon", "amount": "500", "description": "SMS Pack", "idempotency_key": "chg-idem-1",
        }, expected=200)
        self.assertTrue(c_res2.get("duplicate"))
        self.assertEqual(c_res2["gym"]["finance"]["total_charged"], 1150000)  # Rs 11,500

        # BUG-012: Excess payment of Rs 1,00,000 against Rs 11,500 -> Due = 0, Advance Credit = Rs 88,500.
        _, p_res1 = crm.req("POST", "/api/crm/gyms/payment", {
            "gym_id": gid, "kind": "recurring", "method": "Bank", "amount": "100000", "note": "Bulk advance", "idempotency_key": "pay-idem-1",
        }, expected=200)
        _, p_res2 = crm.req("POST", "/api/crm/gyms/payment", {
            "gym_id": gid, "kind": "recurring", "method": "Bank", "amount": "100000", "note": "Bulk advance", "idempotency_key": "pay-idem-1",
        }, expected=200)
        self.assertTrue(p_res2.get("duplicate"))
        fin_ex = p_res2["gym"]["finance"]
        self.assertEqual(fin_ex["total_charged"], 1150000)
        self.assertEqual(fin_ex["total_paid"], 10000000)
        self.assertEqual(fin_ex["outstanding"], 0)
        self.assertEqual(fin_ex["advance_credit"], 8850000)

        # Void a charge & refund partial excess -> audit preserved and balances reconcile.
        addon_id = next(ch["id"] for ch in p_res2["gym"]["charges"] if ch["kind"] == "addon")
        _, v_res = crm.req("POST", "/api/crm/gyms/charge-void", {
            "gym_id": gid, "charge_id": addon_id, "reason": "Waived addon",
        }, expected=200)
        self.assertEqual(v_res["gym"]["finance"]["total_charged"], 1100000)
        self.assertEqual(v_res["gym"]["finance"]["advance_credit"], 8900000)

        # Custom negotiated price preservation across save.
        _, cust_res = crm.req("POST", "/api/crm/gyms/subscription", {
            "gym_id": gid, "pack": "App + CRM", "sub_start": sub_start, "sub_end": sub_end,
            "monthly_fee": 1800, "custom_pricing": True, "notes": "Negotiated",
        }, expected=200)
        self.assertEqual(cust_res["gym"]["monthly_fee"], 180000)
        self.assertTrue(cust_res["gym"]["custom_pricing"])

        # Layer A gym suspension blocks Studio login/workspace access until reactivated.
        studio = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        studio.req("POST", "/api/login", {"email": "vikram@apex.local", "password": "OwnerPass#2026"}, expected=200)
        crm.req("POST", "/api/crm/gyms/update", {"gym_id": gid, "enabled": False}, expected=200)
        _, ws_susp = studio.req("GET", "/api/workspace", expected=200)
        self.assertFalse(ws_susp["crm"])
        crm.req("POST", "/api/crm/gyms/update", {"gym_id": gid, "enabled": True}, expected=200)
        _, ws_act = studio.req("GET", "/api/workspace", expected=200)
        self.assertTrue(ws_act["crm"])

    def test_auto_overdue_expiry_partial_and_manual_revocation_precedence(self):
        tmp = Path(tempfile.mkdtemp(prefix="lv_policy_db_"))
        self.addCleanup(lambda: shutil.rmtree(tmp, ignore_errors=True))
        db_path = tmp / "policy.db"
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        conn.executescript(lv_server.SCHEMA)
        migrations.migrate(conn)
        conn.commit()
        try:
            now_iso = "2026-12-10T10:00:00Z"
            gym_id = "gym_pol_1"
            owner_id = "usr_owner_1"
            conn.execute("INSERT INTO gyms(id,name,slug,accent,location,phone,email,timezone,pack,sub_start,sub_end,enabled,created) VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?)",
                         (gym_id, "Policy Gym", "policygym", "#0762DA", "Pune", "9000000000", "o@pol.local", "Asia/Kolkata", "App + CRM", "2026-12-01", "2027-01-01", now_iso))
            conn.execute("INSERT INTO users(id,gym_id,name,email,pass,role,active,created,email_verified_at) VALUES (?,?,?,?,?,'owner',1,?,?)",
                         (owner_id, gym_id, "Owner", "o@pol.local", "hash", now_iso, now_iso))
            conn.execute("""INSERT INTO gym_policies(gym_id,auto_restrict_overdue,payment_grace_days,allow_partial_payment,
                            auto_restore_on_payment,auto_restrict_expired,expiry_access_policy,expiry_grace_days,
                            auto_restore_on_renewal,allow_no_membership_access)
                            VALUES (?,1,3,0,1,1,'grace_period',2,1,0)""", (gym_id,))
            conn.execute("INSERT INTO gym_integrations(gym_id,workspace_id,provisioned_at) VALUES (?,?,?)", (gym_id, "ws_pol_1", now_iso))
            conn.execute("INSERT INTO plans(id,gym_id,name,days,fee,active) VALUES ('plan_m',?,'Monthly',30,200000,1)", (gym_id,))
            conn.execute("INSERT INTO members(id,gym_id,member_code,name,phone,created,archived) VALUES ('mem_1',?,'LV0001','Kiran','9111111111',?,0)", (gym_id, now_iso))
            conn.execute("""INSERT INTO app_account_links(member_id,gym_id,account_id,active,linked_at,status,approval_method,approved_at)
                            VALUES ('mem_1',?,'acc_kiran',1,?,'enabled','invite',?)""", (gym_id, now_iso, now_iso))
            gym_row = dict(conn.execute("SELECT * FROM gyms WHERE id=?", (gym_id,)).fetchone())
            map_row = dict(conn.execute("SELECT * FROM gym_integrations WHERE gym_id=?", (gym_id,)).fetchone())
            mem_row = dict(conn.execute("SELECT * FROM members WHERE id='mem_1'").fetchone())
            lnk_row = dict(conn.execute("SELECT * FROM app_account_links WHERE member_id='mem_1'").fetchone())
            acc_fn = lambda g: (True, True)

            # BUG-005: No membership term -> restricted with NO_ACTIVE_MEMBERSHIP.
            g0 = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_row, None, None, acc_fn, "2026-12-10")
            self.assertFalse(g0["allowed"])
            self.assertEqual(g0["reason_code"], "NO_ACTIVE_MEMBERSHIP")

            # Add active unpaid term due 2026-12-10 (grace = 3 days -> grace ends 2026-12-13).
            conn.execute("""INSERT INTO terms(id,gym_id,member_id,plan_id,name,start,end,fee,payment_due_date,created)
                            VALUES ('trm_1',?,'mem_1','plan_m','Monthly','2026-12-10','2027-01-08',200000,'2026-12-10',?)""", (gym_id, now_iso))
            conn.execute("INSERT INTO receipt_sequences(gym_id,year,next_number) VALUES (?,2026,1)", (gym_id,))

            g_grace = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_row, None, None, acc_fn, "2026-12-12")
            self.assertTrue(g_grace["allowed"])
            self.assertTrue(g_grace["in_grace_period"])

            g_overdue = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_row, None, None, acc_fn, "2026-12-14")
            self.assertFalse(g_overdue["allowed"])
            self.assertEqual(g_overdue["access_status"], "SUSPENDED_PAYMENT")

            # Partial payment with allow_partial_payment=0 leaves member restricted; full payment restores access!
            conn.execute("INSERT INTO payments(id,gym_id,term_id,member_id,amount,method,day,actor,created,receipt_no,prior_paid) VALUES ('pay_1',?,'trm_1','mem_1',100000,'UPI','2026-12-14',?,?, 'LV-2026-000001',0)", (gym_id, owner_id, now_iso))
            g_part = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_row, None, None, acc_fn, "2026-12-14")
            self.assertFalse(g_part["allowed"])
            self.assertEqual(g_part["access_status"], "SUSPENDED_PAYMENT")
            self.assertEqual(g_part["reason_code"], "PAYMENT_OVERDUE")

            # Enabling allow_partial_payment allows within active term.
            conn.execute("UPDATE gym_policies SET allow_partial_payment=1 WHERE gym_id=?", (gym_id,))
            g_part_ok = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_row, None, None, acc_fn, "2026-12-14")
            self.assertTrue(g_part_ok["allowed"])

            # Clear full payment, then test expiry grace (end=2027-01-08, grace=2 -> restricted 2027-01-11).
            conn.execute("INSERT INTO payments(id,gym_id,term_id,member_id,amount,method,day,actor,created,receipt_no,prior_paid) VALUES ('pay_2',?,'trm_1','mem_1',100000,'UPI','2026-12-14',?,?, 'LV-2026-000002',100000)", (gym_id, owner_id, now_iso))
            g_exp_grace = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_row, None, None, acc_fn, "2027-01-10")
            self.assertTrue(g_exp_grace["allowed"])
            g_exp = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_row, None, None, acc_fn, "2027-01-11")
            self.assertFalse(g_exp["allowed"])
            self.assertEqual(g_exp["access_status"], "SUSPENDED_MEMBERSHIP")

            # Renew term -> auto-restores!
            conn.execute("""INSERT INTO terms(id,gym_id,member_id,plan_id,name,start,end,fee,payment_due_date,created)
                            VALUES ('trm_2',?,'mem_1','plan_m','Monthly','2027-01-11','2027-02-09',200000,'2027-01-11',?)""", (gym_id, now_iso))
            g_ren = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_row, None, None, acc_fn, "2027-01-11")
            self.assertTrue(g_ren["allowed"])

            # Manual revocation MUST remain authoritative even after renewal/payment/gym toggle.
            conn.execute("UPDATE app_account_links SET active=0, status='revoked', status_reason='Owner manual block' WHERE gym_id=? AND member_id=?", (gym_id, "mem_1"))
            lnk_rev = dict(conn.execute("SELECT * FROM app_account_links WHERE member_id='mem_1'").fetchone())
            g_rev = app_access.evaluate_member_access(conn, gym_row, map_row, mem_row, lnk_rev, None, None, acc_fn, "2027-01-11")
            self.assertFalse(g_rev["allowed"])
            self.assertEqual(g_rev["access_status"], "REVOKED_MANUAL")
            conn.commit()
        finally:
            conn.close()

        # Verify background evaluator CLI (--evaluate-access) executes cleanly against the same isolated DB.
        ev_env = os.environ.copy()
        ev_env["LOOPVEIL_DB"] = str(db_path)
        ev_res = subprocess.run([sys.executable, str(BACKEND_DIR / "server.py"), "--evaluate-access"], env=ev_env, check=True, capture_output=True, text=True)
        ev_json = json.loads(ev_res.stdout.strip())
        self.assertGreaterEqual(ev_json.get("processed", 0), 1)

    def test_codespaces_forwarded_origin_headers(self):
        import serve_opengym
        hdrs = serve_opengym.restore_forwarded_headers({
            "Origin": "http://127.0.0.1:8081",
            "Host": "127.0.0.1:8081",
            "Referer": "https://supreme-rotary-8081.app.github.dev/gym/titangym",
            "Sec-Fetch-Site": "same-origin",
            "X-Forwarded-Host": "supreme-rotary-8081.app.github.dev",
            "X-Forwarded-Proto": "https",
        }, 8081)
        self.assertEqual(hdrs["Origin"], "https://supreme-rotary-8081.app.github.dev")
        self.assertEqual(hdrs["Host"], "supreme-rotary-8081.app.github.dev")

    def test_backup_zone_reconciliation_readonly(self):
        live_db = BACKEND_DIR / "data" / "loopveil.db"
        if not live_db.exists():
            self.skipTest("Live loopveil.db not present")
        tmp = Path(tempfile.mkdtemp(prefix="lv_zone_rec_"))
        self.addCleanup(lambda: shutil.rmtree(tmp, ignore_errors=True))
        copied = tmp / "loopveil.db"
        shutil.copy2(live_db, copied)
        conn = sqlite3.connect(copied)
        conn.row_factory = sqlite3.Row
        migrations.migrate(conn)
        conn.commit()
        try:
            summary = app_access.account_links_summary(conn, "NKmxcQTxC9AAF65X", lambda g: (True, True))
            self.assertTrue(any(l["workspace_id"] == "zone1" and l["member_code"] == "LV0001" for l in summary["links"]))
        finally:
            conn.close()

    def test_30step_browser_e2e_branding_leaderboard_revoke_restore_and_restart(self):
        self._boot_stack()
        crm = HttpClient(f"http://127.0.0.1:{self.crm_port}")
        crm.req("POST", "/api/crm/login", {"email": "ops@loopveil.local", "password": "OperatorPass#2026"}, expected=200)
        _, c_titan = crm.req("POST", "/api/crm/gyms/create", {
            "name": "Titan Gym", "slug": "titangym", "pack": "App + CRM", "accent": "#D97706",
            "owner_name": "Meera Nair", "owner_email": "meera@titan.local",
            "owner_password": "OwnerPass#2026", "phone": "+91 9822000011", "city": "Mumbai", "timezone": "Asia/Kolkata",
        }, expected=200)
        gid_titan = c_titan["gym"]["id"]
        _, c_other = crm.req("POST", "/api/crm/gyms/create", {
            "name": "Zen Dojo", "slug": "zendojo", "pack": "App + CRM", "accent": "#10B981",
            "owner_name": "Kabir", "owner_email": "kabir@zen.local",
            "owner_password": "OwnerPass#2026", "city": "Delhi", "timezone": "Asia/Kolkata",
        }, expected=200)

        owner_titan = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        owner_titan.req("POST", "/api/login", {"email": "meera@titan.local", "password": "OwnerPass#2026"}, expected=200)
        _, plan_t = owner_titan.req("POST", "/api/action", {"action": "plan", "request_id": uuid.uuid4().hex, "data": {"name": "Pro Monthly", "days": 30, "fee": "1800", "active": 1}}, expected=200)
        _, m_riya = owner_titan.req("POST", "/api/action", {"action": "member_add", "request_id": uuid.uuid4().hex, "data": {"name": "Riya Patel", "phone": "9820011111"}}, expected=200)
        _, m_karan = owner_titan.req("POST", "/api/action", {"action": "member_add", "request_id": uuid.uuid4().hex, "data": {"name": "Karan Shah", "phone": "9820022222"}}, expected=200)

        # BUG-005 & BUG-010: Check initial integration status is Awaiting first sync (last_sync NULL)
        _, ws_init = owner_titan.req("GET", "/api/workspace?view=settings", expected=200)
        self.assertIsNone(ws_init["integration"].get("last_sync"))

        # Activate & pay for Riya & Karan, and generate invites
        for mid in (m_riya["id"], m_karan["id"]):
            _, term_r = owner_titan.req("POST", "/api/action", {"action": "term", "request_id": uuid.uuid4().hex, "data": {"member_id": mid, "plan_id": plan_t["id"], "fee": "1800"}}, expected=200)
            owner_titan.req("POST", "/api/action", {"action": "payment", "request_id": uuid.uuid4().hex, "data": {"term_id": term_r["id"], "amount": "1800", "method": "UPI"}}, expected=200)
        inv_riya_url = owner_titan.req("POST", "/api/action", {"action": "app_invite", "request_id": uuid.uuid4().hex, "data": {"id": m_riya["id"]}}, expected=200)[1]["app_invite_url"]
        inv_karan_url = owner_titan.req("POST", "/api/action", {"action": "app_invite", "request_id": uuid.uuid4().hex, "data": {"id": m_karan["id"]}}, expected=200)[1]["app_invite_url"]

        # Register Zen Dojo member so we verify cross-gym leaderboard exclusion
        owner_zen = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        owner_zen.req("POST", "/api/login", {"email": "kabir@zen.local", "password": "OwnerPass#2026"}, expected=200)
        _, plan_z = owner_zen.req("POST", "/api/action", {"action": "plan", "request_id": uuid.uuid4().hex, "data": {"name": "Zen", "days": 30, "fee": "1500", "active": 1}}, expected=200)
        _, m_zen = owner_zen.req("POST", "/api/action", {"action": "member_add", "request_id": uuid.uuid4().hex, "data": {"name": "Zen User", "phone": "9820033333"}}, expected=200)
        _, term_z = owner_zen.req("POST", "/api/action", {"action": "term", "request_id": uuid.uuid4().hex, "data": {"member_id": m_zen["id"], "plan_id": plan_z["id"], "fee": "1500"}}, expected=200)
        owner_zen.req("POST", "/api/action", {"action": "payment", "request_id": uuid.uuid4().hex, "data": {"term_id": term_z["id"], "amount": "1500", "method": "UPI"}}, expected=200)
        inv_zen_url = owner_zen.req("POST", "/api/action", {"action": "app_invite", "request_id": uuid.uuid4().hex, "data": {"id": m_zen["id"]}}, expected=200)[1]["app_invite_url"]
        zen_cli = HttpClient(f"http://127.0.0.1:{self.og_port}")
        zen_cli.req("POST", "/api/register/password", {"name": "zen_og", "password": "MemberPass#2026"}, expected=200)
        tok_zen = parse_qs(urlsplit(inv_zen_url).fragment)["invitation"][0]
        zen_cli.req("POST", "/api/my-gym/claim", {"workspace_id": "zendojo", "invitation": tok_zen}, expected=200)
        zen_cli.req("POST", "/api/my-gym/leaderboard/prefs", {"workspace_id": "zendojo", "opted_in": True, "display_name": "Zen Champion"}, expected=200)
        today_local = lv_server.today()
        zen_cli.req("POST", "/api/my-gym/leaderboard/events", {"workspace_id": "zendojo", "events": [{"workout_id": "wzen1", "workout_day": today_local}]}, expected=200)

        with sync_playwright() as p:
            browser = p.chromium.launch()
            errors = []
            try:
                # 1. Unapproved user cannot bypass via guest mode or direct /#/workout route.
                unauth_ctx = browser.new_context(viewport={"width": 390, "height": 844})
                unauth_page = unauth_ctx.new_page()
                unauth_page.on("pageerror", lambda e: errors.append(str(e)))
                unauth_page.goto(f"http://127.0.0.1:{self.og_port}/", wait_until="networkidle")
                expect(unauth_page.get_by_role("button", name="Continue without account")).to_have_count(0)
                unauth_page.get_by_role("button", name="Create new profile", exact=True).click()
                if unauth_page.get_by_role("button", name="Password", exact=True).count():
                    unauth_page.get_by_role("button", name="Password", exact=True).click()
                unauth_page.get_by_placeholder("Your name").fill("stranger_og")
                unauth_page.get_by_placeholder("Password", exact=True).fill("MemberPass#2026")
                unauth_page.get_by_placeholder("Repeat the password").fill("MemberPass#2026")
                unauth_page.get_by_role("button", name="Create profile", exact=True).click()
                expect(unauth_page.get_by_test_id("gym-access-gate")).to_be_visible(timeout=8000)
                unauth_page.goto(f"http://127.0.0.1:{self.og_port}/#/workout", wait_until="networkidle")
                expect(unauth_page.get_by_test_id("gym-access-gate")).to_be_visible(timeout=5000)
                unauth_ctx.close()

                # 2. Member 1 opens Titan Gym invitation -> pre-login branding (BUG-004) & no raw technical IDs (BUG-008).
                m1_ctx = browser.new_context(viewport={"width": 390, "height": 844})
                m1_page = m1_ctx.new_page()
                m1_page.on("pageerror", lambda e: errors.append("M1: " + str(e)))
                m1_page.goto(inv_riya_url, wait_until="networkidle")
                expect(m1_page.get_by_test_id("gym-brand-header")).to_contain_text("Welcome to Titan Gym")
                expect(m1_page.get_by_role("button", name="Continue without account")).to_have_count(0)
                m1_page.get_by_role("button", name="Create new profile", exact=True).click()
                expect(m1_page.get_by_test_id("sheet-gym-brand")).to_contain_text("Titan Gym")
                if m1_page.get_by_role("button", name="Password", exact=True).count():
                    m1_page.get_by_role("button", name="Password", exact=True).click()
                m1_page.get_by_placeholder("Your name").fill("riya_titan")
                m1_page.get_by_placeholder("Password", exact=True).fill("MemberPass#2026")
                m1_page.get_by_placeholder("Repeat the password").fill("MemberPass#2026")
                m1_page.get_by_role("button", name="Create profile", exact=True).click()

                expect(m1_page.get_by_role("heading", name="Confirm gym link")).to_be_visible()
                expect(m1_page.get_by_text("Titan Gym").first).to_be_visible()
                expect(m1_page.get_by_text("Workspace ID")).to_have_count(0)
                m1_page.get_by_role("button", name="Confirm link", exact=True).click()
                expect(m1_page.get_by_test_id("my-gym-view")).to_be_visible()
                expect(m1_page.get_by_test_id("my-gym-card")).to_contain_text("Titan Gym")

                # Save workout + submit leaderboard + opt in + test Karan joining same gym
                m1_page.evaluate(f"""async () => {{
                  await fetch('/api/data', {{
                    method: 'PUT',
                    headers: {{ 'Content-Type': 'application/json' }},
                    body: JSON.stringify({{ state: {{ _rev: 0, workouts: [{{ id: 'w-t1', d: '{today_local}', name: 'Push Day', entries: [] }}], routines: [] }} }})
                  }});
                  await fetch('/api/my-gym/leaderboard/prefs', {{
                    method: 'POST', headers: {{ 'Content-Type': 'application/json' }},
                    body: JSON.stringify({{ workspace_id: 'titangym', opted_in: true, display_name: 'Riya T' }})
                  }});
                  await fetch('/api/my-gym/leaderboard/events', {{
                    method: 'POST', headers: {{ 'Content-Type': 'application/json' }},
                    body: JSON.stringify({{ workspace_id: 'titangym', events: [{{ workout_id: 'w-t1', workout_day: '{today_local}' }}] }})
                  }});
                  // Duplicate same workout ID must not double score!
                  await fetch('/api/my-gym/leaderboard/events', {{
                    method: 'POST', headers: {{ 'Content-Type': 'application/json' }},
                    body: JSON.stringify({{ workspace_id: 'titangym', events: [{{ workout_id: 'w-t1', workout_day: '{today_local}' }}] }})
                  }});
                }}""")

                # Member 2 (Karan) joins and scores too
                karan_cli = HttpClient(f"http://127.0.0.1:{self.og_port}")
                karan_cli.req("POST", "/api/register/password", {"name": "karan_titan", "password": "MemberPass#2026"}, expected=200)
                tok_karan = parse_qs(urlsplit(inv_karan_url).fragment)["invitation"][0]
                karan_cli.req("POST", "/api/my-gym/claim", {"workspace_id": "titangym", "invitation": tok_karan}, expected=200)
                karan_cli.req("POST", "/api/my-gym/leaderboard/prefs", {"workspace_id": "titangym", "opted_in": True, "display_name": "Karan S"}, expected=200)
                karan_cli.req("POST", "/api/my-gym/leaderboard/events", {"workspace_id": "titangym", "events": [{"workout_id": "w-k1", "workout_day": today_local}]}, expected=200)

                m1_page.get_by_role("button", name="Weekly Leaderboard", exact=True).click()
                lb_panel = m1_page.get_by_test_id("gym-leaderboard-panel")
                expect(lb_panel).to_contain_text("Riya T")
                expect(lb_panel).to_contain_text("Karan S")
                expect(lb_panel).to_contain_text("1 / 7")
                self.assertNotIn("Zen Champion", lb_panel.inner_text())

                # BUG-010: Settings -> openGym integration now has last_sync populated!
                _, ws_synced = owner_titan.req("GET", "/api/workspace?view=settings", expected=200)
                self.assertTrue(ws_synced["integration"].get("last_sync"))

                # Seed an active workout draft on Riya's browser before revocation to test active workout preservation & timer/tabbar suppression.
                m1_page.evaluate(f"""() => {{
                  const raw = localStorage.getItem('gym_state_v1');
                  const st = raw ? JSON.parse(raw) : {{ routines: [], workouts: [] }};
                  st.active = {{ id: 'w-act', d: '{today_local}', start: Date.now() - 45000, routineIds: [], name: 'Active Push Draft', bw: null, cur: 0, entries: [], workoutView: 'cards' }};
                  localStorage.setItem('gym_state_v1', JSON.stringify(st));
                }}""")
                m1_page.reload(wait_until="networkidle")

                # Verify receptionist cannot bypass owner revocation of an unlinked member via app_invite
                _, m_unlinked = owner_titan.req("POST", "/api/action", {"action": "member_add", "request_id": uuid.uuid4().hex, "data": {"name": "Blocked Unlinked", "phone": "9820044444"}}, expected=200)
                owner_titan.req("POST", "/api/action", {"action": "app_invite", "request_id": uuid.uuid4().hex, "data": {"id": m_unlinked["id"]}}, expected=200)
                owner_titan.req("POST", "/api/action", {"action": "app_revoke", "request_id": uuid.uuid4().hex, "data": {"id": m_unlinked["id"], "reason": "Ban before link", "require_reason": True}}, expected=200)
                with sqlite3.connect(self.db_path) as conn:
                    conn.execute("INSERT INTO users(id,gym_id,name,email,pass,role,active,created,email_verified_at) VALUES (?,?,?,?,?,'reception',1,?,?)",
                                 ("u_desk_titan", gid_titan, "Desk Titan", "desk@titan.local", lv_server.password("DeskPass#2026"), lv_server.now(), lv_server.now()))
                desk_titan = HttpClient(f"http://127.0.0.1:{self.studio_port}")
                desk_titan.req("POST", "/api/login", {"email": "desk@titan.local", "password": "DeskPass#2026"}, expected=200)
                desk_titan.req("POST", "/api/action", {"action": "app_invite", "request_id": uuid.uuid4().hex, "data": {"id": m_unlinked["id"]}}, expected=403)

                # 3. Owner opens Studio UI & revokes Riya -> verify BUG-009 (Invite hidden in UI + blocked in API).
                studio_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
                studio_page = studio_ctx.new_page()
                studio_page.goto(f"http://127.0.0.1:{self.studio_port}/", wait_until="networkidle")
                studio_page.get_by_label("Email address").fill("meera@titan.local")
                studio_page.get_by_label("Password", exact=True).fill("OwnerPass#2026")
                studio_page.get_by_role("button", name="Sign in", exact=True).click()
                studio_page.get_by_role("navigation").get_by_role("link", name="Member App Access", exact=True).click()
                access_table = studio_page.get_by_role("region", name="Member App Access Table")
                riya_row = access_table.locator("tr", has_text="Riya Patel")
                riya_row.get_by_role("button", name="Revoke", exact=True).click()
                studio_page.get_by_label("Required revocation reason").fill("Policy violation")
                studio_page.get_by_role("button", name="Confirm", exact=True).click()
                expect(riya_row).to_contain_text("Access revoked")
                expect(riya_row.get_by_role("button", name="Invite")).to_have_count(0)
                expect(riya_row.get_by_role("button", name="Resend")).to_have_count(0)
                owner_titan.req("POST", "/api/action", {"action": "app_invite", "request_id": uuid.uuid4().hex, "data": {"id": m_riya["id"]}}, expected=409)
                owner_titan.req("POST", "/api/action", {"action": "app_resend", "request_id": uuid.uuid4().hex, "data": {"id": m_riya["id"]}}, expected=409)

                # BUG-002: Riya refreshes / visits /#/workout -> blocked with clear restriction screen, active workout draft preserved, API returns 403, /api/account/export works!
                m1_page.goto(f"http://127.0.0.1:{self.og_port}/#/workout", wait_until="networkidle")
                expect(m1_page.get_by_test_id("gym-access-gate")).to_be_visible(timeout=8000)
                expect(m1_page.get_by_test_id("gym-access-gate")).to_contain_text("Titan Gym")
                expect(m1_page.get_by_test_id("gym-access-gate")).to_contain_text("Policy violation")
                expect(m1_page.get_by_test_id("preserved-workout-notice")).to_be_visible()
                expect(m1_page.locator("#tabbar")).to_have_count(0)
                gate_api = m1_page.evaluate("""async () => {
                  const r1 = await fetch('/api/data');
                  const r2 = await fetch('/api/account/export');
                  const ex = await r2.json();
                  return { dataStatus: r1.status, exportStatus: r2.status, workouts: ex.state?.workouts?.length || 0 };
                }""")
                self.assertEqual(gate_api["dataStatus"], 403)
                self.assertEqual(gate_api["exportStatus"], 200)
                self.assertEqual(gate_api["workouts"], 1)

                # BUG-003 & BUG-002: My Gym view preserves Titan Gym link when revoked (no "No gym linked yet") AND hides TabBar/timer!
                m1_page.goto(f"http://127.0.0.1:{self.og_port}/#/my-gym", wait_until="networkidle")
                expect(m1_page.get_by_test_id("my-gym-view")).to_be_visible()
                expect(m1_page.get_by_text("No gym linked yet")).to_have_count(0)
                expect(m1_page.get_by_test_id("my-gym-gate-blocked")).to_contain_text("Policy violation")
                expect(m1_page.locator("#tabbar")).to_have_count(0)

                # 4. Owner clicks Restore in Studio -> Riya recovers Titan Gym connection WITHOUT new invitation!
                riya_row.get_by_role("button", name="Restore", exact=True).click()
                studio_page.get_by_role("button", name="Confirm", exact=True).click()
                expect(riya_row).to_contain_text("Active")

                m1_page.reload(wait_until="networkidle")
                m1_page.goto(f"http://127.0.0.1:{self.og_port}/#/my-gym", wait_until="networkidle")
                expect(m1_page.get_by_test_id("gym-access-gate")).to_have_count(0)
                expect(m1_page.locator("#tabbar")).to_be_visible()
                expect(m1_page.get_by_test_id("my-gym-card")).to_contain_text("Titan Gym")
                expect(m1_page.get_by_text("Pro Monthly")).to_be_visible()
                expect(m1_page.get_by_text("1,800").first).to_be_visible()
                expect(m1_page.get_by_text("Access restored")).to_be_visible()
                expect(m1_page.get_by_text("Your Titan Gym app access has been restored.")).to_be_visible()

                # Perform a second authorised workout after restoration & verify no duplicate leaderboard inflation!
                post_res = m1_page.evaluate(f"""async () => {{
                  const d = await fetch('/api/data');
                  const dj = await d.json();
                  const workouts = [...(dj.state?.workouts || []), {{ id: 'w-t2', d: '{today_local}', name: 'Pull Day', entries: [] }}];
                  const put = await fetch('/api/data', {{
                    method: 'PUT', headers: {{ 'Content-Type': 'application/json' }},
                    body: JSON.stringify({{ state: {{ _rev: dj.rev || 1, workouts, routines: [] }} }})
                  }});
                  const lb = await fetch('/api/my-gym/leaderboard/events', {{
                    method: 'POST', headers: {{ 'Content-Type': 'application/json' }},
                    body: JSON.stringify({{ workspace_id: 'titangym', events: [{{ workout_id: 'w-t1', workout_day: '{today_local}' }}, {{ workout_id: 'w-t2', workout_day: '{today_local}' }}] }})
                  }});
                  return {{ putStatus: put.status, lb: await lb.json() }};
                }}""")
                self.assertEqual(post_res["putStatus"], 200)
                me_entry = next(e for e in post_res["lb"]["leaderboard"]["entries"] if e["is_me"])
                self.assertEqual(me_entry["points"], 1)  # Same week-day caps at 1 point; w-t1 not inflated
                self.assertEqual(me_entry["workouts"], 2)

                # Reload and confirm full workout history survived!
                m1_page.reload(wait_until="networkidle")
                m1_page.goto(f"http://127.0.0.1:{self.og_port}/#/history", wait_until="networkidle")
                expect(m1_page.get_by_text("Push Day")).to_be_visible()
                expect(m1_page.get_by_text("Pull Day")).to_be_visible()

                studio_ctx.close()
                m1_ctx.close()
                self.assertEqual(errors, [])
            finally:
                browser.close()

        # 5. Restart all services and verify persistence of Titan Gym links, balance, and last_sync.
        self._stop_servers()
        self._start_servers()
        owner_after = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        owner_after.req("POST", "/api/login", {"email": "meera@titan.local", "password": "OwnerPass#2026"}, expected=200)
        _, ws_after = owner_after.req("GET", "/api/workspace?view=app_access", expected=200)
        riya_after = next(i for i in ws_after["app_access"]["items"] if i["member_id"] == m_riya["id"])
        self.assertEqual(riya_after["access_status"], "ACTIVE")
        _, set_after = owner_after.req("GET", "/api/workspace?view=settings", expected=200)
        self.assertTrue(set_after["integration"].get("last_sync"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
