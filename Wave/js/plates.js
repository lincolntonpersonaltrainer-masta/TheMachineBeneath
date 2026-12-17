/* Draw on a square centered on each sleeve. Measurements use the sleeve
   width as one unit, keeping the engraving registered on narrow screens. */
(() => {
  function plate(canvas, number) {
    const c = canvas.getContext('2d');
    const px = Math.min(1600, Math.ceil(canvas.clientWidth * Math.min(2, devicePixelRatio)));
    canvas.width = canvas.height = px;
    c.setTransform(px / 2, 0, 0, px / 2, px / 2, px / 2);
    let seed = number * 917;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const tau = 2 * Math.PI;
    const accent = ['','#efcc83','#edac53','#bd6949','#ffaf5e','#efcc91','#ffb864','#fff1bf'][number];
    c.strokeStyle = c.fillStyle = accent;
    function line(alpha, width, path) {
      c.globalAlpha = alpha;
      c.lineWidth = width / 500;
      c.beginPath();
      path();
      c.stroke();
    }
    function dot(x,y,r,a) {
      c.globalAlpha = a;
      c.beginPath();
      c.arc(x,y,r/500,0,tau);
      c.fill();
    }
    function ring(radius,alpha,weight=1) {
      line(alpha,weight,()=>c.arc(0,0,radius,0,tau));
    }
    function scatter(count) {
      for (let i=0;i<count;i++) dot(random()*2-1,random()*2-1,random()**3*1.6+.3,random()*.72);
    }
    if (number === 1) {
      scatter(1600);
      ring(.706,.64);
      ring(.719,.24);
      for(let i=0;i<240;i++) {
        c.rotate(tau/240);
        line(.49,.7,()=>{ c.moveTo(.735,0); c.lineTo(i%20 ? .743 : .768,0); });
      }
    }
    if (number === 2) {
      function fork(x,y,a,length,depth) {
        const nx=x+length*Math.cos(a), ny=y+length*Math.sin(a);
        line(.14+depth*.055,.25+depth*.18,()=>{ c.moveTo(x,y); c.lineTo(nx,ny); });
        if (depth===0) return;
        fork(nx,ny,a+(random()-.5)*.6,length*.79,depth-1);
        fork(nx,ny,a+(random()>.5?1:-1)*random(),length*.61,depth-1);
      }
      for(let i=0;i<14;i++) fork(.58,-.58, i*tau/14,.15,6);
      for(let i=0;i<28;i++) {
        line(.12,.55,()=>{c.moveTo(-.81,.63); c.lineTo(.58,-.58); c.lineTo(.65+i*.003,.72); c.closePath();});
      }
      for(let i=12;i>0;i--) dot(.58,-.58,i*2,1/i);
    }
    if (number === 3) {
      for(let i=0;i<95;i++) {
        let x=random()*1.8-.9, y=-random();
        line(random()*.52,random()*1.3,()=>{
          c.moveTo(x,y);
          for(let k=0;k<11;k++) {
            x+=(random()-.5)*.046;
            y+=random()*.25;
            c.lineTo(x,y);
            if(random()<.34) c.moveTo(x,y+.06);
          }
        });
      }
    }
    if (number === 4) {
      for(let i=0;i<96;i++) {
        const d=i*.0035;
        line(.09+random()*.28,random()*1.15,()=>{
          c.moveTo(-.92,-.37+d);
          c.bezierCurveTo(-.77, .86+d, .77,.86+d,.92,-.37+d);
        });
      }
      for(let i=0;i<940;i++) {
        const x=random()*1.6-.8;
        dot(x,.61-x*x*.74-random()**3*.19,random()*1.8,random()*.88);
      }
    }
    if (number === 5) {
      for(let i=0;i<74;i++) {
        const t=i/74;
        line(random()*.45,.4+random(),()=>c.ellipse(0,.57,.16+t,.003+t*t*.29,0,0,tau));
      }
      line(.86,1.6,()=>{c.moveTo(-1,.503);c.lineTo(1,.503);});
    }
    if (number === 6) {
      c.font='.046px serif';
      c.textAlign='center';
      c.textBaseline='middle';
      for (let i=0;i<6;i++) {
        const r=.555+i*.046;
        ring(r,.35+i*.065,.8);
        c.rotate(tau/6);
        c.clearRect(-.024,-r-.022,.048,.044);
        c.fillText('○●▲▼■○'[i],0,-r);
      }
      for(let i=0;i<144;i++) {
        c.rotate(tau/144);
        dot(.812,0,i%12? .85 : 2.3,.65);
      }
    }
    if (number === 7) {
      scatter(2400);
      for(let i=0;i<700;i++) {
        c.rotate(tau/700);
        line(random()*.55,random()*1.3,()=>{
          c.moveTo(.46,0);
          c.lineTo(.59+random()**2*.48,0);
        });
      }
      for(let i=0;i<16;i++) ring(.57+random()*.26,.19,.7);
    }
  }

  const observer = new ResizeObserver(entries => {
    for(const entry of entries) plate(entry.target, Number(entry.target.dataset.number));
  });
  const near = new IntersectionObserver(entries=>{
    for(const e of entries) {
      if(e.isIntersecting) observer.observe(e.target);
      else observer.unobserve(e.target);
    }
  },{rootMargin:'600px'});
  document.querySelectorAll('.album .cover-wrap').forEach((wrap,i) => {
    const canvas = document.createElement('canvas');
    canvas.className='engraving';
    canvas.dataset.number=i+1;
    canvas.setAttribute('aria-hidden','true');
    wrap.prepend(canvas);
    near.observe(canvas);
  });
})();

