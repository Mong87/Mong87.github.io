/* js/atmosphere.js: Whisper-Minimal Kyoka Suigetsu Dark-Mirror Water Surface (Zero Clipart),
   Clean Monochrome Glass-Fracture Theme Switch, and 60fps Spring-Lerp Cursor & 3D Tactile Surfaces */
(()=>{
  /* ---------------------------------------------------------------------
     1. QUIET INTERACTIVE KYOKA SUIGETSU STILL-WATER MIRROR SURFACE
     --------------------------------------------------------------------- */
  const initMirrorCanvas=canvas=>{
    if(!canvas||reduce)return;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    let w=0,h=0,visible=true;
    let px=.68,py=.36,tpx=.68,tpy=.36;

    const resize=()=>{
      const dpr=Math.min(1.5,devicePixelRatio||1);
      w=Math.max(1,Math.floor(canvas.clientWidth));
      h=Math.max(1,Math.floor(canvas.clientHeight));
      canvas.width=Math.floor(w*dpr);
      canvas.height=Math.floor(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    resize();addEventListener('resize',resize);

    const ripples=[];
    const parent=canvas.parentElement;
    if(parent){
      parent.addEventListener('pointermove',e=>{
        const r=canvas.getBoundingClientRect();
        tpx=clamp((e.clientX-r.left)/Math.max(1,r.width),0,1);
        tpy=clamp((e.clientY-r.top)/Math.max(1,r.height),0,1);
      },{passive:true});
      parent.addEventListener('pointerleave',()=>{tpx=.68;tpy=.36});
      parent.addEventListener('pointerdown',e=>{
        if(e.target.closest('a,button,input'))return;
        const r=canvas.getBoundingClientRect();
        ripples.push({x:e.clientX-r.left,y:e.clientY-r.top,t0:performance.now()});
      },{passive:true});
    }

    if('IntersectionObserver' in window){
      new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:0}).observe(canvas);
    }

    const tick=now=>{
      if(visible){
        ctx.clearRect(0,0,w,h);
        const light=root.dataset.theme==='light';
        px+=(tpx-px)*.05;
        py+=(tpy-py)*.05;

        /* Whisper-subtle radial mirror sheen tracking pointer smoothly at 60fps */
        const gx=px*w,gy=py*h,rad=Math.max(w,h)*.44;
        const rg=ctx.createRadialGradient(gx,gy,0,gx,gy,rad);
        if(light){
          rg.addColorStop(0,'rgba(109,40,217,.055)');
          rg.addColorStop(.55,'rgba(9,9,12,.015)');
          rg.addColorStop(1,'rgba(9,9,12,0)');
        }else{
          rg.addColorStop(0,'rgba(155,123,255,.095)');
          rg.addColorStop(.45,'rgba(244,244,246,.025)');
          rg.addColorStop(1,'rgba(6,6,8,0)');
        }
        ctx.fillStyle=rg;
        ctx.fillRect(0,0,w,h);

        /* Subtle concentric mirror-water ripples when clicking empty canvas space */
        for(let i=ripples.length-1;i>=0;i--){
          const rp=ripples[i],age=(now-rp.t0)/1200;
          if(age>=1){ripples.splice(i,1);continue}
          const ease=1-Math.pow(1-age,2.4);
          for(let ring=0;ring<2;ring++){
            const ra=Math.max(0,age-ring*.16);
            if(ra<=0||ra>=1)continue;
            const rSize=10+ease*160-ring*26;
            if(rSize<=0)continue;
            const op=(1-ra)*(ring===0?.38:.16);
            ctx.beginPath();
            ctx.ellipse(rp.x,rp.y,rSize,rSize*.42,0,0,Math.PI*2);
            ctx.strokeStyle=light?`rgba(109,40,217,${op.toFixed(3)})`:`rgba(196,181,253,${op.toFixed(3)})`;
            ctx.lineWidth=ring===0?1:.7;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  $$('.motes-canvas').forEach(initMirrorCanvas);

  /* ---------------------------------------------------------------------
     2. CLEAN MONOCHROME KYOKA SUIGETSU GLASS-CUT REALITY TRANSITION
     --------------------------------------------------------------------- */
  const sCanvas=$('#shatter-fx');
  let shatterRaf=0;
  window.triggerKyokaShatter=(ox,oy,onFlip)=>{
    if(!sCanvas||reduce){if(onFlip)onFlip();return}
    const ctx=sCanvas.getContext('2d');
    if(!ctx){if(onFlip)onFlip();return}
    cancelAnimationFrame(shatterRaf);

    const wasLight=root.dataset.theme==='light';
    const dpr=Math.min(1.5,devicePixelRatio||1);
    const W=innerWidth,H=innerHeight;
    sCanvas.style.display='block';
    sCanvas.width=Math.floor(W*dpr);
    sCanvas.height=Math.floor(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);

    const cx=ox??W*.85,cy=oy??30;
    const maxR=Math.hypot(W,H)*1.06;
    const rays=10;
    const angles=Array.from({length:rays},(_,i)=>(i/rays)*Math.PI*2+(Math.random()-.5)*.22).sort((a,b)=>a-b);

    const shards=[];
    for(let i=0;i<rays;i++){
      const a1=angles[i],a2=angles[(i+1)%rays];
      const rings=[0,maxR*.22,maxR*.52,maxR*1.06];
      for(let k=0;k<rings.length-1;k++){
        const r0=rings[k]*(.86+Math.random()*.20);
        const r1=rings[k+1]*(.88+Math.random()*.18);
        const pts=[
          [cx+Math.cos(a1)*r0,cy+Math.sin(a1)*r0],
          [cx+Math.cos(a1)*r1,cy+Math.sin(a1)*r1],
          [cx+Math.cos(a2)*r1,cy+Math.sin(a2)*r1],
          ...(k>0?[[cx+Math.cos(a2)*r0,cy+Math.sin(a2)*r0]]:[])
        ];
        const mx0=pts.reduce((s,p)=>s+p[0],0)/pts.length;
        const my0=pts.reduce((s,p)=>s+p[1],0)/pts.length;
        const da=Math.atan2(my0-cy,mx0-cx);
        const spd=150+Math.random()*240+k*65;
        shards.push({
          pts:pts.map(p=>[p[0]-mx0,p[1]-my0]),
          x:mx0,y:my0,
          vx:Math.cos(da)*spd,
          vy:Math.sin(da)*spd+105,
          vr:(Math.random()-.5)*1.2,
          op:.42+Math.random()*.26
        });
      }
    }

    const t0=performance.now(),crackMs=145,dur=760;
    let flipped=false;
    const draw=now=>{
      const dt=Math.max(0,now-t0);
      const p=clamp(dt/dur,0,1);
      ctx.clearRect(0,0,W,H);

      if(!flipped&&dt>=crackMs){
        flipped=true;
        if(onFlip)onFlip();
      }

      if(dt<crackMs){
        const kp=clamp(Math.max(.24,dt/crackMs),0,1);
        ctx.save();
        ctx.strokeStyle=wasLight?'rgba(9,9,12,.82)':'rgba(244,244,246,.92)';
        ctx.lineWidth=1.2;
        angles.forEach(a=>{
          const len=maxR*kp;
          ctx.beginPath();
          ctx.moveTo(cx,cy);
          ctx.lineTo(cx+Math.cos(a)*len,cy+Math.sin(a)*len);
          ctx.stroke();
        });
        ctx.restore();
      }else{
        const sp=clamp((dt-crackMs)/(dur-crackMs),0,1);
        const ease=sp*sp;
        const fade=1-Math.pow(sp,1.3);
        shards.forEach(s=>{
          const x=s.x+s.vx*ease*.48;
          const y=s.y+s.vy*ease*.52+240*ease*ease;
          const rot=s.vr*ease;
          ctx.save();
          ctx.translate(x,y);
          ctx.rotate(rot);
          ctx.beginPath();
          s.pts.forEach(([px,py],idx)=>idx?ctx.lineTo(px,py):ctx.moveTo(px,py));
          ctx.closePath();
          ctx.fillStyle=wasLight
            ?`rgba(246,246,244,${(s.op*fade*.82).toFixed(3)})`
            :`rgba(8,8,12,${(s.op*fade*.84).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle=wasLight
            ?`rgba(9,9,12,${(fade*.35).toFixed(3)})`
            :`rgba(196,181,253,${(fade*.55).toFixed(3)})`;
          ctx.lineWidth=.9;
          ctx.stroke();
          ctx.restore();
        });
      }

      if(p<1){shatterRaf=requestAnimationFrame(draw)}
      else{ctx.clearRect(0,0,W,H);sCanvas.style.display='none';shatterRaf=0}
    };
    draw(t0);
    shatterRaf=requestAnimationFrame(draw);
  };

  /* ---------------------------------------------------------------------
     3. 60FPS SPRING-LAG CURSOR & 3D TACTILE SURFACES
     --------------------------------------------------------------------- */
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const cur=$('#cur');
  if(cur&&fine&&!reduce){
    let x=-100,y=-100,tx=-100,ty=-100,shown=false;
    const lbl=$('span',cur);
    const syncCur=target=>{
      const el=target&&target.closest?target.closest('[data-cur]'):null;
      if(el){
        cur.classList.remove('hide-dot');
        cur.classList.add('pill');
        if(lbl)lbl.textContent=el.dataset.cur;
      }else{
        cur.classList.remove('pill');
        if(lbl)lbl.textContent='';
        const overCtrl=!!(target&&target.closest&&target.closest('a,button,input,dialog'));
        cur.classList.toggle('hide-dot',overCtrl);
      }
    };
    addEventListener('pointermove',e=>{
      tx=e.clientX;ty=e.clientY;
      if(!shown){x=tx;y=ty;shown=true;cur.classList.add('vis')}
      syncCur(e.target);
    },{passive:true});
    addEventListener('scroll',()=>{
      if(!shown)return;
      syncCur(document.elementFromPoint(tx,ty));
    },{passive:true});
    document.addEventListener('pointerleave',()=>{shown=false;cur.classList.remove('vis')});
    const tick=()=>{
      x+=(tx-x)*.18;y+=(ty-y)*.18;
      cur.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    $$('.flag-stage').forEach(st=>{
      st.addEventListener('pointermove',e=>{
        const r=st.getBoundingClientRect();
        st.style.setProperty('--sx',(e.clientX-r.left).toFixed(0)+'px');
        st.style.setProperty('--sy',(e.clientY-r.top).toFixed(0)+'px');
        st.style.setProperty('--spot','1');
      });
      st.addEventListener('pointerleave',()=>{st.style.setProperty('--spot','0')});
    });

    $$('.duo-frame').forEach(fr=>{
      let rx=0,ry=0,trx=0,try_=0,raf=0;
      const stepTilt=()=>{
        rx+=(trx-rx)*.12;
        ry+=(try_-ry)*.12;
        fr.style.setProperty('--rx',rx.toFixed(2)+'deg');
        fr.style.setProperty('--ry',ry.toFixed(2)+'deg');
        if(Math.abs(trx-rx)+Math.abs(try_-ry)>.025){
          raf=requestAnimationFrame(stepTilt);
        }else{
          rx=trx;ry=try_;
          fr.style.setProperty('--rx',rx.toFixed(2)+'deg');
          fr.style.setProperty('--ry',ry.toFixed(2)+'deg');
          raf=0;
        }
      };
      const wake=()=>{if(!raf)raf=requestAnimationFrame(stepTilt)};
      fr.addEventListener('pointermove',e=>{
        const r=fr.getBoundingClientRect();
        const nx=(e.clientX-r.left)/r.width-.5;
        const ny=(e.clientY-r.top)/r.height-.5;
        trx=-ny*5.5;try_=nx*6.5;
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

  /* ---------------------------------------------------------------------
     4. SCROLL-LINKED SCALE, HERO DRIFT & DEPTH PARALLAX
     --------------------------------------------------------------------- */
  if(!reduce){
    const heroH1=$('.hero h1');
    const scEls=$$('[data-scroll-scale]');
    const parEls=$$('[data-par]');
    let raf=0;
    const updateScroll=()=>{
      raf=0;
      const vh=innerHeight||900;
      if(heroH1){
        const hy=clamp(scrollY,0,vh*.85);
        if(hy>2){
          const p=hy/(vh*.85);
          heroH1.style.transform=`translate3d(0,${(p*22).toFixed(1)}px,0)`;
          heroH1.style.opacity=(1-p*.34).toFixed(3);
        }else{
          heroH1.style.transform='';
          heroH1.style.opacity='';
        }
      }
      scEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const p=clamp(1-(r.top/(vh*.9)),0,1);
        const sc=.96+p*.04;
        el.style.setProperty('--sc',sc.toFixed(4));
      });
      parEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const mid=(r.top+r.height/2-vh/2)/vh;
        const spd=parseFloat(el.dataset.par)||18;
        el.style.setProperty('--py',(mid*spd).toFixed(1)+'px');
      });
    };
    const req=()=>{if(!raf)raf=requestAnimationFrame(updateScroll)};
    addEventListener('scroll',req,{passive:true});
    addEventListener('resize',req);
    updateScroll();
  }
})();
