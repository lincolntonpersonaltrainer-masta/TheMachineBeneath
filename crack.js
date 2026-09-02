/* One surviving crack: built from the live layout so it always passes the
   same landmarks whatever the viewport or open lyrics panels do. */
(function () {
  "use strict";

  var html = document.documentElement;
  var wave = document.getElementById("waveStage");
  var ret = document.getElementById("return");
  if (!wave) return;

  var albums = Array.prototype.slice.call(document.querySelectorAll(".album"));
  var footer = document.querySelector(".site-footer");
  var NS = "http://www.w3.org/2000/svg";

  /* deterministic wobble so the crack is the same crack on every visit */
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function makeLayer(host) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "crack-layer");
    svg.setAttribute("aria-hidden", "true");
    ["crack-glow", "crack-main", "crack-branch"].forEach(function (c) {
      var p = document.createElementNS(NS, "path");
      p.setAttribute("class", c);
      if (c === "crack-main") p.setAttribute("pathLength", "1");
      svg.appendChild(p);
    });
    host.appendChild(svg);
    return svg;
  }

  var waveLayer = makeLayer(wave);
  var retLayer = ret ? makeLayer(ret) : null;

  function docRect(el) {
    var r = el.getBoundingClientRect(), sy = window.scrollY || 0, sx = window.scrollX || 0;
    return { top: r.top + sy, bottom: r.bottom + sy, left: r.left + sx, right: r.right + sx, w: r.width, h: r.height };
  }

  /* landmarks in document space: where the crack must pass */
  function waypoints() {
    var W = html.clientWidth;
    var wv = docRect(wave);
    var pts = [];
    var rand = rng(7);
    var wob = function (amt) { return (rand() - 0.5) * amt; };

    /* enters the stone from under the paper, right of centre */
    pts.push([W * 0.56 + wob(20), wv.top + 10]);
    var hero = document.querySelector(".hero");
    if (hero) { var hr = docRect(hero); pts.push([W * 0.6 + wob(30), hr.bottom - 40]); }

    albums.forEach(function (a, i) {
      var ar = docRect(a);
      var play = a.querySelector(".play-col");
      var tracks = a.querySelector(".tracks-col");
      var x;
      if (play && tracks && window.innerWidth > 980) {
        var pr = docRect(play), tr = docRect(tracks);
        /* the gutter between the words and the player */
        x = (tr.right + pr.left) / 2 + wob(24);
      } else {
        x = W * 0.86 + wob(30);
      }
      /* the Fall pulls the crack toward the centre; Return sends it back out */
      if (i === 2) x -= (x - W * 0.5) * 0.35;
      pts.push([x + wob(10), ar.top + ar.h * 0.22 + wob(30)]);
      pts.push([x + wob(40), ar.top + ar.h * 0.7 + wob(30)]);
    });

    if (footer) {
      var fr = docRect(footer);
      pts.push([W * 0.5 + wob(60), fr.top + 40]);
      pts.push([W * 0.46 + wob(40), fr.bottom - 10]);
    }
    if (ret) {
      var rr = docRect(ret);
      pts.push([W * 0.45 + wob(30), rr.top + rr.h * 0.28]);
      pts.push([W * 0.52 + wob(30), rr.top + rr.h * 0.62]);
      pts.push([W * 0.5 + wob(20), rr.bottom + 20]);
    }
    return pts;
  }

  /* turn waypoints into a jittered polyline: small steps, seeded wobble */
  function trace(pts) {
    var rand = rng(99);
    var out = [], branches = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      var len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      var steps = Math.max(4, Math.round(len / 22));
      var drift = 0;
      for (var s = 0; s < steps; s++) {
        var t = s / steps;
        drift += (rand() - 0.5) * 9; drift *= 0.82;
        var nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
        var x = a[0] + (b[0] - a[0]) * t + nx * drift;
        var y = a[1] + (b[1] - a[1]) * t + ny * drift;
        out.push([x, y]);
        if (rand() < 0.045) {
          /* a short side-fracture that dies out */
          var dir = rand() < 0.5 ? -1 : 1, bl = 18 + rand() * 70, bx = x, by = y, seg = [[x, y]];
          for (var k = 0; k < 6; k++) { bx += dir * bl / 6 * (0.6 + rand() * 0.8); by += bl / 6 * (0.3 + rand() * 0.9); seg.push([bx, by]); }
          branches.push(seg);
        }
      }
    }
    out.push(pts[pts.length - 1]);
    return { main: out, branches: branches };
  }

  function d(points, ox, oy) {
    return points.map(function (p, i) { return (i ? "L" : "M") + (p[0] - ox).toFixed(1) + " " + (p[1] - oy).toFixed(1); }).join(" ");
  }

  var mainPts = [];
  function clipTo(points, top, bottom) {
    return points.filter(function (p) { return p[1] >= top - 60 && p[1] <= bottom + 60; });
  }

  function build() {
    var pts = waypoints();
    var t = trace(pts);
    mainPts = t.main;
    [[waveLayer, wave], [retLayer, ret]].forEach(function (pair) {
      var layer = pair[0], host = pair[1];
      if (!layer || !host) return;
      var hr = docRect(host);
      layer.setAttribute("width", hr.w);
      layer.setAttribute("height", hr.h);
      layer.setAttribute("viewBox", "0 0 " + hr.w + " " + hr.h);
      layer.style.height = hr.h + "px";
      var seg = clipTo(t.main, hr.top, hr.bottom);
      var main = d(seg, hr.left, hr.top);
      layer.querySelector(".crack-main").setAttribute("d", main);
      layer.querySelector(".crack-glow").setAttribute("d", main);
      var br = t.branches.filter(function (b) { return b[0][1] >= hr.top && b[0][1] <= hr.bottom; })
        .map(function (b) { return d(b, hr.left, hr.top); }).join(" ");
      layer.querySelector(".crack-branch").setAttribute("d", br);
    });
    progress();
  }

  function progress() {
    if (!mainPts.length) return;
    var sy = (window.scrollY || 0) + window.innerHeight * 0.7;
    var y0 = mainPts[0][1], y1 = mainPts[mainPts.length - 1][1];
    var p = (sy - y0) / Math.max(1, y1 - y0) + 0.08;
    p = p < 0 ? 0 : p > 1 ? 1 : p;
    html.style.setProperty("--crack", p.toFixed(4));
  }

  var queued = false;
  window.addEventListener("scroll", function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; progress(); });
  }, { passive: true });
  window.addEventListener("resize", build);
  document.addEventListener("click", function (e) {
    if (e.target.closest && (e.target.closest("[data-toggle]") || e.target.closest("#listenLink"))) {
      setTimeout(build, 750); setTimeout(build, 1600);
    }
  });
  setTimeout(build, 200);
  setTimeout(build, 2600);
  if (document.readyState === "complete") build(); else window.addEventListener("load", build);
})();
