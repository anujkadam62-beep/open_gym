"""End-to-end verification of the shared multi-gym backend gateway, tenant isolation,
and full Loopveil <-> openGym invitation, renewal, payment, multi-gym linking, and restart flows.
"""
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
sys.path.insert(0, str(BACKEND_DIR))
import server as lv_server  # noqa: E402

OWNER1_EMAIL = "owner1@gym1.test"
OWNER2_EMAIL = "owner2@gym2.test"
PASSWORD = "StrongPassword!2026"
WS1 = "alpha-gym"
WS2 = "beta-gym"
KEY1 = "alpha-workspace-secret-key-at-least-32-chars"
KEY2 = "beta-workspace-secret-key-at-least-32-chars"


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class HttpClient:
    def __init__(self, base_url, origin=None):
        self.base_url = base_url.rstrip("/")
        self.origin = origin
        self.cookies = http.cookiejar.CookieJar()
        self.opener = build_opener(HTTPCookieProcessor(self.cookies))

    def req(self, method, path, body=None, expected=200, headers=None):
        hdrs = {}
        if self.origin:
            hdrs["Origin"] = self.origin
            hdrs["Referer"] = self.origin + "/"
        if method.upper() not in ("GET", "HEAD", "OPTIONS"):
            csrf = next((c.value for c in self.cookies if c.name == "lv_csrf"), "")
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
            raw = resp.read()
            parsed = json.loads(raw.decode("utf-8")) if raw else None
            if resp.code != expected:
                raise AssertionError(f"{method} {path}: expected {expected}, got {resp.code} ({parsed})")
            return parsed


class SharedGatewayIntegrationTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.db_path = self.root / "loopveil.sqlite"
        self.og_data = self.root / "opengym-data"
        self.og_data.mkdir(parents=True, exist_ok=True)
        self.lv_origin = "http://127.0.0.1:18091"
        self.og_origin = "http://127.0.0.1:18081"

        # Verify SQLite migration on a legacy database copy first.
        legacy_db = self.root / "legacy.sqlite"
        migrated_copy = self.root / "migrated.sqlite"
        with sqlite3.connect(legacy_db) as conn:
            conn.executescript(lv_server.SCHEMA)
            conn.execute("INSERT INTO gyms(id, name, pack) VALUES ('g-legacy', 'Legacy', 'Trial')")
            conn.execute("INSERT INTO members(id, gym_id, name, phone, created) VALUES ('m1', 'g-legacy', 'Old Member', '9999999999', '2025-01-01')")
        shutil.copyfile(legacy_db, migrated_copy)
        subprocess.run([sys.executable, str(BACKEND_DIR / "server.py"), "--db", str(migrated_copy), "--list-gyms"], check=True, capture_output=True)

        # Provision Gym 1 and Gym 2 on the same SQLite database.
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

    def start_gateway(self):
        port = free_port()
        env = {
            **os.environ,
            "GATEWAY_HOST": "127.0.0.1",
            "GATEWAY_PORT": str(port),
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
        }
        proc = subprocess.Popen(
            [sys.executable, "-u", str(BACKEND_DIR / "gateway.py"), "--host", "127.0.0.1", "--port", str(port),
             "--loopveil-db", str(self.db_path), "--opengym-data", str(self.og_data)],
            env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        )
        url = f"http://127.0.0.1:{port}"
        deadline = time.monotonic() + 20.0
        opener = build_opener()
        while time.monotonic() < deadline:
            if proc.poll() is not None:
                raise RuntimeError(f"gateway exited early:\n{proc.stdout.read()}")
            try:
                with opener.open(url + "/api/health", timeout=1) as resp:
                    if resp.status == 200:
                        return proc, url
            except Exception:
                time.sleep(0.15)
        proc.terminate()
        raise RuntimeError("Timed out waiting for shared gateway")

    def test_end_to_end_multi_gym_and_restart(self):
        proc, base = self.start_gateway()
        try:
            # Shared gateway disambiguates /api/health and /api/login cleanly.
            health_both = HttpClient(base).req("GET", "/api/health")
            self.assertTrue(health_both["ok"])
            self.assertEqual(health_both["status"], "ok")

            owner1 = HttpClient(base, origin=self.lv_origin)
            owner1.req("POST", "/api/login", {"email": OWNER1_EMAIL, "password": PASSWORD})
            owner2 = HttpClient(base, origin=self.lv_origin)
            owner2.req("POST", "/api/login", {"email": OWNER2_EMAIL, "password": PASSWORD})

            today = owner1.req("GET", "/api/workspace")["today"]
            plan1 = owner1.req("POST", "/api/action", {"action": "plan", "request_id": "p1", "data": {"name": "Monthly", "days": 30, "fee": "1500", "active": 1}})["id"]
            plan2 = owner2.req("POST", "/api/action", {"action": "plan", "request_id": "p2", "data": {"name": "Pro", "days": 60, "fee": "3000", "active": 1}})["id"]

            m1 = owner1.req("POST", "/api/action", {"action": "member_add", "request_id": "m1", "data": {"name": "Riya", "phone": "9876500001", "plan_id": plan1, "start": today, "fee": "1500", "initial_amount": "1500", "method": "UPI"}})
            m2 = owner2.req("POST", "/api/action", {"action": "member_add", "request_id": "m2", "data": {"name": "Riya", "phone": "9876500002", "plan_id": plan2, "start": today, "fee": "3000", "initial_amount": "3000", "method": "Card"}})
            # Independent numbering per gym.
            self.assertEqual(m1["receipt_no"], m2["receipt_no"])
            self.assertEqual(owner1.req("GET", f"/api/workspace?view=profile&member_id={m1['id']}")["members"][0]["member_code"], "LV0001")
            self.assertEqual(owner2.req("GET", f"/api/workspace?view=profile&member_id={m2['id']}")["members"][0]["member_code"], "LV0001")

            # Cross-gym isolation: owner1 cannot read or mutate gym2 member or pass gym_id=gym2.
            owner1.req("GET", f"/api/workspace?view=profile&member_id={m2['id']}", expected=404)
            owner1.req("GET", f"/api/workspace?gym_id={self.gym2}", expected=403)
            owner1.req("POST", "/api/action", {"action": "app_invite", "request_id": "x-inv", "data": {"id": m2["id"]}}, expected=404)
            owner2.req("POST", "/api/action", {"action": "member_edit", "request_id": "x-edit", "data": {"id": m1["id"], "name": "Nope", "phone": "9876500001"}}, expected=404)

            # Owner 1 generates an invitation; also test expired invitation rejection.
            inv1_url = owner1.req("POST", "/api/action", {"action": "app_invite", "request_id": "inv1", "data": {"id": m1["id"]}})["app_invite_url"]
            tok1 = parse_qs(urlsplit(inv1_url).fragment)["invitation"][0]

            # Register openGym member; unlinked accounts cannot bypass commercial restriction to save workouts.
            member = HttpClient(base, origin=self.og_origin)
            member.req("POST", "/api/register/password", {"name": "riya", "password": PASSWORD})
            me = member.req("GET", "/api/me")
            self.assertEqual(me["user"]["name"], "riya")
            member.req("PUT", "/api/data", {"state": {"_rev": 0, "workouts": [{"id": "w-1", "d": today, "name": "Deadlift Day", "entries": []}], "routines": []}}, expected=403)

            # Force expiry of a separate invite and verify rejection.
            inv_exp_url = owner2.req("POST", "/api/action", {"action": "app_invite", "request_id": "inv-exp", "data": {"id": m2["id"]}})["app_invite_url"]
            tok_exp = parse_qs(urlsplit(inv_exp_url).fragment)["invitation"][0]
            with sqlite3.connect(self.db_path) as conn:
                conn.execute("UPDATE app_invitations SET expires=0 WHERE gym_id=?", (self.gym2,))
            member.req("POST", "/api/my-gym/claim", {"workspace_id": WS2, "invitation": tok_exp}, expected=409)

            # Claim Gym 1 invite, and verify replay creates no duplicate link.
            claimed1 = member.req("POST", "/api/my-gym/claim", {"workspace_id": WS1, "invitation": tok1})
            self.assertEqual(claimed1["gym"]["member_code"], "LV0001")
            replayed = member.req("POST", "/api/my-gym/claim", {"workspace_id": WS1, "invitation": tok1})
            self.assertEqual(replayed["gym"]["member_id"], claimed1["gym"]["member_id"])
            self.assertEqual(len(member.req("GET", "/api/my-gym")["gyms"]), 1)

            # Once linked with an active gym membership, workout storage succeeds.
            member.req("PUT", "/api/data", {"state": {"_rev": 0, "workouts": [{"id": "w-1", "d": today, "name": "Deadlift Day", "entries": []}], "routines": []}})
            self.assertEqual(member.req("GET", "/api/data/rev")["rev"], 1)

            # Browser-supplied account_id and guest requests are rejected.
            member.req("POST", "/api/my-gym/claim", {"workspace_id": WS1, "invitation": tok1, "account_id": "spoof"}, expected=400)
            HttpClient(base, origin=self.og_origin).req("GET", "/api/my-gym", expected=401)

            # Record a renewal + second payment in Loopveil and verify refresh shows it.
            renew_start = lv_server.add_days(today, 30)
            term2 = owner1.req("POST", "/api/action", {"action": "term", "request_id": "ren1", "data": {"member_id": m1["id"], "plan_id": plan1, "start": renew_start, "fee": "1500"}})
            owner1.req("POST", "/api/action", {"action": "payment", "request_id": "pay2", "data": {"term_id": term2["id"], "amount": "1500", "method": "Cash", "day": today}})
            refreshed = member.req("GET", "/api/my-gym")
            self.assertEqual(len(refreshed["gyms"][0]["memberships"]), 2)
            self.assertEqual(len(refreshed["gyms"][0]["payments"]), 2)

            # Link the SAME openGym member to Gym 2.
            inv2_url = owner2.req("POST", "/api/action", {"action": "app_invite", "request_id": "inv2", "data": {"id": m2["id"]}})["app_invite_url"]
            tok2 = parse_qs(urlsplit(inv2_url).fragment)["invitation"][0]
            member.req("POST", "/api/my-gym/claim", {"workspace_id": WS2, "invitation": tok2})
            both = member.req("GET", "/api/my-gym")
            self.assertEqual(sorted(g["workspace_id"] for g in both["gyms"]), [WS1, WS2])

            # Revoke Gym 1 access only -> Gym 1 disappears, Gym 2 and workouts stay!
            owner1.req("POST", "/api/action", {"action": "app_revoke", "request_id": "rev1", "data": {"id": m1["id"]}})
            after_revoke = member.req("GET", "/api/my-gym")
            self.assertEqual(after_revoke["revoked"], [WS1])
            self.assertEqual([g["workspace_id"] for g in after_revoke["gyms"]], [WS2])
            self.assertEqual(member.req("GET", "/api/data")["state"]["workouts"][0]["name"], "Deadlift Day")

            # Test overlapping /api/logout routing: logging out Loopveil owner1 does not log out openGym member!
            owner1.req("POST", "/api/logout", {})
            owner1.req("GET", "/api/workspace", expected=401)
            self.assertEqual(member.req("GET", "/api/me")["user"]["name"], "riya")
        finally:
            proc.terminate()
            proc.wait(timeout=10)

        # Restart shared gateway and verify persistence of both gyms' records & active link (WS2).
        proc2, base2 = self.start_gateway()
        try:
            owner2_after = HttpClient(base2, origin=self.lv_origin)
            owner2_after.req("POST", "/api/login", {"email": OWNER2_EMAIL, "password": PASSWORD})
            self.assertEqual(len(owner2_after.req("GET", "/api/members")["items"]), 1)

            member_after = HttpClient(base2, origin=self.og_origin)
            member_after.req("POST", "/api/login/password", {"name": "riya", "password": PASSWORD})
            gyms_after = member_after.req("GET", "/api/my-gym")
            self.assertEqual([g["workspace_id"] for g in gyms_after["gyms"]], [WS2])
            self.assertEqual(member_after.req("GET", "/api/data")["state"]["workouts"][0]["name"], "Deadlift Day")
        finally:
            proc2.terminate()
            proc2.wait(timeout=10)


if __name__ == "__main__":
    unittest.main()
