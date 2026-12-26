/* js/music.js: Native HTML5 playback for Star — Gakuen + Official Spotify 2:17 embed toggle */
(()=>{
  const np=$('#deck'),A=$('#maud'),T=CFG.music||[],seek=$('#mseek'),vol=$('#mvol'),note=$('#mnote');
  const hPlay=$('#hplay'),hTitle=$('#htitle'),cov=$('#mcover');
  if(!np||!T.length)return;
  let k=0,drag=false,triedFallback=false,blobUrl=null;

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
    if(hTitle)hTitle.innerHTML=`${t.title}<span class="s-art"> &mdash; ${t.artist}</span>`;
    if(t.cover&&cov&&!cov.src.startsWith('data:'))cov.src=t.cover;
    if(seek){seek.value=0;fill(seek,0,1)}
    if($('#mcur'))$('#mcur').textContent='0:00';
    if($('#mdur'))$('#mdur').textContent='0:17';
    if(note)note.innerHTML='Loops the 17s preview locally &middot; Click <b>Full 2:17 (Spotify)</b> for the complete song.';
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
          triedFallback=true;A.src=t.fallback;
          A.play().catch(()=>{syncState(false);if(note)note.innerHTML='Use the Spotify 2:17 button above or '+link(t)});
        }else{
          syncState(false);if(note)note.innerHTML='Use the Spotify 2:17 button above or '+link(t);
        }
      });
    }
  }

  const toggle=()=>A.paused?playNow():A.pause();
  A.addEventListener('play',()=>syncState(true));
  A.addEventListener('pause',()=>syncState(false));
  A.addEventListener('loadedmetadata',()=>{if($('#mdur'))$('#mdur').textContent=fmt(A.duration)});
  A.addEventListener('timeupdate',()=>{
    if(drag||!A.duration)return;
    if(seek){seek.value=A.currentTime/A.duration*1000;fill(seek,seek.value,1000)}
    if($('#mcur'))$('#mcur').textContent=fmt(A.currentTime);
  });
  A.addEventListener('ended',()=>{A.currentTime=0;playNow()});
  A.addEventListener('error',()=>{
    const t=T[k];
    if(!triedFallback&&t.fallback){triedFallback=true;A.src=t.fallback;return}
    syncState(false);if(note)note.innerHTML='Play via Spotify 2:17 or '+link(t);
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
  if(vol){vol.addEventListener('input',()=>{A.muted=false;sv()});try{vol.value=localStorage.getItem('vol')||85}catch(e){}sv()}
  if($('#mmute'))$('#mmute').onclick=()=>{A.muted=!A.muted;sv()};
  if($('#mplay'))$('#mplay').onclick=e=>{e.stopPropagation();toggle()};
  if($('#vinyl-stage'))$('#vinyl-stage').onclick=toggle;
  if(hPlay)hPlay.onclick=toggle;

  /* Toggle Official Spotify 2:17 Embed */
  const spotBtn=$('#spot-toggle'),spotBay=$('#deck-spot'),spotHost=$('#spot-host');
  let spotOpen=false,spotMounted=false;
  if(spotBtn){
    spotBtn.onclick=()=>{
      spotOpen=!spotOpen;
      spotBtn.setAttribute('aria-pressed',String(spotOpen));
      spotBtn.textContent=spotOpen?'Hide Spotify player':'Full 2:17 (Spotify)';
      if(spotBay)spotBay.hidden=!spotOpen;
      if(spotOpen){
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
