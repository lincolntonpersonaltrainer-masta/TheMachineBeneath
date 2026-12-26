import { Line, SAMPLES, LIMIT, POINTS, layout, anchors, figure } from './shapes.js';
import { createWorld } from './gl.js';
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
let drawn = false, seam = given || kept ? 1 : 0, seamTo = seam, inkAll = 0;
const ink = new Float32Array(SAMPLES);

function setLine(next, inked) {
  line = next; world?.setLine(line, inked ? ink : null); sound.setLine(line); place();
  const d = 'M' + Array.from({ length: 201 }, (_, i) => `${i * 5},${(-line.H(i / 200) / LIMIT * 62).toFixed(1)}`).join('L');
  $$('.origin path, .volume path, .seek path').forEach(p => p.setAttribute('d', d));
  drawPlateSoon();
}
let plateJob; const svgPath = pts => 'M' + pts.map(p => `${p[0].toFixed(3)},${(-p[1]).toFixed(3)}`).join('L');
function drawPlateSoon() { clearTimeout(plateJob); plateJob = setTimeout(() => $$('[data-form]').forEach(svg => {
  svg.innerHTML = figure(+svg.dataset.form, line).map(f => `<path d="${svgPath(f.p)}" stroke-width="${f.w}" opacity="${f.o}"/>${f.w >= 2 ? `<path class="run" pathLength="1" d="${svgPath(f.p)}"/>` : ''}`).join('');
}), 150); }

