"""Run authentication workflows against real HTTP and an isolated SQLite database."""
from contextlib import contextmanager
import json
import os
from pathlib import Path
import queue
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, HTTPCookieProcessor, build_opener

from test_business_release import Client, server

PASSWORD="ReleasePassword!26"
OWNER="existing@example.test"
WEB_CLIENT="loopveil-test-client"
ROOT=Path(__file__).resolve().parents[2]/"loopveil-backend"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, message, headers, newurl):
        return None


class AccountClient(Client):
    def callback(self,state,**params):
        query=urlencode({"state":state,**params})
        handler=build_opener(HTTPCookieProcessor(self.cookies),NoRedirect())
        try:
            handler.open(self.url+"/api/auth/google/callback?"+query,timeout=5)
        except HTTPError as response:
            with response:
                if response.code!=303:
                    raise
                return response.headers["Location"]
        raise AssertionError("Expected a fixed redirect from the callback")


def profile_fields(name="New Example Gym",number="+919876512012"):
    return {"name":name,"phone":number,"location":"24 Station Road","city":"Pune","region":"Maharashtra",
            "country":"India","timezone":"Asia/Kolkata","estimated_members":80,"terms":True}


def personal(email):
    return {"email":email,"name":"New Gym Owner","password":PASSWORD,"confirm_password":PASSWORD,"terms":True,"role":"admin"}


@contextmanager
def auth_server(folder,mail=True):
    previous_db,previous_demo=server.DB,server.DEMO_MODE
    server.DB=Path(folder)/"auth.sqlite"
    server.DEMO_MODE=False
    server.RATE.clear()
    server.RESET_RATE.clear()
    server.init()
    with server.connect() as db:
        gym=server.gymadd(db,{"name":"Existing Gym","trial_days":14})
        owner=server.useradd(db,"owner","Existing Owner",OWNER,PASSWORD,gym)
    inbox=queue.Queue()
    httpd=server.ThreadingHTTPServer(("127.0.0.1",0),server.Handler)
    origin=f"http://127.0.0.1:{httpd.server_port}"
    worker=threading.Thread(target=httpd.serve_forever,daemon=True)
    try:
        with patch.dict(os.environ,{"LOOPVEIL_PUBLIC_ORIGIN":origin,"LOOPVEIL_HTTPS":"0","LOOPVEIL_SELF_SERVICE_TRIALS":"1",
                                  "LOOPVEIL_GOOGLE_CLIENT_ID":"","LOOPVEIL_GOOGLE_CLIENT_SECRET":""}), \
                patch.object(server.mail_delivery,"configured",return_value=mail), \
                patch.object(server.mail_delivery,"send_verification",side_effect=lambda email,value:inbox.put(("verify",email,value))), \
                patch.object(server.mail_delivery,"send_reset",side_effect=lambda email,value:inbox.put(("reset",email,value))), \
                patch.object(server.mail_delivery,"send_staff_code",side_effect=lambda email,value:inbox.put(("staff",email,value))):
            worker.start()
            yield origin,inbox,gym,owner
    finally:
        httpd.shutdown()
        httpd.server_close()
        worker.join()
        server.DB,server.DEMO_MODE=previous_db,previous_demo


