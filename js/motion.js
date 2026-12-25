/* js/motion.js: gerak tipografi kinetis Hero (tanpa garis/partikel), efek roll teks tautan, dan reveal halus saat scroll */
(()=>{
  /* 1. Bungkus tautan .roll supaya teks bergulir ke atas memunculkan versi italic saat hover */
  $$('.elink').forEach(el=>{
    if(el.classList.contains('htrack')||el.dataset.rolled)return;
    el.dataset.rolled='1';
    const raw=el.innerHTML;
    el.innerHTML=`<span class="rl"><span class="rl-a">${raw}</span><span class="rl-b" aria-hidden="true">${raw}</span></span>`;
  });

  if(reduce){
    $$('.rv').forEach(el=>el.classList.add('in'));
    return;
  }

  /* 2. Reveal bertahap berbasis mask saat bagian masuk layar */
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
    });
  },{threshold:.08,rootMargin:'0px 0px -40px 0px'});
  $$('.rv').forEach(el=>io.observe(el));

  /* 3. Gerak paralaks tipografi murni di Hero (3 baris nama saling bergeser halus mengikuti kursor & scroll) */
  const hero=$('#home');
  if(!hero)return;
  let tx=0,ty=0,cx=0,cy=0,raf=0;
  const tick=()=>{
    cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;
    const words=$$('#name .w');
    const mult=[-18,6,22];
    words.forEach((w,i)=>{
      const m=mult[i%mult.length];
      w.style.transform=`translate3d(${(cx*m).toFixed(2)}px,${(cy*5).toFixed(2)}px,0)`;
    });
    if(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002)raf=requestAnimationFrame(tick);
    else raf=0;
  };
  hero.addEventListener('pointermove',e=>{
    const r=hero.getBoundingClientRect();
    tx=((e.clientX-r.left)/r.width-.5)*2;
    ty=((e.clientY-r.top)/r.height-.5)*2;
    if(!raf)raf=requestAnimationFrame(tick);
  });
  hero.addEventListener('pointerleave',()=>{
    tx=0;ty=0;
    if(!raf)raf=requestAnimationFrame(tick);
  });
})();
