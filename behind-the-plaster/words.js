// Words come up through the plaster: a crack runs, gold fills it, the line surfaces, and later the wall closes over it.
// They only ever use empty wall, one exchange at a time, in a new order on every visit.
const GAP = 5, ANSWER = 2.8, RISE = 2.2, HOLD = 7.2, SINK = 3.4, SVG = 'http://www.w3.org/2000/svg';
const rnd = (a, b) => a + Math.random() * (b - a), shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plain = s => s.replace(/\s+/g, ' ').trim().toLowerCase();

// A crack that wanders under the words, with a few short branches
function crack(w, h) {
  const svg = document.createElementNS(SVG, 'svg'), W = w + 130, H = h + 90; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.width = W + 'px'; svg.style.height = H + 'px';
  const y0 = h + 45 + 13, line = []; const lean = rnd(0, 6); let y = y0 + rnd(-3, 5); for (let x = 4; x < W - 4; x += rnd(4, 17)) { y += rnd(-8, 8) + (y0 + Math.sin(x / W * 5 + lean) * 9 - y) * .2; y = Math.max(y, h + 45 + 5); line.push([x, y]); }
  const paths = [[line, 0, 1]]; for (let n = Math.round(W / 85) + 1; n--;) {
    const i = Math.floor(rnd(1, line.length - 2)), up = Math.random() < .3 && (line[i][0] < 50 || line[i][0] > W - 50) ? -1 : 1, b = [line[i]]; let [x, yy] = line[i]; for (let k = Math.floor(rnd(2, 7)); k--;) { x += rnd(-7, 15); yy += up * rnd(3, 11); b.push([x, yy]); } if (up > 0 || line[i][0] < 55 || line[i][0] > W - 60) paths.push([b, i / line.length, rnd(.3, .6)]); }
  for (const kind of ['dark', 'gold']) for (const [pts, at, weight] of paths) { const p = document.createElementNS(SVG, 'path'); p.setAttribute('d', 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')); p.setAttribute('pathLength', 1); p.setAttribute('class', kind); p.style.setProperty('--at', (at * 1.1).toFixed(2) + 's'); p.style.setProperty('--w', weight); svg.append(p); }
  for (let i = 0; i < 9; i++) { const q = line[Math.floor(rnd(0, line.length))], c = document.createElementNS(SVG, 'circle'); c.setAttribute('cx', q[0]); c.setAttribute('cy', q[1]); c.setAttribute('r', rnd(.7, 1.9).toFixed(1)); c.style.setProperty('--at', (q[0] / W * 1.1).toFixed(2) + 's'); c.style.setProperty('--fall', rnd(18, 55).toFixed(0) + 'px'); svg.append(c); } // dust
  return svg;
}
function make(who, text, host) {
  const el = document.createElement('p'); el.className = `said ${who}${text.includes('\n') ? '' : ' flow'}`; el.setAttribute('aria-hidden', 'true'); const box = document.createElement('span');
  text.split('\n').forEach((l, i) => { if (i) box.append(document.createElement('br')); l.trim().split(' ').forEach((w, n) => { if (n) box.append(' '); const s = document.createElement('i'); s.textContent = w; box.append(s); }); });
  el.append(box); host.append(el); return el;
}

/* sections: [{ el, right(): where empty wall ends, top(): where it starts }] · busy(section): true while something else is speaking · still(): motion paused */
export function words({ sections, exchanges, busy, still }) {
  let bag = [], shown = [], phase = 'wait', t = 0, next = null, before = performance.now();
  const draw = () => bag.pop() || (bag = shuffle([...exchanges])).pop();
  const where = () => sections.map(s => { const r = s.el.getBoundingClientRect(), a = Math.max(r.top, 0), b = Math.min(r.bottom, innerHeight); return { s, r, a, b, part: b - a }; }).sort((x, y) => y.part - x.part)[0];
  const solids = el => [...el.querySelectorAll('.panel.on > *, .symbols, .offers li > *, #soon:not(:empty), footer > *, [data-solid]')].concat([...document.querySelectorAll('.top > *')]).map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
  const hits = (a, b, m) => a.left < b.right + m && a.right > b.left - m && a.top < b.bottom + m && a.bottom > b.top - m;
  function place(el, spot, blocks, away) {
    const w = el.offsetWidth, h = el.offsetHeight + 22, left = Math.min(40, innerWidth * .05), right = spot.s.right(), top = Math.max(spot.a, spot.r.top + spot.s.top()) + 14; let best = null;
    for (let i = 0; i < 160; i++) {
      const x = rnd(left, right - w), y = rnd(top, spot.b - h - 14); if (right - w < left || spot.b - h - 14 < top) return null;
      const box = { left: x, top: y, right: x + w, bottom: y + h }; if (blocks.some(b => hits(box, b, 20)) || (away && hits(box, away, 26))) continue;
      const room = Math.min(90, ...blocks.map(b => Math.max(b.left - box.right, box.left - b.right, b.top - box.bottom, box.top - b.bottom))), apart = away ? Math.min(1, Math.hypot(x - away.left, y - away.top) / 420) * 70 + (y > away.top ? 25 : 0) : 0, score = room + apart + rnd(0, 45);
      if (!best || score > best.score) best = { score, box };
    }
    if (best) { el.style.left = best.box.left - spot.r.left + 'px'; el.style.top = best.box.top - spot.r.top + 'px'; } return best?.box;
  }
  function begin() {
    const spot = where(); if (!spot || spot.part < innerHeight * .4 || busy(spot.s)) return false; const seen = plain([...spot.s.el.querySelectorAll('.panel.on, [data-solid]')].map(e => e.textContent).join(' ')), blocks = solids(spot.s.el);
    for (let tries = exchanges.length; tries--;) {
      const lines = draw(); if (lines.some(l => seen.includes(plain(l[1].replace(/'/g, '\u2019'))) || seen.includes(plain(l[1])))) continue;
      const els = lines.map(l => make(l[0], l[1], spot.s.el)), one = place(els[0], spot, blocks), two = one && els[1] ? place(els[1], spot, blocks, one) : one;
      if (!one || !two) { els.forEach(e => e.remove()); continue; }
      els.forEach(e => { const span = e.firstChild; e.prepend(crack(span.offsetWidth, span.offsetHeight)); const w = e.offsetWidth; [...e.querySelectorAll('i')].forEach(i => i.style.setProperty('--at', (.75 + (i.offsetLeft / w) * .8 + i.offsetTop / 260).toFixed(2) + 's')); });
      shown = els; next = els[1] || null; els[0].classList.add('up'); return true;
    }
    return false;
  }
  const sink = quick => { shown.forEach(e => e.classList.add(quick ? 'gone' : 'down')); phase = 'sink'; t = quick ? SINK - .5 : 0; next = null; };
  const clear = () => { shown.forEach(e => e.remove()); shown = []; };
  function step() {
    const now = performance.now(), dt = Math.min(.5, (now - before) / 1000); before = now; if (document.hidden) return;
    if (shown.length && phase !== 'sink') { // something moved into the space, or another voice began: give way at once
      const s = sections.find(x => x.el.contains(shown[0])), blocks = solids(s.el).filter(b => b.bottom > 60 || b.top > 60).filter(b => ![...document.querySelectorAll('.top > *')].some(e => e.getBoundingClientRect().top === b.top)), end = s.right();
      if (busy(s) || shown.some(e => { const r = e.lastChild.getBoundingClientRect(); return r.right > end + 24 || blocks.some(b => hits(r, b, 2)); })) sink(true);
    }
    if (still() && phase !== 'sink') { if (!shown.length && begin()) phase = 'hold'; if (next) { next.classList.add('up'); next = null; } if (shown.length && !shown.some(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })) clear(); return; } // paused: one exchange rests on the wall
    t += dt;
    if (phase === 'wait' && t > GAP) { t = 0; if (begin()) phase = 'rise'; else t = GAP - 1.5; }
    else if (phase === 'rise' && t > (next ? ANSWER : RISE)) { t = 0; if (next) { next.classList.add('up'); next = null; } else phase = 'hold'; }
    else if (phase === 'hold' && t > HOLD) sink(false);
    else if (phase === 'sink' && t > SINK) { clear(); phase = 'wait'; t = 0; }
  }
  setInterval(step, 160); addEventListener('resize', () => { if (shown.length) sink(true); });
}
