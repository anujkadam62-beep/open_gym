"""Comprehensive OWASP-aligned security hardening regression suite (Loopveil + openGym)."""
import http.cookiejar
import json
import os
import shutil
import socket
import sqlite3
import stat
import struct
import subprocess
import sys
import tempfile
import time
import unittest
import uuid
import zlib
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPCookieProcessor, Request, build_opener

from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = REPO_ROOT / "loopveil-backend"
STUDIO_DIR = REPO_ROOT / "Loopveil_Studio"
CRM_DIR = REPO_ROOT / "Loopveil_CRM"
sys.path.insert(0, str(BACKEND_DIR))

import mfa_service  # noqa: E402
import app_access  # noqa: E402
import opengym_bridge  # noqa: E402
import security_utils  # noqa: E402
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


def make_png_bytes(width: int, height: int) -> bytes:
    """Create a tiny valid PNG with arbitrary IHDR dimensions (for bomb/dimension testing)."""
    def chunk(ctype: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + ctype + data + struct.pack(">I", zlib.crc32(ctype + data) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    idat = zlib.compress(b"\x00\xff\x00\x00")
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


class SecClient:
    def __init__(self, base_url, origin=None):
        self.base_url = base_url.rstrip("/")
        self.origin = origin or self.base_url
        self.cj = http.cookiejar.CookieJar()
        self.opener = build_opener(HTTPCookieProcessor(self.cj))
        self.last_headers = {}

    def cookie(self, name):
        return next((c.value for c in self.cj if c.name == name), "")

    def req(self, method, path, body=None, expected=None, headers=None, send_csrf=True):
        hdrs = {"Origin": self.origin, "Referer": self.origin + "/"}
        if method.upper() not in ("GET", "HEAD", "OPTIONS") and send_csrf:
            csrf = self.cookie("lv_csrf")
            if csrf:
                hdrs["X-CSRF-Token"] = csrf
        if headers:
            hdrs.update(headers)
        data = None
        if body is not None:
            hdrs.setdefault("Content-Type", "application/json")
            data = json.dumps(body).encode("utf-8") if not isinstance(body, (bytes, str)) else (
                body.encode("utf-8") if isinstance(body, str) else body
            )
        request = Request(self.base_url + path, data=data, headers=hdrs, method=method)
        try:
            resp = self.opener.open(request, timeout=10)
        except HTTPError as err:
            resp = err
        with resp:
            self.last_headers = {k.lower(): v for k, v in resp.headers.items()}
            raw = resp.read().decode("utf-8", errors="replace")
            parsed = json.loads(raw) if raw.strip().startswith(("{", "[")) else raw
            if expected is not None and resp.code != expected:
                raise AssertionError(f"{method} {path}: expected {expected}, got {resp.code} ({parsed})")
            return resp.code, parsed


class SecurityHardeningSuite(unittest.TestCase):
    def _boot_stack(self, extra_env=None):
        self.tmp = Path(tempfile.mkdtemp(prefix="lv_sec_"))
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
            "LOOPVEIL_MASTER_KEY": "sec-test-master-key-0123456789abcdef0123",
            "LOOPVEIL_GATEWAY_HOST": "127.0.0.1",
            "LOOPVEIL_GATEWAY_PORT": str(self.gw_port),
            "LOOPVEIL_PUBLIC_ORIGIN": f"http://127.0.0.1:{self.studio_port}",
            "LOOPVEIL_CRM_ORIGIN": f"http://127.0.0.1:{self.crm_port}",
            "OPENGYM_PUBLIC_ORIGIN": f"http://127.0.0.1:{self.og_port}",
            "ORIGIN": f"http://127.0.0.1:{self.og_port}",
            "RP_ID": "127.0.0.1",
            "LOOPVEIL_OPENGYM_JOIN_URL": f"http://127.0.0.1:{self.og_port}/gym-link",
            "LOOPVEIL_EVAL_INTERVAL_S": "0",
            "LOOPVEIL_HTTPS": "0",
            "PASSWORD_LOGIN": "1",
            "LOOPVEIL_COMMERCIAL": "1",
            "ALLOW_GUEST": "0",
        })
        if extra_env:
            self.env.update(extra_env)

        self.procs = []
        self.logs = []
        cmds = [
            ([sys.executable, "-u", str(BACKEND_DIR / "gateway.py"), "--host", "127.0.0.1", "--port", str(self.gw_port), "--loopveil-db", str(self.db_path), "--opengym-data", str(self.og_data)], f"http://127.0.0.1:{self.gw_port}/api/public/gyms"),
            ([sys.executable, "-u", str(STUDIO_DIR / "serve_web.py"), "--host", "127.0.0.1", "--port", str(self.studio_port), "--api", f"http://127.0.0.1:{self.gw_port}"], f"http://127.0.0.1:{self.studio_port}/"),
            ([sys.executable, "-u", str(BACKEND_DIR / "serve_opengym.py"), "--host", "127.0.0.1", "--port", str(self.og_port), "--api", f"http://127.0.0.1:{self.gw_port}"], f"http://127.0.0.1:{self.og_port}/"),
            ([sys.executable, "-u", str(CRM_DIR / "serve_crm.py"), "--host", "127.0.0.1", "--port", str(self.crm_port), "--gateway-host", "127.0.0.1", "--gateway-port", str(self.gw_port)], f"http://127.0.0.1:{self.crm_port}/"),
        ]
        for cmd, url in cmds:
            lf = tempfile.TemporaryFile()
            self.logs.append(lf)
            proc = subprocess.Popen(cmd, cwd=str(REPO_ROOT), env=self.env, stdout=lf, stderr=subprocess.STDOUT)
            self.procs.append(proc)
            self.addCleanup(lambda p=proc, f=lf: (p.terminate(), p.wait(timeout=5), f.close()))
            wait_http(url)

    def test_01_cryptographic_hashing_and_legacy_pbkdf2_upgrade(self):
        self._boot_stack()
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        salt = "a" * 32
        import hashlib
        legacy_pw = "LegacyStrongPass!2026"
        legacy_hash = salt + ":" + hashlib.pbkdf2_hmac("sha256", legacy_pw.encode(), salt.encode(), 260000).hex()
        with conn:
            conn.execute("INSERT INTO gyms(id,name,slug,pack,trial_end,enabled,created) VALUES ('g_hash','Hash Gym','hashgym','Trial','2099-12-31',1,'2026-01-01')")
            conn.execute("INSERT INTO users(id,gym_id,role,name,email,pass,active,created) VALUES ('u_hash','g_hash','owner','Hash Owner','hash@example.test',?,1,'2026-01-01')", (legacy_hash,))
            conn.execute("INSERT INTO crm_operators(id,name,email,pass,active,created) VALUES ('op_sec','Ops','ops@sec.test',?,1,'2026-01-01')", (lv_server.password("OpsStrongPass!2026"),))
        conn.close()

        client = SecClient(f"http://127.0.0.1:{self.studio_port}")
        # Common password rejected on new password changes
        client.req("POST", "/api/login", {"email": "hash@example.test", "password": legacy_pw}, expected=200)
        client.req("POST", "/api/change-password", {"current_password": legacy_pw, "new_password": "password1234"}, expected=400)

        # Verify transparent upgrade from PBKDF2 to Argon2id on login!
        conn = sqlite3.connect(self.db_path)
        stored = conn.execute("SELECT pass FROM users WHERE id='u_hash'").fetchone()[0]
        conn.close()
        self.assertTrue(stored.startswith("$argon2id$"), f"Expected Argon2id rehash, got {stored[:16]}")

        # Verify DB file permissions on POSIX
        mode = stat.S_IMODE(os.stat(self.db_path).st_mode)
        self.assertEqual(mode & 0o077, 0, f"DB permissions too permissive: {oct(mode)}")

    def test_02_csrf_cors_and_security_headers(self):
        self._boot_stack()
        subprocess.run([
            sys.executable, str(BACKEND_DIR / "server.py"),
            "--db", str(self.db_path), "--init-operator",
        ], input="Sec Ops\nops@sec.test\nOpsStrong!2026\n", text=True, check=True, env=self.env, capture_output=True)

        crm = SecClient(f"http://127.0.0.1:{self.crm_port}")
        _, login_res = crm.req("POST", "/api/crm/login", {"email": "ops@sec.test", "password": "OpsStrong!2026"}, expected=200)
        self.assertTrue(login_res.get("csrf_token"))

        # Security headers verified
        self.assertEqual(crm.last_headers.get("x-frame-options"), "DENY")
        self.assertEqual(crm.last_headers.get("x-content-type-options"), "nosniff")
        self.assertIn("script-src 'self'", crm.last_headers.get("content-security-policy", ""))
        self.assertNotIn("unsafe-inline", crm.last_headers.get("content-security-policy", ""))

        # Omitting X-CSRF-Token on state-changing endpoint blocked with 403
        crm.req("POST", "/api/crm/packages", {"pack": "App Only", "setup_fee": 9000, "monthly_fee": 1250, "trial_days": 14}, expected=403, send_csrf=False)
        # Wrong X-CSRF-Token blocked with 403
        crm.req("POST", "/api/crm/packages", {"pack": "App Only", "setup_fee": 9000, "monthly_fee": 1250, "trial_days": 14}, expected=403, send_csrf=False, headers={"X-CSRF-Token": "0" * 64})
        # Cross-origin blocked with 403
        crm.req("POST", "/api/crm/packages", {"pack": "App Only", "setup_fee": 9000, "monthly_fee": 1250, "trial_days": 14}, expected=403, headers={"Origin": "https://evil.example", "Sec-Fetch-Site": "cross-site"})
        # Valid CSRF token succeeds
        crm.req("POST", "/api/crm/packages", {"pack": "App Only", "setup_fee": 9000, "monthly_fee": 1250, "trial_days": 14}, expected=200)

        # CORS arbitrary origin reflection blocked on openGym API
        og = SecClient(f"http://127.0.0.1:{self.og_port}")
        og.req("GET", "/api/config", headers={"Origin": "https://evil-attacker.test"}, expected=200)
        self.assertNotIn("access-control-allow-origin", og.last_headers)

    def test_03_mfa_enrollment_anti_replay_recovery_and_enforcement(self):
        self._boot_stack({"LOOPVEIL_REQUIRE_MFA": "1"})
        subprocess.run([
            sys.executable, str(BACKEND_DIR / "server.py"),
            "--db", str(self.db_path), "--init-operator",
        ], input="MFA Ops\nmfa@sec.test\nOpsStrong!2026\n", text=True, check=True, env=self.env, capture_output=True)

        crm = SecClient(f"http://127.0.0.1:{self.crm_port}")
        _, login_res = crm.req("POST", "/api/crm/login", {"email": "mfa@sec.test", "password": "OpsStrong!2026"}, expected=200)
        self.assertTrue(login_res.get("mfa_enrollment_required"))
        # Enforced MFA blocks business operations before enrollment
        crm.req("POST", "/api/crm/gyms/create", {"name": "Blocked Gym"}, expected=403)

        # Start MFA enrollment
        _, enroll_start = crm.req("POST", "/api/crm/mfa/enroll/start", {}, expected=200)
        secret = enroll_start["secret"]
        self.assertIn("otpauth://totp/", enroll_start["otpauth_uri"])

        step = int(time.time()) // 30
        code = mfa_service.totp_at_step(secret, step)
        # Wrong code rejected
        crm.req("POST", "/api/crm/mfa/enroll/confirm", {"enroll_token": enroll_start["enroll_token"], "code": "000000"}, expected=400)
        # Confirm enrollment
        _, conf = crm.req("POST", "/api/crm/mfa/enroll/confirm", {"enroll_token": enroll_start["enroll_token"], "code": code}, expected=200)
        recovery_codes = conf["recovery_codes"]
        self.assertEqual(len(recovery_codes), 8)

        # Encrypted TOTP secret at rest
        conn = sqlite3.connect(self.db_path)
        enc_secret = conn.execute("SELECT mfa_secret_enc FROM crm_operators WHERE email='mfa@sec.test'").fetchone()[0]
        conn.close()
        self.assertTrue(enc_secret.startswith("v1:"))
        self.assertNotIn(secret, enc_secret)

        # Re-login now requires MFA challenge without issuing session prematurely
        crm2 = SecClient(f"http://127.0.0.1:{self.crm_port}")
        _, step1 = crm2.req("POST", "/api/crm/login", {"email": "mfa@sec.test", "password": "OpsStrong!2026"}, expected=200)
        self.assertTrue(step1.get("mfa_required"))
        crm2.req("GET", "/api/crm/overview", expected=401)

        # Replaying the already-used TOTP step is rejected!
        crm2.req("POST", "/api/crm/mfa/login", {"mfa_token": step1["mfa_token"], "code": code}, expected=401)
        # Single-use recovery code works once and fails on reuse
        crm2.req("POST", "/api/crm/mfa/login", {"mfa_token": step1["mfa_token"], "code": recovery_codes[0]}, expected=200)
        crm2.req("GET", "/api/crm/overview", expected=200)

        crm3 = SecClient(f"http://127.0.0.1:{self.crm_port}")
        _, step1b = crm3.req("POST", "/api/crm/login", {"email": "mfa@sec.test", "password": "OpsStrong!2026"}, expected=200)
        crm3.req("POST", "/api/crm/mfa/login", {"mfa_token": step1b["mfa_token"], "code": recovery_codes[0]}, expected=401)

        # Audited CLI --reset-mfa recovers account and invalidates sessions
        subprocess.run([
            sys.executable, str(BACKEND_DIR / "server.py"),
            "--db", str(self.db_path), "--reset-mfa", "mfa@sec.test", "--operator",
        ], check=True, env=self.env, capture_output=True)
        crm2.req("GET", "/api/crm/overview", expected=401)

    def test_04_sqli_bola_rbac_uploads_csv_ssrf_and_log_redaction(self):
        self._boot_stack()
        subprocess.run([
            sys.executable, str(BACKEND_DIR / "server.py"),
            "--db", str(self.db_path), "--init-operator",
        ], input="Ops\nops2@sec.test\nOpsStrong!2026\n", text=True, check=True, env=self.env, capture_output=True)

        crm = SecClient(f"http://127.0.0.1:{self.crm_port}")
        crm.req("POST", "/api/crm/login", {"email": "ops2@sec.test", "password": "OpsStrong!2026"}, expected=200)
        _, g1_res = crm.req("POST", "/api/crm/gyms/create", {"name": "Alpha", "owner_name": "O1", "owner_email": "o1@a.test", "owner_password": "StrongAlpha!2026", "pack": "App + CRM"}, expected=200)
        _, g2_res = crm.req("POST", "/api/crm/gyms/create", {"name": "Beta", "owner_name": "O2", "owner_email": "o2@b.test", "owner_password": "StrongBeta!2026", "pack": "App + CRM"}, expected=200)
        g1_id = g1_res["gym"]["id"]
        g2_id = g2_res["gym"]["id"]

        o1 = SecClient(f"http://127.0.0.1:{self.studio_port}")
        o2 = SecClient(f"http://127.0.0.1:{self.studio_port}")
        o1.req("POST", "/api/login", {"email": "o1@a.test", "password": "StrongAlpha!2026"}, expected=200)
        o2.req("POST", "/api/login", {"email": "o2@b.test", "password": "StrongBeta!2026"}, expected=200)

        # Create a member with CSV formula payload in Beta & PNG bomb rejection
        import base64
        bomb_png = "data:image/png;base64," + base64.b64encode(make_png_bytes(5000, 5000)).decode()
        o2.req("POST", "/api/action", {"action": "member_add", "request_id": uuid.uuid4().hex, "data": {"name": "Bomb", "phone": "+919800000001", "photo": bomb_png}}, expected=400)
        polyglot_png = "data:image/png;base64," + base64.b64encode(make_png_bytes(16, 16) + b"<script>alert(1)</script>").decode()
        o2.req("POST", "/api/action", {"action": "member_add", "request_id": uuid.uuid4().hex, "data": {"name": "Poly", "phone": "+919800000001", "photo": polyglot_png}}, expected=400)

        _, m2 = o2.req("POST", "/api/action", {"action": "member_add", "request_id": uuid.uuid4().hex, "data": {"name": "=CMD('calc')", "phone": "+919800000002"}}, expected=200)
        m2_id = m2["id"]

        # BOLA / Cross-tenant isolation: O1 cannot read or mutate Beta's member or spoof gym_id
        o1.req("GET", f"/api/members/{m2_id}", expected=404)
        o1.req("GET", f"/api/members?gym_id={g2_id}", expected=403)
        o1.req("POST", "/api/action", {"action": "member_edit", "request_id": uuid.uuid4().hex, "data": {"id": m2_id, "name": "Hacked", "phone": "+919800000002"}}, expected=404)

        # CSV Formula neutralization check
        _, csv_out = o2.req("GET", "/api/export/members", expected=200)
        self.assertIn("'=CMD('calc')", csv_out)

        # SQLi input in login & member search must not leak or error
        from urllib.parse import quote
        bad = SecClient(f"http://127.0.0.1:{self.studio_port}")
        bad.req("POST", "/api/login", {"email": "o1@a.test' OR '1'='1", "password": "StrongAlpha!2026"}, expected=400)
        _, sqli_res = o1.req("GET", "/api/members?q=" + quote("' OR 1=1--"), expected=200)
        self.assertEqual(sqli_res["items"], [])
        o1.req("GET", "/api/members?sort=" + quote("id;DROP TABLE members"), expected=400)

        # RBAC: receptionist cannot execute owner-only actions or CRM calls
        o1.req("POST", "/api/action", {"action": "staff_invite", "request_id": uuid.uuid4().hex, "data": {"name": "Desk1", "email": "desk1@a.test", "role": "reception"}}, expected=200)
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("UPDATE gyms SET enabled=1 WHERE id=?", (g1_id,))
        desk_id = lv_server.uid()
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("INSERT INTO users(id,gym_id,role,name,email,pass,active,created) VALUES (?,?,'reception','Desk1','desk1@a.test',?,1,'2026-01-01')", (desk_id, g1_id, lv_server.password("DeskStrong!2026")))
        desk = SecClient(f"http://127.0.0.1:{self.studio_port}")
        desk.req("POST", "/api/login", {"email": "desk1@a.test", "password": "DeskStrong!2026"}, expected=200)
        desk.req("POST", "/api/action", {"action": "plan", "request_id": uuid.uuid4().hex, "data": {"name": "HackPlan", "days": 30, "fee": 100, "active": 1}}, expected=403)
        desk.req("GET", "/api/crm/overview", expected=401)

        # Studio Owner TOTP MFA enrollment, step-up & login challenge
        _, st_enr = o1.req("POST", "/api/account/mfa/enroll/start", {}, expected=200)
        st_step = int(time.time()) // 30
        st_code = mfa_service.totp_at_step(st_enr["secret"], st_step)
        _, st_conf = o1.req("POST", "/api/account/mfa/enroll/confirm", {"enroll_token": st_enr["enroll_token"], "code": st_code}, expected=200)
        self.assertEqual(len(st_conf["recovery_codes"]), 8)
        o1_re = SecClient(f"http://127.0.0.1:{self.studio_port}")
        _, o1_l1 = o1_re.req("POST", "/api/login", {"email": "o1@a.test", "password": "StrongAlpha!2026"}, expected=200)
        self.assertTrue(o1_l1.get("mfa_required"))
        o1_re.req("GET", "/api/workspace", expected=401)
        o1_re.req("POST", "/api/login/mfa", {"mfa_token": o1_l1["mfa_token"], "code": st_conf["recovery_codes"][0]}, expected=200)
        o1_re.req("GET", "/api/workspace", expected=200)

        # Rate limiting on brute-force password login returns 429 + Retry-After
        brute = SecClient(f"http://127.0.0.1:{self.studio_port}")
        got_429 = False
        for _ in range(12):
            code, _ = brute.req("POST", "/api/login", {"email": "o1@a.test", "password": "WrongPassword!99"})
            if code == 429:
                got_429 = True
                self.assertEqual(brute.last_headers.get("retry-after"), "60")
                break
        self.assertTrue(got_429, "Expected HTTP 429 rate limit on repeated bad logins")

        # Log sanitization & production validator checks
        redacted = security_utils.sanitize_log_line("GET /x?token=secret123\r\nCookie: lv_auth=abc Bearer topsecret")
        self.assertNotIn("\n", redacted)
        self.assertNotIn("secret123", redacted)
        self.assertNotIn("topsecret", redacted)
        self.assertNotIn("=abc", redacted)
        self.assertTrue(security_utils.validate_production_config({"LOOPVEIL_MASTER_KEY": "short", "LOOPVEIL_HTTPS": "0"}, demo_enabled=True))
        self.assertIsNone(opengym_bridge._validated_internal_api_base("http://169.254.169.254/latest"))
        self.assertIsNone(opengym_bridge._validated_internal_api_base("file:///etc/passwd"))

    def test_05_session_idle_expiry_and_browser_xss_token_audit(self):
        self._boot_stack({"LOOPVEIL_SESSION_IDLE_SECONDS": "300"})
        subprocess.run([
            sys.executable, str(BACKEND_DIR / "server.py"),
            "--db", str(self.db_path), "--init-operator",
        ], input="Ops\nops3@sec.test\nOpsStrong!2026\n", text=True, check=True, env=self.env, capture_output=True)

        crm = SecClient(f"http://127.0.0.1:{self.crm_port}")
        crm.req("POST", "/api/crm/login", {"email": "ops3@sec.test", "password": "OpsStrong!2026"}, expected=200)
        xss_name = "<img src=x onerror=\"window.__xssExecuted=true\">Studio"
        crm.req("POST", "/api/crm/gyms/create", {"name": xss_name, "owner_name": "XSS Owner", "owner_email": "xss@owner.test", "owner_password": "StrongXssPass!2026", "pack": "App + CRM"}, expected=200)

        # Browser DOM XSS + localStorage auth token check in Playwright
        with sync_playwright() as p:
            browser = p.chromium.launch()
            ctx = browser.new_context()
            page = ctx.new_page()
            page.goto(f"http://127.0.0.1:{self.studio_port}/signin")
            page.fill("input[name=email]", "xss@owner.test")
            page.fill("input[name=password]", "StrongXssPass!2026")
            page.click("button[type=submit]")
            page.wait_for_selector(".gym-heading")
            self.assertEqual(page.locator(".gym-heading").inner_text().strip(), xss_name)
            xss_hit = page.evaluate("() => Boolean(window.__xssExecuted)")
            self.assertFalse(xss_hit)
            storage_dump = page.evaluate("() => ({ ls: JSON.stringify(localStorage), ss: JSON.stringify(sessionStorage) })")
            self.assertNotIn("lv_auth", storage_dump["ls"])
            self.assertNotIn("lv_auth", storage_dump["ss"])
            browser.close()

        # Verify idle timeout expiration invalidates stale session
        owner = SecClient(f"http://127.0.0.1:{self.studio_port}")
        owner.req("POST", "/api/login", {"email": "xss@owner.test", "password": "StrongXssPass!2026"}, expected=200)
        owner.req("GET", "/api/workspace", expected=200)
        conn = sqlite3.connect(self.db_path)
        with conn:
            conn.execute("UPDATE sessions SET last_seen_at=?", (int(time.time()) - 400,))
        conn.close()
        owner.req("GET", "/api/workspace", expected=401)

    def test_06_encrypted_backup_restore_google_mfa_and_offline_grant_guard(self):
        self._boot_stack({"LOOPVEIL_MFA_ENFORCED": "0"})
        subprocess.run([
            sys.executable, str(BACKEND_DIR / "server.py"),
            "--db", str(self.db_path), "--init-operator",
        ], input="Ops6\nops6@sec.test\nOpsStrong!2026\n", text=True, check=True, env=self.env, capture_output=True)

        crm = SecClient(f"http://127.0.0.1:{self.crm_port}")
        crm.req("POST", "/api/crm/login", {"email": "ops6@sec.test", "password": "OpsStrong!2026"}, expected=200)
        crm.req("POST", "/api/crm/gyms/create", {"name": "Backup Gym", "owner_name": "B Owner", "owner_email": "owner6@sec.test", "owner_password": "StrongPassword!6", "pack": "App + CRM"}, expected=200)

        # 1. Encrypted SQLite backup, permission check (0600), verify, tamper detection, and restore
        enc_bak = self.tmp / "encrypted-bak.sqlite.enc"
        subprocess.run([sys.executable, str(BACKEND_DIR / "backup.py"), str(self.db_path), str(enc_bak), "--encrypt"], check=True, env=self.env, capture_output=True)
        self.assertEqual(stat.S_IMODE(enc_bak.stat().st_mode), 0o600)
        raw_bak = enc_bak.read_bytes()
        self.assertTrue(raw_bak.startswith(b"LVBK1\n"))
        self.assertNotIn(b"SQLite format 3", raw_bak)
        self.assertNotIn(b"owner6@sec.test", raw_bak)
        subprocess.run([sys.executable, str(BACKEND_DIR / "backup.py"), "--verify", str(enc_bak)], check=True, env=self.env, capture_output=True)
        restored_db = self.tmp / "restored.sqlite"
        subprocess.run([sys.executable, str(BACKEND_DIR / "backup.py"), "--restore", str(enc_bak), "--to", str(restored_db)], check=True, env=self.env, capture_output=True)
        self.assertEqual(stat.S_IMODE(restored_db.stat().st_mode), 0o600)
        rc = sqlite3.connect(restored_db)
        self.assertEqual(rc.execute("SELECT email FROM users WHERE email='owner6@sec.test'").fetchone()[0], "owner6@sec.test")
        rc.close()

        # Tampered backup ciphertext must be rejected by EtM MAC
        tampered = bytearray(raw_bak)
        tampered[-4] ^= 0xFF
        tampered_path = self.tmp / "tampered.sqlite.enc"
        tampered_path.write_bytes(bytes(tampered))
        tamper_run = subprocess.run([sys.executable, str(BACKEND_DIR / "backup.py"), "--verify", str(tampered_path)], env=self.env, capture_output=True)
        self.assertNotEqual(tamper_run.returncode, 0)

        # 2. session_mfa_verified=0 cannot access protected endpoints (Studio & CRM), even with allow_unmfa routes
        owner = SecClient(f"http://127.0.0.1:{self.studio_port}")
        owner.req("POST", "/api/login", {"email": "owner6@sec.test", "password": "StrongPassword!6"}, expected=200)
        st_start = owner.req("POST", "/api/account/mfa/enroll/start", {}, expected=200)[1]
        now_step = int(time.time()) // 30
        code_ok = mfa_service.totp_at_step(st_start["secret"], now_step - 1)
        owner.req("POST", "/api/account/mfa/enroll/confirm", {"enroll_token": st_start["enroll_token"], "code": code_ok}, expected=200)

        conn = sqlite3.connect(self.db_path)
        with conn:
            conn.execute("UPDATE sessions SET mfa_verified=0")
        conn.close()
        owner.req("GET", "/api/workspace", expected=401)
        owner.req("GET", "/api/account", expected=401)

        # 3. Google OAuth for MFA-enabled owner enforces MFA challenge (never bypasses MFA)
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        with conn:
            uid = conn.execute("SELECT id FROM users WHERE email=?", ("owner6@sec.test",)).fetchone()["id"]
            conn.execute("DELETE FROM sessions")
            conn.execute("INSERT INTO external_identities(provider,subject,user_id,linked_at) VALUES (?,?,?,?)", ("google", "g-sub-mfa", uid, "2026-12-11"))
        conn.close()
        # Invoke finish_google via bound Handler mock to verify MFA challenge issuance
        conn2 = sqlite3.connect(self.db_path)
        conn2.row_factory = lambda cursor, row: {col[0]: row[i] for i, col in enumerate(cursor.description)}
        with conn2:
            h_obj = lv_server.Handler.__new__(lv_server.Handler)
            h_obj.headers = {"User-Agent": "SecTest"}
            dest, ck, _ = h_obj.finish_google(conn2, {"purpose": "signin", "session_token": ""}, {"subject": "g-sub-mfa", "email": "owner6@sec.test"})
        conn2.close()
        self.assertEqual(dest, "/signin?mfa=required")
        self.assertIn("lv_mfa_challenge=", ck)
        self.assertNotIn("lv_auth=", ck)

        # Complete Google MFA challenge via /api/login/mfa using HttpOnly cookie value
        mfa_cookie_val = ck.split("lv_mfa_challenge=", 1)[1].split(";", 1)[0]
        g_mfa = SecClient(f"http://127.0.0.1:{self.studio_port}")
        g_mfa.cj.set_cookie(http.cookiejar.Cookie(0, "lv_mfa_challenge", mfa_cookie_val, None, False, "127.0.0.1", False, False, "/", True, False, None, True, None, None, {}))
        step_code = mfa_service.totp_at_step(st_start["secret"], int(time.time()) // 30)
        g_mfa.req("POST", "/api/login/mfa", {"code": step_code}, expected=200)
        g_mfa.req("GET", "/api/workspace", expected=200)

        # 4. Offline grant refuses missing workspace key (no predictable _digest(gym_id) fallback)
        conn3 = sqlite3.connect(self.db_path)
        conn3.row_factory = lambda cursor, row: {col[0]: row[i] for i, col in enumerate(cursor.description)}
        with self.assertRaises(ValueError):
            app_access.issue_offline_grant(conn3, "ws-nonexistent-no-key", "gym-1", "mem-1", "acct-1", 24)
        conn3.close()

        # 5. CRM Playwright DOM XSS verification with harmless marker
        crm_xss = "<img src=x onerror=\"window.__crmXss=true\">CRM Gym"
        crm.req("POST", "/api/crm/gyms/create", {"name": crm_xss, "owner_name": "CRM XSS", "owner_email": "crmxss@sec.test", "owner_password": "StrongPassword!7", "pack": "App + CRM"}, expected=200)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            page.goto(f"http://127.0.0.1:{self.crm_port}/")
            page.fill("input[name=email]", "ops6@sec.test")
            page.fill("input[name=password]", "OpsStrong!2026")
            page.click("button[type=submit]")
            page.wait_for_selector("table")
            self.assertFalse(page.evaluate("() => Boolean(window.__crmXss)"))
            storage = page.evaluate("() => ({ ls: JSON.stringify(localStorage), ss: JSON.stringify(sessionStorage) })")
            self.assertNotIn("lv_crm_auth", storage["ls"])
            self.assertNotIn("lv_crm_auth", storage["ss"])
            browser.close()

    def test_07_mandatory_mfa_pre_mfa_isolation_idempotency_and_proxy_hardening(self):
        # 1. Boot with mandatory MFA and tight auth burst limit (must NOT throttle general API reads)
        self._boot_stack({"LOOPVEIL_REQUIRE_MFA": "1", "LOOPVEIL_GATEWAY_AUTH_LIMIT": "3", "LOOPVEIL_GATEWAY_API_LIMIT": "200"})
        subprocess.run([
            sys.executable, str(BACKEND_DIR / "server.py"),
            "--db", str(self.db_path), "--init-operator",
        ], input="Ops7\nops7@sec.test\nOpsStrong!2026\n", text=True, check=True, env=self.env, capture_output=True)

        # Serve CRM sets Cache-Control: no-store
        crm_page = SecClient(f"http://127.0.0.1:{self.crm_port}")
        crm_page.req("GET", "/", expected=200)
        self.assertEqual(crm_page.last_headers.get("cache-control"), "no-store")

        # Cross-origin between Studio and CRM is rejected
        cross = SecClient(f"http://127.0.0.1:{self.crm_port}", origin=f"http://127.0.0.1:{self.studio_port}")
        cross.req("POST", "/api/crm/login", {"email": "ops7@sec.test", "password": "OpsStrong!2026"}, expected=403)

        # Pre-MFA CRM overview returns zeroed/empty payload until MFA is enrolled
        crm = SecClient(f"http://127.0.0.1:{self.crm_port}")
        crm.req("POST", "/api/crm/login", {"email": "ops7@sec.test", "password": "OpsStrong!2026"}, expected=200)
        _, ov_pre = crm.req("GET", "/api/crm/overview", expected=200)
        self.assertTrue(ov_pre.get("mfa_enrollment_required"))
        self.assertEqual(ov_pre.get("gyms"), [])
        self.assertEqual(ov_pre.get("pending_owners"), [])
        crm.req("GET", "/api/crm/gyms", expected=403)

        # Enroll CRM MFA, then verify disabling MFA is blocked when LOOPVEIL_REQUIRE_MFA=1
        enr = crm.req("POST", "/api/crm/mfa/enroll/start", {}, expected=200)[1]
        code0 = mfa_service.totp_at_step(enr["secret"], int(time.time()) // 30 - 1)
        crm.req("POST", "/api/crm/mfa/enroll/confirm", {"enroll_token": enr["enroll_token"], "code": code0}, expected=200)
        code1 = mfa_service.totp_at_step(enr["secret"], int(time.time()) // 30)
        crm.req("POST", "/api/crm/mfa/disable", {"current_password": "OpsStrong!2026", "code": code1}, expected=403)

        # Create gym & verify charge void -> re-bill with same idempotency_key + payment-action idempotency
        _, created_gym = crm.req("POST", "/api/crm/gyms/create", {
            "name": "Idem Gym", "owner_name": "Owner7", "owner_email": "owner7@sec.test",
            "owner_password": "StrongPassword!7", "pack": "App + CRM",
        }, expected=200)
        gid = created_gym["gym"]["id"]
        _, ch_res = crm.req("POST", "/api/crm/gyms/charge", {
            "gym_id": gid, "kind": "addon", "amount": 500, "description": "Setup addon", "idempotency_key": "chg-1",
        }, expected=200)
        charge_id = ch_res["gym"]["charges"][0]["id"]
        crm.req("POST", "/api/crm/gyms/charge-void", {"gym_id": gid, "charge_id": charge_id, "reason": "Entered wrong"}, expected=200)
        crm.req("POST", "/api/crm/gyms/charge", {
            "gym_id": gid, "kind": "addon", "amount": 600, "description": "Re-billed addon", "idempotency_key": "chg-1",
        }, expected=200)

        _, pay_res = crm.req("POST", "/api/crm/gyms/payment", {
            "gym_id": gid, "kind": "recurring", "amount": 1000, "method": "UPI", "idempotency_key": "pay-1",
        }, expected=200)
        pay_id = pay_res["gym"]["payments"][0]["id"]
        _, pa1 = crm.req("POST", "/api/crm/gyms/payment-action", {
            "gym_id": gid, "payment_id": pay_id, "action": "refund", "amount": 400, "reason": "Partial", "idempotency_key": "pa-1",
        }, expected=200)
        self.assertFalse(pa1.get("idempotent_replay", False))
        _, pa2 = crm.req("POST", "/api/crm/gyms/payment-action", {
            "gym_id": gid, "payment_id": pay_id, "action": "refund", "amount": 400, "reason": "Partial", "idempotency_key": "pa-1",
        }, expected=200)
        self.assertTrue(pa2.get("idempotent_replay"))
        self.assertEqual(len([p for p in pa2["gym"]["payments"] if p["kind"] == "refund"]), 1)

        # Pre-MFA Studio owner workspace hides members/terms/payments, and MFA disable is blocked
        owner = SecClient(f"http://127.0.0.1:{self.studio_port}")
        owner.req("POST", "/api/login", {"email": "owner7@sec.test", "password": "StrongPassword!7"}, expected=200)
        _, ws_pre = owner.req("GET", "/api/workspace", expected=200)
        self.assertTrue(ws_pre.get("mfa_required"))
        self.assertNotIn("members", ws_pre)
        self.assertNotIn("policies", ws_pre)
        o_enr = owner.req("POST", "/api/account/mfa/enroll/start", {}, expected=200)[1]
        o_code0 = mfa_service.totp_at_step(o_enr["secret"], int(time.time()) // 30 - 1)
        owner.req("POST", "/api/account/mfa/enroll/confirm", {"enroll_token": o_enr["enroll_token"], "code": o_code0}, expected=200)
        o_code1 = mfa_service.totp_at_step(o_enr["secret"], int(time.time()) // 30)
        owner.req("POST", "/api/account/mfa/disable", {"current_password": "StrongPassword!7", "code": o_code1}, expected=403)

        # Gateway general API limit is independent of LOOPVEIL_GATEWAY_AUTH_LIMIT=3
        for _ in range(6):
            owner.req("GET", "/api/workspace", expected=200)

        # Transfer-Encoding header is rejected on proxy endpoints
        conn = http.client.HTTPConnection("127.0.0.1", self.gw_port, timeout=5)
        self.addCleanup(conn.close)
        conn.request("POST", "/api/login", body=b"0\r\n\r\n", headers={"Transfer-Encoding": "chunked", "Content-Type": "application/json"})
        self.assertEqual(conn.getresponse().status, 400)

        # csv_data sanitizes leading-space + tab/CR/LF formula injection
        csv_bytes = lv_server.csv_data([{"name": " \t=1+1", "note": " \n+cmd"}], ["name", "note"]).decode("utf-8")
        self.assertIn("' \t=1+1", csv_bytes)
        self.assertIn("' \n+cmd", csv_bytes)

        # backup.py works via master_key file without LOOPVEIL_MASTER_KEY env var
        no_env = {k: v for k, v in self.env.items() if k != "LOOPVEIL_MASTER_KEY"}
        mk_file = self.lv_data / "master_key"
        mk_file.write_text("file-fallback-master-key-0123456789abcdef", encoding="utf-8")
        enc2 = self.tmp / "backups" / "file-key-bak.sqlite.enc"
        subprocess.run([sys.executable, str(BACKEND_DIR / "backup.py"), str(self.db_path), str(enc2), "--encrypt"], check=True, env=no_env, capture_output=True)
        subprocess.run([sys.executable, str(BACKEND_DIR / "backup.py"), "--verify", str(enc2), "--key-file", str(mk_file)], check=True, env=no_env, capture_output=True)

        # mfa_service works on in-memory SQLite DB without LOOPVEIL_MASTER_KEY
        mem = sqlite3.connect(":memory:")
        mem.execute("CREATE TABLE installation_secrets (name TEXT PRIMARY KEY, value BLOB NOT NULL)")
        enc_sec = mfa_service.encrypt_totp_secret(mem, "JBSWY3DPEHPK3PXP")
        self.assertEqual(mfa_service.decrypt_totp_secret(mem, enc_sec), "JBSWY3DPEHPK3PXP")
        mem.close()


if __name__ == "__main__":
    unittest.main()
