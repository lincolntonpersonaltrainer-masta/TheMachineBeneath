/* Living kintsugi energy field.
   Renders behind content: a branching gold vein network that breathes,
   pulses of light that travel along the veins, and embers drifting up.
   Honors prefers-reduced-motion (static veins, no animation). */
(function () {
  "use strict";

  var canvas = document.getElementById("energy");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var DPR = Math.min(window.devicePixelRatio || 1, navigator.deviceMemory<=4 || innerWidth<600 ? 1 : 1.5);
  var W = 0, H = 0;
  var veins = [];      // each: {pts:[{x,y}], w, base, phase, speed, depth}
  var pulses = [];     // {vein, t, speed, life}
  var embers = [];     // {x, y, vx, vy, r, a, tw}
  var mouse = { x: -9999, y: -9999 };
  var scrollY = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }

  var docH = 1;
  /* Journey palette: white-gold at the top, gold, dim amber through the void,
     dawn orange at the bottom. t in [0,1] down the document. */
  var STOPS = [
    [0.00, 255, 238, 205],
    [0.28, 224, 182, 95],
    [0.62, 150, 112, 58],
    [0.82, 196, 120, 45],
    [1.00, 236, 148, 56]
  ];
  function goldAt(y) {
    var t = Math.min(Math.max(y / docH, 0), 1);
    for (var i = 1; i < STOPS.length; i++) {
      if (t <= STOPS[i][0]) {
        var a = STOPS[i - 1], b = STOPS[i];
        var f = (t - a[0]) / (b[0] - a[0]);
        return [
          Math.round(a[1] + (b[1] - a[1]) * f),
          Math.round(a[2] + (b[2] - a[2]) * f),
          Math.round(a[3] + (b[3] - a[3]) * f)
        ];
      }
    }
    return [STOPS[4][1], STOPS[4][2], STOPS[4][3]];
  }

  /* Build one meandering vein from (x,y) downward/along an angle, with branches. */
  function growVein(x, y, angle, len, width, depth) {
    var pts = [{ x: x, y: y }];
    var a = angle;
    var step = rand(26, 44);
    var n = Math.max(6, Math.round(len / step));
    for (var i = 0; i < n; i++) {
      a += rand(-0.55, 0.55);
      // bias back toward original direction so it keeps flowing
      a += (angle - a) * 0.18;
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      pts.push({ x: x, y: y });
      // occasional branch
      if (depth < 2 && i > 2 && Math.random() < 0.12) {
        growVein(x, y, a + rand(0.5, 1.1) * (Math.random() < 0.5 ? 1 : -1),
          len * rand(0.25, 0.45), width * 0.55, depth + 1);
      }
    }
    var midY = pts[Math.floor(pts.length / 2)].y;
    var rgb = goldAt(midY);
    /* per-segment width jitter so the crack swells and pinches like real
       kintsugi — never a uniform ribbon */
    var jit = [];
    for (var j = 0; j < pts.length; j++) {
      jit.push(0.35 + Math.random() * 1.1);
    }
    veins.push({
      pts: pts,
      w: width,
      jit: jit,
      base: rand(0.16, 0.4),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.15, 0.4),
      depth: depth,
      rgb: rgb[0] + "," + rgb[1] + "," + rgb[2]
    });
  }

  function buildField() {
    veins = [];
    pulses = [];
    docH = Math.max(document.documentElement.scrollHeight, H);
    // Long edge veins flowing down each side + a few crossing the middle,
    // sparser through the center so text stays clean.
    var count = Math.round(docH / 560);
    for (var i = 0; i < count; i++) {
      var side = i % 2 === 0 ? 0 : 1;
      var sx = side === 0 ? rand(-20, W * 0.16) : rand(W * 0.84, W + 20);
      var sy = (docH / count) * i + rand(-120, 120);
      growVein(sx, sy, Math.PI / 2 + rand(-0.4, 0.4), rand(500, 900), rand(0.7, 1.5), 0);
    }
    // cracks descending from the torn header into the dark
    var tearEl = document.getElementById("waveStage");
    var tearY = 0;
    if (tearEl) {
      tearY = tearEl.getBoundingClientRect().top + (window.scrollY || 0);
    }
    for (var k = 0; k < 3; k++) {
      growVein(rand(W * 0.3, W * 0.7), tearY + rand(60, 160), Math.PI / 2 + rand(-0.3, 0.3),
        rand(320, 560), rand(0.5, 0.9), 1);
    }
    // sparse faint mid-field filaments
    for (var j = 0; j < Math.round(docH / 1600); j++) {
      growVein(rand(W * 0.25, W * 0.75), rand(docH * 0.15, docH * 0.95),
        Math.PI / 2 + rand(-0.6, 0.6), rand(180, 340), 0.45, 2);
    }
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildField();
    if (reduced) drawStatic();
  }

  function spawnEmber() {
    embers.push({
      x: rand(0, W),
      y: H + 10 + scrollY,
      vx: rand(-0.08, 0.08),
      vy: rand(-0.25, -0.6),
      r: rand(0.6, 1.9),
      a: rand(0.25, 0.7),
      tw: rand(0, Math.PI * 2)
    });
  }

  function drawVein(v, glow, t) {
    var pts = v.pts;
    var n = pts.length;
    var off = scrollY * par(v);
    var alpha = v.base + 0.16 * Math.sin(t * v.speed + v.phase);
    if (alpha < 0.04) alpha = 0.04;
    /* segment-by-segment: taper from root to a hairline tip, width jittered */
    for (var i = 1; i < n; i++) {
      var taper = 1 - (i / n) * 0.9;
      var w = v.w * taper * v.jit[i];
      if (w < 0.12) continue;
      var segA = alpha * (0.45 + 0.55 * taper);
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y - off);
      ctx.lineTo(pts[i].x, pts[i].y - off);
      if (glow) {
        ctx.lineWidth = w * 7 + 3;
        ctx.strokeStyle = "rgba(" + v.rgb + "," + (segA * 0.12).toFixed(3) + ")";
      } else {
        ctx.lineWidth = w;
        ctx.strokeStyle = "rgba(" + v.rgb + "," + segA.toFixed(3) + ")";
      }
      ctx.stroke();
    }
  }

  /* slight depth parallax: deeper (branch) veins scroll a touch slower */
  function par(v) { return 1 - v.depth * 0.015; }

  function drawPulse(p) {
    var v = p.vein;
    var pts = v.pts;
    var f = p.t * (pts.length - 1);
    var i = Math.floor(f);
    if (i >= pts.length - 1) return;
    var frac = f - i;
    var x = pts[i].x + (pts[i + 1].x - pts[i].x) * frac;
    var y = pts[i].y + (pts[i + 1].y - pts[i].y) * frac - scrollY * par(v);
    if (y < -60 || y > H + 60) return;
    var fade = Math.sin(Math.PI * Math.min(p.t / 0.12, 1)) // ramp in
      * Math.min(1, p.life);
    var g = ctx.createRadialGradient(x, y, 0, x, y, 26);
    g.addColorStop(0, "rgba(255,226,150," + (0.55 * fade).toFixed(3) + ")");
    g.addColorStop(0.35, "rgba(226,170,70," + (0.22 * fade).toFixed(3) + ")");
    g.addColorStop(1, "rgba(226,170,70,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    // bright core
    ctx.fillStyle = "rgba(255,244,210," + (0.85 * fade).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStatic() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < veins.length; i++) {
      drawVein(veins[i], true, 0);
      drawVein(veins[i], false, 0);
    }
  }

  var last = 0;
  let pending=0, nearby=false;
  function schedule(){
    if(nearby && !pending && !document.hidden && !document.querySelector('dialog[open]'))
      pending=requestAnimationFrame(frame);
  }
  function frame(ts) {
    pending=0;
    if(!nearby || document.hidden || document.querySelector('dialog[open]')) return;
    if(ts-last<40){schedule();return;}
    var t = ts / 1000;
    var dt = Math.min((ts - last) / 1000, 0.05);
    last = ts;
    ctx.clearRect(0, 0, W, H);

    // veins (only those near the viewport)
    for (var i = 0; i < veins.length; i++) {
      var v = veins[i];
      var y0 = v.pts[0].y - scrollY, y1 = v.pts[v.pts.length - 1].y - scrollY;
      if (Math.max(y0, y1) < -160 || Math.min(y0, y1) > H + 160) continue;
      drawVein(v, true, t);
      drawVein(v, false, t);
    }

    // mouse warmth: veins glow a little brighter near the cursor
    if (mouse.x > -100) {
      var mg = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 220);
      mg.addColorStop(0, "rgba(200,150,60,0.05)");
      mg.addColorStop(1, "rgba(200,150,60,0)");
      ctx.fillStyle = mg;
      ctx.fillRect(mouse.x - 220, mouse.y - 220, 440, 440);
    }

    // pulses
    if (Math.random() < dt * 0.9 && veins.length) {
      pulses.push({
        vein: veins[(Math.random() * veins.length) | 0],
        t: 0,
        speed: rand(0.06, 0.16),
        life: 1
      });
    }
    for (var p = pulses.length - 1; p >= 0; p--) {
      var pu = pulses[p];
      pu.t += pu.speed * dt * 2.4;
      if (pu.t >= 1) { pulses.splice(p, 1); continue; }
      drawPulse(pu);
    }

    // embers
    if (embers.length < 46 && Math.random() < dt * 14) spawnEmber();
    for (var e = embers.length - 1; e >= 0; e--) {
      var em = embers[e];
      em.x += em.vx + Math.sin(t * 0.7 + em.tw) * 0.12;
      em.y += em.vy;
      var ey = em.y - scrollY;
      if (ey < -20) { embers.splice(e, 1); continue; }
      if (ey > H + 40) continue;
      var twk = 0.55 + 0.45 * Math.sin(t * 2.2 + em.tw);
      ctx.fillStyle = "rgba(238,190,110," + (em.a * twk).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(em.x, ey, em.r, 0, Math.PI * 2);
      ctx.fill();
    }

    schedule();
  }

  window.addEventListener("resize", function () {
    clearTimeout(resize._t);
    resize._t = setTimeout(resize, 180);
  });
  window.addEventListener("scroll", function () {
    scrollY = window.scrollY || 0;
  }, { passive: true });
  window.addEventListener("pointermove", function (ev) {
    mouse.x = ev.clientX;
    mouse.y = ev.clientY;
  }, { passive: true });
  window.addEventListener("pointerleave", function () {
    mouse.x = -9999;
  });

  resize();
  scrollY = window.scrollY || 0;
  if(!reduced){
    new IntersectionObserver(([entry])=>{
      nearby=entry.isIntersecting;
      schedule();
    },{rootMargin:'200px'}).observe(document.querySelector('.world'));
    document.addEventListener('visibilitychange',schedule);
    document.addEventListener('close',schedule,true);
  }
})();
