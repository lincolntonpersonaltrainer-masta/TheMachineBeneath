/* The arc: scroll-driven rip, descent veils, constellation, dissolving Wave. */
(function () {
  "use strict";

  var html = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var albums = Array.prototype.slice.call(document.querySelectorAll(".album"));
  var symbols = Array.prototype.slice.call(document.querySelectorAll(".symbols a"));
  var footer = document.querySelector(".site-footer");
  var wave = document.getElementById("waveStage");

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* piecewise-linear lookup: keys = [[docY, dark, warm], ...] sorted by docY */
  function lookup(keys, y) {
    if (y <= keys[0][0]) return keys[0];
    for (var i = 1; i < keys.length; i++) {
      if (y <= keys[i][0]) {
        var a = keys[i - 1], b = keys[i];
        var t = (y - a[0]) / Math.max(1, b[0] - a[0]);
        return [y, lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
      }
    }
    return keys[keys.length - 1];
  }

  var keys = [];
  function measure() {
    var sy = window.scrollY || 0;
    function mid(el) { var r = el.getBoundingClientRect(); return sy + r.top + r.height / 2; }
    function top(el) { var r = el.getBoundingClientRect(); return sy + r.top; }
    if (albums.length < 7 || !footer) { keys = []; return; }
    keys = [
      [top(albums[0]) - window.innerHeight * 0.4, 0, 0],   /* Being / Fullness: clear */
      [mid(albums[1]), 0.3, 0],                             /* Becoming */
      [mid(albums[2]), 0.85, 0],                            /* The Fall: near black */
      [mid(albums[3]), 0.55, 0.12],                         /* Holding: the ground holds */
      [mid(albums[4]), 0.2, 0.4],                           /* Return: warmth answers */
      [mid(albums[5]), 0.05, 0.65],                         /* Ceremony Vol. 1 */
      [mid(albums[6]), 0.0, 0.8],                           /* Ceremony Vol. 2 */
      [top(footer) + 200, 0, 1]
    ];
  }

  /* step 5: the world around each movement responds; the art never moves */
  function react(a, i) {
    a.classList.add("react");
    if (i === 5 || i === 6) {
      var layer = document.querySelector("#waveStage .crack-layer");
      if (layer) layer.classList.add(i === 5 ? "heal-1" : "heal-2");
    }
  }
  function seedFx() {
    albums.forEach(function (a, i) {
      if (a.querySelector(".stone-fx")) return;
      var fx = document.createElement("div");
      fx.className = "stone-fx";
      fx.setAttribute("aria-hidden", "true");
      if (i === 1) {
        /* Becoming: one branching pulse down a fissure right of the player */
        fx.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="xMaxYMid slice">' +
          '<path class="b1" d="M 83.0 30.0 L 83.6 32.9 L 84.3 35.8 L 84.3 38.4 L 82.2 40.5 L 85.4 43.3 L 85.4 45.3 L 84.2 48.1 L 84.6 51.1 L 83.1 53.3 L 84.2 56.8 L 85.9 58.4 L 86.2 61.0 L 85.8 63.6 L 84.0 67.2 L 84.9 69.0 L 86.0 72.0"/>' +
          '<path class="b2" d="M 84.2 41.0 L 86.0 42.6 L 85.8 44.0 L 87.2 45.1 L 87.5 46.7 L 89.4 48.0 L 90.0 49.0"/>' +
          '<path class="b3" d="M 85.3 58.0 L 85.1 59.2 L 83.3 60.4 L 82.0 61.7 L 81.4 63.4 L 80.0 64.8 L 80.0 66.0"/></svg>';
      }
      if (i === 5 || i === 6) {
        /* Ceremony: pale veins knit across the stone around the movement */
        var seedv = i === 5 ? 11 : 23, k = seedv, R = function () { k = (k * 1664525 + 1013904223) >>> 0; return k / 4294967296; };
        var paths = "";
        for (var n = 0; n < (i === 5 ? 4 : 5); n++) {
          var x = 8 + R() * 84, y = 6 + R() * 30, dd = "M " + x.toFixed(1) + " " + y.toFixed(1);
          for (var m = 0; m < 9; m++) { x += (R() - 0.5) * 14; y += 5 + R() * 6; dd += " L " + x.toFixed(1) + " " + y.toFixed(1); }
          paths += '<path d="' + dd + '"/>';
        }
        fx.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + paths + "</svg>";
      }
      a.appendChild(fx);
    });
  }
  seedFx();

  var lit = 0;
  function frame() {
    var sy = window.scrollY || 0;
    var vh = window.innerHeight || 1;

    /* 1. the rip opens across the first 70% of a screen of scrolling */
    var rip = reduce ? 1 : 0.3 + 0.7 * clamp01(sy / (vh * 0.7));
    html.style.setProperty("--rip", rip.toFixed(4));

    /* 2. veils follow the viewport centre through the albums */
    if (keys.length) {
      var v = lookup(keys, sy + vh * 0.5);
      html.style.setProperty("--veil-dark", v[1].toFixed(3));
      html.style.setProperty("--veil-warm", v[2].toFixed(3));
    }

    /* 3. constellation: a stage is passed once its head crosses 60% of the screen */
    var passed = 0;
    albums.forEach(function (a, i) {
      var r = a.getBoundingClientRect();
      if (r.top < vh * 0.6) {
        passed = i + 1;
        if (!a.classList.contains("passed")) {
          a.classList.add("passed");
          /* the stone answers a beat later, once */
          if (!reduce) setTimeout(function () { react(a, i); }, 1600);
        }
      }
    });
    if (passed !== lit) {
      lit = passed;
      var symAlbum = [1, 1, 2, 3, 4, 5];
      symbols.forEach(function (s, i) { s.classList.toggle("lit", symAlbum[i] <= passed); });
      var nav = document.querySelector(".symbols");
      if (nav) nav.classList.toggle("complete", passed >= 5);
    }
    if (albums.length) {
      var first = albums[0].getBoundingClientRect(), last = albums[albums.length - 1].getBoundingClientRect();
      var span = Math.max(1, last.bottom - first.top);
      html.style.setProperty("--spine", clamp01((vh * 0.6 - first.top) / span).toFixed(4));
    }
  }

  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; frame(); });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measure(); frame(); });
  /* lyrics panels change the page height; re-measure after they animate */
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-toggle]")) setTimeout(function () { measure(); frame(); }, 700);
  });
  setTimeout(function () { measure(); frame(); }, 300);
  setTimeout(function () { measure(); frame(); }, 2500);
  measure(); frame();

  /* Listen: flare the embers while the paper opens */
  var listen = document.getElementById("listenLink");
  if (listen) {
    listen.addEventListener("click", function () {
      html.classList.add("opening");
      setTimeout(function () { html.classList.remove("opening"); }, 2800);
    });
  }

  /* return to the beginning */
  var back = document.getElementById("beginAgain");
  if (back) {
    back.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* 5. the Wave dissolves into embers and re-forms */
  var face = document.querySelector(".who-face");
  var host = document.querySelector(".who-toggle");
  if (!face || !host || reduce) return;

  var cv = document.createElement("canvas");
  cv.className = "who-embers";
  cv.setAttribute("aria-hidden", "true");
  host.appendChild(cv);
  var ctx = cv.getContext("2d");
  var parts = [], W = 0, H = 0, ready = false, visible = false, t0 = performance.now();
  var CYCLE = 16000;

  function sample() {
    var w = face.clientWidth || 132, h = face.clientHeight || 132;
    if (!w || !h) return;
    W = w; H = h;
    cv.width = Math.round(w * (window.devicePixelRatio || 1));
    cv.height = Math.round(h * (window.devicePixelRatio || 1));
    ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    var off = document.createElement("canvas");
    var S = 96;
    off.width = S; off.height = S;
    var oc = off.getContext("2d");
    try {
      oc.drawImage(face, 0, 0, S, S);
      var d = oc.getImageData(0, 0, S, S).data;
    } catch (err) { return; }
    parts = [];
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var i = (y * S + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      var lum = 0.3 * r + 0.59 * g + 0.11 * b;
      if (lum < 46) continue;
      if (Math.random() > (lum > 120 ? 0.9 : 0.35)) continue;
      var warm = r - b;
      parts.push({
        x: (x + 0.5) / S * w, y: (y + 0.5) / S * h,
        r: lum > 140 ? 1.4 : 1.0,
        col: warm > 40 ? "rgba(236,196,104," : "rgba(214,196,170,",
        a: Math.min(1, lum / 160),
        dx: (Math.random() - 0.5) * 2, dy: -(0.4 + Math.random()),
        ph: Math.random() * Math.PI * 2, sp: 0.6 + Math.random() * 0.8
      });
    }
    ready = parts.length > 0;
  }

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function draw(now) {
    if (!visible || !ready) return;
    var t = ((now - t0) % CYCLE) / CYCLE;
    /* formed 0-0.32, dissolving 0.32-0.58, drifting 0.58-0.7, re-forming 0.7-0.98 */
    var dis = t < 0.32 ? 0 : t < 0.58 ? ease((t - 0.32) / 0.26) : t < 0.7 ? 1 : t < 0.98 ? 1 - ease((t - 0.7) / 0.28) : 0;
    face.style.opacity = (1 - 0.82 * dis).toFixed(3);
    ctx.clearRect(0, 0, W, H);
    if (dis <= 0.001) return;
    var amp = 42 * dis;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var wob = Math.sin(now / 900 * p.sp + p.ph);
      var px = p.x + p.dx * amp * 0.8 + wob * 5 * dis;
      var py = p.y + p.dy * amp * 1.3 + Math.cos(now / 1100 * p.sp + p.ph) * 3 * dis;
      var alpha = p.a * (0.25 + 0.75 * dis) * (1 - 0.55 * dis * dis);
      ctx.fillStyle = p.col + alpha.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(px, py, p.r * (0.7 + 0.5 * dis), 0, 6.2832);
      ctx.fill();
    }
  }

  function loop(now) { draw(now); requestAnimationFrame(loop); }

  function start() {
    if (face.complete && face.naturalWidth) sample(); else face.addEventListener("load", sample);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { visible = e.isIntersecting; if (!visible) { ctx.clearRect(0, 0, W, H); face.style.opacity = ""; } }); }, { threshold: 0.05 }).observe(host);
    } else visible = true;
    window.addEventListener("resize", sample);
    requestAnimationFrame(loop);
  }
  start();
})();
