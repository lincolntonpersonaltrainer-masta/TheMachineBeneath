(() => {
  "use strict";

  const dialog = document.createElement("dialog");
  dialog.className = "listening";
  dialog.setAttribute("aria-labelledby", "listening-title");
  dialog.innerHTML = `
    <div class="listening-bar">
      <button type="button" data-mode aria-pressed="false">Stillness</button>
      <button type="button" data-ceremony aria-pressed="false">Ceremony</button>
      <button type="button" data-close autofocus>Close ×</button>
    </div>
    <div class="listening-scene">
      <div class="listening-art"><img alt=""></div>
      <div class="listening-copy">
        <h2 id="listening-title"></h2>
        <blockquote></blockquote>
        <canvas width="720" height="72" aria-hidden="true"></canvas>
        <button type="button" class="listening-sound" aria-pressed="false" hidden>Ambient sound</button>
        <div class="listening-controls"></div>
      </div>
    </div>`;
  document.body.append(dialog);
  const mode = dialog.querySelector("[data-mode]");
  const canvas = dialog.querySelector("canvas");
  const context = canvas.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const controls = dialog.querySelector(".listening-controls");
  let origin;
  let frame;
  const signals = new Map();
  const samples = new Float32Array(1024);

  // Read the actual output without routing playback through the visualizer.
  function draw() {
    let peak = 0;
    const signal = signals.get("song") || signals.get("ambient");
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (signal) {
      signal.getFloatTimeDomainData(samples);
      context.strokeStyle = "#e8c486";
      context.lineWidth = 2;
      context.beginPath();
      samples.forEach((value, index) => {
        peak = Math.max(peak, Math.abs(value));
        context.lineTo(index * canvas.width / samples.length, 36 - 34 * Math.tanh(value * 7));
      });
      if (peak > 0.0001) context.stroke();
    }
    dialog.style.setProperty("--light", Math.min(0.42, peak * 2));
    frame = requestAnimationFrame(draw);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    context.clearRect(0, 0, canvas.width, canvas.height);
    dialog.style.setProperty("--light", 0);
    if (dialog.open && !document.hidden && !motion.matches && !dialog.classList.contains("still") && signals.size) draw();
  }

  document.addEventListener("wave-signal", event => {
    const { name, analyser } = event.detail;
    if (analyser) signals.set(name, analyser);
    else signals.delete(name);
    refresh();
  });
  motion.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
  const ceremony = dialog.querySelector("[data-ceremony]");
  for (const button of [mode, ceremony]) {
    button.addEventListener("click", () => {
      const enable = button.getAttribute("aria-pressed") !== "true";
      for (const option of [mode, ceremony]) {
        const selected = enable && option === button;
        option.setAttribute("aria-pressed", String(selected));
        dialog.classList.toggle(option === mode ? "still" : "ceremony", selected);
      }
      refresh();
    });
  }
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    if (controls.firstElementChild) origin.prepend(controls.firstElementChild);
    refresh();
  });

  for (const album of document.querySelectorAll(".album")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "open-listening";
    button.textContent = "Full-screen listening ↗";
    button.setAttribute("aria-haspopup", "dialog");
    album.querySelector(".play-col").append(button);
    button.onclick = () => {
      origin = button.parentElement;
      const player = origin.querySelector(".song-player");
      if (player) controls.append(player);
      dialog.querySelector("img").src = album.querySelector(".cover").src;
      dialog.querySelector("h2").textContent = album.querySelector(".album-head").lastChild.textContent.trim();
      dialog.querySelector("blockquote").textContent = album.querySelector(".quote").textContent;
      dialog.showModal();
      dialog.scrollTop = 0;
      refresh();
    };
  }
})();
