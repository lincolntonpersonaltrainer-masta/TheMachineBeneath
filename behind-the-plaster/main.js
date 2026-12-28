import { createWall } from './wall.js';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const stage = $('#stage'), canvas = $('#wall'), body = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)'), fixed = +new URLSearchParams(location.search).get('quality');
const wall = await createWall(canvas, { wall: 'art/wall.webp', beneath: 'art/beneath.webp', plain: '../symbol.webp' }).catch(err => { console.error(err); return null; });

/* ── the wall ── every piece knows whether it should stand or fall */
let W = 0, H = 0, tall = false, cover = [0, 0, 1, 1], frame = [0, 0, 1], quality = fixed || 1, shards = [], still = calm.matches, time = 0, seen = true;
let open = -1, world = false, uOpen = 0, dim = 1, art = -1, presses = 0;
function measure() {
  if (!wall) return; const w = stage.clientWidth, h = stage.clientHeight; if (w === W && h === H) return; W = w; H = h; tall = W <= 620;
  const s = tall ? W / 1008 : Math.min(H / 1364, W * .6 / 1008), top = H / 1364 > s ? (H - 1561 * s) / 2 : -197 * s; cover = tall ? [0, -118 * s, W, 1561 * s] : [W * .70 - 504 * s, top, 1008 * s, 1561 * s];
  const hole = tall ? 1.43 * W : H; frame = tall ? [W / 2, hole / 2, Math.max(W, hole) * 1.02] : [W * .70, H / 2, Math.max(H, W * .58) * 1.02];
  const size = tall ? clamp(W / 7.6, 44, 90) : clamp(H / 13, 50, 90); wall.resize(W, H, Math.min(devicePixelRatio || 1, 2) * quality, size);
  shards = wall.cells.map(({ c, seed }) => ({ c, seed, age: 0, down: false, wait: 0, heal: 0, flash: 0, dir: 0 })); if (open >= 0) shards.filter(inHole).forEach(p => { p.down = true; p.age = 3; }); if (world) shards.filter(inCover).forEach(p => { p.down = true; p.age = 3; });
}
const inHole = ({ c: [x, y] }) => tall ? y < 1.43 * W - 12 : ((x - W * .70) / (W * .288)) ** 4 + (Math.max(0, H * .48 - y) / (H * .47)) ** 4 < 1 && (y < H * .98 || Math.abs(x - W * .70) < W * .27);
const inCover = p => tall ? inHole(p) : p.c[0] > cover[0] + 14 && p.c[0] < cover[0] + cover[2] - 14 && p.c[1] > H * .05;
const far = (p, x, y) => Math.hypot(p.c[0] - x, p.c[1] - y);
function fall(list, x, y, slow = .0011) { list.forEach(p => { if (p.down) return; p.down = true; p.age = 0; p.wait = still ? 0 : far(p, x, y) * slow + p.seed * .22; p.dir = Math.sign(p.c[0] - x) * (.3 + p.seed); if (still) p.age = 3; }); }
function mend(list, x, y, slow = .0010) { list.forEach(p => { if (!p.down) return; p.down = false; p.age = still ? 0 : Math.min(p.age, 1.25); p.wait = still ? 0 : far(p, x, y) * slow + p.seed * .3; p.fresh = true; if (still) { p.heal = 1; } }); }
function leaveWorld() { if (!world) return; world = false; body.classList.remove('world'); mend(shards, cover[0] + cover[2] / 2, H); $('#hint').textContent = 'Press the wall.'; }