const pen = $('#pen'); let stroke = null, lastY = 0;
const baseline = -.02;
function penAt(e) { const r = canvas.getBoundingClientRect(); return [clamp(e.clientX / r.width) * (POINTS - 1), ((1 - e.clientY / r.height * 2) - baseline) / LIMIT]; }
pen.addEventListener('pointerdown', e => {
  if (drawn || e.button) return; e.preventDefault(); pen.setPointerCapture(e.pointerId);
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
  if (!stroke) return; trace(); const s = stroke; stroke = null; document.body.classList.remove('drawing');
  if (s.reach < .12) { ink.fill(0); $('#inviteText').textContent = 'Keep going, from one side to the other.'; world?.setLine(line, ink); wake(); return; }
  const from = s.full, to = new Line(from, true).settled(); ink.fill(1);
  finish(new Line(to), false); if (calm.matches) return; settle = { from, to, t: 0 }; document.body.classList.add('settling'); setLine(new Line(from, true), true); wake();
}
pen.addEventListener('pointerup', lift); pen.addEventListener('pointercancel', lift);

let sweep = null, flash = 0, settle = null;
function finish(next, animate) {
  drawn = true; seam = seamTo = 0; inkAll = 1;
  if (animate && !calm.matches) { ink.fill(0); setLine(next, true); sweep = 0; } else { setLine(next, true); sweep = ink.indexOf(0) < 0 ? 1 : 0; if (calm.matches) { ink.fill(1); sweep = 1; world?.setLine(line, ink); } }
  store.set('line', next.encode()); $('#invite').hidden = true; $('#answer').hidden = false; pen.hidden = true;
  $('#answer').classList.remove('said'); void $('#answer').offsetWidth; $('#answer').classList.add('said'); flash = 1; wake();
}
$('#invent').addEventListener('click', () => { finish(Line.invent(undefined, A < 1 ? .35 : 1), true); $('#reply').focus({ preventScroll: true }); });
$('#redraw').addEventListener('click', () => { document.body.classList.remove('kept'); $('#through').hidden = true; $('#inviteText').textContent = 'Draw a line across the page.'; ready(); $('#invent').focus({ preventScroll: true }); });
function ready() { drawn = false; ink.fill(0); inkAll = 1; world?.setLine(line, ink); $('#invite').hidden = false; $('#answer').hidden = true; pen.hidden = false; wake(); }
function offer(text) { $('#inviteText').textContent = text; $('#through').hidden = false; document.body.classList.add('kept'); }
$('#through').addEventListener('click', go);
if (given && Line.decode(given[1])) offer('Someone sent you this line. Go through it, or draw your own.');
else if (kept && Line.decode(kept)) offer('Your last line held. Go through it, or draw another.');

/* ── where we are ── */
const scenes = $$('[data-scene]'); let marks = [], G, vh = innerHeight, A = 1;
function measure() {
  vh = canvas.clientHeight; A = canvas.clientWidth / vh; G = layout(A, vh); if (G.tall) fit(); const y = scrollY;
  marks = scenes.map(el => { const r = el.getBoundingClientRect(); return { k: +el.dataset.scene, top: r.top + y, end: r.bottom + y }; });
  place();
}
// Upright screens come in every height. The words are laid out first and each form fills the space they leave.
function fit() {
  const Y = px => 1 - 2 * px / vh, u = 2 / vh, box = s => { const r = $(s).getBoundingClientRect(); return { top: r.top, end: r.bottom, h: r.height }; };
  const words = (sec, y, r) => { $(sec).style.setProperty('--form-y', `${((1 - y) * 50).toFixed(2)}%`); $(sec).style.setProperty('--form-r', `${(r / u).toFixed(1)}px`); };
  const menu = $('.tools').getBoundingClientRect().bottom;
  { const a = Y(box('.m1 header').end) - .10, b = Y(box('.m1 .tracks').top) + .16, R = Math.min(A * .78, .46, (a - b) / 2); const y = a - R; G.ring = [0, y, R]; G.hz2 = y - R - .07; words('.m1', y, R); }
  G.rows3 = [Y(box('.m2 .quote').end) - .13, Y(box('.m2 header').top) + .11];
  G.rows4 = [Y(box('.m3 header').end) - .16, -.82];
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
function locate() {
  const y = scrollY; let s = 0;
  for (let i = 1; i < marks.length; i++) { const a = marks[i - 1].end - vh, b = marks[i].top; if (y >= b) s = marks[i].k; else { if (y > a) s = marks[i - 1].k + ease((y - a) / Math.max(1, b - a)); break; } }
  return s;
}
const progress = i => clamp((scrollY - marks[i].top) / Math.max(1, marks[i].end - marks[i].top - vh));

/* ── each frame ── */
let time = 0, last = 0, paused = false, still = 0, level = 0, stillAt = performance.now(), aud = 0, raf = 0, awake = 0, slow = 0, resting = false;
const hand = { x: 9, y: 9, tx: 9, ty: 9, on: 0, z: 0 };
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerType !== 'mouse') hand.on = 0; });
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; hand.x = hand.tx = (e.clientX / innerWidth * 2 - 1) * A; hand.y = hand.ty = 1 - e.clientY / vh * 2; hand.on = 1; wake(); }, { passive: true });
addEventListener('pointermove', e => { hand.tx = (e.clientX / innerWidth * 2 - 1) * A; hand.ty = 1 - e.clientY / vh * 2; hand.on = e.pointerType === 'mouse' || e.buttons ? 1 : 0; if (hand.x > 5) { hand.x = hand.tx; hand.y = hand.ty; } wake(); }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { hand.on = 0; });
addEventListener('scroll', () => { stillAt = performance.now(); if (calm.matches || paused) wake(); else wake(); }, { passive: true });
const COL = [[1, .74, .38], [1, .73, .37], [1, .77, .44], [1, .76, .36], [.94, .87, .80], [1, .52, .20], [1, .64, .24], [1, .66, .32], [1, .73, .34], [1, .73, .40], [1, .74, .38]];
let lastScroll = 0, wasPaper = null, wasNav = -1;
const show = (el, o) => { el.style.opacity = o < .01 ? 0 : o.toFixed(3); el.classList.toggle('gone', o < .5); };
const stages = scenes.filter(el => !el.matches('.opening, .shore')).map(el => [el.querySelector('.stage'), +el.dataset.scene]);
const exchanges = $$('.exchange').map(el => [el.querySelector('.voices'), +el.dataset.after]), words = $$('.falling > span');
const letters = $$('.w3 b'), wave = new Float32Array(SAMPLES);
function frame(now) {
  raf = 0; if (resting && now - last < 30) { raf = requestAnimationFrame(frame); return; } // quiet paper needs half the frames
  const dt = Math.min(.25, (now - last) / 1000 || 0), real = now - last; last = now;
  const moving = !paused && !calm.matches; if (moving) time += dt; if (fixed) { const t = /[?&]t=([\d.]+)/.exec(location.search); if (t) time = +t[1]; }
  const at = locate(); let s = calm.matches ? Math.round(at) : at;
  const p0 = progress(0), pEnd = progress(marks.length - 1), y = scrollY;
  // Paper. The gap is how far the halves have parted.
  const start = s < 1, finale = s > 9, gapO = Math.pow(clamp((p0 - .06) / .62), 2.1) * 1.9 + (s > 0 && start ? s * 1.5 : 0);
  let gap = start ? gapO : finale ? (1 - span(pEnd, .02, .5)) * 1.9 + (1 - Math.min(1, (s - 9))) * .6 : 9;
  if (gap < .0006) gap = 0;
  const off = finale ? Math.max(0, y - (marks[marks.length - 1].end - vh)) / vh * 2 : 0;
  const paper = start || finale, closed = gap === 0;
  // Opening text rides the halves; the second pair stands in the gap.
  const up = $('.upper'), low = $('.lower');
  up.style.transform = `translateY(${(-gap * 50).toFixed(2)}vh)`; low.style.transform = `translateY(${(gap * 50).toFixed(2)}vh)`; up.style.visibility = low.style.visibility = gap > 1.5 ? 'hidden' : 'visible';
  up.style.opacity = 1 - span(gap, .16, .36); show($('.within'), span(p0, .52, .68) * (1 - span(at, .04, .2)));
  show($('.opening .stage'), at < 1 ? 1 : 0); if (at >= 1) up.style.visibility = low.style.visibility = 'hidden';
  const early = p0 > .05 || at > 0; pen.style.visibility = early ? 'hidden' : '';
  // One set of words at a time. They leave before the strands move and arrive once the form has settled.
  stages.forEach(([el, k]) => show(el, (1 - span(k - at, .06, .16)) * (1 - span(at - k, .05, .15)) * (k === 4 ? 1 - span((y - marks[4].top) / vh, .3, .6) : 1)));
  let hush = 0; exchanges.forEach(([el, k]) => { const o = span(at, k + .20, k + .30) * (1 - span(at, k + .72, k + .82)); show(el, o); hush = Math.max(hush, o); el.querySelector('.wave').style.opacity = span(at, k + .34, k + .44); });
  const closing = finale ? span(pEnd, .50, .64) : 0, second = finale ? span(pEnd, .66, .82) : 0;
  $('#ground').style.opacity = closing; $('#water').style.opacity = second; $('.shore .stage').style.transform = `translateY(${(-off * 50).toFixed(2)}vh)`; $('.shore .stage').style.visibility = finale && off < 2 ? 'visible' : 'hidden';
  seamTo = finale ? 1 : drawn ? 0 : seamTo; seam += (seamTo - seam) * (moving ? .06 : 1); if (Math.abs(seamTo - seam) < .003) seam = seamTo;
  if (sweep !== null && sweep < 1) { sweep = Math.min(1, sweep + dt / 1.3); const n = Math.round(ease(sweep) * SAMPLES); for (let i = 0; i < n; i++) ink[i] = 1; if (sweep === 1) ink.fill(1); world?.setLine(line, ink); }
  if (stroke?.fresh) trace();
  // The line eases from where the hand left it into its place between the voices.
  if (settle) { settle.t = Math.min(1, settle.t + dt / 1.1); const k = 1 - (1 - settle.t) ** 3; setLine(new Line(settle.from.map((v, i) => v + (settle.to[i] - v) * k), settle.t < 1), true); if (settle.t === 1) { settle = null; document.body.classList.remove('settling'); } }
  flash *= Math.exp(-dt * 2.2);
  // The Fall: the words fall apart, then nothing for a while.
  const fall = scenes[4].querySelector('.falling').getBoundingClientRect(), fallP = clamp((vh * .5 - fall.top) / fall.height);
  const w3 = $('.w3').getBoundingClientRect(), crash = clamp((vh * .42 - w3.top) / (vh * .8));
  if (w3.top < vh && w3.bottom > -vh) letters.forEach((b, i) => { const d = Math.max(0, crash - ((i * 7) % 12) / 12 * .35); b.style.transform = calm.matches ? '' : `translateY(${(d * d * 190).toFixed(1)}vh) rotate(${(d * ((i * 37) % 60 - 30)).toFixed(1)}deg)`; });
  if (fallP > 0 && fallP < 1) words.forEach(w => { const t = w.getBoundingClientRect().top / vh; w.style.opacity = span(t, .07, .19); });
  const deep = y > marks[4].top - vh && y < marks[5].top ? span(fallP, .28, .72) : 0;
  const lift = clamp(s - 4);
  still += (((now - stillAt > 700) ? 1 : 0) - still) * (moving ? dt * .45 : 1);
  let heard = 0; level *= .93; const buf = playing && sound.wave(); if (buf) { for (let i = 0; i < SAMPLES; i++) { wave[i] = buf[i * 2] * Math.min(1, i / 30, (SAMPLES - i) / 30); heard += Math.abs(wave[i]); } world?.setAudio(wave); level = Math.max(level, clamp(heard / SAMPLES * 5.5)); }
  aud += ((playing ? 1 : 0) - aud) * .1;
  hand.x += (hand.tx - hand.x) * .12; hand.y += (hand.ty - hand.y) * .12; hand.z += ((moving ? hand.on : 0) - hand.z) * .08;
  sound.setScene(s, deep * (1 - lift));
  document.body.classList.toggle('mute-lines', deep > .8); document.body.classList.toggle('tail', off > .02 && y >= lastScroll); lastScroll = y;
  const isPaper = paper && gap < .75; if (isPaper !== wasPaper) { wasPaper = isPaper; document.body.classList.toggle('on-paper', isPaper); }
  const nav = Math.round(s) - 1; if (nav !== wasNav) { wasNav = nav; $$('.thread a').forEach(a => +a.dataset.n === nav ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); document.body.classList.toggle('in-music', s > 1.6 && s < 9.4); }
  if (world) {
    const a = Math.floor(s), f = s - a, c = COL[a].map((v, i) => v + (COL[Math.min(10, a + 1)][i] - v) * f);
    world.render({ uA: A, uT: time + (calm.matches ? 40 : 0), uS: s, uGap: Math.min(gap, 4), uBase: G.base, uOff: off, uBreak: Math.max(deep * (1 - lift), 0) * 1.05, uStill: calm.matches ? .8 : still, uAud: aud * (calm.matches ? .2 : 1), uLevel: calm.matches ? 0 : level * aud, uHush: hush * (calm.matches ? .8 : .62), uShore: G.shore, uSway: G.sway, uSpread: G.spread, uDeep: fallP + (y - marks[4].top) / vh * .15,
      uPaper: paper ? 1 : 0, uInk: inkAll, uSeam: seam, uFlash: flash, uCol: c, uPointer: [hand.x, hand.y, hand.z],
      uRing: G.ring, uWell: G.well, uFace: G.face, uFan: G.fan, uFanR: G.fanR, uShaft: G.shaft, uBolt: G.bolt, uRiver: G.river, uRiverX: G.riverX, uHz1: G.hz1, uHz2: G.hz2, uHz5: G.hz5, uHz6: G.hz6 });
  }
  if (moving && world && !fixed && !resting) { slow = real > 42 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24) { slow = -40; world.lower(); } }
  const busy = !closed || !paper || stroke || (sweep !== null && sweep < 1) || seam !== seamTo || flash > .02 || playing || settle;
  resting = moving && !busy && awake <= 0; if (moving || playing || awake-- > 0) { if (awake > 0) awake--; wake(false); }
}

