/* js/init.js: bind CFG profile data, social links, and About copy */
$$('[data-nama]').forEach(e=>e.textContent=CFG.nama);
$$('[data-mail]').forEach(a=>{a.href='mailto:'+CFG.email;if(!a.textContent.trim())a.textContent=CFG.email});
$$('[data-gh]').forEach(a=>a.href='https://github.com/'+CFG.github);
$$('[data-ig]').forEach(a=>{if(CFG.instagram)a.href=CFG.instagram;else a.hidden=true});
$$('[data-x]').forEach(a=>{if(CFG.x)a.href=CFG.x;else a.hidden=true});
$$('[data-th]').forEach(a=>{if(CFG.threads)a.href=CFG.threads;else a.hidden=true});
$$('[data-cv]').forEach(a=>a.href=CFG.cvUrl);
if($('#aboutHeadline')&&CFG.aboutHeadline)$('#aboutHeadline').textContent=CFG.aboutHeadline;
if($('#aboutText')&&CFG.about)$('#aboutText').textContent=CFG.about;
document.title=CFG.nama+' — Web & Database Engineering';
