/* js/init.js: bind CFG profile data, social links, About copy, and scrolling browser tab title ticker */
$$('[data-nama]').forEach(e=>e.textContent=CFG.nama);
$$('[data-mail]').forEach(a=>{a.href='mailto:'+CFG.email;if(!a.textContent.trim())a.textContent=CFG.email});
$$('[data-gh]').forEach(a=>a.href='https://github.com/'+CFG.github);
$$('[data-ig]').forEach(a=>{if(CFG.instagram)a.href=CFG.instagram;else a.hidden=true});
$$('[data-x]').forEach(a=>{if(CFG.x)a.href=CFG.x;else a.hidden=true});
$$('[data-th]').forEach(a=>{if(CFG.threads)a.href=CFG.threads;else a.hidden=true});
$$('[data-cv]').forEach(a=>a.href=CFG.cvUrl);
if($('#aboutHeadline')&&CFG.aboutHeadline)$('#aboutHeadline').textContent=CFG.aboutHeadline;
if($('#aboutText')&&CFG.about)$('#aboutText').textContent=CFG.about;

/* Uniform-width browser tab marquee with calm dwell pause at start (smooth as OS tabs permit) */
(()=>{
  if(reduce)return;
  const ticker=`${CFG.nama}  \u2014  Web & Database Engineering  |  Kyoka Suigetsu  |  @${CFG.handle}  |  `;
  let idx=0;
  document.title=ticker;
  const step=()=>{
    idx=(idx+1)%ticker.length;
    document.title=ticker.slice(idx)+ticker.slice(0,idx);
    setTimeout(step,idx===0?1800:115);
  };
  setTimeout(step,1800);
})();
