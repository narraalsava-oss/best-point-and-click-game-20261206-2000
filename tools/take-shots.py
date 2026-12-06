"""Take the game's screenshots with Playwright: load each ?shot= scene, wait for
window.__shotReady, capture a 1280x900 JPEG, and report console errors and
network requests (there must be none beyond the page and its local files)."""
import json
import sys
from playwright.sync_api import sync_playwright

SHOTS = json.loads(open("shots.json").read())
BASE = "http://localhost:8080"
OUT = "screenshots"

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path="/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome",
        args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    requests = []
    page.on("console", lambda msg: errors.append(f"{msg.type}: {msg.text}") if msg.type in ("error", "warning") else None)
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("request", lambda req: requests.append(req.url))
    for shot in SHOTS:
        page.goto(f"{BASE}/?{shot['query'].split('?', 1)[1]}", wait_until="load")
        page.wait_for_function("window.__shotReady === true", timeout=15000)
        page.screenshot(path=f"{OUT}/{shot['name']}", type="jpeg", quality=82)
        print(f"captured {shot['name']}")
    print("CONSOLE ISSUES:", errors if errors else "none")
    external = [u for u in requests if not u.startswith(BASE)]
    print("EXTERNAL REQUESTS:", external if external else "none")
    print("ALL REQUESTS:", len(requests))
    browser.close()
