// Render the unlocked page with text/content hidden, then find straight seams.
import { chromium } from 'playwright';
const [,, proj, out, w, h] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROME_EXE });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
await p.goto('file:///' + proj.replace(/^\/([a-z])\//i, '$1:/') + '/index.html');
await p.waitForTimeout(1500);
await p.evaluate(() => { document.getElementById('overture').click(); document.getElementById('listenLink').click(); });
await p.waitForTimeout(2500);
await p.evaluate(() => {
  document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0);
  // hide content so only "ground" layers remain; keep their boxes (visibility) so layout is unchanged
  const st = document.createElement('style');
  st.textContent = `.hero-content, .albums > *:not(.spine), .spine, #soundDock, .sound-toggle, .who-panel, footer, .site-foot, .grain, #aura, #energy { visibility: hidden !important; }
    .album::before { visibility: visible !important; }
    * { animation: none !important; transition: none !important; }`;
  document.head.appendChild(st);
});
await p.waitForTimeout(500);
await p.screenshot({ path: out, fullPage: true });
await b.close();
