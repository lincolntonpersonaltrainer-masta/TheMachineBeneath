(function () {
  "use strict";

  // Native fragment navigation takes each movement to its own section.
  function followWaveAlias() {
    var hash = location.hash.toLowerCase();
    if (hash === "#wave" || hash === "#wavestage") {
      document.getElementById("waveStage").scrollIntoView();
    }
  }
  window.addEventListener("hashchange", followWaveAlias);
  followWaveAlias();
})();
