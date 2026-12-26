/* js/projects.js: Hardware Exhibition Modules (JOMOKCINEMA LED Seating Matrix, Habit Tracker Discrete Matrix + Real UI,
   Mong87 Telemetry Scope, Python CLI Scope, 3NF Topology Blueprints) + Full Interactive Schema Lab (Chen ERD & Crow's Foot LRS) */
const SP='cubic-bezier(.22,1,.36,1)';
(()=>{
  const deckRow=$('#hw-deck-row'),modGrid=$('#hw-mod-grid'),slabTabs=$('#slab-tabs'),slabHost=$('#slab-host');
  $('#skills').append(...Object.entries(CFG.skills).flatMap(([g,a])=>{
    const u=mk('ul','sl');
    a.forEach(s=>{const li=mk('li'),b=mk('button','',s);b.type='button';b.dataset.skill=s;li.append(b);u.append(li)});
    return[mk('h3','',g),u];
  }));
  $('#tl').append(...CFG.cv.map(c=>mk('li','',`<time>${c.w}</time><div><h3>${c.t}</h3>${c.todo?`<p class="todo">${c.todo}</p>`:`<p>${c.d}</p>`}</div>`)));

  /* ---------- schema specification -> table metadata ---------- */
  const TY=[
    [/^id(_|$)/,'INT UNSIGNED'],
    [/tanggal_pesan|tanggal_bayar|created_at|paid_at/,'DATETIME'],
    [/tanggal|tgl|periode|period|date/,'DATE'],
    [/jam|time/,'TIME'],
    [/harga|price|total|gaji|salary|tunjangan|potongan|nominal|jumlah|amount/,'DECIMAL(12,2)'],
    [/durasi|duration|kapasitas|capacity|stok|stock|qty|nomor/,'SMALLINT'],
    [/email/,'VARCHAR(120)'],
    [/no_hp|phone/,'VARCHAR(20)'],
    [/rating_usia|rating/,'VARCHAR(5)'],
    [/kode_|code|status|metode|method|jenis|satuan|unit|tipe|type|genre|kota|city/,'VARCHAR(30)'],
    [/kursi|seat/,'VARCHAR(8)'],
    [/poster|kontak|contact/,'VARCHAR(150)']
  ];
  const typ=n=>(TY.find(x=>x[0].test(n))||[0,'VARCHAR(100)'])[1];
  const hum=n=>{const s=n.replace(/^id_/,'').replace(/_/g,' ');return s[0].toUpperCase()+s.slice(1)};
  const parse=s=>s.split(';').map(t=>{
    const m=t.trim().match(/^(\w+)\((.*)\)$/);
    return{n:m[1],c:m[2].split(',').map(c=>{c=c.trim();const pk=c.includes('*'),[x,r]=c.replace('*','').split('>'),[rt,v]=(r||'').split(':');return{n:x,r:rt||'',v:v||'has',pk,t:typ(x)}})};
  });
  const key=t=>t.n+':'+t.c.map(c=>c.n+(c.r||'')).join();
  const ddl=T=>T.map(t=>{
    const L=t.c.map(c=>`  <b>${c.n}</b> <u>${c.t}</u>${c.pk?' <i>NOT NULL AUTO_INCREMENT</i>':c.r?' <i>NOT NULL</i>':''}`),pk=t.c.filter(c=>c.pk);
    if(pk.length)L.push(`  <i>PRIMARY KEY</i> (${pk.map(c=>c.n).join(', ')})`);
    t.c.filter(c=>c.r).forEach(c=>{const g=T.find(x=>x.n===c.r),k=g&&g.c.find(x=>x.pk);L.push(`  <i>FOREIGN KEY</i> (${c.n}) <i>REFERENCES</i> ${c.r}(${k?k.n:'id'}) <i>ON DELETE RESTRICT</i>`)});
    return`<i>CREATE TABLE</i> <b>${t.n}</b> (\n${L.join(',\n')}\n) <i>ENGINE</i>=InnoDB;`;
  }).join('\n\n');
  const dict=T=>T.map(t=>`<h4>${t.n}</h4><table><tr><th>No</th><th>Field</th><th>Data Type</th><th>Size</th><th>Key</th><th>Description</th></tr>${t.c.map((c,i)=>{const m=c.t.match(/^([A-Z ]+?)(?:\((.+)\))?$/);return`<tr><td>${i+1}</td><td>${c.n}</td><td>${m[1]}</td><td>${m[2]||'-'}</td><td>${c.pk?'PK':c.r?'FK':'-'}</td><td>${c.pk?'Primary key':c.r?'References '+c.r:hum(c.n)}</td></tr>`}).join('')}</table>`).join('');
  const smp=T=>{
    const one=T.length===1,sv=(c,i)=>{if(c.pk||c.r)return i;const k=one?[1,1,2][i-1]:i;return c.t==='DATE'?`2026-02-0${k}`:c.t==='DATETIME'?`2026-02-0${k} 14:30`:c.t==='TIME'?['13:00','16:30','19:00'][k-1]:/DECIMAL/.test(c.t)?45000+5000*(k-1):c.t==='SMALLINT'?[90,105,120][k-1]:`${hum(c.n)} ${k}`};
    return T.map(t=>`<h4>${t.n}</h4><table><tr>${t.c.map(c=>`<th>${c.pk?`<u>${c.n}</u>`:c.n}</th>`).join('')}</tr>${[1,2,3].map(i=>`<tr>${t.c.map(c=>`<td${one&&!c.pk&&i===2?' class="rp"':''}>${sv(c,i)}</td>`).join('')}</tr>`).join('')}</table>`).join('');
  };

  /* ---------- text measurement & orthogonal path rounding ---------- */
  const cx=document.createElement('canvas').getContext('2d'),tw=(s,f)=>{cx.font=f;return cx.measureText(s).width};
  const F={en:'600 13px "Space Grotesk", sans-serif',at:'400 10px "JetBrains Mono", monospace',rel:'italic 500 11.5px "Space Grotesk", sans-serif',mono:'400 10.5px "JetBrains Mono", monospace',mtype:'400 9px "JetBrains Mono", monospace'};
  const r1=n=>Math.round(n*10)/10;
  const rnd=P=>{
    P=P.filter((p,i)=>!i||Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1])>.5);
    let d=`M${r1(P[0][0])} ${r1(P[0][1])}`;
    for(let i=1;i<P.length-1;i++){
      const p=P[i-1],q=P[i],n=P[i+1],a=Math.hypot(q[0]-p[0],q[1]-p[1]),b=Math.hypot(n[0]-q[0],n[1]-q[1]),k=Math.min(6,a/2,b/2);
      const u=[(p[0]-q[0])/a||0,(p[1]-q[1])/a||0],v=[(n[0]-q[0])/b||0,(n[1]-q[1])/b||0];
      d+=`L${r1(q[0]+u[0]*k)} ${r1(q[1]+u[1]*k)}Q${r1(q[0])} ${r1(q[1])} ${r1(q[0]+v[0]*k)} ${r1(q[1]+v[1]*k)}`;
    }
    const z=P[P.length-1];return d+`L${r1(z[0])} ${r1(z[1])}`;
  };

  function columns(T){
    const by={},E=[];T.forEach(t=>by[t.n]=t);
    T.forEach(t=>{t.d=0;t.c.forEach((c,i)=>{if(c.r&&by[c.r]&&by[c.r]!==t)E.push({a:t,i,b:by[c.r],v:c.v})})});
    for(let k=0;k<T.length;k++)E.forEach(e=>{e.a.d=Math.max(e.a.d,e.b.d+1)});
    for(let k=0;k<2;k++)T.forEach(t=>{const q=E.filter(e=>e.b===t).map(e=>e.a.d);if(q.length)t.d=Math.min(...q)-1});
    const ds=[...new Set(T.map(t=>t.d))].sort((x,y)=>x-y);T.forEach(t=>t.d=ds.indexOf(t.d));
    return{E,cols:ds.map((_,d)=>T.filter(t=>t.d===d))};
  }
  function place(cols,E,gx,GY,mid){
    const cw=cols.map(c=>Math.max(...c.map(t=>t.bw))),xs=[];let x=0;cw.forEach((w,d)=>{xs[d]=x;x+=w+gx});
    const Hc=c=>c.reduce((s,t)=>s+t.bh+GY,-GY),mx=Math.max(...cols.map(Hc));
    const stack=(c,d)=>{let y=(mx-Hc(c))/2;c.forEach(t=>{t.x=xs[d]+(cw[d]-t.bw)/2;t.y=y;y+=t.bh+GY})};
    cols.forEach(stack);
    const avg=a=>a.length?a.reduce((p,q)=>p+q,0)/a.length:1e9;
    for(let s=0;s<3;s++){
      cols.forEach((c,d)=>{if(!d)return;c.sort((p,q)=>avg(E.filter(e=>e.a===p).map(e=>mid(e.b)))-avg(E.filter(e=>e.a===q).map(e=>mid(e.b))));stack(c,d)});
      if(cols.length>1&&s<2){cols[0].sort((p,q)=>avg(E.filter(e=>e.b===p).map(e=>mid(e.a)))-avg(E.filter(e=>e.b===q).map(e=>mid(e.a))));stack(cols[0],0)}
    }
    return{cw,xs,mx,W:x-gx,R:d=>xs[d]+cw[d],L:d=>xs[d]};
  }

  /* ---------- Chen ERD layout & renderer ---------- */
  const EH=42,OH=24,OG=8,AV=20,DH=44,HH=30,RH=24;

  function buildERDLayout(T,isNew){
    const{E,cols}=columns(T),gx=cols.length>1?200:0;
    T.forEach(t=>{
      const A=t.c.filter(c=>!c.r),k=Math.ceil(A.length/2);
      const row=a=>{const o=a.map(c=>({c,w:Math.max(50,tw(c.n,F.at)+22)}));return{o,w:o.reduce((s,q)=>s+q.w,0)+OG*Math.max(0,o.length-1)}};
      t.top=row(A.slice(0,k));t.bot=row(A.slice(k));t.ew=Math.max(122,tw(t.n,F.en)+46);
      t.bw=Math.max(t.ew,t.top.w,t.bot.w);t.ey=t.top.o.length?OH+AV:0;t.bh=t.ey+EH+(t.bot.o.length?AV+OH:0);
      t.exOff=(t.bw-t.ew)/2;
      t.isNew=isNew(t);
    });
    const P=place(cols,E,gx,38,t=>t.y+t.ey+EH/2);
    const lg=E.filter(e=>e.a.d-e.b.d>1);lg.forEach((e,k)=>e.lane=k);const oy=lg.length?lg.length*(DH+12)+6:0;
    T.forEach(t=>{t.y+=oy;t.ox=t.x;t.oy=t.y});
    return{mode:'erd',T,E,cols,P,gx,oy,lg,W:Math.ceil(P.W),H:Math.ceil(oy+P.mx+8)};
  }

  function renderERDNodes(L){
    return L.T.map(t=>{
      let g='';const top=t.ey,bot=top+EH,ex=t.exOff;
      const row=(r,y,up)=>{let x=(t.bw-r.w)/2;r.o.forEach(q=>{
        const ox=x+q.w/2,oc=y+OH/2,tx=clamp(ox,ex+12,ex+t.ew-12),w2=tw(q.c.n,F.at)/2;
        g+=`<line class="al" x1="${r1(ox)}" y1="${r1(up?y+OH:y)}" x2="${r1(tx)}" y2="${r1(up?top:bot)}"/><g class="at"><ellipse cx="${r1(ox)}" cy="${r1(oc)}" rx="${r1(q.w/2)}" ry="${OH/2}"/><text x="${r1(ox)}" y="${r1(oc)}">${q.c.n}</text>${q.c.pk?`<line x1="${r1(ox-w2)}" x2="${r1(ox+w2)}" y1="${r1(oc+7)}" y2="${r1(oc+7)}"/>`:''}</g>`;
        x+=q.w+OG;
      })};
      row(t.top,0,true);row(t.bot,bot+AV,false);
      return`<div class="en-node${t.isNew?' new':''}" data-n="${t.n}" data-cols="${t.c.map(c=>c.n).join()}" style="--x:${r1(t.x)}px;--y:${r1(t.y)}px;width:${r1(t.bw)}px;height:${r1(t.bh)}px"><svg class="at-svg" width="${r1(t.bw)}" height="${r1(t.bh)}" viewBox="0 0 ${r1(t.bw)} ${r1(t.bh)}" aria-hidden="true">${g}</svg><div class="en-box" style="left:${r1(ex)}px;top:${r1(top)}px;width:${r1(t.ew)}px;height:${EH}px"><b>${t.n}</b></div></div>`;
    }).join('');
  }

  function renderERDWires(L,dirty){
    const{T,E,cols,P,gx,oy,lg}=L;
    T.forEach(t=>{t.ex=t.x+t.exOff;t.cy=t.y+t.ey+EH/2});
    let ln='',pls='',dm='',lt='';
    if(!dirty){
      T.forEach(t=>{
        const out=E.filter(e=>e.b===t).sort((p,q)=>(p.lane!=null?-1e4+p.lane:p.a.cy)-(q.lane!=null?-1e4+q.lane:q.a.cy));
        const inn=E.filter(e=>e.a===t).sort((p,q)=>(p.lane!=null?-1e4+p.lane:p.b.cy)-(q.lane!=null?-1e4+q.lane:q.b.cy));
        out.forEach((e,k)=>{e.y1=t.cy+(k-(out.length-1)/2)*12;e.oN=out.length;e.u1=out.length===1||k<out.length/2});
        inn.forEach((e,k)=>{e.y2=t.cy+(k-(inn.length-1)/2)*12;e.iN=inn.length;e.u2=inn.length===1||k<inn.length/2});
      });
      E.forEach(e=>{e.x1=e.b.ex+e.b.ew;e.x2=e.a.ex;e.dw=Math.max(92,tw(e.v,F.rel)+40)});
      const gap={};E.forEach(e=>{if(e.lane==null)(gap[e.b.d]=gap[e.b.d]||[]).push(e)});
      Object.entries(gap).forEach(([g,es])=>{
        const m=P.R(+g)+gx/2;
        es.forEach(e=>{e.dx=m;if(Math.abs(e.y1-e.y2)<18)e.dy=e.iN>1&&e.oN===1?e.y2:e.y1;else e.dy=(e.y1+e.y2)/2});
        es.sort((p,q)=>p.dy-q.dy);
        const want=es.reduce((s,e)=>s+e.dy,0);for(let k=1;k<es.length;k++)es[k].dy=Math.max(es[k].dy,es[k-1].dy+DH+10);
        let sh=(es.reduce((s,e)=>s+e.dy,0)-want)/es.length;sh=Math.min(sh,es[0].dy-DH/2-oy-4);es.forEach(e=>e.dy-=sh);
      });
      lg.forEach(e=>{e.dx=(P.R(e.b.d)+P.L(e.a.d))/2;e.dy=4+e.lane*(DH+12)+DH/2});
      for(let g=0;g<cols.length-1;g++){
        const ws=E.filter(e=>e.b.d===g||e.a.d===g+1).map(e=>e.dw),room=Math.max(0,(gx-Math.max(0,...ws))/2-26);
        const Ls=E.filter(e=>e.b.d===g).sort((p,q)=>p.y1-q.y1),Rs=E.filter(e=>e.a.d===g+1).sort((p,q)=>p.y2-q.y2),st=n=>n>1?Math.min(8,room/(n-1)):0;
        Ls.forEach((e,k)=>e.xa=P.R(g)+20+k*st(Ls.length));Rs.forEach((e,k)=>e.xb=P.L(g+1)-20-k*st(Rs.length));
      }
      E.forEach(e=>{if(e.oN===1&&Math.abs(e.y1-e.dy)<12&&Math.abs(e.dy-e.b.cy)<EH/2-6)e.y1=e.dy;if(e.iN===1&&Math.abs(e.y2-e.dy)<12&&Math.abs(e.dy-e.a.cy)<EH/2-6)e.y2=e.dy});
      E.forEach((e,idx)=>{
        const Lx=e.dx-e.dw/2,Rx=e.dx+e.dw/2,da=`data-a="${e.a.n}" data-b="${e.b.n}"`;
        const p1=Math.abs(e.y1-e.dy)<1?[[e.x1,e.y1],[Lx,e.dy]]:[[e.x1,e.y1],[e.xa,e.y1],[e.xa,e.dy],[Lx,e.dy]];
        const p2=Math.abs(e.y2-e.dy)<1?[[Rx,e.dy],[e.x2,e.y2]]:[[Rx,e.dy],[e.xb,e.dy],[e.xb,e.y2],[e.x2,e.y2]];
        const dFull=rnd([...p1,[e.dx,e.dy],...p2]);
        const d1=rnd(p1),d2=rnd(p2),pd=`style="--pd:${(-idx*.55).toFixed(2)}s"`;
        ln+=`<path class="ln" ${da} d="${d1}"/><path class="ln" ${da} d="${d2}"/>`;
        pls+=`<path class="pulse" ${da} ${pd} d="${dFull}"/>`;
        lt+=`<text class="lt" ${da} x="${r1(e.x1+8)}" y="${r1(e.u1?e.y1-6:e.y1+14)}">1</text><text class="lt" ${da} x="${r1(e.x2-15)}" y="${r1(e.u2?e.y2-6:e.y2+14)}">N</text>`;
        dm+=`<g class="dm" ${da}><polygon points="${r1(Lx)},${r1(e.dy)} ${r1(e.dx)},${r1(e.dy-DH/2)} ${r1(Rx)},${r1(e.dy)} ${r1(e.dx)},${r1(e.dy+DH/2)}"/><text x="${r1(e.dx)}" y="${r1(e.dy)}">${e.v}</text></g>`;
      });
    }else{
      E.forEach((e,idx)=>{
        const bcx=e.b.ex+e.b.ew/2,acx=e.a.ex+e.a.ew/2,flip=acx<bcx;
        const x1=flip?e.b.ex:e.b.ex+e.b.ew,y1=e.b.cy;
        const x2=flip?e.a.ex+e.a.ew:e.a.ex,y2=e.a.cy;
        const dx=(x1+x2)/2,dy=(y1+y2)/2,dw=Math.max(92,tw(e.v,F.rel)+40),c=Math.max(50,Math.abs(x2-x1)*.42)*(flip?-1:1);
        const d=`M${r1(x1)} ${r1(y1)}C${r1(x1+c)} ${r1(y1)} ${r1(x2-c)} ${r1(y2)} ${r1(x2)} ${r1(y2)}`;
        const da=`data-a="${e.a.n}" data-b="${e.b.n}"`,pd=`style="--pd:${(-idx*.55).toFixed(2)}s"`;
        ln+=`<path class="ln" ${da} d="${d}"/>`;
        pls+=`<path class="pulse" ${da} ${pd} d="${d}"/>`;
        lt+=`<text class="lt" ${da} x="${r1(x1+(flip?-14:8))}" y="${r1(y1-7)}">1</text><text class="lt" ${da} x="${r1(x2+(flip?8:-15))}" y="${r1(y2-7)}">N</text>`;
        dm+=`<g class="dm" ${da}><polygon points="${r1(dx-dw/2)},${r1(dy)} ${r1(dx)},${r1(dy-DH/2)} ${r1(dx+dw/2)},${r1(dy)} ${r1(dx)},${r1(dy+DH/2)}"/><text x="${r1(dx)}" y="${r1(dy)}">${e.v}</text></g>`;
      });
    }
    return`<g class="edges">${ln}${pls}${lt}${dm}</g>`;
  }

  /* ---------- LRS layout & renderer ---------- */
  function buildLRSLayout(T,isNew){
    const{E,cols}=columns(T);
    const w=Math.max(216,...T.flatMap(t=>t.c.map(c=>tw(c.n,F.mono)+tw(c.t.replace(' UNSIGNED',''),F.mtype)+68)));
    const gx=cols.length>1?124:0;
    T.forEach(t=>{t.bw=w;t.bh=HH+t.c.length*RH;t.isNew=isNew(t)});
    const P=place(cols,E,gx,28,t=>t.y+t.bh/2);
    const lg=E.filter(e=>e.a.d-e.b.d>1);lg.forEach((e,k)=>e.lane=k);const oy=lg.length?20+lg.length*12:0;
    T.forEach(t=>{t.y+=oy;t.ox=t.x;t.oy=t.y});
    return{mode:'lrs',T,E,cols,P,gx,oy,lg,w,W:Math.ceil(P.W),H:Math.ceil(oy+P.mx+4)};
  }

  function renderLRSNodes(L){
    return L.T.map(t=>`<div class="tb${t.isNew?' new':''}" data-n="${t.n}" data-cols="${t.c.map(c=>c.n).join()}" style="--x:${r1(t.x)}px;--y:${r1(t.y)}px;width:${L.w}px;height:${t.bh}px"><b>${t.n}</b>${t.c.map(c=>`<span class="${c.pk?'pk':c.r?'fk':''}"><u>${c.n}</u><em>${c.t.replace(' UNSIGNED','')}</em><i>${c.pk?'PK':c.r?'FK':''}</i></span>`).join('')}</div>`).join('');
  }

  function renderLRSWires(L,dirty){
    const{E,cols,P,gx,w}=L;
    let ln='',pls='',mk='';
    if(!dirty){
      E.forEach(e=>{const pk=Math.max(0,e.b.c.findIndex(c=>c.pk));e.x1=e.b.x+w;e.y1=e.b.y+HH+pk*RH+RH/2;e.x2=e.a.x;e.y2=e.a.y+HH+e.i*RH+RH/2});
      for(let g=0;g<cols.length-1;g++){const Rs=E.filter(e=>e.a.d===g+1).sort((p,q)=>p.y2-q.y2);Rs.forEach((e,k)=>e.xc=P.L(g+1)-26-k*Math.min(12,(gx-60)/Math.max(1,Rs.length-1)))}
      E.forEach((e,idx)=>{
        const da=`data-a="${e.a.n}" data-b="${e.b.n}"`,{x1,y1,x2,y2,xc}=e,pd=`style="--pd:${(-idx*.48).toFixed(2)}s"`;
        const pts=e.lane==null?[[x1,y1],[xc,y1],[xc,y2],[x2,y2]]:(()=>{const ly=10+e.lane*12,xb=P.R(e.b.d)+24+e.lane*10;return[[x1,y1],[xb,y1],[xb,ly],[xc,ly],[xc,y2],[x2,y2]]})();
        const d=rnd(pts);
        ln+=`<path class="ln" ${da} d="${d}"/>`;
        pls+=`<path class="pulse" ${da} ${pd} d="${d}"/>`;
        mk+=`<path class="mk" ${da} d="M${x1+6} ${y1-5}v10M${x1+10} ${y1-5}v10M${x2-16} ${y2-5}v10M${x2-11} ${y2}L${x2} ${y2-5.5}M${x2-11} ${y2}L${x2} ${y2+5.5}M${x2-11} ${y2}H${x2}"/>`;
      });
    }else{
      E.forEach((e,idx)=>{
        const pk=Math.max(0,e.b.c.findIndex(c=>c.pk)),flip=e.a.x+w/2<e.b.x+w/2;
        const x1=flip?e.b.x:e.b.x+w,y1=e.b.y+HH+pk*RH+RH/2;
        const x2=flip?e.a.x+w:e.a.x,y2=e.a.y+HH+e.i*RH+RH/2;
        const s1=flip?-1:1,c=Math.max(48,Math.abs(x2-x1)*.42)*s1;
        const d=`M${r1(x1)} ${r1(y1)}C${r1(x1+c)} ${r1(y1)} ${r1(x2-c)} ${r1(y2)} ${r1(x2)} ${r1(y2)}`;
        const da=`data-a="${e.a.n}" data-b="${e.b.n}"`,pd=`style="--pd:${(-idx*.48).toFixed(2)}s"`;
        ln+=`<path class="ln" ${da} d="${d}"/>`;
        pls+=`<path class="pulse" ${da} ${pd} d="${d}"/>`;
        mk+=`<path class="mk" ${da} d="M${r1(x1+6*s1)} ${r1(y1-5)}v10M${r1(x1+10*s1)} ${r1(y1-5)}v10M${r1(x2-16*s1)} ${r1(y2-5)}v10M${r1(x2-11*s1)} ${r1(y2)}L${r1(x2)} ${r1(y2-5.5)}M${r1(x2-11*s1)} ${r1(y2)}L${r1(x2)} ${r1(y2+5.5)}M${r1(x2-11*s1)} ${r1(y2)}H${r1(x2)}"/>`;
      });
    }
    return`<g class="edges">${ln}${pls}${mk}</g>`;
  }

  /* ---------- interactive spatial canvas engine ---------- */
  function attachStage(a){
    const stage=$('.stage',a),world=$('.world',a),zval=$('.zval',a),b3d=$('.b3d',a);
    const cam={x:0,y:0,z:1,is3d:false,dirty:false};
    a._cam=cam;

    const applyCam=()=>{
      world.style.transform=`translate3d(${r1(cam.x)}px,${r1(cam.y)}px,0) scale(${cam.z.toFixed(3)})`;
      stage.style.setProperty('--px',r1(cam.x)+'px');
      stage.style.setProperty('--py',r1(cam.y)+'px');
      stage.style.setProperty('--gs',Math.max(14,r1(28*cam.z))+'px');
      if(zval)zval.textContent=Math.round(cam.z*100)+'%';
    };

    const fitCam=()=>{
      const L=a._L;if(!L)return;
      const sw=stage.clientWidth||960,sh=stage.clientHeight||500,pad=48;
      const z=clamp(Math.min((sw-pad*2)/Math.max(L.W,1),(sh-pad*2)/Math.max(L.H,1)),.46,1.12);
      cam.z=z;
      cam.x=L.W*z>sw-28?24:(sw-L.W*z)/2;
      cam.y=(sh-L.H*z)/2;
      applyCam();
    };
    a._fitCam=fitCam;

    const zoomBy=(factor,cx0,cy0)=>{
      const sw=stage.clientWidth,sh=stage.clientHeight;
      const px=cx0??sw/2,py=cy0??sh/2;
      const nz=clamp(cam.z*factor,.42,2.1),k=nz/cam.z;
      cam.x=px-(px-cam.x)*k;cam.y=py-(py-cam.y)*k;cam.z=nz;
      applyCam();
    };

    stage.addEventListener('pointermove',e=>{
      const r=stage.getBoundingClientRect();
      const nx=(e.clientX-r.left)/r.width,ny=(e.clientY-r.top)/r.height;
      if(cam.is3d&&!reduce&&!stage.classList.contains('panning')&&!stage.classList.contains('dragging')){
        stage.style.setProperty('--rx',(9-(ny-.5)*8).toFixed(2)+'deg');
        stage.style.setProperty('--ry',((nx-.5)*9-3).toFixed(2)+'deg');
      }
    });
    stage.addEventListener('pointerleave',()=>{
      if(cam.is3d){stage.style.setProperty('--rx','8deg');stage.style.setProperty('--ry','-3deg')}
    });

    let mode=null,sx=0,sy=0,ox=0,oy=0,dragNode=null,dragT=null;
    stage.addEventListener('pointerdown',e=>{
      if(e.target.closest('.hud-br')||e.button!==0)return;
      const nd=e.target.closest('[data-n]');
      if(nd&&a._L){
        mode='node';dragNode=nd;dragT=a._L.T.find(t=>t.n===nd.dataset.n);
        sx=e.clientX;sy=e.clientY;ox=dragT.x;oy=dragT.y;
        nd.classList.add('drag');stage.classList.add('dragging');
        stage.setPointerCapture(e.pointerId);
      }else{
        mode='pan';sx=e.clientX;sy=e.clientY;ox=cam.x;oy=cam.y;
        stage.classList.add('panning');
        stage.setPointerCapture(e.pointerId);
      }
    });
    stage.addEventListener('pointermove',e=>{
      if(!mode)return;
      if(mode==='pan'){
        cam.x=ox+(e.clientX-sx);cam.y=oy+(e.clientY-sy);applyCam();
      }else if(mode==='node'&&dragT){
        dragT.x=ox+(e.clientX-sx)/cam.z;
        dragT.y=oy+(e.clientY-sy)/cam.z;
        dragNode.style.setProperty('--x',r1(dragT.x)+'px');
        dragNode.style.setProperty('--y',r1(dragT.y)+'px');
        cam.dirty=true;
        const svg=$('svg.wires',a);
        svg.innerHTML=a._L.mode==='erd'?renderERDWires(a._L,true):renderLRSWires(a._L,true);
      }
    });
    const endDrag=()=>{
      if(dragNode)dragNode.classList.remove('drag');
      stage.classList.remove('panning','dragging');
      mode=null;dragNode=null;dragT=null;
    };
    stage.addEventListener('pointerup',endDrag);
    stage.addEventListener('pointercancel',endDrag);

    stage.addEventListener('wheel',e=>{
      if(!e.ctrlKey&&!e.metaKey)return;
      e.preventDefault();
      const r=stage.getBoundingClientRect();
      zoomBy(e.deltaY<0?1.12:.89,e.clientX-r.left,e.clientY-r.top);
    },{passive:false});
    stage.addEventListener('dblclick',e=>{
      if(e.target.closest('.hud-br')||e.target.closest('[data-n]'))return;
      const r=stage.getBoundingClientRect();zoomBy(1.22,e.clientX-r.left,e.clientY-r.top);
    });

    const setHL=n=>{
      $$('.on',stage).forEach(x=>x.classList.remove('on'));
      stage.classList.toggle('hl',!!n);
      if(!n)return;
      const nd=$(`[data-n="${n}"]`,stage);if(nd)nd.classList.add('on');
      $$('[data-a]',stage).forEach(l=>{
        if(l.dataset.a===n||l.dataset.b===n){
          l.classList.add('on');
          $$(`[data-n="${l.dataset.a}"],[data-n="${l.dataset.b}"]`,stage).forEach(x=>x.classList.add('on'));
        }
      });
    };
    stage.addEventListener('pointerover',e=>{if(mode)return;const nd=e.target.closest('[data-n]');setHL(nd?nd.dataset.n:null)});
    stage.addEventListener('pointerleave',()=>setHL(null));

    const sync3D=()=>{stage.classList.toggle('is3d',cam.is3d);if(b3d)b3d.setAttribute('aria-pressed',cam.is3d);if(!cam.is3d){stage.style.setProperty('--rx','0deg');stage.style.setProperty('--ry','0deg')}else{stage.style.setProperty('--rx','8deg');stage.style.setProperty('--ry','-3deg')}};
    sync3D();
    $('.b3d',a).onclick=()=>{cam.is3d=!cam.is3d;sync3D()};
    $('.bzi',a).onclick=()=>zoomBy(1.18);
    $('.bzo',a).onclick=()=>zoomBy(.85);
    $('.bfit',a).onclick=fitCam;
    $('.brst',a).onclick=()=>{
      if(!a._L)return;
      a._L.T.forEach(t=>{t.x=t.ox;t.y=t.oy;const nd=$(`[data-n="${t.n}"]`,stage);if(nd){nd.style.setProperty('--x',r1(t.x)+'px');nd.style.setProperty('--y',r1(t.y)+'px')}});
      cam.dirty=false;
      $('svg.wires',a).innerHTML=a._L.mode==='erd'?renderERDWires(a._L,false):renderLRSWires(a._L,false);
      fitCam();
    };
  }

  const VN={erd:'ERD',lrs:'LRS',data:'Sample Data',kamus:'Data Dictionary',sql:'SQL DDL'};
  const LG={
    erd:'Chen notation: double-bordered rectangle = entity, oval = attribute (<i>underlined</i> = primary key), diamond = relationship, <i>1</i> &amp; <i>N</i> = cardinality. Hover or drag any entity to inspect live signal paths.',
    lrs:'Each block represents a relational table with <i>PK</i> (amber) and <i>FK</i> (cyan) pin connectors. Crow\'s foot notation maps foreign keys to parent primary keys. Drag tables freely to rearrange.',
    data:'Illustrative sample rows. Red-highlighted cells in the unnormalized stage mark repeating groups that motivate normalization.',
    kamus:'Data dictionary listing field names, SQL data types, sizes, keys, and descriptions per table.',
    sql:'Ready-to-run MySQL InnoDB DDL statements generated from the current schema stage.'};

  function paint(a,p,j){
    const v=a._v,stage=$('.stage',a),T=parse(p.s[j][1]),pv=j?parse(p.s[j-1][1]).map(key):null,g=v==='erd'||v==='lrs',LS=p.s.length-1,old=a._pv===v&&a._pos?a._pos:null;a._j=j;
    stage.hidden=!g;$('.dc',a).hidden=v!=='kamus';$('.ddl',a).hidden=v!=='sql';$('.sm',a).hidden=v!=='data';
    if(v==='kamus')$('.dc',a).innerHTML=dict(T);
    if(v==='sql')$('.ddl',a).innerHTML=ddl(T);
    if(v==='data')$('.sm',a).innerHTML=smp(T);
    $$('.vw button',a).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
    $$('.stg button',a).forEach((b,k)=>b.setAttribute('aria-pressed',k===j));
    const nx=$('.nx',a),nxc=$('.nx-cell',a);
    nxc.hidden=!LS;nx.textContent=j<LS?'Next: '+p.s[j+1][0]+' \u2192':'\u2190 Start over';
    const fk=T.reduce((n,t)=>n+t.c.filter(c=>c.r).length,0);
    $('.lab-nfo',a).innerHTML=`<b>${T.length}</b> ${T.length===1?'table':'tables'} &middot; <b>${fk}</b> ${fk===1?'relation':'relations'}${p.s[j][2]?' &mdash; '+p.s[j][2]:''}`;
    $('.lg',a).innerHTML=LG[v]+(g&&j?' Blocks highlighted in <i>signal orange</i> are newly split or updated in this stage.':'');
    const tbk=$('.tbk',a);
    $$('.tbk-meta',tbk).forEach(e=>e.remove());
    tbk.insertAdjacentHTML('afterbegin',`<span class="tbk-meta"><small>View</small><b>${VN[v]} &middot; ${a._i+1}.${j+1}</b></span><span class="tbk-meta"><small>Project</small><b>${p.t}</b></span><span class="tbk-meta"><small>Stage</small><b>${p.s[j][0]}</b></span><span class="tbk-meta"><small>Author</small><b>${CFG.nama}</b></span>`);
    if(!g){a._pv=v;return}

    const isNew=t=>!!pv&&!pv.includes(key(t));
    const L=v==='erd'?buildERDLayout(T,isNew):buildLRSLayout(T,isNew);
    a._L=L;a._cam.dirty=false;

    const floor=$('.floor',a),svg=$('svg.wires',a),nodes=$('.nodes',a);
    floor.style.width=(L.W+64)+'px';floor.style.height=(L.H+56)+'px';
    svg.setAttribute('width',L.W);svg.setAttribute('height',L.H);svg.setAttribute('viewBox',`0 0 ${L.W} ${L.H}`);
    svg.innerHTML=v==='erd'?renderERDWires(L,false):renderLRSWires(L,false);
    nodes.innerHTML=v==='erd'?renderERDNodes(L):renderLRSNodes(L);
    stage.setAttribute('role','region');stage.setAttribute('aria-label',(v==='erd'?'Interactive ERD canvas: ':'Interactive LRS canvas: ')+T.map(t=>t.n).join(', '));
    a._fitCam();

    if(old&&!reduce){
      $$('[data-n]',nodes).forEach(el=>{
        const n=el.dataset.n,t=L.T.find(x=>x.n===n),c=el.dataset.cols.split(',');let o=old[n];
        if(!o){let m=0;for(const k in old){const q=old[k].c.filter(z=>c.includes(z)).length;if(q>m){m=q;o=old[k]}}}
        if(o){
          const z=a._cam.is3d?36:0;
          el.animate([{transform:`translate3d(${r1(o.x)}px,${r1(o.y)}px,${z}px) scale(.92)`,opacity:old[n]?1:.2},{transform:`translate3d(${r1(t.x)}px,${r1(t.y)}px,${z}px) scale(1)`,opacity:1}],{duration:520,easing:SP});
        }
      });
    }else if(!reduce){
      $$('.ln,.mk',svg).forEach((p,k)=>{try{const l=Math.ceil(p.getTotalLength());if(l>0){p.style.setProperty('--len',l);p.style.setProperty('--d',(0.06+k*.03).toFixed(2)+'s');p.classList.add('dr')}}catch(e){}});
    }
    a._pos={};L.T.forEach(t=>a._pos[t.n]={x:t.x,y:t.y,c:t.c.map(c=>c.n)});a._pv=v;
  }

  /* =====================================================================
     1. DEDICATED FULL-WIDTH SCHEMA LAB WORKBENCH
     ===================================================================== */
  const schemaProjects=CFG.projects.map((p,idx)=>({p,idx})).filter(x=>x.p.s&&x.p.s.length);
  let slabEl=null;

  const openSchema=projIdx=>{
    const found=schemaProjects.findIndex(x=>x.idx===projIdx);
    if(found<0)return;
    selectSchema(found);
    $('#schema').scrollIntoView({behavior:reduce?'auto':'smooth'});
  };

  function selectSchema(si){
    const {p,idx}=schemaProjects[si];
    $$('button',slabTabs).forEach((b,k)=>b.setAttribute('aria-pressed',k===si));
    if(!slabEl)return;
    slabEl._p=p;slabEl._i=idx;slabEl._pos=null;slabEl._pv=null;
    const tabs=$('.stg',slabEl),last=p.s.length-1;
    tabs.innerHTML='';
    p.s.forEach((s,j)=>{const b=mk('button','',s[0]);b.type='button';b.onclick=()=>paint(slabEl,p,j);tabs.append(b)});
    $('.stgw',slabEl).hidden=!last;
    $('.nx',slabEl).onclick=()=>paint(slabEl,p,slabEl._j<last?slabEl._j+1:0);
    paint(slabEl,p,last);
  }

  if(slabTabs&&slabHost&&schemaProjects.length){
    schemaProjects.forEach(({p},si)=>{
      const tCnt=parse(p.s[p.s.length-1][1]).length;
      const b=mk('button','',`${p.t}<small>${tCnt} TBL</small>`);
      b.type='button';b.onclick=()=>selectSchema(si);slabTabs.append(b);
    });
    slabEl=mk('div','pj',`
      <div class="canvas-lab">
        <div class="lab-top">
          <div class="stgw"><span>STAGE</span><div class="stg" role="group" aria-label="Normalization stage"></div></div>
          <div class="vw" role="group" aria-label="Diagram view"><button type="button" data-v="erd" aria-pressed="true">ERD</button><button type="button" data-v="lrs" aria-pressed="false">LRS</button><button type="button" data-v="data" aria-pressed="false">Sample Data</button><button type="button" data-v="kamus" aria-pressed="false">Data Dictionary</button><button type="button" data-v="sql" aria-pressed="false">SQL DDL</button></div>
        </div>
        <p class="lab-nfo"></p>
        <div class="stage">
          <div class="scene3d"><div class="tilt"><div class="world"><div class="floor"></div><svg class="wires" aria-hidden="true"></svg><div class="nodes"></div></div></div></div>
          <div class="hud-bl">DRAG CANVAS &middot; DRAG TABLES &middot; CTRL+SCROLL TO ZOOM</div>
          <div class="hud-br" role="toolbar" aria-label="Canvas controls">
            <button class="b3d" type="button" aria-pressed="false" title="Toggle 3D perspective">3D</button><i></i>
            <button class="bzo" type="button" aria-label="Zoom out">&minus;</button><span class="zval">100%</span><button class="bzi" type="button" aria-label="Zoom in">+</button><i></i>
            <button class="bfit" type="button" title="Fit diagram to viewport">FIT</button>
            <button class="brst" type="button" title="Reset layout">RST</button>
          </div>
        </div>
        <div class="dc" hidden></div><div class="sm" hidden></div><pre class="ddl" hidden></pre>
        <div class="tbk"><div class="nx-cell"><button class="nx" type="button"></button></div></div>
      </div>
      <div class="lab-meta"><p class="lg"></p></div>
    `);
    slabHost.append(slabEl);
    slabEl._v='erd';
    attachStage(slabEl);
    $('.vw',slabEl).onclick=e=>{const b=e.target.closest('button');if(!b)return;slabEl._v=b.dataset.v;paint(slabEl,slabEl._p,slabEl._j)};
    selectSchema(0);
  }

  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(slabEl&&slabEl._fitCam)slabEl._fitCam()},160)});
  if(document.fonts)document.fonts.ready.then(()=>{if(slabEl&&slabEl._p){slabEl._pv=null;paint(slabEl,slabEl._p,slabEl._j)}});

  /* =====================================================================
     2. HARDWARE INSTRUMENT PROJECT MODULES
     ===================================================================== */
  const invSvg=`<svg viewBox="0 0 540 198" role="img" aria-label="Pharmaceutical Inventory 3NF relational flow">
    <defs><marker id="inv-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L7 4 L0 7" fill="none" stroke="#FF5520" stroke-width="1.4"/></marker></defs>
    <g fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.3">
      <path d="M148 44 H198" marker-end="url(#inv-arr)"/><path d="M342 44 H392" marker-end="url(#inv-arr)"/>
      <path d="M148 152 H198" marker-end="url(#inv-arr)"/><path d="M342 152 H392" marker-end="url(#inv-arr)"/>
      <path d="M80 120 V98 H460 V82" stroke="#FF5520" stroke-dasharray="3 3" marker-end="url(#inv-arr)"/>
    </g>
    <g font-family="JetBrains Mono, monospace">
      <g transform="translate(12,14)"><rect width="136" height="62" rx="3" fill="#13161C" stroke="rgba(255,255,255,.18)"/><rect width="136" height="21" rx="3" fill="#1B1F28"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">supplier</text><text x="9" y="36" fill="#F59E0B" font-size="8">PK id_supplier</text><text x="9" y="50" fill="#9CA3AF" font-size="8">name · contact</text></g>
      <g transform="translate(202,14)"><rect width="140" height="62" rx="3" fill="#13161C" stroke="rgba(255,255,255,.18)"/><rect width="140" height="21" rx="3" fill="#1B1F28"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">purchase_order</text><text x="9" y="36" fill="#F59E0B" font-size="8">PK id_order</text><text x="9" y="50" fill="#38BDF8" font-size="8">FK id_supplier</text></g>
      <g transform="translate(394,14)"><rect width="134" height="66" rx="3" fill="#21130E" stroke="#FF5520"/><rect width="134" height="21" rx="3" fill="#2E1810"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">goods_receipt</text><text x="9" y="36" fill="#F59E0B" font-size="8">PK id_receipt</text><text x="9" y="49" fill="#38BDF8" font-size="8">FK id_order · id_mat</text><text x="9" y="60" fill="#9CA3AF" font-size="7.5">qty · receipt_date</text></g>
      <g transform="translate(12,120)"><rect width="136" height="62" rx="3" fill="#13161C" stroke="rgba(255,255,255,.18)"/><rect width="136" height="21" rx="3" fill="#1B1F28"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">material</text><text x="9" y="36" fill="#F59E0B" font-size="8">PK id_material</text><text x="9" y="50" fill="#9CA3AF" font-size="8">name · unit · stock</text></g>
      <g transform="translate(202,120)"><rect width="140" height="62" rx="3" fill="#13161C" stroke="rgba(255,255,255,.18)"/><rect width="140" height="21" rx="3" fill="#1B1F28"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">requisition</text><text x="9" y="36" fill="#F59E0B" font-size="8">PK id_req</text><text x="9" y="50" fill="#38BDF8" font-size="8">FK id_material · qty</text></g>
      <g transform="translate(394,120)"><rect width="134" height="62" rx="3" fill="#13161C" stroke="rgba(255,255,255,.18)"/><rect width="134" height="21" rx="3" fill="#1B1F28"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">stock_issue</text><text x="9" y="36" fill="#F59E0B" font-size="8">PK id_issue</text><text x="9" y="50" fill="#38BDF8" font-size="8">FK id_req · date</text></g>
    </g>
  </svg>`;

  const paySvg=`<svg viewBox="0 0 540 198" role="img" aria-label="Payroll Slip UNF to 3NF normalization">
    <defs><marker id="pay-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L7 4 L0 7" fill="none" stroke="#FF5520" stroke-width="1.4"/></marker></defs>
    <g font-family="JetBrains Mono, monospace">
      <g transform="translate(12,26)"><rect width="166" height="146" rx="3" fill="#1D1210" stroke="rgba(255,85,32,.55)"/><rect width="166" height="22" rx="3" fill="#2B1712"/><text x="9" y="14.5" fill="#FF855A" font-size="9" font-weight="600">UNF · payroll_raw</text><text x="9" y="40" fill="#F59E0B" font-size="8">PK id_slip</text><text x="9" y="56" fill="#FF7145" font-size="8">× employee_name (dup)</text><text x="9" y="72" fill="#FF7145" font-size="8">× job_title (dup)</text><text x="9" y="88" fill="#FF7145" font-size="8">× base_salary (dup)</text><text x="9" y="104" fill="#9CA3AF" font-size="8">period · component</text><text x="9" y="120" fill="#9CA3AF" font-size="8">amount</text></g>
      <g fill="none" stroke="#FF5520" stroke-width="1.4" stroke-dasharray="4 3"><path d="M180 98 H222" marker-end="url(#pay-arr)"/></g>
      <text x="186" y="88" fill="#FF7145" font-size="8" font-weight="600">3NF</text>
      <g transform="translate(230,14)"><rect width="142" height="76" rx="3" fill="#13161C" stroke="rgba(255,255,255,.18)"/><rect width="142" height="21" rx="3" fill="#1B1F28"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">position</text><text x="9" y="37" fill="#F59E0B" font-size="8">PK id_position</text><text x="9" y="52" fill="#9CA3AF" font-size="8">title · base_salary</text></g>
      <g transform="translate(386,14)"><rect width="142" height="76" rx="3" fill="#13161C" stroke="rgba(255,255,255,.18)"/><rect width="142" height="21" rx="3" fill="#1B1F28"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">employee</text><text x="9" y="37" fill="#F59E0B" font-size="8">PK id_employee</text><text x="9" y="52" fill="#38BDF8" font-size="8">FK id_position</text></g>
      <g transform="translate(230,108)"><rect width="142" height="76" rx="3" fill="#13161C" stroke="rgba(255,255,255,.18)"/><rect width="142" height="21" rx="3" fill="#1B1F28"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">payslip</text><text x="9" y="37" fill="#F59E0B" font-size="8">PK id_slip</text><text x="9" y="52" fill="#38BDF8" font-size="8">FK id_employee</text></g>
      <g transform="translate(386,108)"><rect width="142" height="76" rx="3" fill="#21130E" stroke="#FF5520"/><rect width="142" height="21" rx="3" fill="#2E1810"/><text x="9" y="14" fill="#F3F4F6" font-size="9" font-weight="600">payslip_item</text><text x="9" y="37" fill="#F59E0B" font-size="8">PK id_item</text><text x="9" y="52" fill="#38BDF8" font-size="8">FK id_slip · amount</text></g>
    </g>
  </svg>`;

  const mods=[];

  const makeFoot=(p,i)=>{
    const ft=mk('div','hmod-ft',`
      <ul class="stack">${p.stack.map(s=>`<li>${s}</li>`).join('')}</ul>
      <div class="plinks">
        ${(p.links||[]).map(l=>`<a href="${l[1]}" target="_blank" rel="noopener">${l[0]} &nearr;</a>`).join('')}
        ${p.s?`<button type="button" class="erd-btn">ERD/LRS &nearr;</button>`:''}
      </div>
    `);
    const eb=$('.erd-btn',ft);
    if(eb)eb.onclick=()=>openSchema(i);
    return ft;
  };

  /* Build Module 01: JOMOKCINEMA Seating Topology Matrix */
  const buildJomok=(p,i)=>{
    const card=mk('article','hmod rv');
    card.dataset.tags=p.stack.join('|');
    const shows=[
      {title:'DOOMSDAY',time:'12:30',studio:'STUDIO 1',price:40000,taken:['A2','A3','A6','B5','C1','C7','D2','D3','E4']},
      {title:'DUNE III',time:'20:15',studio:'STUDIO 2',price:45000,taken:['A4','A5','B1','B2','B7','C4','C5','D6','E2','E3','E6']},
      {title:'3726 MDPL',time:'16:30',studio:'PREMIERE',price:55000,taken:['A1','A8','B6','C2','C3','D5','D8','E1']}
    ];
    card.innerHTML=`
      <div class="hmod-hd">
        <div class="hmod-id"><h3>${p.t}</h3><small>PROJECT 01 // SEATING TOPOLOGY MATRIX</small></div>
        <div class="hmod-ctrl"><div class="jm-shows" role="group" aria-label="Select showtime"></div></div>
      </div>
      <div class="hmod-body">
        <div class="jm-split">
          <div class="jm-bay">
            <div class="jm-screen" data-jm-br>SCREEN &mdash; STUDIO 2</div>
            <div class="jm-seats" role="group" aria-label="Interactive cinema seat map"></div>
          </div>
          <div class="jm-tel">
            <div>
              <div class="jm-kpi-lbl"><span>OCCUPANCY</span><b data-jm-occ>0%</b></div>
              <div class="led-matrix" data-jm-leds>${'<i></i>'.repeat(40)}</div>
            </div>
            <div class="jm-readout">
              <span>HOLDING SEATS</span>
              <b data-jm-sel>B3, B4</b>
            </div>
            <div class="jm-readout">
              <span>CHECKOUT_TOTAL</span>
              <b class="price" data-jm-tot>Rp 90.000</b>
            </div>
            <div class="jm-spark">
              <svg viewBox="0 0 140 34" aria-hidden="true">
                <path d="M2 28 L22 24 L42 26 L62 18 L82 21 L102 11 L122 14 L138 6" fill="none" stroke="#FF5520" stroke-width="1.5"/>
                <circle cx="138" cy="6" r="2.6" fill="#FF5520"/>
              </svg>
            </div>
          </div>
        </div>
        <p class="hmod-desc">${p.d}</p>
      </div>
    `;
    let cur=1;const picked=new Set(['B3','B4','C6']);
    const showsEl=$('.jm-shows',card),seatsEl=$('.jm-seats',card),selEl=$('[data-jm-sel]',card),totEl=$('[data-jm-tot]',card),occEl=$('[data-jm-occ]',card),brEl=$('[data-jm-br]',card),leds=$$('[data-jm-leds] i',card);
    const fmtRp=n=>'Rp '+n.toLocaleString('id-ID');
    const sync=()=>{
      const s=shows[cur],l=[...picked].sort();
      selEl.textContent=l.length?l.join(', '):'NONE';
      totEl.textContent=fmtRp(l.length*s.price);
      const used=s.taken.length+l.length,pct=(used/40*100);
      occEl.textContent=pct.toFixed(1)+'%';
      const litN=Math.round(pct/100*leds.length);
      leds.forEach((el,k)=>el.classList.toggle('lit',k<litN));
    };
    const draw=()=>{
      const s=shows[cur];brEl.textContent=`THAMRIN JKT // ${s.studio} · ${s.time}`;seatsEl.innerHTML='';
      ['A','B','C','D','E'].forEach(row=>{
        seatsEl.append(mk('span','jm-rowlbl',row));
        for(let c=1;c<=8;c++){
          const id=row+c,tk=s.taken.includes(id),b=mk('button','jm-seat'+(picked.has(id)&&!tk?' sel':''),id);
          b.type='button';
          if(tk){b.disabled=true}else{
            b.onclick=()=>{if(picked.has(id))picked.delete(id);else picked.add(id);b.classList.toggle('sel',picked.has(id));sync()};
          }
          seatsEl.append(b);
        }
      });sync();
    };
    shows.forEach((s,k)=>{
      const b=mk('button','',`${s.title} ${s.time}`);b.type='button';b.setAttribute('aria-pressed',k===cur);
      b.onclick=()=>{cur=k;picked.clear();['B3','B4','C6'].forEach(x=>{if(!s.taken.includes(x))picked.add(x)});$$('button',showsEl).forEach((x,j)=>x.setAttribute('aria-pressed',j===cur));draw()};
      showsEl.append(b);
    });
    draw();
    card.append(makeFoot(p,i));
    return card;
  };

  /* Build Module 02: Habit Tracker Discrete Time-Series Matrix + Real UI Toggle */
  const buildHabit=(p,i)=>{
    const card=mk('article','hmod rv');
    card.dataset.tags=p.stack.join('|');
    const seed=[
      [2,3,1,0,2,3,2,1,3,3],
      [1,2,3,2,1,2,3,3,2,3],
      [0,1,2,3,3,2,1,2,3,2],
      [2,2,0,1,2,3,3,2,1,3],
      [3,1,2,2,0,1,2,3,3,2],
      [1,3,2,1,2,2,3,1,2,3],
      [2,1,3,2,3,1,2,2,3,3]
    ];
    const days=['MON','TUE','WED','THU','FRI','SAT','SUN'];
    card.innerHTML=`
      <div class="hmod-hd">
        <div class="hmod-id"><h3>${p.t}</h3><small>PROJECT 02 // DISCRETE TIME-SERIES MATRIX</small></div>
        <div class="hmod-ctrl"><div class="sw-pair" data-hb-sw><button type="button" data-m="mat" aria-pressed="true">MATRIX</button><button type="button" data-m="img" aria-pressed="false">REAL UI</button></div></div>
      </div>
      <div class="hmod-body">
        <div class="hb-split" data-hb-mat>
          <div class="hb-bay">
            <div class="hb-days"><span></span>${Array.from({length:10},(_,k)=>`<span>W${k+1}</span>`).join('')}</div>
            <div class="hb-grid" role="group" aria-label="Interactive habit log matrix"></div>
          </div>
          <div class="hb-side">
            <div class="hb-dial-row">
              <div class="hb-dial"><span class="hb-needle" data-hb-ndl></span></div>
              <div class="hb-stat-txt">
                <small>CONSISTENCY</small>
                <b data-hb-pct>75%</b>
                <em data-hb-str>STREAK 8D</em>
              </div>
            </div>
            <div class="hb-sliders">
              <div class="hb-sl"><span>TODAY</span><div class="hb-sl-trk"><i data-hb-b1 style="width:75%"></i></div><b data-hb-v1>3/4</b></div>
              <div class="hb-sl"><span>30D</span><div class="hb-sl-trk"><i data-hb-b2 style="width:78%"></i></div><b data-hb-v2>78%</b></div>
              <div class="hb-sl"><span>PEAK</span><div class="hb-sl-trk"><i data-hb-b3 style="width:86%"></i></div><b data-hb-v3>14D</b></div>
            </div>
            <div class="hb-bars" data-hb-bars></div>
          </div>
        </div>
        <div class="hb-real" data-hb-real hidden><img src="${p.img}" alt="Live screenshot of Habit Tracker"></div>
        <p class="hmod-desc">${p.d}</p>
      </div>
    `;
    const grid=$('.hb-grid',card),ndl=$('[data-hb-ndl]',card),pctEl=$('[data-hb-pct]',card),strEl=$('[data-hb-str]',card),barsEl=$('[data-hb-bars]',card);
    const b2=$('[data-hb-b2]',card),v2=$('[data-hb-v2]',card);
    const syncHb=()=>{
      let active=0,total=70;
      const colSums=Array(10).fill(0);
      seed.forEach(r=>r.forEach((v,ci)=>{if(v>0){active++;colSums[ci]+=v}}));
      const pct=Math.round(active/total*100);
      pctEl.textContent=pct+'%';
      b2.style.width=pct+'%';v2.textContent=pct+'%';
      ndl.style.setProperty('--deg',(-125+(pct/100)*250).toFixed(1)+'deg');
      let st=0;for(let c=9;c>=0;c--){if(colSums[c]>=8)st++;else break}
      strEl.textContent=`STREAK ${Math.max(4,st+3)}D`;
      barsEl.innerHTML=colSums.map((s,idx)=>{
        const h=Math.max(16,Math.round(s/21*100));
        return`<i class="${idx>=8?'hi':''}" style="height:${h}%"></i>`;
      }).join('');
    };
    seed.forEach((row,ri)=>{
      grid.append(mk('span','hb-dlbl',days[ri]));
      row.forEach((lv,ci)=>{
        const btn=mk('button','hb-cell'+(lv?' lv'+lv:''));
        btn.type='button';btn.setAttribute('aria-label',`${days[ri]} week ${ci+1}`);
        btn.onclick=()=>{
          seed[ri][ci]=(seed[ri][ci]+1)%4;
          btn.className='hb-cell'+(seed[ri][ci]?' lv'+seed[ri][ci]:'');
          syncHb();
        };
        grid.append(btn);
      });
    });
    syncHb();
    const sw=$('[data-hb-sw]',card),mPane=$('[data-hb-mat]',card),rPane=$('[data-hb-real]',card);
    sw.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const isImg=b.dataset.m==='img';
      mPane.hidden=isImg;rPane.hidden=!isImg;
      $$('button',sw).forEach(x=>x.setAttribute('aria-pressed',x===b));
    };
    rPane.onclick=()=>window.open(p.links[0][1],'_blank','noopener');
    card.append(makeFoot(p,i));
    return card;
  };

  /* Build Row 2 Modules (Projects 03 - 06) */
  const buildStdModule=(p,i)=>{
    const num=String(i+1).padStart(2,'0');
    const card=mk('article','hmod rv');
    card.dataset.tags=p.stack.join('|');
    const art=p.artifact||'';

    let ctrl='',inner='';
    if(art==='telemetry'){
      inner=`<div class="scope-svg"><img class="svg-dark" src="${p.imgDark}" alt="Mong87 Dark Telemetry SVG"><img class="svg-light" src="${p.imgLight}" alt="Mong87 Light Telemetry SVG"></div>`;
    }else if(art==='gradecli'){
      ctrl=`<div class="sw-pair" data-cli-sw><button type="button" data-m="tbl" aria-pressed="true">TABLE</button><button type="button" data-m="json" aria-pressed="false">JSON</button></div>`;
      inner=`<div class="cli-term" data-cli-out></div>`;
    }else if(art==='inventory'){
      inner=`<div class="bp-wrap" data-bp-open>${invSvg}<div class="bp-cap"><span>6 NORMALIZED TABLES &middot; 5 FOREIGN KEYS</span><b>OPEN SCHEMA LAB &nearr;</b></div></div>`;
    }else{
      inner=`<div class="bp-wrap" data-bp-open>${paySvg}<div class="bp-cap"><span>1 FLAT SHEET &rarr; 4 INNODB TABLES</span><b>OPEN SCHEMA LAB &nearr;</b></div></div>`;
    }

    card.innerHTML=`
      <div class="hmod-hd">
        <div class="hmod-id"><h3>${p.t}</h3><small>PROJECT ${num} // ${(p.tag||'MODULE').toUpperCase()}</small></div>
        <div class="hmod-ctrl">${ctrl}</div>
      </div>
      <div class="hmod-body">
        ${inner}
        <p class="hmod-desc">${p.d}</p>
      </div>
    `;

    if(art==='gradecli'){
      const term=$('[data-cli-out]',card),sw=$('[data-cli-sw]',card);
      const tHTML=`<div class="cli-cmd"><b>$</b> <span>python3 grade_manager.py --export data_mahasiswa.json</span></div><table class="cli-tbl"><thead><tr><th>Student</th><th>NIM</th><th>Tgs</th><th>UTS</th><th>UAS</th><th>Final</th><th>Grd</th><th>Status</th></tr></thead><tbody><tr><td>Maulvi Nashir Abbas</td><td>15250618</td><td>90</td><td>99</td><td>98</td><td><b>95.9</b></td><td>A</td><td class="cli-pass">LULUS</td></tr><tr><td>satriahayudhin</td><td>17250331</td><td>90</td><td>90</td><td>78</td><td><b>85.2</b></td><td>A</td><td class="cli-pass">LULUS</td></tr></tbody></table><div class="cli-meta">WEIGHTS: 30% TUGAS + 30% UTS + 40% UAS &middot; SAVED 2 RECORDS</div>`;
      const jHTML=`<div class="cli-cmd"><b>$</b> <span>cat data_mahasiswa.json</span></div><pre class="cli-json">[\n  {\n    <span class="jk">"Nama"</span>: <span class="js">"Maulvi Nashir Abbas"</span>, <span class="jk">"NIM"</span>: <span class="js">"15250618"</span>,\n    <span class="jk">"Tugas"</span>: <span class="jn">90.0</span>, <span class="jk">"UTS"</span>: <span class="jn">99.0</span>, <span class="jk">"UAS"</span>: <span class="jn">98.0</span>,\n    <span class="jk">"Akhir"</span>: <span class="jn">95.9</span>, <span class="jk">"Huruf"</span>: <span class="js">"A"</span>, <span class="jk">"Status"</span>: <span class="js">"Lulus"</span>\n  },\n  {\n    <span class="jk">"Nama"</span>: <span class="js">"satriahayudhin"</span>, <span class="jk">"NIM"</span>: <span class="js">"17250331"</span>,\n    <span class="jk">"Akhir"</span>: <span class="jn">85.2</span>, <span class="jk">"Huruf"</span>: <span class="js">"A"</span>, <span class="jk">"Status"</span>: <span class="js">"Lulus"</span>\n  }\n]</pre>`;
      term.innerHTML=tHTML;
      sw.onclick=e=>{
        const b=e.target.closest('button');if(!b)return;
        term.innerHTML=b.dataset.m==='json'?jHTML:tHTML;
        $$('button',sw).forEach(x=>x.setAttribute('aria-pressed',x===b));
      };
    }
    const bp=$('[data-bp-open]',card);
    if(bp)bp.onclick=()=>openSchema(i);
    card.append(makeFoot(p,i));
    return card;
  };

  /* Mount Projects into Row 1 (before existing Cassette bay) and Row 2 */
  const cassetteBay=$('.np-bay',deckRow);
  CFG.projects.forEach((p,i)=>{
    let card;
    if(p.artifact==='jomokcinema'){
      card=buildJomok(p,i);
      if(cassetteBay)deckRow.insertBefore(card,cassetteBay);else deckRow.append(card);
    }else if(p.artifact==='habit'){
      card=buildHabit(p,i);
      if(cassetteBay)deckRow.insertBefore(card,cassetteBay);else deckRow.append(card);
    }else{
      card=buildStdModule(p,i);
      modGrid.append(card);
    }
    mods.push(card);
  });

  /* =====================================================================
     3. TECHNOLOGY FILTER SWITCHES + STACK CROSS-HIGHLIGHT
     ===================================================================== */
  const chips=$('#chips'),pc=$('#pcount'),cnt={};
  mods.forEach(a=>a.dataset.tags.split('|').forEach(t=>cnt[t]=(cnt[t]||0)+1));
  ['All',...Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||a.localeCompare(b)).slice(0,7)].forEach(t=>{
    const b=mk('button','',t);b.type='button';b.dataset.t=t;b.append(mk('small','',`[${t==='All'?mods.length:cnt[t]}]`));chips.append(b);
  });
  function filt(t){
    let n=0;
    mods.forEach(a=>{const ok=t==='All'||a.dataset.tags.split('|').includes(t);a.classList.toggle('off',!ok);if(ok)n++});
    $$('button',chips).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
    if(pc)pc.textContent=`ACTIVE MODULES: ${String(n).padStart(2,'0')} / ${String(mods.length).padStart(2,'0')}`;
  }
  if(chips){chips.onclick=e=>{const b=e.target.closest('button');if(b)filt(b.dataset.t)};filt('All')}

  $$('.sl button').forEach(b=>{
    const s=b.dataset.skill,hit=on=>mods.forEach(a=>a.classList.toggle('hit',on&&a.dataset.tags.split('|').includes(s)));
    b.onpointerenter=b.onfocus=()=>hit(true);b.onpointerleave=b.onblur=()=>hit(false);
    b.onclick=()=>{hit(false);filt(cnt[s]?s:'All');$('#proyek').scrollIntoView({behavior:reduce?'auto':'smooth'})};
  });
})();
