/* js/music.js: native HTML5 audio playback (no AudioContext hijacking) + HTTPS fallback + official Spotify embed */
(()=>{
  const np=$('.np'),A=$('#maud'),T=CFG.music||[],seek=$('#mseek'),vol=$('#mvol'),q=$('#mq'),note=$('#mnote');
  const hPlay=$('#hplay'),hSnd=$('#hsound'),hTitle=$('#htitle'),hArt=$('#hartist'),cov=$('#mcover'),lens=$('#mlens'),spBox=$('#spembed');
  if(!np||!T.length)return;
  let k=0,rep=0,shuf=false,drag=false,triedFallback=false,blobUrl=null;

  const fmt=s=>isFinite(s)&&s>0?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
  const fill=(el,v,max)=>el.style.setProperty('--p',(max?v/max*100:0)+'%');
  const link=t=>t.spotify?`<a href="${t.spotify}" target="_blank" rel="noopener">Listen to the full track on Spotify \u2197</a>`:'';

  /* convert data:audio URI to Blob URL to avoid long data-URI limits in offline standalone preview */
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
    if(hSnd)hSnd.setAttribute('aria-pressed',on);
  };

  T.forEach((t,i)=>{
    const li=mk('li','',`<button type="button"><span><span class="n">${i+1}</span><span class="eq"><i></i><i></i><i></i></span></span><span><b>${t.title}</b><small>${t.artist}</small></span></button>`);
    li.firstChild.onclick=()=>load(i,true);q.append(li);
  });

  function load(i,play){
    k=(i+T.length)%T.length;const t=T[k];triedFallback=false;
    A.src=resolveSrc(t.src);
    $('#mtitle').textContent=t.title;$('#martist').textContent=t.artist;
    if(hTitle)hTitle.textContent=t.title;if(hArt)hArt.textContent=t.artist;
    if(t.cover&&cov&&!cov.src.startsWith('data:')){cov.src=t.cover;cov.alt='Album artwork for '+t.title+' by '+t.artist}
    if(t.cover&&lens&&!lens.src.startsWith('data:'))lens.src=t.cover;
    if(spBox&&t.spotifyEmbed){
      spBox.innerHTML=`<iframe src="${t.spotifyEmbed}" width="100%" height="80" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Spotify player: ${t.title} by ${t.artist}"></iframe>`;
      spBox.hidden=false;
    }
    $$('li',q).forEach((l,j)=>l.classList.toggle('on',j===k));
    seek.value=0;fill(seek,0,1);$('#mcur').textContent='0:00';$('#mdur').textContent='0:00';note.innerHTML=link(t);
    if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist});
    if(play)playNow();
  }

  /* invoke A.play() synchronously inside user gesture so browser autoplay policies never block it */
  function playNow(){
    const t=T[k];
    A.muted=false;
    if(+vol.value===0){vol.value=80;sv()}
    const p=A.play();
    if(p&&p.catch){
      p.catch(()=>{
        if(!triedFallback&&t.fallback){
          triedFallback=true;
          A.src=t.fallback;
          A.play().catch(()=>{
            syncState(false);
            note.innerHTML='Direct audio is restricted in this preview — use the Spotify player below or '+link(t);
          });
        }else{
          syncState(false);
          note.innerHTML='Direct audio is restricted in this preview — use the Spotify player below or '+link(t);
        }
      });
    }
  }

  const toggle=()=>A.paused?playNow():A.pause();
  const step=d=>load(shuf&&T.length>1?k+1+Math.floor(Math.random()*(T.length-1)):k+d,true);
  A.addEventListener('play',()=>syncState(true));
  A.addEventListener('pause',()=>syncState(false));
  A.addEventListener('loadedmetadata',()=>{$('#mdur').textContent=fmt(A.duration)});
  A.addEventListener('timeupdate',()=>{if(drag||!A.duration)return;seek.value=A.currentTime/A.duration*1000;fill(seek,seek.value,1000);$('#mcur').textContent=fmt(A.currentTime)});
  A.addEventListener('ended',()=>{if(rep===2){A.currentTime=0;playNow()}else if(k<T.length-1||rep===1||shuf)step(1);else{syncState(false);A.currentTime=0}});
  A.addEventListener('error',()=>{
    const t=T[k];
    if(!triedFallback&&t.fallback){triedFallback=true;A.src=t.fallback;return}
    syncState(false);note.innerHTML='Play using the Spotify widget below or '+link(t);
  });
  seek.addEventListener('input',()=>{drag=true;fill(seek,seek.value,1000);if(A.duration)$('#mcur').textContent=fmt(seek.value/1000*A.duration)});
  seek.addEventListener('change',()=>{if(A.duration)A.currentTime=seek.value/1000*A.duration;drag=false});
  const sv=()=>{A.volume=vol.value/100;fill(vol,vol.value,100);$('#mmute').classList.toggle('m',A.muted||!+vol.value);try{localStorage.setItem('vol',vol.value)}catch(e){}};
  vol.addEventListener('input',()=>{A.muted=false;sv()});
  $('#mmute').onclick=()=>{A.muted=!A.muted;sv()};
  try{vol.value=localStorage.getItem('vol')||85}catch(e){}sv();
  $('#mplay').onclick=toggle;
  if(hPlay)hPlay.onclick=toggle;
  if(hSnd)hSnd.onclick=toggle;
  $('#mnext').onclick=()=>step(1);
  $('#mprev').onclick=()=>{if(A.currentTime>3)A.currentTime=0;else step(-1)};
  $('#mshuf').onclick=e=>{shuf=!shuf;e.currentTarget.setAttribute('aria-pressed',shuf)};
  $('#mrep').onclick=e=>{rep=(rep+1)%3;e.currentTarget.setAttribute('aria-pressed',rep>0);e.currentTarget.dataset.m=rep};
  if('mediaSession' in navigator){const m=navigator.mediaSession;m.setActionHandler('play',toggle);m.setActionHandler('pause',toggle);m.setActionHandler('previoustrack',()=>step(-1));m.setActionHandler('nexttrack',()=>step(1))}
  load(0,false);
})();
