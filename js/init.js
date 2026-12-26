/* js/init.js: bind CFG profile data, social links, sculpted 3-line hero heading, and profile summary */
$$('[data-nama]').forEach(e=>e.textContent=CFG.nama);
$$('[data-mail]').forEach(a=>{a.href='mailto:'+CFG.email;if(!a.children.length)a.textContent=CFG.email});
$$('[data-gh]').forEach(a=>a.href='https://github.com/'+CFG.github);
$$('[data-ig]').forEach(a=>{if(CFG.instagram)a.href=CFG.instagram;else a.hidden=true});
$$('[data-x]').forEach(a=>{if(CFG.x)a.href=CFG.x;else a.hidden=true});
$$('[data-th]').forEach(a=>{if(CFG.threads)a.href=CFG.threads;else a.hidden=true});
$$('[data-cv]').forEach(a=>a.href=CFG.cvUrl);
if($('#hhandle'))$('#hhandle').textContent='@'+(CFG.handle||CFG.github);
$('#lead').textContent=CFG.lead;
if($('#aboutHeadline')&&CFG.aboutHeadline)$('#aboutHeadline').textContent=CFG.aboutHeadline;
$('#about').textContent=CFG.about;
if(CFG.aboutTodo){$('#aboutTodo').textContent=CFG.aboutTodo;$('#aboutTodo').hidden=false}
document.title=CFG.nama+' — Web & Database Engineering';

/* choreographed 3-line architectural Hero headline */
(()=>{
  const h=$('#heroTitle');if(!h)return;
  const lines=[
    {t:'Web Systems,',em:false},
    {t:'Built From',em:false},
    {t:'the Schema Up.',em:true}
  ];
  let idx=0;
  h.innerHTML=lines.map(l=>`<span class="line${l.em?' line-em':''}">${l.t.split(' ').map(w=>`<span class="wd">${[...w].map(c=>`<span class="ch" style="--i:${idx++}">${c}</span>`).join('')}</span>`).join(' ')}</span>`).join('');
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
