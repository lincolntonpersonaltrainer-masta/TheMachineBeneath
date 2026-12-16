// Render the unlocked page with text/content hidden, then find straight seams.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [,, proj, out, w, h] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROME_EXE });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const url = new URL(proj);
await p.emulateMedia({ reducedMotion: "reduce" });
const response = await p.goto(url.href);
if (!response.ok()) throw new Error(`HTTP ${response.status()}`);
await p.locator('#bookWorld').waitFor({ timeout: 5000 });

await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => {
  document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0);
  // hide content so only "ground" layers remain; keep their boxes (visibility) so layout is unchanged
  const st = document.createElement('style');
  st.textContent = `.listen-ambient, .open-listening, .masthead, .book-voices, .book-links, .book-motion, .orbit, .return-body, .hero-content, .albums > *:not(.spine), .spine, #soundDock, .sound-toggle, .who-panel, footer, .site-foot, .grain, #aura, #energy { visibility: hidden !important; }
    .album::before { visibility: visible !important; }
    * { animation: none !important; transition: none !important; }`;
  document.head.appendChild(st);
});
await p.waitForTimeout(500);
await p.screenshot({ path: out, fullPage: true });
await b.close();
