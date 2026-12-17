// Copperplate landscapes. Adjacent sheets share the same ridge at their cut.
(() => {
  const albums = [...document.querySelectorAll('.album')];
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.querySelector('.listening');
  const {sin, cos, PI} = Math;
  const tau = 2 * PI;
  const paper = document.querySelector('.return-paper');

  function plate(host, name) {
    const canvas = document.createElement('canvas');
    canvas.className = name;
    canvas.setAttribute('aria-hidden', 'true');
    host.prepend(canvas);
    return canvas;
  }

  function landscape(canvas, movement, shore = false) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio, 2, 2400 / Math.max(w,h));
    canvas.width = w * scale;
    canvas.height = h * scale;
    const pen = canvas.getContext('2d');
    pen.scale(scale,scale);
    let seed = 171 + movement;
    function random() {
      seed = seed * 16807 % 2147483647;
      return seed / 2147483647;
    }
    const rect = canvas.getBoundingClientRect();
    const cover = canvas.parentElement.querySelector('.cover')?.getBoundingClientRect();
    const cx = shore ? w/2 : cover.left + cover.width/2 - rect.left;
    const cy = shore ? h*.56 : cover.top + cover.height/2 - rect.top;
    const water = shore ? h*.48 : cy + cover.height*(movement===4 ? .135 : .02);
    const ink = shore ? '115,64,20' : '245,193,112';
    function line(points, opacity, width = .65) {
      pen.beginPath();
      for (const [x,y] of points) pen.lineTo(x,y);
      pen.strokeStyle = 'rgba('+ink+','+opacity+')';
      pen.lineWidth = width;
      pen.stroke();
    }
    function sweep(fn, count = 180) {
      return Array.from({length:count+1}, (_,i)=>fn(i/count));
    }
    // Fade the engraving under the reading column, regardless of which side it occupies.
    const reading = canvas.parentElement.querySelector('.tracks-col')?.getBoundingClientRect();
    const glow = pen.createRadialGradient(cx,cy,0,cx,cy,w*.53);
    glow.addColorStop(0,'rgba('+ink+',.23)');
    glow.addColorStop(1,'rgba('+ink+',0)');
    pen.fillStyle = glow;
    pen.fillRect(0,0,w,h);
    // Engrave successive contour lines in continuous document coordinates.
    if (!shore) {
      for(let i=0;i<96;i++) {
        const t=i/96, z=movement+t;
        line(sweep(u=>{
          const relief = sin(13*u+z*3)+.37*sin(31*u-z*7)+.12*cos(92*u+z*5);
          return [u*w,h*(t+.074*relief*sin(PI*t))];
        }),.055+.07*random());
      }
    }
    if ([1,4,5].includes(movement)) {
      const horizon = water/h;
      for(let i=0;i<2200;i++) {
        const depth=random(), y=h*(horizon+depth*(1-horizon));
        const river=movement===5 ? .21*depth*sin(depth*11) : 0;
        const spread=movement===4 ? .6 : .025+depth*(movement===5 ? .09 : .25);
        const x=cx+w*(river+(random()-random())*spread);
        line([[x,y],[x+random()*w*.044,y+random()]],random()*.35);
      }
      for(let i=0;i<27;i++) {
        line(sweep(u=>[w*u,h*horizon-i*(1+sin(u*7+i*.04)+.22*cos(u*39))]),.19);
      }
    } else if (movement===2) {
      function lightning(x,y,length,bend,level) {
        const points=[[x,y]];
        for(let i=0;i<30;i++) {
          x+=length*(bend+random()-.5)/9;
          y+=length/30;
          points.push([x,y]);
          if(level && i%8===4) lightning(x,y,length*.43,random()-.5,level-1);
        }
        line(points,.23+.16*level,.45+level*.36);
      }
      lightning(cx,h*.05,h*.78,.01,2);
    } else if (movement===3) {
      for(const side of [-1,1]) {
        for(let i=0;i<150;i++) {
          line(sweep(t=>[cx+side*w*(.018+.26*(1-t)**2+i*.003+.013*sin(t*22+i*.08)+random()*.003),t*h]),random()*.27);
        }
      }
    } else if (movement===6) {
      for(let i=1;i<130;i++) {
        const radius=i*w*.005;
        line(sweep(t=>[cx+radius*cos(t*tau),cy+radius*sin(t*tau)+4*sin(17*t*tau+i*.1)]),random()*.28);
      }
    } else {
      for(let i=0;i<480;i++) {
        const x=w*random();
        line([[cx,cy],[x,h*(1+random()*.25)]],random()*.27);
      }
    }
    if (reading && w > 760) {
      const left = reading.left-rect.left;
      const right = reading.right-rect.left;
      const shade = pen.createLinearGradient(left-85,0,right+85,0);
      const edge = 85/(reading.width+170);
      shade.addColorStop(0,'transparent');
      shade.addColorStop(edge,'rgba(0,0,0,.88)');
      shade.addColorStop(1-edge,'rgba(0,0,0,.88)');
      shade.addColorStop(1,'transparent');
      pen.globalCompositeOperation='destination-out';
      pen.fillStyle=shade;
      pen.fillRect(left-85,0,reading.width+170,h);
    }
  }

  // Bend the cloth around a half-cylinder between the front and back boards.
  const spine = document.querySelector('.spine-cloth');
  if (spine) {
    const bands=16;
    for(let i=0;i<bands;i++) {
      const angle=PI*((i+.5)/bands-.5);
      const strip=document.createElement('i');
      strip.style.transform='rotateY('+angle+'rad) translateZ(calc(var(--depth) * .5))';
      strip.style.backgroundColor='hsl(37 42% '+(49+30*cos(angle+.48))+'%)';
      spine.append(strip);
    }
    const circle=document.querySelector('.return-circle');
    const seam=document.querySelector('.seam-start');
    document.querySelector('#beginAgain').addEventListener('click',()=>{
      if(quiet.matches) return;
      const from=circle.getBoundingClientRect();
      const ring=document.createElement('i');
      ring.className='travel-ring';
      document.body.append(ring);
      const start=performance.now();
      function carry(now) {
        const t=Math.min(1,(now-start)/1300);
        const blend=t*t*(3-2*t);
        const end=seam.getBoundingClientRect();
        const x=(from.left+from.width/2)*(1-blend)+end.left*blend;
        const y=(from.top+from.height/2)*(1-blend)+end.top*blend;
        ring.style.transform='translate('+x+'px,'+y+'px) scale('+(1-.9*t)+')';
        if(t<1) requestAnimationFrame(carry);
        else ring.remove();
      }
      requestAnimationFrame(carry);
    });
  }

  // One unbroken set of contour lines joins the sheets at their registration points.
  const atlas = document.querySelector('.albums');
  const join = document.createElementNS('http://www.w3.org/2000/svg','svg');
  join.classList.add('watershed');
  join.setAttribute('aria-hidden','true');
  atlas.prepend(join);
  function register() {
    const bounds=atlas.getBoundingClientRect();
    const width=bounds.width;
    join.setAttribute('viewBox','0 0 '+width+' '+bounds.height);
    const landmarks=albums.map(album=>{
      const sleeve=album.querySelector('.cover').getBoundingClientRect();
      const side=sleeve.left+sleeve.width/2-bounds.left < width/2 ? 1 : -1;
      return {x:side===1 ? 0 : width, y:sleeve.top+sleeve.height/2-bounds.top,
        cut:album.getBoundingClientRect().bottom-bounds.top,side};
    });
    const paths=[];
    for(let strand=0;strand<19;strand++) {
      const delta=strand-9;
      let d='M '+width/2+' 0';
      for(const {x,y,cut,side} of landmarks) {
        const margin=x+side*(6+delta*1.5);
        const middle=width/2+delta*2;
        d+=' Q '+margin+' '+(y-245)+' '+margin+' '+y;
        d+=' C '+margin+' '+(cut-64)+' '+(middle-side*88)+' '+(cut+delta*3)+' '+middle+' '+cut;
      }
      paths.push(d);
    }
    const ridge=document.createElementNS(join.namespaceURI,'path');
    ridge.setAttribute('d',paths.join(' '));
    join.replaceChildren(ridge);
    if(!paper) {
      const played=document.createElementNS(join.namespaceURI,'path');
      played.setAttribute('d',paths[9]);
      played.setAttribute('pathLength','1');
      played.setAttribute('class','crack-played');
      join.append(played);
    }
  }
  const registration=new ResizeObserver(register);
  albums.forEach(album=>registration.observe(album));

  const sheets = albums.map(album=>plate(album,'landscape'));
  const visible = new Set();
  const resize = new ResizeObserver(entries=>{
    for(const {target} of entries) {
      if(visible.has(target)) landscape(target,sheets.indexOf(target)+1);
    }
  });
  const nearby = new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) {
      if(isIntersecting) {
        visible.add(target);
        landscape(target,sheets.indexOf(target)+1);
      } else {
        visible.delete(target);
        target.width=1;
      }
    }
  },{rootMargin:'500px'});
  sheets.forEach(sheet=>{resize.observe(sheet); nearby.observe(sheet);});

  if(paper) {
    const echo = plate(paper,'echo');
    let chosen;
    function remember(album) {
      if(!album || chosen===album) return;
      chosen=album;
      landscape(echo,albums.indexOf(album)+1,true);
    }
    new ResizeObserver(()=>{
      if(chosen) landscape(echo,albums.indexOf(chosen)+1,true);
    }).observe(echo);
    document.addEventListener('click',event=>{
      const link=event.target.closest('a[href^="#album-"]');
      if(link) remember(document.getElementById(link.hash.slice(1)));
      const action=event.target.closest('.song-player-track,.open-listening,.inspect-print,[data-play],.song-lines button');
      if(action && event.isTrusted) {
        const title=action.closest('.song-player')?.getAttribute('aria-labelledby');
        remember(action.closest('.album') || albums.find(album=>title===album.id+'-player-title'));
      }
    },true);
  }

  // Mirror the pitch rotations and bell entrances in Wave/tools/studies.py.
  const phrases = [
    [0,7,14,16,14,7,12,7], [0,2,7,9,14,16,19,21],
    [19,15,14,10,7,3,2,0], [0,12,7,16,7,12,4,7],
    [7,14,16,14,7,4,2,0], [0,7,12,3,15,10,7,12],
    [12,19,26,28,19,14,7,0]
  ];
  const score = plate(dialog,'light-score');
  const sound = document.querySelector('body > audio:not(#drone)');
  let frame, active;
  function paint() {
    frame=0;
    if(!active || !dialog.open || dialog.classList.contains('still')) return;
    const {movement,index,seconds} = active;
    const displayed = dialog.querySelector('.listening-art img');
    score.hidden = displayed.src !== albums[movement].querySelector('.cover').src;
    if(score.hidden) return;
    const w=dialog.clientWidth,h=dialog.clientHeight;
    if(score.width!==w || score.height!==h) {
      score.width=w;
      score.height=h;
    }
    const ctx=score.getContext('2d');
    ctx.clearRect(0,0,w,h);
    const beat=quiet.matches ? 8 : sound.currentTime*18/seconds;
    const fade=Math.min(1,Math.max(0,18-beat)/2);
    for(let k=0;k<16;k++) {
      const age=beat-k;
      if(age<0) break;
      const note=phrases[movement][(k+index)%8]+((k+2*index)%7===3?12:0);
      const x=w*(.5+.42*sin(k*2.4+index));
      const y=h*(.59-note/90);
      const attack=Math.exp(-age*5);
      const sustain=Math.exp(-age*.68)*fade;
      // A high partial etches a short glint. A held note leaves a longer reflection.
      const length=w*(.06+.15*sustain);
      const light=ctx.createLinearGradient(x-length,y,x+length,y);
      light.addColorStop(0,'transparent');
      light.addColorStop(.5,'rgba(255,226,155,'+sustain*(.44+.45*attack)+')');
      light.addColorStop(1,'transparent');
      ctx.fillStyle=light;
      for(let ripple=0;ripple<18;ripple++) {
        const offset=sin(ripple*3.7+note)*length*.22;
        ctx.fillRect(x-length+offset,y+ripple*ripple*.4,length*2,.6+attack);
      }
      ctx.strokeStyle='rgba(255,207,128,'+sustain*(.23+.45*attack)+')';
      for(let j=0;j<24;j++) {
        const radius=(age*35+j*4+note)*Math.min(w/650,1);
        ctx.beginPath();
        ctx.ellipse(x,y,radius,radius*(.12+movement*.055),sin(note)*.24,0,tau);
        ctx.stroke();
      }
    }
    if(!quiet.matches && !sound.paused) frame=requestAnimationFrame(paint);
  }
  function redraw() {
    if(!frame) frame=requestAnimationFrame(paint);
  }
  document.addEventListener('wave-progress',({detail})=>{
    const movement=albums.indexOf(detail.album);
    const album=waveCatalog.albums[movement];
    const index=album.tracks.findIndex(track=>track.id===detail.row.id);
    const track=album.tracks[index];
    active=track?.study ? {movement,index,seconds:track.seconds} : null;
    if(!active) score.hidden=true;
    document.documentElement.style.setProperty('--played',detail.fraction);
    redraw();
  });
  new MutationObserver(redraw).observe(dialog,{attributes:true,attributeFilter:['open','class']});
  quiet.addEventListener('change',redraw);
  window.addEventListener('resize',redraw);
})();
