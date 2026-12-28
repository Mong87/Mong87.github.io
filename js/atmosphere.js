/* js/atmosphere.js: 60fps Damped Spring Physics Engine
   - Spring cursor pill on [data-cur]
   - Magnetic damped-spring buttons (.btn-primary, .btn-soft, .nav-cta)
   - 60fps spring-lerp 3D tilt & spotlight on ALL .hb-card & .duo-frame
   - Continuous inertia-lerped scroll scrub (smoothY) driving Flagship 3D unfold,
     parallax shots, Hero Bento depth separation, Closing unfold, and top hairline */
(()=>{
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const cur=$('#cur');

  if(fine&&!reduce){
    /* 1. Hover-only spring cursor pill */
    if(cur){
      let x=-120,y=-120,tx=-120,ty=-120,active=false,raf=0;
      const lbl=$('span',cur);

      const step=()=>{
        x+=(tx-x)*.22;
        y+=(ty-y)*.22;
        cur.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        if(active||Math.abs(tx-x)+Math.abs(ty-y)>.35){
          raf=requestAnimationFrame(step);
        }else{
          raf=0;
        }
      };

      const syncCur=target=>{
        const blocked=target&&target.closest&&target.closest('.hud-br, .stage [data-n]');
        const el=!blocked&&target&&target.closest?target.closest('[data-cur]'):null;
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

      addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;syncCur(e.target)},{passive:true});
      addEventListener('scroll',()=>{if(active)syncCur(document.elementFromPoint(tx,ty))},{passive:true});
      document.addEventListener('pointerleave',()=>{active=false;cur.classList.remove('pill')});
    }

    /* 2. Magnetic damped-spring buttons */
    $$('.btn-primary, .btn-soft, .nav-cta').forEach(btn=>{
      let x=0,y=0,tx=0,ty=0,raf=0;
      const step=()=>{
        x+=(tx-x)*.18;y+=(ty-y)*.18;
        btn.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
        if(Math.abs(tx-x)+Math.abs(ty-y)>.08){
          raf=requestAnimationFrame(step);
        }else{
          x=tx;y=ty;
          btn.style.transform=(x||y)?`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`:'';
          raf=0;
        }
      };
      const wake=()=>{if(!raf)raf=requestAnimationFrame(step)};
      btn.addEventListener('pointermove',e=>{
        const r=btn.getBoundingClientRect();
        tx=((e.clientX-r.left)/r.width-.5)*9;
        ty=((e.clientY-r.top)/r.height-.5)*6;
        wake();
      },{passive:true});
      btn.addEventListener('pointerleave',()=>{tx=0;ty=0;wake()});
    });

    /* 3. Spotlight on flagship dark stage */
    $$('.flag-stage').forEach(st=>{
      st.addEventListener('pointermove',e=>{
        const r=st.getBoundingClientRect();
        st.style.setProperty('--sx',(e.clientX-r.left).toFixed(0)+'px');
        st.style.setProperty('--sy',(e.clientY-r.top).toFixed(0)+'px');
        st.style.setProperty('--spot','1');
      },{passive:true});
      st.addEventListener('pointerleave',()=>{st.style.setProperty('--spot','0')});
    });

    /* 4. 60fps spring-lerp 3D tilt + spotlight sheen on Hero Bento cards & Work Duo frames */
    const attachTilt=(els,maxX,maxY)=>{
      els.forEach(fr=>{
        let rx=0,ry=0,trx=0,try_=0,tRaf=0;
        const stepTilt=()=>{
          rx+=(trx-rx)*.13;
          ry+=(try_-ry)*.13;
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
          trx=-ny*maxX;try_=nx*maxY;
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
    };
    attachTilt($$('.hb-card'),3.6,4.2);
    attachTilt($$('.duo-frame'),5.0,5.8);
  }

  /* 5. Continuous 60fps Inertia-Lerped Scroll Scrub Engine (zero wheel jank, zero scroll-jacking!) */
  if(!reduce){
    const prog=$('.prog');
    const scEls=$$('[data-scroll-scale]');
    const parEls=$$('[data-par]');
    const hbCards=$$('.hb-card');
    const hbDepth=[-12,-24,-8];

    let smoothY=scrollY,sRaf=0;

    const renderScroll=()=>{
      const dy=scrollY-smoothY;
      smoothY+=dy*.14;
      if(Math.abs(dy)<.25)smoothY=scrollY;

      const vh=innerHeight||900;
      const maxY=Math.max(0,document.documentElement.scrollHeight-vh);
      if(prog)prog.style.setProperty('--p',maxY>0?clamp(smoothY/maxY,0,1).toFixed(4):0);

      /* Subtle Hero Bento depth separation on scroll */
      if(smoothY<vh*1.15){
        const hp=clamp(smoothY/(vh*.8),0,1);
        hbCards.forEach((c,i)=>{
          const off=(hp*(hbDepth[i]||0)).toFixed(1);
          c.style.setProperty('--hb-y',off+'px');
        });
      }

      /* Flagship 3D perspective unfold (rotateX 5deg -> 0deg, scale 0.94 -> 1) */
      scEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const shiftedTop=r.top+(scrollY-smoothY);
        const p=clamp(1-(shiftedTop/(vh*.92)),0,1);
        const ease=1-Math.pow(1-p,3);
        el.style.setProperty('--sc',(.945+ease*.055).toFixed(4));
        el.style.setProperty('--srx',((1-ease)*4.2).toFixed(2)+'deg');
      });

      /* Smooth counter-parallax on Flagship screenshots */
      parEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const shiftedMid=(r.top+(scrollY-smoothY)+r.height/2-vh/2)/vh;
        const spd=parseFloat(el.dataset.par)||18;
        el.style.setProperty('--py',(shiftedMid*spd).toFixed(1)+'px');
      });

      if(Math.abs(scrollY-smoothY)>=.25){
        sRaf=requestAnimationFrame(renderScroll);
      }else{
        sRaf=0;
      }
    };

    const wakeScroll=()=>{if(!sRaf)sRaf=requestAnimationFrame(renderScroll)};
    addEventListener('scroll',wakeScroll,{passive:true});
    addEventListener('resize',wakeScroll);
    renderScroll();
  }
})();
