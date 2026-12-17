(function () {
  "use strict";

  const recordings = {};
  for(const a of waveCatalog.albums){
    recordings['album-'+a.n] ??= Object.fromEntries(a.tracks.map((t,i)=>[i+1,t.audio]));
  }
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
    if(active) display(player,track,playing,currentTime,duration);
    if (player.title.textContent !== track.title) player.title.textContent = track.title;
    player.play.setAttribute("aria-label", (playing ? "Pause " : "Play ") + track.title);
    player.play.textContent = playing ? "Pause" : "Play";
    player.previous.disabled = player.index === 0 && (!active || players[0]===player);
    player.next.disabled = player.index === player.queue.length - 1 && (!active || players.at(-1)===player);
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

  let studyURL;
  async function play(player, index, start) {
    const request = ++playRequest;
    const oldPlayer = activePlayer;
    const track = player.queue[index];
    const sourceChanged = oldPlayer !== player || player.index !== index || audio.error || !audio.src;
    if(sourceChanged && track.study){
      // Small preview clips need seeking even on static hosts without HTTP ranges.
      audio.pause();
      try {
        const response=await fetch(track.url);
        if(!response.ok) throw new Error();
        const clip=await response.blob();
        if(request!==playRequest) return;
        if(studyURL) URL.revokeObjectURL(studyURL);
        studyURL=URL.createObjectURL(clip);
      }catch{
        if(request===playRequest) player.status.textContent='This study could not load. Choose another track or retry.';
        return;
      }
    }
    activePlayer = player;
    player.index = index;
    player.status.textContent = "";

    if (sourceChanged) {
      audio.src = track.study ? studyURL : track.url;
      audio.load();
    } else if (audio.ended) {
      audio.currentTime = 0;
    }
    if(Number.isFinite(start)) audio.currentTime=Math.max(0,start);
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
      <p class="song-player-status" role="status"></p>`;
    if(waveCatalog.albums[Number(album.id.slice(6))-1].study){
      const note=document.createElement('small');
      note.className='study-label';
      note.textContent='Instrumental study · demo audio';
      panel.prepend(note);
    }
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
      status: panel.querySelector("[role=status]")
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
    player.previous.addEventListener("click", () => player.index===0 ? advance(-1) : play(player, player.index - 1));
    player.next.addEventListener("click", () => player.index===player.queue.length-1 ? advance(1) : play(player, player.index + 1));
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
    if (!waveCatalog.albums[Number(album.id.slice(6))-1].study && release && !(new Date(album.dataset.instant || release + "T00:00:00") <= Date.now())) return;

    const queue = [];
    album.querySelectorAll(".tracks li").forEach((row, index) => {
      const source = sources[index + 1];
      if (!source) return;
      const number = row.querySelector(".n").textContent;
      const title = row.textContent.trim().slice(number.length).trim();
      queue.push({ row, title, study:waveCatalog.albums[Number(album.id.slice(6))-1].study, url: new URL(source, waveBase).href });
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
    if(stop.value==="track" || (stop.value==="album" && activePlayer.index===activePlayer.queue.length-1)) return;
    advance(1);
  });
  const order=players.flatMap(player=>player.queue.map((track,index)=>({player,index,track})));
  const strip=document.createElement('aside');
  strip.className='turntable';
  strip.hidden=true;
  strip.setAttribute('aria-label','Now playing');
  strip.innerHTML=`<button class="expand-song"><img alt=""><span></span></button>
    <input type="range" min="0" step=".1" aria-label="Song position">
    <div><button aria-label="Previous song">Ⅰ‹</button><button>Play</button><button aria-label="Next song">›Ⅰ</button>
    <output></output><select aria-label="After playback"><option value="all">Continue</option>
    <option value="album">Stop after album</option><option value="track">Stop after song</option></select>
    <button aria-label="Copy timestamp">↗</button><button aria-label="Dismiss player">×</button></div>`;
  document.body.append(strip);
  const [expand,prev,toggle,next,share,close]=strip.querySelectorAll('button');
  const stop=strip.querySelector('select'), seek=strip.querySelector('input');
  const volume=document.createElement('input');
  volume.type='range';
  volume.min=0;
  volume.max=100;
  volume.value=100;
  volume.className='master-volume';
  volume.setAttribute('aria-label','Song volume');
  volume.oninput=()=>audio.volume=volume.valueAsNumber/100;
  audio.addEventListener('volumechange',()=>volume.value=audio.volume*100);
  strip.append(volume);
  let current, dismissed=false;
  const session=navigator.mediaSession;
  function advance(delta){
    const to=order[order.findIndex(e=>e.track===current)+delta];
    if(to) play(to.player,to.index);
  }
  prev.onclick=()=>advance(-1);
  next.onclick=()=>advance(1);
  toggle.onclick=()=>activePlayer.play.click();
  close.onclick=()=>{dismissed=strip.hidden=true; current.button.focus();};
  seek.oninput=()=>audio.currentTime=seek.valueAsNumber;
  expand.onclick=()=>{
    const dialog=document.querySelector('.listening');
    if(!dialog.open) dialog.addEventListener('close',()=>expand.focus({preventScroll:true}),{once:true});
    current.row.closest('.album').querySelector('.open-listening').click();
  };
  share.onclick=async()=>{
    const link=waveBase.href+'#'+current.row.id+'?t='+Math.floor(audio.currentTime);
    try { await navigator.clipboard.writeText(link); share.textContent='✓'; setTimeout(()=>share.textContent='↗',1800); }
    catch { prompt('Copy song link',link); }
  };
  function musicKeys(){
    if(!session) return;
    const actions={play:()=>play(activePlayer,activePlayer.index),pause:()=>audio.pause(),
      previoustrack:prev.onclick,nexttrack:next.onclick,seekto:e=>audio.currentTime=e.seekTime,
      seekbackward:e=>audio.currentTime=Math.max(0,audio.currentTime-(e.seekOffset||10)),
      seekforward:e=>audio.currentTime+=e.seekOffset||10};
    for(const [key,fn] of Object.entries(actions)){
      try { session.setActionHandler(key,e=>{if(current) fn(e);}); } catch {}
    }
  }
  musicKeys();
  document.addEventListener('wave-music-keys',musicKeys);
  function display(player,track,playing,time,duration){
    const album=track.row.closest('.album');
    if(current!==track){
      const cross=current && !album.contains(current.row);
      current=track;
      const meta=waveCatalog.albums[Number(album.id.slice(6))-1];
      const src=album.querySelector('.cover').src;
      expand.querySelector('img').src=src;
      expand.querySelector('span').textContent=track.title+' · '+meta.title;
      prev.disabled=track===order[0].track;
      next.disabled=track===order.at(-1).track;
      if(session && window.MediaMetadata) session.metadata=new MediaMetadata({
        title:track.title+(meta.study?" · Demo":""),album:meta.title,artist:meta.artist||'',artwork:[{src}]});
      if(document.querySelector('.listening[open]') && !document.querySelector('.listening').contains(player.play)) expand.click();
      if(cross && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        expand.animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1}],1200);
    }
    if(playing) dismissed=false;
    strip.hidden=dismissed;
    close.disabled=playing;
    toggle.textContent=playing?'Pause':'Play';
    seek.max=duration;
    seek.disabled=!duration;
    seek.value=time;
    strip.querySelector('output').textContent=formatTime(time)+' / '+formatTime(duration);
    document.dispatchEvent(new CustomEvent('wave-progress',{detail:{album,row:track.row,time,fraction:duration?time/duration:0}}));
    if(!duration) return;
    try {
      const mode=document.querySelector('.listening[open] [aria-pressed=true][data-mode],.listening[open] [aria-pressed=true][data-ceremony]');
      localStorage.waveSong=JSON.stringify({id:track.row.id,time,mode:mode?.hasAttribute('data-mode')?'mode':mode?'ceremony':'',full:!!document.querySelector('.listening[open]')});
      session?.setPositionState?.({duration,position:Math.min(duration,time),playbackRate:1});
    } catch {}
  }
  document.addEventListener("wave-line",({detail})=>{
    const e=order.find(item=>item.track.row===detail.row);
    if(e) play(e.player,e.index,detail.time);
  });
  function invite(id,time,mode,full){
    const entry=order.find(e=>e.track.row.id===id);
    if(!entry || !Number.isFinite(time) || !(time>0)) return;
    const link=document.createElement('button');
    link.className='continue-song';
    link.textContent='Continue listening · '+entry.track.title+' · '+formatTime(time);
    link.onclick=()=>{
      play(entry.player,entry.index,time);
      if(full) expand.click();
      if(mode==='mode'||mode==='ceremony') document.querySelector('[data-'+mode+'][aria-pressed=false]')?.click();
      link.remove();
    };
    return link;
  }
  try {
    const saved=JSON.parse(localStorage.waveSong);
    const link=invite(saved.id,saved.time,saved.mode,saved.full);
    if(link) document.querySelector('.hero-content').append(link);
  } catch {}
  document.addEventListener('wave-seek',({detail:{row,seconds}})=>{
    document.querySelector('.tracks .continue-song')?.remove();
    const link=invite(row.id,seconds);
    if(link) row.append(link);
  });
})();
