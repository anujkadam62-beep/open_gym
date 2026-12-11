"""Real Chromium end-to-end integration test across Loopveil Studio, openGym, and the shared gateway."""
import http.client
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
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = REPO_ROOT / "loopveil-backend"
STUDIO_DIR = REPO_ROOT / "Loopveil_Studio"
OPENGYM_FE_DIR = REPO_ROOT / "openGym" / "frontend"

sys.path.insert(0, str(BACKEND_DIR))
import server as lv_server  # noqa: E402

OWNER1_EMAIL = "owner1@alpha.test"
OWNER2_EMAIL = "owner2@beta.test"
PASSWORD = "StrongPassword!2026"
WS1 = "alpha-gym"
WS2 = "beta-gym"
KEY1 = "alpha-workspace-secret-key-at-least-32-chars"
KEY2 = "beta-workspace-secret-key-at-least-32-chars"


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_http(port, path="/", timeout_s=30.0):
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        try:
            conn = http.client.HTTPConnection("127.0.0.1", port, timeout=1)
            conn.request("GET", path)
            resp = conn.getresponse()
            resp.read()
            conn.close()
            if resp.status < 500:
                return
        except OSError:
            pass
        time.sleep(0.15)
    raise RuntimeError(f"Timed out waiting for 127.0.0.1:{port}{path}")


class BrowserOpenGymIntegrationTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.db_path = self.root / "loopveil.sqlite"
        self.og_data = self.root / "opengym-data"
        self.og_data.mkdir(parents=True, exist_ok=True)

        self.gw_port = free_port()
        self.lv_port = free_port()
        self.og_port = free_port()
        self.lv_origin = f"http://127.0.0.1:{self.lv_port}"
        self.og_origin = f"http://127.0.0.1:{self.og_port}"

        subprocess.run(
            [sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(self.db_path), "--init-owner"],
            input=f"Alpha Fitness\nOwner One\n{OWNER1_EMAIL}\n{PASSWORD}\n",
            text=True, check=True, capture_output=True,
        )
        subprocess.run(
            [sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(self.db_path), "--init-owner"],
            input=f"Beta Barbell\nOwner Two\n{OWNER2_EMAIL}\n{PASSWORD}\n",
            text=True, check=True, capture_output=True,
        )
        gyms = json.loads(
            subprocess.check_output(
                [sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(self.db_path), "--list-gyms"],
                text=True,
            )
        )
        by_name = {g["name"]: g["id"] for g in gyms}
        self.gym1 = by_name["Alpha Fitness"]
        self.gym2 = by_name["Beta Barbell"]
        subprocess.run(
            [sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(self.db_path), "--map-opengym", self.gym1, WS1],
            check=True, capture_output=True,
        )
        subprocess.run(
            [sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(self.db_path), "--map-opengym", self.gym2, WS2],
            check=True, capture_output=True,
        )

    def start_stack(self):
        env = {
            **os.environ,
            "GATEWAY_HOST": "127.0.0.1",
            "GATEWAY_PORT": str(self.gw_port),
            "LOOPVEIL_DB": str(self.db_path),
            "DATA_DIR": str(self.og_data),
            "LOOPVEIL_PUBLIC_ORIGIN": self.lv_origin,
            "LOOPVEIL_HTTPS": "0",
            "ORIGIN": self.og_origin,
            "RP_ID": "127.0.0.1",
            "PASSWORD_LOGIN": "1",
            "LOOPVEIL_OPENGYM_JOIN_URL": f"{self.og_origin}/gym-link",
            "LOOPVEIL_OPENGYM_WORKSPACE_KEYS": json.dumps({WS1: KEY1, WS2: KEY2}),
            "LOOPVEIL_WORKSPACE_KEYS": json.dumps({WS1: KEY1, WS2: KEY2}),
            "LOOPVEIL_POLL_MS": "0",
            "LOOPVEIL_SHARED_API": f"http://127.0.0.1:{self.gw_port}",
            "API_TARGET": f"http://127.0.0.1:{self.gw_port}",
            "API_ORIGIN": self.og_origin,
        }
        gw = subprocess.Popen(
            [sys.executable, "-u", str(BACKEND_DIR / "gateway.py"), "--host", "127.0.0.1", "--port", str(self.gw_port),
             "--loopveil-db", str(self.db_path), "--opengym-data", str(self.og_data)],
            env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        )
        wait_http(self.gw_port, "/api/health")

        lv_web = subprocess.Popen(
            [sys.executable, "-u", str(STUDIO_DIR / "serve_web.py"), "--host", "127.0.0.1", "--port", str(self.lv_port),
             "--api", f"http://127.0.0.1:{self.gw_port}"],
            env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        )
        wait_http(self.lv_port, "/")

        og_web = subprocess.Popen(
            [sys.executable, "-u", str(BACKEND_DIR / "serve_opengym.py"), "--host", "127.0.0.1", "--port", str(self.og_port),
             "--api", f"http://127.0.0.1:{self.gw_port}"],
            env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        )
        wait_http(self.og_port, "/")
        return gw, lv_web, og_web

    def stop_procs(self, procs):
        for p in procs:
            if p and p.poll() is None:
                p.terminate()
        for p in procs:
            if p:
                try:
                    p.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    p.kill()

    def test_full_browser_multi_gym_invitation_and_restart(self):
        gw, lv_web, og_web = self.start_stack()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch()
                owner1_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
                owner2_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
                member_ctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True)
                try:
                    errors = []
                    for ctx in (owner1_ctx, owner2_ctx, member_ctx):
                        ctx.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
                        ctx.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 500 else None)

                    # 1. Owner 1 signs into Loopveil Studio, creates plan + member, and creates invitation.
                    lv1 = owner1_ctx.new_page()
                    lv1.goto(self.lv_origin)
                    lv1.get_by_label("Email address").fill(OWNER1_EMAIL)
                    lv1.get_by_label("Password", exact=True).fill(PASSWORD)
                    lv1.get_by_role("button", name="Sign in", exact=True).click()
                    expect(lv1.get_by_role("heading", name="Gym overview")).to_be_visible()

                    # Create Monthly plan & add member Riya via UI.
                    lv1.get_by_role("navigation").get_by_role("link", name="Plans", exact=True).click()
                    lv1.get_by_role("button", name="New plan", exact=True).click()
                    dlg1 = lv1.locator("#action-form")
                    dlg1.get_by_label("Plan name").fill("Monthly")
                    dlg1.get_by_label("Duration in days").fill("30")
                    dlg1.get_by_label("Default fee (₹)").fill("1500")
                    dlg1.get_by_role("button", name="Save", exact=True).click()
                    expect(lv1.get_by_text("Monthly", exact=True).first).to_be_visible()

                    lv1.get_by_role("navigation").get_by_role("link", name="Members", exact=True).click()
                    lv1.get_by_role("button", name="Add member", exact=True).click()
                    dlg1.get_by_label("Full name").fill("Riya Sharma")
                    dlg1.get_by_label("Mobile number").fill("9876500001")
                    dlg1.get_by_role("button", name="Save", exact=True).click()
                    expect(lv1.get_by_role("heading", name="Riya Sharma")).to_be_visible()

                    # Activate membership with initial payment.
                    lv1.get_by_role("button", name="Renew or activate", exact=True).click()
                    dlg1.get_by_role("button", name="Save", exact=True).click()
                    lv1.get_by_role("button", name="Record payment", exact=True).click()
                    dlg1.get_by_role("button", name="Save", exact=True).click()
                    expect(lv1.get_by_text("Payment recorded")).to_be_visible()

                    # Create openGym invitation on member's openGym tab.
                    lv1.get_by_role("button", name="openGym", exact=True).click()
                    lv1.get_by_role("button", name="Create app invitation", exact=True).click()
                    expect(lv1.get_by_role("heading", name="openGym invitation")).to_be_visible()
                    inv1_url = lv1.locator(".codebox").inner_text().strip()
                    self.assertIn(f"?workspace={WS1}#invitation=", inv1_url)
                    lv1.get_by_role("button", name="Done", exact=True).click()

                    # 2. Signed-out member opens invitation at mobile width (390px), registers, confirms link, and sees My Gym.
                    og = member_ctx.new_page()
                    og.goto(inv1_url)
                    expect(og.get_by_test_id("pending-gym-banner")).to_be_visible()
                    # Token must be stripped from visible URL before/during sign-in.
                    self.assertNotIn("invitation=", og.url)
                    self.assertNotIn("workspace=", og.url)

                    og.get_by_role("button", name="Create new profile", exact=True).click()
                    pw_tab = og.get_by_role("button", name="Password", exact=True)
                    if pw_tab.count():
                        pw_tab.click()
                    og.get_by_placeholder("Your name").fill("riya")
                    og.get_by_placeholder("Password", exact=True).fill(PASSWORD)
                    og.get_by_placeholder("Repeat the password").fill(PASSWORD)
                    og.get_by_role("button", name="Create profile", exact=True).click()

                    # Preserved pending invitation routes to confirmation screen without exposing raw workspace IDs.
                    expect(og.get_by_role("heading", name="Confirm gym link")).to_be_visible()
                    expect(og.get_by_text("Alpha Fitness").first).to_be_visible()
                    expect(og.get_by_text(WS1)).to_have_count(0)
                    og.get_by_role("button", name="Confirm link", exact=True).click()

                    expect(og.get_by_test_id("my-gym-view")).to_be_visible()
                    expect(og.get_by_test_id("my-gym-card")).to_contain_text("Alpha Fitness")
                    expect(og.get_by_test_id("my-gym-card")).to_contain_text("LV0001")
                    expect(og.get_by_text("Monthly")).to_be_visible()
                    expect(og.get_by_text("1,500").first).to_be_visible()
                    # Mobile layout has no horizontal overflow.
                    self.assertEqual(og.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), True)

                    # Save a workout in openGym so we verify workouts remain intact after gym revocation.
                    og.evaluate("""async () => {
                      const today = new Date().toISOString().slice(0, 10);
                      await fetch('/api/data', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ state: { _rev: 0, workouts: [{ id: 'w-live-1', d: today, name: 'Squat Day', entries: [] }], routines: [] } })
                      });
                    }""")

                    # 3. Record a renewal + second payment in Loopveil and verify refresh in openGym shows both.
                    lv1.get_by_role("button", name="Overview", exact=True).click()
                    lv1.get_by_role("button", name="Renew or activate", exact=True).click()
                    dlg1.get_by_role("button", name="Save", exact=True).click()
                    lv1.get_by_role("button", name="Record payment", exact=True).click()
                    dlg1.get_by_role("button", name="Save", exact=True).click()
                    expect(lv1.get_by_text("Payment recorded")).to_be_visible()

                    og.get_by_role("button", name="Refresh", exact=True).first.click()
                    expect(og.get_by_text("Upcoming")).to_be_visible()
                    expect(og.get_by_text("Monthly")).to_have_count(2)

                    # 4. Replaying the accepted invitation creates no duplicate link; expired invitation is rejected.
                    og.goto(inv1_url)
                    expect(og.get_by_role("heading", name="Confirm gym link")).to_be_visible()
                    og.get_by_role("button", name="Confirm link", exact=True).click()
                    expect(og.get_by_test_id("my-gym-view")).to_be_visible()
                    expect(og.get_by_role("tablist", name="Linked gyms")).to_have_count(0)

                    # 5. Owner 2 (Gym 2) signs in, creates a plan, member, expired invite, and valid invite.
                    lv2 = owner2_ctx.new_page()
                    lv2.goto(self.lv_origin)
                    lv2.get_by_label("Email address").fill(OWNER2_EMAIL)
                    lv2.get_by_label("Password", exact=True).fill(PASSWORD)
                    lv2.get_by_role("button", name="Sign in", exact=True).click()
                    expect(lv2.get_by_role("heading", name="Gym overview")).to_be_visible()

                    lv2.get_by_role("navigation").get_by_role("link", name="Plans", exact=True).click()
                    lv2.get_by_role("button", name="New plan", exact=True).click()
                    dlg2 = lv2.locator("#action-form")
                    dlg2.get_by_label("Plan name").fill("Pro")
                    dlg2.get_by_label("Duration in days").fill("60")
                    dlg2.get_by_label("Default fee (₹)").fill("3000")
                    dlg2.get_by_role("button", name="Save", exact=True).click()

                    lv2.get_by_role("navigation").get_by_role("link", name="Members", exact=True).click()
                    lv2.get_by_role("button", name="Add member", exact=True).click()
                    dlg2.get_by_label("Full name").fill("Riya Gym Two")
                    dlg2.get_by_label("Mobile number").fill("9876500002")
                    dlg2.get_by_role("button", name="Save", exact=True).click()
                    lv2.get_by_role("button", name="Renew or activate", exact=True).click()
                    dlg2.get_by_role("button", name="Save", exact=True).click()

                    lv2.get_by_role("button", name="openGym", exact=True).click()
                    lv2.get_by_role("button", name="Create app invitation", exact=True).click()
                    inv2_exp_url = lv2.locator(".codebox").inner_text().strip()
                    lv2.get_by_role("button", name="Done", exact=True).click()

                    # Expire inv2_exp_url in SQLite and verify browser rejects it cleanly.
                    with sqlite3.connect(self.db_path) as conn:
                        conn.execute("UPDATE app_invitations SET expires=0 WHERE gym_id=?", (self.gym2,))
                    og.goto(inv2_exp_url)
                    og.get_by_role("button", name="Confirm link", exact=True).click()
                    expect(og.get_by_test_id("gym-link-error")).to_be_visible()
                    og.get_by_role("button", name="Cancel", exact=True).click()

                    # Issue valid Gym 2 invitation and link the same member to both gyms.
                    lv2.get_by_role("button", name="Create app invitation", exact=True).click()
                    expect(lv2.locator(".codebox")).not_to_have_text(inv2_exp_url)
                    inv2_url = lv2.locator(".codebox").inner_text().strip()
                    self.assertNotEqual(inv2_url, inv2_exp_url)
                    lv2.get_by_role("button", name="Done", exact=True).click()

                    og.goto(inv2_url)
                    og.get_by_role("button", name="Confirm link", exact=True).click()
                    expect(og.get_by_role("tablist", name="Linked gyms")).to_be_visible()
                    expect(og.get_by_role("tab", name="Alpha Fitness")).to_be_visible()
                    expect(og.get_by_role("tab", name="Beta Barbell")).to_be_visible()
                    og.get_by_role("tab", name="Beta Barbell").click()
                    expect(og.get_by_test_id("my-gym-card")).to_contain_text("Beta Barbell")
                    expect(og.get_by_text("Pro")).to_be_visible()

                    # 6. Revoke Gym 1 access in Loopveil -> openGym clears only Gym 1 and keeps Gym 2 + workouts.
                    lv1.get_by_role("button", name="openGym", exact=True).click()
                    lv1.get_by_role("button", name="Revoke app access", exact=True).click()
                    lv1.get_by_label("Required revocation reason").fill("Membership ended by owner")
                    lv1.get_by_role("button", name="Confirm", exact=True).click()
                    expect(lv1.get_by_text("Access revoked")).to_be_visible()

                    og.get_by_role("button", name="Refresh", exact=True).first.click()
                    expect(og.get_by_test_id("my-gym-revoked")).to_contain_text(WS1)
                    expect(og.get_by_test_id("my-gym-card")).to_contain_text("Beta Barbell")
                    expect(og.get_by_role("tab", name="Alpha Fitness")).to_have_count(0)

                    # Verify workout survived revocation.
                    og.goto(self.og_origin + "/#/history")
                    expect(og.get_by_text("Squat Day")).to_be_visible()

                    self.assertEqual(errors, [])
                finally:
                    owner1_ctx.close()
                    owner2_ctx.close()
                    member_ctx.close()
                    browser.close()

            # 7. Restart shared gateway and verify persistence of both gyms and active link (Beta Barbell).
            self.stop_procs([gw])
            gw = subprocess.Popen(
                [sys.executable, "-u", str(BACKEND_DIR / "gateway.py"), "--host", "127.0.0.1", "--port", str(self.gw_port),
                 "--loopveil-db", str(self.db_path), "--opengym-data", str(self.og_data)],
                env={
                    **os.environ,
                    "GATEWAY_HOST": "127.0.0.1",
                    "GATEWAY_PORT": str(self.gw_port),
                    "LOOPVEIL_DB": str(self.db_path),
                    "DATA_DIR": str(self.og_data),
                    "LOOPVEIL_PUBLIC_ORIGIN": self.lv_origin,
                    "LOOPVEIL_HTTPS": "0",
                    "ORIGIN": self.og_origin,
                    "RP_ID": "127.0.0.1",
                    "PASSWORD_LOGIN": "1",
                    "LOOPVEIL_OPENGYM_JOIN_URL": f"{self.og_origin}/gym-link",
                    "LOOPVEIL_OPENGYM_WORKSPACE_KEYS": json.dumps({WS1: KEY1, WS2: KEY2}),
                    "LOOPVEIL_WORKSPACE_KEYS": json.dumps({WS1: KEY1, WS2: KEY2}),
                    "LOOPVEIL_POLL_MS": "0",
                },
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
            )
            wait_http(self.gw_port, "/api/health")

            with sync_playwright() as p:
                browser = p.chromium.launch()
                member_ctx2 = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True)
                try:
                    og2 = member_ctx2.new_page()
                    og2.goto(self.og_origin)
                    og2.get_by_role("button", name="Sign in with password", exact=True).click()
                    og2.get_by_placeholder("Name or e-mail").fill("riya")
                    og2.get_by_placeholder("Password", exact=True).fill(PASSWORD)
                    og2.get_by_role("button", name="Sign in", exact=True).click()
                    expect(og2.get_by_test_id("home-my-gym-card")).to_be_visible()
                    if og2.locator("#modal-root.open").count():
                        og2.keyboard.press("Escape")
                        expect(og2.locator("#modal-root.open")).to_have_count(0)
                    og2.get_by_test_id("home-my-gym-card").click()
                    expect(og2.get_by_test_id("my-gym-card")).to_contain_text("Beta Barbell")
                    expect(og2.get_by_text("Pro")).to_be_visible()

                    # Verify sign-out clears cached private gym data in browser localStorage.
                    og2.goto(self.og_origin + "/#/settings/account")
                    og2.get_by_text("Sign out", exact=True).click()
                    og2.get_by_role("dialog", name="Sign out?").get_by_role("button", name="Sign out", exact=True).click()
                    expect(og2.get_by_role("button", name="Sign in with password", exact=True)).to_be_visible()
                    cache_keys = og2.evaluate("Object.keys(localStorage).filter(k => k.startsWith('og_my_gym_'))")
                    self.assertEqual(cache_keys, [])
                finally:
                    member_ctx2.close()
                    browser.close()
        finally:
            self.stop_procs([og_web, lv_web, gw])


if __name__ == "__main__":
    unittest.main()
