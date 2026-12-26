/* js/init.js: bind CFG profile data, social links, lead copy, and About summary */
$$('[data-nama]').forEach(e=>e.textContent=CFG.nama);
$$('[data-mail]').forEach(a=>{a.href='mailto:'+CFG.email;if(!a.children.length)a.textContent=CFG.email});
$$('[data-gh]').forEach(a=>a.href='https://github.com/'+CFG.github);
$$('[data-ig]').forEach(a=>{if(CFG.instagram)a.href=CFG.instagram;else a.hidden=true});
$$('[data-x]').forEach(a=>{if(CFG.x)a.href=CFG.x;else a.hidden=true});
$$('[data-th]').forEach(a=>{if(CFG.threads)a.href=CFG.threads;else a.hidden=true});
$$('[data-cv]').forEach(a=>a.href=CFG.cvUrl);
if($('#lead'))$('#lead').textContent=CFG.lead;
if($('#aboutHeadline')&&CFG.aboutHeadline)$('#aboutHeadline').textContent=CFG.aboutHeadline;
if($('#about'))$('#about').textContent=CFG.about;
document.title=CFG.nama+' — Web & Database Engineering';

(()=>{
  const specs=$('#specs');
  if(!specs)return;
  [['Focus','Web & Databases'],['Projects',CFG.projects.length+' shipped'],['GitHub','@'+CFG.github]].forEach(([k,v])=>{
    const d=mk('div');d.append(mk('dt','',k),mk('dd','',v));specs.append(d);
  });
})();
