"""Supplement journey.py's scene captures with transitions and visual comparisons."""
import os
import shutil
import sys
from pathlib import Path
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright, expect

out=Path(sys.argv[1])
base=os.getenv("SITE_URL","http://localhost:3000").rstrip("/")
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME_EXE") or shutil.which("chromium"))
    for first in sorted(out.glob("*-01-book.png")):
        w,h=Image.open(first).size
        page=browser.new_page(viewport={"width":w,"height":h},reduced_motion="reduce")
        page.set_default_timeout(8000)
        page.goto(base)
        page.evaluate("document.fonts.ready")
        def snap(name):
            page.screenshot(path=out/f"{w}-{name}.jpg",quality=83)
        for i in range(1,6):
            page.locator('#orbit button').nth(i).click()
            snap(f"01-phase{i}")
        page.evaluate("scrollTo(0,document.querySelector('#waveStage').offsetTop-innerHeight/2)")
        snap("01-tear")
        for number,mark in enumerate(page.locator('.interlude').all(),3):
            mark.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            snap(f"{number:02d}-transition")
        page.locator("#album-1 .open-listening").click()
        snap("09-stage")
        page.locator(".listening [data-ceremony]").click()
        snap("09-stage-ceremony")
        page.locator(".listening [data-mode]").click()
        snap("09-stage-still")
        page.keyboard.press("Escape")
        page.locator("#album-1 .cover").scroll_into_view_if_needed()
        if page.locator('.index-key').is_visible():
            page.locator('.index-key').click()
            snap("03-nav")
            menu=".folio-menu"
        else:
            menu=".thread-index"
        page.locator(menu+' a').nth(2).click()
        expect(page.locator("#album-3 .album-head")).to_be_in_viewport()
        page.goto(base+"/Wave/#holding")
        expect(page.locator("#album-4 .album-head")).to_be_in_viewport()
        page.reload()
        expect(page.locator("#album-4 .album-head")).to_be_in_viewport()
        page.evaluate("location.hash='return'")
        expect(page.locator("#album-5 .album-head")).to_be_in_viewport()
        page.go_back()
        expect(page.locator("#album-4 .album-head")).to_be_in_viewport()
        page.close()
        print("Proofs",w,h,flush=True)
        if w in (390,1440):
            page=browser.new_page(viewport={"width":w,"height":h})
            page.goto(base)
            page.locator('#soundToggle').click()
            for y in range(0,page.evaluate('document.body.scrollHeight'),h//2):
                page.evaluate('y=>scrollTo({top:y,behavior:"instant"})',y)
                page.wait_for_timeout(80)
            page.evaluate("document.querySelector('#album-3 .cover').scrollIntoView({block:'center',behavior:'instant'})")
            page.wait_for_timeout(2300)
            for i,css in enumerate(['','#energy,#aura{visibility:hidden}', '.thread-index,.index-key,.album-mark,.sc-when{visibility:hidden!important}','*{animation:none!important;transition:none!important}']):
                style=page.add_style_tag(content=css or 'body{}')
                snap(f"cut-{i}")
                style.evaluate("e=>e.remove()")
            page.close()
    browser.close()
    for first in out.glob("*-01-book.png"):
        w=first.name.split("-")[0]
        files=sorted(out.glob(w+"-*"))
        sheet=Image.new("RGB",(6*304,((len(files)+5)//6)*330),"#171514")
        for i,path in enumerate(files):
            with Image.open(path) as im:
                tile=ImageOps.contain(im,(296,320))
                sheet.paste(tile,(304*(i%6)+(304-tile.width)//2,330*(i//6)+5))
        sheet.save(out/f"sheet-{w}.jpg",quality=90)
