"""Business release regressions against an isolated SQLite database and HTTP server."""
import http.cookiejar
import json
import os
from pathlib import Path
import queue
import sqlite3
import sys
import tempfile
import threading
import unittest
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit
from urllib.request import Request, HTTPCookieProcessor, build_opener
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "loopveil-backend"))
import server


class Client:
    def __init__(self, url, email=None):
        self.url = url
        self.cookies = http.cookiejar.CookieJar()
        self.opener = build_opener(HTTPCookieProcessor(self.cookies))
        if email:
            self.login(email)

    def login(self, email, password="SuitePass!2026"):
        return self.request("/api/login", {"email": email, "password": password})

    def request(self, path, body=None, status=200, service_key=None):
        headers = {"Content-Type": "application/json"} if body is not None else {}
        if body is not None:
            csrf = next((c.value for c in self.cookies if c.name == "lv_csrf"), "")
            if csrf:
                headers["X-CSRF-Token"] = csrf
        if service_key:
            headers["Authorization"] = "Bearer " + service_key
        data = None if body is None else json.dumps(body).encode()
        try:
            response = self.opener.open(Request(self.url + path, data, headers), timeout=5)
        except HTTPError as error:
            response = error
        with response:
            content = response.read()
            if response.code != status:
                raise AssertionError((path, status, response.code, content[:500]))
            if response.headers.get_content_type() == "application/json":
                return json.loads(content)
            return content.decode()

    def action(self, action, data, status=200, request_id=None):
        return self.request("/api/action", {"action": action, "data": data,
            "request_id": request_id or server.uid()}, status)


