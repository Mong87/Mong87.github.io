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

/* Smoothly scrolling browser tab title so the full name & title are always readable */
(()=>{
  const ticker=`${CFG.nama} — Web & Database Engineering  \u2726  鏡花水月 \u00B7 @${CFG.handle}  \u2726  `;
  let idx=0;
  document.title=ticker;
  setInterval(()=>{
    idx=(idx+1)%ticker.length;
    document.title=ticker.slice(idx)+ticker.slice(0,idx);
  },260);
})();
