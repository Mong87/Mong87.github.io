/* js/motion.js: Masked kinetic word-by-word typography, dual-layer roll buttons,
   true in-viewport scroll choreography, and lazy section animation triggers */
(()=>{
  /* 1. Split display headings into baseline-masked kinetic words (preserving <em> italics) */
  const splitKinetic=(el,baseDelay=0,step=42)=>{
    if(!el||el.dataset.ksplit)return;
    el.dataset.ksplit='1';
    const frag=document.createDocumentFragment();
    let idx=0;

    const wrapWord=(text,isEm)=>{
      const mask=document.createElement('span');
      mask.className='k-mask';
      const inner=document.createElement(isEm?'em':'span');
      inner.className='k-word';
      inner.textContent=text;
      inner.style.setProperty('--wd',(baseDelay+idx*step)+'ms');
      idx++;
      mask.append(inner);
      return mask;
    };

    [...el.childNodes].forEach(node=>{
      if(node.nodeType===3){
        node.textContent.split(/(\s+)/).forEach(part=>{
          if(!part)return;
          if(/^\s+$/.test(part))frag.append(document.createTextNode(part));
          else frag.append(wrapWord(part,false));
        });
      }else if(node.nodeType===1&&node.tagName==='EM'){
        node.textContent.split(/(\s+)/).forEach(part=>{
          if(!part)return;
          if(/^\s+$/.test(part))frag.append(document.createTextNode(part));
          else frag.append(wrapWord(part,true));
        });
      }else{
        frag.append(node.cloneNode(true));
      }
    });

    el.textContent='';
    el.append(frag);
    el.classList.add('k-split');
  };

  /* 2. Dual-layer kinetic vertical text roll on primary buttons & footer links */
  $$('.btn-primary, .nav-cta, .closing-links a').forEach(el=>{
    if(el.dataset.rolled)return;
    el.dataset.rolled='1';
    const raw=el.innerHTML;
    el.innerHTML=`<span class="roll"><span class="roll-a">${raw}</span><span class="roll-b" aria-hidden="true">${raw}</span></span>`;
  });

  /* 3. Split Hero H1 immediately and trigger its crisp entrance on next animation frame */
  const heroH1=$('.hero h1');
  if(heroH1){
    splitKinetic(heroH1,55,44);
    if(reduce){
      heroH1.classList.add('k-in');
    }else{
      requestAnimationFrame(()=>requestAnimationFrame(()=>heroH1.classList.add('k-in')));
    }
  }

  /* Split section headings & closing display title for viewport-triggered reveal */
  const kineticHeadings=$$('.sec-hd h2, .closing h2');
  kineticHeadings.forEach(h=>splitKinetic(h,20,52));

  /* 4. Stagger list items cleanly */
  ['.prow','.tl li','.trk'].forEach(sel=>{
    $$(sel).forEach((el,i)=>{
      if(!el.classList.contains('rv')){
        el.classList.add('rv');
        el.style.setProperty('--stagger',Math.min(i,6)*60+'ms');
      }
    });
  });

  const rvEls=$$('.rv');
  if(reduce){
    rvEls.forEach(el=>el.classList.add('in'));
    kineticHeadings.forEach(h=>h.classList.add('k-in'));
    return;
  }

  /* 5. True in-viewport scroll reveals (triggers as elements enter viewport, NOT offscreen!) */
  const revealEl=el=>{
    if(el.classList.contains('rv')&&!el.classList.contains('in')){
      el.classList.add('in');
      el.dispatchEvent(new CustomEvent('reveal',{bubbles:true}));
    }
    if(el.classList.contains('k-split')&&!el.classList.contains('k-in')){
      el.classList.add('k-in');
    }
  };

  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){
        revealEl(e.target);
        io.unobserve(e.target);
      }
    });
  },{threshold:0.06,rootMargin:'0px 0px -6% 0px'});

  [...rvEls,...kineticHeadings].forEach(el=>io.observe(el));

  /* Safety sweep: ensure elements already scrolled above/into view always reveal cleanly */
  const sweep=()=>{
    const cutoff=innerHeight*0.96;
    rvEls.forEach(el=>{
      if(el.classList.contains('in'))return;
      const r=el.getBoundingClientRect();
      if(r.top<cutoff)revealEl(el);
    });
    kineticHeadings.forEach(h=>{
      if(h.classList.contains('k-in'))return;
      const r=h.getBoundingClientRect();
      if(r.top<cutoff)revealEl(h);
    });
  };
  addEventListener('scroll',sweep,{passive:true});
  sweep();
})();
