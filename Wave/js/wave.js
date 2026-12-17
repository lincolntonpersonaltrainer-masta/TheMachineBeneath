(function () {
  "use strict";

  var albums = document.querySelectorAll(".album");
  if ("IntersectionObserver" in window) {
    document.querySelector(".world").setAttribute("data-album-reveal", "");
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
  const controls = Array.from(document.querySelectorAll("#soundToggle, #waveSoundToggle, .listen-ambient, .listening-sound"));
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
    // Independent channels of smoothed noise, with slow swells and short paper grains.
    const bed = ctx.createBufferSource(), wash = ctx.createGain(), width = ctx.createChannelSplitter(2);
    const sea = ctx.createBiquadFilter(), side = ctx.createGain(), stereo = ctx.createChannelMerger(2);
    const loop = ctx.createBuffer(2, ctx.sampleRate*12, ctx.sampleRate);
    for(let c=0;c<2;c++){
      const data=loop.getChannelData(c);
      let grain=0;
      for(let i=0;i<data.length;i++){
        if(Math.random()<.0008) grain=Math.random();
        grain*=.996;
        data[i]=(Math.random()*2-1)*(.23+grain)*(.68-.32*Math.cos(i/data.length*Math.PI*6));
      }
    }
    bed.buffer=loop;
    bed.loop=true;
    bed.connect(width);
    width.connect(stereo,0,0);
    width.connect(side,1);
    side.connect(stereo,0,1);
    stereo.connect(sea).connect(wash).connect(master);
    wash.gain.value=0;
    bed.start();
    master.connect(ctx.destination);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    master.connect(analyser);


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

    return { sea, wash, side, ctx, analyser, master, filter, tone, recording, heartTimer: null };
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
    const phase=AUDIO_PHASE.indexOf(scene);
    fade(audio.sea.frequency,[690,920,3900,1800,180,690][phase] ?? 370,1.5);
    fade(audio.side.gain,phase<0 ? 1 : .74,1);
    fade(audio.wash.gain,phase===2 ? .18 : phase<0 ? .12 : .36,1);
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
    if (audio) document.dispatchEvent(new CustomEvent("wave-signal", {
      detail: { name: "ambient", analyser: enabled ? audio.analyser : null }
    }));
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

  if (dock) dock.hidden = !AudioEngine;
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

(function () {
  "use strict";
  /* 5. the Wave dissolves into embers and re-forms */
  var face = document.querySelector(".who-face");
  var host = document.querySelector(".who-portrait");
  if (!face || !host) return;
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  var cv = document.createElement("canvas");
  cv.className = "who-embers";
  cv.setAttribute("aria-hidden", "true");
  host.appendChild(cv);
  var ctx = cv.getContext("2d");
  var parts = [], W = 0, H = 0, ready = false, visible = false, t0 = 0, raf = 0;
  var settled = false;

  // Reuse the portrait samples in a second coordinate system spanning the
  // footer and torn sheet. Keep the paragraph and the closing type clear.
  const sheet = document.querySelector(".return-paper");
  const bridge = document.createElement("canvas");
  bridge.className = "paper-dust";
  bridge.setAttribute("aria-hidden", "true");
  const dust = bridge.getContext("2d");
  let flightFrame = 0;
  function flight() {
    flightFrame = 0;
    if (!sheet || !ready || reducedMotion.matches || document.hidden) {
      bridge.hidden = true;
      return;
    }
    const page = sheet.getBoundingClientRect();
    const portrait = host.getBoundingClientRect();
    const start = .22*innerHeight;
    const progress = (start-portrait.top) / (page.top - portrait.top);
    if (progress<=0 || progress>=1.28) {
      bridge.hidden = true;
      return;
    }
    const height = Math.ceil(page.top-portrait.top+125);
    const width = sheet.clientWidth;
    const ratio = Math.min(1.5,devicePixelRatio,2400/width);
    if (bridge.width !== Math.round(width*ratio) || bridge.height !== Math.round(height*ratio)) {
      bridge.width = Math.round(width*ratio);
      bridge.height = Math.round(height*ratio);
      bridge.style.top = (125-height)+"px";
      bridge.style.height = height+"px";
      dust.setTransform(ratio,0,0,ratio,0,0);
    }
    bridge.hidden = false;
    dust.clearRect(0,0,width,height);
    const panel = document.querySelector('.who-panel').getBoundingClientRect();
    const origin = portrait.left-page.left;
    for(let i=0;i<parts.length;i++) {
      const p = parts[i];
      const t = Math.min(1,Math.max(0,(progress-.2*p.x/W)*1.32));
      if (!t) continue;
      const along = ease(t);
      const fan = Math.sin(t*Math.PI);
      // The first lift moves against gravity, then the grain catches the edge.
      const x0 = origin+p.x;
      const target = width*(.5+.425*p.dx);
      const x = x0+(target-x0)*along+fan*(p.dx*width*.21+14*Math.sin(t*7+p.ph));
      const y = p.y+(height-92+p.dy*40-p.y)*along+fan*p.dy*110;
      const screenY = portrait.top+y;
      if(x>panel.left-8 && x<panel.right+8 && screenY>panel.top-16 && screenY<panel.bottom+15) continue;
      dust.globalAlpha = p.a*Math.min(1,t*6)*Math.max(0,1-(progress-.83)*2.25);
      dust.strokeStyle = along>.91 ? "#976531" : i%5 ? "#e5b961" : "#ffedc2";
      dust.lineWidth = p.r*.82;
      dust.beginPath();
      dust.moveTo(x,y);
      dust.lineTo(x+along*4*p.dx,y-2*fan);
      dust.stroke();
    }
  }
  function scheduleFlight() {
    if (sheet && !flightFrame) flightFrame = requestAnimationFrame(flight);
  }
  if (sheet) {
    sheet.prepend(bridge);
    addEventListener("scroll", scheduleFlight, {passive:true});
    addEventListener("resize", scheduleFlight);
    reducedMotion.addEventListener("change",scheduleFlight);
    document.addEventListener("visibilitychange",scheduleFlight);
    scheduleFlight();
  }
  function sample() {
    var w = face.clientWidth || 132, h = face.clientHeight || 132;
    if (!w || !h) return;
    W = w; H = h;
    cv.width = Math.round(w * (window.devicePixelRatio || 1));
    cv.height = Math.round(h * (window.devicePixelRatio || 1));
    ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    var off = document.createElement("canvas");
    var S = 160;
    off.width = S; off.height = S;
    var oc = off.getContext("2d");
    try {
      oc.drawImage(face, 0, 0, S, S);
      var d = oc.getImageData(0, 0, S, S).data;
    } catch (err) { return; }
    parts = [];
    let seed = 192;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var i = (y * S + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      var lum = 0.3 * r + 0.59 * g + 0.11 * b;
      if (lum < 26) continue;
      if (random() > (lum > 120 ? 0.95 : 0.62)) continue;
      var warm = r - b;
      parts.push({
        x: (x + 0.5) / S * w, y: (y + 0.5) / S * h,
        r: lum > 140 ? 1.4 : 1.0,
        col: warm > 40 ? "rgba(236,196,104," : "rgba(214,196,170,",
        a: Math.min(1, lum / 160),
        dx: (random() - 0.5) * 2, dy: -(0.4 + random()),
        ph: random() * Math.PI * 2, sp: 0.6 + random() * 0.8
      });
    }
    ready = parts.length > 0;
    scheduleFlight();
  }

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function draw(now) {
    if (!ready) return;
    // The supplied portrait is a silhouette. Bring the lit brow out first.
    var entering = Math.min(1, Math.max(0, (now - t0) / 2400));
    var rect = host.getBoundingClientRect();
    var leaving = Math.min(1, Math.max(0, (.22 * innerHeight - rect.top) / (.22 * innerHeight + rect.height * .65)));
    var dis = Math.max(1 - ease(entering), ease(leaving));
    settled = entering === 1 && leaving === 0;
    var radius = 8 + (1 - dis) * 110;
    face.style.maskImage = dis < .001 ? "" : "radial-gradient(circle at 77% 36%,black " + radius + "%,transparent " + (radius+21) + "%)";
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
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = p.r*.76;
      ctx.moveTo(px,py);
      ctx.lineTo(px+1.5+p.dx,py-p.sp*1.45);
      ctx.stroke();
    }
  }

  function loop(now) {
    raf = 0;
    draw(now);
    if (ready && !settled && now - t0 < 2400) raf = requestAnimationFrame(loop);
  }

  function update() {
    cancelAnimationFrame(raf);
    raf = 0;
    face.style.opacity = "";
    face.style.maskImage = "";
    settled = false;
    ctx.clearRect(0, 0, W, H);
    if (!visible || document.hidden || reducedMotion.matches) return;
    t0 = performance.now();
    raf = requestAnimationFrame(loop);
  }

  if (face.complete && face.naturalWidth) sample();
  else face.addEventListener("load", function () { sample(); update(); }, { once: true });
  window.addEventListener("resize", function () { sample(); update(); });
  window.addEventListener("scroll", function () {
    if (!raf && visible && !document.hidden && !reducedMotion.matches) raf = requestAnimationFrame(loop);
  }, { passive: true });
  reducedMotion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      update();
    }, { threshold: 0.15 }).observe(host);
  } else {
    visible = true;
    update();
  }
})();
