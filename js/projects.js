/* js/projects.js: indeks proyek editorial + kanvas spasial 3D interaktif untuk ERD & LRS
   Mendukung pan tak terbatas, zoom, mode perspektif 3D interaktif, tarik-lepas tiap entitas/tabel
   dengan pembaruan kabel relasi & sinyal pulsa secara real-time, serta animasi FLIP antar tahap normalisasi. */
const SP='cubic-bezier(.22,1,.36,1)';
(()=>{
  const list=$('#plist');
  $('#skills').append(...Object.entries(CFG.skills).flatMap(([g,a])=>{
    const u=mk('ul','sl');
    a.forEach(s=>{const li=mk('li'),b=mk('button','',s);b.type='button';b.dataset.skill=s;li.append(b);u.append(li)});
    return[mk('h3','',g),u];
  }));
  $('#tl').append(...CFG.cv.map(c=>mk('li','',`<time>${c.w}</time><div><h3>${c.t}</h3>${c.todo?`<p class="todo">${c.todo}</p>`:`<p>${c.d}</p>`}</div>`)));

  /* ---------- spesifikasi teks -> struktur tabel ---------- */
  const TY=[
    [/^id(_|$)/,'INT UNSIGNED'],
    [/tanggal_pesan|tanggal_bayar/,'DATETIME'],
    [/tanggal|tgl|periode/,'DATE'],
    [/jam/,'TIME'],
    [/harga|total|gaji|tunjangan|potongan|nominal|jumlah/,'DECIMAL(12,2)'],
    [/durasi|kapasitas|stok|nomor/,'SMALLINT'],
    [/email/,'VARCHAR(120)'],
    [/no_hp/,'VARCHAR(20)'],
    [/rating_usia/,'VARCHAR(5)'],
    [/kode_|status|metode|jenis|satuan|tipe|genre|kota/,'VARCHAR(30)'],
    [/kursi/,'VARCHAR(8)'],
    [/poster|kontak/,'VARCHAR(150)']
  ];
  const typ=n=>(TY.find(x=>x[0].test(n))||[0,'VARCHAR(100)'])[1];
  const hum=n=>{const s=n.replace(/^id_/,'').replace(/_/g,' ');return s[0].toUpperCase()+s.slice(1)};
  const parse=s=>s.split(';').map(t=>{
    const m=t.trim().match(/^(\w+)\((.*)\)$/);
    return{n:m[1],c:m[2].split(',').map(c=>{c=c.trim();const pk=c.includes('*'),[x,r]=c.replace('*','').split('>'),[rt,v]=(r||'').split(':');return{n:x,r:rt||'',v:v||'memiliki',pk,t:typ(x)}})};
  });
  const key=t=>t.n+':'+t.c.map(c=>c.n+(c.r||'')).join();
  const ddl=T=>T.map(t=>{
    const L=t.c.map(c=>`  <b>${c.n}</b> <u>${c.t}</u>${c.pk?' <i>NOT NULL AUTO_INCREMENT</i>':c.r?' <i>NOT NULL</i>':''}`),pk=t.c.filter(c=>c.pk);
    if(pk.length)L.push(`  <i>PRIMARY KEY</i> (${pk.map(c=>c.n).join(', ')})`);
    t.c.filter(c=>c.r).forEach(c=>{const g=T.find(x=>x.n===c.r),k=g&&g.c.find(x=>x.pk);L.push(`  <i>FOREIGN KEY</i> (${c.n}) <i>REFERENCES</i> ${c.r}(${k?k.n:'id'}) <i>ON DELETE RESTRICT</i>`)});
    return`<i>CREATE TABLE</i> <b>${t.n}</b> (\n${L.join(',\n')}\n) <i>ENGINE</i>=InnoDB;`;
  }).join('\n\n');
  const dict=T=>T.map(t=>`<h4>${t.n}</h4><table><tr><th>No</th><th>Nama field</th><th>Tipe data</th><th>Ukuran</th><th>Key</th><th>Keterangan</th></tr>${t.c.map((c,i)=>{const m=c.t.match(/^([A-Z ]+?)(?:\((.+)\))?$/);return`<tr><td>${i+1}</td><td>${c.n}</td><td>${m[1]}</td><td>${m[2]||'-'}</td><td>${c.pk?'PK':c.r?'FK':'-'}</td><td>${c.pk?'Kunci utama':c.r?'Mereferensi '+c.r:hum(c.n)}</td></tr>`}).join('')}</table>`).join('');
  const smp=T=>{
    const one=T.length===1,sv=(c,i)=>{if(c.pk||c.r)return i;const k=one?[1,1,2][i-1]:i;return c.t==='DATE'?`2026-02-0${k}`:c.t==='TIME'?['13:00','16:30','19:00'][k-1]:/DECIMAL/.test(c.t)?45000+5000*(k-1):c.t==='SMALLINT'?[90,105,120][k-1]:`${hum(c.n)} ${k}`};
    return T.map(t=>`<h4>${t.n}</h4><table><tr>${t.c.map(c=>`<th>${c.pk?`<u>${c.n}</u>`:c.n}</th>`).join('')}</tr>${[1,2,3].map(i=>`<tr>${t.c.map(c=>`<td${one&&!c.pk&&i===2?' class="rp"':''}>${sv(c,i)}</td>`).join('')}</tr>`).join('')}</table>`).join('');
  };

  /* ---------- pengukur teks & pembuat path ---------- */
  const cx=document.createElement('canvas').getContext('2d'),tw=(s,f)=>{cx.font=f;return cx.measureText(s).width};
  const F={en:'500 14px "Fraunces", Georgia, serif',at:'400 10.2px "Archivo", sans-serif',rel:'italic 400 11.5px "Fraunces", Georgia, serif',mono:'400 10.6px "Space Mono", monospace',mtype:'400 9px "Space Mono", monospace'};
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

  /* kolom berlapis: induk di kiri, anak (pemegang FK) di kanan */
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

  /* ---------- tata letak & generator ERD (Chen berbingkai ganda sebagai node melayang) ---------- */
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
    const W=Math.ceil(P.W),H=Math.ceil(oy+P.mx+8);
    return{mode:'erd',T,E,cols,P,gx,oy,lg,W,H};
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

  function renderERDWires(L,dirty,animate){
    const{T,E,cols,P,gx,oy,lg}=L;
    T.forEach(t=>{t.ex=t.x+t.exOff;t.cy=t.y+t.ey+EH/2});
    let ln='',pls='',dm='',lt='';
    if(!dirty){
      /* jalur presisi anti-tabrak untuk posisi rapi */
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
      /* mode dinamis saat user menarik entitas: kurva kubik real-time */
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

  /* ---------- tata letak & generator LRS ---------- */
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

  /* ---------- mesin interaksi kanvas spasial (pan, zoom, drag node, 3D tilt) ---------- */
  function attachStage(a){
    const stage=$('.stage',a),world=$('.world',a),zval=$('.zval',a),b3d=$('.b3d',a);
    const cam={x:0,y:0,z:1,is3d:!reduce,dirty:false};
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

    /* sorot 3D & lampu kursor */
    stage.addEventListener('pointermove',e=>{
      const r=stage.getBoundingClientRect();
      const nx=(e.clientX-r.left)/r.width,ny=(e.clientY-r.top)/r.height;
      stage.style.setProperty('--lx',(nx*100).toFixed(1)+'%');
      stage.style.setProperty('--ly',(ny*100).toFixed(1)+'%');
      if(cam.is3d&&!reduce&&!stage.classList.contains('panning')&&!stage.classList.contains('dragging')){
        stage.style.setProperty('--rx',(10-(ny-.5)*9).toFixed(2)+'deg');
        stage.style.setProperty('--ry',((nx-.5)*10-3).toFixed(2)+'deg');
      }
    });
    stage.addEventListener('pointerleave',()=>{
      if(cam.is3d){stage.style.setProperty('--rx','9deg');stage.style.setProperty('--ry','-4deg')}
    });

    /* drag node ATAU drag pan kanvas */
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
        svg.innerHTML=a._L.mode==='erd'?renderERDWires(a._L,true,false):renderLRSWires(a._L,true);
      }
    });
    const endDrag=()=>{
      if(dragNode)dragNode.classList.remove('drag');
      stage.classList.remove('panning','dragging');
      mode=null;dragNode=null;dragT=null;
    };
    stage.addEventListener('pointerup',endDrag);
    stage.addEventListener('pointercancel',endDrag);

    /* zoom lewat Ctrl/Cmd + Scroll (agar scroll halaman tetap lancar) atau klik ganda */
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

    /* sorot relasi saat hover node */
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

    /* tombol HUD */
    const sync3D=()=>{stage.classList.toggle('is3d',cam.is3d);if(b3d)b3d.setAttribute('aria-pressed',cam.is3d);if(!cam.is3d){stage.style.setProperty('--rx','0deg');stage.style.setProperty('--ry','0deg')}else{stage.style.setProperty('--rx','9deg');stage.style.setProperty('--ry','-4deg')}};
    sync3D();
    $('.b3d',a).onclick=()=>{cam.is3d=!cam.is3d;sync3D()};
    $('.bzi',a).onclick=()=>zoomBy(1.18);
    $('.bzo',a).onclick=()=>zoomBy(.85);
    $('.bfit',a).onclick=fitCam;
    $('.brst',a).onclick=()=>{
      if(!a._L)return;
      a._L.T.forEach(t=>{t.x=t.ox;t.y=t.oy;const nd=$(`[data-n="${t.n}"]`,stage);if(nd){nd.style.setProperty('--x',r1(t.x)+'px');nd.style.setProperty('--y',r1(t.y)+'px')}});
      cam.dirty=false;
      $('svg.wires',a).innerHTML=a._L.mode==='erd'?renderERDWires(a._L,false,false):renderLRSWires(a._L,false);
      fitCam();
    };
  }

  const VN={erd:'ERD',lrs:'LRS',data:'Data contoh',kamus:'Kamus data',sql:'Kode SQL'};
  const LG={
    erd:'Notasi Chen: bingkai ganda = entitas, oval = atribut (<i>garis bawah</i> = kunci utama), belah ketupat = relasi, <i>1</i> &amp; <i>N</i> = kardinalitas. Tarik entitas mana saja untuk menguji relasinya secara langsung.',
    lrs:'Tiap blok = satu tabel dengan soket pin <i>PK</i> (emas) dan <i>FK</i> (merah). Garis menghubungkan FK ke PK: dua garis tegak = satu, kaki gagak = banyak. Tarik tabel untuk mengatur posisi bebas.',
    data:'Isi tabel hanya contoh karangan. Sel berwarna merah di tahap awal menandai data berulang yang menjadi alasan normalisasi.',
    kamus:'Kamus data: nama field, tipe data, ukuran, kunci, dan keterangan tiap tabel.',
    sql:'Kode DDL MySQL siap pakai dari struktur tabel tahap ini.'};

  function paint(a,p,j){
    const v=a._v,stage=$('.stage',a),T=parse(p.s[j][1]),pv=j?parse(p.s[j-1][1]).map(key):null,g=v==='erd'||v==='lrs',LS=p.s.length-1,old=a._pv===v&&a._pos?a._pos:null;a._j=j;
    stage.hidden=!g;$('.dc',a).hidden=v!=='kamus';$('.ddl',a).hidden=v!=='sql';$('.sm',a).hidden=v!=='data';
    if(v==='kamus')$('.dc',a).innerHTML=dict(T);
    if(v==='sql')$('.ddl',a).innerHTML=ddl(T);
    if(v==='data')$('.sm',a).innerHTML=smp(T);
    $$('.vw button',a).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
    $$('.stg button',a).forEach((b,k)=>b.setAttribute('aria-pressed',k===j));
    const nx=$('.nx',a),nxc=$('.nx-cell',a);
    nxc.hidden=!LS;nx.textContent=j<LS?'Lanjut ke '+p.s[j+1][0]+' \u2192':'\u2190 Ulangi dari awal';
    const fk=T.reduce((n,t)=>n+t.c.filter(c=>c.r).length,0);
    $('.lab-nfo',a).innerHTML=`<b>${T.length}</b> tabel &middot; <b>${fk}</b> relasi${p.s[j][2]?' &mdash; '+p.s[j][2]:''}`;
    $('.lg',a).innerHTML=LG[v]+(g&&j?' Blok bernuansa <i>emas</i> = tabel yang baru atau berubah di tahap ini.':'');
    const tbk=$('.tbk',a);
    $$('.tbk-meta',tbk).forEach(e=>e.remove());
    tbk.insertAdjacentHTML('afterbegin',`<span class="tbk-meta"><small>Gambar</small><b>${VN[v]} &middot; ${a._i+1}.${j+1}</b></span><span class="tbk-meta"><small>Judul</small><b>${p.t}</b></span><span class="tbk-meta"><small>Tahap</small><b>${p.s[j][0]}</b></span><span class="tbk-meta"><small>Dibuat oleh</small><b>${CFG.nama}</b></span>`);
    if(!g){a._pv=v;return}

    const isNew=t=>!!pv&&!pv.includes(key(t));
    const L=v==='erd'?buildERDLayout(T,isNew):buildLRSLayout(T,isNew);
    a._L=L;a._cam.dirty=false;

    const floor=$('.floor',a),svg=$('svg.wires',a),nodes=$('.nodes',a);
    floor.style.width=(L.W+64)+'px';floor.style.height=(L.H+56)+'px';
    svg.setAttribute('width',L.W);svg.setAttribute('height',L.H);svg.setAttribute('viewBox',`0 0 ${L.W} ${L.H}`);
    svg.innerHTML=v==='erd'?renderERDWires(L,false,true):renderLRSWires(L,false);
    nodes.innerHTML=v==='erd'?renderERDNodes(L):renderLRSNodes(L);
    stage.setAttribute('role','region');stage.setAttribute('aria-label',(v==='erd'?'Kanvas interaktif ERD: ':'Kanvas interaktif LRS: ')+T.map(t=>t.n).join(', '));
    a._fitCam();

    /* animasi FLIP saat pindah tahap normalisasi, atau gambar kabel otomatis saat baru dibuka */
    if(old&&!reduce){
      $$('[data-n]',nodes).forEach(el=>{
        const n=el.dataset.n,t=L.T.find(x=>x.n===n),c=el.dataset.cols.split(',');let o=old[n];
        if(!o){let m=0;for(const k in old){const q=old[k].c.filter(z=>c.includes(z)).length;if(q>m){m=q;o=old[k]}}}
        if(o){
          const z=a._cam.is3d?40:0;
          el.animate([{transform:`translate3d(${r1(o.x)}px,${r1(o.y)}px,${z}px) scale(.92)`,opacity:old[n]?1:.2},{transform:`translate3d(${r1(t.x)}px,${r1(t.y)}px,${z}px) scale(1)`,opacity:1}],{duration:520,easing:SP});
        }
      });
    }else if(!reduce){
      $$('.ln,.mk',svg).forEach((p,k)=>{try{const l=Math.ceil(p.getTotalLength());if(l>0){p.style.setProperty('--len',l);p.style.setProperty('--d',(0.08+k*.035).toFixed(2)+'s');p.classList.add('dr')}}catch(e){}});
    }
    a._pos={};L.T.forEach(t=>a._pos[t.n]={x:t.x,y:t.y,c:t.c.map(c=>c.n)});a._pv=v;
  }

  /* ---------- bangun daftar proyek ---------- */
  CFG.projects.forEach((p,i)=>{
    const tCnt=p.s?parse(p.s[p.s.length-1][1]).length:0;
    const smeta=p.s?`<span class="sep">/</span><span>${tCnt} tabel${p.s.length>1?' &middot; '+p.s.length+' tahap':''}</span>`:'';
    const a=mk('article','pj',`<div class="hd">
      <div class="hd-l">
        <div class="pmeta"><span class="idx">${String(i+1).padStart(2,'0')}</span><span class="sep">/</span><span>${p.type==='pribadi'?'Proyek pribadi':'Tugas kuliah'}</span>${smeta}</div>
        <h3>${p.t}</h3>
        <p class="d">${p.d}</p>
      </div>
      <div class="hd-r">
        <ul class="stack">${p.stack.map(s=>`<li>${s}</li>`).join('')}</ul>
        ${p.todo?`<p class="todo">${p.todo}</p>`:''}
        <div class="links">${p.links.map(l=>`<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}${p.s?`<button class="xp" type="button" aria-expanded="false" aria-controls="dp${i}"><span>Kanvas ERD &amp; LRS</span><i>+</i></button>`:''}</div>
      </div>
    </div>`
      +(p.s?`<div class="dp" id="dp${i}"><div><div class="dpi">
        <div class="canvas-lab">
          <div class="lab-top">
            <div class="stgw"><span>Tahap</span><div class="stg" role="group" aria-label="Tahap normalisasi"></div></div>
            <div class="vw" role="group" aria-label="Jenis tampilan"><button type="button" data-v="erd" aria-pressed="true">ERD</button><button type="button" data-v="lrs" aria-pressed="false">LRS</button><button type="button" data-v="data" aria-pressed="false">Data contoh</button><button type="button" data-v="kamus" aria-pressed="false">Kamus data</button><button type="button" data-v="sql" aria-pressed="false">Kode SQL</button></div>
          </div>
          <p class="lab-nfo"></p>
          <div class="stage">
            <div class="scene3d"><div class="tilt"><div class="world"><div class="floor"></div><svg class="wires" aria-hidden="true"></svg><div class="nodes"></div></div></div></div>
            <div class="hud-bl">Seret kanvas &middot; Tarik tabel &middot; Ctrl+Scroll zoom</div>
            <div class="hud-br" role="toolbar" aria-label="Kontrol kanvas">
              <button class="b3d" type="button" aria-pressed="true" title="Aktifkan atau matikan perspektif 3D">3D</button><i></i>
              <button class="bzo" type="button" aria-label="Perkecil">&minus;</button><span class="zval">100%</span><button class="bzi" type="button" aria-label="Perbesar">+</button><i></i>
              <button class="bfit" type="button" title="Paskan ke layar">Fit</button>
              <button class="brst" type="button" title="Kembalikan posisi rapi">Rapikan</button>
            </div>
          </div>
          <div class="dc" hidden></div><div class="sm" hidden></div><pre class="ddl" hidden></pre>
          <div class="tbk"><div class="nx-cell"><button class="nx" type="button"></button></div></div>
        </div>
        <div class="lab-meta"><p class="lg"></p><p class="todo">Spesifikasi skema bisa diperbarui langsung di data/content.js.</p></div>
      </div></div></div>`:''));
    a.dataset.tags=p.stack.join('|');a._p=p;a._i=i;list.append(a);
    if(!p.s)return;
    attachStage(a);
    const tabs=$('.stg',a),last=p.s.length-1;a._v='erd';
    p.s.forEach((s,j)=>{const b=mk('button','',s[0]);b.type='button';b.onclick=()=>paint(a,p,j);tabs.append(b)});
    $('.stgw',a).hidden=!last;
    $('.nx',a).onclick=()=>paint(a,p,a._j<last?a._j+1:0);
    $('.vw',a).onclick=e=>{const b=e.target.closest('button');if(!b)return;a._v=b.dataset.v;paint(a,p,a._j)};
    const toggleOpen=force=>{
      const o=force!==undefined?a.classList.toggle('open',force):a.classList.toggle('open');
      $('.xp',a).setAttribute('aria-expanded',o);
      if(o){if(!a._d){a._d=1;paint(a,p,last)}else requestAnimationFrame(()=>a._fitCam())}
    };
    $('.xp',a).onclick=()=>toggleOpen();
    /* proyek pertama langsung dibuka agar kanvas 3D ERD interaktif langsung bisa dicoba saat scroll */
    if(i===0)requestAnimationFrame(()=>toggleOpen(true));
  });

  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>$$('.pj.open').forEach(a=>a._fitCam&&a._fitCam()),160)});
  if(document.fonts)document.fonts.ready.then(()=>$$('.pj.open').forEach(a=>{if(a._p&&a._d){a._pv=null;paint(a,a._p,a._j)}}));

  /* ---------- filter teknologi dengan animasi FLIP ---------- */
  const chips=$('#chips'),pc=$('#pcount'),pjs=$$('.pj'),cnt={};
  pjs.forEach(a=>a.dataset.tags.split('|').forEach(t=>cnt[t]=(cnt[t]||0)+1));
  ['Semua',...Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||a.localeCompare(b)).slice(0,9)].forEach(t=>{
    const b=mk('button','',t);b.type='button';b.dataset.t=t;b.append(mk('small','',String(t==='Semua'?pjs.length:cnt[t])));chips.append(b);
  });
  let firstFilt=true;
  function filt(t){
    const prev=new Map();
    if(!firstFilt&&!reduce)pjs.forEach(a=>{if(!a.classList.contains('off'))prev.set(a,a.getBoundingClientRect().top)});
    let n=0;
    pjs.forEach(a=>{const ok=t==='Semua'||a.dataset.tags.split('|').includes(t);a.classList.toggle('off',!ok);n+=ok});
    if(!firstFilt&&!reduce){
      pjs.forEach(a=>{
        if(a.classList.contains('off'))return;
        const dy=(prev.has(a)?prev.get(a):a.getBoundingClientRect().top+18)-a.getBoundingClientRect().top;
        if(Math.abs(dy)>1)a.animate([{transform:`translateY(${dy}px)`,opacity:prev.has(a)?1:0},{transform:'translateY(0)',opacity:1}],{duration:380,easing:SP});
      });
    }
    firstFilt=false;
    $$('button',chips).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
    pc.textContent=`${n} dari ${pjs.length} proyek`;
  }
  chips.onclick=e=>{const b=e.target.closest('button');if(b)filt(b.dataset.t)};filt('Semua');

  /* skill di CV: sorot proyek saat hover, filter saat klik */
  $$('.sl button').forEach(b=>{
    const s=b.dataset.skill,hit=on=>pjs.forEach(a=>a.classList.toggle('hit',on&&a.dataset.tags.split('|').includes(s)));
    b.onpointerenter=b.onfocus=()=>hit(true);b.onpointerleave=b.onblur=()=>hit(false);
    b.onclick=()=>{hit(false);filt(cnt[s]?s:'Semua');$('#proyek').scrollIntoView({behavior:reduce?'auto':'smooth'})};
  });
})();
