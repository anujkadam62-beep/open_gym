"""Exercise the live dashboard in Chromium using an isolated demo database.

Run with Playwright and Chromium installed. Pass --screenshots DIR to save screenshots.
"""
import argparse
import os
from pathlib import Path
import shutil
import sys
import tempfile
import threading

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[2] / "loopveil-backend"
sys.path.insert(0, str(root))
import server


def verify(browser, base, width, role, screenshots):
    page = browser.new_page(viewport={"width": width, "height": 950 if width > 800 else 844},
                            accept_downloads=True, has_touch=width < 760)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(f"{response.status} {response.url}") if response.status >= 500 else None)
    page.on("requestfailed", lambda req: errors.append(f"{req.failure} {req.url}") if req.failure != "net::ERR_ABORTED" else None)
    page.goto(base)
    demo = page.get_by_role("button", name=role, exact=True)
    expect(demo).to_be_visible()
    if width > 800:
        original_viewport = page.viewport_size
        for compact in ({"width":1366,"height":651}, {"width":1280,"height":600}):
            page.set_viewport_size(compact)
            assert page.evaluate("document.documentElement.scrollHeight === innerHeight")
            card = page.locator(".auth-card").bounding_box()
            assert 0 <= card["y"] and card["y"] + card["height"] <= compact["height"]
        page.set_viewport_size(original_viewport)
    page.keyboard.press("Tab")
    skip = page.get_by_role("link", name="Skip to Main Content")
    expect(skip).to_be_focused()
    skip.press("Enter")
    expect(page.get_by_role("main")).to_be_focused()
    if screenshots:
        page.screenshot(path=screenshots / f"login-{width}.png")
    demo.click()
    expect(page.locator('[name=email]')).to_have_value(
        "owner@loopveil.demo" if role == "Owner" else "desk@loopveil.demo")
    page.get_by_role("button", name="Show password").click()
    expect(page.get_by_label("Password", exact=True)).to_have_attribute("type", "text")
    page.get_by_role("button", name="Hide password").click()
    page.get_by_role("button", name="Sign in", exact=True).click()
    expect(page.get_by_role("heading", name="Gym overview")).to_be_visible()
    expect(page.get_by_role("heading", name="Membership overview")).to_be_visible()
    assert page.evaluate("document.fonts.ready.then(() => [...document.fonts].some(font => font.family === 'Barlow Condensed' && font.status === 'loaded'))")
    assert page.locator(".overview-kpis a").count() == 4
    expect(page.locator(".loopveil-shadcn [data-slot=chart] .recharts-pie-sector")).to_have_count(2)
    queue = page.get_by_role("table", name="Membership renewals")
    filters = page.locator("[data-slot=toggle-group]")
    filters.get_by_text("Overdue", exact=True).click()
    expect(queue.get_by_text("Due Soon", exact=True)).to_have_count(0)
    expect(queue.get_by_text("Expired", exact=True).first).to_be_visible()
    expect(page.get_by_role("status").filter(has_text="3 renewals · overdue")).to_be_visible()
    filters.get_by_text("Due Soon", exact=True).click()
    expect(queue.get_by_text("Expired", exact=True)).to_have_count(0)
    filters.get_by_text("All", exact=True).click()
    expect(queue.get_by_text("Due Soon", exact=True).first).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    if width < 760:
        for viewport in ({"width":375, "height":812}, {"width":812, "height":375}):
            page.set_viewport_size(viewport)
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        page.set_viewport_size({"width":width, "height":844})
        assert page.get_by_role("heading", name="Renewal Queue").bounding_box()["y"] < page.get_by_role("heading", name="Membership Overview").bounding_box()["y"]
    if screenshots:
        page.evaluate("window.scrollTo(0, 0)")
        page.screenshot(path=screenshots / f"dashboard-{width}.png", full_page=True)
    queue.get_by_role("button", name="Renew", exact=True).first.click()
    expect(page.get_by_role("dialog", name="Activate or renew membership")).to_be_visible()
    page.keyboard.press("Escape")
    if width > 800:
        page.get_by_role("button", name="Collapse sidebar").click()
        expect(page.get_by_role("button", name="Expand sidebar")).to_be_visible()
        page.get_by_role("button", name="Expand sidebar").click()

    def navigate(name, title):
        if width < 760:
            page.get_by_role("button", name="Open navigation").click()
        page.get_by_role("navigation").get_by_role("link", name=name, exact=True).click()
        expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")

    dues = page.get_by_role("link", name="Outstanding Dues", exact=False)
    expect(dues).to_have_attribute("href", "/owner?view=payments&tab=dues")
    dues.click()
    expect(page.get_by_role("button", name="Outstanding Dues", exact=True)).to_have_attribute("aria-pressed", "true")
    expect(page.get_by_role("heading", name="Payment history")).to_have_count(0)
    page.go_back()
    expect(page.get_by_role("heading", name="Gym Overview")).to_be_visible()
    page.get_by_role("link", name="Active Members", exact=False).click()
    expect(page.get_by_role("button", name="Active", exact=True)).to_have_attribute("aria-pressed", "true")
    page.get_by_role("button", name="All", exact=True).click()
    search = page.get_by_role("searchbox", name="Search by name, phone, email or member ID")
    search.fill("LV0001")
    expect(page.get_by_role("status").filter(has_text="1 member")).to_be_visible()
    expect(search).to_be_focused()
    expect(page).to_have_url(base + "/owner?view=members&q=LV0001")
    page.reload()
    expect(search).to_have_value("LV0001")
    expect(page.get_by_role("status").filter(has_text="1 member")).to_be_visible()
    page.get_by_label("Plan", exact=True).select_option(label="Monthly")
    page.get_by_role("button", name="Apply filters").click()
    expect(page.get_by_role("status").filter(has_text="1 member")).to_be_visible()
    page.get_by_role("link", name="Rahul Demo", exact=True).click()
    expect(page.get_by_role("heading", name="Member details")).to_be_visible()
    page.get_by_role("button", name="Payments", exact=True).click()
    expect(page.get_by_role("heading", name="Payment history")).to_be_visible()
    assert "tab=payments" in page.url
    page.reload()
    expect(page.get_by_role("heading", name="Payment history")).to_be_visible()
    page.go_back()
    expect(page.get_by_role("heading", name="Member details")).to_be_visible()
    page.get_by_role("link", name="Back to members").click()
    expect(page.get_by_role("heading", name="Member directory")).to_be_visible()
    page.get_by_role("button", name="Add member", exact=True).click()
    registration = page.get_by_role("dialog", name="Add member")
    expect(registration.get_by_role("heading", name="Add member")).to_be_focused()
    registration.get_by_label("Full name").fill("Browser " + role)
    page.once("dialog", lambda confirm: confirm.dismiss())
    page.keyboard.press("Escape")
    expect(registration.get_by_label("Full name")).to_have_value("Browser " + role)
    registration.get_by_label("Mobile number").fill("9111111111" if role == "Owner" else "9222222222")
    registration.get_by_label("Membership plan").select_option(label="Monthly")
    expect(registration.get_by_text("Inclusive expiry:", exact=False)).to_be_visible()
    registration.get_by_label("Amount received").fill("1600")
    registration.get_by_label("Payment method").select_option("UPI")
    registration.get_by_role("button", name="Save").click()
    problem = registration.get_by_role("alert")
    expect(problem).to_have_text("Payment exceeds outstanding balance")
    expect(problem).to_be_focused()
    registration.get_by_label("Amount received").fill("100")
    registration.get_by_role("button", name="Save").click()
    expect(page.get_by_role("heading", name="Browser " + role)).to_be_visible()
    page.get_by_role("button", name="Payments", exact=True).click()
    page.get_by_role("button", name="Receipt", exact=True).click()
    receipt = page.get_by_role("dialog", name="Membership payment receipt")
    expect(receipt.get_by_text("₹100.00", exact=True)).to_be_visible()
    with page.expect_download() as downloaded:
        receipt.get_by_role("link", name="Download receipt").click()
    assert "₹100.00" in downloaded.value.path().read_text(encoding="utf-8")
    page.keyboard.press("Escape")

    navigate("Attendance", "Attendance")
    page.get_by_role("searchbox", name="Search attendance members").fill("Browser " + role)
    group = page.get_by_role("region", name="Member search results")
    group.get_by_role("button", name="Check in", exact=True).click()
    expect(group.get_by_text("Checked in", exact=True)).to_be_visible()
    expect(page.get_by_role("heading", name="Attendance calendar")).to_be_visible()
    group.get_by_role("link", name="Browser " + role).click()
    page.get_by_role("button", name="Attendance", exact=True).click()
    expect(page.get_by_role("heading", name="Attendance calendar")).to_be_visible()
    month = page.get_by_label("Calendar month")
    month.fill("2026-01")
    expect(page.get_by_text("January 2026",exact=True)).to_be_visible()
    page.get_by_role("button", name="Renewals",exact=True).click()
    page.get_by_role("button", name="Log contact").click()
    contact = page.get_by_role("dialog",name="Log renewal contact")
    contact.get_by_label("Contact outcome").fill("Called during live browser test")
    contact.get_by_role("button",name="Save").click()
    expect(page.get_by_role("cell",name="Called during live browser test",exact=True)).to_be_visible()
    if screenshots:
        page.screenshot(path=screenshots / f"member-{width}.png", full_page=True)
    if role == "Owner":
        page.get_by_role("button",name="Overview",exact=True).click()
        page.get_by_role("button",name="Archive",exact=True).click()
        page.get_by_role("button",name="Confirm",exact=True).click()
        expect(page.get_by_role("button",name="Restore member")).to_be_visible()
        page.get_by_role("button",name="Restore member").click()
        page.get_by_role("button",name="Confirm",exact=True).click()
        expect(page.get_by_role("button",name="Archive",exact=True)).to_be_visible()

    navigate("Payments & dues", "Payments & dues")
    page.get_by_label("Method", exact=True).select_option("Cash")
    page.get_by_role("button", name="Apply filters").click()
    expect(page.get_by_text("No payments for this period")).to_be_visible()

    navigate("Renewals", "Membership renewals")
    page.get_by_role("button", name="Expired", exact=True).click()
    expect(page.get_by_role("button", name="Expired", exact=True)).to_have_attribute("aria-pressed", "true")
    for label in ["Today","Within 3 days","Within 7 days","Within 30 days","Renewed this month","Overdue follow-ups"]:
        option = page.get_by_role("button",name=label,exact=True)
        option.click()
        expect(option).to_have_attribute("aria-pressed","true")
    page.get_by_role("button",name="Queue",exact=True).click()
    if screenshots:
        page.screenshot(path=screenshots / f"renewals-{width}.png",full_page=True)

    if role == "Owner":
        navigate("Plans", "Membership plans")
        expect(page.get_by_role("button", name="New plan")).to_be_visible()
        expect(page.get_by_role("status").filter(has_text="Page 1 of 2")).to_be_visible()
        page.get_by_role("button", name="Next", exact=True).click()
        expect(page.get_by_role("status").filter(has_text="Page 2 of 2")).to_be_visible()
        navigate("Reports", "Reports")
        page.get_by_role("button", name="Apply period").click()
        expect(page.get_by_role("heading", name="Net collections by day")).to_be_visible()
        page.get_by_role("button", name="Payment methods", exact=True).click()
        with page.expect_download() as downloaded:
            page.get_by_role("button", name="Export method totals").click()
        assert "method,net_paise" in downloaded.value.path().read_text()
        page.get_by_role("button",name="Memberships",exact=True).click()
        page.get_by_label("Membership status").select_option("Active")
        with page.expect_download() as downloaded:
            page.get_by_role("button",name="Export memberships").click()
        members_csv=downloaded.value.path().read_text()
        assert ",Active" in members_csv and ",Expired" not in members_csv
        for label in ["Dues","Registrations","Renewals","Attendance","Plans","Collections"]:
            page.get_by_role("button",name=label,exact=True).click()
        page.get_by_role("button",name="Today",exact=True).click()
        expect(page.get_by_role("heading",name="Net collections by day")).to_be_visible()
        if screenshots:
            page.screenshot(path=screenshots / f"reports-{width}.png",full_page=True)
        navigate("Settings", "Gym settings")
        for label in ["Branding","Membership","Attendance","Subscription","Account security","Gym profile"]:
            page.get_by_role("button",name=label,exact=True).click()
        page.get_by_role("button", name="openGym", exact=True).click()
        expect(page.get_by_text("Not provisioned", exact=True)).to_be_visible()
        page.get_by_role("button",name="Reminders",exact=True).click()
        page.get_by_role("button",name="Edit policies").click()
        page.get_by_label("Days before expiry (comma separated)").fill("10, 5, 0")
        page.get_by_role("dialog").get_by_role("button",name="Save").click()
        expect(page.get_by_text("10, 5, 0",exact=True)).to_be_visible()
        page.get_by_role("button",name="Staff",exact=True).click()
        page.get_by_role("button",name="Invite front desk").click()
        page.get_by_role("dialog").get_by_label("Name",exact=True).fill("Browser Invite")
        page.get_by_role("dialog").get_by_label("Email",exact=True).fill("browser-invite@example.test")
        page.get_by_role("dialog").get_by_role("button",name="Save").click()
        url = page.locator(".codebox").inner_text()
        assert "/join#code=" in url
        page.get_by_role("button",name="Done",exact=True).click()
        page.get_by_role("button",name="Replace invitation").click()
        page.get_by_role("button",name="Confirm",exact=True).click()
        updated = page.locator(".codebox").inner_text()
        assert updated != url
        invitee = browser.new_page()
        invitee.goto(updated)
        assert not url.endswith(invitee.get_by_label("Invitation code").input_value())
        assert invitee.url.endswith("/join")
        invitee.get_by_label("Password",exact=True).fill("BrowserInvite!2026")
        invitee.get_by_label("Confirm password",exact=True).fill("BrowserInvite!2026")
        invitee.get_by_role("button",name="Activate account",exact=True).click()
        expect(invitee.get_by_role("heading",name="Gym Overview")).to_be_visible()
        invitee.close()
        page.get_by_role("button",name="Done",exact=True).click()
        page.get_by_role("button",name="Data",exact=True).click()
        with page.expect_download() as downloaded:
            page.get_by_role("link",name="Download template").first.click()
        assert downloaded.value.path().read_text().startswith("name,phone,email")
        page.get_by_role("button",name="Preview CSV").first.click()
        page.get_by_label("Paste CSV text").fill("name,phone,email\nImport browser,9321401234,\nInvalid,1,\n")
        page.get_by_role("dialog").get_by_role("button",name="Save").click()
        with page.expect_download() as downloaded:
            page.get_by_role("button",name="Download rejected rows").click()
        assert "Missing/invalid" in downloaded.value.path().read_text()
        page.get_by_role("button",name="Commit approved rows").click()
        expect(page.get_by_role("dialog",name="Import complete")).to_be_visible()
        page.keyboard.press("Escape")
        page.get_by_role("button",name="Audit history",exact=True).click()
        with page.expect_download() as downloaded:
            page.get_by_role("button",name="Export audit CSV").click()
        assert "import_members" in downloaded.value.path().read_text()
    else:
        page.get_by_role("button", name="Open navigation").click()
        assert page.get_by_role("navigation").get_by_role("link", name="Reports").count() == 0
        page.keyboard.press("Escape")
        expect(page.get_by_role("button", name="Open navigation")).to_be_focused()
        page.set_viewport_size({"width": 320, "height": 780})
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")

    page.get_by_role("button", name="Account", exact=True).click()
    expect(page.get_by_role("dialog", name="My Account")).to_be_visible()
    page.keyboard.press("Escape")
    if width < 760:
        page.get_by_role("button", name="Open navigation").click()
    page.get_by_role("button", name="Sign out").click()
    expect(demo).to_be_visible()
    page.get_by_role("link", name="Accept a staff invitation").click()
    expect(page.get_by_label("Invitation code")).to_be_visible()
    assert not errors, errors
    page.close()
    print(f"PASS {role} at {width}px")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("project", nargs="?", help=argparse.SUPPRESS)
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        server.DB = Path(folder) / "browser.sqlite"
        server.init()
        server.demo()
        with server.connect() as connection:
            gym = connection.execute("SELECT id FROM gyms").fetchone()[0]
            for index in range(25):
                server.insert(connection, "plans", id=server.uid(), gym_id=gym,
                              name=f"Test plan {index:02}", days=30, fee=150000)
        with server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler) as httpd:
            worker = threading.Thread(target=httpd.serve_forever, daemon=True)
            worker.start()
            try:
                with sync_playwright() as chromium:
                    executable = os.environ.get("CHROMIUM_EXECUTABLE") or shutil.which("chromium")
                    browser = chromium.chromium.launch(executable_path=executable)
                    url = f"http://127.0.0.1:{httpd.server_port}"
                    verify(browser, url, 1440, "Owner", args.screenshots)
                    verify(browser, url, 390, "Front desk", args.screenshots)
            finally:
                httpd.shutdown()


if __name__ == "__main__":
    main()
