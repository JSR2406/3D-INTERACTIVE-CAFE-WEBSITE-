"""Built preview smoke using synthetic catalog only; no external traffic or GPU required."""
import functools
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright, expect

dist = Path(__file__).resolve().parents[1] / "dist"
assert (dist / "index.html").is_file(), "Build the static preview first"

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=dist))
threading.Thread(target=server.serve_forever, daemon=True).start()
origin = f"http://127.0.0.1:{server.server_port}"
blocked = []
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_EXECUTABLE") or None, headless=True)
        for reduced in ("reduce", "no-preference"):
            context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion=reduced)
            def route_request(route):
                if route.request.url.startswith(origin + "/") or route.request.url.startswith("data:"):
                    route.continue_()
                else:
                    blocked.append(route.request.url)
                    route.abort()
            context.route("**/*", route_request)
            if reduced == "no-preference":
                context.add_init_script("""
                const original = HTMLCanvasElement.prototype.getContext;
                HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
                    return String(kind).startsWith('webgl') ? null : original.call(this, kind, ...args);
                };
                """)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(origin)
            expect(page.get_by_role("heading", name="Brew & Beam")).to_be_visible()
            expect(page.get_by_text("Static view, with no WebGL rendering." if reduced == "reduce" else "3D is unavailable;", exact=False)).to_be_visible()
            assert page.locator("canvas").count() == 0
            trigger = page.get_by_role("button", name="Coffee menu")
            trigger.focus()
            page.keyboard.press("Enter")
            dialog = page.get_by_role("dialog")
            expect(dialog.get_by_role("heading", name="The Brew List")).to_be_visible()
            expect(dialog.get_by_role("button", name="Close panel")).to_be_focused()
            page.keyboard.press("Shift+Tab")
            expect(dialog.get_by_role("button", name="View demo bag")).to_be_focused()
            page.keyboard.press("Tab")
            expect(dialog.get_by_role("button", name="Close panel")).to_be_focused()
            dialog.get_by_role("button", name="Add demo item: Espresso", exact=True).click()
            expect(dialog.get_by_text("Demo items: 1/30", exact=False)).to_be_visible()
            dialog.get_by_role("button", name="View demo bag").click()
            expect(dialog.get_by_role("heading", name="Your demo bag")).to_be_visible()
            dialog.get_by_role("button", name="Increase Espresso").click()
            expect(dialog.get_by_text("$7.00 illustrative subtotal", exact=False)).to_be_visible()
            dialog.get_by_role("button", name="Clear demo bag").click()
            expect(dialog.get_by_text("Your demo bag is empty.", exact=False)).to_be_visible()
            page.keyboard.press("Escape")
            expect(dialog).not_to_be_visible()
            expect(trigger).to_be_focused()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            assert not errors, errors
            context.close()
        assert not blocked, blocked
        browser.close()
    print("PASS: static/reduced-motion two browser flows; keyboard focus, cart arithmetic and clear; no remote requests.")
finally:
    server.shutdown()
