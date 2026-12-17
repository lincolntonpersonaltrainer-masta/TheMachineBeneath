"""Keyboard, 2x reflow, focus and timing checks. Supply AXE_JS for a WCAG scan."""
import os
import shutil
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.getenv("SITE_URL", "http://localhost:3000").rstrip("/")
out = Path(tempfile.mkdtemp(prefix="access-"))
print(out, flush=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_EXE") or shutil.which("chromium"))
    for width, height, scale in [(390,844,1),(1440,900,1),(720,450,2),(320,400,2)]:
        for route in ["/","/Wave/"]:
            page = browser.new_page(viewport=dict(width=width,height=height),
                                    device_scale_factor=scale,reduced_motion="reduce")
            page.set_default_timeout(7000)
            page.add_init_script("""window.results={cls:0,lcp:0,click:0};
              for(const type of ['largest-contentful-paint','layout-shift','event'])
                new PerformanceObserver(list=>{
                  for(const e of list.getEntries()){
                    if(type==='largest-contentful-paint') results.lcp=e.startTime;
                    if(type==='layout-shift'&&!e.hadRecentInput) results.cls+=e.value;
                    if(e.name==='click') results.click=Math.max(results.click,e.duration);
                  }
                }).observe({type,buffered:true,durationThreshold:16})""")
            page.goto(base+route)
            page.evaluate("document.fonts.ready")
            if os.getenv("AXE_JS"):
                page.add_script_tag(path=os.environ["AXE_JS"])

            def scan(name):
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), (width,route,name)
                page.screenshot(path=out/f"{width}-{'wave' if route!='/' else 'book'}-{name}.png")
                if os.getenv("AXE_JS"):
                    issues = page.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',
                      values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations
                      .map(v=>[v.id,v.nodes.map(n=>n.target)])""")
                    assert not issues, (width,route,name,issues)

            scan("opening")
            page.keyboard.press("Tab")
            expect(page.locator(".skip-music")).to_be_focused()
            page.keyboard.press("Enter")
            expect(page.locator("#album-1")).to_be_focused()
            scan("being")
            trigger=page.locator("#album-1 .open-listening")
            trigger.press("Enter")
            scan("listening")
            for _ in range(6):
                page.keyboard.press("Tab")
                assert page.evaluate("""()=>{const el=document.activeElement;
                  return el===document.body || (el.closest('dialog') && getComputedStyle(el).outlineStyle!=='none')}""")
            page.keyboard.press("Escape")
            expect(trigger).to_be_focused()
            print(width,route,page.evaluate("results"),flush=True)
            page.close()
    browser.close()
