/* The arc: scroll-driven rip, descent veils, constellation, dissolving Wave. */
(function () {
  "use strict";

  var html = document.documentElement;
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduce = motion.matches;
  motion.addEventListener("change", function () {
    reduce = motion.matches;
    frame();
  });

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
    var descent = reduce ? 1 : clamp01(sy / (vh * 0.7));
    var ease = descent * descent * (3 - 2 * descent);
    html.style.setProperty("--rip", (0.3 + 0.7 * ease).toFixed(4));
    // A reversible glint at the point of greatest tension.
    html.style.setProperty("--ignition", (4 * ease * (1 - ease)).toFixed(4));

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
      symbols.forEach(function (s, i) { s.classList.toggle("lit", i < passed); });
      var nav = document.querySelector(".symbols");
      if (nav) nav.classList.toggle("complete", passed >= albums.length);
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
  if (window.ResizeObserver) {
    var layoutObserver = new ResizeObserver(function () {
      measure();
      onScroll();
    });
    albums.forEach(function (album) { layoutObserver.observe(album); });
    if (wave) layoutObserver.observe(wave);
  }
  measure(); frame();

  var closing = document.querySelector(".return-body");
  if (window.IntersectionObserver) {
    var closingObserver = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      closing.classList.add("settled");
      closingObserver.disconnect();
    }, { threshold: 0.45 });
    closingObserver.observe(closing);
  } else {
    closing.classList.add("settled");
  }
})();
