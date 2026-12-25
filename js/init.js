/* js/init.js: isi teks dari CFG, tautan sosial nyata, pecahan huruf hero, dan ringkasan fakta */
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
{const ch=$('.charts img[src*="ghchart.rshah.org"]');if(ch&&CFG.github)ch.src='https://ghchart.rshah.org/E5392A/'+encodeURIComponent(CFG.github)}
document.title=CFG.nama+' (@'+CFG.github+') | Web & Database';

/* pecah judul hero per huruf untuk animasi pahatan masuk */
(()=>{
  const h=$('#name');if(!h)return;
  let idx=0;
  h.innerHTML=CFG.nama.split(/\s+/).map(w=>`<span class="w">${[...w].map(c=>`<span class="ch" style="--i:${idx++}">${c}</span>`).join('')}</span>`).join(' ');
  h.setAttribute('aria-label',CFG.nama);
})();

/* ringkasan fakta singkat di bagian Tentang */
(()=>{
  const specs=$('#specs');
  if(specs){
    [['Fokus','Web & Database'],['Proyek',CFG.projects.length+' karya'],['GitHub','@'+CFG.github]].forEach(([k,v])=>{
      const d=mk('div');d.append(mk('dt','',k),mk('dd','',v));specs.append(d);
    });
  }
})();
