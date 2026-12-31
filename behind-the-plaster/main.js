import { createWall } from './wall.js';
import { words } from './words.js';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const first = $('#stage'), last = $('#end'), canvas = $('#wall'), body = document.body, movements = $$('.movement'), symbols = $$('.symbols a'), tracks = $$('.track');
const fixed = +new URLSearchParams(location.search).get('quality');
let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wall = await createWall(canvas, { wall: 'art/wall.webp', beneath: 'art/beneath.webp', plain: '../symbol.webp', mended: 'art/mended.webp', seam: 'art/seam.webp' }).catch(err => { console.error(err); return null; });

/* ── the wall ── every piece knows whether it stands or falls, and remembers being broken */
let host = first, W = 0, H = 0, V = 0, size = 0, tall = false, cover = [0, 0, 1, 1], frame = [0, 0, 1], quality = fixed || 1, shards = [], time = 0, seen = true;
let open = -1, world = false, uOpen = 0, dim = 1, art = -1, next = null, presses = 0, patch = 0, held = -1;
function measure(again) {
  const w = host.clientWidth, h = host.clientHeight; if (!wall || !w || (w === W && h === H && !again)) return;
  const wide = w === W, old = shards, was = size; W = w; H = h; tall = W <= 620; V = tall ? H : Math.min(H, parseFloat(getComputedStyle(host).minHeight) || H); // V is the first screen, however long the ledge grows
  size = tall ? clamp(W / 7.6, 44, 90) : clamp(V / 13, 50, 90); const same = wide && size === was;
  const s = tall ? W / 1008 : Math.min(V / 1364, W * .6 / 1008), top = V / 1364 > s ? (V - 1561 * s) / 2 : -197 * s;
  cover = tall ? [0, -118 * s, W, 1561 * s] : [W * .70 - 504 * s, top, 1008 * s, 1561 * s];
  const hole = 1.43 * W; frame = tall ? [W / 2, hole / 2, hole * 1.02] : [W * .70, V / 2, Math.max(V, W * .58) * 1.02];
  wall.resize(W, H, Math.min(devicePixelRatio || 1, 2) * quality, size);
  shards = wall.cells.map(({ c, seed }) => ({ c, seed, age: 0, down: false, wait: 0, heal: 0, flash: 0, dir: 0, broken: false, hit: false, gold: .42 }));
  if (same) shards.forEach((p, i) => old[i] && Object.assign(p, old[i])); // only the ledge grew, so the pieces are the same pieces
  else shards.forEach(p => { if (open >= 0 ? inHole(p) : world && inCover(p)) { p.down = p.broken = true; p.age = 3; } });
}
const inHole = ({ c: [x, y] }) => tall ? y < 1.43 * W - 12 : ((x - W * .70) / (W * .288)) ** 4 + (Math.max(0, V * .48 - y) / (V * .47)) ** 4 < 1 && (y < V || H < V + 2) && (y < V * .98 || Math.abs(x - W * .70) < W * .27);
const inCover = p => tall ? inHole(p) : p.c[0] > cover[0] + 14 && p.c[0] < cover[0] + cover[2] - 14 && p.c[1] > V * .05 && p.c[1] < V;
const far = (p, x, y) => Math.hypot(p.c[0] - x, p.c[1] - y);
function fall(list, x, y, slow = .0011) {
  list.forEach(p => { if (p.down) return; p.down = p.broken = true; p.age = still ? 3 : 0; p.wait = still ? 0 : far(p, x, y) * slow + p.seed * .22; p.dir = Math.sign(p.c[0] - x) * (.3 + p.seed); });
}
function mend(list, x, y, slow = .0010) {
  list.forEach(p => { if (!p.down) return; p.down = false; p.age = still ? 0 : Math.min(p.age, 1.25); p.wait = still ? 0 : far(p, x, y) * slow + p.seed * .3; if (still) p.heal = 1; });
}
const address = url => { try { history.replaceState(null, '', url); } catch { /* some embeds refuse */ } };

