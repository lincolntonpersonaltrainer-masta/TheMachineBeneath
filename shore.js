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
    book.style.setProperty('--turn', Math.max(-42, Math.min(23, turn)) + 'deg');
  });
  book.addEventListener('lostpointercapture', () => {
    start = undefined;
    book.style.removeProperty('--turn');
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
    if (phase !== 3 && phase !== 4) return;
    for (let i = 0; i < 1200; i++) {
      const t = random();
      const x = w * (1 - .43 * t);
      const height = h * (.59 + .22 * t ** 2 + (phase === 4 ? .17 : 0));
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
