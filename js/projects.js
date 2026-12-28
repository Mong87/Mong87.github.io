/* js/projects.js: Unboxed Flagship & Dual Editorial Work Spreads, Hairline Archive Index with Floating Spring Preview,
   Clean Project Inspector Modal, Pro-Tool Schema Lab (Chen ERD, Crow's Foot LRS, Data, Dictionary, SQL DDL),
   Experience Ledger, and Capabilities Filter */
const SP='cubic-bezier(.19,1,.22,1)';
(()=>{
  const spreadsHost=$('#work-spreads'),plist=$('#plist'),slabTabs=$('#slab-tabs'),slabHost=$('#slab-host');

  if($('#skills')){
    $('#skills').append(...Object.entries(CFG.skills).map(([g,a])=>{
      const col=mk('div');
      const u=mk('ul','sl');
      a.forEach(s=>{const li=mk('li'),b=mk('button','',s);b.type='button';b.dataset.skill=s;li.append(b);u.append(li)});
      col.append(mk('h3','',g),u);
      return col;
    }));
  }

  if($('#tl')){
    $('#tl').append(...CFG.cv.map(c=>mk('li','',`<time>${c.w}</time><div><h3>${c.t}</h3><p>${c.d}</p></div>`)));
  }

  /* =====================================================================
     SCHEMA PARSER & METADATA GENERATORS
     ===================================================================== */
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

  /* Text measurement & orthogonal path rounding */
  const cx=document.createElement('canvas').getContext('2d'),tw=(s,f)=>{cx.font=f;return cx.measureText(s).width};
  const F={en:'600 13px "Plus Jakarta Sans", sans-serif',at:'400 10px "JetBrains Mono", monospace',rel:'italic 500 11.5px "Plus Jakarta Sans", sans-serif',mono:'400 10.5px "JetBrains Mono", monospace',mtype:'400 9px "JetBrains Mono", monospace'};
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

  /* =====================================================================
     CHEN ERD & CROW'S FOOT LRS ENGINE
     ===================================================================== */
  const EH=42,OH=24,OG=8,AV=20,DH=44,HH=30,RH=24;

  function buildERDLayout(T,isNew){
    const{E,cols}=columns(T),gx=cols.length>1?200:0;
    T.forEach(t=>{
      const A=t.c.filter(c=>!c.r),k=Math.ceil(A.length/2);
      const row=a=>{const o=a.map(c=>({c,w:Math.max(50,tw(c.n,F.at)+22)}));return{o,w:o.reduce((s,q)=>s+q.w,0)+OG*Math.max(0,o.length-1)}};
      t.top=row(A.slice(0,k));t.bot=row(A.slice(k));t.ew=Math.max(122,tw(t.n,F.en)+46);
      t.bw=Math.max(t.ew,t.top.w,t.bot.w);t.ey=t.top.o.length?OH+AV:0;t.bh=t.ey+EH+(t.bot.o.length?AV+OH:0);
      t.exOff=(t.bw-t.ew)/2;t.isNew=isNew(t);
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

  function attachStage(a){
    const stage=$('.stage',a),tilt=$('.tilt',a),world=$('.world',a),zval=$('.zval',a),b3d=$('.b3d',a);
    const cam={x:0,y:0,z:1,is3d:false,dirty:false};
    a._cam=cam;

    /* Frame-rate independent damped spring physics for 3D tilt (zero CSS transition restarts, zero jitter!) */
    let rx=0,ry=0,sc=1,trx=0,try_=0,tsc=1,tiltRaf=0,lastT=0;
    const stepTilt=now=>{
      const dt=lastT?Math.min(.05,(now-lastT)/1000):.016;
      lastT=now;
      const k=1-Math.exp(-dt*12);
      rx+=(trx-rx)*k;
      ry+=(try_-ry)*k;
      sc+=(tsc-sc)*k;
      const done=Math.abs(trx-rx)<.03&&Math.abs(try_-ry)<.03&&Math.abs(tsc-sc)<.001;
      if(done){rx=trx;ry=try_;sc=tsc;tiltRaf=0;lastT=0}
      if(!cam.is3d&&done){
        tilt.style.transform='';
      }else{
        tilt.style.transform=`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      }
      if(!done)tiltRaf=requestAnimationFrame(stepTilt);
    };
    const wakeTilt=()=>{
      if(reduce){
        rx=trx;ry=try_;sc=tsc;
        tilt.style.transform=cam.is3d?`rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`:'';
        return;
      }
      if(!tiltRaf){lastT=0;tiltRaf=requestAnimationFrame(stepTilt)}
    };

    const applyCam=()=>{
      world.style.transform=`translate(${r1(cam.x)}px,${r1(cam.y)}px) scale(${cam.z.toFixed(3)})`;
      stage.style.setProperty('--px',r1(cam.x)+'px');
      stage.style.setProperty('--py',r1(cam.y)+'px');
      stage.style.setProperty('--gs',Math.max(14,r1(24*cam.z))+'px');
      if(zval)zval.textContent=Math.round(cam.z*100)+'%';
    };

    const fitCam=()=>{
      const L=a._L;if(!L)return;
      const sw=stage.clientWidth||960,sh=stage.clientHeight||520,pad=56;
      const z=clamp(Math.min((sw-pad*2)/Math.max(L.W,1),(sh-pad*2)/Math.max(L.H,1)),.44,1.08);
      cam.z=z;cam.x=L.W*z>sw-28?28:(sw-L.W*z)/2;cam.y=(sh-L.H*z)/2;applyCam();
    };
    a._fitCam=fitCam;

    const zoomBy=(factor,cx0,cy0)=>{
      const sw=stage.clientWidth,sh=stage.clientHeight,px=cx0??sw/2,py=cy0??sh/2;
      const nz=clamp(cam.z*factor,.42,2.1),k=nz/cam.z;
      cam.x=px-(px-cam.x)*k;cam.y=py-(py-cam.y)*k;cam.z=nz;applyCam();
    };

    stage.addEventListener('pointermove',e=>{
      if(!cam.is3d||reduce||mode||e.target.closest('.hud-br'))return;
      const r=stage.getBoundingClientRect();
      const nx=clamp((e.clientX-r.left)/Math.max(1,r.width),0,1);
      const ny=clamp((e.clientY-r.top)/Math.max(1,r.height),0,1);
      trx=15.5-(ny-.5)*7;
      try_=-5.5+(nx-.5)*9;
      wakeTilt();
    },{passive:true});
    stage.addEventListener('pointerleave',()=>{
      if(cam.is3d){trx=15.5;try_=-5.5;wakeTilt()}
    });

    let mode=null,sx=0,sy=0,ox=0,oy=0,dragNode=null,dragT=null,wireRaf=0,curHL=null;
    const flushWires=()=>{
      wireRaf=0;
      if(!a._L)return;
      const svg=$('svg.wires',a);
      svg.innerHTML=a._L.mode==='erd'?renderERDWires(a._L,true):renderLRSWires(a._L,true);
      if(curHL){
        $$('[data-a]',svg).forEach(l=>{if(l.dataset.a===curHL||l.dataset.b===curHL)l.classList.add('on')});
      }
    };

    stage.addEventListener('pointerdown',e=>{
      if(e.target.closest('.hud-br')||e.button!==0)return;
      const nd=e.target.closest('[data-n]');
      if(nd&&a._L){
        mode='node';dragNode=nd;dragT=a._L.T.find(t=>t.n===nd.dataset.n);
        sx=e.clientX;sy=e.clientY;ox=dragT.x;oy=dragT.y;
        nd.classList.add('drag');stage.classList.add('dragging');stage.setPointerCapture(e.pointerId);
      }else{
        mode='pan';sx=e.clientX;sy=e.clientY;ox=cam.x;oy=cam.y;
        stage.classList.add('panning');stage.setPointerCapture(e.pointerId);
      }
    });
    stage.addEventListener('pointermove',e=>{
      if(!mode)return;
      const yComp=cam.is3d?Math.max(.75,Math.cos(rx*Math.PI/180))*sc:1;
      const xComp=cam.is3d?Math.max(.75,Math.cos(ry*Math.PI/180))*sc:1;
      if(mode==='pan'){
        cam.x=ox+(e.clientX-sx)/xComp;
        cam.y=oy+(e.clientY-sy)/yComp;
        applyCam();
      }else if(mode==='node'&&dragT){
        dragT.x=ox+(e.clientX-sx)/(cam.z*xComp);
        dragT.y=oy+(e.clientY-sy)/(cam.z*yComp);
        dragNode.style.setProperty('--x',r1(dragT.x)+'px');
        dragNode.style.setProperty('--y',r1(dragT.y)+'px');
        cam.dirty=true;
        if(!wireRaf)wireRaf=requestAnimationFrame(flushWires);
      }
    });
    const endDrag=()=>{
      if(wireRaf){cancelAnimationFrame(wireRaf);flushWires()}
      if(dragNode)dragNode.classList.remove('drag');
      stage.classList.remove('panning','dragging');
      mode=null;dragNode=null;dragT=null;
    };
    stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);

    stage.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const r=stage.getBoundingClientRect();zoomBy(e.deltaY<0?1.12:.89,e.clientX-r.left,e.clientY-r.top)},{passive:false});
    stage.addEventListener('dblclick',e=>{if(e.target.closest('.hud-br')||e.target.closest('[data-n]'))return;const r=stage.getBoundingClientRect();zoomBy(1.22,e.clientX-r.left,e.clientY-r.top)});

    const setHL=n=>{
      if(n===curHL)return;
      curHL=n;
      $$('.on',stage).forEach(x=>x.classList.remove('on'));
      stage.classList.toggle('hl',!!n);
      if(!n)return;
      const nd=$(`[data-n="${n}"]`,stage);if(nd)nd.classList.add('on');
      $$('[data-a]',stage).forEach(l=>{if(l.dataset.a===n||l.dataset.b===n){l.classList.add('on');$$(`[data-n="${l.dataset.a}"],[data-n="${l.dataset.b}"]`,stage).forEach(x=>x.classList.add('on'))}});
    };
    a._clearHL=()=>setHL(null);
    stage.addEventListener('pointerover',e=>{
      if(mode||e.target.closest('.hud-br'))return;
      const nd=e.target.closest('[data-n]');
      setHL(nd?nd.dataset.n:null);
    });
    stage.addEventListener('pointerleave',()=>setHL(null));

    const sync3D=()=>{
      stage.classList.toggle('is3d',cam.is3d);
      if(b3d)b3d.setAttribute('aria-pressed',String(cam.is3d));
      if(cam.is3d){trx=15.5;try_=-5.5;tsc=.91}
      else{trx=0;try_=0;tsc=1}
      wakeTilt();
    };
    sync3D();
    $('.b3d',a).onclick=()=>{cam.is3d=!cam.is3d;sync3D()};
    $('.bzi',a).onclick=()=>zoomBy(1.18);$('.bzo',a).onclick=()=>zoomBy(.85);$('.bfit',a).onclick=fitCam;
    $('.brst',a).onclick=()=>{
      if(!a._L)return;
      a._L.T.forEach(t=>{t.x=t.ox;t.y=t.oy;const nd=$(`[data-n="${t.n}"]`,stage);if(nd){nd.style.setProperty('--x',r1(t.x)+'px');nd.style.setProperty('--y',r1(t.y)+'px')}});
      cam.dirty=false;$('svg.wires',a).innerHTML=a._L.mode==='erd'?renderERDWires(a._L,false):renderLRSWires(a._L,false);fitCam();
    };
  }

  const VN={erd:'ERD',lrs:'LRS',data:'Sample Data',kamus:'Data Dictionary',sql:'SQL DDL'};
  const LG={
    erd:'Chen notation: double rectangle = entity, oval = attribute (underlined = primary key), diamond = relationship. Hover or drag any node to trace paths.',
    lrs:'Relational tables with PK and FK connectors using crow\'s foot notation. Drag tables freely to rearrange.',
    data:'Sample rows illustrating repeating groups removed during normalization.',
    kamus:'Data dictionary listing column names, MySQL data types, sizes, keys, and descriptions.',
    sql:'Ready-to-run MySQL InnoDB DDL statements generated from the current stage.'};

  function paint(a,p,j){
    if(a._clearHL)a._clearHL();
    const v=a._v,stage=$('.stage',a),T=parse(p.s[j][1]),pv=j?parse(p.s[j-1][1]).map(key):null,g=v==='erd'||v==='lrs',LS=p.s.length-1,old=a._pv===v&&a._pos?a._pos:null;a._j=j;
    stage.hidden=!g;$('.dc',a).hidden=v!=='kamus';$('.ddl-wrap',a).hidden=v!=='sql';$('.sm',a).hidden=v!=='data';
    if(v==='kamus')$('.dc',a).innerHTML=dict(T);if(v==='sql')$('.ddl',a).innerHTML=ddl(T);if(v==='data')$('.sm',a).innerHTML=smp(T);
    $$('.vw button',a).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
    $$('.stg button',a).forEach((b,k)=>b.setAttribute('aria-pressed',k===j));
    const nx=$('.nx',a),nxc=$('.nx-cell',a);
    nxc.hidden=!LS;nx.textContent=j<LS?'Next: '+p.s[j+1][0]+' \u2192':'\u2190 Start over';
    const fk=T.reduce((n,t)=>n+t.c.filter(c=>c.r).length,0);
    $('.lab-nfo',a).innerHTML=`<b>${T.length}</b> ${T.length===1?'table':'tables'} &middot; <b>${fk}</b> ${fk===1?'relation':'relations'}${p.s[j][2]?' &mdash; '+p.s[j][2]:''}`;
    $('.lg',a).innerHTML=LG[v]+(g&&j?' Nodes tinted in <i>blue</i> are newly introduced or split at this stage.':'');
    const tbkL=$('.tbk-l',a);
    if(tbkL)tbkL.innerHTML=`<span><b>${p.t}</b></span><span>${VN[v]}</span><span>${p.s[j][0]}</span>`;
    if(!g){a._pv=v;return}

    const isNew=t=>!!pv&&!pv.includes(key(t));
    const L=v==='erd'?buildERDLayout(T,isNew):buildLRSLayout(T,isNew);
    a._L=L;a._cam.dirty=false;

    const floor=$('.floor',a),svg=$('svg.wires',a),nodes=$('.nodes',a);
    floor.style.width=(L.W+88)+'px';floor.style.height=(L.H+72)+'px';
    svg.setAttribute('width',L.W);svg.setAttribute('height',L.H);svg.setAttribute('viewBox',`0 0 ${L.W} ${L.H}`);
    svg.innerHTML=v==='erd'?renderERDWires(L,false):renderLRSWires(L,false);
    nodes.innerHTML=v==='erd'?renderERDNodes(L):renderLRSNodes(L);
    stage.setAttribute('role','region');stage.setAttribute('aria-label',(v==='erd'?'Interactive ERD canvas: ':'Interactive LRS canvas: ')+T.map(t=>t.n).join(', '));
    a._fitCam();

    const playEntrance=()=>{
      if(reduce)return;
      $$('[data-n]',nodes).forEach((el,k)=>{
        el.classList.remove('pop');
        void el.offsetWidth;
        el.style.setProperty('--nd',(k*.042).toFixed(2)+'s');
        el.classList.add('pop');
        el.addEventListener('animationend',()=>el.classList.remove('pop'),{once:true});
      });
      $$('.ln,.mk',svg).forEach((pEl,k)=>{
        try{
          const l=Math.ceil(pEl.getTotalLength());
          if(l>0){
            pEl.classList.remove('dr');
            void pEl.offsetWidth;
            pEl.style.setProperty('--len',l);
            pEl.style.setProperty('--d',(0.08+k*.026).toFixed(2)+'s');
            pEl.classList.add('dr');
          }
        }catch(e){}
      });
    };
    a._playEntrance=playEntrance;

    if(old&&!reduce){
      $$('[data-n]',nodes).forEach(el=>{
        const n=el.dataset.n,t=L.T.find(x=>x.n===n),c=el.dataset.cols.split(',');let o=old[n];
        if(!o){let m=0;for(const k in old){const q=old[k].c.filter(z=>c.includes(z)).length;if(q>m){m=q;o=old[k]}}}
        if(o){const z=a._cam.is3d?26:0;el.animate([{transform:`translate3d(${r1(o.x)}px,${r1(o.y)}px,${z}px) scale(.92)`,opacity:old[n]?1:.2},{transform:`translate3d(${r1(t.x)}px,${r1(t.y)}px,${z}px) scale(1)`,opacity:1}],{duration:540,easing:SP})}
      });
      $$('.ln,.mk',svg).forEach((pEl,k)=>{try{const l=Math.ceil(pEl.getTotalLength());if(l>0){pEl.style.setProperty('--len',l);pEl.style.setProperty('--d',(0.08+k*.024).toFixed(2)+'s');pEl.classList.add('dr')}}catch(e){}});
    }else if(!reduce){
      playEntrance();
    }
    a._pos={};L.T.forEach(t=>a._pos[t.n]={x:t.x,y:t.y,c:t.c.map(c=>c.n)});a._pv=v;
  }

  /* Mount Schema Lab Workbench */
  const schemaProjects=CFG.projects.map((p,idx)=>({p,idx})).filter(x=>x.p.s&&x.p.s.length);
  let slabEl=null;

  if(slabHost){
    let playedOnReveal=false;
    slabHost.addEventListener('reveal',()=>{
      if(playedOnReveal||!slabEl||!slabEl._playEntrance)return;
      playedOnReveal=true;
      slabEl._playEntrance();
    });
  }

  const openSchema=projIdx=>{
    const found=schemaProjects.findIndex(x=>x.idx===projIdx);
    if(found<0)return;
    selectSchema(found);
    $('#schema').scrollIntoView({behavior:reduce?'auto':'smooth'});
  };

  const shortStage=lbl=>{
    if(/UNF/i.test(lbl))return'UNF';
    if(/2NF/i.test(lbl))return'2NF';
    if(/3NF/i.test(lbl))return'3NF';
    return lbl;
  };

  function selectSchema(si){
    const {p,idx}=schemaProjects[si];
    $$('button',slabTabs).forEach((b,k)=>b.setAttribute('aria-pressed',k===si));
    if(!slabEl)return;
    slabEl._p=p;slabEl._i=idx;slabEl._pos=null;slabEl._pv=null;
    const tabs=$('.stg',slabEl),last=p.s.length-1;
    tabs.innerHTML='';
    p.s.forEach((s,j)=>{
      const b=mk('button','',shortStage(s[0]));
      b.type='button';b.title=s[0];b.onclick=()=>paint(slabEl,p,j);tabs.append(b);
    });
    $('.stgw',slabEl).hidden=!last;
    $('.nx',slabEl).onclick=()=>paint(slabEl,p,slabEl._j<last?slabEl._j+1:0);
    paint(slabEl,p,last);
  }

  if(slabTabs&&slabHost&&schemaProjects.length){
    schemaProjects.forEach(({p},si)=>{
      const tCnt=parse(p.s[p.s.length-1][1]).length;
      const b=mk('button','',`${p.t}<small>${tCnt}</small>`);
      b.type='button';b.onclick=()=>selectSchema(si);slabTabs.append(b);
    });
    slabEl=mk('div','pj',`
      <div class="canvas-lab">
        <div class="lab-top">
          <div class="stgw"><div class="stg" role="group" aria-label="Normalization stage"></div></div>
          <div class="vw" role="group" aria-label="Diagram view"><button type="button" data-v="erd" aria-pressed="true">ERD</button><button type="button" data-v="lrs" aria-pressed="false">LRS</button><button type="button" data-v="data" aria-pressed="false">Sample Data</button><button type="button" data-v="kamus" aria-pressed="false">Data Dictionary</button><button type="button" data-v="sql" aria-pressed="false">SQL DDL</button></div>
        </div>
        <p class="lab-nfo"></p>
        <div class="stage">
          <div class="scene3d"><div class="tilt"><div class="world"><div class="floor"></div><svg class="wires" aria-hidden="true"></svg><div class="nodes"></div></div></div></div>
          <div class="hud-bl">Drag canvas &middot; Drag tables &middot; Ctrl+Scroll to zoom</div>
          <div class="hud-br" role="toolbar" aria-label="Canvas controls">
            <button class="b3d" type="button" aria-pressed="false" title="Toggle 3D tilt">3D</button><i></i>
            <button class="bzo" type="button" aria-label="Zoom out">&minus;</button><span class="zval">100%</span><button class="bzi" type="button" aria-label="Zoom in">+</button><i></i>
            <button class="bfit" type="button" title="Fit diagram">Fit</button>
            <button class="brst" type="button" title="Reset layout">Reset</button>
          </div>
        </div>
        <div class="dc" hidden></div><div class="sm" hidden></div><div class="ddl-wrap" hidden><button class="ddl-copy" type="button">Copy SQL</button><pre class="ddl"></pre></div>
        <div class="tbk"><div class="tbk-l"></div><div class="nx-cell"><button class="nx" type="button"></button></div></div>
      </div>
      <div class="lab-meta"><p class="lg"></p></div>
    `);
    slabHost.append(slabEl);slabEl._v='erd';attachStage(slabEl);
    $('.vw',slabEl).onclick=e=>{const b=e.target.closest('button');if(!b)return;slabEl._v=b.dataset.v;paint(slabEl,slabEl._p,slabEl._j)};
    const cpSql=$('.ddl-copy',slabEl);
    if(cpSql)cpSql.onclick=()=>{
      const txt=$('.ddl',slabEl).textContent||'';
      const done=()=>{cpSql.textContent='Copied \u2713';cpSql.classList.add('ok');setTimeout(()=>{cpSql.textContent='Copy SQL';cpSql.classList.remove('ok')},1600)};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done).catch(done);
      else done();
    };
    selectSchema(0);
  }

  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(slabEl&&slabEl._fitCam)slabEl._fitCam()},160)});
  if(document.fonts)document.fonts.ready.then(()=>{if(slabEl&&slabEl._p){slabEl._pv=null;paint(slabEl,slabEl._p,slabEl._j)}});

  /* =====================================================================
     CLEAN THEME-ADAPTIVE DIAGRAM SVGS (FOR FLOATING PREVIEW & INSPECTOR)
     ===================================================================== */
  const invSvg=`<svg viewBox="0 0 540 215" role="img" aria-label="Pharmaceutical Inventory 3NF relational flow">
    <defs><marker id="inv-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L7 4 L0 7" fill="none" stroke="var(--draft-mk)" stroke-width="1.3"/></marker></defs>
    <g fill="none" stroke="var(--draft-wire)" stroke-width="1.25">
      <path d="M148 52 H198" marker-end="url(#inv-arr)"/><path d="M342 52 H392" marker-end="url(#inv-arr)"/>
      <path d="M148 160 H198" marker-end="url(#inv-arr)"/><path d="M342 160 H392" marker-end="url(#inv-arr)"/>
      <path d="M80 128 V106 H460 V90" stroke="var(--accent)" stroke-dasharray="3.5 3" marker-end="url(#inv-arr)"/>
    </g>
    <g font-family="JetBrains Mono, monospace">
      <g transform="translate(12,20)"><rect width="136" height="64" rx="6" fill="var(--draft-node)" stroke="var(--line-2)"/><rect width="136" height="22" rx="6" fill="var(--draft-head)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">supplier</text><text x="10" y="38" fill="var(--pk)" font-size="8" font-weight="600">PK id_supplier</text><text x="10" y="52" fill="var(--ink-2)" font-size="8">name · contact</text></g>
      <g transform="translate(202,20)"><rect width="140" height="64" rx="6" fill="var(--draft-node)" stroke="var(--line-2)"/><rect width="140" height="22" rx="6" fill="var(--draft-head)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">purchase_order</text><text x="10" y="38" fill="var(--pk)" font-size="8" font-weight="600">PK id_order</text><text x="10" y="52" fill="var(--accent)" font-size="8">FK id_supplier</text></g>
      <g transform="translate(394,20)"><rect width="134" height="68" rx="6" fill="var(--accent-soft)" stroke="var(--accent)"/><rect width="134" height="22" rx="6" fill="var(--accent)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">goods_receipt</text><text x="10" y="38" fill="var(--pk)" font-size="8" font-weight="600">PK id_receipt</text><text x="10" y="50" fill="var(--accent)" font-size="8">FK id_order · id_mat</text><text x="10" y="62" fill="var(--ink-2)" font-size="7.6">qty · receipt_date</text></g>
      <g transform="translate(12,128)"><rect width="136" height="64" rx="6" fill="var(--draft-node)" stroke="var(--line-2)"/><rect width="136" height="22" rx="6" fill="var(--draft-head)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">material</text><text x="10" y="38" fill="var(--pk)" font-size="8" font-weight="600">PK id_material</text><text x="10" y="52" fill="var(--ink-2)" font-size="8">name · unit · stock</text></g>
      <g transform="translate(202,128)"><rect width="140" height="64" rx="6" fill="var(--draft-node)" stroke="var(--line-2)"/><rect width="140" height="22" rx="6" fill="var(--draft-head)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">requisition</text><text x="10" y="38" fill="var(--pk)" font-size="8" font-weight="600">PK id_req</text><text x="10" y="52" fill="var(--accent)" font-size="8">FK id_material · qty</text></g>
      <g transform="translate(394,128)"><rect width="134" height="64" rx="6" fill="var(--draft-node)" stroke="var(--line-2)"/><rect width="134" height="22" rx="6" fill="var(--draft-head)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">stock_issue</text><text x="10" y="38" fill="var(--pk)" font-size="8" font-weight="600">PK id_issue</text><text x="10" y="52" fill="var(--accent)" font-size="8">FK id_req · date</text></g>
    </g>
  </svg>`;

  const paySvg=`<svg viewBox="0 0 540 215" role="img" aria-label="Payroll Slip UNF to 3NF normalization">
    <defs><marker id="pay-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L7 4 L0 7" fill="none" stroke="var(--accent)" stroke-width="1.3"/></marker></defs>
    <g font-family="JetBrains Mono, monospace">
      <g transform="translate(12,30)"><rect width="166" height="154" rx="6" fill="var(--warn-bg)" stroke="var(--warn-bd)"/><rect width="166" height="23" rx="6" fill="var(--warn)"/><text x="10" y="15" fill="var(--draft-head-ink)" font-size="9" font-weight="600">UNF · payroll_raw</text><text x="10" y="42" fill="var(--pk)" font-size="8" font-weight="600">PK id_slip</text><text x="10" y="58" fill="var(--warn)" font-size="8">× employee_name (dup)</text><text x="10" y="74" fill="var(--warn)" font-size="8">× job_title (dup)</text><text x="10" y="90" fill="var(--warn)" font-size="8">× base_salary (dup)</text><text x="10" y="108" fill="var(--ink-2)" font-size="8">period · component</text><text x="10" y="124" fill="var(--ink-2)" font-size="8">amount</text></g>
      <g fill="none" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="4 3"><path d="M180 107 H222" marker-end="url(#pay-arr)"/></g>
      <text x="187" y="97" fill="var(--accent)" font-size="8.5" font-weight="700">3NF</text>
      <g transform="translate(230,20)"><rect width="142" height="78" rx="6" fill="var(--draft-node)" stroke="var(--line-2)"/><rect width="142" height="22" rx="6" fill="var(--draft-head)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">position</text><text x="10" y="39" fill="var(--pk)" font-size="8" font-weight="600">PK id_position</text><text x="10" y="54" fill="var(--ink-2)" font-size="8">title · base_salary</text></g>
      <g transform="translate(386,20)"><rect width="142" height="78" rx="6" fill="var(--draft-node)" stroke="var(--line-2)"/><rect width="142" height="22" rx="6" fill="var(--draft-head)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">employee</text><text x="10" y="39" fill="var(--pk)" font-size="8" font-weight="600">PK id_employee</text><text x="10" y="54" fill="var(--accent)" font-size="8">FK id_position</text></g>
      <g transform="translate(230,116)"><rect width="142" height="78" rx="6" fill="var(--draft-node)" stroke="var(--line-2)"/><rect width="142" height="22" rx="6" fill="var(--draft-head)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">payslip</text><text x="10" y="39" fill="var(--pk)" font-size="8" font-weight="600">PK id_slip</text><text x="10" y="54" fill="var(--accent)" font-size="8">FK id_employee</text></g>
      <g transform="translate(386,116)"><rect width="142" height="78" rx="6" fill="var(--accent-soft)" stroke="var(--accent)"/><rect width="142" height="22" rx="6" fill="var(--accent)"/><text x="10" y="14.5" fill="var(--draft-head-ink)" font-size="9" font-weight="600">payslip_item</text><text x="10" y="39" fill="var(--pk)" font-size="8" font-weight="600">PK id_item</text><text x="10" y="54" fill="var(--accent)" font-size="8">FK id_slip · amount</text></g>
    </g>
  </svg>`;

  const cliPreviewHtml=`
    <div class="pvis-cli">
      <div class="pvis-cli-cmd"><span><b>$</b> python3 grade_manager.py</span><span>Pandas &middot; JSON</span></div>
      <table class="pvis-cli-tbl">
        <thead><tr><th>Student</th><th>NIM</th><th>Final</th><th>Grade</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Maulvi N. Abbas</td><td>15250618</td><td><b>95.9</b></td><td>A</td><td class="pass">Lulus</td></tr>
          <tr><td>satriahayudhin</td><td>17250331</td><td><b>85.2</b></td><td>A</td><td class="pass">Lulus</td></tr>
        </tbody>
      </table>
    </div>`;

  /* =====================================================================
     PROJECT INSPECTOR MODAL (<dialog id="pmodal">)
     ===================================================================== */
  const pm=$('#pmodal');
  const openModal=(idx,initialMode)=>{
    if(!pm)return;
    const p=CFG.projects[idx];if(!p)return;
    $('#pm-title').textContent=p.t;
    $('#pm-sub').textContent=`${p.tag||''} \u00B7 ${p.year||'2026'}`;
    $('#pm-desc').textContent=p.d;
    $('#pm-stack').textContent=p.stack.join(' · ');
    const pl=$('#pm-links');
    pl.innerHTML=(p.links||[]).map(l=>`<a href="${l[1]}" target="_blank" rel="noopener">${l[0]} &nearr;</a>`).join('')+(p.s?`<button type="button" id="pm-erd">Open in Schema Lab &rarr;</button>`:'');
    const eb=$('#pm-erd',pl);if(eb)eb.onclick=()=>{pm.close();openSchema(idx)};

    const st=$('#pm-stage');st.innerHTML='';
    const art=p.artifact||'';

    if(art==='jomokcinema'){
      const tabs=mk('div','pm-tabs',`
        <button type="button" data-m="home" aria-pressed="true">Homepage</button>
        <button type="button" data-m="seats" aria-pressed="false">Seat Picker</button>
        <button type="button" data-m="live" aria-pressed="false">Interactive Seat Demo</button>
      `);
      const body=mk('div');
      const renderMode=m=>{
        $$('button',tabs).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));
        body.innerHTML='';
        if(m==='home'){
          const im=mk('img','pm-img');im.src=p.imgHome;im.alt='JOMOKCINEMA homepage screenshot';body.append(im);
        }else if(m==='seats'){
          const im=mk('img','pm-img');im.src=p.imgSeats;im.alt='JOMOKCINEMA studio seat picker modal screenshot';body.append(im);
        }else{
          const shows=[
            {title:'Avengers: Doomsday',time:'12:30',studio:'Studio 1',price:40000,taken:['A2','A3','B5','C1']},
            {title:'Dune: Part Three',time:'20:15',studio:'Studio 2',price:45000,taken:['A4','B1','B2','C4','C5']},
            {title:'3726 MDPL',time:'16:30',studio:'Premiere',price:55000,taken:['A1','A6','B6','C2']}
          ];
          const app=mk('div','jm-app',`
            <div class="jm-top"><div class="jm-shows"></div><span style="font:400 .74rem var(--mono);color:var(--mute)" data-br></span></div>
            <div class="jm-screen">CINEMA SCREEN &mdash; CLICK SEATS TO RESERVE</div>
            <div class="jm-seats"></div>
            <div class="jm-foot"><span>Selected: <b data-sel></b></span><span>Total: <span class="jm-price" data-tot></span></span></div>
          `);
          let cur=1;const picked=new Set(['B3','B4']);
          const showsEl=$('.jm-shows',app),seatsEl=$('.jm-seats',app),selEl=$('[data-sel]',app),totEl=$('[data-tot]',app),brEl=$('[data-br]',app);
          const sync=()=>{const l=[...picked].sort();selEl.textContent=l.length?l.join(', '):'None';totEl.textContent='Rp '+(l.length*shows[cur].price).toLocaleString('id-ID')};
          const draw=()=>{
            const s=shows[cur];brEl.textContent='Thamrin Jakarta \u00B7 '+s.studio;seatsEl.innerHTML='';
            ['A','B','C'].forEach(row=>{
              seatsEl.append(mk('span','jm-rowlbl',row));
              for(let c=1;c<=6;c++){
                const id=row+c,tk=s.taken.includes(id),b=mk('button','jm-seat'+(picked.has(id)&&!tk?' sel':''),id);
                b.type='button';if(tk)b.disabled=true;else b.onclick=()=>{if(picked.has(id))picked.delete(id);else picked.add(id);b.classList.toggle('sel',picked.has(id));sync()};
                seatsEl.append(b);
              }
            });sync();
          };
          shows.forEach((s,k)=>{
            const b=mk('button','',`${s.title} \u00B7 ${s.time}`);b.type='button';b.setAttribute('aria-pressed',k===cur);
            b.onclick=()=>{cur=k;picked.clear();['B3','B4'].forEach(x=>{if(!s.taken.includes(x))picked.add(x)});$$('button',showsEl).forEach((x,j)=>x.setAttribute('aria-pressed',j===cur));draw()};
            showsEl.append(b);
          });
          draw();body.append(app);
        }
      };
      tabs.onclick=e=>{const b=e.target.closest('button');if(b)renderMode(b.dataset.m)};
      renderMode(initialMode||'home');
      st.append(tabs,body);
    }else if(art==='habit'){
      const im=mk('img','pm-img');im.src=p.img;im.alt='Habit Tracker live screenshot';st.append(im);
    }else if(art==='telemetry'){
      const isDark=root.dataset.theme==='dark';
      const tabs=mk('div','pm-tabs',`<button type="button" data-m="light" aria-pressed="${!isDark}">Light SVG</button><button type="button" data-m="dark" aria-pressed="${isDark}">Dark SVG</button>`);
      const im=mk('img','pm-svg'+(isDark?' dark':''));im.src=isDark?p.imgDark:p.imgLight;im.alt='Mong87 Profile Telemetry SVG';
      tabs.onclick=e=>{
        const b=e.target.closest('button');if(!b)return;
        const dark=b.dataset.m==='dark';
        $$('button',tabs).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
        im.src=dark?p.imgDark:p.imgLight;
        im.classList.toggle('dark',dark);
      };
      st.append(tabs,im);
    }else if(art==='gradecli'){
      const hd=mk('div','cli-hd',`<span style="font:400 .78rem var(--mono);color:var(--ink-2)"><b style="color:var(--ok)">$</b> python3 grade_manager.py</span><div class="cli-sw"><button type="button" data-m="tbl" aria-pressed="true">Table</button><button type="button" data-m="json" aria-pressed="false">JSON</button></div>`);
      const out=mk('div');
      const tH=`<table class="cli-tbl"><thead><tr><th>Student</th><th>NIM</th><th>Tgs</th><th>UTS</th><th>UAS</th><th>Final</th><th>Grade</th><th>Status</th></tr></thead><tbody><tr><td>Maulvi Nashir Abbas</td><td>15250618</td><td>90</td><td>99</td><td>98</td><td><b>95.9</b></td><td>A</td><td class="cli-pass">Lulus</td></tr><tr><td>satriahayudhin</td><td>17250331</td><td>90</td><td>90</td><td>78</td><td><b>85.2</b></td><td>A</td><td class="cli-pass">Lulus</td></tr></tbody></table>`;
      const jH=`<pre class="cli-json">[\n  {\n    <span class="jk">"Nama"</span>: <span class="js">"Maulvi Nashir Abbas"</span>, <span class="jk">"NIM"</span>: <span class="js">"15250618"</span>,\n    <span class="jk">"Tugas"</span>: <span class="jn">90.0</span>, <span class="jk">"UTS"</span>: <span class="jn">99.0</span>, <span class="jk">"UAS"</span>: <span class="jn">98.0</span>,\n    <span class="jk">"Akhir"</span>: <span class="jn">95.9</span>, <span class="jk">"Huruf"</span>: <span class="js">"A"</span>, <span class="jk">"Status"</span>: <span class="js">"Lulus"</span>\n  },\n  {\n    <span class="jk">"Nama"</span>: <span class="js">"satriahayudhin"</span>, <span class="jk">"NIM"</span>: <span class="js">"17250331"</span>,\n    <span class="jk">"Akhir"</span>: <span class="jn">85.2</span>, <span class="jk">"Huruf"</span>: <span class="js">"A"</span>, <span class="jk">"Status"</span>: <span class="js">"Lulus"</span>\n  }\n]</pre>`;
      out.innerHTML=tH;
      $('.cli-sw',hd).onclick=e=>{const b=e.target.closest('button');if(!b)return;out.innerHTML=b.dataset.m==='json'?jH:tH;$$('button',$('.cli-sw',hd)).forEach(x=>x.setAttribute('aria-pressed',x===b))};
      st.append(hd,out);
    }else if(art==='inventory'){
      const box=mk('div','pm-svg');box.innerHTML=invSvg;st.append(box);
    }else{
      const box=mk('div','pm-svg');box.innerHTML=paySvg;st.append(box);
    }
    if(!pm.open)pm.showModal();
  };
  window.openProjectModal=openModal;
  if(pm){
    $('#pm-x').onclick=()=>pm.close();
    pm.onclick=e=>{if(e.target===pm)pm.close()};
  }

  /* =====================================================================
     EDITORIAL WORK SPREADS (01 JOMOKCINEMA + 02 HABIT TRACKER + 03 TELEMETRY)
     ===================================================================== */
  const isDarkInit=root.dataset.theme==='dark';
  if(spreadsHost&&CFG.projects.length>=3){
    const jm=CFG.projects[0],hb=CFG.projects[1],tl=CFG.projects[2];
    spreadsHost.innerHTML=`
      <article class="flagship rv">
        <div class="flag-stage" data-scroll-scale data-inspect="0" data-cur="Inspect">
          <div class="flag-composition">
            <div class="flag-shot primary" data-par="-16"><img src="${jm.imgHome}" alt="JOMOKCINEMA homepage with movie listings"></div>
            <div class="flag-shot secondary" data-par="20"><img src="${jm.imgSeats}" alt="JOMOKCINEMA studio seat selection modal"></div>
          </div>
        </div>
        <div class="spread-info">
          <div class="spread-title">
            <h3>${jm.t}</h3>
            <span class="spread-meta">${jm.stack.slice(0,4).join(' · ')} &mdash; ${jm.year}</span>
          </div>
          <div class="spread-desc">
            <p>${jm.d}</p>
            <div class="spread-links">
              <a href="${jm.links[0][1]}" target="_blank" rel="noopener">Live Demo &nearr;</a>
              <a href="${jm.links[1][1]}" target="_blank" rel="noopener">GitHub &nearr;</a>
              <button type="button" data-open-schema="0">3NF Schema &rarr;</button>
              <button type="button" data-seat-demo="0">Seat Demo</button>
            </div>
          </div>
        </div>
      </article>

      <div class="duo-spread rv">
        <article class="duo-item">
          <div class="duo-frame is-ivory" data-inspect="1" data-cur="Inspect">
            <img src="${hb.img}" alt="Habit Tracker live web application" loading="lazy">
          </div>
          <div class="duo-txt">
            <h3>${hb.t}</h3>
            <span class="spread-meta">${hb.stack.join(' · ')} &mdash; ${hb.year}</span>
            <p>${hb.d}</p>
            <div class="spread-links">
              <a href="${hb.links[0][1]}" target="_blank" rel="noopener">Live Demo &nearr;</a>
              <a href="${hb.links[1][1]}" target="_blank" rel="noopener">GitHub &nearr;</a>
            </div>
          </div>
        </article>

        <article class="duo-item">
          <div class="duo-frame is-svg is-obsidian" data-inspect="2" data-cur="Inspect">
            <img id="proj-tel-img" src="${isDarkInit?tl.imgDark:tl.imgLight}" alt="Mong87 automated GitHub and WakaTime telemetry SVG" loading="lazy">
          </div>
          <div class="duo-txt">
            <h3>${tl.t}</h3>
            <span class="spread-meta">${tl.stack.join(' · ')} &mdash; ${tl.year}</span>
            <p>${tl.d}</p>
            <div class="spread-links">
              <a href="${tl.links[0][1]}" target="_blank" rel="noopener">Profile &nearr;</a>
              <a href="${tl.links[1][1]}" target="_blank" rel="noopener">GitHub &nearr;</a>
            </div>
          </div>
        </article>
      </div>
    `;
    $$('[data-inspect]',spreadsHost).forEach(el=>el.addEventListener('click',()=>openModal(+el.dataset.inspect)));
    $$('[data-open-schema]',spreadsHost).forEach(el=>el.addEventListener('click',()=>openSchema(+el.dataset.openSchema)));
    $$('[data-seat-demo]',spreadsHost).forEach(el=>el.addEventListener('click',()=>openModal(+el.dataset.seatDemo,'live')));
  }

  /* =====================================================================
     HAIRLINE ARCHIVE INDEX + FLOATING SPRING PREVIEW CARD
     ===================================================================== */
  const hf=$('#hover-float');
  let hfx=-400,hfy=-400,htx=-400,hty=-400,hfRaf=0;
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const stepHf=()=>{
    hfx+=(htx-hfx)*.16;hfy+=(hty-hfy)*.16;
    if(hf)hf.style.transform=`translate3d(${hfx.toFixed(1)}px,${hfy.toFixed(1)}px,0)`;
    if(Math.abs(htx-hfx)>.4||Math.abs(hty-hfy)>.4)hfRaf=requestAnimationFrame(stepHf);
    else hfRaf=0;
  };
  const showFloat=(p,e)=>{
    if(!hf||!fine||reduce)return;
    hf.classList.toggle('is-svg',p.artifact==='telemetry');
    if(p.artifact==='jomokcinema')hf.innerHTML=`<img src="${p.imgHome}" alt="">`;
    else if(p.artifact==='habit')hf.innerHTML=`<img src="${p.img}" alt="">`;
    else if(p.artifact==='telemetry')hf.innerHTML=`<img src="${root.dataset.theme==='dark'?p.imgDark:p.imgLight}" alt="">`;
    else if(p.artifact==='gradecli')hf.innerHTML=cliPreviewHtml;
    else if(p.artifact==='inventory')hf.innerHTML=`<div class="hf-pad">${invSvg}</div>`;
    else hf.innerHTML=`<div class="hf-pad">${paySvg}</div>`;
    const minX=Math.min(innerWidth*.36,innerWidth-410);
    htx=clamp(e.clientX+60,minX,innerWidth-404);
    hty=clamp(e.clientY-110,80,innerHeight-260);
    if(!hf.classList.contains('on')){hfx=htx;hfy=hty;hf.style.transform=`translate3d(${hfx}px,${hfy}px,0)`}
    hf.classList.add('on');
    if(!hfRaf)hfRaf=requestAnimationFrame(stepHf);
  };
  const hideFloat=()=>{if(hf)hf.classList.remove('on')};

  const rows=[];
  CFG.projects.forEach((p,i)=>{
    const idx=String(i+1).padStart(2,'0');
    const row=mk('button','prow',`
      <span class="prow-num">${idx}</span>
      <span class="prow-title">${p.t}</span>
      <span class="prow-stack">${p.stack.slice(0,4).join(' · ')}</span>
      <span class="prow-go"><span>${p.tag||''}</span><em>&rarr;</em></span>
    `);
    row.type='button';
    row.dataset.tags=p.stack.join('|');
    row.dataset.cur=p.s?'Inspect / 3NF':'Inspect';
    row.addEventListener('pointerenter',e=>showFloat(p,e));
    row.addEventListener('pointermove',e=>{
      if(!hf||!hf.classList.contains('on'))return;
      const minX=Math.min(innerWidth*.36,innerWidth-410);
      htx=clamp(e.clientX+60,minX,innerWidth-404);
      hty=clamp(e.clientY-110,80,innerHeight-260);
      if(!hfRaf)hfRaf=requestAnimationFrame(stepHf);
    });
    row.addEventListener('pointerleave',hideFloat);
    row.addEventListener('click',()=>{hideFloat();openModal(i)});
    if(plist)plist.append(row);
    rows.push(row);
  });

  /* Meaningful Minimal Text Filter Bar & About Capabilities Cross-Filter */
  const chips=$('#chips'),cnt={};
  rows.forEach(r=>r.dataset.tags.split('|').forEach(t=>cnt[t]=(cnt[t]||0)+1));
  if(chips){
    const preferred=['MySQL','JavaScript','Python','PHP','Normalization'];
    ['All',...preferred.filter(t=>cnt[t])].forEach(t=>{
      const b=mk('button','',t);b.type='button';b.dataset.t=t;
      b.append(mk('small','',String(t==='All'?rows.length:cnt[t])));
      chips.append(b);
    });
  }
  function filt(t){
    rows.forEach(r=>{const ok=t==='All'||r.dataset.tags.split('|').includes(t);r.classList.toggle('off',!ok)});
    if(chips)$$('button',chips).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===t)));
  }
  if(chips){
    chips.onclick=e=>{const b=e.target.closest('button');if(b)filt(b.dataset.t)};
    filt('All');
  }

  $$('.sl button').forEach(b=>{
    const s=b.dataset.skill,hit=on=>rows.forEach(r=>r.classList.toggle('hit',on&&r.dataset.tags.split('|').includes(s)));
    b.onpointerenter=b.onfocus=()=>hit(true);
    b.onpointerleave=b.onblur=()=>hit(false);
    b.onclick=()=>{
      hit(false);
      const hasChip=chips&&!!$(`button[data-t="${s}"]`,chips);
      if(hasChip)filt(s);
      else{
        rows.forEach(r=>r.classList.toggle('off',!r.dataset.tags.split('|').includes(s)));
        if(chips)$$('button',chips).forEach(x=>x.setAttribute('aria-pressed','false'));
      }
      $('#plist').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
    };
  });
})();