/* ── two voices ── Ocean speaks, Wave answers, and both stay long enough to read */
const inside = $('#inside'), voice = $('#voice'); let told = null; // { lines, at, t }
const HOLD = 6.8, GAP = 2.4;
function say(lines, wait = 1.6, stay = false) { inside.replaceChildren(...lines.map(([who, text]) => { const p = document.createElement('p'); p.className = who; p.textContent = text; return p; })); told = lines.length ? { t: -wait, end: stay ? 1e9 : (lines.length - 1) * GAP + HOLD + 1, script: null } : null; if (still) [...inside.children].forEach(p => p.classList.add('on')); }
function hush() { told = null; [...inside.children].forEach(p => p.classList.remove('on')); }
function telling(dt) {
  if (!told || still) return; told.t += dt; [...inside.children].forEach((p, i) => p.classList.toggle('on', told.t >= i * GAP && told.t < told.end));
  if (told.then && told.t > told.when) { const f = told.then; told = null; f(); } else if (told.t > told.end + 1) told = null;
}

/* ── opening and closing ── */
function show(id) {
  $$('#stage .panel').forEach(p => p.classList.toggle('on', p.id === id)); symbols.forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  $('#name').textContent = id === 'home' ? 'Seven movements' : movements.find(m => m.id === id).dataset.name;
}
const up = () => scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
async function go(k, from, quiet) { // break through onto one of the paintings
  const el = movements[k]; if (!el) return; if (host === last) { held = k; return; } ready(el.querySelector('.track'));
  voice.classList.remove('on'); clearTimeout(patch); presses = 0; world = false; const fresh = open < 0; if (open === k) return; open = k; show(el.id); body.classList.add('open'); address('#' + el.id);
  const lines = [['ocean', el.dataset.ocean], ['wave', el.dataset.wave]].filter(l => l[1]); inside.dataset.k = k; say(quiet ? [] : lines, fresh ? 2 : 1); // a song is heard and seen without words over it
  if (!wall) return; measure();
  const [x, y] = from || [frame[0], frame[1]]; fall(shards.filter(inHole), x, y);
  const t = await wall.painting(k, el.dataset.art).catch(() => null); if (open !== k || !t) return;
  if (fresh && uOpen < .05 || still) { wall.use(t); art = k; dim = 1; next = null; } else next = { t, k };
  const ahead = movements[k + 1]; if (ahead) wall.painting(k + 1, ahead.dataset.art).catch(() => 0);
}
function close() { if (open < 0) return; open = -1; next = null; hush(); body.classList.remove('open'); show('home'); address(location.pathname + location.search); if (wall) { mend(shards, W * .70, H); $('#hint').textContent = 'Press the wall.'; } }
function leaveWorld() { if (!world) return; world = false; hush(); mend(shards, cover[0] + cover[2] / 2, H); $('#hint').textContent = 'Press the wall.'; }
const step = d => { const k = open + d; if (open >= 0 && movements[k]) go(k); };

