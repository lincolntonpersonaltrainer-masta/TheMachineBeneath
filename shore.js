// Rotate the whole binding, including the cut edge and the back board.
(() => {
  const book = world.querySelector('.book-wrap');
  let start;
  book.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || bookMotionPreference.matches) return;
    start = e.clientX;
    book.setPointerCapture(e.pointerId);
  });
  book.addEventListener('pointermove', e => {
    if (start === undefined || !book.hasPointerCapture(e.pointerId)) return;
    const turn = 50 * (e.clientX - start) / book.offsetWidth;
    book.style.setProperty('--drag-light', Math.max(-30, Math.min(30, turn)) + '%');
    book.style.setProperty('--turn', Math.max(-42, Math.min(23, turn)) + 'deg');
  });
  book.addEventListener('lostpointercapture', () => {
    start = undefined;
    book.style.removeProperty('--turn');
    book.style.removeProperty('--drag-light');
  });

  const shore = world.querySelector('.shore');
  const canvas = shore.querySelector('.spray');
  const ctx = canvas.getContext('2d');
  // Fixed seed keeps stippling in place through resize and phase changes.
  function engrave() {
    let seed = 47;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const w = shore.clientWidth, h = shore.clientHeight;
    const scale = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.scale(scale, scale);
    const phase = Number(world.dataset.phase);
    const reflection = phase === 1 || phase === 5;
    const y = h * (phase === 5 ? .89 : .85);
    for (let i = 0; i < 950; i++) {
      const depth = random() ** 1.7;
      const left = random() * w;
      const top = y + depth * h * .15;
      const length = (1 + random() * 18) * (.4 + depth);
      const glow = reflection && Math.abs(left / w - .4) < .03 + depth * .2 * random();
      ctx.strokeStyle = glow ? '#ffeda4' : i % 4 ? '#66432555' : '#ffefcfab';
      ctx.lineWidth = .3 + depth * random();
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.quadraticCurveTo(left + length / 2, top - depth * 2, left + length, top);
      ctx.stroke();
    }
    if (phase === 4) {
      // White lace along the receding water. Individual marks follow the
      // rounded edge of each fan instead of scattering over the dialogue.
      for (let fan=0;fan<13;fan++) {
        const cx=w*fan/12, cy=h*(.918+.02*Math.sin(fan*1.9));
        for (let i=0;i<450;i++) {
          const angle=random()*Math.PI;
          const radius=1-random()**3*.65;
          const x=cx+Math.cos(angle)*radius*w*.082;
          const top=cy-Math.sin(angle)*radius*h*.045;
          ctx.fillStyle=i%7 ? '#fff9e4af' : '#9d764571';
          ctx.fillRect(x,top+random()*2,random()*3,.85);
        }
      }
    }
    if (phase !== 3) return;
    for (let i = 0; i < 1200; i++) {
      const t = random();
      const x = w * (1 - .43 * t);
      const height = h * (w < 701 && h > w ? .78 + .095*t*t : .59 + .22*t*t);
      const dy = (random() - .5) * h * .12 * random();
      ctx.fillStyle = i % 5 ? '#fff8dfbf' : '#ae721790';
      ctx.fillRect(x, height + dy, .5 + random(), .5 + random());
    }
  }
  new ResizeObserver(engrave).observe(shore);
  new MutationObserver(engrave).observe(world, { attributeFilter: ['data-phase'] });
  function drift() {
    if (bookVisible) shore.style.setProperty('--drift', (canAnimateBook() ? Math.min(scrollY * .014, 10) : 0) + 'px');
  }
  addEventListener('scroll', drift, { passive: true });
  new MutationObserver(drift).observe(world, { attributeFilter: ['data-motion-paused'] });
})();

// Derive two printing plates from the supplied artwork. The title takes a
// shallow bevel, while only warm, saturated pixels receive reflected light.
(() => {
  const binding = world.querySelector('.binding');
  const cover = binding.querySelector('.book-cover');
  function print() {
    const relief = document.createElement('canvas');
    relief.width = Math.min(900, cover.naturalWidth);
    relief.height = Math.round(relief.width * cover.naturalHeight / cover.naturalWidth);
    const w = relief.width, h = relief.height;
    const c = relief.getContext('2d', {willReadFrequently:true});
    c.drawImage(cover, 0, 0, w, h);
    const ink = c.getImageData(0, 0, w, h).data;
    const foil = c.createImageData(w, h);
    const bevel = c.createImageData(w, h);
    for (let i = 4*w; i < ink.length-4*w; i+=4) {
      const y = i / ink.length;
      const contrast = ink[i-4*w] - ink[i+4*w];
      if (y > .21 && y < .46 && Math.abs(contrast)>45) {
        const tone = contrast > 0 ? 255 : 20;
        bevel.data.set([tone,tone,tone,Math.abs(contrast)*.68],i);
      }
      const warmth = ink[i]-ink[i+2];
      if (y > .46 && warmth > 26 && ink[i]>90 && ink[i+1]>60) {
        foil.data.set([255,228,148,(warmth-26)*2.6],i);
      }
    }
    c.putImageData(bevel,0,0);
    const gold = relief.cloneNode();
    gold.getContext('2d').putImageData(foil,0,0);
    relief.className='letterpress';
    gold.className='gilding';
    for (const layer of [relief,gold]) layer.setAttribute('aria-hidden','true');
    binding.append(relief,gold);
  }
  if (cover.complete && cover.naturalWidth) print();
  else cover.addEventListener('load',print,{once:true});
})();