class BusinessRelease(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.original_db = server.DB
        self.addCleanup(setattr, server, "DB", self.original_db)
        server.DB = Path(self.temp.name) / "test.sqlite"
        server.RATE.clear()
        server.RESET_RATE.clear()
        server.init()
        with server.connect() as c:
            c.execute("BEGIN IMMEDIATE")
            self.gym = server.gymadd(c, {"name": "Power Fitness", "trial_days": 14})
            self.second_gym = server.gymadd(c, {"name": "Another Gym", "trial_days": 14})
            self.owner_id = server.useradd(c, "owner", "Owner", "owner@example.test", "SuitePass!2026", self.gym)
            self.desk_id = server.useradd(c, "reception", "Desk", "desk@example.test", "SuitePass!2026", self.gym)
            server.useradd(c, "owner", "Another", "other@example.test", "SuitePass!2026", self.second_gym)
            self.plan = server.uid()
            server.insert(c, "plans", id=self.plan, gym_id=self.gym, name="Monthly", days=30, fee=150000)
        httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(httpd.server_close)
        self.addCleanup(httpd.shutdown)
        self.url = f"http://127.0.0.1:{httpd.server_port}"
        self.owner = Client(self.url, "owner@example.test")
        self.desk = Client(self.url, "desk@example.test")

    def add_member(self, **fields):
        return self.desk.action("member_add", {
            "name": "Amit Example", "phone": "9876543210", "joined_on": server.today(), **fields,
        })

    def test_register_with_plan_and_initial_payment_then_settle_after_archive(self):
        result = self.add_member(plan_id=self.plan, start=server.today(), fee="1500",
                                 initial_amount="400", method="UPI")
        profile = self.desk.request("/api/workspace?view=profile&member_id=" + result["id"])
        self.assertEqual(profile["members"][0]["member_code"], "LV0001")
        term, = profile["terms"]
        self.assertEqual(term["end"], server.add_days(term["start"], 29))
        self.assertEqual(profile["payments"][0]["receipt_no"], result["receipt_no"])
        self.owner.action("member_archive", {"id": result["id"]})
        payment = self.desk.action("payment", {"term_id": result["term_id"], "method": "Cash", "amount": "1100"})
        self.assertNotEqual(payment["receipt_no"], result["receipt_no"])
        self.desk.action("reverse", {"id": payment["id"], "reason": "Incorrect"}, 403)
        self.owner.action("reverse", {"id": payment["id"], "reason": "Wrong cash entry"})
        with server.connect() as c:
            reversal = server.one(c, "SELECT * FROM payment_reversals WHERE payment_id=?", payment["id"])
        self.assertEqual(reversal["actor"], self.owner_id)
        self.assertEqual(reversal["reason"], "Wrong cash entry")
        self.assertIn("Wrong cash entry", self.owner.request("/api/export/payments"))

    def test_future_subscription_and_membership_do_not_grant_early_access(self):
        future = server.add_days(server.today(), 5)
        result = self.add_member(plan_id=self.plan, start=future, fee="1500")
        self.desk.action("visit", {"member_id": result["id"]}, 409)
        upcoming = self.owner.request("/api/members?filter=upcoming")
        self.assertEqual([m["id"] for m in upcoming["items"]], [result["id"]])
        summary = self.owner.request("/api/workspace")["summary"]
        self.assertEqual((summary["active"], summary["renewals"]), (0, 0))
        with server.connect() as c:
            server.update(c, "gyms", self.gym, pack="App + CRM", sub_start=future, sub_end=server.add_days(future, 30))
        self.assertFalse(self.owner.request("/api/workspace")["crm"])
        self.desk.action("member_add", {"name": "Blocked", "phone": "8000012345"}, 403)

    def test_directory_pagination_and_cross_gym_scope(self):
        with server.connect() as c:
            c.execute("BEGIN IMMEDIATE")
            for i in range(24):
                server.memberadd(c, self.gym, f"Member {i:02}", f"91234567{i:02}")
            outsider = server.memberadd(c, self.second_gym, "Outsider", "9999999999")
        first = self.desk.request("/api/members?page=1")
        second = self.desk.request("/api/members?page=2")
        self.assertEqual((first["total"], len(first["items"]), len(second["items"])), (24, 20, 4))
        self.assertEqual(self.desk.request("/api/members?q=LV0024")["items"][0]["member_code"], "LV0024")
        self.desk.request("/api/workspace?view=profile&member_id=" + outsider, status=404)
        self.desk.request("/api/workspace?view=reports", status=403)
        self.desk.request("/api/export/members", status=403)
        self.assertNotIn("Outsider", self.owner.request("/api/export/members"))
        overview = self.desk.request("/api/workspace?view=overview")
        self.assertFalse(overview["members"])
        self.assertEqual(overview["summary"]["total"], 24)

    def test_overview_samples_both_renewal_groups(self):
        for index in range(9):
            self.add_member(phone=f"91111001{index:02}", plan_id=self.plan,
                            start=server.add_days(server.today(), -50 + index), fee="1500")
        upcoming = self.add_member(phone="9111100199", plan_id=self.plan,
                                   start=server.add_days(server.today(), -26), fee="1500")

        overview = self.owner.request("/api/workspace?view=overview")
        self.assertEqual(overview["summary"]["overdue"], 9)
        self.assertEqual(overview["summary"]["renewals"], 10)
        members = {member["id"] for member in overview["members"]}
        self.assertEqual(len(members), 9)
        self.assertIn(upcoming["id"], members)

    def test_password_recovery_is_single_use_and_ends_sessions(self):
        pending = queue.Queue()
        anonymous = Client(self.url)
        with patch.object(server.mail_delivery, "configured", return_value=True), patch.object(
            server.mail_delivery, "send_reset", side_effect=lambda email, token: pending.put((email, token))
        ):
            first = anonymous.request("/api/forgot", {"email": "owner@example.test"})
            second = anonymous.request("/api/forgot", {"email": "unknown@example.test"})
            self.assertEqual(first, second)
            recipient, token = pending.get(timeout=5)
            self.assertEqual(recipient, "owner@example.test")
            payload = {"token": token, "password": "ChangedPass!2026"}
            with server.connect() as c:
                c.execute("UPDATE password_resets SET expires=0 WHERE token=?",(server.digest(token),))
            anonymous.request("/api/reset",payload,400)
            anonymous.request("/api/forgot",{"email":recipient})
            _, payload["token"] = pending.get(timeout=5)
            anonymous.request("/api/reset", payload)
            anonymous.request("/api/reset", payload, 400)
            self.owner.request("/api/workspace", status=401)
            anonymous.login(recipient, payload["password"])
            other_session = Client(self.url)
            other_session.login(recipient, payload["password"])
            anonymous.request("/api/change-password", {"current_password": payload["password"], "new_password": "AnotherPass!2026"})
            other_session.request("/api/workspace", status=401)
            self.assertEqual(anonymous.request("/api/workspace")["user"]["role"], "owner")

    def test_open_gym_invite_claim_sync_reminders_and_revoke(self):
        service_key = "local-test-service-key-which-is-long-enough"
        key_config = {"LOOPVEIL_OPENGYM_WORKSPACE_KEYS": json.dumps({"power":service_key,"other":"different-key-for-a-second-gym-at-least-32"}), "LOOPVEIL_OPENGYM_JOIN_URL": "https://example.test/connect"}
        with patch.dict(os.environ, key_config):
            with server.connect() as c:
                server.insert(c, "gym_integrations", gym_id=self.gym, workspace_id="power")
                server.insert(c, "gym_integrations", gym_id=self.second_gym, workspace_id="other")
            result = self.add_member(plan_id=self.plan, start=server.add_days(server.today(), -22), fee="1500")
            member_id = result["id"]
            invitation = self.desk.action("app_invite", {"id": member_id}, request_id="fixed-request")
            self.assertEqual(invitation, self.desk.action("app_invite", {"id": member_id}, request_id="fixed-request"))
            token = parse_qs(urlsplit(invitation["app_invite_url"]).fragment)["invitation"][0]
            with server.connect() as c:
                self.assertEqual(server.one(c, "SELECT token FROM app_invitations")["token"], server.digest(token))
                self.assertEqual(server.one(c, "SELECT result FROM requests WHERE req='fixed-request'")["result"], "{}")
            adapter = Client(self.url)
            claim = {"workspace_id": "power", "invitation": token, "account_id": "verified-by-test-adapter"}
            with server.connect() as c:
                c.execute("UPDATE app_invitations SET expires=0")
            adapter.request("/api/integration/claim", claim, 409, service_key)
            invitation=self.desk.action("app_invite",{"id":member_id})
            claim["invitation"]=parse_qs(urlsplit(invitation["app_invite_url"]).fragment)["invitation"][0]
            adapter.request("/api/integration/claim", claim, 401)
            adapter.request("/api/integration/claim", dict(claim, workspace_id="other"), 401, service_key)
            linked=adapter.request("/api/integration/claim", claim, service_key=service_key)
            self.assertEqual(adapter.request("/api/integration/claim", claim, service_key=service_key),linked)
            adapter.request("/api/integration/claim",dict(claim,account_id="another-account"),409,service_key)
            identity = {"workspace_id": "power", "account_id": claim["account_id"]}
            snapshot = adapter.request("/api/integration/snapshot", identity, service_key=service_key)
            self.assertEqual(snapshot["member_code"], "LV0001")
            self.assertTrue(snapshot["enabled"])
            self.assertEqual(len(snapshot["reminders"]), 1)
            adapter.request("/api/integration/ack",{"workspace_id":"power","delivered_jobs":[snapshot["reminders"][0]["id"]]},
                            service_key=service_key)
            self.assertFalse(adapter.request("/api/integration/snapshot",identity,service_key=service_key)["reminders"])
            renewed = self.desk.action("term", {"member_id": member_id, "plan_id": self.plan,
                "fee": "1500", "start": server.add_days(server.today(), 8)})
            self.assertTrue(renewed["id"])
            self.assertFalse(adapter.request("/api/integration/snapshot", identity, service_key=service_key)["reminders"])
            self.desk.action("app_revoke", {"id": member_id}, 403)
            self.owner.action("app_revoke", {"id": member_id})
            self.assertFalse(adapter.request("/api/integration/snapshot", identity, service_key=service_key)["enabled"])

    def test_legacy_database_migrates_and_restores(self):
        legacy = Path(self.temp.name) / "legacy.sqlite"
        restored = Path(self.temp.name) / "restored.sqlite"
        with sqlite3.connect(legacy) as connection:
            connection.executescript(server.SCHEMA)
            connection.execute("INSERT INTO gyms(id,name,pack) VALUES ('g','Legacy Gym','Trial')")
            connection.execute("INSERT INTO members(id,gym_id,name,phone,created) VALUES ('m','g','Legacy member','9876543210','2025-01-01')")
        with sqlite3.connect(legacy) as source, sqlite3.connect(restored) as destination:
            source.backup(destination)
        server.DB = restored
        server.init()
        server.init()
        with server.connect() as connection:
            self.assertEqual(connection.execute("PRAGMA integrity_check").fetchone()[0], "ok")
            record = server.one(connection, "SELECT * FROM members WHERE id='m'")
            self.assertEqual((record["member_code"], record["joined_on"]), ("LV0001", "2025-01-01"))
            new = server.memberadd(connection, "g", "Added after restore", "9876543211")
            self.assertEqual(server.one(connection, "SELECT member_code FROM members WHERE id=?", new)["member_code"], "LV0002")


if __name__ == "__main__":
    unittest.main()
