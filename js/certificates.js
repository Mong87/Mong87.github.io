/* js/certificates.js: daftar baris sertifikat + otomatis menyembunyikan seksi jika CFG.certs masih kosong */
(()=>{
  const sec=$('#sertifikat'),nav=$('[data-cert-nav]'),box=$('.tracks'),vw=$('#viewer'),C=CFG.certs||[],N=C.length;
  if(!N){
    if(sec)sec.hidden=true;
    if(nav)nav.hidden=true;
    return;
  }
  let i=0;
  C.forEach((c,k)=>{
    const b=mk('button','trk',`<span class="n">${String(k+1).padStart(2,'0')}</span><span class="t"><b>${c.t}</b><small class="om">${c.o}</small></span><span class="o">${c.o}</span><time>${c.d}</time><span class="ar" aria-hidden="true">&rarr;</span>`);
    b.type='button';b.onclick=()=>go(k,true);box.append(b);
  });
  $('#count').textContent=N;
  function go(k,op){i=(k+N)%N;const c=C[i],v=$('#vimg');$('#vt').textContent=c.t;$('#vo').textContent=c.o+', '+c.d;
    v.innerHTML='<p>Taruh foto sertifikat di <code></code></p>';$('code',v).textContent=c.img;
    const im=new Image();im.alt='Foto sertifikat '+c.t;im.onload=()=>{v.innerHTML='';v.append(im)};im.src=c.img;if(op&&!vw.open)vw.showModal()}
  $('#vx').onclick=()=>vw.close();$('#vp').onclick=()=>go(i-1);$('#vn').onclick=()=>go(i+1);
  vw.onclick=e=>{if(e.target===vw)vw.close()};vw.onkeydown=e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)};
})();
