/* js/motion.js: kinetic roll-text hover links and staggered choreographed scroll reveals */
(()=>{
  $$('.elink').forEach(el=>{
    if(el.classList.contains('htrack')||el.dataset.rolled)return;
    el.dataset.rolled='1';
    const raw=el.innerHTML;
    el.innerHTML=`<span class="rl"><span class="rl-a">${raw}</span><span class="rl-b" aria-hidden="true">${raw}</span></span>`;
  });

  ['.prow','.tl li','.trk'].forEach(sel=>{
    $$(sel).forEach((el,i)=>{
      if(!el.classList.contains('rv')){
        el.classList.add('rv');
        el.style.setProperty('--stagger',Math.min(i,5)*55+'ms');
      }
    });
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
})();
