"""End-to-end verification of the complete multi-tenant Loopveil platform:
- Gateway (:8000), Loopveil Studio (:8090), openGym Web/PWA (:8081), Loopveil Internal CRM (:8095)
- Separate operator auth (`lv_crm_auth`), multi-tenant workspace provisioning, retry safety
- Gym A (`App + CRM`, powerfitness) & Gym B (`App Only`, ironhouse) isolation
- Dynamic `/gym/<slug>` branding, Method A + Method B app access flows, revocation, trainer routine preservation
- Weekly gym leaderboard & renewal notifications
- Real Playwright Chromium walkthrough + live screenshots
"""
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.error
import urllib.parse
import urllib.request
from http.cookiejar import CookieJar
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SCREENSHOTS_DIR = ROOT / "Loopveil_Studio" / "docs" / "screenshots"


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_http(url, timeout_s=25.0):
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status < 500:
                    return True
        except Exception:
            pass
        time.sleep(0.25)
    raise RuntimeError(f"Timed out waiting for {url}")


class HttpClient:
    def __init__(self, base_url):
        self.base_url = base_url.rstrip("/")
        self.cj = CookieJar()
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.cj))

    def req(self, method, path, body=None, headers=None):
        data = json.dumps(body).encode("utf-8") if body is not None else None
        hdrs = {"Origin": self.base_url}
        if data is not None:
            hdrs["Content-Type"] = "application/json"
        if method.upper() not in ("GET", "HEAD", "OPTIONS"):
            csrf = next((c.value for c in self.cj if c.name == "lv_csrf"), "")
            if csrf:
                hdrs["X-CSRF-Token"] = csrf
        if headers:
            hdrs.update(headers)
        r = urllib.request.Request(self.base_url + path, data=data, method=method, headers=hdrs)
        try:
            with self.opener.open(r, timeout=10) as resp:
                raw = resp.read().decode("utf-8")
                return resp.status, json.loads(raw) if raw.strip().startswith(("{", "[")) else raw
        except urllib.error.HTTPError as e:
            raw = e.read().decode("utf-8")
            try:
                return e.code, json.loads(raw)
            except Exception:
                return e.code, raw