class Authentication(unittest.TestCase):
    def setUp(self):
        self.folder=tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        session=auth_server(self.folder.name)
        self.url,self.inbox,self.gym,self.owner_id=session.__enter__()
        self.addCleanup(session.__exit__,None,None,None)

    def inbox_token(self,kind,email):
        actual_kind,actual_email,value=self.inbox.get(timeout=3)
        self.assertEqual((actual_kind,actual_email),(kind,email))
        return value

    def test_verified_registration_trial_and_recovery(self):
        email="fresh-owner@example.test"
        account=AccountClient(self.url)
        account.request("/api/account/register",dict(personal(email),confirm_password="different"),400)
        account.request("/api/account/register",dict(personal(email),terms=False),400)
        self.assertEqual(account.request("/api/account/register",personal(email))["next"],"/verify")
        token=self.inbox_token("verify",email)
        account.request("/api/account/register",personal(email.upper()),409)
        account.request("/api/account/resend",{},429)
        account.request("/api/onboarding",profile_fields())
        account.request("/api/workspace",status=401)
        AccountClient(self.url).request("/api/account/verify",{"token":token},401)
        account.request("/api/account/verify",{"token":"not-the-link"},400)
        with server.connect() as db:
            db.execute("UPDATE email_verifications SET expires=0,issued=0")
        account.request("/api/account/verify",{"token":token},400)
        account.request("/api/account/resend",{})
        fresh=self.inbox_token("verify",email)
        self.assertEqual(account.request("/api/account/verify",{"token":fresh})["next"],"/setup")
        account.request("/api/account/verify",{"token":fresh},409)
        account.request("/api/onboarding",dict(profile_fields(),timezone="Bad/Zone"),400)
        self.assertEqual(account.request("/api/onboarding",profile_fields())["next"],"/owner")
        account.request("/api/onboarding",profile_fields(),200)
        profile=account.request("/api/account")
        self.assertTrue(profile["verified"])
        self.assertEqual(profile["role"],"owner")
        gym=account.request("/api/workspace")["gym"]
        self.assertNotEqual(gym["id"],self.gym)
        self.assertEqual(gym["trial_end"],server.add_days(server.today(),13))
        self.assertEqual(gym["estimated_members"],80)
        self.assertEqual(gym["city"],"Pune")
        account.request("/api/account/profile",{"name":"Updated Name","role":"admin"})
        self.assertEqual(account.request("/api/account")["name"],"Updated Name")
        self.assertEqual(account.request("/api/account")["role"],"owner")
        other=AccountClient(self.url)
        other.login(email,PASSWORD)
        account.request("/api/account/revoke-sessions",{})
        other.request("/api/account",status=401)
        account.request("/api/logout",{})
        account.request("/api/account",status=401)
        account.request("/api/login",{"email":email,"password":"wrong-password"},401)
        account.request("/api/forgot",{"email":email})
        reset=self.inbox_token("reset",email)
        account.request("/api/reset",{"token":reset,"password":"ChangedSecret!26","confirm_password":"wrong"},400)
        account.request("/api/reset",{"token":reset,"password":"ChangedSecret!26","confirm_password":"ChangedSecret!26"})
        account.request("/api/reset",{"token":reset,"password":"ChangedSecret!26"},400)
        account.login(email,"ChangedSecret!26")
        account.request("/api/change-password",{"current_password":"bad","new_password":PASSWORD},403)
        account.request("/api/change-password",{"current_password":"ChangedSecret!26","new_password":PASSWORD})

    def test_duplicate_trial_and_admin_approval(self):
        first=AccountClient(self.url)
        email="first@example.test"
        first.request("/api/account/register",personal(email))
        first.request("/api/account/verify",{"token":self.inbox_token("verify",email)})
        self.assertEqual(first.request("/api/onboarding",profile_fields())["next"],"/owner")
        second=AccountClient(self.url)
        second_email="second@example.test"
        second.request("/api/account/register",personal(second_email))
        second.request("/api/account/verify",{"token":self.inbox_token("verify",second_email)})
        self.assertEqual(second.request("/api/onboarding",profile_fields("Other Gym"))["next"],"/pending")
        second.request("/api/account",status=401)
        listing=subprocess.check_output([sys.executable,str(ROOT/"server.py"),"--db",str(server.DB),"--pending-owners"],text=True)
        self.assertIn(second_email,listing)
        subprocess.run([sys.executable,str(ROOT/"server.py"),"--db",str(server.DB),"--approve-owner",second_email],
                       check=True,capture_output=True)
        second.login(second_email,PASSWORD)
        self.assertEqual(second.request("/api/account")["role"],"owner")

    def test_recipient_verification_reuse_and_revocation(self):
        owner=AccountClient(self.url)
        owner.login(OWNER,PASSWORD)
        invite=owner.action("staff_invite",{"role":"reception","name":"Reception","email":"staff@example.test"})["invite"]
        desk=AccountClient(self.url)
        payload={"code":invite,"password":PASSWORD,"confirm_password":PASSWORD,"role":"owner"}
        desk.request("/api/join",payload,400)
        desk.request("/api/join/send-code",{"code":invite})
        code=self.inbox_token("staff","staff@example.test")
        desk.request("/api/join/send-code",{"code":invite},429)
        desk.request("/api/join",dict(payload,email_code="00000000" if code!="00000000" else "11111111"),400)
        desk.request("/api/join",dict(payload,email_code=code))
        assigned=desk.request("/api/account")
        self.assertEqual((assigned["role"],assigned["gym_id"],assigned["verified"]),("reception",self.gym,True))
        desk.request("/api/workspace?view=settings",status=403)
        desk.request("/api/join",dict(payload,email_code=code),400)
        unrelated=owner.action("member_add",{"name":"Isolated","phone":"9870101200"})["id"]
        with server.connect() as db:
            another=server.gymadd(db,{"name":"Another Gym","trial_days":14})
            server.useradd(db,"owner","Another Owner","another@example.test",PASSWORD,another)
        other=AccountClient(self.url)
        other.login("another@example.test",PASSWORD)
        other.request(f"/api/members/{unrelated}",status=404)
        owner.action("revoke",{"id":assigned["id"]})
        desk.request("/api/account",status=401)

    def test_google_state_linking_signup_recipient_and_revocation(self):
        def identity(config,code,verifier,nonce):
            self.assertEqual(config[0],WEB_CLIENT)
            self.assertGreater(len(verifier),40)
            self.assertEqual(len(nonce),64)
            if code not in identities:
                raise server.google_identity.VerificationError("Invalid fixture token")
            return identities[code]

        identities={
            "owner":{"subject":"owner-google-id","email":OWNER,"name":"Existing Owner","authoritative_email":True},
            "new":{"subject":"new-google-id","email":"new-gym@gmail.com","name":"Google Owner","authoritative_email":True},
            "staff":{"subject":"staff-google-id","email":"desk@example.test","name":"Google Staff","authoritative_email":True},
            "external":{"subject":"external-google-id","email":"external@example.test","name":"External Mail","authoritative_email":False},
        }
        with patch.object(server.google_identity,"settings",return_value=(WEB_CLIENT,"local-only",self.url+server.GOOGLE_PATH)), \
                patch.object(server.google_identity,"exchange_identity",side_effect=identity):
            def start(browser,purpose,**extra):
                result=browser.request("/api/auth/google/start",{"purpose":purpose,**extra})
                url=urlsplit(result["url"])
                self.assertEqual(url.netloc,"accounts.google.com")
                query=parse_qs(url.query)
                self.assertIn("nonce",query)
                self.assertEqual(query["code_challenge_method"],["S256"])
                self.assertNotIn("local-only",result["url"])
                return query["state"][0]

            visitor=AccountClient(self.url)
            state=start(visitor,"signin")
            self.assertEqual(AccountClient(self.url).callback(state,code="owner"),"/?auth=expired")
            self.assertEqual(visitor.callback(state,code="owner"),"/?auth=link_required")
            self.assertEqual(visitor.callback(state,code="owner"),"/?auth=expired")
            self.assertEqual(visitor.callback(start(visitor,"signin"),error="access_denied"),"/?auth=cancelled")
            self.assertEqual(visitor.callback(start(visitor,"signin"),code="wrong"),"/?auth=invalid")
            owner=AccountClient(self.url)
            owner.login(OWNER,PASSWORD)
            owner.request("/api/auth/google/start",{"purpose":"link","current_password":"bad"},403)
            self.assertEqual(owner.callback(start(owner,"link",current_password=PASSWORD),code="owner"),"/account?auth=linked")
            self.assertTrue(owner.request("/api/account")["google_linked"])
            self.assertEqual(visitor.callback(start(visitor,"signin"),code="owner"),"/owner")
            self.assertEqual(visitor.request("/api/account")["id"],self.owner_id)
            newcomer=AccountClient(self.url)
            self.assertEqual(newcomer.callback(start(newcomer,"signup"),code="new"),"/setup")
            newcomer.request("/api/onboarding",dict(profile_fields("Different Gym","+919876512013"),terms=False),400)
            self.assertEqual(newcomer.request("/api/onboarding",profile_fields("Different Gym","+919876512013"))["next"],"/owner")
            self.assertFalse(newcomer.request("/api/account")["has_password"])
            newcomer.request("/api/account/disconnect-google",{},409)
            newcomer.request("/api/change-password",{"new_password":PASSWORD},403)
            self.assertEqual(newcomer.callback(start(newcomer,"reauth"),code="owner"),"/account?auth=conflict")
            self.assertEqual(newcomer.callback(start(newcomer,"reauth"),code="new"),"/account?auth=verified")
            newcomer.request("/api/change-password",{"new_password":PASSWORD,"confirm_password":PASSWORD})
            newcomer.request("/api/account/disconnect-google",{"current_password":PASSWORD})
            self.assertFalse(newcomer.request("/api/account")["google_linked"])
            external=AccountClient(self.url)
            self.assertEqual(external.callback(start(external,"signup"),code="external"),"/verify")
            external.request("/api/account/verify",{"token":self.inbox_token("verify","external@example.test")})
            self.assertEqual(external.request("/api/onboarding")["next"],"/setup")
            invite=owner.action("staff_invite",{"role":"reception","name":"Staff","email":"desk@example.test"})["invite"]
            staff=AccountClient(self.url)
            self.assertEqual(staff.callback(start(staff,"invite",code=invite),code="new"),"/join?auth=invite_mismatch")
            self.assertEqual(staff.callback(start(staff,"invite",code=invite),code="staff"),"/owner")
            profile=staff.request("/api/account")
            self.assertEqual(profile["role"],"reception")
            owner.action("revoke",{"id":profile["id"]})
            self.assertEqual(staff.callback(start(staff,"signin"),code="staff"),"/?auth=revoked")
            staff.request("/api/account",status=401)
            with server.connect() as db:
                server.update(db,"gyms",self.gym,trial_end="2000-01-01")
            self.assertFalse(owner.request("/api/workspace")["crm"])
            owner.request("/api/members",status=403)

    def test_provider_unavailable(self):
        anonymous=AccountClient(self.url)
        self.assertFalse(anonymous.request("/api/health")["google"])
        anonymous.request("/api/auth/google/start",{"purpose":"signin"},503)
        with patch.object(server.mail_delivery,"configured",return_value=False):
            anonymous.request("/api/account/register",personal("unavailable@example.test"),503)
            anonymous.request("/api/forgot",{"email":OWNER},503)


