/* js/github.js: live GitHub metrics, bespoke SVG contribution heatmap, smart repo ledger, and native 7-day WakaTime telemetry */
const ghRun=async()=>{
  const U=CFG.github||'Mong87',key='gh3:'+U,box=$('#gh');if(!box)return;
  const list=$('#ghrepos'),langs=$('#ghlangs'),cBox=$('#ghcontrib'),cTot=$('#ghctot'),cTip=$('#ghctip'),wBox=$('#wakarows'),wTot=$('#wktot'),wPeak=$('#wkpeak');

  const syncAvatar=url=>{
    const els=$$('img[data-avatar]');
    if(!url||!els.length)return;
    const src=url+(url.includes('?')?'&':'?')+'s=160';
    const probe=new Image();
    probe.crossOrigin='anonymous';
    probe.onload=()=>{
      els.forEach(im=>{im.src=src});
      const fav=$('link[rel="icon"]');
      if(fav&&/^https?:/.test(location.protocol)){
        try{
          const cv=document.createElement('canvas');
          cv.width=64;cv.height=64;
          const c=cv.getContext('2d');
          c.beginPath();c.arc(32,32,32,0,Math.PI*2);c.fillStyle='#141413';c.fill();
          c.save();c.beginPath();c.arc(32,32,30,0,Math.PI*2);c.clip();
          c.drawImage(probe,2,2,60,60);c.restore();
          fav.href=cv.toDataURL('image/png');
        }catch(e){}
      }
    };
    probe.src=src;
  };

  /* build fallback descriptions from CFG.projects for repos missing a GitHub description */
  const descByRepo={};
  (CFG.projects||[]).forEach(p=>{
    (p.links||[]).forEach(([,u])=>{
      const m=String(u||'').match(/github\.com\/[^/]+\/([^/?#]+)/i);
      if(m)descByRepo[m[1].toLowerCase()]=p.d;
    });
  });

  const WAKA_URL='https://wakatime.com/share/@9ae746a3-418f-4676-acbc-50f0e0753459/85b2e604-ee17-4f21-9d12-fdb9fe3905d0.svg';
  const CONTRIB_URL='https://github-contributions-api.jogruber.de/v4/'+encodeURIComponent(U)+'?y=last';

  /* verified public snapshot fallback if GitHub anonymous API rate-limits (HTTP 403) */
  const FALLBACK={
    u:{public_repos:5,followers:2,created_at:'2025-03-10T00:00:00Z'},
    r:[
      {name:'Mong87.github.io',html_url:'https://github.com/Mong87/Mong87.github.io',description:'Web & database engineering portfolio of Raymond Tompeter Werang (@Mong87)',language:'JavaScript',pushed_at:'2026-12-26T21:17:00Z',fork:false},
      {name:'Mong87',html_url:'https://github.com/Mong87/Mong87',description:'Live GitHub & WakaTime profile README for Mong87',language:'Python',pushed_at:'2026-12-26T18:31:00Z',fork:false},
      {name:'jomokcinema',html_url:'https://github.com/Mong87/jomokcinema',description:'',language:'PHP',pushed_at:'2026-12-23T00:03:00Z',fork:false},
      {name:'habit-tracker',html_url:'https://github.com/Mong87/habit-tracker',description:'',language:'JavaScript',pushed_at:'2026-12-20T09:12:00Z',fork:false},
      {name:'basic-programming-projects',html_url:'https://github.com/Mong87/basic-programming-projects',description:'',language:'Python',pushed_at:'2026-04-03T17:34:00Z',fork:false}
    ]
  };

  /* 1. Load GitHub user & repositories */
  let data=null;
  try{const c=JSON.parse(sessionStorage.getItem(key)||'null');if(c&&Date.now()-c.t<12e4)data=c.d}catch(e){}
  if(!data){
    try{
      const [u,r]=await Promise.all([fetch('https://api.github.com/users/'+U),fetch('https://api.github.com/users/'+U+'/repos?sort=pushed&per_page=100')]);
      if(!u.ok||!r.ok)throw 0;
      data={u:await u.json(),r:await r.json()};
      try{sessionStorage.setItem(key,JSON.stringify({t:Date.now(),d:data}))}catch(e){}
    }catch(e){
      data=FALLBACK;
    }
  }

  if(data){
    if(data.u&&data.u.avatar_url)syncAvatar(data.u.avatar_url);
    const own=data.r.filter(x=>!x.fork);
    const sinceYear=data.u.created_at?String(new Date(data.u.created_at).getFullYear()):'2025';
    const target={repos:data.u.public_repos,followers:data.u.followers};
    const runCounters=()=>{
      $$('[data-n]',box).forEach(el=>{
        const k=el.dataset.n;
        if(k==='since'){el.textContent=sinceYear;return}
        const to=target[k]||0;
        if(reduce||!to){el.textContent=to;return}
        const t0=performance.now(),dur=780;
        const step=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(step)};
        requestAnimationFrame(step);
      });
    };
    const actCard=box.closest('.act-card');
    if(!actCard||actCard.classList.contains('in')||reduce){
      runCounters();
    }else{
      $$('[data-n]',box).forEach(el=>{el.textContent=el.dataset.n==='since'?sinceYear:'0'});
      actCard.addEventListener('reveal',runCounters,{once:true});
    }

    const L={};own.forEach(r=>{if(r.language)L[r.language]=(L[r.language]||0)+1});
    const top=Object.entries(L).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n])=>n);
    if(langs)langs.textContent=top.length?top.join(' \u00B7 '):'\u2014';

    const rt=new Intl.RelativeTimeFormat('en',{numeric:'auto'});
    const ago=d=>{
      const s=(new Date(d)-Date.now())/1000,a=Math.abs(s);
      return a<3600?rt.format(Math.round(s/60),'minute'):a<86400?rt.format(Math.round(s/3600),'hour'):a<2592000?rt.format(Math.round(s/86400),'day'):rt.format(Math.round(s/2592000),'month');
    };

    list.innerHTML='';
    own.slice(0,5).forEach(r=>{
      const li=document.createElement('li'),a=document.createElement('a'),b=document.createElement('b'),p=document.createElement('p'),em=document.createElement('em'),tm=document.createElement('time');
      a.href=r.html_url;a.target='_blank';a.rel='noopener';b.textContent=r.name;
      const rawDesc=(r.description||'').trim();
      const fb=descByRepo[r.name.toLowerCase()];
      p.textContent=(rawDesc.length>=20?rawDesc:fb||rawDesc||'Public GitHub repository.');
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
  }

  /* 2. Render full-width native SVG GitHub Contribution Heatmap */
  const renderContrib=async()=>{
    if(!cBox)return;
    const ckey='ghc:'+U;
    let cd=null;
    try{const c=JSON.parse(sessionStorage.getItem(ckey)||'null');if(c&&Date.now()-c.t<6e5)cd=c.d}catch(e){}
    if(!cd){
      try{
        const res=await fetch(CONTRIB_URL);
        if(!res.ok)throw 0;
        cd=await res.json();
        try{sessionStorage.setItem(ckey,JSON.stringify({t:Date.now(),d:cd}))}catch(e){}
      }catch(e){
        if(cTot)cTot.textContent='Contribution graph unavailable offline';
        cBox.innerHTML='';return;
      }
    }
    const days=cd.contributions||[];
    if(!days.length)return;
    const total=(cd.total&&typeof cd.total.lastYear==='number')?cd.total.lastYear:days.reduce((s,d)=>s+(d.count||0),0);
    if(cTot)cTot.textContent=total+' contributions in the last year';

    const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const fmtDate=iso=>{const [y,m,d]=iso.split('-').map(Number);return MO[m-1]+' '+d+', '+y};
    const firstDow=new Date(days[0].date+'T00:00:00Z').getUTCDay();
    const cell=10,gap=3,step=cell+gap,ox=28,oy=16;
    const cols=Math.ceil((firstDow+days.length)/7);
    const W=ox+cols*step+2,H=oy+7*step+2;

    let rects='',mlbls='',lastMo=-1,lastCol=-9;
    days.forEach((d,i)=>{
      const idx=firstDow+i,col=Math.floor(idx/7),row=idx%7;
      const x=ox+col*step,y=oy+row*step;
      const lv=Math.max(0,Math.min(4,d.level||0));
      const dt=new Date(d.date+'T00:00:00Z'),mo=dt.getUTCMonth();
      if(mo!==lastMo&&col-lastCol>=3&&(row===0||i===0)){
        mlbls+=`<text class="cm-lbl" x="${x}" y="10">${MO[mo]}</text>`;
        lastMo=mo;lastCol=col;
      }
      const lbl=`${d.count?d.count+(d.count===1?' contribution':' contributions'):'No contributions'} \u00B7 ${fmtDate(d.date)}`;
      const cd=Math.min(col*10+row*12,560);
      rects+=`<rect class="cm-cell" style="--cd:${cd}ms" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="var(--lv${lv})" data-tip="${lbl}"><title>${lbl}</title></rect>`;
    });

    const dlbls=`<text class="cm-lbl" x="0" y="${oy+1*step+8}">Mon</text><text class="cm-lbl" x="0" y="${oy+3*step+8}">Wed</text><text class="cm-lbl" x="0" y="${oy+5*step+8}">Fri</text>`;
    cBox.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub contribution heatmap for @${U}: ${total} contributions in the last year">${mlbls}${dlbls}${rects}</svg>`;

    if(cTip){
      const defTip='Hover a day to inspect';
      cBox.addEventListener('pointerover',e=>{const r=e.target.closest('.cm-cell');if(r)cTip.textContent=r.dataset.tip});
      cBox.addEventListener('pointerleave',()=>{cTip.textContent=defTip});
    }
  };

  /* 3. Fetch live WakaTime SVG (CORS-enabled) & render clean native 7-day horizontal telemetry */
  const renderWaka=async()=>{
    if(!wBox)return;
    const wkey='wk:'+U;
    let rows=null;
    try{const c=JSON.parse(sessionStorage.getItem(wkey)||'null');if(c&&Date.now()-c.t<6e5)rows=c.d}catch(e){}
    if(!rows){
      try{
        const res=await fetch(WAKA_URL);
        if(!res.ok)throw 0;
        const txt=await res.text();
        const doc=new DOMParser().parseFromString(txt,'image/svg+xml');
        const parsed=[...doc.querySelectorAll('g.bar')].map(g=>{
          const day=(g.querySelector('desc.x_label')?.textContent||'').trim();
          const val=(g.querySelector('desc.value')?.textContent||'0 secs').trim();
          const hr=Number((val.match(/(\d+)\s*hr/)||[])[1]||0);
          const mn=Number((val.match(/(\d+)\s*min/)||[])[1]||0);
          const sc=Number((val.match(/(\d+)\s*sec/)||[])[1]||0);
          return{day,mins:hr*60+mn+(sc>=30?1:0),raw:val};
        }).filter(x=>x.day);
        if(!parsed.length)throw 0;
        rows=parsed;
        try{sessionStorage.setItem(wkey,JSON.stringify({t:Date.now(),d:rows}))}catch(e){}
      }catch(e){
        wBox.innerHTML='<p class="skel">WakaTime 7-day feed is temporarily unavailable.</p>';
        return;
      }
    }

    const fmtM=m=>{if(!m)return'\u2014';const h=Math.floor(m/60),r=m%60;return h?`${h}h ${String(r).padStart(2,'0')}m`:`${r}m`};
    const total=rows.reduce((s,x)=>s+x.mins,0);
    const max=Math.max(1,...rows.map(x=>x.mins));
    const peak=rows.reduce((best,x)=>x.mins>(best?best.mins:0)?x:best,null);

    if(wTot)wTot.textContent=(total?fmtM(total)+' \u00B7 ':'')+'Last 7 days';
    if(wPeak)wPeak.textContent=peak&&peak.mins?`Peak: ${peak.day} (${fmtM(peak.mins)})`:'VS Code';

    wBox.innerHTML=rows.map((x,idx)=>{
      const pct=x.mins?Math.max(4,Math.round(x.mins/max*100)):0;
      const cls=['wk-row',x.mins?'is-active':'',peak&&x===peak&&x.mins?'is-peak':'',x.day==='Today'?'is-today':''].filter(Boolean).join(' ');
      return`<div class="${cls}"><span class="wk-day">${x.day}</span><div class="wk-track"><i class="wk-bar" style="width:${pct}%;--wd:${idx*65}ms"></i></div><span class="wk-val">${fmtM(x.mins)}</span></div>`;
    }).join('');
  };

  renderContrib();
  renderWaka();
  window.__ghd=1;
};ghRun();
