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
    body = response.text() + """
    waveCatalog.preview=false;
    const sample = waveCatalog.albums[0];
    sample.artworkCredit="Fixture";
    Object.assign(sample.tracks[0],{english:"Test line",audio:"fixture.wav",
      lines:[{q:"Original",e:"Translation",page:"one",start:5}]});
    waveCatalog.albums[1].tracks[0].audio="fixture.wav";
    waveCatalog.book.pages=[{id:"one",chapter:"Chapter",text:"Sample page."}];
    waveCatalog.book.chapters=[{id:"test",title:"Chapter",src:"fixture.wav"}];
    """
    route.fulfill(response=response, body=body)


def check(browser, width, route):
    page = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion="reduce")
    page.route("**/catalog.js*", fixture)
    page.set_default_timeout(5000)
    def recording(r):
        data=silence()
        start=int(r.request.headers.get("range","bytes=0-").split("=")[1].split("-")[0])
        r.fulfill(status=206, body=data[start:], content_type="audio/wav",
                  headers={"Accept-Ranges":"bytes","Content-Range":f"bytes {start}-{len(data)-1}/{len(data)}"})
    page.route("**/fixture.wav", recording)
    page.on("pageerror",lambda e:print(e,flush=True))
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
    album.locator("summary").click()
    album.locator(".song-lines button").first.click()
    expect(album.locator(".song-lines [aria-current]")).to_have_count(1)
    album.locator(".song-lines button").last.click()
    expect(page.locator(".reading-room article")).to_contain_text("Sample page")
    page.keyboard.press("Escape")
    expect(album.locator(".song-lines button").last).to_be_focused()
    page.locator(".turntable [aria-label='Next song']").click()
    expect(page.locator("#album-2 .sounding")).to_have_count(1)
    page.locator(".expand-song").click()
    page.locator(".listening [data-ceremony]").click()
    page.keyboard.press("Escape")
    page.locator(".inside-book").click()
    page.locator(".book-edition").get_by_text("Listen to the book").click()
    expect(page.locator(".narration")).to_be_visible()
    page.keyboard.press("Escape")
    page.reload()
    if route=="/Wave/": page.locator(".inside-book").click()
    expect(page.locator(".bookmark")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator(".turntable")).to_be_hidden()
    page.goto(page.url.split("#")[0]+"#being-1?t=9")
    page.locator(".tracks .continue-song").click()
    expect(page.locator(".turntable output")).to_contain_text("0:09")
    page.close()
    print(f"PASS {route} {width}px")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_EXE") or shutil.which("chromium"))
        check(browser, 390, "/")
        check(browser, 1440, "/Wave/")
        browser.close()
