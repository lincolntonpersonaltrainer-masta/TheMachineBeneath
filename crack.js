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

  var paper = document.getElementById("bookWorld");
  var paperLayer = makeLayer(paper);
  var waveLayer = makeLayer(wave);
  const played = waveLayer.querySelector(".crack-main").cloneNode();
  played.setAttribute("class","crack-played");
  waveLayer.append(played);
  var retLayer = ret ? makeLayer(ret) : null;

  function docRect(el) {
    var r = el.getBoundingClientRect(), sy = window.scrollY || 0, sx = window.scrollX || 0;
    return { top: r.top + sy, bottom: r.bottom + sy, left: r.left + sx, right: r.right + sx, w: r.width, h: r.height };
  }

  /* landmarks in document space: where the crack must pass */
  function waypoints() {
    var W = html.clientWidth;
    var pts = [];
    var rand = rng(7);
    var wob = function (amt) { return (rand() - 0.5) * amt; };

    // Start behind the book. The same path is clipped by the paper and
    // exposed in the stone as the torn mask changes height.
    var cover = docRect(paper.querySelector(".book-cover"));
    var surface = docRect(paper);
    var controls = docRect(paper.querySelector(".orbit"));
    var stacked = cover.bottom < docRect(paper.querySelector(".book-voices")).top;
    // Follow the outer margin around stacked type, or pass right of the phase controls.
    var origin = docRect(paper.querySelector(".seam-start"));
    var start = origin.left;
    var edge = stacked ? W * 0.045 : Math.max(controls.right + 28, start - W * 0.025);
    pts.push([start, origin.top - 3]);
    pts.push([start, origin.top]);
    pts.push([edge, cover.bottom + 6]);
    pts.push([edge, Math.max(cover.bottom + 12, controls.bottom + 10)]);
    pts.push([stacked ? W * 0.11 : W * 0.44, surface.bottom]);

    var hero = docRect(wave.querySelector(".hero"));
    var navigation = docRect(wave.querySelector(".symbols"));
    var margin = Math.min(0.08 * W, navigation.left / 2);
    pts.push([margin, hero.top + hero.h * 0.2]);
    pts.push([margin, hero.bottom]);

    albums.forEach(function (album) {
      var section = docRect(album);
      var sleeve = docRect(album.querySelector(".cover"));
      var tracks = docRect(album.querySelector(".tracks-col"));
      var readingOnRight = tracks.left > sleeve.right;
      var readingOnLeft = sleeve.left > tracks.right;
      var gutter = readingOnRight ? (sleeve.right + tracks.left) / 2
        : readingOnLeft ? (tracks.right + sleeve.left) / 2 : tracks.left / 2;
      var lyrics = album.querySelector(".lyrics");
      var panel = lyrics && docRect(lyrics);
      var end = panel && panel.h ? panel.top - 24 : section.bottom - 36;
      pts.push([gutter, section.top + 12]);
      pts.push([gutter + wob(10), section.top + (end - section.top) * 0.45]);
      pts.push([gutter, end]);
      if (panel && panel.h) {
        // Cross the gutter in the gap above expanded lyrics.
        pts.push([panel.left / 2, panel.top - 10]);
        pts.push([panel.left / 2, panel.bottom + 8]);
      }
    });

    if (footer) {
      var portrait = docRect(footer.querySelector(".who"));
      var side = Math.max(3, portrait.left / 2);
      pts.push([side, portrait.top - 12]);
      pts.push([side, portrait.bottom + 10]);
    }
    if (ret) {
      // Follow the returning sheet up to the rim of the closing circle.
      var circle = docRect(ret.querySelector(".return-circle"));
      var target = circle.left + circle.w / 2;
      pts.push([W * 0.49, docRect(ret).top - 30]);
      pts.push([target, circle.top - 16]);
      pts.push([target, circle.top + 1]);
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
      if (!len) continue;
      var steps = Math.max(4, Math.round(len / (i < 7 ? 5 : 22)));
      var drift = 0;
      for (var s = 0; s < steps; s++) {
        var t = s / steps;
        var roughness = i === 0 ? 3 : 9;
        drift = (drift + (rand() - 0.5) * roughness) * 0.82;
        var nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
        if (i === 0) drift = Math.max(-3, Math.min(3, drift));
        var baseX = a[0] + (b[0] - a[0]) * t;
        // Scale the fracture to fit narrow phone margins.
        var x = baseX + nx * drift * Math.min(1, baseX / 22);
        var y = a[1] + (b[1] - a[1]) * t + ny * drift;
        x = Math.max(3, x);
        out.push([x, y]);
        if (i > 0 && i < pts.length - 3 && rand() < (i < 6 ? 0.11 : 0.045)) {
          /* a short side-fracture that dies out */
          var dir = rand() < 0.5 ? -1 : 1, bl = 18 + rand() * 70, bx = x, by = y, seg = [[x, y]];
          for (var k = 0; k < 6; k++) { bx += dir * bl / 6 * (0.6 + rand() * 0.8); by += bl / 6 * (0.3 + rand() * 0.9); seg.push([bx, by]); }
          // Keep side veins out of the text column.
          if (i < 6 || bx < x) branches.push(seg);
        }
      }
    }
    out.push(pts[pts.length - 1]);
    return { main: out, branches: branches };
  }

  function d(points, ox, oy) {
    return points.map(function (p, i) { return (i ? "L" : "M") + (p[0] - ox).toFixed(1) + " " + (p[1] - oy).toFixed(1); }).join(" ");
  }

  // Both lips follow the original seam so they meet on reverse scroll.
  const core = document.createElementNS(NS, "path");
  const fibers = document.createElementNS(NS, "path");
  core.setAttribute("class", "cut-core");
  fibers.setAttribute("class", "cut-fibers");
  paperLayer.insertBefore(core, paperLayer.querySelector(".crack-main"));
  paperLayer.append(fibers);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // Lift irregular slivers off the two lips. The outer SVG is a sibling of
  // the masked paper, so the tips can hang over the cut and cast a shadow.
  const scraps = document.createElementNS(NS, "svg");
  scraps.setAttribute("class", "scraps");
  scraps.setAttribute("aria-hidden","true");
  paper.closest(".book-root").append(scraps);
  const flecks = Array.from({length:22}, (_,i) => {
    const el = document.createElementNS(NS,"path");
    el.setAttribute("fill",["#edd5ad","#fff0ce","#ceaa75","#f3dfba"][i%4]);
    el.setAttribute("stroke","#965e22");
    el.setAttribute("stroke-width",".55");
    scraps.append(el);
    return el;
  });
  function lift(gap) {
    scraps.style.opacity = still.matches || paper.hasAttribute("data-repaired") ? 0 : Math.sin(gap*Math.PI);
    flecks.forEach((el,i) => {
      const point=lips[Math.floor((.32 + .58*i/flecks.length)*lips.length)];
      const side=i%2 ? -1 : 1;
      const scale=Math.min(1,innerWidth/900);
      const dx=side*(point.width+scale*(13+i%4*14))*gap;
      const dy=-(18+i%7*19)*gap*scale;
      el.setAttribute("transform","translate("+(point.x+dx)+" "+(point.y+dy)+") rotate("+(side*gap*(45+i*9))+") scale("+scale+")");
    });
  }
  let lips = [], lastGap = -1;
  function cut(points, rect) {
    const rand = rng(138);
    lips = points.map(([x,y], i) => {
      const depth = i / points.length;
      const width = Math.min(rect.w / 45, 35) * depth * (.48 + rand() * .52);
      return { x: x - rect.left, y: y - rect.top, width, fiber: rand() * 5 };
    });
    scraps.setAttribute("viewBox","0 0 "+rect.w+" "+rect.h);
    flecks.forEach(el => {
      const size=3+rand()*9;
      el.setAttribute("d","M0 0l"+size+" -3 -2 4 3 2 -5 "+size+" -3 -5Z");
    });
    lastGap = -1;
  }
  function part() {
    const t = still.matches ? 0 : Math.max(0, Math.min(1, (scrollY / innerHeight - .12) / .65));
    const gap = Math.round(t * t * (3 - 2 * t) * 100) / 100;
    if (gap === lastGap || !lips.length) return;
    lastGap = gap;
    lift(gap);
    paperLayer.style.setProperty("--opening", Math.min(1, gap * 5));
    const right = [], left = [], hairs = [];
    for (const { x, y, width, fiber } of lips) {
      const dx = gap * width;
      left.push([x - dx, y]);
      right.push([x + dx, y]);
      if (dx > 2) {
        const side = fiber > 2.5 ? 1 : -1;
        hairs.push(d([[x + side * dx,y],[x + side * (dx - fiber),y + 2]],0,0));
      }
    }
    core.setAttribute("d", d(left.concat(right.reverse()), 0, 0) + "Z");
    fibers.setAttribute("d", hairs.join(" "));
  }
  still.addEventListener("change", part);
  var mainPts = [];
  function clipTo(points, top, bottom) {
    return points.filter(function (p) { return p[1] >= top - 60 && p[1] <= bottom + 60; });
  }

  function build() {
    var pts = waypoints();
    var t = trace(pts);
    mainPts = t.main;
    [[paperLayer, paper], [waveLayer, wave], [retLayer, ret]].forEach(function (pair) {
      var layer = pair[0], host = pair[1];
      if (!layer || !host) return;
      var hr = docRect(host);
      if (host === ret) {
        // The torn paper overhangs the section into the footer.
        hr.top = docRect(ret.querySelector(".return-rip-edge")).top;
        hr.h = hr.bottom - hr.top;
        layer.style.top = (hr.top - docRect(ret).top) + "px";
      }
      layer.setAttribute("width", hr.w);
      layer.setAttribute("height", hr.h);
      layer.setAttribute("viewBox", "0 0 " + hr.w + " " + hr.h);
      layer.style.height = hr.h + "px";
      var seg = clipTo(t.main, hr.top, hr.bottom);
      if (host === paper) cut(seg, hr);
      var main = d(seg, hr.left, hr.top);
      if (host === wave) played.setAttribute("d", main);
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
    part();
    var sy = (window.scrollY || 0) + window.innerHeight;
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
  var pendingBuild = false;
  function scheduleBuild() {
    if (pendingBuild) return;
    pendingBuild = true;
    requestAnimationFrame(function () {
      pendingBuild = false;
      build();
    });
  }

  const binding = paper.querySelector(".binding");
  binding.parentElement.addEventListener("pointermove", e => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) scheduleBuild();
  });
  binding.addEventListener("transitionend",scheduleBuild);
  window.addEventListener("resize", scheduleBuild);
  window.addEventListener("load", scheduleBuild);
  if (document.fonts) document.fonts.ready.then(scheduleBuild);
  if (window.ResizeObserver) {
    var observer = new ResizeObserver(scheduleBuild);
    [paper, wave, footer, ret].concat(albums).forEach(function (element) {
      if (element) observer.observe(element);
    });
  }
  scheduleBuild();
})();
