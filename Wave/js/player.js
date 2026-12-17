(function () {
  "use strict";

  // Key approved recordings by album ID and the track number in its track list.
  // Use HTTPS URLs or paths relative to Wave/ so both entrances share the same files.
  const recordings = {
    // "album-1": { 1: "assets/audio/kay.mp3" }
  };
  // Approved lines use the same album and track keys as recordings.
  // Each line has q (Quechua), e (English) and optional start in seconds.
  const verses = {};
  const waveBase = new URL("../", document.currentScript.src);
  const players = [];
  const audio = document.createElement("audio");
  audio.preload = "none";
  audio.hidden = true;

  let activePlayer;
  let playRequest = 0;

  let meter;
  let streamSource;

  function detachMeter() {
    streamSource?.disconnect();
    streamSource = null;
    document.dispatchEvent(new CustomEvent("wave-signal", {
      detail: { name: "song", analyser: null }
    }));
  }

  audio.addEventListener("playing", () => {
    if (!audio.captureStream || !window.AudioContext) return;
    try {
      const stream = audio.captureStream();
      if (!stream.getAudioTracks().length) return;
      meter ??= new AudioContext();
      streamSource?.disconnect();
      streamSource = meter.createMediaStreamSource(stream);
      const analyser = meter.createAnalyser();
      analyser.fftSize = 1024;
      streamSource.connect(analyser);
      document.dispatchEvent(new CustomEvent("wave-signal", {
        detail: { name: "song", analyser }
      }));
    } catch {
      // Some stream providers allow playback only.
      detachMeter();
    }
  });
  ["pause", "emptied", "error", "ended"].forEach(type => audio.addEventListener(type, detachMeter));

  function showWords(player, track, time, active) {
    if (player.wordsTrack !== track) {
      player.wordsTrack = track;
      player.words.hidden = !track.lines.length;
      player.lines.replaceChildren();
      for (const line of track.lines) {
        const timed = Number.isFinite(line.start);
        const row = document.createElement(timed ? "button" : "p");
        if (timed) {
          row.type = "button";
          row.onclick = () => {
            if (activePlayer === player && Number.isFinite(audio.duration)) audio.currentTime = line.start;
          };
        }
        for (const language of ["q", "e"]) {
          const text = document.createElement("span");
          text.lang = language === "q" ? "qu" : "en";
          text.textContent = line[language];
          row.append(text);
        }
        player.lines.append(row);
      }
    }
    const current = track.lines.findLastIndex(line => line.start <= time);
    Array.from(player.lines.children).forEach((row, index) => {
      if (row.tagName === "BUTTON") row.disabled = !active || !Number.isFinite(audio.duration);
      if (active && current === index) row.setAttribute("aria-current", "true");
      else row.removeAttribute("aria-current");
    });
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";
    const whole = Math.floor(seconds);
    return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
  }

  function render(player) {
    const track = player.queue[player.index];
    const active = player === activePlayer;
    const playing = active && !audio.paused && !audio.ended && !audio.error;
    const duration = active && Number.isFinite(audio.duration) ? audio.duration : 0;
    const currentTime = active && duration ? audio.currentTime : 0;
    showWords(player, track, currentTime, active);
    if (player.title.textContent !== track.title) player.title.textContent = track.title;
    player.play.textContent = playing ? "Pause" : "Play";
    player.previous.disabled = player.index === 0;
    player.next.disabled = player.index === player.queue.length - 1;
    player.seek.disabled = duration <= 0;
    player.seek.max = duration;
    player.seek.value = currentTime;
    player.seek.setAttribute("aria-valuetext", formatTime(currentTime) + " of " + formatTime(duration));
    player.time.textContent = formatTime(currentTime) + " / " + formatTime(duration);
    player.queue.forEach((item, index) => {
      const current = active && index === player.index;
      item.row.classList.toggle("sounding", current && playing);
      if (current && duration && !item.row.querySelector("time")) {
        const time = document.createElement("time");
        time.dateTime = "PT" + Math.floor(duration) + "S";
        time.textContent = formatTime(duration);
        item.row.append(time);
      }
      if (current) item.button.setAttribute("aria-current", "true");
      else item.button.removeAttribute("aria-current");
    });
  }

  function play(player, index) {
    const request = ++playRequest;
    const oldPlayer = activePlayer;
    const track = player.queue[index];
    const sourceChanged = oldPlayer !== player || player.index !== index || audio.error;
    activePlayer = player;
    player.index = index;
    player.status.textContent = "";

    if (sourceChanged) {
      audio.src = track.url;
      audio.load();
    } else if (audio.ended) {
      audio.currentTime = 0;
    }
    if (oldPlayer && oldPlayer !== player) {
      oldPlayer.status.textContent = "";
      render(oldPlayer);
    }

    audio.play().catch(error => {
      if (request !== playRequest || error.name === "AbortError") return;
      player.status.textContent = error.name === "NotAllowedError"
        ? "Playback was blocked. Select Play to try again."
        : "Recording unavailable. Try again or choose another track.";
      render(player);
    });
    render(player);
  }

  function createPlayer(album, queue) {
    const panel = document.createElement("section");
    panel.className = "song-player";
    panel.setAttribute("aria-labelledby", album.id + "-player-title");
    panel.innerHTML = `
      <h3 class="song-player-title"></h3>
      <div class="song-player-transport">
        <button type="button" data-previous>Previous</button>
        <button type="button" data-play>Play</button>
        <button type="button" data-next>Next</button>
      </div>
      <div class="song-player-progress">
        <input type="range" min="0" step="any" aria-label="Seek">
        <span data-time></span>
      </div>
      <label class="song-player-volume">Volume
        <input type="range" min="0" max="100" value="100">
      </label>
      <details class="song-words" hidden>
        <summary>Lyrics</summary>
        <select aria-label="Lyrics language">
          <option value="both">Quechua + English</option>
          <option value="qu">Quechua</option>
          <option value="en">English</option>
        </select>
        <div class="song-lines"></div>
      </details>
      <p class="song-player-status" role="status"></p>`;
    const title = panel.querySelector("h3");
    title.id = album.id + "-player-title";
    const player = {
      queue,
      index: 0,
      title,
      previous: panel.querySelector("[data-previous]"),
      play: panel.querySelector("[data-play]"),
      next: panel.querySelector("[data-next]"),
      seek: panel.querySelector(".song-player-progress input"),
      time: panel.querySelector("[data-time]"),
      volume: panel.querySelector(".song-player-volume input"),
      words: panel.querySelector("details"),
      lines: panel.querySelector(".song-lines"),
      status: panel.querySelector("[role=status]")
    };

    player.words.querySelector("select").onchange = event => {
      player.lines.dataset.language = event.target.value;
    };
    player.play.addEventListener("click", () => {
      if (activePlayer === player && !audio.paused && !audio.ended) {
        ++playRequest;
        audio.pause();
        render(player);
      } else {
        play(player, player.index);
      }
    });
    player.previous.addEventListener("click", () => play(player, player.index - 1));
    player.next.addEventListener("click", () => play(player, player.index + 1));
    player.seek.addEventListener("input", () => {
      if (activePlayer === player && Number.isFinite(audio.duration)) {
        audio.currentTime = player.seek.valueAsNumber;
        render(player);
      }
    });
    player.volume.addEventListener("input", () => {
      audio.volume = player.volume.valueAsNumber / 100;
    });

    queue.forEach((track, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "song-player-track";
      button.textContent = track.title;
      button.addEventListener("click", () => play(player, index));
      track.row.replaceChildren(track.row.querySelector(".n"), button);
      track.button = button;
    });
    album.querySelector(".seal-card, .play-col > .player")?.remove();
    album.querySelector(".play-col").prepend(panel);
    render(player);
    return player;
  }

  document.querySelectorAll(".album").forEach(album => {
    const sources = recordings[album.id];
    if (!sources) return;
    const release = album.dataset.release;
    if (release && !(new Date(release + "T00:00:00") <= Date.now())) return;

    const queue = [];
    album.querySelectorAll(".tracks li").forEach((row, index) => {
      const source = sources[index + 1];
      if (!source) return;
      const number = row.querySelector(".n").textContent;
      const title = row.textContent.trim().slice(number.length).trim();
      queue.push({ row, title, lines: verses[album.id]?.[index + 1] || [], url: new URL(source, waveBase).href });
    });
    if (queue.length) players.push(createPlayer(album, queue));
  });

  if (!players.length) return;
  document.body.append(audio);

  ["play", "playing", "pause", "emptied", "durationchange", "timeupdate"].forEach(type => {
    audio.addEventListener(type, () => {
      if (activePlayer) render(activePlayer);
    });
  });
  audio.addEventListener("volumechange", () => {
    players.forEach(player => { player.volume.value = audio.volume * 100; });
  });
  audio.addEventListener("error", () => {
    if (!activePlayer || !audio.error) return;
    activePlayer.status.textContent = "Recording unavailable. Try again or choose another track.";
    render(activePlayer);
  });
  audio.addEventListener("ended", () => {
    if (!activePlayer || !audio.ended) return;
    if (activePlayer.index < activePlayer.queue.length - 1) {
      play(activePlayer, activePlayer.index + 1);
    } else {
      render(activePlayer);
    }
  });
})();
