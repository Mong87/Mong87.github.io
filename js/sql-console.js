/* js/sql-console.js: konsol SQL mini di atas data nyata CFG */
(()=>{
  const DB={
    proyek:CFG.projects.map((p,i)=>({id:i+1,nama:p.t,jenis:p.type,stack:p.stack.join(', ')})),
    skill:Object.entries(CFG.skills).flatMap(([k,a])=>a.map(n=>({nama:n,kategori:k}))),
    pengalaman:CFG.cv.map((c,i)=>({id:i+1,periode:c.w,judul:c.t})),
    ...(CFG.certs&&CFG.certs.length?{sertifikat:CFG.certs.map((c,i)=>({id:i+1,judul:c.t,penyelenggara:c.o,tanggal:c.d}))}:{}),
    ...(CFG.music&&CFG.music.length?{lagu:CFG.music.map((m,i)=>({id:i+1,judul:m.title,artis:m.artist}))}:{})
  };
  const out=$('#sqo'),inp=$('#sqi'),H=[];let hi=0;
  const esc=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const tbl=(cols,rows)=>`<table><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows.map((r,i)=>`<tr style="--r:${i}">${cols.map(c=>`<td>${esc(r[c])}</td>`).join('')}</tr>`).join('')}</table><small>${rows.length} baris</small>`;
  const say=(h,c)=>{out.append(mk('div',c||'',h));out.scrollTop=out.scrollHeight};
  const same=(x,v)=>String(x).toLowerCase()===v.toLowerCase();
  function exec(q){
    q=q.trim().replace(/;$/,'');let m;
    if(/^help$/i.test(q))return 'Perintah: SHOW TABLES, DESCRIBE tabel, SELECT kolom FROM tabel [WHERE kolom = / != / LIKE nilai AND ...] [ORDER BY kolom DESC] [LIMIT n]';
    if(/^show tables$/i.test(q))return tbl(['tabel','baris'],Object.entries(DB).map(([t,r])=>({tabel:t,baris:r.length})));
    if(m=q.match(/^desc(?:ribe)?\s+(\w+)$/i)){const t=DB[m[1].toLowerCase()];if(!t)throw `Tabel '${m[1]}' tidak ada. Coba SHOW TABLES`;return tbl(['kolom'],Object.keys(t[0]).map(kolom=>({kolom})))}
    m=q.match(/^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i);
    if(!m)throw "Sintaks belum dikenali. Contoh: SELECT nama FROM proyek WHERE stack LIKE '%PHP%'. Ketik HELP untuk daftar perintah.";
    const[,sel,tn,wh,ob,dir,lim]=m,t=DB[tn.toLowerCase()];if(!t)throw `Tabel '${tn}' tidak ada. Coba SHOW TABLES`;
    const keys=Object.keys(t[0]),cols=sel.trim()==='*'?keys:sel.split(',').map(s=>s.trim());let r=t;
    cols.forEach(c=>{if(!keys.includes(c))throw `Kolom '${c}' tidak ada di ${tn}. Kolom yang ada: ${keys.join(', ')}`});
    if(wh)wh.split(/\s+and\s+/i).forEach(w=>{const k=w.match(/^(\w+)\s*(=|!=|like)\s*(?:'(.*)'|"(.*)"|(\S+))$/i);if(!k)throw 'Kondisi WHERE tidak valid: '+w;if(!keys.includes(k[1]))throw `Kolom '${k[1]}' tidak ada di ${tn}`;
      const v=k[3]??k[4]??k[5],op=k[2].toLowerCase(),re=op==='like'?new RegExp('^'+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/%/g,'.*')+'$','i'):null;
      r=r.filter(x=>op==='like'?re.test(x[k[1]]):op==='='?same(x[k[1]],v):!same(x[k[1]],v))});
    if(ob){if(!keys.includes(ob))throw `Kolom '${ob}' tidak ada di ${tn}`;r=[...r].sort((a,b)=>String(a[ob]).localeCompare(String(b[ob]),'id',{numeric:true})*(/desc/i.test(dir)?-1:1))}
    return tbl(cols,lim?r.slice(0,+lim):r);
  }
  function run(q){if(!q.trim())return;H.push(q);hi=H.length;say(`<span class="q">mysql&gt;</span> ${esc(q)}`);
    try{say(exec(q),'res')}catch(e){say(esc(typeof e==='string'?e:'Terjadi kesalahan: '+e.message),'err')}}
  $('#sqf').onsubmit=e=>{e.preventDefault();run(inp.value);inp.value=''};
  inp.onkeydown=e=>{if(e.key==='ArrowUp'&&hi>0){inp.value=H[--hi];e.preventDefault()}else if(e.key==='ArrowDown'){hi=Math.min(hi+1,H.length);inp.value=H[hi]||''}};
  ['SHOW TABLES','SELECT nama, jenis FROM proyek',"SELECT nama FROM proyek WHERE stack LIKE '%Python%'","SELECT nama FROM skill WHERE kategori = 'Basis data'",'SELECT judul, artis FROM lagu'].forEach(q=>{const b=mk('button','',esc(q));b.type='button';b.onclick=()=>run(q);$('#sqp').append(b)});
  say('Tabel mini dari isi portofolio @'+CFG.github+'. Ketik HELP buat lihat perintah.','note');run('SHOW TABLES');
})();