function show(id) { $$('.panel').forEach(p => p.classList.toggle('on', p.id === id)); $$('.symbols a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); $('#name').textContent = id === 'home' ? 'Seven movements' : $(`#${id} h2`).lastChild.textContent.trim(); }
async function go(k, from) { // open the wall onto one of the seven paintings
  const el = $$('.movement')[k]; if (!el) return; body.classList.remove('world'); world = false; const first = open < 0; open = k; show(el.id); body.classList.add('open'); measure(); address('#' + el.id); if (!wall) return;
  const [x, y] = from || [frame[0], frame[1]]; fall(shards.filter(inHole), x, y); const t = await wall.painting(k, el.dataset.art).catch(() => null); if (open !== k || !t) return;
  if (first && uOpen < .05 || still) { wall.use(t); art = k; dim = 1; } else next = { t, k };
}
let next = null; const address = url => { try { history.replaceState(null, '', url); } catch { /* some embeds refuse */ } };
function close() { if (open < 0) return; open = -1; next = null; body.classList.remove('open'); show('home'); address(location.pathname + location.search); if (!wall) return; mend(shards, W * .70, H); }

canvas.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; }); let start = null;
canvas.addEventListener('click', e => { const r = canvas.getBoundingClientRect(); if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) <= 12) press(e.clientX - r.left, e.clientY - r.top); });
$('#hint').addEventListener('click', () => press(W * (tall ? .5 : .70), tall ? W * .72 : H * .30)); if (!wall) $('#hint').hidden = true;
function press(x, y) {
  if (world) { leaveWorld(); return; } if (open >= 0) return;
  presses++; const near = shards.filter(p => far(p, x, y) < (tall ? 62 : 84) * (.8 + presses * .25)); fall(near, x, y, .002);
  if (presses >= 3) { presses = 0; world = true; body.classList.add('world'); $('#inside').textContent = 'You are inside it right now.'; $('#hint').textContent = 'Press again to mend it.'; fall(shards.filter(inCover), x, y, .0016); }
  else { $('#hint').textContent = presses === 1 ? 'Again.' : 'Once more.'; clearTimeout(patch); patch = setTimeout(() => { if (!world && open < 0) { presses = 0; mend(shards, x, y); $('#hint').textContent = 'Press the wall.'; } }, 9000); }
} let patch = 0;
const hand = [0, 0, 0], tilt = [0, 0], want = [0, 0];
stage.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); hand[0] = e.clientX - r.left; hand[1] = e.clientY - r.top; hand[2] = e.pointerType === 'mouse' ? 1 : 0; want[0] = (hand[0] / W - .5) * 1.6; want[1] = (hand[1] / H - .5) * 1.2; }, { passive: true });
stage.addEventListener('pointerleave', () => { hand[2] = 0; want[0] = want[1] = 0; });

/* ── music ── the notes of each recording move one thing in its painting */
const audio = new Audio(); let song = null, playing = false, scores = null, arc = 0; const notes = new Float32Array(32), tracks = $$('.track');
function hear() {
  let list, t; const mine = song && open >= 0 && $$('.movement')[open].contains(song), sc = mine && scores?.[song.dataset.id];
  if (sc) { t = audio.currentTime; list = sc.notes; arc = clamp(t / sc.length); } else { t = time; arc = 0; list = null; }
  notes.fill(0); for (let i = 0; i < 8; i++) notes[i * 4] = 99; let n = 0;
  if (list) { let last = 0; while (last < list.length && list[last][0] <= t + .02) last++; for (let i = last - 1; i >= 0 && n < 8; i--, n++) notes.set([still ? 1.5 : Math.max(0, t - list[i][0]), list[i][1], list[i][2], (.35 + .75 * list[i][3]) * (i && list[i][0] - list[i - 1][0] < .4 ? .35 : 1)], (i % 8) * 4); }
  else { const every = 3.7, j = Math.floor(t / every), r = k => { const s = Math.sin(k * 91.7) * 4375.5; return s - Math.floor(s); }; for (let i = 0; i < 4; i++) { const k = j - i; if (k >= 0) notes.set([t - k * every, r(k), r(k + .5) * 1.4 - .7, .30 + .30 * r(k + .2)], (k % 8) * 4); } }
}
async function play(el) {
  if (song === el) { audio.paused ? audio.play() : audio.pause(); return; }
  song?.style.removeProperty('--p'); song = el; const k = +el.closest('.movement').dataset.k; if (open !== k) go(k);
  try { scores ||= await fetch('scores.json').then(r => r.json()); const r = await fetch(`../Wave/assets/studies/${el.dataset.id}.mp3`); if (!r.ok) throw new Error(r.status); const b = await r.blob(); if (song !== el) return; URL.revokeObjectURL(audio.src); audio.src = URL.createObjectURL(b); await audio.play(); }
  catch (err) { if (song === el) { $('#now').hidden = false; $('#now').textContent = 'That song could not be loaded.'; song = null; } }
}
function state() { playing = !audio.paused && !audio.ended; tracks.forEach(t => t.setAttribute('aria-pressed', t === song && playing)); $('#now').hidden = !song; if (song) $('#now').textContent = `${playing ? 'Pause' : 'Play'} ${song.textContent}`; }
['play', 'pause'].forEach(n => audio.addEventListener(n, state)); audio.addEventListener('ended', () => { const i = tracks.indexOf(song) + 1; if (tracks[i] && tracks[i].closest('.movement') === song.closest('.movement')) play(tracks[i]); else state(); });
tracks.forEach(t => t.addEventListener('click', () => play(t))); $('#now').addEventListener('click', () => song && play(song)); $('#listen').addEventListener('click', () => play($('#becoming .track')));
$$('.symbols a').forEach((a, k) => a.addEventListener('click', e => { e.preventDefault(); const r = a.getBoundingClientRect(), s = stage.getBoundingClientRect(); go(k, [r.x - s.x, r.y - s.y]); })); $$('.mend').forEach(b => b.addEventListener('click', () => { close(); $('#listen').focus({ preventScroll: true }); }));
addEventListener('keydown', e => { if (e.key === 'Escape') open >= 0 ? close() : leaveWorld(); });
$$('.soon').forEach(b => b.addEventListener('click', () => { $('#soon').textContent = 'The shop is not connected yet, so nothing was ordered.'; })); $('#motion').addEventListener('click', e => { still = !still; e.target.textContent = still ? 'Play motion' : 'Pause motion'; }); if (still) $('#motion').textContent = 'Play motion';

