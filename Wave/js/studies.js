// These audio sketches and manuscript leaves are isolated from release data.
(()=>{
  const {preview,albums,studies,book}=waveCatalog;
  if(!preview) return;
  const cues=[
    ['First light','A ripple at the rim','The open vowel','A hairline in the glaze'],
    ['A single footstep','The widening seam','Palm against plaster','Frost in the doorway'],
    ['The cut','A name in the stairwell','The empty room','The brass key','The last echo'],
    ['Two cups','Below the stone','Night watch','A coal beneath ash'],
    ['Breath on glass','The root remembers','Behind the light','The long bend','A place to rest'],
    ['Room tone','Lower ground','Two pulses','A chair left empty','Beneath the floor','Ash and water','The missing voice','Small hands','Wild mint','One circle','Wood against stone'],
    ['Before dawn','A green thread','Distance folds','At the center','The red stone','Held in light','Searching the banks','Salt in the cut','Two currents','Upstream','The kitchen window']
  ];
  const sampleBook=!book.pages.length && !book.chapters.length;
  if(sampleBook){
    book.sample=true;
    studies.forEach(({chapter,text},i)=>{
      const id='leaf-'+(i+1);
      book.pages.push({id,chapter,text});
      book.chapters.push({id,title:chapter,src:'assets/studies/'+id+'.mp3'});
    });
  }
  albums.forEach((album,i)=>{
    album.artworkCredit ||= 'Sleeve '+String(i+1).padStart(2,'0')+' · artist credit pending';
    // A real source takes precedence for its entire movement. Never bypass its date.
    if(album.tracks.some(t=>t.audio)) return;
    const words=studies[i].words.split(';');
    album.study=true;
    album.tracks.forEach((track,j)=>{
      track.audio='assets/studies/'+track.id+'.mp3';
      track.seconds=24+2*(j%4);
      track.english ||= 'Study · '+cues[i][j];
      if(track.lines?.length) return;
      track.study=true;
      track.languageCredit='Draft word pairs · language review pending';
      track.lines=words.map((_,k)=>{
        const [q,e]=words[(k+j)%words.length].split('|');
        return {q,e,start:track.seconds*k*4/18,stanza:k===2,
          page:sampleBook && k===1?'leaf-'+(i+1):undefined};
      });
    });
  });
})();
