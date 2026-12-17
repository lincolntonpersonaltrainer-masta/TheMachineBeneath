"""Typeset social cards from the same sleeve, movement and type as the site."""
from pathlib import Path
from html import escape
import json, shutil
from playwright.sync_api import sync_playwright

wave=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':1200,'height':630})
    page.goto('http://localhost:3000/Wave/')
    for a in json.loads((wave/'catalog.json').read_text())['albums']:
        page.set_content(f'''<style>
        @font-face{{font-family:Wave;src:url(fonts/cormorant-garamond-normal.woff2)}}
        body{{margin:0;background:#0d0b09;color:#f2dfb8;font:32px Wave}}
        body:before{{content:"";position:absolute;inset:0;background:url(assets/covers/{a['cover']}) center/cover;filter:blur(40px);opacity:.3}}
        article{{position:absolute;inset:36px;border:1px solid #dfb46855;display:flex;align-items:center}}
        img{{width:470px;margin:44px;box-shadow:0 0 0 1px #dfb46866,12px 20px 30px #08060388}}
        section{{width:505px;text-align:center}}
        small{{font:21px Georgia;letter-spacing:6px;color:#dbbc82}}
        h1{{font:500 82px/.98 Wave;margin:38px 0;text-wrap:balance}}
        i{{display:block;height:1px;background:linear-gradient(90deg,transparent,#edc47c,transparent);margin:28px auto;width:340px}}
        b{{position:relative;top:-21px;font:32px Georgia;font-weight:normal}}
        </style><article><img src="assets/covers/{a['cover']}"><section><small>THE WAVE　/　0{a['n']}</small>
        <h1>{escape(a['title'])}</h1><i><b>{a['glyph']}</b></i>The Machine Beneath</section></article>''')
        page.evaluate('document.fonts.ready')
        page.evaluate('document.images[0].decode()')
        page.screenshot(path=wave/'share'/a['slug']/'card.jpg',quality=94)
    browser.close()
