/* Aura layer: makes the painted background itself alive.
   - Loads assets/bg-top.webp and assets/bg-bottom.webp (if present), extracts
     their gold-crack pixels into additive masks, and animates them: the whole
     crack network breathes, and bright glints travel across it.
   - Drifting fog layers over everything.
   Degrades gracefully: missing images -> fog only. Honors reduced motion. */
(function () {
  "use strict";

  var canvas = document.getElementById("aura");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) { canvas.remove(); return; }

  var DPR = Math.min(window.devicePixelRatio || 1, navigator.deviceMemory<=4 || innerWidth<600 ? 1 : 1.5);
  var W = 0, H = 0, docH = 1;

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ── background plates ──────────────────────────────────────────────── */
  /* each: {img, mask (canvas of gold pixels), h (layout px), docY, anchors[], phase} */
  var plates = [];

  function buildMask(img, layoutW) {
    var h = Math.round(layoutW * img.naturalHeight / img.naturalWidth);
    var src = document.createElement("canvas");
    src.width = layoutW; src.height = h;
    var sc = src.getContext("2d", { willReadFrequently: true });
    sc.drawImage(img, 0, 0, layoutW, h);
    var data;
    try { data = sc.getImageData(0, 0, layoutW, h); }
    catch (e) { return null; } /* tainted (file:// in some browsers) */
    var px = data.data;
    var anchors = [];
    for (var i = 0; i < px.length; i += 4) {
      var r = px[i], g = px[i + 1], b = px[i + 2];
      /* gold = warm + brighter than the stone (painting's cracks are fine) */
      if (r > 95 && r > b + 24 && g > b + 6 && r + g > 195) {
        var strength = Math.min((r - 80) / 165, 1);
        px[i + 3] = Math.round(strength * 255);
        if (Math.random() < 0.0022) {
          anchors.push([(i / 4) % layoutW, Math.floor(i / 4 / layoutW)]);
        }
      } else {
        px[i + 3] = 0;
      }
    }
    sc.putImageData(data, 0, 0);
    return { canvas: src, h: h, anchors: anchors };
  }

  function plateEl(place) {
    return document.querySelector(place === "top" ? ".bg-plate.top" : ".bg-plate.bottom");
  }

  function plateUrl(place) {
    var el = plateEl(place);
    if (el) {
      var bg = window.getComputedStyle(el).backgroundImage;
      var m = bg && bg.match(/url\(["']?([^"')]+)["']?\)/);
      if (m) return m[1];
    }
    return place === "top" ? "assets/bg-top.webp" : "assets/bg-bottom.webp";
  }

  function loadPlate(srcUrl, place) {
    var img = new Image();
    img.onload = function () {
      var m = buildMask(img, W);
      if (!m || m.anchors.length < 4) return;
      plates.push({
        mask: m.canvas, h: m.h, anchors: m.anchors, place: place,
        phase: rand(0, Math.PI * 2), img: img
      });
    };
    img.onerror = function () {};
    img.src = srcUrl;
  }

  function plateDocY(p) {
    var el = plateEl(p.place);
    if (el) return el.getBoundingClientRect().top + (window.scrollY || 0);
    return p.place === "top" ? 0 : Math.max(docH - p.h, 0);
  }

  /* ── glints traveling on painted cracks ─────────────────────────────── */
  var glints = []; /* {plate, x, y, r, t, dur} */
  var glintBuf = document.createElement("canvas");
  glintBuf.width = glintBuf.height = 200;
  var gb = glintBuf.getContext("2d");

  function spawnGlint() {
    if (!plates.length) return;
    /* prefer plates currently on screen */
    var vis = plates.filter(function (p) {
      var y = plateDocY(p) - scrollY;
      return y < H && y + p.h > 0;
    });
    if (!vis.length) return;
    var p = vis[(Math.random() * vis.length) | 0];
    var a = p.anchors[(Math.random() * p.anchors.length) | 0];
    glints.push({ plate: p, x: a[0], y: a[1], r: rand(40, 90), t: 0, dur: rand(2.2, 4.5) });
  }

  function drawGlint(g) {
    var p = g.plate;
    var sy = plateDocY(p) - scrollY;
    var yOnScreen = sy + g.y;
    if (yOnScreen < -120 || yOnScreen > H + 120) return;
    var fade = Math.sin(Math.PI * (g.t / g.dur));
    var size = 200;
    var half = size / 2;
    gb.clearRect(0, 0, size, size);
    gb.globalCompositeOperation = "source-over";
    /* crop of the crack mask around the glint */
    gb.drawImage(p.mask, g.x - half, g.y - half, size, size, 0, 0, size, size);
    /* keep only where the radial light hits the crack */
    gb.globalCompositeOperation = "source-in";
    var grad = gb.createRadialGradient(half, half, 0, half, half, g.r);
    grad.addColorStop(0, "rgba(255,238,190," + (0.95 * fade).toFixed(3) + ")");
    grad.addColorStop(0.55, "rgba(240,180,90," + (0.5 * fade).toFixed(3) + ")");
    grad.addColorStop(1, "rgba(240,180,90,0)");
    gb.fillStyle = grad;
    gb.fillRect(0, 0, size, size);
    ctx.drawImage(glintBuf, g.x - half, yOnScreen - half);
  }

  /* ── fog ────────────────────────────────────────────────────────────── */
  var fogSprite = null;
  var fogs = []; /* {x, y(doc), vx, vy, s, a, tw} */

  function buildFogSprite() {
    var s = 320;
    var c = document.createElement("canvas");
    c.width = c.height = s;
    var cc = c.getContext("2d");
    cc.filter = "blur(26px)";
    for (var i = 0; i < 34; i++) {
      var x = rand(60, s - 60), y = rand(60, s - 60), r = rand(20, 70);
      var g = cc.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(216,198,170,0.16)");
      g.addColorStop(1, "rgba(216,198,170,0)");
      cc.fillStyle = g;
      cc.beginPath();
      cc.arc(x, y, r, 0, Math.PI * 2);
      cc.fill();
    }
    fogSprite = c;
  }

  function seedFog() {
    fogs = [];
    var n = Math.max(9, Math.round(docH / 650));
    for (var i = 0; i < n; i++) {
      fogs.push({
        x: rand(-160, W),
        y: rand(0, docH),
        vx: rand(3, 9) * (Math.random() < 0.5 ? -1 : 1),
        vy: rand(-2, 2),
        s: rand(2.2, 4.8),
        a: rand(0.28, 0.6),
        tw: rand(0, Math.PI * 2)
      });
    }
  }

  /* ── loop ───────────────────────────────────────────────────────────── */
  var scrollY = 0, last = 0;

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

    /* breathing crack network: redraw the plate's gold mask additively */
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < plates.length; i++) {
      var p = plates[i];
      var y = plateDocY(p) - scrollY;
      if (y > H || y + p.h < 0) continue;
      ctx.globalAlpha = 0.10 + 0.09 * Math.sin(t * 0.35 + p.phase);
      ctx.drawImage(p.mask, 0, y);
    }
    ctx.globalAlpha = 1;

    /* glints */
    if (Math.random() < dt * 1.6 && glints.length < 7) spawnGlint();
    for (var g = glints.length - 1; g >= 0; g--) {
      var gl = glints[g];
      gl.t += dt;
      if (gl.t >= gl.dur) { glints.splice(g, 1); continue; }
      drawGlint(gl);
    }

    /* fog */
    ctx.globalCompositeOperation = "screen";
    if (fogSprite) {
      for (var f = 0; f < fogs.length; f++) {
        var fo = fogs[f];
        fo.x += fo.vx * dt;
        fo.y += fo.vy * dt;
        var size = 320 * fo.s;
        if (fo.x < -size) fo.x = W;
        if (fo.x > W + size) fo.x = -size;
        var fy = fo.y - scrollY * 0.92; /* slight parallax: fog is nearer */
        if (fy < -size || fy > H + size) continue;
        ctx.globalAlpha = fo.a * (0.65 + 0.35 * Math.sin(t * 0.22 + fo.tw));
        ctx.drawImage(fogSprite, fo.x - size / 2, fy - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    schedule();
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    docH = Math.max(document.documentElement.scrollHeight, H);
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    plates = [];
    glints = [];
    loadPlate(plateUrl("top"), "top");
    loadPlate(plateUrl("bottom"), "bottom");
    seedFog();
  }

  window.addEventListener("resize", function () {
    clearTimeout(resize._t);
    resize._t = setTimeout(resize, 220);
  });
  window.addEventListener("scroll", function () {
    scrollY = window.scrollY || 0;
  }, { passive: true });

  buildFogSprite();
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
