"""Full playthrough test: title -> begin -> drawer -> oil -> cabinet -> hammer
-> gear -> door -> cord -> win. Clicks in logical (1280x900) coordinates.
Prints the screen-reader status line after each step and any console errors."""
import time
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8080"
EXE = "/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome"

STEPS = [
    ("title", None, 1.0),
    ("begin", (640, 592), 1.0),
    ("bram-talk-0", (1010, 600), 6.0),
    ("drawer-key", (165, 615), 6.0),
    ("oilcan", (125, 345), 6.0),
    ("select-key", (342, 850), 0.5),
    ("cabinet", (595, 575), 6.0),
    ("hammer", (595, 550), 4.0),
    ("select-oil", (426, 850), 0.5),
    ("gear", (650, 590), 6.0),
    ("hint", (1180, 765), 1.0),
    ("door", (1185, 530), 6.0),
    ("cord", (640, 520), 7.0),
    ("win-wait", None, 2.0),
]

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=EXE, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    page.on("console", lambda msg: errors.append(f"{msg.type}: {msg.text}") if msg.type == "error" else None)
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.goto(BASE + "/", wait_until="load")
    page.wait_for_timeout(800)
    for name, click, wait in STEPS:
        if click:
            page.mouse.click(click[0], click[1])
        page.wait_for_timeout(int(wait * 1000))
        status = page.evaluate("document.getElementById('status').textContent")
        print(f"{name:14s} status={status!r}")
        page.screenshot(path=f"/tmp/playtest-{name}.png")
    print("CONSOLE ERRORS:", errors if errors else "none")
    browser.close()
