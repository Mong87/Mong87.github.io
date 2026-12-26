/* js/music.js: Native HTML5 audio playback for Teenage-Engineering Cassette Deck (spinning reels + live spectrum)
   + Integrated Official Spotify Embed switch for full 2:17 Star — Gakuen playback */
(()=>{
  const np=$('#deck'),A=$('#maud'),T=CFG.music||[],seek=$('#mseek'),vol=$('#mvol'),note=$('#mnote');
  const hPlay=$('#hplay'),hTitle=$('#htitle'),artBg=$('#mcover');
  if(!np||!T.length)return;
  let k=0,rep=2,drag=false,triedFallback=false,blobUrl=null;

  const fmt=s=>isFinite(s)&&s>0?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
  const fill=(el,v,max)=>{if(el)el.style.setProperty('--p',(max?v/max*100:0)+'%')};
  const link=t=>t.spotify?`<a href="${t.spotify}" target="_blank" rel="noopener">Open full 2:17 on Spotify &nearr;</a>`:'';

  const resolveSrc=src=>{
    if(!src||!src.startsWith('data:audio/'))return src;
    try{
      const [hdr,b64]=src.split(','),mime=(hdr.match(/data:([^;]+)/)||[])[1]||'audio/mpeg';
      const bin=atob(b64),arr=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
      if(blobUrl)URL.revokeObjectURL(blobUrl);
      blobUrl=URL.createObjectURL(new Blob([arr],{type:mime}));
      return blobUrl;
    }catch(e){return src}
  };

  const syncState=on=>{
    np.classList.toggle('go',on);
    if(hPlay)hPlay.classList.toggle('go',on);
  };

  function load(i,play){
    k=(i+T.length)%T.length;const t=T[k];triedFallback=false;
    A.src=resolveSrc(t.src);
    if($('#mtitle'))$('#mtitle').textContent=t.title;
    if($('#martist'))$('#martist').textContent=t.artist;
    if(hTitle)hTitle.textContent=`${t.title} — ${t.artist}`;
    if(t.cover&&artBg&&!artBg.src.startsWith('data:'))artBg.src=t.cover;
    if(seek){seek.value=0;fill(seek,0,1)}
    if($('#mcur'))$('#mcur').textContent='0:00';
    if($('#mdur'))$('#mdur').textContent='0:17';
    if(note)note.innerHTML='Local tape preview (0:17 loop) &middot; Switch to <b>SPOTIFY 2:17</b> above for full track.';
    if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist});
    if(play)playNow();
  }

  function playNow(){
    const t=T[k];
    A.muted=false;
    if(vol&&+vol.value===0){vol.value=85;sv()}
    const p=A.play();
    if(p&&p.catch){
      p.catch(()=>{
        if(!triedFallback&&t.fallback){
          triedFallback=true;
          A.src=t.fallback;
          A.play().catch(()=>{syncState(false);if(note)note.innerHTML='Switch to Spotify 2:17 tab or '+link(t)});
        }else{
          syncState(false);if(note)note.innerHTML='Switch to Spotify 2:17 tab or '+link(t);
        }
      });
    }
  }

  const toggle=()=>{
    /* If Spotify mode is open, switch back to Tape view when clicking Play in header */
    if(A.paused)playNow();else A.pause();
  };
  const step=d=>load(k+d,true);

  A.addEventListener('play',()=>syncState(true));
  A.addEventListener('pause',()=>syncState(false));
  A.addEventListener('loadedmetadata',()=>{if($('#mdur'))$('#mdur').textContent=fmt(A.duration)});
  A.addEventListener('timeupdate',()=>{
    if(drag||!A.duration)return;
    if(seek){seek.value=A.currentTime/A.duration*1000;fill(seek,seek.value,1000)}
    if($('#mcur'))$('#mcur').textContent=fmt(A.currentTime);
  });
  A.addEventListener('ended',()=>{
    if(rep===2){A.currentTime=0;playNow()}
    else if(k<T.length-1||rep===1)step(1);
    else{syncState(false);A.currentTime=0}
  });
  A.addEventListener('error',()=>{
    const t=T[k];
    if(!triedFallback&&t.fallback){triedFallback=true;A.src=t.fallback;return}
    syncState(false);if(note)note.innerHTML='Use the Spotify 2:17 tab above or '+link(t);
  });

  if(seek){
    seek.addEventListener('input',()=>{drag=true;fill(seek,seek.value,1000);if(A.duration&&$('#mcur'))$('#mcur').textContent=fmt(seek.value/1000*A.duration)});
    seek.addEventListener('change',()=>{if(A.duration)A.currentTime=seek.value/1000*A.duration;drag=false});
  }
  const sv=()=>{
    if(!vol)return;
    A.volume=vol.value/100;fill(vol,vol.value,100);
    if($('#mmute'))$('#mmute').classList.toggle('m',A.muted||!+vol.value);
    try{localStorage.setItem('vol',vol.value)}catch(e){}
  };
  if(vol){
    vol.addEventListener('input',()=>{A.muted=false;sv()});
    try{vol.value=localStorage.getItem('vol')||85}catch(e){}
    sv();
  }
  if($('#mmute'))$('#mmute').onclick=()=>{A.muted=!A.muted;sv()};
  if($('#mplay'))$('#mplay').onclick=toggle;
  if(hPlay)hPlay.onclick=toggle;
  if($('#mstop'))$('#mstop').onclick=()=>{A.pause();A.currentTime=0;if(seek){seek.value=0;fill(seek,0,1)}if($('#mcur'))$('#mcur').textContent='0:00'};
  if($('#mprev'))$('#mprev').onclick=()=>{A.currentTime=0};
  if($('#mnext'))$('#mnext').onclick=()=>{if(A.duration)A.currentTime=Math.min(A.duration-.2,A.currentTime+5)};
  if($('#mrep')){
    $('#mrep').setAttribute('aria-pressed','true');
    $('#mrep').dataset.m='2';
    $('#mrep').onclick=e=>{
      rep=rep===2?0:2;
      e.currentTarget.setAttribute('aria-pressed',String(rep>0));
      e.currentTarget.dataset.m=String(rep);
    };
  }

  /* Cassette Deck <-> Official Spotify 2:17 Embed Switch */
  const sw=$('#deck-sw'),tapePane=$('#deck-tape'),spotPane=$('#deck-spot'),spotHost=$('#spot-host');
  let spotMounted=false;
  if(sw){
    sw.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const isSpot=b.dataset.m==='spot';
      if(tapePane)tapePane.hidden=isSpot;
      if(spotPane)spotPane.hidden=!isSpot;
      $$('button',sw).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      if(isSpot){
        if(!A.paused)A.pause();
        if(!spotMounted&&spotHost){
          spotMounted=true;
          spotHost.innerHTML=`<iframe class="spot-frame" title="Spotify: Star by Gakuen" src="https://open.spotify.com/embed/track/1lUIe2kxs1GzJFJj5t0Mp8?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
        }
      }
    };
  }

  if('mediaSession' in navigator){const m=navigator.mediaSession;m.setActionHandler('play',toggle);m.setActionHandler('pause',toggle)}
  load(0,false);
})();
