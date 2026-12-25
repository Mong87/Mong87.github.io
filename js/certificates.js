/* js/certificates.js: verified credentials list with inline thumbnails + full certificate viewer modal */
(()=>{
  const sec=$('#sertifikat'),navs=$$('[data-cert-nav]'),box=$('.tracks'),vw=$('#viewer'),C=CFG.certs||[],N=C.length;
  if(!N){
    if(sec)sec.hidden=true;
    navs.forEach(n=>n.hidden=true);
    return;
  }
  let i=0;
  C.forEach((c,k)=>{
    const meta=[c.id?'ID '+c.id:'',c.hrs||''].filter(Boolean).join(' \u00B7 ');
    const b=mk('button','trk',`<span class="n">${String(k+1).padStart(2,'0')}</span><span class="thumb"><img src="${c.img}" alt="" loading="lazy"></span><span class="t"><b>${c.t}</b>${meta?`<span class="cid">${meta}</span>`:''}<small class="om">${c.o}</small></span><span class="o">${c.o}</span><time>${c.d}</time><span class="ar" aria-hidden="true">&rarr;</span>`);
    b.type='button';b.dataset.cur='INSPECT';b.onclick=()=>go(k,true);box.append(b);
  });
  $('#count').textContent=N;
  const vVerify=$('#vverify'),vPdf=$('#vpdf');
  function go(k,op){
    i=(k+N)%N;const c=C[i],v=$('#vimg');
    $('#vt').textContent=c.t;
    $('#vo').textContent=[c.o,c.fullDate||c.d,c.id?'ID '+c.id:''].filter(Boolean).join(' \u00B7 ');
    if(vVerify){if(c.url){vVerify.href=c.url;vVerify.hidden=false}else vVerify.hidden=true}
    if(vPdf){if(c.pdf){vPdf.href=c.pdf;vPdf.hidden=false}else vPdf.hidden=true}
    v.innerHTML='<p>Loading certificate preview from <code></code>...</p>';$('code',v).textContent=c.img;
    const im=new Image();
    im.alt='Certificate: '+c.t+' by '+c.o;
    im.onload=()=>{v.innerHTML='';v.append(im)};
    im.onerror=()=>{v.innerHTML='<p>Certificate image not found at <code></code></p>';$('code',v).textContent=c.img};
    im.src=c.img;
    if(op&&!vw.open)vw.showModal();
  }
  $('#vx').onclick=()=>vw.close();$('#vp').onclick=()=>go(i-1);$('#vn').onclick=()=>go(i+1);
  vw.onclick=e=>{if(e.target===vw)vw.close()};
  vw.onkeydown=e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)};
})();
