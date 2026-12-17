// Shared approved liner notes. Keys are album IDs then one-based track numbers.
// Each entry accepts artworkCredit (string) and tracks (number -> {english, seconds}).
// Empty fields are omitted on both routes.
(() => {
  const notes = {};
  for(const a of waveCatalog.albums) notes['album-'+a.n] ??= {
    artworkCredit:a.artworkCredit, tracks:Object.fromEntries(a.tracks.map((t,i)=>[i+1,t]))
  };
  for (const album of document.querySelectorAll('.album')) {
    const entry = notes[album.id];
    if (!entry) continue;
    if (entry.artworkCredit) album.dataset.artworkCredit = entry.artworkCredit;
    album.querySelectorAll('.tracks li').forEach((row,index) => {
      const credit = entry.tracks?.[index+1];
      if (!credit) return;
      if (credit.english) {
        const translation = document.createElement('span');
        translation.lang='en';
        translation.className='song-translation';
        translation.textContent=credit.english;
        row.append(translation);
      }
      if (Number.isFinite(credit.seconds) && credit.seconds>0 && !row.querySelector('time')) {
        const time = document.createElement('time');
        time.dateTime='PT'+credit.seconds+'S';
        time.textContent=Math.floor(credit.seconds/60)+':'+String(Math.floor(credit.seconds%60)).padStart(2,'0');
        row.append(time);
      }
    });
  }
})();
