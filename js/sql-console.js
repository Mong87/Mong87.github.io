/* js/sql-console.js: interactive in-memory SQL console over live CFG data */
(()=>{
  const DB={
    projects:CFG.projects.map((p,i)=>({id:i+1,name:p.t,type:p.type,stack:p.stack.join(', ')})),
    skills:Object.entries(CFG.skills).flatMap(([k,a])=>a.map(n=>({name:n,category:k}))),
    experience:CFG.cv.map((c,i)=>({id:i+1,period:c.w,title:c.t})),
    ...(CFG.certs&&CFG.certs.length?{certificates:CFG.certs.map((c,i)=>({id:i+1,title:c.t,issuer:c.o,date:c.d,credential_id:c.id||'-'}))}:{}),
    ...(CFG.music&&CFG.music.length?{tracks:CFG.music.map((m,i)=>({id:i+1,title:m.title,artist:m.artist}))}:{})
  };
  const out=$('#sqo'),inp=$('#sqi'),H=[];let hi=0;
  const esc=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const tbl=(cols,rows)=>`<table><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows.map((r,i)=>`<tr style="--r:${i}">${cols.map(c=>`<td>${esc(r[c])}</td>`).join('')}</tr>`).join('')}</table><small>${rows.length} ${rows.length===1?'row':'rows'}</small>`;
  const say=(h,c)=>{out.append(mk('div',c||'',h));out.scrollTop=out.scrollHeight};
  const same=(x,v)=>String(x).toLowerCase()===v.toLowerCase();
  function exec(q){
    q=q.trim().replace(/;$/,'');let m;
    if(/^help$/i.test(q))return 'Supported commands: SHOW TABLES, DESCRIBE table, SELECT cols FROM table [WHERE col = / != / LIKE val AND ...] [ORDER BY col DESC] [LIMIT n]';
    if(/^show tables$/i.test(q))return tbl(['table','rows'],Object.entries(DB).map(([t,r])=>({table:t,rows:r.length})));
    if(m=q.match(/^desc(?:ribe)?\s+(\w+)$/i)){const t=DB[m[1].toLowerCase()];if(!t)throw `Table '${m[1]}' does not exist. Try SHOW TABLES.`;return tbl(['column'],Object.keys(t[0]).map(column=>({column})))}
    m=q.match(/^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i);
    if(!m)throw "Unrecognized syntax. Example: SELECT name FROM projects WHERE stack LIKE '%PHP%'. Type HELP for commands.";
    const[,sel,tn,wh,ob,dir,lim]=m,t=DB[tn.toLowerCase()];if(!t)throw `Table '${tn}' does not exist. Try SHOW TABLES.`;
    const keys=Object.keys(t[0]),cols=sel.trim()==='*'?keys:sel.split(',').map(s=>s.trim());let r=t;
    cols.forEach(c=>{if(!keys.includes(c))throw `Column '${c}' not found in ${tn}. Available columns: ${keys.join(', ')}`});
    if(wh)wh.split(/\s+and\s+/i).forEach(w=>{const k=w.match(/^(\w+)\s*(=|!=|like)\s*(?:'(.*)'|"(.*)"|(\S+))$/i);if(!k)throw 'Invalid WHERE clause: '+w;if(!keys.includes(k[1]))throw `Column '${k[1]}' not found in ${tn}.`;
      const v=k[3]??k[4]??k[5],op=k[2].toLowerCase(),re=op==='like'?new RegExp('^'+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/%/g,'.*')+'$','i'):null;
      r=r.filter(x=>op==='like'?re.test(x[k[1]]):op==='='?same(x[k[1]],v):!same(x[k[1]],v))});
    if(ob){if(!keys.includes(ob))throw `Column '${ob}' not found in ${tn}.`;r=[...r].sort((a,b)=>String(a[ob]).localeCompare(String(b[ob]),'en',{numeric:true})*(/desc/i.test(dir)?-1:1))}
    return tbl(cols,lim?r.slice(0,+lim):r);
  }
  function run(q){if(!q.trim())return;H.push(q);hi=H.length;say(`<span class="q">mysql&gt;</span> ${esc(q)}`);
    try{say(exec(q),'res')}catch(e){say(esc(typeof e==='string'?e:'Error: '+e.message),'err')}}
  $('#sqf').onsubmit=e=>{e.preventDefault();run(inp.value);inp.value=''};
  inp.onkeydown=e=>{if(e.key==='ArrowUp'&&hi>0){inp.value=H[--hi];e.preventDefault()}else if(e.key==='ArrowDown'){hi=Math.min(hi+1,H.length);inp.value=H[hi]||''}};
  ['SHOW TABLES','SELECT name, type FROM projects',"SELECT name FROM projects WHERE stack LIKE '%Python%'",'SELECT title, issuer, date FROM certificates','SELECT title, artist FROM tracks'].forEach(q=>{const b=mk('button','',esc(q));b.type='button';b.onclick=()=>run(q);$('#sqp').append(b)});
  say('In-memory portfolio database for @'+CFG.github+'. Type HELP to list supported statements.','note');run('SHOW TABLES');
})();
