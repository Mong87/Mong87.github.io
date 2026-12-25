/* js/init.js: bind CFG profile data, social links, staggered hero letters, and profile summary */
$$('[data-nama]').forEach(e=>e.textContent=CFG.nama);
$$('[data-mail]').forEach(a=>{a.href='mailto:'+CFG.email;if(!a.children.length)a.textContent=CFG.email});
$$('[data-gh]').forEach(a=>a.href='https://github.com/'+CFG.github);
$$('[data-ig]').forEach(a=>{if(CFG.instagram)a.href=CFG.instagram;else a.hidden=true});
$$('[data-x]').forEach(a=>{if(CFG.x)a.href=CFG.x;else a.hidden=true});
$$('[data-th]').forEach(a=>{if(CFG.threads)a.href=CFG.threads;else a.hidden=true});
$$('[data-cv]').forEach(a=>a.href=CFG.cvUrl);
if($('#hhandle'))$('#hhandle').textContent='@'+(CFG.handle||CFG.github);
$('#lead').textContent=CFG.lead;$('#about').textContent=CFG.about;
if(CFG.aboutTodo){$('#aboutTodo').textContent=CFG.aboutTodo;$('#aboutTodo').hidden=false}
{const ch=$('.charts img[src*="ghchart.rshah.org"]');if(ch&&CFG.github)ch.src='https://ghchart.rshah.org/E03E2D/'+encodeURIComponent(CFG.github)}
document.title=CFG.nama+' — Web & Database Engineering';

/* split hero heading into per-character kinetic spans */
(()=>{
  const h=$('#name');if(!h)return;
  let idx=0;
  h.innerHTML=CFG.nama.split(/\s+/).map(w=>`<span class="w">${[...w].map(c=>`<span class="ch" style="--i:${idx++}">${c}</span>`).join('')}</span>`).join(' ');
  h.setAttribute('aria-label',CFG.nama);
})();

/* concise profile summary in About section */
(()=>{
  const specs=$('#specs');
  if(specs){
    [['Focus','Web & Databases'],['Projects',CFG.projects.length+' shipped'],['GitHub','@'+CFG.github]].forEach(([k,v])=>{
      const d=mk('div');d.append(mk('dt','',k),mk('dd','',v));specs.append(d);
    });
  }
})();
