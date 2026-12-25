/* js/motion.js: kinetic roll-text hover links, reliable scroll reveal, and smooth 3-plane Hero monolith parallax */
(()=>{
  $$('.elink').forEach(el=>{
    if(el.classList.contains('htrack')||el.dataset.rolled)return;
    el.dataset.rolled='1';
    const raw=el.innerHTML;
    el.innerHTML=`<span class="rl"><span class="rl-a">${raw}</span><span class="rl-b" aria-hidden="true">${raw}</span></span>`;
  });

  const els=$$('.rv');
  if(reduce){els.forEach(el=>el.classList.add('in'));return}

  const revealVisible=()=>{
    els.forEach(el=>{
      if(el.classList.contains('in'))return;
      const r=el.getBoundingClientRect();
      if(r.top<innerHeight+120&&r.bottom>-80)el.classList.add('in');
    });
  };
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
    });
  },{threshold:0.01,rootMargin:'120px 0px 120px 0px'});
  els.forEach(el=>io.observe(el));
  addEventListener('scroll',revealVisible,{passive:true});
  revealVisible();

  /* subtle spring-damped optical parallax across the basalt monolith backdrop */
  const hero=$('#home');
  if(!hero)return;
  let tx=0,ty=0,cx=0,cy=0,raf=0;
  const tick=()=>{
    cx+=(tx-cx)*0.07;cy+=(ty-cy)*0.07;
    hero.style.setProperty('--hx',(cx*-18).toFixed(2)+'px');
    hero.style.setProperty('--hy',(cy*-12).toFixed(2)+'px');
    if(Math.abs(tx-cx)>0.002||Math.abs(ty-cy)>0.002)raf=requestAnimationFrame(tick);
    else raf=0;
  };
  hero.addEventListener('pointermove',e=>{
    const r=hero.getBoundingClientRect();
    tx=((e.clientX-r.left)/r.width-0.5)*2;
    ty=((e.clientY-r.top)/r.height-0.5)*2;
    if(!raf)raf=requestAnimationFrame(tick);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{tx=0;ty=0;if(!raf)raf=requestAnimationFrame(tick)});
})();
