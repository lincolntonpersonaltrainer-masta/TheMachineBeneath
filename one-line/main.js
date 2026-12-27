import { Line, SAMPLES, LIMIT, POINTS, layout, anchors, figure } from './shapes.js';
import { createWorld, NOTES } from './gl.js';
import { Sound } from './sound.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
const span = (v, a, b) => ease(clamp((v - a) / (b - a)));
// A device set to reduce motion starts with finished stills. The visitor can still ask for motion.
const still0 = matchMedia('(prefers-reduced-motion: reduce)');
const calm = { asked: false, get matches() { return still0.matches && !this.asked; } };
const store = { get(k) { try { return localStorage.getItem('one-line.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('one-line.' + k, v); } catch { /* private window */ } } };

const canvas = $('#world'), small = innerWidth < 700;
const quality = { scale: Math.min(devicePixelRatio || 1, small ? 1.6 : 1.5), world: small ? .45 : .6, strands: small ? 130 : 190, segments: small ? 200 : 300, dust: small ? 1800 : 5000 };
// ?quality=0.6 holds the canvas at that scale, for repeatable captures, and &t=12 holds the clock.
const fixed = +(/[?&]quality=([\d.]+)/.exec(location.search)?.[1] || 0); if (fixed) quality.scale = fixed;
const world = createWorld(canvas, '../symbol.webp', quality);
if (!world) document.documentElement.classList.add('flat');
const sound = new Sound();

/* ── the line ── */
const given = /[#&]w=([\w-]+)/.exec(location.hash);
const kept = store.get('line');
let line = (given && Line.decode(given[1])) || (kept && Line.decode(kept)) || Line.invent(1144);
let seam = kept && !given ? 1 : 0, seamTo = seam, inkAll = 1; // a line that comes back is already mended
const ink = new Float32Array(SAMPLES);

function setLine(next, inked) {
  line = next; world?.setLine(line, inked ? ink : null); sound.setLine(line); place();
  const d = 'M' + Array.from({ length: 201 }, (_, i) => `${i * 5},${(-line.H(i / 200) / LIMIT * 62).toFixed(1)}`).join('L');
  $$('.origin path, .spoken path, .seek path, .route path').forEach(p => p.setAttribute('d', d));
  drawPlateSoon();
}
let plateJob; const svgPath = pts => 'M' + pts.map(p => `${p[0].toFixed(3)},${(-p[1]).toFixed(3)}`).join('L');
function drawPlateSoon() { clearTimeout(plateJob); plateJob = setTimeout(() => $$('[data-form]').forEach(svg => {
  svg.innerHTML = figure(+svg.dataset.form, line).map(f => `<path d="${svgPath(f.p)}" stroke-width="${f.w}" opacity="${f.o}"/>${f.w >= 2 ? `<path class="run" pathLength="1" d="${svgPath(f.p)}"/>` : ''}`).join('');
}), 150); }

const pen = $('#pen'); let stroke = null, lastY = 0;

function penAt(e) { const r = canvas.getBoundingClientRect(); return [clamp(e.clientX / r.width) * (POINTS - 1), ((1 - e.clientY / r.height * 2) - G.base) / LIMIT]; }
pen.addEventListener('pointerdown', e => {
  if (e.button) return; e.preventDefault(); pen.setPointerCapture(e.pointerId);
  stroke = { h: new Array(POINTS).fill(null), at: penAt(e), reach: 0 }; ink.fill(0); inkAll = 1; seamTo = 0; seam = 0; document.body.classList.add('drawing'); move(e);
});
function move(e) {
  if (!stroke) return;
  for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
    const [x, y] = penAt(ev), [x0, y0] = stroke.at, a = Math.round(Math.min(x, x0)), b = Math.round(Math.max(x, x0));
    for (let i = a; i <= b; i++) stroke.h[i] = b === a ? y : y0 + (y - y0) * clamp((i - x0) / (x - x0 || 1));
    stroke.at = [x, y]; lastY = y;
  }
  stroke.fresh = true; sound.draw(clamp(lastY / 2.4, -1, 1)); wake();
}
// However fast the hand moves, the line is rebuilt once a frame.
function trace() {
  stroke.fresh = false;
  const done = stroke.h.map((v, i) => [v, i]).filter(([v]) => v !== null); stroke.reach = done.length / POINTS;
  // Untouched paper keeps a flat, faint line that settles from the pen.
  const lo = done[0], hi = done[done.length - 1];
  const full = stroke.h.map((v, i) => { if (v !== null) return v; if (i < lo[1]) return lo[0] * Math.exp((i - lo[1]) / 10); if (i > hi[1]) return hi[0] * Math.exp((hi[1] - i) / 10); return 0; });
  for (let i = 0; i < SAMPLES; i++) ink[i] = stroke.h[Math.round(i / (SAMPLES - 1) * (POINTS - 1))] === null ? 0 : 1;
  stroke.full = full; setLine(new Line(full, true), true);
}
pen.addEventListener('pointermove', move);
function lift() {
  if (!stroke) return; trace(); const s = stroke; stroke = null;
  if (s.reach < .12) { ink.fill(0); document.body.classList.remove('drawing'); $('#inviteText').textContent = 'Keep going, from one side to the other.'; world?.setLine(line, ink); wake(); return; }
  const from = s.full, to = new Line(from, true).settled(); ink.fill(1);
  finish(new Line(to), false); if (calm.matches) return; settle = { from, to, t: 0 }; document.body.classList.add('settling'); setLine(new Line(from, true), true); wake();
}
pen.addEventListener('pointerup', lift); pen.addEventListener('pointercancel', lift);

let sweep = null, flash = 0, settle = null;
function finish(next, animate) {
  seam = seamTo = 0; inkAll = 1;
  if (animate && !calm.matches) { ink.fill(0); setLine(next, true); sweep = 0; } else { ink.fill(1); setLine(next, true); sweep = 1; }
  store.set('line', next.encode()); flash = 1; sketch(false);
}
// Drawing is an invitation, never a gate. It borrows the page and gives it back.
let before = null;
function sketch(on) {
  $('#sketch').hidden = !on; document.body.classList.toggle('sketching', on); document.body.classList.remove('drawing');
  if (on) { before = line; glide(0, 0); ink.fill(0); seam = seamTo = 0; $('#inviteText').textContent = 'Draw across the page, from one side to the other.'; world?.setLine(line, ink); $('#invent').focus({ preventScroll: true }); }
  else { $('#redraw').textContent = 'Draw another line'; $('#redraw').focus({ preventScroll: true }); }
  wake();
}
$('#redraw').addEventListener('click', () => sketch(true));
$('#invent').addEventListener('click', () => finish(Line.invent(undefined, A < 1 ? .35 : 1), true));
$('#leave').addEventListener('click', () => { ink.fill(1); setLine(before, true); sketch(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sketch').hidden) $('#leave').click(); });

/* ── where we are ── */
const hero = $('#top'), journey = $('#journey'), scenes = $$('[data-scene]'); let G, tearBy = 1, dockAt = 0, vh = innerHeight, A = 1;
function measure() {
  vh = canvas.clientHeight; A = canvas.clientWidth / vh; G = layout(A, vh); if (G.tall) fit();
  tearBy = hero.offsetHeight - vh; dockAt = journey.offsetTop + journey.offsetHeight; // where the paper comes back
  place();
}
// Upright screens come in every height. The words are laid out first and each form fills the space they leave.
function fit() {
  const Y = px => 1 - 2 * px / vh, u = 2 / vh, box = s => { const r = $(s).getBoundingClientRect(); return { top: r.top, end: r.bottom, h: r.height }; };
  const words = (sec, y, r) => { $(sec).style.setProperty('--form-y', `${((1 - y) * 50).toFixed(2)}%`); $(sec).style.setProperty('--form-r', `${(r / u).toFixed(1)}px`); };
  const menu = $('.tools').getBoundingClientRect().bottom;
  { const a = Y(box('.m1 header').end) - .10, b = Y(box('.m1 .tracks').top) + .16, R = Math.min(A * .78, .46, (a - b) / 2); const y = a - R; G.ring = [0, y, R]; G.hz2 = y - R - .07; words('.m1', y, R); }
  G.rows3 = [Y(box('.m2 .quote').end) - .13, Y(box('.m2 header').top) + .11];
  G.rows4 = [Y(box('.m3 header').end) - .16, calm.matches ? Y(box('.asked').top) + .10 : -.66];
  { const a = Y(box('.m4 header').end) - .10, b = Y(box('.m4 .tracks').top) + .05; G.hz5 = Math.min(a, b + .34); G.shore = (G.hz5 - b) * .60; }
  G.hz6 = Math.min(.36, Y(box('.m5 header').end) - .26); G.rows6 = [G.hz6 - .20, Y(box('.m5 .quote').top) + .10];
  { const a = Y(menu) - .03, b = Y(box('.m6 header').top) + .05, R = Math.min(A * .86, (a - b) / 2); G.well = [0, b + R + Math.max(0, (a - b) / 2 - R) * .6, R]; words('.m6', G.well[1] + R * .60, R); }
  { const a = Y(box('.m7 header').end) - .06, b = Y(box('.m7 .tracks').top) + .14, R = Math.min(A * .62, .36, (a - b) / 2.1); const y = a - R - Math.max(0, (a - b) - 2.1 * R) * .35; G.fan = [0, y - R, y, R * .97]; words('.m7', y + R * .12, R); }
  { const a = Y(menu) - .02, b = Y(box('.portrait h2').top) + .07, k = Math.min(A * .98, (a - b) / 1.9); G.face = [-.02, a - .86 * k - Math.max(0, (a - b) - 1.9 * k) / 2, k]; }
}
function place() {
  if (!G) return;
  $$('.movement').forEach(sec => {
    const k = +sec.dataset.scene, pts = anchors(k, line, G);
    sec.querySelectorAll('.tracks li').forEach((li, i) => { const p = pts[i]; if (!p) return;
      li.style.setProperty('--x', ((p[0] / A + 1) * 50).toFixed(2) + '%'); li.style.setProperty('--y', ((1 - p[1]) * 50).toFixed(2) + '%'); li.dataset.side = p[2]; });
  });
}

/* ── the journey ──
   One screen that plays like a short film. Scroll in, watch, tap a symbol, swipe or use the arrow keys. */
const DWELL = { 1: 3.2, 2: 7.5, 3: 7.5, 4: 6, 5: 7.5, 6: 7.5, 7: 7.5, 8: 7.5, 9: 1e9 }, LAST = 9;
const TOLD = { in: 1.7, first: 2, second: 2.7, hold: 6.5, out: 1.6 }, TOLD_ALL = TOLD.second + TOLD.hold + TOLD.out; // the two voices between movements, in seconds: hold is how long both stay
const loaded = () => current >= 0 && !$('#player').hidden;
const film = { at: 1, move: null, hold: 0, auto: false, fall: 0, fell: false, seen: false };
function travel(to, own = true) { // own: the visitor asked for it, so the film waits for them there
  to = clamp(to, 1, LAST); if (own) film.auto = false;
  const from = film.move ? film.move.to : Math.round(film.at); if (to === from && !film.move) { sayMotion(); return; }
  const m = film.move, words = m?.told ? { wave: span(m.t * m.dur, TOLD.first, TOLD.second) } : null, near = Math.abs(to - from) === 1 || !!words, told = !own && (from === 2 || from === 3);
  film.move = { from: film.move ? film.at : from, to, t: 0, cut: !near || calm.matches, told, words, dur: calm.matches ? .01 : !near ? .9 : told ? TOLD_ALL : own ? 1.5 : 2.3 };
  film.hold = 0; film.seen ||= to === LAST; sayMotion(); wake();
}
function step(d) { // from between two movements, one step is the movement on either side
  const m = film.move; travel(m?.told ? (d > 0 ? m.to : Math.round(m.from)) : (m?.to ?? Math.round(film.at)) + d);
}
function play() { calm.asked = true; paused = false; film.auto = true; if (film.at >= LAST - .01) { film.move = null; film.fall = 0; film.fell = false; travel(1, false); } sayMotion(); wake(); }
function advance(dt, moving) {
  const m = film.move;
  if (m) {
    if (m.told && !moving) return 0; // Pause holds the words too
    m.t = Math.min(1, m.t + dt / m.dur);
    film.at = m.cut ? (m.t < .5 ? Math.round(m.from) : m.to) : m.from + (m.to - m.from) * (m.told ? (ease(clamp(m.t * m.dur / TOLD.in)) + ease(clamp((m.t * m.dur - m.dur + TOLD.out) / TOLD.out))) * .5 : ease(m.t));
    if (m.t === 1) { film.at = m.to; film.move = null; film.fall = 0; if (m.to !== 4) film.fell = false; }
    return m.cut ? Math.sin(Math.PI * m.t) : 0;
  }
  if (!moving) return 0;
  film.hold += dt; const here = Math.round(film.at);
  if (loaded()) { if (film.fall > 0) film.fall = Math.max(0, film.fall - dt * 1.6); film.fell = false; } // the song tells the fall its own way
  else if (here === 4 && film.hold > DWELL[4] && !film.fell && !playing) { film.fall += dt / 9; if (film.fall >= 1) { film.fell = true; if (film.auto) { film.fall = 1; travel(5, false); } } }
  else if (here === 4 && film.fell && film.fall > 0) film.fall = Math.max(0, film.fall - dt / 2);
  else if (film.auto && film.hold > DWELL[here] && here < LAST) travel(here + 1, false);
  return 0;
}

/* ── each frame ── */
let time = 0, last = 0, paused = false, still = 0, level = 0, stillAt = performance.now(), aud = 0, raf = 0, awake = 0, slow = 0, resting = false, armed = true;
const hand = { x: 9, y: 9, tx: 9, ty: 9, on: 0, z: 0 };
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerType !== 'mouse') hand.on = 0; });
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; hand.x = hand.tx = (e.clientX / innerWidth * 2 - 1) * A; hand.y = hand.ty = 1 - e.clientY / vh * 2; hand.on = 1; wake(); }, { passive: true });
addEventListener('pointermove', e => { hand.tx = (e.clientX / innerWidth * 2 - 1) * A; hand.ty = 1 - e.clientY / vh * 2; hand.on = e.pointerType === 'mouse' || e.buttons ? 1 : 0; if (hand.x > 5) { hand.x = hand.tx; hand.y = hand.ty; } wake(); }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { hand.on = 0; });
// A hand brings the words back. The first tap only does that, so nobody presses something they could not see.
let hidden = false; const near = { x: 0, y: 0 };
addEventListener('pointermove', e => { if (performance.now() < curtain || Math.hypot(e.clientX - near.x, e.clientY - near.y) < 14) return; near.x = e.clientX; near.y = e.clientY; seenHand = performance.now(); }, { passive: true });
addEventListener('pointerdown', () => { hidden = document.body.classList.contains('cinema') && performance.now() > curtain - 1600; curtain = 0; seenHand = performance.now(); }, { passive: true, capture: true });
addEventListener('keydown', () => { curtain = 0; seenHand = performance.now(); }, true);
addEventListener('click', e => { if (hidden && e.detail && !e.target.closest('.player')) { e.preventDefault(); e.stopPropagation(); } hidden = false; }, true);
addEventListener('scroll', () => { stillAt = performance.now(); wake(); }, { passive: true });
const COL = [[1, .74, .38], [1, .73, .37], [1, .77, .44], [1, .76, .36], [.94, .87, .80], [1, .52, .20], [1, .64, .24], [1, .66, .32], [1, .73, .34], [1, .73, .40], [1, .74, .38]];
const NAMES = $$('.movement h2').map(h => h.textContent);
let aimed = 0; // the symbol under the pointer or the focus lends its name to the bar
const label = () => { const n = aimed || wasNav, own = n === wasNav; $('#where').textContent = n === 1 ? (own ? 'Seven movements. Watch, or tap one.' : 'The Wave') : n === LAST ? 'Who is the Wave?' : `${NAMES[n - 2]}, ${n - 1} of 7`; };
$$('.route a').forEach(a => { const aim = n => { aimed = n; label(); }; a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && aim(+a.dataset.n)); a.addEventListener('pointerleave', () => aim(0)); a.addEventListener('focus', () => a.matches(':focus-visible') && aim(+a.dataset.n)); a.addEventListener('blur', () => aim(0)); });
let wasPaper = null, wasIn = null, wasNav = -1;
const show = (el, o) => { el.style.opacity = o < .01 ? 0 : o.toFixed(3); const off = o < .5; if (el.inert !== off) { el.inert = off; el.classList.toggle('gone', off); } };
const stages = scenes.map(el => [el.querySelector('.stage'), +el.dataset.scene]), exchanges = $$('.exchange').map(el => [el.querySelector('.voices'), +el.dataset.after]);
const said = ['.w1', '.w2', '.w3', '.w4', '.w5'].map($), SAID = [[0, .24], [.10, .27], [.275, .60], [.62, .76], [.78, .99]];
/* ── a song performs ──
   The score holds every note of every song. Everything drawn is worked out from the song's own clock. */
const heard = { n: 0, from: 0, fin: -1, pieces: 0, piece: new Float32Array(NOTES * 4), note: new Float32Array(NOTES * 4), pluck: new Float32Array(16), arc: 0, light: 1, rel: 0, hit: [99, 0, 0, 0] };
let scores = null, act = 0, cine = 0, seenHand = 0, curtain = 0, aim = 0; const lens = [0, 0, 1, 0], pan = [0, 0]; let warm = 0;
const sceneOf = i => +$(`.movement .track[data-id="${songs[i].id}"]`).closest('[data-scene]').dataset.scene;
function perform(still) {
  const t = audio.currentTime, sc = scores?.[songs[current]?.id]; heard.note.fill(0); heard.pluck.fill(0); heard.n = 0; heard.hit = [99, 0, 0, 0]; for (let i = 0; i < 4; i++) heard.pluck[i * 4] = 99;
  if (!sc) { heard.arc = heard.rel = heard.pieces = 0; heard.fin = -1; heard.light = 1; return; }
  let last = 0; while (last < sc.notes.length && sc.notes[last][0] <= t + .02) last++;
  // However fast the music, the whole picture never flashes more than two and a half times a second.
  sc.flash ||= sc.notes.reduce((f, n) => { if (!f.length || n[0] - f[f.length - 1][0] >= .4) f.push(n); return f; }, []);
  const from = Math.max(0, last - NOTES); let glow = 0, big = null, turn = 0; for (const f of sc.flash) { if (f[0] > t + .02) break; big = f; turn++; if (!still && t - f[0] < 6) glow += f[3] * Math.exp(-Math.max(0, t - f[0]) * 1.5); }
  for (let i = from; i < last; i++) { const [at, p, x, v] = sc.notes[i], age = still ? Math.max(6, t - at) : Math.max(0, t - at); heard.note.set([age, p, x, v], (i - from) * 4); }
  for (let i = 0; i < 4 && last - 1 - i >= 0; i++) { const [at, p, x, v] = sc.notes[last - 1 - i]; heard.pluck.set([still ? 99 : t - at, p, x, v], i * 4); }
  if (big) { const [at, , x, v] = big; heard.hit = [still ? 6 : t - at, x, v, turn]; aim = x; }
  heard.n = last - from; heard.arc = clamp(t / sc.length); const total = sc.notes.length, end = total ? sc.notes[total - 1][0] : sc.length; heard.from = from; heard.fin = last === total && !still ? t - end : -1; heard.rel = still ? 0 : span(t, end + 2.2, Math.max(end + 2.8, sc.length - .15));
  // The Fall breaks into as many pieces as there are notes. High notes break the top of the ring, low notes the bottom; a long recording breaks a piece every few notes.
  const P = heard.pieces = Math.min(NOTES, total), idx = [...Array(P).keys()].map(i => Math.floor((i + 1) * total / P) - 1);
  [...idx.keys()].sort((a, b) => sc.notes[idx[b]][1] - sc.notes[idx[a]][1]).forEach((i, rank) => { const [at, p, , v] = sc.notes[idx[i]], side = rank % 2 ? 1 : -1; heard.piece.set([at > t + .02 ? -1 : still ? 9 : Math.max(0, t - at), Math.PI / 2 + side * Math.PI * 2 / P * Math.ceil(rank / 2), v, p], i * 4); }); // slots run round the ring
  heard.light = (.34 + .56 * Math.pow(heard.arc, .7) + .55 * Math.min(1.3, glow)) * (1 - .55 * heard.rel);
  if (Math.round(film.at) === 4) heard.light = 1;
}
// Where the camera goes while the words are away: [x, y, zoom at the start, zoom at the end, roll]
const shots = k => ({ 1: [aim * A * .3, G.hz1, 1.28, 1.05, 0], 2: [G.ring[0], G.ring[1] - .1, 1.12, G.tall ? .84 : .74, 0], 3: [0, -.2, 1.12, .98, 0], 4: [G.shaft[0], G.shaft[1], 1, 1.3, .3, -G.shaft[0], .06], 5: [aim * A * .3, G.hz5 - G.shore * .6, 1.5, 1.02, 0], 6: [G.riverX * .3, G.hz6 - .1, 1, 1.22, 0], 7: [G.well[0], G.well[1] - G.well[2] * .8, 1.7, G.tall ? .95 : .84, 0, 0, G.tall ? -.24 : 0], 8: [G.fan[0], G.fan[1], 1.35, 1.02, 0], 9: [G.face[0] + G.face[2] * .3, G.face[1], 1, 1.1, 0] })[k] || [0, 0, 1, 1, 0];
function film_(s, dt) {
  const [x, y, a, b, r, px = 0, py = 0] = shots(Math.round(s)), q = ease(heard.arc), z = 1 + (a + (b - a) * q - 1) * cine, k = 1 - Math.exp(-dt * 1.6);
  lens[0] += (x - lens[0]) * k; lens[1] += (y - lens[1]) * k; lens[2] += (z - lens[2]) * Math.min(1, k * 1.6); lens[3] += (r * q * cine - lens[3]) * k; pan[0] += (px * cine - pan[0]) * k; pan[1] += (py * cine - pan[1]) * k;
}
const mouse = matchMedia('(hover: hover)'), lingering = () => { const b = $(':is(.stage, .bar, .chrome) :is(a, button):hover'); return b && b.dataset.id !== songs[current]?.id; }; // resting on a button keeps the words there
const letters = $$('.w3 b'), wave = new Float32Array(SAMPLES);
function frame(now) {
  raf = 0; if (resting && now - last < 30) { raf = requestAnimationFrame(frame); return; } // quiet paper needs half the frames
  const dt = Math.min(.25, (now - last) / 1000 || 0), real = now - last; last = now;
  const moving = !paused && !calm.matches; if (moving) time += dt; if (fixed) { const t = /[?&]t=([\d.]+)/.exec(location.search); if (t) time = +t[1]; }
  const y = scrollY, p0 = clamp(y / tearBy), exit = (y + vh - dockAt) / vh; // paper tears on the way in and rises again on the way out
  const inside = p0 > .985 && exit < .45;
  if (p0 < .4 && (film.at !== 1 || film.move || film.hold)) { Object.assign(film, { at: 1, move: null, hold: 0, auto: false, fall: 0, fell: false }); armed = true; sayMotion(); }
  if (inside && armed) { armed = false; if (!calm.matches && !paused) film.auto = true; sayMotion(); }
  const dip = inside || film.move?.cut ? advance(dt, moving) : 0, at = film.at;
  const s = p0 < 1 && at === 1 ? span(p0, .62, 1) : at, start = p0 < 1, finale = exit > -.25;
  let gap = start ? Math.pow(clamp((p0 - .02) / .9), 2) * 2.3 : finale ? .35 : 9; if (gap < .0006) gap = 0;
  const off = finale ? 1 - 2 * (dockAt - y) / vh + gap - G.base : 0, covered = finale && off - gap > 1.7;
  const paper = start || finale, closed = gap === 0 || covered;
  const up = $('.upper'), low = $('.lower'), book = $('.object');
  up.style.transform = `translateY(${(-gap * 50).toFixed(2)}vh)`; low.style.transform = `translateY(${(gap * 50).toFixed(2)}vh)`;
  // The book goes down into the opening first.
  const sink = span(gap, .03, .62); book.style.transform = `translate(0, -50%) scale(${(1 - sink * .55).toFixed(3)}) rotate(${(sink * -5).toFixed(2)}deg)`; book.style.filter = sink > .01 ? `brightness(${(1 - sink * .8).toFixed(2)})` : ''; book.style.opacity = 1 - span(gap, .34, .66);
  $('.opening .stage').style.visibility = gap < 1.6 && !finale ? 'visible' : 'hidden'; up.style.opacity = low.style.opacity = 1 - span(gap, .22, .6); 
  // One set of words at a time. They leave before the strands move and arrive once the form has settled.
  const on = span(p0, .93, 1) * (1 - span(exit, .0, .22)), fall = film.fall, m4 = span(fall, 0, .05);
  stages.forEach(([el, k]) => show(el, on * (1 - dip) * (1 - span(k - at, .06, .16)) * (1 - span(at - k, .05, .15)) * (k === 4 ? 1 - m4 : 1)));
  show($('#bar'), on); if (on > .5 !== wasIn) { wasIn = on > .5; document.body.classList.toggle('in-film', wasIn); }
  let hush = dip; exchanges.forEach(([el, k]) => { const o = film.move?.told || film.move?.words ? on * span(at, k + .20, k + .30) * (1 - span(at, k + .72, k + .82)) : 0; show(el, o); hush = Math.max(hush, o * .62); el.querySelector('.wave').style.opacity = film.move?.told ? span(film.move.t * film.move.dur, TOLD.first, TOLD.second) : film.move?.words?.wave ?? 0; });
  if (exit > .5) seamTo = 1; seam += (seamTo - seam) * (moving ? .06 : 1); if (Math.abs(seamTo - seam) < .003) seam = seamTo;
  if (sweep !== null && sweep < 1) { sweep = Math.min(1, sweep + dt / 1.3); const n = Math.round(ease(sweep) * SAMPLES); for (let i = 0; i < n; i++) ink[i] = 1; if (sweep === 1) ink.fill(1); world?.setLine(line, ink); }
  if (stroke?.fresh) trace();
  // The line eases from where the hand left it into its place between the voices.
  if (settle) { settle.t = Math.min(1, settle.t + dt / 1.1); const k = 1 - (1 - settle.t) ** 3; setLine(new Line(settle.from.map((v, i) => v + (settle.to[i] - v) * k), settle.t < 1), true); if (settle.t === 1) { settle = null; document.body.classList.remove('settling'); } }
  flash *= Math.exp(-dt * 2.2);
  // The Fall: the words fall apart, then nothing for a while.
  said.forEach((w, i) => { const [a, b] = SAID[i]; w.style.opacity = on * span(fall, a, a + .04) * (1 - span(fall, b - .04, b)); });
  if (fall > .2 && fall < .7) letters.forEach((b, i) => { const d = Math.max(0, clamp((fall - .40) / .2) - ((i * 7) % 12) / 12 * .35); b.style.transform = `translateY(${(d * d * 190).toFixed(1)}vh) rotate(${(d * ((i * 37) % 60 - 30)).toFixed(1)}deg)`; });
  const deep = span(fall, .40, .62), lift = clamp(s - 4);
  still += (((now - stillAt > 700) ? 1 : 0) - still) * (moving ? dt * .45 : 1);
  let loud = 0; level *= .93; const buf = playing && sound.wave(); if (buf) { for (let i = 0; i < SAMPLES; i++) { wave[i] = buf[i * 2] * Math.min(1, i / 30, (SAMPLES - i) / 30); loud += Math.abs(wave[i]); } world?.setAudio(wave); level = Math.max(level, clamp(loud / SAMPLES * 5.5)); }
  aud += ((playing ? 1 : 0) - aud) * .1;
  const sung = loaded() && !!scores; act += ((sung ? 1 : 0) - act) * (1 - Math.exp(-dt * (sung ? 7 : 3.5))); if (act < .004) act = 0; if (sung) perform(!moving);
  // The words step back while a song plays and return with the first movement of a hand.
  const opening = now < curtain, away = moving && !document.querySelector('dialog[open]') && (opening || (playing && wasIn && !film.move && now - seenHand > 2600 && !(mouse.matches && lingering()))); document.body.classList.toggle('curtain', opening);
  if (away !== document.body.classList.contains('cinema')) document.body.classList.toggle('cinema', away); cine += ((away ? 1 : 0) - cine) * (1 - Math.exp(-dt * 1.3)); if (cine < .001 && !away) cine = 0;
  film_(s, dt);
  hand.x += (hand.tx - hand.x) * .12; hand.y += (hand.ty - hand.y) * .12; hand.z += ((moving ? hand.on : 0) - hand.z) * .08;
  sound.setScene(s, deep * (1 - lift));
  const isPaper = !finale ? gap < .9 : off - gap > .62; if (isPaper !== wasPaper) { wasPaper = isPaper; document.body.classList.toggle('on-paper', isPaper); }
  const nav = Math.round(at); if (nav !== wasNav) { wasNav = nav; label(); $$('.route a').forEach(a => +a.dataset.n === nav ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')); }
  const frac = clamp((at - 1 + (film.auto && !film.move && nav < LAST ? .5 * Math.min(1, film.hold / DWELL[nav]) : 0)) / (LAST - 1) * .92 + .04); $('.route .done').style.clipPath = `inset(-50% ${(100 - frac * 100).toFixed(2)}% -50% 0)`;
  if (world) {
    const a = Math.floor(s), f = s - a, c = COL[a].map((v, i) => v + (COL[Math.min(10, a + 1)][i] - v) * f);
    world.render({ uA: A, uT: time + (calm.matches ? 40 : 0), uS: s, uGap: Math.min(gap, 4), uBase: G.base, uOff: off, uBreak: Math.max(deep * (1 - lift), 0) * 1.05, uStill: calm.matches ? .8 : still, uAud: aud * (calm.matches ? .2 : 1), uLevel: calm.matches ? 0 : level * aud, uSong: act, uArc: heard.arc, uLight: 1 + (heard.light - 1) * act, uRel: heard.rel, uHit: heard.hit, uCam: lens, away: cine, uPan: pan, uFin: heard.fin, uFirst: heard.from, uCount: heard.n, uPieces: heard.pieces, 'uPiece[0]': heard.piece, notes: act > .01 ? Math.max(heard.n, heard.pieces) : 0, 'uNote[0]': heard.note, 'uPluck[0]': heard.pluck, uHush: hush, uShore: G.shore, uSway: G.sway, uSpread: G.spread, uDeep: fall, uTop: finale ? 0 : 1, covered, warm: closed && warm === 1 && ++warm,
      uPaper: paper ? 1 : 0, uInk: inkAll, uSeam: seam, uFlash: flash, uCol: c, uPointer: [hand.x, hand.y, hand.z * (1 - cine)],
      uRing: G.ring, uWell: G.well, uFace: G.face, uFan: G.fan, uFanR: G.fanR, uShaft: G.shaft, uBolt: G.bolt, uRiver: G.river, uRiverX: G.riverX, uHz1: G.hz1, uHz2: G.hz2, uHz5: G.hz5, uHz6: G.hz6 });
  }
  if (moving && world && !fixed && !resting) { slow = real > 42 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24) { slow = -40; world.lower(); } }
  const busy = !closed || !paper || stroke || (sweep !== null && sweep < 1) || seam !== seamTo || flash > .02 || playing || settle;
  resting = moving && !busy && awake <= 0; if (moving || playing || awake-- > 0) { if (awake > 0) awake--; wake(false); }
}

function wake(more = true) { if (more) awake = 6; if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
document.addEventListener('visibilitychange', () => wake());

/* ── travel ── */
let gliding = 0;
function glide(top, seconds) {
  cancelAnimationFrame(gliding); if (!seconds || calm.matches) { scrollTo({ top, behavior: 'instant' }); wake(); return; }
  const from = scrollY, t0 = performance.now(), step = n => { const t = clamp((n - t0) / 1000 / seconds); scrollTo({ top: from + (top - from) * ease(t), behavior: 'instant' }); if (t < 1) gliding = requestAnimationFrame(step); }; gliding = requestAnimationFrame(step);
}
for (const t of ['wheel', 'touchstart', 'keydown']) addEventListener(t, () => cancelAnimationFrame(gliding), { passive: true });
const inFilm = () => scrollY >= tearBy - 2 && scrollY + vh * .6 < dockAt;
function visit(el, quick) {
  const beat = +el.dataset.scene;
  if (beat) { armed = false; if (!inFilm()) glide(journey.offsetTop, 0); travel(beat); setTimeout(() => el.querySelector('h2')?.focus({ preventScroll: true }), 950); return; }
  const far = Math.abs(el.offsetTop - scrollY) / vh, over = scrollY < dockAt - vh !== el.offsetTop < dockAt - vh; // a buyer is not sent through the dark on the way
  glide(el.id === 'top' ? 0 : el.offsetTop, quick || over ? 0 : Math.min(1.5, .5 + far * .28)); el.querySelector('h2[tabindex]')?.focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = document.getElementById(a.hash.slice(1)); if (!el) return;
  e.preventDefault(); $('#index').open && $('#index').close(); visit(el); try { history.replaceState(null, '', a.hash === '#top' ? location.pathname + location.search : a.hash); } catch { /* sandboxed */ }
});
$('#go').addEventListener('click', async () => { armed = false; Object.assign(film, { at: 1, move: null, hold: 0, fall: 0, fell: false }); audio.pause(); if (!sound.on) await toggleSound(); glide(journey.offsetTop, 2.6); play(); $('#the-wave h2').focus({ preventScroll: true }); });
$('#again').addEventListener('click', play);
addEventListener('keydown', e => { if (!inFilm() || e.target.closest('input, dialog, [role=tablist]') || document.querySelector('dialog[open]')) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
let finger = null; journey.addEventListener('touchstart', e => { finger = e.target.closest('.player, .route') ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
journey.addEventListener('touchend', e => { if (!finger) return; const dx = e.changedTouches[0].clientX - finger[0], dy = e.changedTouches[0].clientY - finger[1]; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) step(-Math.sign(dx)); }, { passive: true });

/* ── the book's two voices ── */
const tabs = $$('[role=tab]'), pick = (i, focus) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; $('#p' + j).hidden = i !== j; }); if (focus) tabs[i].focus(); };
tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } }); });

