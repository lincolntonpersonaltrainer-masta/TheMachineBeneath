// The visitor's line, and what it turns into. The same formulas exist in GLSL (gl.js);
// these versions place the song titles and draw the printed plate.
import { FACE } from './face.js';

export const SAMPLES = 512, POINTS = 128;
export const LIMIT = 0.3; // tallest a drawn line may stand, in half screen heights

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tileable jagged noise shared with the shader.
export const JAG = (() => {
  const r = seeded(24), out = new Float32Array(SAMPLES);
  for (let o = 0, amp = 1, n = 8; o < 5; o++, amp *= 0.55, n *= 2) {
    const k = Array.from({ length: n }, () => r() * 2 - 1);
    for (let i = 0; i < SAMPLES; i++) {
      const f = i / SAMPLES * n, a = Math.floor(f);
      out[i] += lerp(k[a % n], k[(a + 1) % n], f - a) * amp * 0.6;
    }
  }
  return out;
})();

const at = (arr, u) => {
  const f = (u - Math.floor(u)) * arr.length, a = Math.floor(f) % arr.length;
  return lerp(arr[a], arr[(a + 1) % arr.length], f - Math.floor(f));
};
const held = (arr, u) => {
  const f = clamp(u) * (arr.length - 1), a = Math.min(arr.length - 2, Math.floor(f));
  return lerp(arr[a], arr[a + 1], f - a);
};
export const jag = v => at(JAG, v) * 0.7 + at(JAG, v * 3.1) * 0.3;