(() => {
  const visible = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('plate-visible',entry.isIntersecting);
  });
  document.querySelectorAll('.album').forEach(album => {
    visible.observe(album);
    const cover = album.querySelector('.cover');
    if (album.id === 'album-5') cover.parentElement.style.setProperty('--reflection','url("' + cover.src + '")');
  });
})();

// Keep the original image in the page for direct links and no-script readers.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  function inspect(cover, trigger) {
    const view = document.createElement('dialog');
    view.className = 'sleeve-view';
    view.setAttribute('aria-label', cover.alt);
    view.innerHTML = '<header><h2></h2><button type="button" autofocus>Close</button></header>' +
      '<div class="print" tabindex="0"></div><footer><span>The Wave</span>' +
      '<button type="button" aria-pressed="false">Zoom</button></footer>';
    const print = view.querySelector('.print');
    const zoom = view.querySelector('footer button');
    const image = new Image();
    image.src = cover.src;
    image.alt = cover.alt;
    print.append(image);
    view.querySelector('h2').textContent = cover.closest('.album').querySelector('.album-head').innerText;
    view.querySelector('header button').onclick = () => view.close();
    const credit = cover.closest('.album').dataset.artworkCredit;
    if (credit) view.querySelector('footer span').textContent = 'Artwork · ' + credit;
    function toggle(event) {
      const rect = image.getBoundingClientRect();
      const side = Math.min(rect.width,rect.height);
      const focus = event.target===image;
      const x = focus ? .5 + (event.clientX-rect.left-rect.width/2)/side : .5;
      const y = focus ? .5 + (event.clientY-rect.top-rect.height/2)/side : .5;
      const large = print.classList.toggle('magnified');
      zoom.setAttribute('aria-pressed', String(large));
      zoom.textContent = large ? 'Fit artwork' : 'Zoom';
      print.scrollLeft = print.scrollWidth*x - print.clientWidth/2;
      print.scrollTop = print.scrollHeight*y - print.clientHeight/2;
    }
    zoom.onclick = image.onclick = toggle;
    view.onclose = () => {
      document.documentElement.classList.remove('viewing-print');
      view.remove();
      trigger.focus({ preventScroll: true });
    };
    document.body.append(view);
    document.documentElement.classList.add('viewing-print');
    view.showModal();
  }

  document.querySelectorAll('.album .cover').forEach(cover => {
    const frame = cover.parentElement;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'inspect-print';
    trigger.setAttribute('aria-label', 'Enlarge ' + cover.alt);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.onclick = () => inspect(cover, trigger);
    trigger.onpointermove = event => {
      if (!motion.matches || event.pointerType !== 'mouse') return;
      const rect = trigger.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      cover.style.transform = 'perspective(900px) rotateY(' + (x-.5)*7 + 'deg) rotateX(' + (.5-y)*7 + 'deg)';
      trigger.style.setProperty('--glint', (x*100) + '%');
    };
    trigger.onpointerleave = () => cover.style.removeProperty('transform');
    frame.append(trigger);
  });
})();

// Small transition engravings in the shared margin between movements.
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const boundaries = [
    'M20 50H171 A29 29 0 1 1 200 79 A29 29 0 0 1 171 50 M200 50 Q232 50 244 24 T380 50',
    'M10 50 Q131 52 176 28 L200 49 212 30 230 54 248 39 390 50 M200 49L190 61 203 74 199 98',
    'M200 0 L197 20 203 29 199 63 M25 37 Q160 24 200 73 Q240 24 375 37',
    'M12 50 Q112 10 200 68 Q288 10 388 50 M130 57 A70 11 0 1 0 270 57 A70 11 0 1 0 130 57',
    'M10 50H154 A46 16 0 1 0 246 50 A46 16 0 1 0 154 50 M246 50H390 M200 20 A30 30 0 1 0 201 20Z',
    'M12 50H388 M200 8V92 M158 8L242 92 M158 92L242 8 M200 18 A32 32 0 1 0 201 18Z'
  ];
  document.querySelectorAll('.album').forEach((album,index) => {
    if (!boundaries[index]) return;
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 400 100');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('interlude');
    for (let i=-3;i<=3;i++) {
      const stroke = document.createElementNS(ns,'path');
      stroke.setAttribute('d',boundaries[index]);
      stroke.setAttribute('transform','translate(200 50) scale('+(1+i*.032)+' '+(1+i*.092)+') translate(-200 -50)');
      stroke.setAttribute('opacity',i ? '.21' : '.86');
      svg.append(stroke);
    }
    const bead = document.createElementNS(ns,'circle');
    bead.setAttribute('cx',index===0 ? 244 : 200);
    bead.setAttribute('cy',[24,49,73,68,50,50][index]);
    bead.setAttribute('r','3');
    svg.append(bead);
    album.append(svg);
  });
})();
