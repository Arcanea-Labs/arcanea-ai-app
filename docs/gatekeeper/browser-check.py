"""Run with Playwright and CHROME pointing to the installed Chromium binary."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import io
url = sys.argv[1]
screens = Path(__file__).resolve().parents[1] / "design/gatekeeper/screens"
screens.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox","--disable-gpu"])
    for width,tool in [(390,"guardTool"),(768,"pulseTool"),(1440,"pulseTool")]:
        page=browser.new_page(viewport={"width":width,"height":850}, reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        def click(action): page.locator(f'button[data-action="{action}"]').click(timeout=4000)
        def title(): return page.locator("h1").inner_text()
        page.locator("[data-action=pilots]" if width==768 else "[data-action=start]").focus()
        page.keyboard.press("Enter")
        assert page.locator("[data-action=enter]").is_visible()
        click("enter")
        click("observe" if width!=768 else "ferry")
        for _ in range(24):
            if title()=="The tuning bench":break
            click("push" if "Open plates" in page.locator("#hint").inner_text() else "brace")
        click(tool)
        page.reload()
        page.get_by_role("heading",name="Bellmantle").wait_for()
        assert page.evaluate("document.body.scrollWidth") <= width
        Image.open(io.BytesIO(page.screenshot())).save(screens / f"{width}.webp",quality=80)
        for _ in range(24):
            if title()=="The dry seam":break
            action="brace"
            if "Open plates" in page.locator("#hint").inner_text():
                action="ring" if page.locator("[data-action=ring]").count() else "push"
            click(action)
        click("seal")
        assert title()=="The stair is dry."
        page.reload();page.get_by_role("heading",name="The stair is dry.").wait_for()
        click("reset");click("start")
        for _ in range(7):click("wait")
        assert title()=="The gate broke."
        page.reload();page.get_by_role("heading",name="The gate broke.").wait_for()
        click("reset");click("start")
        page.clock.install()
        page.clock.fast_forward(168 * 3600000 + 15001)
        page.get_by_role("heading",name="The gate broke.").wait_for()
        assert not errors,errors
        print(width,tool,"clear, reload, timed break, offline expiry, keyboard, viewport: PASS")
        page.close()
    browser.close()
