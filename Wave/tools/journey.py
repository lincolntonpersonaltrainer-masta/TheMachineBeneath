from pathlib import Path
from playwright.sync_api import expect, sync_playwright
import os
import shutil
import tempfile

base = os.getenv("SITE_URL", "http://localhost:3000").rstrip("/")
out = Path(tempfile.mkdtemp(prefix="wave-review-"))
print(f"Captures in {out}", flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_EXE") or shutil.which("chromium"))
    for width, height in ((320, 568), (390, 844), (430, 932), (768, 1024), (1024, 768), (844, 390), (1440, 900), (1920, 1080), (2560, 1080), (3440, 1440)):
        for route in ("/", "/Wave/"):
            page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.on("response", lambda response: errors.append(f"{response.status} {response.url}")
                if response.status >= 400 and response.url.startswith(base) else None)
            assert page.goto(base + route).status == 200
            page.evaluate("document.fonts.ready")
            capture = route == "/"
            if route == "/":
                cover = page.locator(".book-cover").bounding_box()
                cta = page.locator(".book-links a")
                expect(cta).to_be_in_viewport(ratio=1)
                action = cta.bounding_box()
                edge = page.locator(".tear-edge").bounding_box()
                assert cover["y"] >= 0 and action["y"] + action["height"] <= edge["y"] + 4, (width, height, cover, action, edge)
                for side in ("ocean", "wave"):
                    line = page.locator(f".book-voice.{side}")
                    expect(line).to_be_in_viewport(ratio=1)
                    assert line.evaluate("el => el.scrollWidth <= el.clientWidth + 2")
                if capture:
                    page.screenshot(path=out / f"{width}-01-book.png")
                cta.click()
                expect(page).to_have_url(base + "/#waveTitle")
                expect(page.locator("#waveTitle")).to_be_focused()
            else:
                expect(page.locator(".wave-title")).to_be_visible()

            expect(page.locator(".symbols a")).to_have_count(7)
            expect(page.locator(".tracks > li")).to_have_count(44)
            if capture:
                page.locator(".hero").screenshot(path=out / f"{width}-02-threshold.png")
            ambient = page.locator(".listen-ambient")
            ambient.click()
            expect(ambient).to_have_attribute("aria-pressed", "true")
            ambient.click()
            expect(ambient).to_have_attribute("aria-pressed", "false")
            for number in range(1, 8):
                page.locator(f'.symbols a[href="#album-{number}"]').click()
                expect(page).to_have_url(base + route + f"#album-{number}")
                album = page.locator(f"#album-{number}")
                expect(album.locator(".album-head")).to_be_in_viewport()
                bounds = album.evaluate("""album => {
                  const art = album.querySelector('.cover');
                  const title = album.querySelector('.album-head');
                  const reading = album.querySelector('.tracks-col');
                  return [art, title, reading, ...album.querySelectorAll('.tracks li')]
                    .map(el => { const r = el.getBoundingClientRect(); return [r.left,r.right,r.width]; });
                }""")
                assert all(left >= -1 and right <= width + 1 and size > 0 for left, right, size in bounds), (width, route, number, bounds)
                assert album.locator(".cover").evaluate("image => image.decode().then(() => image.naturalWidth > 0)")
                if capture:
                    album.screenshot(path=out / f"{width}-{number + 2:02d}-movement.png")
            trigger = page.locator("#album-7 .open-listening")
            trigger.click()
            dialog = page.locator("dialog.listening")
            expect(dialog).to_be_visible()
            assert dialog.evaluate("el => el.scrollWidth <= el.clientWidth + 1")
            page.keyboard.press("Escape")
            expect(trigger).to_be_focused()
            covers = page.locator(".album .cover").evaluate_all("images => images.map(image => image.src)")
            assert len(set(covers)) == 7 and covers[3].endswith("07-holding.webp"), covers
            who = page.locator(".who")
            who.scroll_into_view_if_needed()
            expect(who.get_by_role("heading")).to_be_in_viewport()
            assert who.locator("img").evaluate("image => image.decode().then(() => image.naturalWidth > 0)")
            if capture:
                who.screenshot(path=out / f"{width}-10-portrait.png")
            if route == "/":
                closing = page.locator(".return-paper")
                closing.scroll_into_view_if_needed()
                expect(closing.locator(".return-circle")).to_have_css("opacity", "1")
                if capture:
                    closing.screenshot(path=out / f"{width}-11-return.png")
                page.locator("#beginAgain").click()
                expect(page.locator("#bookStage")).to_be_focused()
                page.wait_for_function("window.scrollY < 5")
                assert page.evaluate("location.hash") == "#bookStage"
                expect(page.locator("#oceanLine")).to_have_text("The ground was never gone.")
            else:
                expect(who.get_by_role("link")).to_have_attribute("href", "../")
            assert not errors, errors
            print(f"PASS {route} {width}×{height}", flush=True)
            page.close()

    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="no-preference")
    page.goto(base)
    page.get_by_role("button", name="Becoming", exact=True).focus()
    page.get_by_role("button", name="Becoming", exact=True).press("Enter")
    expect(page.locator("#bookWorld")).to_have_attribute("data-phase", "2")
    expect(page.locator("#oceanLine")).to_have_text("The having buries the being.")
    expect(page.locator("#waveLine")).to_have_text("I have always been the one behind my eyes.")
    expect(page.locator("#bookWorld")).to_have_attribute("data-motion-paused", "")
    page.get_by_role("button", name="Holding", exact=True).press("Enter")
    expect(page.locator("#waveLine")).to_have_text("And something holds.")
    page.get_by_role("button", name="Resume motion").click()
    expect(page.locator("#bookWorld")).not_to_have_attribute("data-motion-paused", "")
    page.wait_for_function("document.querySelector('#bookWorld').dataset.phase === '5'", timeout=18000)
    expect(page.locator("#waveLine")).to_have_text("I have a mother's voice inside my chest.")
    portrait = page.locator(".who-portrait")
    portrait.scroll_into_view_if_needed()
    expect(portrait.locator("canvas")).to_have_count(1)
    page.wait_for_function("Number(document.querySelector('.who-face').style.opacity) < 0.9 && document.querySelector('.who-face').style.opacity", timeout=10000)
    page.locator(".return-paper").scroll_into_view_if_needed()
    expect(page.locator(".return-circle")).to_have_css("opacity", "1", timeout=6000)
    print("PASS timed Ocean/Wave reply, pause, portrait dissolve, return glyphs", flush=True)
    browser.close()
