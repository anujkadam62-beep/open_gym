"""Comprehensive end-to-end tests for Loopveil Gym Member Access Control & Subscription Enforcement."""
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
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit
from urllib.request import HTTPCookieProcessor, Request, build_opener

REPO_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = REPO_ROOT / "loopveil-backend"
STUDIO_DIR = REPO_ROOT / "Loopveil_Studio"
sys.path.insert(0, str(BACKEND_DIR))
import server as lv_server  # noqa: E402
import app_access  # noqa: E402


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


class MemberAccessControlTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="lv_access_ctrl_"))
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
            "LOOPVEIL_MASTER_KEY": "access-control-master-key-0123456789abcdef",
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
        self.addCleanup(self._stop_procs)
        wait_http(f"http://127.0.0.1:{self.gw_port}/api/public/gyms")
        wait_http(f"http://127.0.0.1:{self.studio_port}/")
        wait_http(f"http://127.0.0.1:{self.og_port}/")
        wait_http(f"http://127.0.0.1:{self.crm_port}/")

    def _stop_procs(self):
        for p in reversed(self.procs):
            if p.poll() is None:
                p.terminate()
        for p in reversed(self.procs):
            try:
                p.wait(timeout=5)
            except Exception:
                p.kill()

    def _action(self, client, action, data, expected=200):
        import uuid
        _, res = client.req("POST", "/api/action", {"action": action, "request_id": uuid.uuid4().hex, "data": data}, expected=expected)
        return res

    def test_full_access_lifecycle_policies_crm_and_ui(self):
        crm = HttpClient(f"http://127.0.0.1:{self.crm_port}")
        owner_a = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        desk_a = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        owner_b = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        member = HttpClient(f"http://127.0.0.1:{self.og_port}")
        member2 = HttpClient(f"http://127.0.0.1:{self.og_port}")

        crm.req("POST", "/api/crm/login", {"email": "ops@loopveil.local", "password": "OperatorPass#2026"}, expected=200)

        # Provision Alpha Gym (App + CRM) and Power Gym (App + CRM)
        _, ga = crm.req("POST", "/api/crm/gyms/create", {
            "name": "Alpha Gym", "slug": "alphagym", "pack": "App + CRM",
            "owner_name": "Alpha Owner", "owner_email": "alpha@gym.test", "owner_password": "AlphaOwner#2026",
            "phone": "+91 9811111111", "city": "Pune",
        }, expected=200)
        gym_a = ga["gym"]["id"]

        _, gb = crm.req("POST", "/api/crm/gyms/create", {
            "name": "Power Gym", "slug": "powergym", "pack": "App + CRM",
            "owner_name": "Power Owner", "owner_email": "power@gym.test", "owner_password": "PowerOwner#2026",
            "phone": "+91 9822222222", "city": "Mumbai",
        }, expected=200)
        gym_b = gb["gym"]["id"]

        owner_a.req("POST", "/api/login", {"email": "alpha@gym.test", "password": "AlphaOwner#2026"}, expected=200)
        owner_b.req("POST", "/api/login", {"email": "power@gym.test", "password": "PowerOwner#2026"}, expected=200)

        # Create reception staff for Alpha Gym
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            conn.execute(
                "INSERT INTO users(id,gym_id,role,name,email,pass,active,created,email_verified_at) VALUES (?,?,?,?,?,?,1,?,?)",
                ("u_desk_a", gym_a, "reception", "Desk Staff", "desk@alphagym.test", lv_server.password("DeskPass#2026"), lv_server.now(), lv_server.now()),
            )
        desk_a.req("POST", "/api/login", {"email": "desk@alphagym.test", "password": "DeskPass#2026"}, expected=200)

        today = lv_server.today()
        plan_a = self._action(owner_a, "plan", {"name": "Gold 30", "days": 30, "fee": "2000", "active": 1})["id"]
        plan_b = self._action(owner_b, "plan", {"name": "Power 30", "days": 30, "fee": "2500", "active": 1})["id"]

        # Create 3 members in Alpha Gym and 1 member in Power Gym
        m_arjun = self._action(owner_a, "member_add", {
            "name": "Arjun Test", "phone": "9000011111", "email": "arjun@test.local",
            "plan_id": plan_a, "start": today, "fee": "2000", "initial_amount": "2000", "method": "UPI",
        })["id"]
        m_neha = self._action(owner_a, "member_add", {
            "name": "Neha Overdue", "phone": "9000022222", "email": "neha@test.local",
            "plan_id": plan_a, "start": lv_server.add_days(today, -10), "fee": "2000",
        })["id"]
        m_comp = self._action(owner_a, "member_add", {
            "name": "Comp Member", "phone": "9000033333",
            "plan_id": plan_a, "start": today, "fee": "0",
        })["id"]
        m_power = self._action(owner_b, "member_add", {
            "name": "Arjun Power", "phone": "9000011111", "email": "arjun@test.local",
            "plan_id": plan_b, "start": today, "fee": "2500", "initial_amount": "2500", "method": "UPI",
        })["id"]

        # Register openGym member accounts; unlinked commercial accounts cannot write protected workout data.
        member.req("POST", "/api/register/password", {"name": "arjun_og", "password": "MemberPass#2026", "email": "arjun@test.local"}, expected=200)
        member.req("PUT", "/api/data", {"state": {"_rev": 0, "workouts": [{"id": "w1", "d": today, "name": "Bench Press", "entries": []}], "routines": []}}, expected=403)
        member2.req("POST", "/api/register/password", {"name": "neha_og", "password": "MemberPass#2026", "email": "neha@test.local"}, expected=200)

        # Check Member App Access dashboard summary cards (NOT_INVITED)
        _, dash0 = owner_a.req("GET", "/api/workspace?view=app_access", expected=200)
        s0 = dash0["app_access"]["summary"]
        self.assertEqual(s0["total_members"], 3)
        self.assertEqual(s0["not_linked"], 3)
        self.assertEqual(s0["active_access"], 0)

        # Invite & Resend valid invitation for Arjun
        inv1 = self._action(owner_a, "app_invite", {"id": m_arjun})
        resent1 = self._action(owner_a, "app_resend", {"id": m_arjun})
        self.assertEqual(inv1["app_invite_url"], resent1["app_invite_url"])
        _, dash_inv = owner_a.req("GET", "/api/workspace?view=app_access", expected=200)
        arjun_row = next(x for x in dash_inv["app_access"]["items"] if x["member_id"] == m_arjun)
        self.assertEqual(arjun_row["access_status"], "INVITED")

        # Claim on Alpha Gym and Power Gym
        tok1 = parse_qs(urlsplit(inv1["app_invite_url"]).fragment)["invitation"][0]
        ws1 = parse_qs(urlsplit(inv1["app_invite_url"]).query)["workspace"][0]
        _, claim1 = member.req("POST", "/api/my-gym/claim", {"workspace_id": ws1, "invitation": tok1}, expected=200)
        self.assertEqual(claim1["gym"]["access_status"], "ACTIVE")
        self.assertTrue(claim1["gym"]["offline_grant"]["signature"])
        member.req("PUT", "/api/data", {"state": {"_rev": 0, "workouts": [{"id": "w1", "d": today, "name": "Bench Press", "entries": []}], "routines": []}}, expected=200)

        inv_p = self._action(owner_b, "app_invite", {"id": m_power})
        tok_p = parse_qs(urlsplit(inv_p["app_invite_url"]).fragment)["invitation"][0]
        ws_p = parse_qs(urlsplit(inv_p["app_invite_url"]).query)["workspace"][0]
        member.req("POST", "/api/my-gym/claim", {"workspace_id": ws_p, "invitation": tok_p}, expected=200)

        # Invite & claim Neha
        inv_neha = self._action(owner_a, "app_invite", {"id": m_neha})
        tok_n = parse_qs(urlsplit(inv_neha["app_invite_url"]).fragment)["invitation"][0]
        member2.req("POST", "/api/my-gym/claim", {"workspace_id": ws1, "invitation": tok_n}, expected=200)

        # --- RBAC check: reception cannot revoke, suspend, restore, or bulk-manage without allow_desk_access_control ---
        self._action(desk_a, "app_suspend", {"id": m_arjun, "reason": "Test"}, expected=403)
        self._action(desk_a, "app_revoke", {"id": m_arjun, "reason": "Test"}, expected=403)
        self._action(desk_a, "app_restore", {"id": m_arjun}, expected=403)
        self._action(desk_a, "app_bulk", {"bulk_action": "suspend", "member_ids": [m_arjun], "reason": "Test"}, expected=403)

        # Unapproved member (PENDING_APPROVAL) cannot access protected gym features (#2)
        member_pending = HttpClient(f"http://127.0.0.1:{self.og_port}")
        member_pending.req("POST", "/api/register/password", {"name": "pending_og", "password": "MemberPass#2026"}, expected=200)
        member_pending.req("POST", "/api/my-gym/request-access", {"slug": "alphagym", "name": "Pending User", "phone": "9000044444"}, expected=200)
        member_pending.req("GET", "/api/my-gym/leaderboard?slug=alphagym", expected=403)
        member_pending.req("GET", "/api/my-gym/notifications?workspace_id=" + ws1, expected=403)

        # Complimentary member receives complimentary payment_status (#26)
        inv_comp = self._action(owner_a, "app_invite", {"id": m_comp})
        tok_c = parse_qs(urlsplit(inv_comp["app_invite_url"]).fragment)["invitation"][0]
        member_comp = HttpClient(f"http://127.0.0.1:{self.og_port}")
        member_comp.req("POST", "/api/register/password", {"name": "comp_og", "password": "MemberPass#2026"}, expected=200)
        _, claim_c = member_comp.req("POST", "/api/my-gym/claim", {"workspace_id": ws1, "invitation": tok_c}, expected=200)
        self.assertEqual(claim_c["gym"]["payment_status"], "complimentary")
        self.assertEqual(claim_c["gym"]["access_status"], "ACTIVE")

        # --- Scenario D: Overdue payments + grace period + partial payment + reversal ---
        # Enable auto_restrict_overdue with 3-day grace and allow_partial_payment=False
        self._action(owner_a, "policies", {
            "reminder_days": [7, 3, 0],
            "auto_restrict_expired": True,
            "expiry_access_policy": "grace_period",
            "expiry_grace_days": 3,
            "auto_restrict_overdue": True,
            "payment_grace_days": 3,
            "allow_partial_payment": False,
            "auto_restore_on_renewal": True,
            "auto_restore_on_payment": True,
            "offline_access_enabled": True,
            "offline_grant_hours": 24,
            "allow_desk_access_control": False,
        })
        # Neha started 10 days ago with 0 paid -> overdue beyond 3-day grace -> SUSPENDED_PAYMENT
        _, gate_neha = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertFalse(gate_neha["allowed"])
        self.assertEqual(gate_neha["access_status"], "SUSPENDED_PAYMENT")
        self.assertEqual(gate_neha["outstanding_amount"], 200000)

        # Future installment/due date must NOT suspend! Create a new term or move payment_due_date to tomorrow
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("UPDATE terms SET payment_due_date=? WHERE member_id=?", (lv_server.add_days(today, 2), m_neha))
        _, gate_neha_future = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_neha_future["allowed"])

        # Payment grace period (#7): 1 day past due_date with 3-day grace -> GRACE_PERIOD (allowed=True)
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("UPDATE terms SET payment_due_date=? WHERE member_id=?", (lv_server.add_days(today, -1), m_neha))
        _, gate_neha_pay_grace = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_neha_pay_grace["allowed"])
        self.assertEqual(gate_neha_pay_grace["access_status"], "GRACE_PERIOD")

        # Put due date back to -10 days, pay partial 500 -> still overdue when allow_partial_payment=False
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("UPDATE terms SET payment_due_date=? WHERE member_id=?", (lv_server.add_days(today, -10), m_neha))
            neha_tid = conn.execute("SELECT id FROM terms WHERE member_id=?", (m_neha,)).fetchone()[0]
        pay_partial = self._action(owner_a, "payment", {"term_id": neha_tid, "amount": "500", "method": "UPI", "day": today})
        _, gate_neha_part = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertFalse(gate_neha_part["allowed"])
        self.assertEqual(gate_neha_part["outstanding_amount"], 150000)

        # Enable allow_partial_payment=True -> partial payment becomes eligible -> ACTIVE!
        self._action(owner_a, "policies", {
            "reminder_days": [7, 3, 0],
            "auto_restrict_expired": True,
            "expiry_access_policy": "grace_period",
            "expiry_grace_days": 3,
            "auto_restrict_overdue": True,
            "payment_grace_days": 3,
            "allow_partial_payment": True,
            "auto_restore_on_renewal": True,
            "auto_restore_on_payment": True,
        })
        _, gate_neha_part_ok = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_neha_part_ok["allowed"])

        # Reverse the partial payment -> immediately drops to SUSPENDED_PAYMENT again!
        self._action(owner_a, "reverse", {"id": pay_partial["id"], "reason": "Bounced UPI"})
        _, gate_neha_rev = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertFalse(gate_neha_rev["allowed"])
        self.assertEqual(gate_neha_rev["access_status"], "SUSPENDED_PAYMENT")

        # Pay full balance -> Scenario G auto_restore_on_payment restores Neha!
        self._action(owner_a, "payment", {"term_id": neha_tid, "amount": "2000", "method": "Cash", "day": today})
        _, gate_neha_paid = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_neha_paid["allowed"])
        self.assertEqual(gate_neha_paid["access_status"], "ACTIVE")

        # Manual suspension remains effective even after payment (#11)
        self._action(owner_a, "app_suspend", {"id": m_arjun, "reason": "Conduct hold", "suspended_until": lv_server.add_days(today, 5)})
        # Even if Arjun pays a future term while manually suspended, SUSPENDED_MANUAL stays active
        arjun_extra_t = self._action(owner_a, "term", {"member_id": m_arjun, "plan_id": plan_a, "start": lv_server.add_days(today, 30), "fee": "2000"})["id"]
        self._action(owner_a, "payment", {"term_id": arjun_extra_t, "amount": "2000", "method": "UPI", "day": today})
        _, gate_sus = member.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertFalse(gate_sus["allowed"])
        self.assertEqual(gate_sus["access_status"], "SUSPENDED_MANUAL")
        # Multi-gym isolation: Power Gym MUST remain ACTIVE!
        _, gate_power_ok = member.req("GET", "/api/my-gym/gate?slug=powergym", expected=200)
        self.assertTrue(gate_power_ok["allowed"])

        # Auto-lift when suspended_until has passed (via background evaluator + restart recovery #29)
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("UPDATE app_account_links SET suspended_until=? WHERE member_id=?", (lv_server.add_days(today, -1), m_arjun))
        subprocess.run([sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(self.db_path), "--evaluate-access"], env=self.env, check=True, capture_output=True)
        _, gate_lifted = member.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_lifted["allowed"])
        self.assertEqual(gate_lifted["access_status"], "ACTIVE")

        # --- Scenario F: Manual revocation NOT silently overridden by renewal/payment (#12, #17, #18) ---
        # First verify logged-in Arjun can use protected leaderboard while active
        member.req("POST", "/api/my-gym/leaderboard/prefs", {"slug": "alphagym", "opted_in": True, "display_name": "Arjun"}, expected=200)
        member.req("GET", "/api/my-gym/leaderboard?slug=alphagym", expected=200)

        self._action(owner_a, "app_revoke", {"id": m_arjun, "reason": "Permanent ban", "require_reason": True})
        _, gate_rev = member.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertFalse(gate_rev["allowed"])
        self.assertEqual(gate_rev["access_status"], "REVOKED_MANUAL")
        # Logged-in member CANNOT use protected online APIs immediately after revocation (#18)
        member.req("GET", "/api/my-gym/leaderboard?slug=alphagym", expected=403)
        _, my_gym_rev = member.req("GET", "/api/my-gym", expected=200)
        self.assertEqual([g["workspace_id"] for g in my_gym_rev["gyms"]], [ws_p])
        # Old invitation link CANNOT be reused by revoked member (#17)
        member.req("POST", "/api/my-gym/claim", {"workspace_id": ws1, "invitation": tok1}, expected=409)
        # Invite-only reception cannot bypass manual revocation via app_invite (#12)
        self._action(desk_a, "app_invite", {"id": m_arjun}, expected=409)
        # Renew membership -> still REVOKED_MANUAL!
        self._action(owner_a, "term", {"member_id": m_arjun, "plan_id": plan_a, "start": lv_server.add_days(today, 60), "fee": "2000"})
        _, gate_still_rev = member.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertFalse(gate_still_rev["allowed"])
        self.assertEqual(gate_still_rev["access_status"], "REVOKED_MANUAL")

        # Explicit restore by owner restores Arjun (#13)
        self._action(owner_a, "app_restore", {"id": m_arjun})
        _, gate_restored = member.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_restored["allowed"])
        # Clean up extra future terms on Arjun for cancel check below
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("DELETE FROM terms WHERE member_id=? AND start>?", (m_arjun, today))

        # --- Scenario B: Expiry grace period (0 vs 3 days) ---
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("UPDATE terms SET start=?, end=? WHERE member_id=?", (lv_server.add_days(today, -32), lv_server.add_days(today, -2), m_neha))
        _, gate_grace = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_grace["allowed"])
        self.assertEqual(gate_grace["access_status"], "GRACE_PERIOD")
        # Change grace to 0 days -> immediately SUSPENDED_MEMBERSHIP!
        self._action(owner_a, "policies", {
            "reminder_days": [7, 3, 0],
            "auto_restrict_expired": True,
            "expiry_access_policy": "grace_period",
            "expiry_grace_days": 0,
            "auto_restrict_overdue": True,
            "payment_grace_days": 0,
        })
        _, gate_exp = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertFalse(gate_exp["allowed"])
        self.assertEqual(gate_exp["access_status"], "SUSPENDED_MEMBERSHIP")

        # Background evaluator detects expiry, emits notification once without duplicates even if dismissed (#3, #29, #30)
        subprocess.run([sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(self.db_path), "--evaluate-access"], env=self.env, check=True, capture_output=True)
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("UPDATE member_notifications SET read_at=? WHERE member_id=? AND kind='membership_expired'", (lv_server.now(), m_neha))
        subprocess.run([sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(self.db_path), "--evaluate-access"], env=self.env, check=True, capture_output=True)
        with sqlite3.connect(self.db_path) as conn:
            exp_notif_cnt = conn.execute("SELECT COUNT(*) FROM member_notifications WHERE member_id=? AND kind='membership_expired'", (m_neha,)).fetchone()[0]
        self.assertEqual(exp_notif_cnt, 1)

        # Renewal with auto_restore_on_renewal=True restores access (#10)
        self._action(owner_a, "term", {"member_id": m_neha, "plan_id": plan_a, "start": today, "fee": "2000"})
        _, gate_neha_ren = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_neha_ren["allowed"])
        self.assertEqual(gate_neha_ren["access_status"], "ACTIVE")

        # --- Scenario C: Membership cancellation ---
        with sqlite3.connect(self.db_path) as conn:
            arjun_tid = conn.execute("SELECT id FROM terms WHERE member_id=? AND start<=? ORDER BY start DESC LIMIT 1", (m_arjun, today)).fetchone()[0]
            # Remove future term on arjun for pure cancel check
            conn.execute("DELETE FROM terms WHERE member_id=? AND start>?", (m_arjun, today))
        self._action(owner_a, "term_cancel", {"term_id": arjun_tid, "reason": "Member relocated"})
        _, gate_cancel = member.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertFalse(gate_cancel["allowed"])
        self.assertEqual(gate_cancel["access_status"], "REVOKED_CANCELLED")
        # Personal workouts & Power Gym remain intact!
        _, workouts_res = member.req("GET", "/api/data", expected=200)
        self.assertEqual(workouts_res["state"]["workouts"][0]["name"], "Bench Press")
        _, gate_power_still = member.req("GET", "/api/my-gym/gate?slug=powergym", expected=200)
        self.assertTrue(gate_power_still["allowed"])

        # --- Layer A: Loopveil CRM package & suspension enforcement ---
        # Suspend Power Gym in CRM -> Power Gym member is blocked (GYM_SUBSCRIPTION_INACTIVE)
        crm.req("POST", "/api/crm/gyms/update", {"gym_id": gym_b, "enabled": False}, expected=200)
        _, gate_crm_sus = member.req("GET", "/api/my-gym/gate?slug=powergym", expected=200)
        self.assertFalse(gate_crm_sus["allowed"])
        self.assertEqual(gate_crm_sus["access_status"], "GYM_SUBSCRIPTION_INACTIVE")

        # Reactivate Power Gym but change package to CRM Only -> PACKAGE_NOT_ENTITLED (#22)
        crm.req("POST", "/api/crm/gyms/update", {"gym_id": gym_b, "enabled": True}, expected=200)
        crm.req("POST", "/api/crm/gyms/subscription", {"gym_id": gym_b, "pack": "CRM Only"}, expected=200)
        _, gate_crm_pkg = member.req("GET", "/api/my-gym/gate?slug=powergym", expected=200)
        self.assertFalse(gate_crm_pkg["allowed"])
        self.assertEqual(gate_crm_pkg["access_status"], "PACKAGE_NOT_ENTITLED")
        self._action(owner_b, "app_grant", {"id": m_power}, expected=403)

        # Add a second Power Gym member who is manually revoked; suspend & restore Power Gym -> manual revocation MUST stay (#23)!
        m_power2 = self._action(owner_b, "member_add", {
            "name": "Power Revoked", "phone": "9000099999",
            "plan_id": plan_b, "start": today, "fee": "2500", "initial_amount": "2500", "method": "UPI",
        })["id"]
        crm.req("POST", "/api/crm/gyms/subscription", {"gym_id": gym_b, "pack": "App + CRM"}, expected=200)
        inv_p2 = self._action(owner_b, "app_invite", {"id": m_power2})
        tok_p2 = parse_qs(urlsplit(inv_p2["app_invite_url"]).fragment)["invitation"][0]
        member_p2 = HttpClient(f"http://127.0.0.1:{self.og_port}")
        member_p2.req("POST", "/api/register/password", {"name": "power_rev_og", "password": "MemberPass#2026"}, expected=200)
        member_p2.req("POST", "/api/my-gym/claim", {"workspace_id": ws_p, "invitation": tok_p2}, expected=200)
        self._action(owner_b, "app_revoke", {"id": m_power2, "reason": "Chargeback", "require_reason": True})
        crm.req("POST", "/api/crm/gyms/update", {"gym_id": gym_b, "enabled": False}, expected=200)
        crm.req("POST", "/api/crm/gyms/update", {"gym_id": gym_b, "enabled": True}, expected=200)
        _, gate_crm_ok = member.req("GET", "/api/my-gym/gate?slug=powergym", expected=200)
        self.assertTrue(gate_crm_ok["allowed"])
        _, gate_p2_still_rev = member_p2.req("GET", "/api/my-gym/gate?slug=powergym", expected=200)
        self.assertFalse(gate_p2_still_rev["allowed"])
        self.assertEqual(gate_p2_still_rev["access_status"], "REVOKED_MANUAL")

        # --- Tenant isolation (#15) + Bulk actions isolation (#27) ---
        self._action(owner_a, "app_revoke", {"id": m_power, "reason": "Cross-tenant"}, expected=404)
        iso_bulk = self._action(owner_a, "app_bulk", {"bulk_action": "suspend", "member_ids": [m_power], "reason": "Cross-tenant"})
        self.assertEqual(iso_bulk["updated"], 0)
        self.assertEqual(len(iso_bulk["skipped"]), 1)
        _, gate_power_untouched = member.req("GET", "/api/my-gym/gate?slug=powergym", expected=200)
        self.assertTrue(gate_power_untouched["allowed"])

        # --- Bulk actions + Offline toggle ---
        # Bulk suspend Neha, Comp Member, and unlinked/cross-tenant m_power -> updated=2, skipped=1
        bulk_res = self._action(owner_a, "app_bulk", {"bulk_action": "suspend", "member_ids": [m_neha, m_comp, m_power], "reason": "Audit check"})
        self.assertEqual(bulk_res["updated"], 2)
        self.assertEqual(len(bulk_res["skipped"]), 1)

        # Bulk restore Neha & Comp Member + disable offline access policy -> verify offline_grant has offline_access_allowed=False
        self._action(owner_a, "app_bulk", {"bulk_action": "restore", "member_ids": [m_neha, m_comp]})
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("UPDATE terms SET end=? WHERE member_id=?", (lv_server.add_days(today, 10), m_neha))
        self._action(owner_a, "policies", {
            "reminder_days": [7, 3, 0],
            "offline_access_enabled": False,
        })
        _, gate_no_off = member2.req("GET", "/api/my-gym/gate?slug=alphagym", expected=200)
        self.assertTrue(gate_no_off["allowed"])
        self.assertFalse(gate_no_off["offline_grant"]["offline_access_allowed"])

        # --- Browser Playwright Verification: Studio Desktop + Mobile + openGym Restriction & Personal Mode ---
        from playwright.sync_api import sync_playwright, expect
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))

            page.goto(f"http://127.0.0.1:{self.studio_port}/", wait_until="networkidle")
            page.get_by_label("Email address").fill("alpha@gym.test")
            page.get_by_label("Password", exact=True).fill("AlphaOwner#2026")
            page.get_by_role("button", name="Sign in", exact=True).click()
            expect(page.get_by_role("heading", name="Gym overview")).to_be_visible()

            # Navigate to Member App Access dashboard
            page.get_by_role("navigation").get_by_role("link", name="Member App Access", exact=True).click()
            expect(page.get_by_role("heading", name="Member App Access")).to_be_visible()
            expect(page.get_by_text("Total registered members")).to_be_visible()
            expect(page.get_by_text("Active app access")).to_be_visible()
            expect(page.get_by_text("Payment overdue")).to_be_visible()
            access_table = page.get_by_role("region", name="Member App Access Table")
            expect(access_table.get_by_text("Neha Overdue")).to_be_visible()
            expect(page.get_by_role("heading", name="Access Audit History")).to_be_visible()

            # Suspend Neha via real Studio modal UI, verify SUSPENDED_MANUAL, then Restore via UI
            neha_row = access_table.locator("tr", has_text="Neha Overdue")
            neha_row.get_by_role("button", name="Suspend").click()
            expect(page.get_by_role("heading", name="Suspend app access")).to_be_visible()
            page.get_by_label("Required suspension reason").fill("UI suspension check")
            page.get_by_role("button", name="Confirm").click()
            expect(access_table.locator("tr", has_text="Neha Overdue")).to_contain_text("Suspended (Manual)")

            # Verify openGym member restriction screen when suspended (mobile viewport)
            og_ctx = browser.new_context(viewport={"width": 390, "height": 844})
            og_page = og_ctx.new_page()
            og_page.on("pageerror", lambda err: errors.append("OG: " + str(err)))
            og_page.goto(f"http://127.0.0.1:{self.og_port}/gym/alphagym", wait_until="networkidle")
            og_page.get_by_role("button", name="Sign in with password", exact=True).click()
            og_page.get_by_placeholder("Name or e-mail").fill("neha_og")
            og_page.get_by_placeholder("Password", exact=True).fill("MemberPass#2026")
            og_page.get_by_role("button", name="Sign in", exact=True).click()
            expect(og_page.get_by_test_id("gym-access-gate")).to_be_visible(timeout=10000)
            expect(og_page.get_by_test_id("gym-access-gate")).to_contain_text("temporarily suspended")
            # Commercial mode must NOT offer a personal fitness bypass, and direct workout navigation remains blocked
            expect(og_page.get_by_role("button", name="Return to personal fitness features")).to_have_count(0)
            og_page.goto(f"http://127.0.0.1:{self.og_port}/#/workout", wait_until="networkidle")
            expect(og_page.get_by_test_id("gym-access-gate")).to_be_visible(timeout=5000)
            og_ctx.close()

            # Restore Neha in Studio UI
            access_table.locator("tr", has_text="Neha Overdue").get_by_role("button", name="Restore").click()
            page.get_by_role("button", name="Confirm").click()
            expect(access_table.locator("tr", has_text="Neha Overdue")).to_contain_text("Active")

            # Navigate to Access Policies settings tab
            page.get_by_role("link", name="Access Policies", exact=True).click()
            expect(page.get_by_role("heading", name="Member App Access Policies")).to_be_visible()
            expect(page.get_by_text("Offline access availability")).to_be_visible()
            expect(page.get_by_text("Notification categories")).to_be_visible()

            ctx.close()
            browser.close()
            self.assertEqual(errors, [])


if __name__ == "__main__":
    unittest.main()