export class Line {
  constructor(points, free) { // POINTS heights, each -1..1 of LIMIT. A line still being drawn may go anywhere.
    this.points = free ? points : points.map(v => clamp(v, -1, 1));
    const p = this.points, n = p.length;
    this.h = new Float32Array(SAMPLES);
    for (let i = 0; i < SAMPLES; i++) {
      const f = i / (SAMPLES - 1) * (n - 1), a = Math.min(n - 2, Math.floor(f)), t = f - a;
      const p0 = p[Math.max(0, a - 1)], p1 = p[a], p2 = p[a + 1], p3 = p[Math.min(n - 1, a + 2)];
      this.h[i] = LIMIT * 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
    }
    const mean = this.h.reduce((s, v) => s + v, 0) / SAMPLES;
    const top = Math.max(0.06, ...this.h.map(v => Math.abs(v - mean)));
    this.n = this.h.map(v => (v - mean) / top);      // full height, centred
    const n0 = this.n[0], n1 = this.n[SAMPLES - 1];
    this.loop = this.n.map((v, i) => v - lerp(n0, n1, i / (SAMPLES - 1))); // ends meet
  }
  H(u) { return held(this.h, u); }
  N(u) { return held(this.n, u); }
  R(u) { return at(this.loop, u); }
  encode() {
    return btoa(String.fromCharCode(...this.points.map(v => Math.round((v + 1) * 127.5))))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  static decode(text) {
    try {
      const raw = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
      if (raw.length !== POINTS) return null;
      return new Line([...raw].map(c => c.charCodeAt(0) / 127.5 - 1));
    } catch { return null; }
  }
  // The whole gesture, scaled to fit between the two voices. Peaks stay peaks.
  settled() {
    const hi = Math.max(...this.points), lo = Math.min(...this.points), k = Math.min(1, 1.9 / Math.max(0.001, hi - lo)), mid = (hi + lo) / 2;
    const shift = clamp(mid * k, -0.95 + (hi - lo) / 2 * k, 0.95 - (hi - lo) / 2 * k);
    return this.points.map(v => (v - mid) * k + shift);
  }
  static invent(seed = Math.random() * 1e9, rough = 1) {
    const r = seeded(seed), a = [], rest = 0.12 + r() * 0.3, peak = 0.3 + r() * 0.45;
    const waves = Array.from({ length: 5 }, (_, i) => [i + 1 + r(), r() * TAU, (0.5 + r() * 0.5) / (i + 1.4) * (i > 2 ? rough : 1)]);
    let walk = 0;
    for (let i = 0; i < POINTS; i++) {
      const u = i / (POINTS - 1);
      walk = walk * 0.85 + (r() - 0.5) * 0.27 * rough;
      let v = waves.reduce((s, [f, p, g]) => s + Math.sin(u * TAU * f + p) * g, 0) * 0.42;
      v += Math.exp(-(((u - peak) / 0.08) ** 2)) * 0.75 + walk;
      a.push(v * Math.min(1, u / rest, (1 - u) / 0.14));
    }
    const top = Math.max(...a.map(Math.abs)); // scaled like a drawn line, never clipped
    return new Line(top > 0.92 ? a.map(v => v / top * 0.92) : a);
  }
}

// Where each form sits for a given screen shape. x runs -A..A, y runs -1..1 upward.
export function layout(A, vh) {
  const tall = A <= 1.1, low = vh < 560, room = A - 310 / vh; // room leaves a long title inside the screen
  const g = tall ? {
    base: -0.02, hz1: 0.12,
    ring: [0, 0.23, Math.min(0.42, A * 0.78)], hz2: -0.20,
    bolt: A * 0.66, sway: 0.09, spread: 0.55, shore: 0.17, shaft: [A * 0.25, -0.05],
    hz5: -0.02, hz6: 0.30, river: A * 0.42, riverX: A * 0.60,
    well: [0, 0.34, A * 0.86], fan: [0, 0.02, 0.29, A * 0.58], fanR: [A * 1.6, 0.95],
    face: [A * 0.05, 0.28, A * 0.88],
  } : {
    base: -0.13, hz1: -0.02,
    ring: [0, 0.18, 0.56], hz2: -0.50,
    bolt: Math.min(0.5, A * 0.34), sway: 0.16, spread: 1, shore: 0.46, shaft: [-0.15, 0.05],
    hz5: -0.06, hz6: 0.26, river: 0.5, riverX: 0,
    well: [0, 0.06, 0.64], fan: [0, -0.40, 0.14, 0.38], fanR: [Math.min(1.5, A * 0.9), 1.12],
    face: [Math.min(0.75, A * 0.45), 0.02, 0.86],
  };
  if (low && !tall) { g.ring = [0, 0.27, 0.47]; g.hz2 = -0.42; g.well = [0, 0.08, 0.50]; g.rim = 0.60; g.hz6 = 0.38; g.fan = [0, -0.44, 0.06, 0.34]; g.fanR = [g.fanR[0], 1.02]; }
  return { A, tall, room, rim: 0.78, ...g };
}

export const forms = {
  bolt(line, g, v) { return [g.bolt + line.N(v) * g.sway + jag(v) * g.sway * 0.62, lerp(1.08, -1.02, v)]; },
  river(line, g, u) {
    const z = 1 / lerp(0.04, 1.42, u ** 1.3);
    const soft = [-0.05, -0.025, 0, 0.025, 0.05].reduce((s, d) => s + line.N(u + d), 0) / 5;
    return [(soft * 0.55 + Math.sin(u * 8.5) * 0.45) * g.river * u * (1.25 - 0.55 * u) + g.riverX * u, g.hz6 - 0.95 / z];
  },
};

// Points beside which the song titles stand on wide screens: [x, y, side].
export function anchors(k, line, g) {
  const polar = (c, rx, ry, a) => [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry, Math.abs(Math.cos(a)) < 0.2 ? 0 : Math.sign(Math.cos(a))];
  if (k === 2) return [155, 25, 205, -25].map(d => {
    const a = d * Math.PI / 180;
    return polar(g.ring, g.ring[2] * 1.62, g.ring[2] * 1.2, a);
  });
  if (k === 3) return (g.tall ? [0.33, 0.46, 0.59, 0.71] : [0.24, 0.42, 0.60, 0.78]).map((v, i) => { const p = forms.bolt(line, g, v); return g.tall ? [-g.A * 0.89, lerp(...g.rows3, i / 3), 1] : [p[0] + 0.36 + 0.05 * i, p[1], 1]; });
  if (k === 4) return [0, 1, 2, 3, 4].map(i => g.tall ? [-g.A * 0.84 + i * g.A * 0.14, lerp(...g.rows4, i / 4), 1] : [0.42 + i * 0.11, 0.5 - i * 0.24, 1]);
  if (k === 5) return [0, 1, 2, 3].map(i => [lerp(-g.A * 0.76, g.A * 0.68, i / 3), g.hz5 - 0.12, 0]);
  if (k === 6) return [0.30, 0.43, 0.54, 0.64, 0.73].map((u, i) => { if (g.tall) return [-g.A * 0.89, lerp(...g.rows6, i / 4), 1]; const p = forms.river(line, g, u); return [p[0] + 0.09 + u * 0.24, p[1], 1]; });
  if (k === 7) return Array.from({ length: 11 }, (_, i) => polar(g.well, Math.min(1.02, g.A * .62, g.room), g.rim, Math.PI / 2 - i * TAU / 11));
  if (k === 8) return Array.from({ length: 11 }, (_, i) => polar(g.fan, Math.min(g.fanR[0] * 0.76, g.room), g.fanR[1], Math.PI - (0.05 + 0.09 * i) * Math.PI));
  return [];
}

// Seven printed figures, each made only from the visitor's line. Unit square, y up.
export function figure(k, line) {
  const out = [], M = 140, r = seeded(k * 97 + 5);
  const add = (fn, w, o) => out.push({ w, o, p: Array.from({ length: M + 1 }, (_, i) => fn(i / M)) });
  const ring = (cx, cy, R, amp, w, o, turn = 0) => add(u => {
    const q = R * (1 + line.R(u + turn) * amp), a = u * TAU + Math.PI / 2; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  }, w, o);
  if (k === 1) for (let i = 0; i < 26; i++) {
    const z = 1 / lerp(0.06, 1, (i / 25) ** 1.3);
    add(u => [u * 2 - 1, 0.35 - 1.15 / z + line.R((u - 0.5) * z + 0.5 + i * 0.03) * 0.3 / z], i === 25 ? 2 : 0.6, i === 25 ? 1 : 0.6);
  }
  if (k === 2) { for (let i = 0; i < 9; i++) ring(0, 0, 0.72 + i * 0.022, 0.12 + i * 0.012, 0.5, 0.5); ring(0, 0, 0.7, 0.12, 2, 1); }
  if (k === 3) {
    const t = v => [line.N(v) * 0.3 + jag(v) * 0.18, 1 - 2 * v];
    for (let i = 0; i < 24; i++) {
      const b = 0.05 + 0.8 * r(), s = r() < 0.5 ? -1 : 1, L = 0.12 + 0.3 * r(), sp = 0.7 + r(), c = t(b), ph = r();
      add(u => { const d = u * L; return [c[0] + s * d * sp * 1.3 + (jag(u * 0.5 + ph) - jag(ph)) * 0.12, c[1] - d * 1.5]; }, 0.7, 0.65);
    }
    add(t, 2, 1);
  }
  if (k === 4) for (let i = 0; i < 30; i++) {
    const a0 = i / 30 * TAU, m = i === 0;
    add(u => { const z = Math.exp(u * 3.2) * 1.15, a = a0 + u * 4.5, q = (1 + line.R(a / TAU) * 0.35) / z; return [Math.cos(a) * q, Math.sin(a) * q]; }, m ? 2 : 0.6, m ? 1 : 0.55);
  }
  if (k === 5) { // a level horizon, still water, then the ground: their line, and the strata under it
    add(u => [u * 2 - 1, 0.42], 1.4, 0.9);
    for (let i = 1; i < 6; i++) add(u => [u * 2 - 1, 0.42 - 0.02 * i * i], 0.5, 0.4);
    for (let i = 1; i < 14; i++) { const d = i / 14; add(u => [u * 2 - 1, -0.42 + line.N(u) * 0.26 * (1 - d * 0.8) - d * d * 0.5 - d * 0.06], 0.5, 0.6 * (1 - d * 0.7)); }
    add(u => [u * 2 - 1, -0.42 + line.N(u) * 0.26], 2, 1);
  }
  if (k === 6) for (let i = 0; i < 15; i++) {
    const s = i / 14 - 0.5;
    add(u => { const z = 1 / lerp(0.05, 1, u ** 1.3); return [(line.N(u) * 0.6 + Math.sin(u * 8.5) * 0.4) * u * (1.4 - 0.7 * u) + s * 0.6 / z, 0.8 - 1.75 / z]; }, i === 7 ? 2 : 0.6, i === 7 ? 1 : 0.6);
  }
  if (k === 7) for (let i = 0; i < 11; i++) ring(0, -0.77 * (1 - 0.6 ** i), 0.94 * 0.6 ** i, 0.13, i ? 0.9 : 2, i ? 0.75 : 1, i * 0.09);
  if (k === 8) {
    for (let i = 0; i < 60; i++) { const a = Math.PI * i / 59, L = 1.25 * (0.72 + line.N(i / 59) * 0.28); out.push({ w: 0.6, o: 0.6, p: [[Math.cos(a) * 0.14, -0.62 + Math.sin(a) * 0.14], [Math.cos(a) * L * .8, -0.62 + Math.sin(a) * L]] }); }
    ring(0, 0.1, 0.42, 0.10, 2, 1);
  }
  if (k === 9) { for (let i = 1; i < 12; i++) { const d = i / 12; add(u => { const f = face(u); return [f[0] - d * 0.55 * (0.6 + 0.4 * Math.sin(u * Math.PI)), f[1] * (1 - d * 0.25)]; }, 0.5, 0.6 * (1 - d)); } add(face, 2, 1); }
  return out;
}
export function face(u) {
  const f = clamp(u, 0, 0.9999) * (FACE.length - 1), a = Math.floor(f), b = Math.min(FACE.length - 1, a + 1);
  return [lerp(FACE[a][0], FACE[b][0], f - a), lerp(FACE[a][1], FACE[b][1], f - a)];
}
