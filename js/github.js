/* js/github.js: clean engineering GitHub activity ledger (no blinking status dots or rainbow bars) */
const ghRun=async()=>{
  const U=CFG.github||'Mong87',key='gh:'+U,box=$('#gh');if(!box)return;
  const list=$('#ghrepos'),langs=$('#ghlangs');let data=null;
  try{const c=JSON.parse(sessionStorage.getItem(key)||'null');if(c&&Date.now()-c.t<6e5)data=c.d}catch(e){}
  if(!data){
    try{
      const [u,r]=await Promise.all([fetch('https://api.github.com/users/'+U),fetch('https://api.github.com/users/'+U+'/repos?sort=pushed&per_page=100')]);
      if(!u.ok||!r.ok)throw 0;
      data={u:await u.json(),r:await r.json()};
      try{sessionStorage.setItem(key,JSON.stringify({t:Date.now(),d:data}))}catch(e){}
    }catch(e){
      list.innerHTML='';
      const li=document.createElement('li');li.className='skel';
      li.append('Unable to reach the GitHub API right now. ');
      const a=document.createElement('a');a.href='https://github.com/'+U;a.target='_blank';a.rel='noopener';a.textContent='Open GitHub profile \u2197';
      li.appendChild(a);list.appendChild(li);return;
    }
  }

  const own=data.r.filter(x=>!x.fork);
  const sinceYear=data.u.created_at?String(new Date(data.u.created_at).getFullYear()):'2025';
  const target={repos:data.u.public_repos,followers:data.u.followers};
  $$('[data-n]',box).forEach(el=>{
    const k=el.dataset.n;
    if(k==='since'){el.textContent=sinceYear;return}
    const to=target[k]||0;
    if(reduce||!to){el.textContent=to;return}
    const t0=performance.now(),dur=650;
    const step=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  });

  const L={};own.forEach(r=>{if(r.language)L[r.language]=(L[r.language]||0)+1});
  const top=Object.entries(L).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n])=>n);
  if(langs)langs.textContent=top.length?top.join(' \u00B7 '):'\u2014';

  const rt=new Intl.RelativeTimeFormat('en',{numeric:'auto'});
  const ago=d=>{
    const s=(new Date(d)-Date.now())/1000,a=Math.abs(s);
    return a<3600?rt.format(Math.round(s/60),'minute'):a<86400?rt.format(Math.round(s/3600),'hour'):a<2592000?rt.format(Math.round(s/86400),'day'):rt.format(Math.round(s/2592000),'month');
  };

  list.innerHTML='';
  own.slice(0,6).forEach(r=>{
    const li=document.createElement('li'),a=document.createElement('a'),b=document.createElement('b'),p=document.createElement('p'),em=document.createElement('em'),tm=document.createElement('time');
    a.href=r.html_url;a.target='_blank';a.rel='noopener';b.textContent=r.name;
    p.textContent=r.description||'No description provided.';
    a.append(b);
    em.textContent=r.language||'';tm.dateTime=r.pushed_at;tm.textContent='Updated '+ago(r.pushed_at);
    const l=document.createElement('div');l.append(a,p);
    const rgt=document.createElement('div');rgt.className='rmeta';if(r.language)rgt.append(em);rgt.append(tm);
    li.append(l,rgt);list.appendChild(li);
  });

  if(!own.length){
    const li=document.createElement('li');li.className='skel';li.textContent='No public repositories yet.';list.appendChild(li);
  }else if($('#upd')){
    $('#upd').textContent='Last GitHub push '+ago(own[0].pushed_at);
  }
  window.__ghd=1;
};ghRun();
