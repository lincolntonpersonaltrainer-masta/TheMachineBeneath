// The same grains separate, fall, settle and become water. Sample the field
// against the square sleeve so it stays registered when the text reflows.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.min(1, Math.max(0, n));
  const tau = Math.PI * 2;
  const grains = Array.from({length:420}, (_,i) => ({
    x: (i*.618033989)%1, y:(i*.754877666)%1,
    size: .36 + (i*37%19)/16, speed: .5 + (i%23)/19
  }));

  function illuminate({pen:c, number:n}, t) {
    c.clearRect(-500,-500,1000,1000);
    c.lineWidth = .85;
    c.strokeStyle = ['','#ffdb96','#edaa5b','#c48561','#ffbc74','#ffdda3','#ffc676','#fff6d2'][n];
    c.fillStyle = c.strokeStyle;
    const dot = (x,y,r) => {
      c.beginPath();
      c.arc(x,y,r,0,tau);
      c.fill();
    };
    if (n===1) {
      // A single loose bead travels from the outer circle to Becoming.
      const d=353+95*clamp((t-.46)*2);
      for(let i=16;i>0;i--) {
        c.globalAlpha=1/i;
        dot(d*.707,-d*.707,i*.84);
      }
      return;
    }
    if (n===2) {
      const x=249+41*t, y=-249-41*t;
      for(let i=0;i<56;i++) {
        c.globalAlpha=.14+.12*Math.sin(i);
        c.beginPath();
        c.moveTo(x,y);
        c.quadraticCurveTo(332+i*1.9,5-i*6,310-i*11,350-96*t);
        c.stroke();
      }
      for (const p of grains) {
        const a=p.x*tau, d=p.y*170*t;
        c.globalAlpha=1-p.y;
        dot(x+d*Math.cos(a),y+d*Math.sin(a),p.size);
      }
      return;
    }
    if(n===3 || n===4) {
      for(const p of grains) {
        const x=800*p.x-400;
        const ground=315-x*x*.00137;
        const fall=((p.y+t*p.speed)%1)*1000-500;
        const caught=1-(1-clamp(t*1.6+p.y*.54))**3;
        const y=n===3 ? fall : (p.y*710-500)*(1-caught)+(ground-p.y*50)*caught;
        const len=n===3 ? 7*p.speed : 7-6*caught;
        c.globalAlpha=.45+p.y*.45;
        c.beginPath();
        c.moveTo(x,y-len);
        c.lineTo(x+p.size*1.9,y);
        c.lineTo(x-1,y+1.3);
        c.fill();
      }
      return;
    }
    if(n===5) {
      for(const p of grains) {
        const distance=p.y**1.6;
        const y=255+distance*155;
        const x=(p.x-.5)*(150+distance*610)+Math.sin(p.y*90+t*10)*16;
        c.globalAlpha=.62*(1-distance);
        c.fillRect(x,y,2+7*p.speed,p.size*.7);
      }
      return;
    }
    if(n===6) {
      for(let i=0;i<2;i++) {
        const r=414+i*14;
        c.globalAlpha=.55;
        c.beginPath();
        c.arc(0,0,r,0,tau);
        c.stroke();
        for(let k=0;k<72;k++) {
          const a=tau*k/72+(i?1:-1)*t*.48;
          const x=Math.cos(a), y=Math.sin(a);
          c.beginPath();
          c.moveTo(x*r,y*r);
          const tick=r+(k%6?4:12);
          c.lineTo(x*tick,y*tick);
          c.stroke();
        }
      }
      return;
    }
    // The last movement gathers the earlier circles and broken rays into a rim.
    for(let i=0;i<6;i++) {
      c.globalAlpha=.19+t*.32;
      c.beginPath();
      c.ellipse(0,0,326+i*17*(1-t),250+76*t+i*21*(1-t),i*(1-t),0,tau);
      c.stroke();
    }
    for(const p of grains) {
      const a=tau*p.x;
      const d=320+(1-t)*(p.y-.5)*330;
      c.globalAlpha=.43+p.y*.4;
      dot(Math.cos(a)*d,Math.sin(a)*d,p.size*1.4);
    }
  }

  const active = new Set();
  let frame;
  function render() {
    frame=0;
    for(const scene of active) {
      const {album, wrap, pen, link} = scene;
      const rect = album.getBoundingClientRect();
      const t = reduced.matches ? .8 : clamp((innerHeight-rect.top)/(innerHeight+rect.height));
      const side=Math.min(1400, Math.ceil(wrap.offsetWidth*2*devicePixelRatio));
      if(!side) continue;
      if(pen.canvas.width!==side) {
        pen.canvas.width=pen.canvas.height=side;
        pen.setTransform(side/1000,0,0,side/1000,side/2,side/2);
      }
      illuminate(scene,t);
      album.style.setProperty('--arrival',t.toFixed(3));
      if(link) {
        const through=reduced.matches?1:clamp((innerHeight-rect.bottom)/(.68*innerHeight));
        link.style.setProperty('--reveal',through.toFixed(3));
      }
    }
  }
  function schedule() { if(!frame) frame=requestAnimationFrame(render); }
  const scenes=new Map();
  const watch=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      const scene=scenes.get(entry.target);
      if(entry.isIntersecting) active.add(scene);
      else {
        active.delete(scene);
        scene.pen.canvas.width=scene.pen.canvas.height=0;
      }
    }
    schedule();
  },{rootMargin:'160px 0px'});
  document.querySelectorAll('.album').forEach((album,i)=>{
    const wrap=album.querySelector('.cover-wrap');
    const canvas=document.createElement('canvas');
    canvas.className='filaments';
    canvas.setAttribute('aria-hidden','true');
    wrap.prepend(canvas);
    const link=album.querySelector('.interlude');
    link?.querySelectorAll('path').forEach(path=>path.setAttribute('pathLength','1'));
    scenes.set(album,{album,wrap,link,number:i+1,pen:canvas.getContext('2d')});
    watch.observe(album);
  });
  addEventListener('scroll',()=>{if(!reduced.matches) schedule();},{passive:true});
  addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
})();