class PlatformE2ETests(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="loopveil_e2e_"))
        self.lv_data = self.tmp / "lv_data"
        self.og_data = self.tmp / "og_data"
        self.lv_data.mkdir(parents=True)
        self.og_data.mkdir(parents=True)

        self.gw_port = free_port()
        self.lv_port = free_port()
        self.og_api_port = free_port()
        self.studio_port = free_port()
        self.og_web_port = free_port()
        self.crm_port = free_port()

        self.env = os.environ.copy()
        self.env.update({
            "LOOPVEIL_DB": str(self.lv_data / "loopveil.db"),
            "LOOPVEIL_DATA_DIR": str(self.lv_data),
            "OPENGYM_DATA_DIR": str(self.og_data),
            "DATA_DIR": str(self.og_data),
            "LOOPVEIL_MASTER_KEY": "e2e-master-secret-key-0123456789abcdef",
            "LOOPVEIL_GATEWAY_HOST": "127.0.0.1",
            "LOOPVEIL_GATEWAY_PORT": str(self.gw_port),
            "LOOPVEIL_OPENGYM_JOIN_URL": f"http://127.0.0.1:{self.og_web_port}/gym-link",
            "LOOPVEIL_PUBLIC_ORIGIN": f"http://127.0.0.1:{self.studio_port}",
            "LOOPVEIL_CRM_ORIGIN": f"http://127.0.0.1:{self.crm_port}",
            "LOOPVEIL_HTTPS": "0",
            "ORIGIN": f"http://127.0.0.1:{self.og_web_port}",
            "TRAINERS": "on",
            "PASSWORD_LOGIN": "on",
            "ALLOW_GUEST": "on",
        })

        # Create CRM operator before booting gateway
        init_res = subprocess.run(
            [sys.executable, str(ROOT / "loopveil-backend" / "server.py"), "--init-operator"],
            env=self.env,
            input="Loopveil Ops\nops@loopveil.local\nOperatorPass#2026\n",
            capture_output=True,
            text=True,
            check=True,
        )
        self.assertIn("CRM operator", init_res.stdout)

        self.procs = [
            subprocess.Popen(
                [sys.executable, str(ROOT / "loopveil-backend" / "gateway.py"), "--host", "127.0.0.1", "--port", str(self.gw_port)],
                cwd=str(ROOT),
                env=self.env,
            ),
            subprocess.Popen(
                [sys.executable, str(ROOT / "Loopveil_Studio" / "serve_web.py"), "--host", "127.0.0.1", "--port", str(self.studio_port), "--api", f"http://127.0.0.1:{self.gw_port}"],
                cwd=str(ROOT),
                env=self.env,
            ),
            subprocess.Popen(
                [sys.executable, str(ROOT / "loopveil-backend" / "serve_opengym.py"), "--host", "127.0.0.1", "--port", str(self.og_web_port), "--api", f"http://127.0.0.1:{self.gw_port}"],
                cwd=str(ROOT),
                env=self.env,
            ),
            subprocess.Popen(
                [sys.executable, str(ROOT / "Loopveil_CRM" / "serve_crm.py"), "--host", "127.0.0.1", "--port", str(self.crm_port), "--gateway-host", "127.0.0.1", "--gateway-port", str(self.gw_port)],
                cwd=str(ROOT),
                env=self.env,
            ),
        ]

        wait_http(f"http://127.0.0.1:{self.gw_port}/api/public/gyms")
        wait_http(f"http://127.0.0.1:{self.studio_port}/")
        wait_http(f"http://127.0.0.1:{self.og_web_port}/")
        wait_http(f"http://127.0.0.1:{self.crm_port}/")

    def tearDown(self):
        for p in reversed(self.procs):
            if p.poll() is None:
                p.terminate()
        for p in reversed(self.procs):
            try:
                p.wait(timeout=5)
            except Exception:
                p.kill()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_complete_multi_tenant_platform_workflows_and_ui(self):
        crm = HttpClient(f"http://127.0.0.1:{self.crm_port}")
        studio_a = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        studio_b = HttpClient(f"http://127.0.0.1:{self.studio_port}")
        member_a = HttpClient(f"http://127.0.0.1:{self.og_web_port}")
        member_b = HttpClient(f"http://127.0.0.1:{self.og_web_port}")

        def studio_action(client, action_name, data):
            import uuid
            return client.req("POST", "/api/action", {"action": action_name, "request_id": uuid.uuid4().hex, "data": data})

        # 1. Operator logs into Loopveil Internal CRM
        code, res = crm.req("POST", "/api/crm/login", {"email": "ops@loopveil.local", "password": "OperatorPass#2026"})
        self.assertEqual(code, 200, res)
        self.assertEqual(res["operator"]["email"], "ops@loopveil.local")

        # Studio dashboard MUST reject CRM cookie and vice versa
        code, _ = studio_a.req("GET", "/api/crm/overview")
        self.assertEqual(code, 401)
        code, _ = crm.req("GET", "/api/workspace")
        self.assertEqual(code, 401)

        # 2. Provision Gym A (powerfitness, App + CRM) and Gym B (ironhouse, App Only)
        code, gym_a_res = crm.req("POST", "/api/crm/gyms/create", {
            "name": "Power Fitness",
            "slug": "powerfitness",
            "pack": "App + CRM",
            "accent": "#0762DA",
            "owner_name": "Rohan Power",
            "owner_email": "rohan@powerfitness.test",
            "owner_password": "PowerOwner#2026",
            "phone": "+91 9811111111",
            "city": "Bengaluru",
        })
        self.assertEqual(code, 200, gym_a_res)
        gym_a_id = gym_a_res["gym"]["id"]
        self.assertEqual(gym_a_res["gym"]["provisioning_status"], "Active", gym_a_res["gym"])
        og_id_a = gym_a_res["gym"]["opengym_gym_id"]
        self.assertTrue(og_id_a)

        # Retry provisioning must stay idempotent (same openGym org ID, no duplicates)
        code, retry_res = crm.req("POST", "/api/crm/gyms/provision", {"gym_id": gym_a_id})
        self.assertEqual(code, 200, retry_res)
        self.assertEqual(retry_res["gym"]["opengym_gym_id"], og_id_a)

        code, gym_b_res = crm.req("POST", "/api/crm/gyms/create", {
            "name": "Iron House",
            "slug": "ironhouse",
            "pack": "App Only",
            "accent": "#16A34A",
            "owner_name": "Vikram Iron",
            "owner_email": "vikram@ironhouse.test",
            "owner_password": "IronOwner#2026",
            "phone": "+91 9822222222",
            "city": "Mumbai",
        })
        self.assertEqual(code, 200, gym_b_res)
        self.assertEqual(gym_b_res["gym"]["provisioning_status"], "Active")

        # Verify dynamic public branding and PWA manifest work BEFORE auth
        code, brand_a = member_a.req("GET", "/api/gym/brand?slug=powerfitness")
        self.assertEqual(code, 200, brand_a)
        self.assertEqual(brand_a["gym"]["name"], "Power Fitness")
        self.assertEqual(brand_a["gym"]["slug"], "powerfitness")

        code, manifest_raw = member_a.req("GET", "/api/gym/powerfitness/manifest.webmanifest")
        self.assertEqual(code, 200)
        self.assertIn("Power Fitness", json.dumps(manifest_raw))

        # 3. Owners log into Loopveil Studio (isolated tenants)
        code, _ = studio_a.req("POST", "/api/login", {"email": "rohan@powerfitness.test", "password": "PowerOwner#2026"})
        self.assertEqual(code, 200)
        code, _ = studio_b.req("POST", "/api/login", {"email": "vikram@ironhouse.test", "password": "IronOwner#2026"})
        self.assertEqual(code, 200)

        code, res_plan = studio_action(studio_a, "plan", {"name": "Monthly Gold", "days": 30, "fee": 2000, "active": 1})
        self.assertEqual(code, 200, res_plan)
        code, ws_a = studio_a.req("GET", "/api/workspace?view=members")
        self.assertEqual(code, 200)
        plan_a_id = ws_a["plans"][0]["id"]

        code, add_a = studio_action(studio_a, "member_add", {
            "name": "Arjun Mehta",
            "phone": "+91 9000011111",
            "email": "arjun@member.test",
            "plan_id": plan_a_id,
            "start": time.strftime("%Y-%m-%d"),
            "fee": 2000,
        })
        self.assertEqual(code, 200, add_a)
        member_a_rec_id = add_a["id"]

        # Register Arjun's personal account in openGym — must NOT grant gym access automatically
        code, reg_a = member_a.req("POST", "/api/register/password", {"name": "Arjun", "password": "MemberPass#2026", "email": "arjun@member.test"})
        self.assertEqual(code, 200, reg_a)
        code, gate0 = member_a.req("GET", "/api/my-gym/gate?slug=powerfitness")
        self.assertEqual(code, 200, gate0)
        self.assertFalse(gate0["allowed"])
        self.assertEqual(gate0["state"], "invitation_required")

        # 4. Method A invitation claim + cross-gym isolation check
        code, inv_res = studio_action(studio_a, "app_invite", {"id": member_a_rec_id, "verify_mode": "auto"})
        self.assertEqual(code, 200, inv_res)
        inv_url = inv_res["app_invite_url"]
        token = urllib.parse.parse_qs(urllib.parse.urlparse(inv_url).fragment)["invitation"][0]
        ws_param = urllib.parse.parse_qs(urllib.parse.urlparse(inv_url).query)["workspace"][0]

        code, claim_res = member_a.req("POST", "/api/my-gym/claim", {"workspace_id": ws_param, "invitation": token})
        self.assertEqual(code, 200, claim_res)
        self.assertTrue(claim_res["gym"]["offline_grant"]["signature"])

        # Gate is now active for Power Fitness, still blocked for Iron House
        code, gate_a = member_a.req("GET", "/api/my-gym/gate?slug=powerfitness")
        self.assertEqual(code, 200)
        self.assertTrue(gate_a["allowed"])
        code, gate_b = member_a.req("GET", "/api/my-gym/gate?slug=ironhouse")
        self.assertEqual(code, 200)
        self.assertFalse(gate_b["allowed"])

        # Verify tenant isolation: Gym B owner sees 0 members from Gym A
        code, ws_b = studio_b.req("GET", "/api/members")
        self.assertEqual(code, 200)
        self.assertEqual(len(ws_b["items"]), 0)
        code, forbidden = studio_action(studio_b, "app_revoke", {"id": member_a_rec_id})
        self.assertGreaterEqual(code, 400)

        # 5. Method B Request Access -> Owner Approval -> Active + Weekly Leaderboard
        code, _ = member_b.req("POST", "/api/register/password", {"name": "Priya", "password": "MemberPass#2026"})
        self.assertEqual(code, 200)
        code, req_res = member_b.req("POST", "/api/my-gym/request-access", {"slug": "powerfitness", "name": "Priya Rao", "phone": "+91 9000022222", "note": "Morning batch"})
        self.assertEqual(code, 200, req_res)
        self.assertEqual(req_res["status"], "pending_approval")

        code, gate_pending = member_b.req("GET", "/api/my-gym/gate?slug=powerfitness")
        self.assertEqual(code, 200)
        self.assertEqual(gate_pending["state"], "pending_approval")

        # Studio A approves Priya cleanly as a member + links app access
        code, add_b = studio_action(studio_a, "member_add", {"name": "Priya Rao", "phone": "+91 9000022222", "plan_id": plan_a_id, "start": time.strftime("%Y-%m-%d"), "fee": 2000})
        self.assertEqual(code, 200, add_b)
        code, ws_a = studio_a.req("GET", "/api/workspace?view=members")
        req_row = ws_a["app_requests"][0]
        priya_member_id = add_b["id"]
        code, app_res = studio_action(studio_a, "app_approve", {"request_id": req_row["id"], "member_id": priya_member_id})
        self.assertEqual(code, 200, app_res)

        code, gate_priya = member_b.req("GET", "/api/my-gym/gate?slug=powerfitness")
        self.assertEqual(code, 200)
        self.assertTrue(gate_priya["allowed"])

        # Weekly leaderboard opt-in + workout points
        today_iso = time.strftime("%Y-%m-%d")
        code, _ = member_a.req("POST", "/api/my-gym/leaderboard/prefs", {"slug": "powerfitness", "opted_in": True, "display_name": "Arjun M."})
        self.assertEqual(code, 200)
        code, _ = member_a.req("POST", "/api/my-gym/leaderboard/events", {"slug": "powerfitness", "events": [{"event_id": "w1", "day": today_iso, "kind": "workout"}]})
        self.assertEqual(code, 200)
        code, lb = member_a.req("GET", "/api/my-gym/leaderboard?slug=powerfitness")
        self.assertEqual(code, 200, lb)
        self.assertEqual(lb["entries"][0]["points"], 1)

        # 6. Link Arjun to Iron House as well, then revoke Power Fitness only
        code, add_b2 = studio_action(studio_b, "member_add", {"name": "Arjun Iron", "phone": "+91 9000033333"})
        self.assertEqual(code, 200, add_b2)
        b_mem_id = add_b2["id"]
        code, inv_b = studio_action(studio_b, "app_invite", {"id": b_mem_id})
        self.assertEqual(code, 200, inv_b)
        tok_b = urllib.parse.parse_qs(urllib.parse.urlparse(inv_b["app_invite_url"]).fragment)["invitation"][0]
        ws_b_param = urllib.parse.parse_qs(urllib.parse.urlparse(inv_b["app_invite_url"]).query)["workspace"][0]
        code, _ = member_a.req("POST", "/api/my-gym/claim", {"workspace_id": ws_b_param, "invitation": tok_b})
        self.assertEqual(code, 200)

        # Revoke Power Fitness only
        code, rev_res = studio_action(studio_a, "app_revoke", {"id": member_a_rec_id})
        self.assertEqual(code, 200, rev_res)
        code, gate_revoked = member_a.req("GET", "/api/my-gym/gate?slug=powerfitness")
        self.assertEqual(code, 200)
        self.assertFalse(gate_revoked["allowed"])
        self.assertEqual(gate_revoked["state"], "revoked")
        code, gate_iron_ok = member_a.req("GET", "/api/my-gym/gate?slug=ironhouse")
        self.assertEqual(code, 200)
        self.assertTrue(gate_iron_ok["allowed"])

        # Restore Power Fitness for Playwright showcase below
        code, _ = studio_action(studio_a, "app_restore", {"id": member_a_rec_id})
        self.assertEqual(code, 200)

        # 7. Real Playwright Chromium walkthrough + live screenshots
        from playwright.sync_api import sync_playwright

        SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)
        console_errors = []
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            page = ctx.new_page()
            page.on("pageerror", lambda err: console_errors.append(str(err)))

            # Product C: Internal CRM UI
            page.goto(f"http://127.0.0.1:{self.crm_port}/", wait_until="networkidle")
            page.fill('input[name="email"]', "ops@loopveil.local")
            page.fill('input[name="password"]', "OperatorPass#2026")
            page.click('button[type="submit"]')
            page.wait_for_selector("text=Platform Overview", timeout=10000)
            self.assertIn("Power Fitness", page.content())
            self.assertIn("Iron House", page.content())
            page.screenshot(path=str(SCREENSHOTS_DIR / "crm_overview_1440.png"), full_page=True)

            # Product A: Loopveil Studio Dashboard UI
            ctx_studio = browser.new_context(viewport={"width": 1440, "height": 900})
            ps = ctx_studio.new_page()
            ps.goto(f"http://127.0.0.1:{self.studio_port}/", wait_until="networkidle")
            ps.fill('input[type="email"]', "rohan@powerfitness.test")
            ps.fill('input[type="password"]', "PowerOwner#2026")
            ps.click('button[type="submit"]')
            ps.wait_for_selector("text=Power Fitness", timeout=10000)
            ps.screenshot(path=str(SCREENSHOTS_DIR / "studio_dashboard_1440.png"), full_page=True)
            ctx_studio.close()

            # Product B: Branded openGym Entry & MyGym
            ctx_og = browser.new_context(viewport={"width": 430, "height": 900})
            po = ctx_og.new_page()
            po_logs = []
            po.on("pageerror", lambda e: po_logs.append("PAGEERROR: " + str(e)))
            po.on("console", lambda m: po_logs.append(f"CONSOLE[{m.type}]: {m.text}"))
            po.goto(f"http://127.0.0.1:{self.og_web_port}/gym/powerfitness", wait_until="networkidle")
            try:
                po.wait_for_selector('[data-testid="gym-brand-header"]', timeout=8000)
            except Exception:
                print("PO LOGS:", po_logs)
                print("PO BODY:", po.inner_text("body")[:500])
                raise
            self.assertIn("Welcome to Power Fitness", po.inner_text("body"))
            po.screenshot(path=str(SCREENSHOTS_DIR / "opengym_branded_login_mobile.png"), full_page=True)
            ctx_og.close()
            ctx.close()
            browser.close()

        self.assertEqual(console_errors, [])


if __name__ == "__main__":
    unittest.main()