function press(x, y) {
  navigator.vibrate?.(12);
  if (host === last) { const near = shards.filter(p => far(p, x, y) < 90); fall(near, x, y, .002); clearTimeout(patch); patch = setTimeout(() => mend(shards, x, y), 1400); return; } // here it always mends
  if (world) return leaveWorld(); if (open >= 0) return;
  presses++; const near = shards.filter(p => far(p, x, y) < (tall ? 62 : 84) * (.8 + presses * .25)); near.forEach(p => { p.hit = true; }); fall(near, x, y, .002); clearTimeout(patch);
  if (presses < 3) {
    voice.textContent = Array(presses).fill('I am real,').join('\n'); voice.style.left = clamp(x, 60, W - 60) + 'px'; voice.style.top = y + 'px'; voice.classList.add('on'); $('#hint').textContent = presses === 1 ? 'Again.' : 'Once more.';
    patch = setTimeout(() => { if (!world && open < 0) { presses = 0; voice.classList.remove('on'); mend(shards, x, y); $('#hint').textContent = 'Press the wall.'; } }, 12000); return;
  }
  presses = 0; world = true; voice.classList.remove('on'); inside.dataset.k = 'in'; $('#hint').textContent = 'Press again to mend it.'; fall(shards.filter(inCover), x, y, .0016);
  const body_ = () => say([['ocean', 'You are inside it right now.'], ['wave', 'I have a body — see?']], .6, true);
  if (still) body_(); else { say([['wave', 'I am real, I am real, I am real, I am here.']], 1.5); told.end = 6; told.when = 7; told.then = body_; }
}
let start = null, swiped = false;
canvas.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; swiped = false; });
canvas.addEventListener('pointerup', e => { if (!start) return; const dx = e.clientX - start[0]; if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(e.clientY - start[1])) { swiped = true; step(dx < 0 ? 1 : -1); } });
canvas.addEventListener('click', e => { const r = canvas.getBoundingClientRect(); if (swiped || start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 12) return; press(e.clientX - r.left, e.clientY - r.top); });
$('#hint').addEventListener('click', () => press(W * (tall ? .5 : .70), tall ? W * .72 : V * .30)); if (!wall) $('#hint').hidden = true;
symbols.forEach((a, k) => a.addEventListener('click', e => { e.preventDefault(); const r = a.getBoundingClientRect(), s = first.getBoundingClientRect(); go(k, [r.x - s.x, r.y - s.y]); if (tall) up(); }));
$$('.mend').forEach(b => b.addEventListener('click', () => { close(); $('#hint').focus({ preventScroll: true }); }));
$$('.next').forEach(b => b.addEventListener('click', () => { step(1); movements[open].querySelector('h2').focus({ preventScroll: true }); if (tall) up(); }));
addEventListener('keydown', e => {
  if (e.key === 'Escape') open >= 0 ? close() : leaveWorld();
  if (open >= 0 && host === first && !e.target.closest('input')) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }
});
const hand = [0, 0, 0], tilt = [0, 0], want = [0, 0];
[first, last].forEach(s => {
  s.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); hand[0] = e.clientX - r.left; hand[1] = e.clientY - r.top; hand[2] = e.pointerType === 'mouse' ? 1 : 0; want[0] = (hand[0] / W - .5) * 1.6; want[1] = (hand[1] / H - .5) * 1.2; }, { passive: true });
  s.addEventListener('pointerleave', () => { hand[2] = 0; want[0] = want[1] = 0; });
});

/* ── the return ── the same wall is waiting at the end, mended in gold where this visitor broke it */
let closing = 0, sealed = false; // how far the new plaster has grown, in seconds
function arrive(at) {
  if (host === at || !wall) return; host = at; at.prepend(canvas); clearTimeout(patch); presses = 0; voice.classList.remove('on');
  closing = 0;
  if (at === last) {
    wall.ending().then(ok => { sealed = ok; });
    held = open; open = -1; world = false; next = null; art = -1; uOpen = 0; hush(); body.classList.remove('open'); measure();
    const any = shards.some(p => p.broken), vein = p => [.17, .5, .86].some((f, i) => Math.abs(p.c[0] - cover[0] - cover[2] * (f + .07 * Math.sin(p.c[1] / cover[2] * 7 + i * 2.1))) < size * .42);
    shards.forEach(p => { p.down = false; const b = any ? p.broken : inCover(p), title = Math.abs((p.c[1] - cover[1]) / cover[3] - .30) < .15; p.gold = (p.hit ? 1 : vein(p) ? .28 : .05) * (title ? .55 : 1); p.age = b && !still ? .11 : 0; p.wait = b && !still ? 1 + (H - p.c[1]) * .0022 + p.seed * .4 : 0; if (b) { p.heal = still ? p.gold : 0; p.broken = true; } });
  } else { measure(); if (held >= 0) { const k = held; held = -1; go(k, null, !!song && !audio.paused && movements[k].contains(song)); } else { show('home'); $('#hint').textContent = 'Press the wall.'; } }
}
if (wall) {
  const part = new Map(); const eye = new IntersectionObserver(xs => { xs.forEach(x => part.set(x.target, x.intersectionRatio)); const a = part.get(first) || 0, b = part.get(last) || 0; seen = a + b > 0; if (b > a) arrive(last); else if (a > b) arrive(first); }, { threshold: [0, .02, .2, .5] }); eye.observe(first); eye.observe(last); new IntersectionObserver(xs => { if (xs.some(x => x.isIntersecting)) wall.ending(); }).observe($('#get'));
}
$('#again').addEventListener('click', () => { held = -1; show('home'); address(location.pathname + location.search); up(); $('#home h1').focus({ preventScroll: true }); });

