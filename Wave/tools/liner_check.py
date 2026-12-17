"""Verify optional liner notes and audio states without publishing fixture data."""
import io
import os
import shutil
import wave

from playwright.sync_api import expect, sync_playwright


def silence():
    audio = io.BytesIO()
    with wave.open(audio, "wb") as stream:
        stream.setnchannels(1)
        stream.setsampwidth(2)
        stream.setframerate(8000)
        stream.writeframes(bytes(16000 * 30))
    return audio.getvalue()


def fixture(route):
    response = route.fetch()
    body = response.text().replace(
        "const recordings = {", 'const recordings = {"album-1":{1:"fixture.wav"},'
    ).replace(
        "const notes = {};",
        'const notes = {"album-1":{artworkCredit:"Fixture",tracks:{1:{english:"Test line"}}}};',
    )
    route.fulfill(response=response, body=body)


def check(browser, width, route):
    page = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion="reduce")
    page.route("**/player.js*", fixture)
    page.route("**/liner.js*", fixture)
    page.route("**/fixture.wav", lambda r: r.fulfill(body=silence(), content_type="audio/wav"))
    page.goto(os.getenv("SITE_URL", "http://localhost:3000").rstrip("/") + route)
    album = page.locator("#album-1")
    album.locator(".song-player-track").first.click()
    expect(album.locator(".sounding time")).to_have_text("0:30")
    expect(album.locator(".sounding .song-translation")).to_have_text("Test line")
    album.locator("button[data-play]").click()
    expect(page.locator(".sounding")).to_have_count(0)
    album.locator(".inspect-print").click()
    expect(page.locator(".sleeve-view footer span")).to_contain_text("Fixture")
    page.locator(".sleeve-view footer button").click()
    expect(page.locator(".print.magnified")).to_be_visible()
    page.keyboard.press("Escape")
    expect(album.locator(".inspect-print")).to_be_focused()
    page.close()
    print(f"PASS {route} {width}px")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_EXE") or shutil.which("chromium"))
        check(browser, 390, "/")
        check(browser, 1440, "/Wave/")
        browser.close()
