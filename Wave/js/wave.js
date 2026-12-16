(function () {
  "use strict";

  var albums = document.querySelectorAll(".album");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    albums.forEach(function (el) {
      io.observe(el);
    });
  } else {
    albums.forEach(function (el) {
      el.classList.add("in");
    });
  }

  // Safety: never leave a section hidden if the observer misfires.
  setTimeout(function () {
    albums.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add("in");
      }
    });
  }, 2500);

  function bindToggle(btn) {
    var id = btn.getAttribute("aria-controls");
    var panel = document.getElementById(id);
    if (!panel) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      panel.classList.toggle("open", !open);
    });
  }

  document.querySelectorAll("[data-toggle]").forEach(bindToggle);

  /* snap the repeating stone tile to an integer pixel height so vertical
     repeats can't show interpolation seam lines */
  function snapTile() {
    var ratio = 751 / 1330; /* bg-mid.jpg intrinsic aspect */
    var h = Math.round(document.documentElement.clientWidth * ratio);
    document.documentElement.style.setProperty("--mid-tile-h", h + "px");
  }
  snapTile();
  window.addEventListener("resize", snapTile);

  /* capture mode: E toggles the screen-fixed effect layers (fog, veins,
     grain). Scrolling screenshot tools stitch those layers with hard edges;
     hide them for clean full-page captures. */
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "e" && ev.key !== "E") return;
    if (/input|textarea|select/i.test(ev.target.tagName)) return;
    ["aura", "energy"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = el.style.display === "none" ? "" : "none";
    });
    var grain = document.querySelector(".grain");
    if (grain) grain.style.display = grain.style.display === "none" ? "" : "none";
  });

  var soundDock = document.getElementById("soundDock");
  var soundBtn = document.getElementById("waveSoundToggle") ||
    (soundDock && soundDock.querySelector("button")) ||
    document.getElementById("soundToggle");
  var audioEl = document.getElementById("drone");
  var soundOn = false;
  var ctx = null;
  var master = null;

  function buildDrone() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    var filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 640;
    filter.connect(master);
    master.connect(ctx.destination);
    [
      [55, "sine", 0.5],
      [55.4, "sine", 0.45],
      [110.2, "triangle", 0.1],
      [164.8, "sine", 0.05],
    ].forEach(function (spec) {
      var o = ctx.createOscillator();
      o.type = spec[1];
      o.frequency.value = spec[0];
      var g = ctx.createGain();
      g.gain.value = spec[2];
      o.connect(g);
      g.connect(filter);
      o.start();
    });
  }

  function hasFile() {
    return audioEl && audioEl.getAttribute("src");
  }

  if (!soundBtn) return;

  var ambient = document.querySelector(".listen-ambient");
  if (ambient) {
    ambient.hidden = false;
    ambient.addEventListener("click", function () { soundBtn.click(); });
  }

  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    if (ambient) ambient.setAttribute("aria-pressed", String(soundOn));
    soundDock.classList.toggle("on", soundOn);
    soundBtn.setAttribute("aria-pressed", String(soundOn));

    if (hasFile()) {
      if (soundOn) {
        audioEl.play().catch(function () {});
      } else {
        audioEl.pause();
      }
      return;
    }

    if (!ctx) buildDrone();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    var t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(soundOn ? 0.12 : 0, t, soundOn ? 1.4 : 0.8);
  });
})();