/* ── the shop ── */
const WHAT = { book: 'The book', audiobook: 'The audiobook', music: 'The music' };
$$('.soon').forEach(b => b.addEventListener('click', () => { $('#soonTitle').textContent = WHAT[b.dataset.what] + ' isn’t on sale here yet.'; $('#soon').showModal(); }));
$('#taste').addEventListener('click', () => start(0)); $('#soonSong').addEventListener('click', () => { $('#soon').close(); if (current !== 0 || !playing) start(0); }); $('#soonPlay').addEventListener('click', () => { $('#soon').close(); $('#go').click(); });

/* ── controls ── */
async function toggleSound() { await sound.toggle(); const b = $('#sound'); b.setAttribute('aria-pressed', sound.on); b.textContent = sound.on ? 'Sound on' : 'Sound off'; }
$('#sound').addEventListener('click', toggleSound);
// Pause stops everything that moves. Play starts the film from where it stands.
function sayMotion() { const on = !paused && !calm.matches; $('#motion').textContent = on && (film.auto || film.at >= LAST) ? 'Pause' : 'Play'; $('#motion2').textContent = on ? 'Pause motion' : 'Play motion'; const root = document.documentElement, was = root.classList.contains('lively'); root.classList.toggle('lively', on); if (was !== on && G) measure(); }
sayMotion(); still0.addEventListener('change', () => { sayMotion(); wake(); });
$('#motion').addEventListener('click', () => { if ($('#motion').textContent === 'Pause') { paused = true; film.auto = false; sayMotion(); wake(); } else play(); });
$('#motion2').addEventListener('click', () => { if (calm.matches) { calm.asked = true; paused = false; } else paused = !paused; if (paused) film.auto = false; sayMotion(); wake(); });
$$('dialog').forEach(d => { d.querySelector('.close').addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
// An open dialog covers the page, so the player comes along.
$('#openIndex').addEventListener('click', () => { $('#index').append($('#player')); $('#index').showModal(); }); $('#index').addEventListener('close', () => document.body.append($('#player')));
$$('.sleeve').forEach(b => b.addEventListener('click', () => { const d = $('#sleeve'); d.querySelector('img').src = b.dataset.cover; d.style.setProperty('--cover', `url("${new URL(b.dataset.cover, location.href)}")`); d.querySelector('img').alt = b.dataset.title + ' sleeve'; d.querySelector('p').textContent = b.dataset.title; d.showModal(); }));

/* ── songs ── */
const audio = new Audio(); audio.preload = 'none'; let playing = false, current = -1;
const songs = [...new Map($$('.movement .track').map(b => [b.dataset.id, b.dataset])).values()];
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const card = $('#card');
function announce(s) { // the title, alone in the dark, one letter after another
  if (calm.matches || paused) return; curtain = performance.now() + 2700; seenHand = -1e9; document.body.classList.add('cinema', 'curtain');
  card.innerHTML = ''; [...s.title].forEach((c, i) => { const b = document.createElement('b'); b.textContent = c === ' ' ? '\u00a0' : c; b.style.animationDelay = `${.25 + i * .05}s`; card.append(b); });
  card.classList.remove('on'); void card.offsetWidth; card.classList.add('on');
}
async function start(i, stay) {
  if (i === current && audio.src && !audio.ended && !audio.error) { audio.paused ? audio.play().catch(fail) : audio.pause(); return; }
  const was = current; film.auto = false; sayMotion(); current = i; const s = songs[i], home = sceneOf(i);
  if (!stay || (was >= 0 && inFilm() && Math.round(film.at) === sceneOf(was))) { if ($('#index').open) $('#index').close(); armed = false; if (!inFilm()) glide(journey.offsetTop, 0); travel(home); announce(s); }
  $('#player').hidden = false; document.body.classList.add('song'); $('#nowTitle').textContent = s.title; $('#nowMovement').textContent = 'Study · ' + s.movement;
  sound.attach(audio); sound.ctx.resume(); audio.pause();
  scores ||= await fetch('scores.json').then(r => r.json()).catch(() => null); if (current !== i) return;
  try { // Whole file first, so seeking works on servers without range requests.
    const r = await fetch(`../Wave/assets/studies/${s.id}.mp3`); if (!r.ok) throw new Error(r.status); const blob = await r.blob(); if (current !== i) return;
    if (audio.src) URL.revokeObjectURL(audio.src); audio.src = URL.createObjectURL(blob); await audio.play();
  } catch (e) { if (current === i) fail(e); }
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title + ' (study)', album: s.movement });
}
function fail(e) { if (e?.name === 'AbortError') return; $('#nowMovement').textContent = 'This song would not load. Try it again.'; state(false); }
function state(v) { playing = v; document.body.classList.toggle('playing', v); sound.duck(v); $('#play').textContent = v ? 'Pause' : 'Play'; $('#play').setAttribute('aria-label', v ? 'Pause' : 'Play'); $$('.track').forEach(b => { const on = songs[current]?.id === b.dataset.id; b.classList.toggle('now', on); b.setAttribute('aria-pressed', on && v); }); wake(); }
audio.addEventListener('play', () => state(true)); audio.addEventListener('pause', () => state(false));
audio.addEventListener('ended', () => { if (current + 1 < songs.length) start(current + 1, true); });
audio.addEventListener('timeupdate', () => { const p = audio.duration ? audio.currentTime / audio.duration : 0; if (!seeking) $('#seek').value = p * 1000; $('.seek .done').style.clipPath = `inset(-50% ${(100 - p * 100).toFixed(2)}% -50% 0)`; $('#time').textContent = clock(audio.currentTime); $('#seek').setAttribute('aria-valuetext', `${clock(audio.currentTime)} of ${clock(audio.duration || 0)}`); });
let opener = null, seeking = false; $('#seek').addEventListener('input', e => { seeking = true; if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; }); $('#seek').addEventListener('change', () => { seeking = false; });
document.addEventListener('click', e => { const b = e.target.closest('.track'); if (b) opener = b; if (b) start(songs.findIndex(s => s.id === b.dataset.id)); });
$('#play').addEventListener('click', () => audio.paused ? audio.play().catch(fail) : audio.pause()); $('#next').addEventListener('click', () => start((current + 1) % songs.length, true));
$('#closePlayer').addEventListener('click', () => { audio.pause(); $('#player').hidden = true; document.body.classList.remove('song'); opener?.isConnected && opener.focus({ preventScroll: true }); });

