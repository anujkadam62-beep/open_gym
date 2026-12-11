"""Run the release acceptance scenario against two independent server processes."""
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from pathlib import Path
import json
import os
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import unittest
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlsplit
from urllib.request import Request, urlopen

from test_business_release import Client, server

ROOT = Path(__file__).resolve().parents[2] / "loopveil-backend"
STUDIO_ROOT = Path(__file__).resolve().parents[1]
OWNER = "release-owner@example.test"
DESK = "release-desk@example.test"
PASSWORD = "SuitePass!2026"
WORKSPACE = "release-workspace"
SERVICE_KEY = "test-adapter-key-used-only-in-this-isolated-fixture"


@contextmanager
def running(db, env):
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
    url = f"http://127.0.0.1:{port}"
    with tempfile.TemporaryFile() as log:
        entry=STUDIO_ROOT / "tests/auth_mail_fixture.py" if env.get("LOOPVEIL_TEST_MAILBOX") else (ROOT / "server.py")
        process = subprocess.Popen(
            [sys.executable, "-u", str(entry), "--db", str(db), "--port", str(port)],
            stdout=log, stderr=subprocess.STDOUT, env=env,
        )
        try:
            for _ in range(150):
                if process.poll() is not None:
                    log.seek(0)
                    raise AssertionError(log.read().decode())
                try:
                    with urlopen(url + "/api/health", timeout=1) as response:
                        if json.load(response)["status"] == "ok":
                            break
                except URLError:
                    time.sleep(0.03)
            else:
                raise AssertionError("Loopveil did not start")
            yield url
        finally:
            process.terminate()
            process.wait(timeout=10)


