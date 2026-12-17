/* Page ids survive reflow. Store narration separately from the record needle. */
(()=>{
  const {albums,book:{pages,chapters,formats}}=waveCatalog;
  const base=new URL('../',document.currentScript.src);
  const make=(tag,parent,text)=>{
    const node=document.createElement(tag);
    if(text!=null) node.textContent=text;
    parent.append(node);
    return node;
  };
  const button=(parent,label,fn)=>{
    const b=make('button',parent,label);
    b.onclick=fn;
    return b;
  };
  function save(key,data){try{localStorage.setItem(key,JSON.stringify(data));}catch{}}
  function read(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
  const links=new Map();
  const entry=document.querySelector('.book-links')||document.querySelector('.hero-content');
  const library=make('dialog',document.body);
  library.className='reading-room library';
  library.setAttribute('aria-label','Book editions');
  const edition=make('div',library);
  edition.className='book-edition';
  const modal=make('dialog',document.body);
  modal.className='reading-room';
  modal.setAttribute('aria-label','The Machine Beneath');
  const tools=make('header',modal);
  const spread=make('section',modal);
  const footer=make('footer',modal);
  const single=matchMedia('(max-width:760px)');
  let page=0,bookmark,opener,size=21;
  function mark(i){
    page=i;
    save('bookLeaf',pages[i].id);
    bookmark.hidden=false;
    bookmark.title='Return to page '+(page+1);
    bookmark.setAttribute('aria-label',bookmark.title);
  }
  function turn(i){
    mark(i);
    spread.replaceChildren();
    footer.replaceChildren();
    const start=single.matches?0:i-i%2;
    const end=single.matches?pages.length:Math.min(start+2,pages.length);
    for(let n=start;n<end;n++){
      const leaf=pages[n], article=make('article',spread);
      make('h2',article,leaf.chapter);
      make('p',article,leaf.text);
      const matches=links.get(leaf.id)||[];
      const margin=make('details',article);
      if(matches.length) make('summary',margin,'Companion music · '+matches.length);
      else margin.remove();
      for(const link of matches){
        button(margin,'← '+link.title,()=>{
          modal.close();
          if(library.open) library.close();
          link.mount();
          link.details.open=true;
          link.trigger.focus();
          link.trigger.scrollIntoView({block:'center'});
        });
      }
      make('small',article,n+1);
    }
    if(start) button(footer,'← Previous',()=>turn(start-2));
    button(footer,'Return to '+(opener?.closest('.song-words')?'lyrics':'book'),()=>modal.close());
    if(end<pages.length) button(footer,'Next →',()=>turn(end));
    modal.scrollTop=single.matches?spread.children[i].offsetTop-tools.offsetHeight:0;
  }
  function openPage(i,source){
    opener=source;
    modal.showModal();
    turn(i);
  }
  if(pages.length){
    button(edition,'Read a passage',e=>openPage(0,e.currentTarget));
    bookmark=button(document.querySelector('.binding')||edition,'',e=>openPage(page,e.currentTarget));
    bookmark.className='bookmark';
    bookmark.onpointerdown=e=>e.stopPropagation();
    const saved=pages.findIndex(p=>p.id===read('bookLeaf'));
    bookmark.hidden=saved<0;
    if(saved>=0) mark(saved);
    for(const delta of [-2,2]) button(tools,delta>0?'A +':'A −',()=>{
      size=Math.min(33,Math.max(17,size+delta));
      spread.style.fontSize=size+'px';
      if(single.matches) modal.scrollTop=spread.children[page].offsetTop-tools.offsetHeight;
    });
    button(tools,'Ink / paper',()=>modal.classList.toggle('ink'));
    button(tools,'Close ×',()=>modal.close());
    single.onchange=()=>{if(modal.open) turn(page);};
    modal.onscroll=()=>{
      if(!single.matches||!modal.open) return;
      const i=Array.from(spread.children).findLastIndex(el=>el.offsetTop<=modal.scrollTop+modal.clientHeight*.45);
      if(i>=0 && i!==page) mark(i);
    };
  }
  for(const {label,url} of formats){
    if(['Hardcover','Paperback','Ebook','Audiobook'].includes(label)&&url.startsWith('https://'))
      make('a',edition,label).href=url;
  }
  if(edition.children.length||chapters.length||waveCatalog.preview){
    const open=button(entry,'Inside the book',()=>library.showModal());
    open.className='inside-book';
    open.setAttribute('aria-haspopup','dialog');
    const cover=make('img',library);
    cover.src=new URL('../cover.webp',base);
    cover.alt='The Machine Beneath';
    library.prepend(cover);
    if(waveCatalog.book.sample){
      const caption=make('p',library,'Demonstration edition · seven original sketches and a synthetic reading. The text and voice are placeholders.');
      edition.before(caption);
      make('small',tools,'Sample text');
    }
    if(!formats.length && waveCatalog.preview){
      const choices=make('div',library);
      choices.className='formats';
      const status=make('p',library,'Format preview · ordering unavailable');
      status.setAttribute('role','status');
      for(const [label,description] of [['Hardcover','Cloth binding · gold impression'],['Paperback','Soft cover · sewn signatures'],['Ebook','Reflowable text · adjustable type'],['Audiobook','Spoken chapters · sleep timer']]){
        button(choices,label,()=>{
          for(const item of choices.children) item.setAttribute('aria-pressed',String(item.textContent===label));
          status.textContent='Concept only · '+description+' · unavailable to order';
        });
      }
    }
    button(library,'Close ×',()=>library.close());
  }

  for(const album of albums) album.tracks.forEach(track=>{
    if(!track.lines?.length) return;
    const row=document.getElementById(track.id);
    const details=make('details',row);
    details.className='song-words';
    make('summary',details,track.study?'Word study':'Lyrics');
    // Until a reader opens this song, keep its typesetting out of style recalculation.
    const manuscript=document.createDocumentFragment();
    function mount(){
      if(manuscript.childNodes.length) details.append(manuscript);
    }
    const lang=make('select',manuscript);
    lang.setAttribute('aria-label','Lyrics language');
    for(const [value,label] of [['both','Both'],['qu','Original'],['en','English']]) lang.add(new Option(label,value));
    const follow=button(manuscript,'Follow lyrics',()=>{follow.hidden=true;center();});
    follow.hidden=true;
    const lines=make('div',manuscript);
    lines.className='song-lines';
    lang.onchange=()=>{lines.dataset.language=lang.value;center();};
    if(track.languageCredit) make('small',manuscript,track.languageCredit);
    let current;
    const timed=track.lines.map(line=>{
      const pair=make('div',lines);
      if(line.stanza) pair.className='stanza';
      const canSeek=Number.isFinite(line.start)&&row.querySelector('.song-player-track');
      const text=canSeek?button(pair,'',()=>document.dispatchEvent(new CustomEvent('wave-line',{detail:{row,time:line.start}}))):make('p',pair);
      if(line.q) make('span',text,line.q).lang='qu';
      if(line.e) make('span',text,line.e).lang='en';
      const n=pages.findIndex(p=>p.id===line.page);
      if(n>=0){
        const trigger=button(pair,album.glyph,e=>openPage(n,e.currentTarget));
        trigger.setAttribute('aria-label','Read '+pages[n].chapter);
        if(!links.has(line.page)) links.set(line.page,[]);
        links.get(line.page).push({details,trigger,mount,title:track.title+' · '+(line.q||line.e).split('\n')[0]});
      }
      return text;
    });
    function center(){
      if(!current||!details.open||!follow.hidden) return;
      lines.scrollTo({top:current.parentNode.offsetTop-(lines.clientHeight-current.offsetHeight)/2,
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
    for(const event of ['wheel','touchmove','pointerdown','keydown']) lines.addEventListener(event,()=>{if(current) follow.hidden=false;});
    details.ontoggle=()=>{
      if(details.open) mount();
      if(details.open) row.closest('.tracks').querySelectorAll('details[open]').forEach(el=>{if(el!==details) el.open=false;});
      center();
    };
    document.addEventListener('wave-progress',({detail})=>{
      const next=detail.row===row?timed[track.lines.findLastIndex(l=>l.start<=detail.time)]:null;
      if(next===current) return;
      current?.removeAttribute('aria-current');
      current=next;
      current?.setAttribute('aria-current','true');
      center();
    });
  });
  if(!chapters.length) return;
  const voice=make('dialog',document.body);
  voice.className='reading-room narration';
  voice.setAttribute('aria-label','Audiobook');
  if(waveCatalog.book.sample) make('small',voice,'Sample text · synthetic voice');
  const img=make('img',voice);
  img.src=new URL('../cover.webp',base);
  img.alt='The Machine Beneath';
  const list=make('select',voice);
  list.setAttribute('aria-label','Chapter');
  chapters.forEach(c=>list.add(new Option(c.title,c.id)));
  const audio=make('audio',voice);
  audio.controls=true;
  const speed=make('select',voice);
  speed.setAttribute('aria-label','Reading speed');
  for(const x of [.75,1,1.25,1.5,2]) speed.add(new Option(x+'×',x));
  speed.value='1';
  speed.onchange=()=>audio.playbackRate=Number(speed.value);
  for(const d of [-15,15]) button(voice,d<0?'−15 s':'+15 s',()=>audio.currentTime=Math.max(0,audio.currentTime+d));
  const sleep=make('select',voice);
  sleep.setAttribute('aria-label','Sleep timer');
  for(const m of [0,10,20,30,60]) sleep.add(new Option(m?'Sleep in '+m+' min':'No timer',m));
  let timer;
  sleep.onchange=()=>{
    clearTimeout(timer);
    if(+sleep.value) timer=setTimeout(()=>{audio.pause();sleep.value='0';},60000*sleep.value);
  };
  let chapterURL,revision=0;
  async function load(time=0){
    const current=++revision;
    audio.pause();
    const src=new URL(chapters[list.selectedIndex].src,base);
    if(waveCatalog.book.sample){
      try {
        const response=await fetch(src);
        if(!response.ok) throw new Error();
        const clip=await response.blob();
        if(current!==revision) return;
        if(chapterURL) URL.revokeObjectURL(chapterURL);
        chapterURL=URL.createObjectURL(clip);
        audio.src=chapterURL;
      } catch { if(current===revision) audio.src=src; }
    }else audio.src=src;
    audio.currentTime=time;
    speed.onchange();
  }
  list.onchange=()=>load();
  audio.ontimeupdate=()=>{
    if(audio.readyState && audio.currentSrc===audio.src)
      save('bookVoice',{id:list.value,time:audio.currentTime});
  };
  audio.onended=async()=>{
    if(list.selectedIndex+1<chapters.length){
      list.selectedIndex++;
      const expected=revision+1;
      await load();
      if(voice.open && expected===revision) audio.play().catch(()=>{});
    }
  };
  button(voice,'Close ×',()=>voice.close());
  let previousMetadata;
  voice.onclose=()=>{
    audio.pause();
    if(!navigator.mediaSession) return;
    navigator.mediaSession.metadata=previousMetadata;
    for(const key of ['play','pause','seekto','seekbackward','seekforward','nexttrack','previoustrack']){
      try{navigator.mediaSession.setActionHandler(key,null);}catch{}
    }
    document.dispatchEvent(new Event('wave-music-keys'));
  };
  button(edition,'Listen to the book',()=>{
    if(!audio.src){
      const saved=read('bookVoice');
      if(chapters.some(c=>c.id===saved?.id)) list.value=saved.id;
      load(list.value===saved?.id?saved.time:0);
    }
    voice.showModal();
    previousMetadata=navigator.mediaSession?.metadata;
  });
  audio.onplay=()=>{
    document.querySelectorAll('body > audio:not(#drone)').forEach(a=>a.pause());
    const session=navigator.mediaSession;
    if(!session || !window.MediaMetadata) return;
    session.metadata=new MediaMetadata({title:chapters[list.selectedIndex].title,
      album:waveCatalog.book.sample?'Sample reading · synthetic voice':'The Machine Beneath',artwork:[{src:img.src}]});
    async function skip(delta){
      const index=list.selectedIndex+delta;
      if(!chapters[index]) return;
      list.selectedIndex=index;
      const expected=revision+1;
      await load();
      if(voice.open && expected===revision) audio.play().catch(()=>{});
    }
    const keys={play:()=>audio.play().catch(()=>{}),pause:()=>audio.pause(),
      seekto:e=>audio.currentTime=e.seekTime,seekbackward:()=>audio.currentTime=Math.max(0,audio.currentTime-15),
      seekforward:()=>audio.currentTime+=15,nexttrack:()=>skip(1),previoustrack:()=>skip(-1)};
    for(const [key,fn] of Object.entries(keys)){
      try{session.setActionHandler(key,fn);}catch{}
    }
  };
})();
