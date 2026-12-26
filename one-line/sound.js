// Quiet until asked. The visitor's line is read left to right as eight notes, and each movement plays them its own way.
const SCALE = [0, 3, 5, 7, 10];
const STYLE = [ // root Hz, seconds a note, ring time, order, level
  [146.83, 1.6, 3, 'as drawn', .5], [73.42, 2.2, 6, 'as drawn', .6], [146.83, 2.6, 7, 'as drawn', .7], [164.81, .62, 2.2, 'climbing', .5],
  [146.83, .9, 4, 'falling', .6], [65.41, 4.2, 9, 'one note', .8], [146.83, 1.5, 5, 'as drawn', .8], [110, .74, 2.4, 'pairs', .6],
  [146.83, 1.1, 6, 'chords', .6], [73.42, 3, 8, 'as drawn', .5], [146.83, 2.2, 7, 'as drawn', .8],
];
export class Sound {
  constructor() { this.on = false; this.scene = 0; this.step = 0; this.notes = [0, 1, 2, 3, 2, 1, 1, 0]; this.dark = 0; }
  setLine(line) {
    this.notes = Array.from({ length: 8 }, (_, i) => Math.round((line.N((i + .5) / 8) + 1) * 4.5));
  }
  pitch(n, root) { return root * 2 ** ((SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12); }
  open() {
    if (this.ctx) return;
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = c.createGain(); this.master.gain.value = 0;
    this.bed = c.createGain(); this.bed.connect(this.master);
    const limit = c.createDynamicsCompressor(); this.master.connect(limit); limit.connect(c.destination);
    const room = c.createConvolver(), len = c.sampleRate * 4, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
    room.buffer = ir; const wet = c.createGain(); wet.gain.value = .5; room.connect(wet); wet.connect(this.bed); this.room = room;
    // Surf: filtered noise that swells about every eleven seconds.
    const noise = c.createBufferSource(), nb = c.createBuffer(1, c.sampleRate * 6, c.sampleRate), nd = nb.getChannelData(0);
    let b = 0; for (let i = 0; i < nd.length; i++) { b = b * .985 + (Math.random() * 2 - 1) * .08; nd[i] = b; }
    noise.buffer = nb; noise.loop = true; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 420;
    this.surf = c.createGain(); this.surf.gain.value = .3; const swell = c.createOscillator(), depth = c.createGain(); swell.frequency.value = 1 / 11; depth.gain.value = .14;
    swell.connect(depth); depth.connect(this.surf.gain); noise.connect(this.lp); this.lp.connect(this.surf); this.surf.connect(this.bed); noise.start(); swell.start();
    this.drone = [.5, .502, .75].map((m, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = i === 2 ? 'sine' : 'triangle'; o.frequency.value = 146.83 * m; g.gain.value = i === 2 ? .02 : .035; o.connect(g); g.connect(this.bed); o.start(); return [o, m]; });
    this.next = c.currentTime + .3; this.timer = setInterval(() => this.tick(), 120);
  }
  async toggle(v = !this.on) {
    this.open(); this.on = v; const c = this.ctx; if (v) await c.resume();
    this.next = c.currentTime + .1; this.master.gain.setTargetAtTime(v ? .8 : 0, c.currentTime, v ? .8 : .15);
    if (!v) setTimeout(() => { if (!this.on && !this.song) c.suspend(); }, 900);
  }
  duck(v) { if (this.ctx) { this.song = v; this.bed.gain.setTargetAtTime(v ? 0 : 1, this.ctx.currentTime, .6); } }
  setScene(s, dark) {
    this.dark = dark; const n = Math.round(s); if (n === this.scene && this.ctx) { this.quiet(); return; }
    this.scene = n; this.step = 0; if (!this.ctx) return;
    const root = STYLE[n][0]; this.drone.forEach(([o, m]) => o.frequency.setTargetAtTime(Math.min(root, 160) * m, this.ctx.currentTime, 1.5));
    this.lp.frequency.setTargetAtTime([500, 700, 300, 900, 1500, 260, 800, 240, 600, 280, 420][n], this.ctx.currentTime, 1.5); this.quiet();
  }
  quiet() { if (this.on && this.ctx) this.master.gain.setTargetAtTime(.8 * (1 - this.dark), this.ctx.currentTime, .25); }
  ping(f, t, ring, level, pan = 0) {
    const c = this.ctx, g = c.createGain(), p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.bed); p.connect(this.room);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level * .16, t + .025); g.gain.exponentialRampToValueAtTime(.0001, t + ring);
    for (const [m, a] of [[1, 1], [2.003, .28], [2.71, .10]]) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f * m; q.gain.value = a; o.connect(q); q.connect(g); o.start(t); o.stop(t + ring); }
  }
  tick() {
    if (!this.on || this.song || this.ctx.state !== 'running') return;
    const [root, gap, ring, order, level] = STYLE[this.scene];
    if (this.next < this.ctx.currentTime - 1) this.next = this.ctx.currentTime;
    while (this.next < this.ctx.currentTime + .3) {
      const i = this.step++, n = this.notes, k = i % 8, pan = (k / 7 * 2 - 1) * .7, t = this.next;
      if (order === 'as drawn') { if (i % 10 < 8) this.ping(this.pitch(n[i % 10], root), t, ring, level, (i % 10 / 7 * 2 - 1) * .7); }
      if (order === 'climbing') this.ping(this.pitch(n[k] + (i >> 3) % 3 * 2, root), t, ring, level * (.6 + .4 * (k % 2 ? 0 : 1)), pan);
      if (order === 'falling') this.ping(this.pitch(n[7 - k] - (i % 24 >> 2), root) * 2 ** (-(i % 24) / 48), t, ring, level, -pan);
      if (order === 'one note') { this.ping(this.pitch(n[0] % 3, root), t, ring, level); this.ping(this.pitch(n[0] % 3, root) * 1.5, t + .06, ring * .7, level * .4); }
      if (order === 'pairs') { this.ping(root / 2, t, .5, k % 2 ? .4 : 1); if (k % 4 < 3) this.ping(this.pitch(n[k], root), t, ring, level * .7, pan); }
      if (order === 'chords' && k % 2 === 0) [0, 2, 4].forEach((d, j) => this.ping(this.pitch(n[k] + d, root), t + j * .07, ring, level * .55, (j - 1) * .5));
      this.next += gap;
    }
  }
  draw(v) { // while the pen moves
    if (!this.on || !this.ctx) return; const t = this.ctx.currentTime; if (t < (this.penAt || 0)) return; this.penAt = t + .09;
    this.ping(this.pitch(Math.round((v + 1) * 4.5), 146.83), t, 1.4, .6);
  }
  attach(audio) {
    this.open(); if (this.analyser) return; const c = this.ctx, s = c.createMediaElementSource(audio); this.analyser = c.createAnalyser(); this.analyser.fftSize = 2048; this.analyser.smoothingTimeConstant = 0;
    s.connect(this.analyser); this.analyser.connect(c.destination); this.buf = new Float32Array(2048);
  }
  wave() { if (!this.analyser) return null; this.analyser.getFloatTimeDomainData(this.buf); return this.buf; }
}