class GoogleTokenVerification(unittest.TestCase):
    def test_signed_token_and_required_claims(self):
        try:
            from google.auth import crypt,jwt
            from cryptography.hazmat.primitives import serialization
            from cryptography.hazmat.primitives.asymmetric import rsa
        except ImportError:
            self.skipTest("Install requirements-auth.txt to exercise signed token verification")
        private=rsa.generate_private_key(public_exponent=65537,key_size=2048)
        pem=private.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,
                                  serialization.NoEncryption())
        cert=private.public_key().public_bytes(serialization.Encoding.PEM,serialization.PublicFormat.SubjectPublicKeyInfo)
        signer=crypt.RSASigner.from_string(pem,key_id="fixture-key")
        timestamp=int(time.time())
        claims={"iss":"https://accounts.google.com","aud":WEB_CLIENT,"sub":"stable-fixture",
                "nonce":"nonce-fixture","iat":timestamp-2,"exp":timestamp+120,"email":"fixture@gmail.com","email_verified":True}
        class Certificates:
            status=200
            data=json.dumps({"fixture-key":cert.decode()}).encode()
        def transport(*args,**kwargs):
            return Certificates()
        def verify(fields, nonce="nonce-fixture", signing_key=signer):
            token=jwt.encode(signing_key,fields).decode()
            return server.google_identity.verify_identity(token,WEB_CLIENT,server.digest(nonce),transport)
        self.assertEqual(verify(claims)["subject"],"stable-fixture")
        other=rsa.generate_private_key(public_exponent=65537,key_size=2048)
        alternate=crypt.RSASigner.from_string(other.private_bytes(serialization.Encoding.PEM,
            serialization.PrivateFormat.PKCS8,serialization.NoEncryption()),key_id="fixture-key")
        with self.assertRaises(Exception):
            verify(claims,signing_key=alternate)
        for changes in ({"aud":"wrong"},{"iss":"https://wrong.example"},{"exp":timestamp-200},
                        {"sub":""},{"email_verified":False},{"nonce":"incorrect"}):
            with self.subTest(changes=changes),self.assertRaises(Exception):
                verify(dict(claims,**changes))


if __name__=="__main__":
    unittest.main()
