/* The broken line becomes a table of contents at the first movement. */
(() => {
  const base=new URL('../',document.currentScript.src);
  const chapters = waveCatalog.albums;
  const sections = chapters.map(a=>document.getElementById('album-'+a.n));
  const rail = document.createElement('nav');
  rail.className='thread-index';
  rail.setAttribute('aria-label','Movement index');
  const toggle=document.createElement('button');
  toggle.className='index-key';
  toggle.setAttribute('aria-label','Open movement index');
  toggle.setAttribute('aria-haspopup','dialog');
  const menu=document.createElement('dialog');
  menu.className='folio-menu';
  menu.setAttribute('aria-label','Movement index');
  menu.innerHTML='<header><i>The Wave</i><button autofocus>Close ×</button></header>';
  const items = chapters.map((a,i)=>{
    const link = document.createElement('a');
    link.href='#album-'+a.n;
    link.innerHTML='<span></span><b></b>';
    link.querySelector('span').textContent=a.glyph;
    link.querySelector('span').setAttribute('aria-hidden','true');
    link.querySelector('b').textContent=a.title;
    link.style.setProperty('--art','url("'+sections[i].querySelector('.cover').src+'")');
    const other=link.cloneNode(true);
    const section=sections[i];
    if(a.study){
      const schedule=document.createElement('small');
      schedule.className='study-calendar';
      const date=document.createElement('time');
      date.dateTime=a.release;
      date.textContent=new Date(a.release+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
      schedule.append('Provisional date · ',date);
      section.querySelector('.play-col').append(schedule);
    }
    if(new Date(a.releaseAt || a.release+'T00:00:00')<=Date.now()){
      const label=section.querySelector('.sc-when');
      if(label && !a.streams?.length){
        label.firstChild.textContent='Scheduled · ';
        label.closest('.seal-card').setAttribute('aria-label',a.title+' · scheduled '+a.release);
      }
      for(const {label,url} of a.streams||[]){
        if(!url.startsWith('https://')) continue;
        const destination=document.createElement('a');
        destination.href=url;
        destination.textContent=label+' ↗';
        destination.className='record-destination';
        section.querySelector('.play-col').append(destination);
      }
    }
    section.querySelector('.open-listening').addEventListener('click',()=>{
      const share=document.querySelector('.listening .share-movement');
      const url=new URL('share/'+a.slug+'/',base).href;
      share.textContent='Share this movement';
      share.onclick=async()=>{
        try {
          if(navigator.share) await navigator.share({title:a.title,url});
          else {
            await navigator.clipboard.writeText(url);
            share.textContent='Link copied';
          }
        } catch(error){ if(error.name!=='AbortError') prompt('Copy movement link',url); }
      };
    });
    section.tabIndex=-1;
    for(const el of [link,other]) el.onclick=()=>{
      if(menu.open) menu.close();
      sections[i].focus({preventScroll:true});
    };
    rail.append(link);
    menu.append(other);
    return [link,other];
  });
  toggle.onclick=()=>menu.showModal();
  menu.querySelector('button').onclick=()=>menu.close();
  document.body.append(rail,toggle,menu);
  let selected=-2;
  function orient(){
    const y=innerHeight*.46;
    const current=sections.findIndex(section=>{
      const box=section.getBoundingClientRect();
      return box.top<=y && box.bottom>y;
    });
    if(selected===current) return;
    selected=current;
    document.body.classList.toggle('over-abyss',current===2);
    rail.hidden=toggle.hidden=current<0;
    items.forEach((pair,i)=>pair.forEach(a=>{
      if(i===current) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }));
    if(current>=0) toggle.textContent=chapters[current].glyph;
  }
  addEventListener('scroll',orient,{passive:true});
  addEventListener('resize',orient);
  orient();

  function follow(){
    const id=location.hash.slice(1).split('?')[0];
    const chapter=chapters.find(a=>a.slug===id);
    // The root page already uses #return for its closing paper.
    if(chapter && !document.getElementById(id)) sections[chapter.n-1].scrollIntoView();
    const row=document.getElementById(id);
    if(row?.matches('.tracks li')){
      row.tabIndex=-1;
      row.focus({preventScroll:true});
      row.scrollIntoView({block:'center'});
      document.dispatchEvent(new CustomEvent('wave-seek',{detail:{row,seconds:Number(new URLSearchParams(location.hash.split('?')[1]).get('t'))}}));
    }
  }
  addEventListener('hashchange',follow);
  addEventListener('load',follow);
  const skip=document.createElement('a');
  skip.href='#album-1';
  skip.textContent='Skip to the movements';
  skip.className='skip-music';
  document.body.prepend(skip);
})();
