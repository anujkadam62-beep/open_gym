"""Exercise Loopveil account forms in desktop and mobile Chromium."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

from playwright.sync_api import expect,sync_playwright

from test_authentication import AccountClient,OWNER,PASSWORD,ROOT,auth_server,personal,profile_fields,server
from urllib.parse import parse_qs, urlencode, urlsplit
from unittest.mock import patch


def screenshot(page,folder,name,width):
    if folder:
        page.screenshot(path=folder/f"{name}-{width}.png",full_page=True)


def exercise(browser,origin,inbox,width,shots):
    page=browser.new_page(viewport={"width":width,"height":900 if width>760 else 844},has_touch=width<760)
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("response",lambda response:errors.append(f"{response.status} {response.url}") if response.status>=500 else None)
    page.goto(origin)
    expect(page.get_by_role("heading",name="Welcome back")).to_be_visible()
    expect(page.get_by_role("button",name="Continue with Google")).to_be_disabled()
    expect(page.get_by_role("button",name="Front desk",exact=True)).to_have_count(0)
    screenshot(page,shots,"sign-in",width)
    page.keyboard.press("Tab")
    expect(page.get_by_role("link",name="Skip to Main Content")).to_be_focused()
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    page.get_by_role("link",name="Terms of Service",exact=True).click()
    expect(page.get_by_role("heading",name="Terms of Service")).to_be_visible()
    page.get_by_role("link",name="Back to sign in").click()
    page.get_by_role("link",name="Privacy Policy",exact=True).click()
    expect(page.get_by_role("heading",name="Privacy Policy")).to_be_visible()
    page.get_by_role("link",name="Back to sign in").click()
    page.get_by_role("link",name="Create an account",exact=True).click()
    register=page.locator("#register-form")
    expect(page.get_by_role("heading",name="Create an account")).to_be_visible()
    screenshot(page,shots,"register",width)
    email=f"browser-{width}@example.test"
    register.get_by_label("Full name").fill("Browser Owner")
    register.get_by_label("Email address").fill(email)
    register.get_by_label("Password",exact=True).fill("short")
    expect(register.get_by_text("Too short")).to_be_visible()
    register.get_by_role("button",name="Show password").first.click()
    expect(register.get_by_label("Password",exact=True)).to_have_attribute("type","text")
    register.get_by_role("button",name="Hide password").click()
    expect(register.get_by_label("Password",exact=True)).to_have_attribute("type","password")
    register.get_by_label("Password",exact=True).fill(PASSWORD)
    register.get_by_label("Confirm password",exact=True).fill("Mismatched!2026")
    register.get_by_role("checkbox").check()
    register.get_by_role("button",name="Create account").click()
    expect(register.get_by_role("alert")).to_have_text("Passwords do not match")
    register.get_by_label("Confirm password",exact=True).fill(PASSWORD)
    register.get_by_role("button",name="Create account").click()
    expect(page.get_by_role("heading",name="Verify your email")).to_be_visible()
    match=inbox.get(timeout=3)
    assert match[:2]==("verify",email)
    screenshot(page,shots,"verify-email",width)
    page.get_by_role("button",name="Resend verification email").click()
    expect(page.get_by_text("Wait a minute before requesting another link",exact=True)).to_be_visible()
    page.goto(origin+"/verify#"+match[2])
    expect(page.get_by_label("Verification token")).to_have_value(match[2])
    page.get_by_role("button",name="Verify email").click()
    setup=page.locator("#setup-form")
    expect(page.get_by_role("heading",name="Set up your gym")).to_be_visible()
    screenshot(page,shots,"workspace-setup",width)
    for label,value in [("Gym name",f"Browser Gym {width}"),("Owner contact number",f"+91962000{width:04}"),
                        ("Gym address","32 Example Road"),("City","Pune"),("State or region","Maharashtra"),
                        ("Country","India"),("Time zone","Asia/Kolkata"),("Estimated member count (optional)","50")]:
        setup.get_by_label(label,exact=True).fill(value)
    setup.get_by_role("button",name="Set up workspace").click()
    expect(page.get_by_role("heading",name="Gym Overview")).to_be_visible()
    page.get_by_role("button",name="Account",exact=True).click()
    account=page.get_by_role("dialog",name="My Account")
    expect(account.get_by_text("Verified",exact=True)).to_be_visible()
    account.get_by_label("Display name").fill("Updated Browser Owner")
    account.get_by_role("button",name="Save profile").click()
    expect(account.get_by_text("Profile updated.",exact=True)).to_be_visible()
    expect(account.get_by_label("Display name")).to_have_value("Updated Browser Owner")
    screenshot(page,shots,"my-account",width)
    account.get_by_role("button",name="Sessions",exact=True).click()
    expect(account.get_by_text("This browser",exact=True)).to_be_visible()
    account.get_by_role("button",name="Sign out of other sessions").click()
    expect(account.get_by_text("Session access ended.",exact=True)).to_be_visible()
    account.get_by_role("button",name="Sign-in methods",exact=True).click()
    account.get_by_label("Current password",exact=True).fill(PASSWORD)
    account.get_by_label("New password",exact=True).fill("UpdatedSecret!026")
    account.get_by_label("Confirm new password",exact=True).fill("UpdatedSecret!026")
    account.get_by_role("button",name="Change password",exact=True).click()
    expect(account.get_by_text("Password updated. Other sessions were signed out.",exact=True)).to_be_visible()
    page.keyboard.press("Escape")
    if width<760:
        page.get_by_role("button",name="Open navigation").click()
    page.get_by_role("button",name="Sign out",exact=True).click()
    expect(page.get_by_role("heading",name="Welcome back")).to_be_visible()
    login=page.locator("#login-form")
    login.get_by_label("Email address").fill(email)
    login.get_by_label("Password",exact=True).fill("not-the-password")
    login.get_by_role("button",name="Sign in",exact=True).click()
    expect(login.get_by_role("alert")).to_have_text("Incorrect email or password")
    page.get_by_role("link",name="Forgot password?").click()
    recovery=page.locator("#recovery-form")
    recovery.get_by_label("Email address").fill(email)
    screenshot(page,shots,"forgot-password",width)
    recovery.get_by_role("button",name="Send reset link").click()
    reset=inbox.get(timeout=3)
    assert reset[:2]==("reset",email)
    page.goto(origin+"/reset#"+reset[2])
    expect(page.get_by_role("heading",name="Set a new password")).to_be_visible()
    screenshot(page,shots,"reset-password",width)
    recovery.get_by_label("New password",exact=True).fill(PASSWORD)
    recovery.get_by_label("Confirm new password",exact=True).fill(PASSWORD)
    recovery.get_by_role("button",name="Reset password",exact=True).click()
    expect(page.get_by_text("Password updated. You can now sign in.",exact=True)).to_be_visible()
    page.get_by_role("link",name="Back to sign in").click()
    login.get_by_label("Email address").fill(email)
    login.get_by_label("Password",exact=True).fill(PASSWORD)
    login.get_by_role("button",name="Sign in",exact=True).click()
    expect(page.get_by_role("heading",name="Gym Overview")).to_be_visible()
    page.close()
    assert not errors,errors
    print(f"PASS registration, onboarding, profile, sessions, password recovery and policy pages at {width}px")


def staff_invite(browser,origin,inbox,shots):
    owner=AccountClient(origin)
    owner.login(OWNER,PASSWORD)
    recipient="browser-desk@example.test"
    token=owner.action("staff_invite",{"role":"reception","name":"Browser Desk","email":recipient})["invite"]
    page=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
    page.goto(origin+"/join#code="+token)
    form=page.locator("#join-form")
    expect(form.get_by_label("Invitation code")).to_have_value(token)
    expect(page).to_have_url(origin+"/join")
    form.get_by_label("Invitation code").fill("")
    screenshot(page,shots,"staff-invitation",390)
    form.get_by_label("Invitation code").fill(token)
    form.get_by_role("button",name="Email verification code").click()
    received=inbox.get(timeout=3)
    assert received[:2]==("staff",recipient)
    form.get_by_label("Email verification code").fill(received[2])
    form.get_by_label("Password",exact=True).fill(PASSWORD)
    form.get_by_label("Confirm password",exact=True).fill(PASSWORD)
    form.get_by_role("button",name="Activate account").click()
    expect(page.get_by_role("heading",name="Gym Overview")).to_be_visible()
    assert page.get_by_role("navigation").get_by_role("link",name="Reports").count()==0
    page.close()
    print("PASS recipient email verification and front-desk invitation in Chromium")


def check_pending(browser,origin,inbox,shots):
    with patch.dict(os.environ,{"LOOPVEIL_SELF_SERVICE_TRIALS":"0"}):
        page=browser.new_page(viewport={"width":1440,"height":900})
        email="browser-approval@example.test"
        response=page.request.post(origin+"/api/account/register",data=personal(email))
        assert response.ok
        mail=inbox.get(timeout=3)
        assert mail[:2]==("verify",email)
        assert page.request.post(origin+"/api/account/verify",data={"token":mail[2]}).ok
        response=page.request.post(origin+"/api/onboarding",data=profile_fields("Approval Gym","+919875140144"))
        assert response.json()["next"]=="/pending"
        page.goto(origin+"/pending")
        expect(page.get_by_role("heading",name="Workspace pending approval")).to_be_visible()
        screenshot(page,shots,"workspace-pending",1440)
        page.get_by_role("button",name="Check status").click()
        expect(page.get_by_text("Your workspace is still awaiting approval.",exact=True)).to_be_visible()
        subprocess.run([sys.executable,str(ROOT/"server.py"),"--db",str(server.DB),"--approve-owner",email],
                       check=True,capture_output=True)
        page.get_by_role("button",name="Check status").click()
        expect(page.get_by_role("heading",name="Welcome back")).to_be_visible()
        page.close()
    print("PASS pending workspace and operator approval in Chromium")


def google_redirect(browser,origin):
    with patch.object(server.google_identity,"settings",return_value=("browser-fixture","test-only",origin+server.GOOGLE_PATH)):
        page=browser.new_page()
        page.route("https://accounts.google.com/**",lambda route:route.abort())
        page.goto(origin)
        button=page.get_by_role("button",name="Continue with Google")
        expect(button).to_be_enabled()
        with page.expect_request(lambda request:request.url.startswith("https://accounts.google.com/")) as called:
            button.click()
        target=urlsplit(called.value.url)
        params=parse_qs(target.query)
        assert target.path=="/o/oauth2/v2/auth" and params["code_challenge_method"]==["S256"]
        assert params["redirect_uri"]==[origin+server.GOOGLE_PATH]
        callback=urlencode({"state":params["state"][0],"error":"access_denied"})
        page.goto(origin+server.GOOGLE_PATH+"?"+callback)
        expect(page.get_by_text("Google sign-in was cancelled. You can try again.",exact=True)).to_be_visible()
        page.close()
    print("PASS Google authorization redirect and cancellation in Chromium with test configuration")


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--screenshots",type=Path)
    args=parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as folder,auth_server(folder) as (origin,inbox,_,_),sync_playwright() as manager:
        browser=manager.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE") or shutil.which("chromium"))
        for width in (1440,390):
            exercise(browser,origin,inbox,width,args.screenshots)
        staff_invite(browser,origin,inbox,args.screenshots)
        check_pending(browser,origin,inbox,args.screenshots)
        google_redirect(browser,origin)
        browser.close()


if __name__=="__main__":
    main()