/* ── the print ── */
$('#keep').addEventListener('click', async () => {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2400; c.height = 3200; await document.fonts.ready;
  const plaster = new Image(); plaster.src = '../symbol.webp'; await plaster.decode().catch(() => 0);
  x.fillStyle = '#efe7d4'; x.fillRect(0, 0, 2400, 3200); if (plaster.naturalWidth) { x.globalAlpha = .75; x.drawImage(plaster, 0, -260, 2400, 3714); x.globalAlpha = 1; }
  x.strokeStyle = x.fillStyle = '#2b1e13'; x.lineJoin = x.lineCap = 'round'; x.textAlign = 'center';
  const path = (pts, f) => { x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...f(p))); x.stroke(); };
  x.strokeStyle = '#a97a2c'; x.lineWidth = 9; path(Array.from({ length: 401 }, (_, i) => [i / 400, line.H(i / 400) / LIMIT]), p => [p[0] * 2400, 480 - p[1] * 170]); x.strokeStyle = '#2b1e13';
  const names = ['The Wave', ...$$('.movement h2').map(h => h.textContent)];
  names.forEach((name, i) => { const row = Math.floor(i / 3), n = Math.min(3, names.length - row * 3), cx = 1200 + (i % 3 - (n - 1) / 2) * 720, cy = 1040 + row * 730, R = 270;
    for (const f of figure(i + 1, line)) { x.lineWidth = f.w * 2.4; x.globalAlpha = f.o; path(f.p, p => [cx + p[0] * R, cy - p[1] * R]); } x.globalAlpha = 1; x.font = '46px "Cormorant Garamond", serif'; x.fillText(name, cx, cy + 368); });
  x.font = 'italic 62px "Cormorant Garamond", serif'; x.fillText('You were the water the whole way down.', 1200, 3046);
  x.font = '34px "Cormorant Garamond", serif'; x.fillText('The Machine Beneath · J.K. Moreno · The Wave', 1200, 3120);
  c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'one-line.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); $('#note').textContent = 'Saved as one-line.png.'; }, 'image/png');
});
$('#send').addEventListener('click', async () => { const url = `${location.origin}${location.pathname}#w=${line.encode()}`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: 'The Machine Beneath', url }).catch(e => { if (e.name !== 'AbortError') throw e; }); return; } await navigator.clipboard.writeText(url); $('#note').textContent = 'Link copied. Whoever opens it goes down through your line.'; } catch { $('#note').innerHTML = '<label>Copy this link <input readonly></label>'; const i = $('#note input'); i.value = url; i.focus(); i.select(); } });

/* ── begin ── */
let sized = [0, 0];
function resize() { const w = innerWidth, h = innerHeight; if (w === sized[0] && Math.abs(h - sized[1]) < 130 && matchMedia('(pointer:coarse)').matches) return; sized = [w, h]; world?.resize(); measure(); world?.setLine(line, ink); wake(); }
addEventListener('resize', resize); new ResizeObserver(() => { measure(); wake(); }).observe($('main'));
setLine(line, true); resize(); document.fonts.ready.then(() => { measure(); wake(); });
if (given) $('.own').insertAdjacentHTML('afterbegin', '<span>Someone sent you this line.</span> ');
if (!kept && !given && !calm.matches) { sweep = 0; ink.fill(0); } else ink.fill(1);
world?.setLine(line, ink);
if (location.hash && !given) { const el = document.getElementById(location.hash.slice(1)); if (el) requestAnimationFrame(() => visit(el, true)); }
setTimeout(() => { warm = 1; wake(); }, 900);
document.documentElement.classList.add('ready');
