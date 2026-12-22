"""Run with Python, Playwright and Microsoft Edge. All requests are intercepted."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge")
    page = browser.new_page(locale="en-US")
    page.route("**/*", lambda route: route.fulfill(
        content_type="text/html", body='<button onclick="window.n++">Fuck Dario</button>'))
    page.goto("https://fuckdarioamodei.com/")
    page.evaluate("window.n = 0")
    page.add_script_tag(path=str(Path(__file__).with_name("dario-clicker.user.js")))
    panel = page.locator("#dario-clicker")
    toggle = panel.locator("button[type=submit]")
    assert toggle.inner_text() == "Start"
    panel.get_by_text("中文").click()
    panel.locator("input").first.fill("2")
    toggle.click()
    panel.locator("output").filter(has_text="已完成").wait_for(timeout=4000)
    assert page.evaluate("window.n") == 2
    toggle.click()
    toggle.click()
    page.wait_for_timeout(1200)
    assert page.evaluate("window.n") == 3
    panel.get_by_text("English").click()
    inputs = panel.locator("input")
    inputs.first.fill("99999999999999999999999")
    inputs.last.fill("4294968")
    toggle.click()
    page.wait_for_timeout(1100)
    assert page.evaluate("window.n") == 4
    assert "1 / 99999999999999999999999" in panel.locator("output").inner_text()
    toggle.click()
    inputs.last.fill("0")
    toggle.click()
    assert page.evaluate("window.n") == 4
    inputs.last.fill("61")
    page.locator("body > button").evaluate("el => el.disabled = true")
    toggle.click()
    assert "Button unavailable" in panel.locator("output").inner_text()
    browser.close()
    print("PASS")