function wake(more = true) { if (more) awake = 6; if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
document.addEventListener('visibilitychange', () => wake());

/* ── travel ── */
function go(e) { e?.preventDefault(); drawn ||= !!line; const m = marks[0]; scrollTo({ top: m.top + (m.end - m.top - vh) * .72, behavior: calm.matches ? 'auto' : 'smooth' }); $('.within').tabIndex = -1; $('.within').focus({ preventScroll: true }); }
$('#descend').addEventListener('click', go);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.id === 'descend' || a.hash === '#inside') return; const el = document.getElementById(a.hash.slice(1)); if (!el) return;
  e.preventDefault(); $('#index').open && $('#index').close(); jump(el); history.replaceState(null, '', a.hash === '#top' ? location.pathname : a.hash);
});
// Long jumps cut straight there. Nobody asked for a two minute smooth scroll.
function jump(el) { scrollTo({ top: el.getBoundingClientRect().top + scrollY + (el.matches('.shore') ? el.offsetHeight - vh : 0), behavior: 'instant' }); (el.querySelector('h2[tabindex]') || el).focus?.({ preventScroll: true }); measure(); wake(); }
$('#again').addEventListener('click', () => { seam = seamTo = 1; ready(); inkAll = 0; seam = seamTo = 1; offer('Your last line held. Go through it, or draw another.'); scrollTo({ top: 0, behavior: 'instant' }); $('.lower').style.visibility = 'visible'; $('#through').focus({ preventScroll: true }); wake(); });

