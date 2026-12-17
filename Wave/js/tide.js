/* A wave engraved in successive contours. The curl and the undertow share a tip. */
(() => {
  const hero = document.querySelector('.hero');
  const canvas = document.createElement('canvas');
  canvas.className = 'gold-tide';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');

  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const scale = Math.min(2, devicePixelRatio, 3400 / width);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(canvas.width / 1500, 0, 0, canvas.height / 640, 0, 0);
    let seed = 71;
    function rand() {
      seed = seed * 16807 % 2147483647;
      return seed / 2147483647;
    }
    const gold = ctx.createLinearGradient(0, 0, 1500, 0);
    gold.addColorStop(0, '#a68045');
    gold.addColorStop(.3, '#694626');
    gold.addColorStop(.59, '#372918');
    gold.addColorStop(.81, '#ffe7a9');
    gold.addColorStop(1, '#855524');
    ctx.strokeStyle = gold;
    for (let i = 0; i < 360; i++) {
      const t = i / 360;
      const lift = 180 * t * t;
      const x = 1090 + t * 180 + 10 * Math.sin(t * 28);
      const y = 183 + lift + rand() * 12;
      ctx.lineWidth = .3 + rand() * .9;
      ctx.globalAlpha = .08 + rand() * .38;
      ctx.beginPath();
      ctx.moveTo(-10, 295 + 250 * t);
      ctx.bezierCurveTo(275, 530 - 170 * t, 666, 575 + t * 70, 990 + t * 98, 429 + t * 90);
      ctx.bezierCurveTo(1250 + t * 277, 320 + lift, 1290 + t * 40, 58 + lift, x, y);
      ctx.bezierCurveTo(1200, 32 + lift, 1360, 45 + t * 480, 1520, 287 + t * 302);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffda89';
    for (let i = 0; i < 6500; i++) {
      const t = rand(), x = 1030 + 480 * t;
      const y = 187 - 391 * t + 510 * t * t + (rand() - .5) * 180 * rand() ** 2;
      ctx.globalAlpha = rand() ** 2;
      ctx.fillRect(x, y, rand() * 2.3, rand() * 2);
    }
  }
  new ResizeObserver(draw).observe(canvas);
  {
    // Pick up the incoming gold line in the darkness. Long filaments
    // converge at the lip of the crest in the hero's own coordinates.
    const crest = hero.querySelector('.gold-tide');
    const thread = document.createElementNS('http://www.w3.org/2000/svg','svg');
    thread.setAttribute('aria-hidden','true');
    thread.classList.add('strands');
    hero.prepend(thread);
    function weave() {
      const w = hero.clientWidth, h = hero.clientHeight;
      const y = crest.offsetTop + crest.offsetHeight*.26;
      const start = Math.min(w*.08, hero.querySelector('.symbols').getBoundingClientRect().left/2);
      thread.setAttribute('viewBox','0 0 '+w+' '+h);
      const paths = [];
      for(let i=0;i<112;i++) {
        const t=i/112, bend=.02*Math.sin(i*.43);
        paths.push('M'+start+' '+h*.2+' C'+w*(.13+t*.25)+' '+y*(.45+t*.52)+' '+w*(.47+bend)+' '+y*(1.14-t*.48)+' '+w*(.734+t*.059)+' '+y);
      }
      const path = document.createElementNS(thread.namespaceURI,'path');
      path.setAttribute('d', paths.join(' '));
      const guide = path.cloneNode();
      guide.classList.add('guide');
      guide.setAttribute('d',[paths[3],paths[49],paths[104]].join(' '));
      thread.replaceChildren(path,guide);
    }
    new ResizeObserver(weave).observe(hero);
  }
  const marks = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  hero.querySelectorAll('.symbols a').forEach((link, i) => {
    const art = document.querySelector(link.hash + ' .cover');
    link.style.setProperty('--sleeve', 'url("' + art.src + '")');
    link.style.setProperty('--dip', [0, 25, 41, 47, 41, 25, 0][i] + 'px');
    const numeral = document.createElement('small');
    numeral.textContent = marks[i];
    numeral.setAttribute('aria-hidden', 'true');
    link.prepend(numeral);
  });
})();