/* ── each frame ── */
let before = performance.now(), slow = 0;
function frame_(now) {
  requestAnimationFrame(frame_); const real = now - before, dt = Math.min(.05, real / 1000); before = now; if (!seen || document.hidden) return; measure(); if (!still) time += dt; else time = Math.max(time, 12);
  let falling = false, down = 0; const s = wall.state;
  shards.forEach((p, i) => {
    if (p.wait > 0) p.wait -= dt; else if (p.down) p.age = Math.min(3, p.age + dt); else if (p.age > 0) { p.age -= dt * (.55 + p.age * .9); if (p.age <= .02) { p.age = 0; p.heal = 1; p.flash = 1; } }
    p.flash *= 1 - dt * 1.4; if (p.heal > .42) p.heal -= dt * .05; if (p.age > 0 && p.age < 2.4) falling = true; if (p.down) down++;
    s[i * 4] = p.age; s[i * 4 + 1] = p.dir; s[i * 4 + 2] = p.heal; s[i * 4 + 3] = p.flash;
  });
  if (next) { dim = Math.max(0, dim - dt * 3); if (dim === 0) { wall.use(next.t); art = next.k; next = null; } } else dim = Math.min(1, dim + dt * 1.2);
  const to = open >= 0 && art >= 0 ? 1 : 0; uOpen = still ? to : clamp(uOpen + dt * (to ? .75 : falling ? 0 : -3)); if (!to && !falling && uOpen === 0 && open < 0) art = -1;
  tilt[0] += (want[0] - tilt[0]) * .06; tilt[1] += (want[1] - tilt[1]) * .06; const sway = tall && !still ? [Math.sin(time * .3) * .45, Math.cos(time * .23) * .3] : [0, 0];
  hear(); if (song) song.style.setProperty('--p', (audio.duration ? audio.currentTime / audio.duration : 0).toFixed(4));
  wall.render({ uCover: cover, uTilt: still ? [0, 0] : [tilt[0] + sway[0], tilt[1] + sway[1]], uHand: hand, uT: time, uDpr: 1, uFrame: frame, uOpen, uDim: dim, uArc: arc, uLive: arc > 0 ? 1 : 0, uK: Math.max(0, art), uNote: notes, falling });
  if (!fixed && real > 34 && !still) { if (++slow > 40 && quality > .5) { quality *= .8; slow = 0; const keep = shards; W = 0; const state = [open, world]; measure(); keep.forEach((p, i) => shards[i] && Object.assign(shards[i], p)); [open, world] = state; } } else slow = Math.max(0, slow - 1);
}
if (wall) { new IntersectionObserver(([x]) => { seen = x.isIntersecting; }).observe(stage); measure(); requestAnimationFrame(frame_); requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add('live')));
  if (!still) setTimeout(() => { if (!presses && open < 0 && !world) { const x = cover[0] + cover[2] * .47, y = cover[1] + cover[3] * .60; fall(shards.filter(p => far(p, x, y) < (tall ? 30 : 46)), x, y); setTimeout(() => { if (!presses && open < 0 && !world) mend(shards, x, y); }, 7000); } }, 2200); }
if (location.hash.length > 1) { const k = $$('.movement').findIndex(m => '#' + m.id === location.hash); if (k >= 0) go(k); }