// Words that are not on stage are still read aloud and reachable. Focusing one brings its scene.
$('main').addEventListener('focusin', e => { const el = e.target.closest('.movement'); if (el && Math.abs(locate() - +el.dataset.scene) > .05) { scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }); wake(); } });

/* ── controls ── */
$('#sound').addEventListener('click', async e => { await sound.toggle(); e.target.setAttribute('aria-pressed', sound.on); e.target.textContent = sound.on ? 'Sound on' : 'Sound off'; });
const sayMotion = () => { const on = !paused && !calm.matches; $('#motion').setAttribute('aria-pressed', !on); $('#motion').textContent = on ? 'Pause motion' : 'Play motion'; document.documentElement.classList.toggle('lively', on); };
sayMotion(); still0.addEventListener('change', () => { sayMotion(); wake(); });
$('#motion').addEventListener('click', () => { if (calm.matches) { calm.asked = true; paused = false; } else paused = !paused; sayMotion(); wake(); });
$$('dialog').forEach(d => { d.querySelector('.close').addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
$('#openIndex').addEventListener('click', () => $('#index').showModal());
$$('.sleeve').forEach(b => b.addEventListener('click', () => { const d = $('#sleeve'); d.querySelector('img').src = b.dataset.cover; d.style.setProperty('--cover', `url("${new URL(b.dataset.cover, location.href)}")`); d.querySelector('img').alt = b.dataset.title + ' sleeve'; d.querySelector('p').textContent = b.dataset.title; d.showModal(); }));

/* ── songs ── */
const audio = new Audio(); audio.preload = 'none'; let playing = false, current = -1;
const songs = [...new Map($$('.movement .track').map(b => [b.dataset.id, b.dataset])).values()];
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
async function start(i) {
  if (i === current && audio.src && !audio.ended && !audio.error) { audio.paused ? audio.play().catch(fail) : audio.pause(); return; }
  current = i; const s = songs[i]; $('#player').hidden = false; document.body.classList.add('has-player'); $('#nowTitle').textContent = s.title; $('#nowMovement').textContent = s.movement + ' · Instrumental study';
  sound.attach(audio); sound.ctx.resume(); audio.pause();
  try { // Whole file first, so seeking works on servers without range requests.
    const r = await fetch(`../Wave/assets/studies/${s.id}.mp3`); if (!r.ok) throw new Error(r.status); const blob = await r.blob(); if (current !== i) return;
    if (audio.src) URL.revokeObjectURL(audio.src); audio.src = URL.createObjectURL(blob); await audio.play();
  } catch (e) { if (current === i) fail(e); }
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title + ' (study)', album: s.movement });
}
function fail(e) { if (e?.name === 'AbortError') return; $('#nowMovement').textContent = 'This song would not load. Try it again.'; state(false); }
function state(v) { playing = v; document.body.classList.toggle('playing', v); sound.duck(v); $('#play').textContent = v ? 'Pause' : 'Play'; $('#play').setAttribute('aria-label', v ? 'Pause' : 'Play'); $$('.track').forEach(b => { const on = songs[current]?.id === b.dataset.id; b.classList.toggle('now', on); b.setAttribute('aria-pressed', on && v); }); wake(); }
audio.addEventListener('play', () => state(true)); audio.addEventListener('pause', () => state(false));
audio.addEventListener('ended', () => { if (current + 1 < songs.length) start(current + 1); });
audio.addEventListener('timeupdate', () => { const p = audio.duration ? audio.currentTime / audio.duration : 0; if (!seeking) $('#seek').value = p * 1000; $('.seek .done').style.clipPath = `inset(-50% ${(100 - p * 100).toFixed(2)}% -50% 0)`; $('#time').textContent = clock(audio.currentTime); $('#seek').setAttribute('aria-valuetext', `${clock(audio.currentTime)} of ${clock(audio.duration || 0)}`); });
let seeking = false; $('#seek').addEventListener('input', e => { seeking = true; if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; }); $('#seek').addEventListener('change', () => { seeking = false; });
document.addEventListener('click', e => { const b = e.target.closest('.track'); if (b) start(songs.findIndex(s => s.id === b.dataset.id)); });
$('#play').addEventListener('click', () => audio.paused ? audio.play().catch(fail) : audio.pause()); $('#next').addEventListener('click', () => start((current + 1) % songs.length));
$('#closePlayer').addEventListener('click', () => { audio.pause(); $('#player').hidden = true; document.body.classList.remove('has-player'); scenes[clamp(Math.round(locate()), 0, 10)].querySelector('h2[tabindex]')?.focus({ preventScroll: true }); });

