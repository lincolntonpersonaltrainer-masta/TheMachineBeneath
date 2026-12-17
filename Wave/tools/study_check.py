"""Exercise the actual demonstration assets in Chromium, including the album boundary."""
import os
import shutil
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base=os.getenv('SITE_URL','http://localhost:3000').rstrip('/')
out=Path(tempfile.mkdtemp(prefix='study-'))
print(out,flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_EXE') or shutil.which('chromium'))
    for w,h,route in [(390,844,'/'),(1440,900,'/Wave/')]:
        page=browser.new_page(viewport={'width':w,'height':h})
        page.set_default_timeout(10000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(base+route)
        def shot(name):
            page.screenshot(path=out/f'{w}-{name}.jpg')
        expect(page.locator('.song-player-track')).to_have_count(44)
        page.locator('.inside-book').click()
        page.get_by_text('Paperback',exact=True).click()
        expect(page.locator('.library [role=status]')).to_contain_text('unavailable')
        page.get_by_text('Listen to the book').click()
        page.wait_for_function("document.querySelector('.narration audio').src")
        page.locator('.narration audio').evaluate('el=>el.play()')
        page.wait_for_function("document.querySelector('.narration audio').currentTime>.3")
        shot('narration')
        page.keyboard.press('Escape')
        page.get_by_text('Read a passage').click()
        page.wait_for_timeout(800)
        shot('leaves')
        page.locator('article details summary').first.click()
        page.locator('article details button').first.click()
        expect(page.locator('.library')).not_to_be_visible()
        page.locator('.song-words[open] .song-lines button').first.click()
        page.wait_for_function("document.querySelector('body > audio:not(#drone)').currentTime>.4")
        page.locator('.song-words[open]').scroll_into_view_if_needed()
        shot('lyrics')
        page.locator('#album-1 .song-player-track').last.click()
        expect(page.locator('#album-1 .sounding button').first).to_have_text("P'akiy")
        page.locator('.expand-song').click()
        page.wait_for_function("parseFloat(document.querySelector('.listening').style.getPropertyValue('--light'))>0")
        shot('signal')
        song=page.locator('body > audio:not(#drone)')
        song.evaluate('el=>el.currentTime=el.duration-.45')
        page.locator('.departing').wait_for(state='attached')
        shot('handoff')
        page.locator('.departing').wait_for(state='detached')
        expect(page.locator('.listening .song-player-title')).to_have_text('Sapalla')
        assert page.evaluate("navigator.mediaSession.metadata.title.includes('Sapalla')")
        page.keyboard.press('Escape')
        page.locator('.turntable select').select_option('track')
        song.evaluate('el=>el.currentTime=el.duration-.35')
        page.wait_for_function("document.querySelector('body > audio:not(#drone)').ended")
        assert not errors,errors
        print('PASS',route,w,flush=True)
        page.close()
    browser.close()
