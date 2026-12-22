"""Run with Python, Playwright and Microsoft Edge. All requests are intercepted."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge")
    page = browser.new_page()
    page.route("**/*", lambda route: route.fulfill(
        content_type="text/html", body='<button onclick="window.n++">Fuck Dario</button>'))
    page.goto("https://fuckdarioamodei.com/")
    page.evaluate("window.n = 0")
    page.add_script_tag(path=str(Path(__file__).with_name("dario-clicker.user.js")))
    panel = page.locator("#dario-clicker")
    toggle = panel.locator("button")
    panel.locator("input").first.fill("2")
    toggle.click()
    panel.locator("output").filter(has_text="已完成").wait_for(timeout=4000)
    assert page.evaluate("window.n") == 2
    toggle.click()
    toggle.click()
    page.wait_for_timeout(1200)
    assert page.evaluate("window.n") == 3
    page.locator("body > button").evaluate("el => el.disabled = true")
    toggle.click()
    assert "无法定位" in panel.locator("output").inner_text()
    browser.close()
    print("PASS")