/* ── the print ── */
$('#keep').addEventListener('click', async () => {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2400; c.height = 3200; await document.fonts.ready;
  const plaster = new Image(); plaster.src = '../symbol.webp'; await plaster.decode().catch(() => 0);
  x.fillStyle = '#efe7d4'; x.fillRect(0, 0, 2400, 3200); if (plaster.naturalWidth) { x.globalAlpha = .75; x.drawImage(plaster, 0, -260, 2400, 3714); x.globalAlpha = 1; }
  x.strokeStyle = x.fillStyle = '#2b1e13'; x.lineJoin = x.lineCap = 'round'; x.textAlign = 'center';
  const path = (pts, f) => { x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...f(p))); x.stroke(); };
  x.strokeStyle = '#a97a2c'; x.lineWidth = 9; path(Array.from({ length: 401 }, (_, i) => [i / 400, line.H(i / 400) / LIMIT]), p => [p[0] * 2400, 480 - p[1] * 170]); x.strokeStyle = '#2b1e13';
  const names = $$('.plate li a').map(a => a.textContent);
  names.forEach((name, i) => { const row = Math.floor(i / 3), n = Math.min(3, names.length - row * 3), cx = 1200 + (i % 3 - (n - 1) / 2) * 720, cy = 1040 + row * 730, R = 270;
    for (const f of figure(i + 1, line)) { x.lineWidth = f.w * 2.4; x.globalAlpha = f.o; path(f.p, p => [cx + p[0] * R, cy - p[1] * R]); } x.globalAlpha = 1; x.font = '46px "Cormorant Garamond", serif'; x.fillText(name, cx, cy + 368); });
  x.font = 'italic 62px "Cormorant Garamond", serif'; x.fillText('You were the water the whole way down.', 1200, 3046);
  x.font = '34px "Cormorant Garamond", serif'; x.fillText('The Machine Beneath · J.K. Moreno · The Wave', 1200, 3120);
  c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'one-line.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); $('#note').textContent = 'Saved as one-line.png.'; }, 'image/png');
});
$('#send').addEventListener('click', async () => { const url = `${location.origin}${location.pathname}#w=${line.encode()}`; try { await navigator.clipboard.writeText(url); $('#note').textContent = 'Link copied. Whoever opens it goes down through your line.'; } catch { $('#note').textContent = url; } });

/* ── begin ── */
let sized = [0, 0];
function resize() { const w = innerWidth, h = innerHeight; if (w === sized[0] && Math.abs(h - sized[1]) < 130 && matchMedia('(pointer:coarse)').matches) return; sized = [w, h]; world?.resize(); measure(); world?.setLine(line, ink); wake(); }
addEventListener('resize', resize); new ResizeObserver(() => { measure(); wake(); }).observe($('main'));
setLine(line, true); resize(); document.fonts.ready.then(() => { measure(); wake(); });
if (location.hash && !given) { const el = document.getElementById(location.hash.slice(1)); if (el) requestAnimationFrame(() => jump(el)); }
document.documentElement.classList.add('ready');
