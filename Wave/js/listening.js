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
        <div class="listening-controls"></div><button class="share-movement">Share this movement</button>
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
  const bins = new Uint8Array(512);
  const art=dialog.querySelector('.listening-art');
  art.insertAdjacentHTML('beforeend',`<svg viewBox="-100 -100 200 200" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width=".38">
    <circle r="90"/><circle r="88"/><path pathLength="1" stroke-dasharray="1"/></g>
    <text text-anchor="middle" y="14" fill="currentColor" font-size="46"></text></svg>`);
  const trace=art.querySelector('path');
  // Let browser interpolation spread twelve samples across the room.
  const field=document.createElement('canvas');
  field.width=field.height=12;
  function wash(sleeve){
    if(!sleeve.naturalWidth) return;
    const brush=field.getContext('2d');
    brush.imageSmoothingQuality='high';
    brush.drawImage(sleeve,0,0,12,12);
    dialog.style.setProperty('--sleeve','url('+field.toDataURL()+')');
  }
  let lastAlbum, timer;
  function wake(){
    dialog.classList.remove('idle');
    clearTimeout(timer);
    if(dialog.open) timer=setTimeout(()=>dialog.classList.add('idle'),4200);
  }
  for(const event of ['pointermove','pointerdown','keydown','focusin','wheel']) dialog.addEventListener(event,wake);
  function reveal(f){
    trace.style.strokeDashoffset=1-Math.min(1,f*1.45);
    art.style.setProperty('--reveal',Math.min(1,.24+f*6,(1-f)*6));
  }
  document.addEventListener('wave-progress',({detail})=>{
    detail.album.dataset.fraction=detail.fraction;
    if(lastAlbum===detail.album) reveal(detail.fraction);
  });

  // Read the actual output without routing playback through the visualizer.
  function draw() {
    let peak = 0;
    const signal = signals.get("song") || signals.get("ambient");
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (signal) {
      signal.getByteFrequencyData(bins);
      const band=(start,end)=>bins.slice(start,end).reduce((a,b)=>a+b,0)/(255*(end-start));
      peak=band(1,6)*.16;
      const mid=band(6,70), high=band(70,220);
      context.strokeStyle = "#e8c486";
      context.lineWidth=1;
      for(let i=-6;i<=6;i++){
        context.globalAlpha=Math.max(0,Math.min(.58,.31+mid*2-Math.abs(i)*.12));
        context.beginPath();
        context.moveTo(0,36);
        context.bezierCurveTo(220,36+i*14,500,36-i*14,720,36);
        context.stroke();
      }
      context.globalAlpha=Math.min(.85,high*3);
      context.fillStyle='#ffdf95';
      for(const x of [152,360,568]) context.fillRect(x,34,4,4);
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
      const switching=dialog.open && lastAlbum!==album;
      if(controls.firstElementChild) origin.prepend(controls.firstElementChild);
      lastAlbum=album;
      const meta=waveCatalog.albums[Number(album.id.slice(6))-1];
      art.querySelector('text').textContent=meta.glyph;
      const count=meta.n+5;
      const point=(angle,r)=>[Math.sin(angle)*r,Math.cos(angle)*r].join(',');
      trace.setAttribute('d','M'+Array.from({length:count*2},(_,i)=>point(Math.PI*i/count,i%2?41:88)).join(' L')+' Z');
      reveal(Number(album.dataset.fraction??.72));
      const sleeve=album.querySelector('.cover');
      if(sleeve.complete) wash(sleeve);
      else sleeve.addEventListener('load',()=>{if(lastAlbum===album) wash(sleeve);},{once:true});
      if(switching && !motion.matches){
        art.querySelector('img').animate([{opacity:0,transform:'scale(.85)'},{opacity:0,offset:.36},{}],2100);
        art.querySelector('svg').animate([{opacity:1,transform:'rotate(-30deg)'},{opacity:1,offset:.4},{}],2100);
      }
      origin = button.parentElement;
      const player = origin.querySelector(".song-player");
      if (player) controls.append(player);
      dialog.querySelector("img").src = album.querySelector(".cover").src;
      dialog.querySelector("h2").textContent = album.querySelector(".album-head").lastChild.textContent.trim();
      dialog.querySelector("blockquote").textContent = album.querySelector(".quote").textContent;
      if(!dialog.open) dialog.showModal();
      wake();
      dialog.scrollTop = 0;
      refresh();
    };
  }
})();
