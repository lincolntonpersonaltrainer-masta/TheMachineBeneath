(function () {
  "use strict";

  var html = document.documentElement;
  var listen = document.getElementById("listenLink");
  var wave = document.getElementById("waveStage");
  var locked = true;

  var LOCK_KEYS = {
    ArrowDown: 1,
    ArrowUp: 1,
    ArrowLeft: 1,
    ArrowRight: 1,
    PageDown: 1,
    PageUp: 1,
    Home: 1,
    End: 1,
    " ": 1,
    Spacebar: 1
  };

  function shouldUnlockFromHash() {
    var hash = (location.hash || "").toLowerCase();
    if (!hash) return false;
    if (hash === "#wave" || hash === "#wavestage") return true;
    return /^#album-\d+$/.test(hash);
  }

  function pingCanvases() {
    window.dispatchEvent(new Event("resize"));
  }

  function unlock(opts) {
    if (!locked) {
      if (opts && opts.scroll && wave) {
        wave.scrollIntoView({ behavior: opts.instant ? "auto" : "smooth", block: "start" });
      }
      return;
    }
    locked = false;
    html.classList.add("unlocked");
    pingCanvases();
    if (opts && opts.scroll && wave) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          wave.scrollIntoView({ behavior: opts.instant ? "auto" : "smooth", block: "start" });
          pingCanvases();
        });
      });
    } else {
      requestAnimationFrame(pingCanvases);
    }
  }

  function onWheel(e) {
    if (locked) e.preventDefault();
  }

  function onTouchMove(e) {
    if (locked) e.preventDefault();
  }

  function onKey(e) {
    if (!locked) return;
    if (/input|textarea|select/i.test(e.target.tagName)) return;
    if (LOCK_KEYS[e.key]) e.preventDefault();
  }

  function onListen(e) {
    if (e) e.preventDefault();
    unlock({ scroll: true });
  }

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("keydown", onKey);

  if (listen) {
    listen.addEventListener("click", onListen);
  }

  document.querySelectorAll('.symbols a[href^="#album-"]').forEach(function (a) {
    a.addEventListener("click", function () {
      if (locked) unlock({ scroll: false });
    });
  });

  window.addEventListener("hashchange", function () {
    if (shouldUnlockFromHash()) unlock({ scroll: true, instant: true });
  });

  if (shouldUnlockFromHash()) {
    unlock({ scroll: true, instant: true });
  } else {
    /* the surface is open: the reader scrolls straight from the cover into the stone */
    unlock({ scroll: false });
  }
})();
