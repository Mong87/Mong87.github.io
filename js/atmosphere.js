/* js/atmosphere.js: Lean tactile showcase interactions
   Hover-only pill cue on [data-cur], 60fps spring-lerp 3D tilt on .duo-frame,
   subtle spotlight on .flag-stage, and gentle scroll depth parallax */
(()=>{
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const cur=$('#cur');

  if(cur&&fine&&!reduce){
    let x=-120,y=-120,tx=-120,ty=-120,active=false,raf=0;
    const lbl=$('span',cur);

    const step=()=>{
      x+=(tx-x)*.2;
      y+=(ty-y)*.2;
      cur.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      if(active||Math.abs(tx-x)+Math.abs(ty-y)>.4){
        raf=requestAnimationFrame(step);
      }else{
        raf=0;
      }
    };

    const syncCur=target=>{
      const el=target&&target.closest?target.closest('[data-cur]'):null;
      if(el){
        if(!active){x=tx;y=ty;cur.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`}
        active=true;
        if(lbl)lbl.textContent=el.dataset.cur;
        cur.classList.add('pill');
        if(!raf)raf=requestAnimationFrame(step);
      }else if(active){
        active=false;
        cur.classList.remove('pill');
      }
    };

    addEventListener('pointermove',e=>{
      tx=e.clientX;ty=e.clientY;
      syncCur(e.target);
    },{passive:true});
    addEventListener('scroll',()=>{
      if(active)syncCur(document.elementFromPoint(tx,ty));
    },{passive:true});
    document.addEventListener('pointerleave',()=>{
      active=false;
      cur.classList.remove('pill');
    });

    /* Subtle spotlight on flagship dark stage */
    $$('.flag-stage').forEach(st=>{
      st.addEventListener('pointermove',e=>{
        const r=st.getBoundingClientRect();
        st.style.setProperty('--sx',(e.clientX-r.left).toFixed(0)+'px');
        st.style.setProperty('--sy',(e.clientY-r.top).toFixed(0)+'px');
        st.style.setProperty('--spot','1');
      },{passive:true});
      st.addEventListener('pointerleave',()=>{st.style.setProperty('--spot','0')});
    });

    /* 60fps spring-lerp 3D tilt on asymmetric duo project frames */
    $$('.duo-frame').forEach(fr=>{
      let rx=0,ry=0,trx=0,try_=0,tRaf=0;
      const stepTilt=()=>{
        rx+=(trx-rx)*.12;
        ry+=(try_-ry)*.12;
        fr.style.setProperty('--rx',rx.toFixed(2)+'deg');
        fr.style.setProperty('--ry',ry.toFixed(2)+'deg');
        if(Math.abs(trx-rx)+Math.abs(try_-ry)>.025){
          tRaf=requestAnimationFrame(stepTilt);
        }else{
          rx=trx;ry=try_;
          fr.style.setProperty('--rx',rx.toFixed(2)+'deg');
          fr.style.setProperty('--ry',ry.toFixed(2)+'deg');
          tRaf=0;
        }
      };
      const wake=()=>{if(!tRaf)tRaf=requestAnimationFrame(stepTilt)};
      fr.addEventListener('pointermove',e=>{
        const r=fr.getBoundingClientRect();
        const nx=(e.clientX-r.left)/r.width-.5;
        const ny=(e.clientY-r.top)/r.height-.5;
        trx=-ny*4.8;try_=nx*5.6;
        fr.style.setProperty('--sx',(e.clientX-r.left).toFixed(0)+'px');
        fr.style.setProperty('--sy',(e.clientY-r.top).toFixed(0)+'px');
        fr.style.setProperty('--sh','1');
        wake();
      },{passive:true});
      fr.addEventListener('pointerleave',()=>{
        trx=0;try_=0;
        fr.style.setProperty('--sh','0');
        wake();
      });
    });
  }

  /* Gentle scroll scale & parallax on flagship showcase shots */
  if(!reduce){
    const scEls=$$('[data-scroll-scale]');
    const parEls=$$('[data-par]');
    let sRaf=0;
    const updateScroll=()=>{
      sRaf=0;
      const vh=innerHeight||900;
      scEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const p=clamp(1-(r.top/(vh*.9)),0,1);
        const sc=.97+p*.03;
        el.style.setProperty('--sc',sc.toFixed(4));
      });
      parEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const mid=(r.top+r.height/2-vh/2)/vh;
        const spd=parseFloat(el.dataset.par)||16;
        el.style.setProperty('--py',(mid*spd).toFixed(1)+'px');
      });
    };
    const req=()=>{if(!sRaf)sRaf=requestAnimationFrame(updateScroll)};
    addEventListener('scroll',req,{passive:true});
    addEventListener('resize',req);
    updateScroll();
  }
})();