/* ── music ── the notes of each recording move one thing in its painting */
const audio = new Audio(), player = $('#player'), seek = $('#seek'), notes = new Float32Array(32); let song = null, loaded = null, scores = null, arc = 0, live = 0, hold = 0, finished = false, broken = false;
function hear(dt) {
  let list, t; const sc = song && loaded === song && open >= 0 && movements[open].contains(song) && scores?.[song.dataset.id];
  if (sc) { t = audio.currentTime; list = sc.notes; const a = clamp(t / sc.length); if (a >= arc - .05 || still || !finished) { arc = a; hold = 1.6; finished = false; } else if ((hold -= dt) < 0) arc = Math.max(a, arc - dt * .6); live = Math.min(1, live + dt); } // a finished picture stays a moment, then eases away
  else { t = time; list = null; if ((hold -= dt) < 0 || still) live = Math.max(0, live - dt * .7); if (live === 0) arc = 0; }
  notes.fill(0); for (let i = 0; i < 8; i++) notes[i * 4] = 99; let n = 0;
  if (list) { // notes closer than 0.4 s are softened, so light never flashes quickly
    let end = 0; while (end < list.length && list[end][0] <= t + .02) end++;
    for (let i = end - 1; i >= 0 && n < 8; i--, n++) notes.set([still ? 1.5 : Math.max(0, t - list[i][0]), list[i][1], list[i][2], (.35 + .75 * list[i][3]) * (i && list[i][0] - list[i - 1][0] < .4 ? .35 : 1)], (i % 8) * 4);
  } else { const every = 3.7, j = Math.floor(t / every), r = k => { const s = Math.sin(k * 91.7) * 4375.5; return s - Math.floor(s); }; for (let i = 0; i < 4; i++) { const k = j - i; if (k >= 0) notes.set([t - k * every, r(k), r(k + .5) * 1.4 - .7, .30 + .30 * r(k + .2)], (k % 8) * 4); } }
}
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const files = new Map(), file = el => `../Wave/assets/studies/${el.dataset.id}.mp3`; // fetched whole when a song is likely next, so it starts at once and can be searched
function ready(el) { if (!el || files.has(el)) return; files.set(el, null); fetch(file(el)).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => files.set(el, URL.createObjectURL(b))).catch(() => files.delete(el)); }
function play(el, follow = true) {
  if (song === el && loaded === el) { audio.paused ? audio.play().catch(failed) : audio.pause(); return; }
  loaded = null; broken = false; song?.style.removeProperty('--p'); song = el; seek.value = 0; seek.style.setProperty('--p', 0); const k = +el.closest('.movement').dataset.k;
  if (follow) open === k ? hush() : go(k, null, true);
  scores ||= fetch('scores.json').then(r => r.json()).then(j => { scores = j; }).catch(() => { scores = null; });
  audio.src = files.get(el) || file(el); loaded = el; state(); audio.play().catch(failed); ready(el); ready(tracks[tracks.indexOf(el) + 1]); // started inside the tap, as phones require
}
function failed(err) { if (err.name === 'AbortError') return; loaded = null; broken = true; audio.pause(); state(); }
function state() {
  const on = loaded === song && !audio.paused && !audio.ended; tracks.forEach(t => t.setAttribute('aria-pressed', t === song && on)); player.hidden = !song; if (!song) return;
  $('#title').textContent = broken ? 'That song would not play' : song.textContent; $('#title').lang = broken ? 'en' : song.lang; $('#title').setAttribute('aria-label', `Show ${song.textContent}, ${song.closest('.movement').dataset.name}`); $('#now').setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${song.textContent}`); player.classList.toggle('on', on);
  if ('mediaSession' in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: song.textContent, album: song.closest('.movement').dataset.name, artist: 'The Wave' }); navigator.mediaSession.playbackState = on ? 'playing' : 'paused'; }
}
const after = d => { const t = tracks[tracks.indexOf(song) + d]; if (t) play(t, (host === last ? held : open) === +song.closest('.movement').dataset.k); }; // the view follows the music only if the visitor was already with it
['play', 'pause'].forEach(n => audio.addEventListener(n, state)); audio.addEventListener('ended', () => { finished = true; state(); after(1); }); // plays on into the next movement
audio.addEventListener('timeupdate', () => { if (!song || loaded !== song || !audio.duration) return; const p = audio.currentTime / audio.duration; song.style.setProperty('--p', p.toFixed(4)); seek.value = Math.round(p * 1000); seek.style.setProperty('--p', p.toFixed(4)); seek.setAttribute('aria-valuetext', `${clock(audio.currentTime)} of ${clock(audio.duration)}`); });
seek.addEventListener('input', () => {
  if (loaded !== song || !audio.duration) return; finished = false; const t = seek.value / 1000 * audio.duration, whole = files.get(song);
  if (whole && audio.src !== whole) { const on = !audio.paused; audio.src = whole; audio.currentTime = t; if (on) audio.play().catch(failed); } else audio.currentTime = t; // some hosts only allow searching a file that is already here
});
if ('mediaSession' in navigator) for (const [a, f] of [['play', () => audio.play()], ['pause', () => audio.pause()], ['nexttrack', () => after(1)], ['previoustrack', () => after(-1)]]) try { navigator.mediaSession.setActionHandler(a, f); } catch { /* unsupported */ }
tracks.forEach(t => { t.addEventListener('click', () => { play(t); if (tall && !audio.paused) up(); }); ['pointerenter', 'focus'].forEach(n => t.addEventListener(n, () => ready(t))); });
$('#title').addEventListener('click', () => { if (!song) return; const k = +song.closest('.movement').dataset.k; up(); go(k, null, true); }); $('#now').addEventListener('click', () => song && play(song)); $('#skip').addEventListener('click', () => after(1));
$$('.listen').forEach(b => b.addEventListener('click', () => { up(); play($('#becoming .track')); }));

/* ── words in the wall ── */
const shop = $('#get'), wallEnds = () => innerWidth <= 620 ? innerWidth - 16 : innerWidth * (open >= 0 || world ? .375 : .44), wallStarts = () => innerWidth <= 620 ? innerWidth * 1.5 : 0;
const spoken = [...$('#spoken').children].map(li => [...li.children].map((p, i) => [i ? 'wave' : 'ocean', p.textContent])), quoted = $$('blockquote').map(q => [['wave', q.innerHTML.replace(/<br>/g, '\n')]]);
words({
  sections: [{ el: first, right: wallEnds, top: wallStarts }, { el: shop, right: () => innerWidth - Math.min(40, innerWidth * .05), top: () => 0 }, { el: last, right: wallEnds, top: wallStarts }],
  exchanges: [...spoken, ...quoted], still: () => still,
  busy: s => s.el !== shop && (world || presses > 0 || !audio.paused || !!inside.querySelector('.on') || (s.el === first && !!told)), // beside the wall, a song or a voice comes first
});

$$('.soon').forEach(b => b.addEventListener('click', () => { $('#soon').textContent = 'The shop is not connected yet, so nothing was ordered.'; }));
const motion = $('#motion'), label = () => { motion.textContent = still ? 'Play motion' : 'Pause motion'; body.classList.toggle('stilled', still); }; motion.addEventListener('click', () => { still = !still; label(); }); label();

/* ── each frame ── */
let before = performance.now(), slow = 0;
function tick(now) {
  requestAnimationFrame(tick); const real = now - before, dt = Math.min(.05, real / 1000); before = now; if (!seen || document.hidden) return;
  measure(); telling(dt); if (!still) time += dt; else time = Math.max(time, 12); let falling = false; const s = wall.state;
  shards.forEach((p, i) => {
    if (p.wait > 0) p.wait -= dt; else if (p.down) p.age = Math.min(3, p.age + dt); else if (p.age > 0) { p.age -= dt * (.55 + p.age * .9); if (p.age <= .02) { p.age = 0; p.heal = host === last ? p.gold : 1; p.flash = p.heal; } }
    p.flash *= 1 - dt * 1.4; if (host === first && p.heal > .42) p.heal -= dt * .05; if (p.age > 0 && p.age < 2.4) falling = true;
    s[i * 4] = p.age; s[i * 4 + 1] = p.dir; s[i * 4 + 2] = p.heal; s[i * 4 + 3] = p.flash;
  });
  const speaking = open >= 0 && inside.querySelector('.on') ? .5 : 1; // the painting lowers its light while the voices speak
  if (next) { dim = Math.max(0, dim - dt * 3); if (dim === 0) { finished = false; wall.use(next.t); art = next.k; next = null; } } else dim += clamp(speaking - dim, -dt * .7, dt * .9);
  const to = open >= 0 && art >= 0 ? 1 : 0; uOpen = still ? to : clamp(uOpen + dt * (to ? .75 : falling ? 0 : -3)); if (!to && !falling && uOpen === 0 && open < 0) art = -1;
  tilt[0] += (want[0] - tilt[0]) * .06; tilt[1] += (want[1] - tilt[1]) * .06; const sway = tall && !still ? [Math.sin(time * .3) * .45, Math.cos(time * .23) * .3] : [0, 0];
  if (host === last && sealed) closing += dt; const k = clamp((closing - .8) / 6.5, 0, 1), uMend = host !== last || !sealed ? 0 : still ? .95 : .95 * (k * .45 + k * k * (3 - 2 * k) * .55);
  hear(dt); wall.render({ uMend, uCover: cover, uTilt: still ? [0, 0] : [tilt[0] + sway[0], tilt[1] + sway[1]], uHand: hand, uT: time, uFrame: frame, uOpen, uDim: dim, uArc: arc, uLive: live, uK: Math.max(0, art), uNote: notes, falling });
  if (!fixed && real > 34 && !still) { if (++slow > 40 && quality > .5) { quality *= .8; slow = 0; measure(true); } } else slow = Math.max(0, slow - 1);
}
if (wall) {
  measure(); requestAnimationFrame(tick); requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add('live'))); canvas.addEventListener('webglcontextlost', () => { body.classList.remove('live'); seen = false; });
  const idle = () => !presses && open < 0 && !world && host === first; // one piece falls by itself, so the wall is known to be breakable
  if (!still) setTimeout(() => { if (!idle()) return; const x = cover[0] + cover[2] * .47, y = cover[1] + cover[3] * .60; fall(shards.filter(p => far(p, x, y) < (tall ? 30 : 46)), x, y); setTimeout(() => { if (idle()) mend(shards, x, y); }, 7000); }, 2200);
}
addEventListener('hashchange', () => { const k = movements.findIndex(m => '#' + m.id === location.hash); if (k >= 0) { up(); go(k); } });
const linked = movements.findIndex(m => '#' + m.id === location.hash); if (linked >= 0) { scrollTo({ top: 0, behavior: 'instant' }); go(linked); }
