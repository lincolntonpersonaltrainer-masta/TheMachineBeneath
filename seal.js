/* The stone is still sealed: each unreleased album carries data-release (an
   ISO date). The gold crack on its slab has travelled the fraction of the way
   from the day the site surfaced to that date. Nothing else to configure. */
(function () {
  "use strict";
  var LAUNCH = new Date("2026-09-03T00:00:00");
  var now = new Date();
  var sealed = document.querySelectorAll(".album.sealed[data-release]");
  sealed.forEach(function (a) {
    var rel = new Date(a.dataset.instant || a.getAttribute("data-release") + "T00:00:00");
    var span = Math.max(1, rel - LAUNCH);
    var p = (now - LAUNCH) / span;
    if (p < 0) p = 0;
    if (p >= 1) { p = 1; a.classList.add("surfaced"); }
    /* never show a completely uncracked slab; the first hairline is already there */
    a.style.setProperty("--seal", (0.06 + 0.94 * p).toFixed(3));
  });
})();
