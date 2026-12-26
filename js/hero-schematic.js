/* js/hero-schematic.js: Interactive Live 3NF Relational Schematic Canvas in the Hero
   Renders db_jomokcinema core 3NF tables with animated Signal Orange data pulses & interactive SQL JOIN traces. */
(()=>{
  const host=$('#hero-schem'),traceEl=$('#schem-trace');
  if(!host)return;

  const NODES=[
    {id:'cabang',    x:16,  y:16,  w:130, h:70, cols:[['id_cabang','PK'],['nama_cabang',''],['kota','']]},
    {id:'studio',    x:196, y:16,  w:136, h:70, cols:[['id_studio','PK'],['id_cabang','FK'],['nama_studio','']]},
    {id:'film',      x:16,  y:132, w:130, h:70, cols:[['id_film','PK'],['judul',''],['genre · durasi','']]},
    {id:'jadwal_tayang',x:196,y:122,w:148,h:86, cols:[['id_jadwal','PK'],['id_film','FK'],['id_studio','FK'],['tanggal · harga','']]},
    {id:'pelanggan', x:16,  y:252, w:130, h:70, cols:[['id_pelanggan','PK'],['nama',''],['email · no_hp','']]},
    {id:'pemesanan', x:196, y:248, w:148, h:76, cols:[['id_pemesanan','PK'],['id_pelanggan','FK'],['status · kode','']]},
    {id:'tiket',     x:404, y:116, w:140, h:86, cols:[['id_tiket','PK'],['id_pemesanan','FK'],['id_jadwal','FK'],['kode_tiket','']]},
    {id:'pembayaran',x:404, y:246, w:140, h:78, cols:[['id_pembayaran','PK'],['id_pemesanan','FK'],['jumlah · ref','']]}
  ];

  const EDGES=[
    {from:'cabang',    to:'studio',        d:'M146 42 H196',                             sql:'SELECT s.nama_studio, c.kota FROM studio s JOIN cabang c ON s.id_cabang = c.id_cabang'},
    {from:'studio',    to:'jadwal_tayang', d:'M264 86 V104 H270 V122',                   sql:'SELECT j.tanggal, s.nama_studio FROM jadwal_tayang j JOIN studio s ON j.id_studio = s.id_studio'},
    {from:'film',      to:'jadwal_tayang', d:'M146 158 H196',                            sql:'SELECT f.judul, j.jam_mulai, j.harga FROM jadwal_tayang j JOIN film f ON j.id_film = f.id_film'},
    {from:'jadwal_tayang',to:'tiket',      d:'M344 152 H404',                            sql:'SELECT t.kode_tiket, j.harga FROM tiket t JOIN jadwal_tayang j ON t.id_jadwal = j.id_jadwal'},
    {from:'pelanggan', to:'pemesanan',     d:'M146 278 H196',                            sql:'SELECT p.nama, o.kode_bayar, o.status FROM pemesanan o JOIN pelanggan p ON o.id_pelanggan = p.id_pelanggan'},
    {from:'pemesanan', to:'tiket',         d:'M344 268 H374 V170 H404',                  sql:'SELECT o.kode_bayar, t.kode_tiket FROM tiket t JOIN pemesanan o ON t.id_pemesanan = o.id_pemesanan'},
    {from:'pemesanan', to:'pembayaran',    d:'M344 286 H404',                            sql:'SELECT o.id_pemesanan, b.jumlah, b.kode_referensi FROM pembayaran b JOIN pemesanan o ON b.id_pemesanan = o.id_pemesanan'}
  ];

  const W=560,H=342;
  const wiresHTML=EDGES.map((e,i)=>`
    <path class="schem-wire" data-from="${e.from}" data-to="${e.to}" d="${e.d}"/>
    <path class="schem-pkt" data-from="${e.from}" data-to="${e.to}" style="--d:${(-i*.45).toFixed(2)}s" d="${e.d}"/>
  `).join('');

  const nodesHTML=NODES.map(n=>{
    const rows=n.cols.map(([c,k],ri)=>{
      const ry=32+ri*15;
      const badge=k?`<text class="${k.toLowerCase()}" x="${n.w-8}" y="${ry}" text-anchor="end">${k}</text>`:'';
      const dot=k==='PK'?`<circle class="schem-port-pk" cx="${n.w}" cy="${ry-3}" r="2.6"/>`
               :k==='FK'?`<circle class="schem-port-fk" cx="0" cy="${ry-3}" r="2.6"/>`:'';
      return `<text class="col" x="9" y="${ry}">${c}</text>${badge}${dot}`;
    }).join('');
    return `<g class="schem-node" data-id="${n.id}" transform="translate(${n.x},${n.y})">
      <rect class="box" width="${n.w}" height="${n.h}" rx="3"/>
      <rect class="hdr" width="${n.w}" height="19" rx="3"/>
      <line x1="0" y1="19" x2="${n.w}" y2="19" stroke="rgba(255,255,255,.1)" stroke-width="1"/>
      <text class="tn" x="9" y="13">${n.id}</text>
      ${rows}
    </g>`;
  }).join('');

  const hub=`<g class="schem-hub" transform="translate(360,214)">
    <rect width="28" height="22" rx="2"/>
    <text x="14" y="14">3NF</text>
  </g>`;

  host.innerHTML=`<svg class="schem-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Interactive 3NF schema graph of db_jomokcinema">
    <g class="wires-g">${wiresHTML}</g>
    ${hub}
    <g class="nodes-g">${nodesHTML}</g>
  </svg>`;

  const nEls=$$('.schem-node',host),wEls=$$('.schem-wire',host),pEls=$$('.schem-pkt',host);
  const defTrace='<b>3NF</b> db_jomokcinema &middot; 8 tables &middot; 7 FK links &middot; Hover any table to trace JOIN path';
  if(traceEl)traceEl.innerHTML=defTrace;

  const focusNode=id=>{
    if(!id){
      nEls.forEach(el=>el.classList.remove('hot','dim'));
      wEls.forEach(el=>el.classList.remove('hot','dim'));
      pEls.forEach(el=>el.classList.remove('fast','dim'));
      if(traceEl)traceEl.innerHTML=defTrace;
      return;
    }
    const rel=new Set([id]);
    let matchSql='';
    EDGES.forEach(e=>{
      if(e.from===id||e.to===id){rel.add(e.from);rel.add(e.to);if(!matchSql)matchSql=e.sql}
    });
    nEls.forEach(el=>{
      const on=rel.has(el.dataset.id);
      el.classList.toggle('hot',el.dataset.id===id);
      el.classList.toggle('dim',!on);
    });
    wEls.forEach(el=>{
      const on=el.dataset.from===id||el.dataset.to===id;
      el.classList.toggle('hot',on);
      el.classList.toggle('dim',!on);
    });
    pEls.forEach(el=>{
      const on=el.dataset.from===id||el.dataset.to===id;
      el.classList.toggle('fast',on);
      el.classList.toggle('dim',!on);
    });
    if(traceEl&&matchSql)traceEl.innerHTML=`<b>TRACE</b> ${matchSql}`;
  };

  let mode='graph',autoIdx=0,autoTimer=0;
  const cycleOrder=['pemesanan','jadwal_tayang','tiket','pembayaran','studio'];
  const stopAuto=()=>{clearInterval(autoTimer);autoTimer=0};
  const startAuto=()=>{
    stopAuto();
    focusNode(cycleOrder[autoIdx%cycleOrder.length]);
    autoTimer=setInterval(()=>{autoIdx++;focusNode(cycleOrder[autoIdx%cycleOrder.length])},2600);
  };

  nEls.forEach(el=>{
    el.addEventListener('pointerenter',()=>{stopAuto();focusNode(el.dataset.id)});
    el.addEventListener('click',()=>{
      stopAuto();
      const s=$('#schema');if(s)s.scrollIntoView({behavior:reduce?'auto':'smooth'});
    });
  });
  host.addEventListener('pointerleave',()=>{
    if(mode==='trace')startAuto();else focusNode(null);
  });

  const bGraph=$('#schem-m-graph'),bTrace=$('#schem-m-trace'),bJump=$('#schem-jump');
  if(bGraph)bGraph.onclick=()=>{
    mode='graph';stopAuto();focusNode(null);
    bGraph.setAttribute('aria-pressed','true');if(bTrace)bTrace.setAttribute('aria-pressed','false');
  };
  if(bTrace)bTrace.onclick=()=>{
    mode='trace';startAuto();
    bTrace.setAttribute('aria-pressed','true');if(bGraph)bGraph.setAttribute('aria-pressed','false');
  };
  if(bJump)bJump.onclick=()=>{const s=$('#schema');if(s)s.scrollIntoView({behavior:reduce?'auto':'smooth'})};
})();
