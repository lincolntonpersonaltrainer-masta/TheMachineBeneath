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


  // One opt-in per page visit. Crossing the tear changes the timbre, never consent.
  const controls = Array.from(document.querySelectorAll("#soundToggle, #waveSoundToggle, .listen-ambient"));
  const dock = document.getElementById("soundDock");
  const book = document.getElementById("bookWorld");
  const wave = document.getElementById("waveStage");
  const ending = document.getElementById("return");
  const drone = document.getElementById("drone");
  const hasFile = drone && !!drone.getAttribute("src");
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const songs = new Set();
  let enabled = false;
  let revision = 0;
  let scene = null;
  let audio = null;

  function buildAudio() {
    const ctx = new AudioEngine();
    const master = ctx.createGain();
    master.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    const tone = ctx.createGain();
    tone.gain.value = 0;
    filter.connect(tone);
    tone.connect(master);
    const recording = ctx.createGain();
    recording.gain.value = 0;
    if (hasFile) {
      ctx.createMediaElementSource(drone).connect(recording);
      recording.connect(master);
    }
    master.connect(ctx.destination);

    // two low strings, barely detuned — the machine humming beneath
    const oscs = [[55, 'sine', 0.5], [55.4, 'sine', 0.5], [110.3, 'triangle', 0.12], [164.8, 'sine', 0.06]]
      .map(([f, type, g]) => {
        const o = ctx.createOscillator();
        o.type = type; o.frequency.value = f;
        const og = ctx.createGain(); og.gain.value = g;
        o.connect(og); og.connect(filter);
        o.start();
        return { o, og };
      });

    // slow shimmer on the high partial
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.04;
    lfo.connect(lfoGain); lfoGain.connect(oscs[3].og.gain);
    lfo.start();

    return { ctx, master, filter, tone, recording, heartTimer: null };
  }

  function heartThump() {
    if (!enabled || songs.size) return;
    const { ctx, filter } = audio;
    const beat = (t, vol) => {
      const o = ctx.createOscillator();
      o.type = 'sine'; o.frequency.setValueAtTime(48, t);
      o.frequency.exponentialRampToValueAtTime(34, t + 0.18);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      o.connect(g); g.connect(filter);
      o.start(t); o.stop(t + 0.4);
    };
    const now = audio.ctx.currentTime + 0.05;
    beat(now, 0.55);        // lub
    beat(now + 0.42, 0.35); // dub
  }

  /* per-phase sound character */
  const AUDIO_PHASE = [
    { cutoff: 900,  gain: 0.5, heart: true  },  // ○ being — open, breathing, heartbeat
    { cutoff: 1400, gain: 0.6, heart: false },  // ● fullness — richer, brighter
    { cutoff: 1900, gain: 0.55, heart: false }, // ▲ becoming — lifting, airier
    { cutoff: 300,  gain: 0.45, heart: false }, // ▼ the fall — darkening, closing
    { cutoff: 120,  gain: 0.0, heart: false },  // ■ holding — silence. absolute zero.
    { cutoff: 1100, gain: 0.55, heart: true  }, // ○ return — open again, heartbeat in gold
  ];


  const waveVoice = { cutoff: 640, gain: 0.43, heart: false };

  function fade(param, level, seconds) {
    const now = audio.ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setTargetAtTime(level, now, seconds);
  }

  function mix() {
    if (!audio) return;
    // Leave space for the song. Pause and end restore only opted-in ambience.
    const audible = enabled && !songs.size;
    fade(audio.master.gain, audible ? 0.28 : 0, audible ? 0.65 : 0.06);
  }

  function updateScene() {
    if (!enabled) return;
    const middle = window.innerHeight / 2;
    let next = waveVoice;
    if (book && wave.getBoundingClientRect().top > middle) {
      next = AUDIO_PHASE[Number(book.dataset.phase)] || AUDIO_PHASE[0];
    } else if (ending && ending.getBoundingClientRect().top <= middle) {
      next = AUDIO_PHASE[5];
    }
    if (scene === next) return;
    scene = next;
    const useFile = hasFile && scene === waveVoice;
    fade(audio.filter.frequency, scene.cutoff, 1.2);
    fade(audio.tone.gain, useFile ? 0 : scene.gain, 0.65);
    fade(audio.recording.gain, useFile ? 1 : 0, 0.65);
    clearInterval(audio.heartTimer);
    if (scene.heart) {
      heartThump();
      audio.heartTimer = setInterval(heartThump, 5500);
    }
  }

  function setEnabled(value) {
    enabled = value;
    controls.forEach(button => {
      button.setAttribute("aria-pressed", String(enabled));
      button.classList.toggle("on", enabled);
    });
    if (dock) dock.classList.toggle("on", enabled);
    if (!enabled && audio) {
      clearInterval(audio.heartTimer);
      scene = null;
      if (hasFile) drone.pause();
    }
    updateScene();
    mix();
  }

  async function toggle() {
    const request = ++revision;
    if (enabled) return setEnabled(false);
    try {
      if (!audio) audio = buildAudio();
      const ready = audio.ctx.resume();
      setEnabled(true);
      await Promise.all([ready, hasFile && drone.play()]);
    } catch (error) {
      if (request === revision) {
        setEnabled(false);
        console.warn("Ambient sound could not start", error);
      }
    }
  }

  controls.forEach(button => {
    button.disabled = !AudioEngine;
    if (AudioEngine) button.hidden = false;
    button.addEventListener("click", toggle);
  });
  if (book) {
    new MutationObserver(updateScene).observe(book, { attributes: true, attributeFilter: ["data-phase"] });
    window.addEventListener("scroll", updateScene, { passive: true });
    window.addEventListener("resize", updateScene);
  }

  // Capture native media events, including tracks added after page load.
  function trackChanged(event) {
    const track = event.target;
    if (!(track instanceof HTMLAudioElement) || track === drone) return;
    if (event.type === "playing") songs.add(track);
    else songs.delete(track);
    mix();
  }
  ["playing", "pause", "ended", "emptied", "error"].forEach(type => {
    document.addEventListener(type, trackChanged, true);
  });
})();