class FunctionalRelease(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.folder = Path(directory.name)
        self.db = self.folder / "release.sqlite"
        self.env = {
            **os.environ,
            "LOOPVEIL_HTTPS": "0",
            "LOOPVEIL_TEST_MAILBOX":str(self.folder),
            "LOOPVEIL_PUBLIC_ORIGIN": "",
            "LOOPVEIL_OPENGYM_JOIN_URL": "https://opengym.example.test/connect",
            "LOOPVEIL_OPENGYM_WORKSPACE_KEYS": json.dumps({WORKSPACE:SERVICE_KEY}),
        }
        subprocess.run([sys.executable,str(ROOT/"server.py"),"--db",str(self.db),"--init-owner"],
                       input=f"Release Gym\nRelease Owner\n{OWNER}\n{PASSWORD}\n",
                       text=True,capture_output=True,check=True,env=self.env)
        with sqlite3.connect(self.db) as connection:
            self.gym = connection.execute("SELECT id FROM gyms").fetchone()[0]
        subprocess.run([sys.executable,str(ROOT/"server.py"),"--db",str(self.db),"--map-opengym",
                        self.gym,WORKSPACE],capture_output=True,check=True,env=self.env)

    def test_twenty_step_acceptance_and_persistence(self):
        with running(self.db,self.env) as url:
            client = Client(url)
            origin_test=Request(url+"/api/login",json.dumps({"email":OWNER,"password":PASSWORD}).encode(),
                                {"Content-Type":"application/json","Origin":"https://wrong.example.test"})
            with self.assertRaises(HTTPError) as origin_error:
                urlopen(origin_test,timeout=3)
            self.assertEqual(origin_error.exception.code,403)
            origin_error.exception.close()
            client.request("/api/login",{"email":OWNER,"password":"incorrect"},401)
            owner = Client(url,OWNER)
            day = owner.request("/api/workspace")["today"]
            plan = owner.action("plan",{"name":"Release 30-day","days":30,"fee":"5000","active":1})["id"]
            details = {"role":"reception","name":"Release Desk","email":DESK}
            invitation = owner.action("staff_invite",details,request_id="new-desk")
            self.assertEqual(invitation,owner.action("staff_invite",details,request_id="new-desk"))
            replacement = owner.action("staff_reissue",{"id":invitation["id"]})
            client.request("/api/join",{"code":invitation["invite"],"password":PASSWORD},400)
            client.request("/api/join/send-code",{"code":replacement["invite"]})
            email_code=json.loads((self.folder / f"staff-{DESK}.json").read_text())
            client.request("/api/join",{"code":replacement["invite"],"password":PASSWORD,
                                       "confirm_password":PASSWORD,"email_code":email_code})
            desk = Client(url,DESK)
            desk.request("/api/workspace?view=reports",status=403)
            member = desk.action("member_add",{"name":"Acceptance Member","phone":"9876501200",
                                              "email":"release-member@example.test"})["id"]
            term = desk.action("term",{"member_id":member,"plan_id":plan,"start":day,"fee":"5000"})
            self.assertEqual(term["end"],server.add_days(day,29))
            first = desk.action("payment",{"term_id":term["id"],"amount":"3000","method":"UPI"})
            matching = f"/api/members?q=release-member%40example.test&plan={plan}&start={term['end']}&end={term['end']}"
            self.assertEqual(desk.request(matching)["items"][0]["due"],200000)
            data = {"term_id":term["id"],"amount":"2000","method":"Cash"}
            def payment(_):
                return desk.action("payment",data,request_id="same-final-payment")
            with ThreadPoolExecutor(max_workers=4) as workers:
                responses = list(workers.map(payment,range(4)))
            self.assertTrue(all(result==responses[0] for result in responses))
            self.assertEqual(desk.request(matching)["items"][0]["due"],0)
            desk.action("payment",dict(data,method="Card"),409,request_id="same-final-payment")
            number = responses[0]["receipt_no"]
            receipt = desk.request("/api/receipts/"+responses[0]["id"])
            self.assertIn(number,receipt)
            self.assertIn("₹0.00",receipt)
            self.assertNotEqual(first["receipt_no"],number)
            desk.action("visit",{"member_id":member})
            desk.action("visit",{"member_id":member},409)
            desk.action("contact",{"member_id":member,"outcome":"Called","next_day":day})
            renewed = desk.action("term",{"member_id":member,"plan_id":plan,"fee":"5000",
                                          "start":server.add_days(term["end"],1)})
            self.assertEqual(renewed["end"],server.add_days(day,59))
            app_invite = desk.action("app_invite",{"id":member})["app_invite_url"]
            token = parse_qs(urlsplit(app_invite).fragment)["invitation"][0]
            claim = {"workspace_id":WORKSPACE,"account_id":"verified-release-fixture","invitation":token}
            client.request("/api/integration/claim",claim,401)
            adapter = Client(url)
            linked = adapter.request("/api/integration/claim",claim,service_key=SERVICE_KEY)
            self.assertEqual(linked["member_id"],member)
            self.assertEqual(adapter.request("/api/integration/claim",claim,service_key=SERVICE_KEY),linked)
            identity = {key:claim[key] for key in ("workspace_id","account_id")}
            snapshot = adapter.request("/api/integration/snapshot",identity,service_key=SERVICE_KEY)
            self.assertEqual(snapshot["memberships"][-1]["end"],renewed["end"])
            self.assertNotIn("method",snapshot["payments"][0])
            adapter.request("/api/integration/ack",dict(identity,error="fixture failure"),service_key=SERVICE_KEY)
            self.assertEqual(desk.request(f"/api/members/{member}")["app"]["status"],"Sync failed")
            adapter.request("/api/integration/ack",identity,service_key=SERVICE_KEY)
            self.assertEqual(desk.request(f"/api/members/{member}")["app"]["status"],"Connected")
            self.assertIn("UPI,300000",owner.request(f"/api/report-export/methods?start={day}&end={day}"))
            self.assertIn("Cash,200000",owner.request(f"/api/report-export/methods?start={day}&end={day}"))
            self.assertIn(number,owner.request(f"/api/export/payments?start={day}&end={day}"))
            desk.request("/api/export/payments",status=403)
            owner.action("member_archive",{"id":member})
            desk.action("member_restore",{"id":member},403)
            owner.action("member_restore",{"id":member})
        backup = self.folder/"restored.sqlite"
        subprocess.run([sys.executable,str(ROOT/"backup.py"),str(self.db),str(backup)],check=True,capture_output=True)
        for database in (self.db,backup):
            with self.subTest(database=database.name),running(database,self.env) as url:
                owner = Client(url,OWNER)
                profile = owner.request(f"/api/workspace?view=profile&member_id={member}")
                self.assertEqual(len(profile["terms"]),2)
                self.assertEqual(sum(payment["amount"] for payment in profile["payments"]),500000)
                self.assertEqual(profile["visits"][0]["day"],day)
                self.assertIsNotNone(profile["contacts"][0]["resolved_at"])
                self.assertEqual(profile["profile"]["app"]["status"],"Access revoked")
                self.assertIn("report_export",owner.request("/api/export/audit"))
                with sqlite3.connect(database) as connection:
                    self.assertEqual(connection.execute("PRAGMA integrity_check").fetchone()[0],"ok")
                    self.assertEqual(connection.execute("PRAGMA foreign_key_check").fetchall(),[])
        print(f"Acceptance persisted and restored for {day}: ₹3,000 + ₹2,000, ₹0 original term due, "
              f"1 visit, renewed through {renewed['end']}, integration adapter contract verified.")

    def test_gap_keeps_renewal_and_closes_only_when_covered(self):
        with running(self.db,self.env) as url:
            owner = Client(url,OWNER)
            today = owner.request("/api/workspace")["today"]
            plan = owner.action("plan",{"name":"Five days","days":5,"fee":"1000","active":1})["id"]
            member = owner.action("member_add",{"name":"Gap Example","phone":"9876501201"})["id"]
            owner.action("term",{"member_id":member,"plan_id":plan,"start":server.add_days(today,-7),"fee":"1000"})
            owner.action("contact",{"member_id":member,"outcome":"Follow-up","next_day":today})
            owner.action("term",{"member_id":member,"plan_id":plan,"start":server.add_days(today,8),"fee":"1000"})
            overview=owner.request("/api/workspace")
            self.assertEqual(overview["summary"]["active"],0)
            self.assertEqual(overview["summary"]["overdue"],1)
            owner.action("visit",{"member_id":member},409)
            profile_url=f"/api/workspace?view=profile&member_id={member}"
            self.assertIsNone(owner.request(profile_url)["contacts"][0]["resolved_at"])
            owner.action("term",{"member_id":member,"plan_id":plan,"start":today,"fee":"1000"})
            self.assertIsNotNone(owner.request(profile_url)["contacts"][0]["resolved_at"])
            self.assertEqual(owner.request("/api/workspace")["summary"]["active"],1)

    def test_csv_previews_commit_deduplication_and_session_expiration(self):
        with running(self.db,self.env) as url:
            owner=Client(url,OWNER)
            owner.action("branding",{"name":"Release Gym","accent":"#1662da","timezone":"Pacific/Auckland"})
            state=owner.request("/api/workspace")
            self.assertEqual(state["gym"]["timezone"],"Pacific/Auckland")
            import datetime as dt
            from zoneinfo import ZoneInfo
            self.assertEqual(state["today"],dt.datetime.now(ZoneInfo("Pacific/Auckland")).date().isoformat())
            owner.action("policies",{"reminders":True,"reminder_days":[10,5,0],"desk_override":True})
            self.assertEqual(owner.request("/api/workspace")["policies"]["reminder_days"],[10,5,0])
            day=state["today"]
            member=owner.action("member_add",{"name":"CSV fixture","phone":"9876501202"})["id"]
            code=owner.request("/api/members")["items"][0]["member_code"]
            plan=owner.action("plan",{"name":"Imported plan","days":30,"fee":"5000","active":1})["id"]
            self.assertIn("external_id,member_code,plan_id,start,fee",owner.request("/api/import-template/terms"))
            term_data={"csv":f"external_id,member_code,plan_id,start,fee\nlegacy-term,{code},{plan},{day},5000\n"}
            profile=f"/api/workspace?view=profile&member_id={member}"
            self.assertEqual(owner.action("import_terms",term_data)["accepted"],1)
            self.assertEqual(owner.request(profile)["terms"],[])
            self.assertEqual(owner.action("import_terms",dict(term_data,commit=True))["accepted"],1)
            term=owner.request(profile)["terms"][0]["id"]
            payment_data={"csv":f"external_id,term_id,amount,method,day,ref\nlegacy-payment,{term},3000,Card,{day},private\n"
                                f"too-high,{term},2100,Cash,{day},\n","commit":True}
            batch=owner.action("import_payments",payment_data)
            self.assertEqual(batch["accepted"],1)
            rejected=owner.request("/api/import-rejected/"+batch["id"])
            self.assertIn("Payment exceeds outstanding balance",rejected)
            self.assertIn("too-high",rejected)
            self.assertEqual(owner.action("import_payments",payment_data)["rejected_count"],2)
            self.assertEqual(len(owner.request(profile)["payments"]),1)
            with sqlite3.connect(self.db) as connection:
                connection.execute("UPDATE sessions SET expires=0")
            owner.request("/api/workspace",status=401)
            owner.login(OWNER)
            second=Client(url,OWNER)
            owner.action("sign_out_all",{})
            second.request("/api/workspace",status=401)


if __name__ == "__main__":
    unittest.main()
