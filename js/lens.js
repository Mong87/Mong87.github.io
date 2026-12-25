/* js/lens.js: lensa kursor inframerah + efek miring 3D halus di atas foto sampul */
(()=>{
  const cov=$('.npcover');
  if(!cov)return;
  let tx=0,ty=0,cx=0,cy=0,tr=0,cr=0,rx=0,ry=0,trx=0,try_=0,lraf=0,inLens=false;
  const tick=()=>{
    const k=reduce?1:.2,kr=reduce?1:.13;
    cx+=(tx-cx)*k;cy+=(ty-cy)*k;cr+=(tr-cr)*kr;
    rx+=(trx-rx)*.12;ry+=(try_-ry)*.12;
    cov.style.setProperty('--mx',cx.toFixed(1)+'px');
    cov.style.setProperty('--my',cy.toFixed(1)+'px');
    cov.style.setProperty('--r',Math.max(cr,0).toFixed(1)+'px');
    if(!reduce)cov.style.transform=`perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    if(Math.abs(tx-cx)>.3||Math.abs(ty-cy)>.3||Math.abs(tr-cr)>.4||Math.abs(trx-rx)>.05||Math.abs(try_-ry)>.05)lraf=requestAnimationFrame(tick);
  };
  const go=e=>{
    const r=cov.getBoundingClientRect();
    tx=e.clientX-r.left;ty=e.clientY-r.top;
    tr=Math.min(r.width,r.height)*.33;
    trx=((ty/r.height)-.5)*-10;
    try_=((tx/r.width)-.5)*10;
    if(!inLens){inLens=true;cx=tx;cy=ty}
    cancelAnimationFrame(lraf);lraf=requestAnimationFrame(tick);
  };
  cov.addEventListener('pointerenter',go);
  cov.addEventListener('pointermove',go);
  cov.addEventListener('pointerleave',()=>{inLens=false;tr=0;trx=0;try_=0;cancelAnimationFrame(lraf);lraf=requestAnimationFrame(tick)});
})();
