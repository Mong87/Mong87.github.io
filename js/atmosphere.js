/* js/atmosphere.js: Refined Kyoka Suigetsu 3D-tilting Mirror Shards, Mirror-Water Ripples,
   Clean Glass-Fracture Theme Transition, 60fps Spring-Lerp Cursor & 3D Tactile Surfaces */
(()=>{
  /* ---------------------------------------------------------------------
     1. QUIET DRIFTING KYOKA SUIGETSU MIRROR SHARDS & WATER RIPPLES
     --------------------------------------------------------------------- */
  const initMotes=canvas=>{
    if(!canvas||reduce)return;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    let w=0,h=0,visible=true;
    const resize=()=>{
      const dpr=Math.min(1.5,devicePixelRatio||1);
      w=Math.max(1,Math.floor(canvas.clientWidth));
      h=Math.max(1,Math.floor(canvas.clientHeight));
      canvas.width=Math.floor(w*dpr);
      canvas.height=Math.floor(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    resize();addEventListener('resize',resize);

    const N=16;
    const pts=Array.from({length:N},(_,i)=>({
      x:w*(.38+Math.random()*.60),
      y:Math.random()*h,
      vy:-(.16+Math.random()*.32),
      vx:(Math.random()-.5)*.10,
      sz:2.2+Math.random()*4.4,
      a:.22+Math.random()*.40,
      rot:Math.random()*Math.PI*2,
      vr:(Math.random()-.5)*.010,
      tilt:Math.random()*Math.PI*2,
      vt:.009+Math.random()*.012,
      kind:i%2===0?'shard':'mote',
      ph:Math.random()*Math.PI*2
    }));

    const ripples=[];
    const parent=canvas.parentElement;
    if(parent){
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
        const t=now*.001;

        for(let i=ripples.length-1;i>=0;i--){
          const rp=ripples[i],age=(now-rp.t0)/1050;
          if(age>=1){ripples.splice(i,1);continue}
          const ease=1-Math.pow(1-age,2.2);
          for(let ring=0;ring<2;ring++){
            const ra=Math.max(0,age-ring*.14);
            if(ra<=0||ra>=1)continue;
            const rad=12+ease*140-ring*22;
            if(rad<=0)continue;
            const op=(1-ra)*(ring===0?.44:.20);
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(rp.x,rp.y,rad,rad*.44,0,0,Math.PI*2);
            ctx.strokeStyle=light?`rgba(109,40,217,${op.toFixed(3)})`:`rgba(196,181,253,${op.toFixed(3)})`;
            ctx.lineWidth=ring===0?1.1:.7;
            ctx.stroke();
            ctx.restore();
          }
        }

        for(let i=0;i<N;i++){
          const p=pts[i];
          p.y+=p.vy;
          p.x+=p.vx+Math.sin(t*.6+p.ph)*.12;
          p.rot+=p.vr;
          p.tilt+=p.vt;
          if(p.y<-28){p.y=h+22;p.x=w*(.38+Math.random()*.60)}
          if(p.x<-24)p.x=w+20;
          if(p.x>w+24)p.x=-20;

          const edgeFade=Math.min(1,p.y/90,(h-p.y)/90);
          const alpha=Math.max(0,p.a*edgeFade*(light?.48:1));
          ctx.save();
          ctx.translate(p.x,p.y);
          ctx.rotate(p.rot);
          if(p.kind==='shard'){
            const sx=Math.max(.24,Math.abs(Math.cos(p.tilt)));
            ctx.scale(sx,1);
            ctx.beginPath();
            ctx.moveTo(0,-p.sz*2.1);
            ctx.lineTo(p.sz*.88,-p.sz*.2);
            ctx.lineTo(p.sz*.18,p.sz*1.9);
            ctx.lineTo(-p.sz*.8,p.sz*.25);
            ctx.closePath();
            const g=ctx.createLinearGradient(-p.sz,-p.sz*2,p.sz,p.sz*2);
            if(light){
              g.addColorStop(0,`rgba(255,255,255,${(alpha*.85).toFixed(3)})`);
              g.addColorStop(1,`rgba(109,40,217,${(alpha*.28).toFixed(3)})`);
            }else{
              g.addColorStop(0,`rgba(245,245,247,${(alpha*.56).toFixed(3)})`);
              g.addColorStop(.55,`rgba(139,92,246,${(alpha*.30).toFixed(3)})`);
              g.addColorStop(1,`rgba(5,5,7,${(alpha*.45).toFixed(3)})`);
            }
            ctx.fillStyle=g;
            ctx.fill();
            ctx.strokeStyle=light?`rgba(109,40,217,${(alpha*.50).toFixed(3)})`:`rgba(245,245,247,${(alpha*.78).toFixed(3)})`;
            ctx.lineWidth=.75;
            ctx.stroke();
          }else{
            ctx.fillStyle=light?`rgba(109,40,217,${(alpha*.7).toFixed(3)})`:`rgba(196,181,253,${(alpha*.85).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(0,0,p.sz*.42,0,Math.PI*2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  $$('.motes-canvas').forEach(initMotes);

  /* ---------------------------------------------------------------------
     2. CLEAN KYOKA SUIGETSU MIRROR-GLASS FRACTURE TRANSITION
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

    const cx=ox??W*.85,cy=oy??44;
    const maxR=Math.hypot(W,H)*1.06;
    const rays=12;
    const angles=Array.from({length:rays},(_,i)=>(i/rays)*Math.PI*2+(Math.random()-.5)*.20).sort((a,b)=>a-b);

    const shards=[];
    for(let i=0;i<rays;i++){
      const a1=angles[i],a2=angles[(i+1)%rays];
      const rings=[0,maxR*.20,maxR*.48,maxR*.80,maxR*1.08];
      for(let k=0;k<rings.length-1;k++){
        const r0=rings[k]*(.84+Math.random()*.24);
        const r1=rings[k+1]*(.86+Math.random()*.22);
        const pts=[
          [cx+Math.cos(a1)*r0,cy+Math.sin(a1)*r0],
          [cx+Math.cos(a1)*r1,cy+Math.sin(a1)*r1],
          [cx+Math.cos(a2)*r1,cy+Math.sin(a2)*r1],
          ...(k>0?[[cx+Math.cos(a2)*r0,cy+Math.sin(a2)*r0]]:[])
        ];
        const mx0=pts.reduce((s,p)=>s+p[0],0)/pts.length;
        const my0=pts.reduce((s,p)=>s+p[1],0)/pts.length;
        const da=Math.atan2(my0-cy,mx0-cx);
        const spd=140+Math.random()*240+k*60;
        shards.push({
          pts:pts.map(p=>[p[0]-mx0,p[1]-my0]),
          x:mx0,y:my0,
          vx:Math.cos(da)*spd,
          vy:Math.sin(da)*spd+110,
          vr:(Math.random()-.5)*1.4,
          op:.46+Math.random()*.28
        });
      }
    }

    const t0=performance.now(),crackMs=165,dur=840;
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
        const kp=clamp(Math.max(.22,dt/crackMs),0,1);
        ctx.save();
        ctx.fillStyle=wasLight?`rgba(245,244,248,${(kp*.16).toFixed(3)})`:`rgba(139,92,246,${(kp*.14).toFixed(3)})`;
        ctx.fillRect(0,0,W,H);
        ctx.strokeStyle=wasLight?'rgba(109,40,217,.90)':'rgba(245,245,247,.95)';
        ctx.shadowColor=wasLight?'rgba(109,40,217,.60)':'rgba(139,92,246,.95)';
        ctx.shadowBlur=14;
        ctx.lineWidth=1.6;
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
        const fade=1-Math.pow(sp,1.25);
        shards.forEach(s=>{
          const x=s.x+s.vx*ease*.50;
          const y=s.y+s.vy*ease*.54+260*ease*ease;
          const rot=s.vr*ease;
          ctx.save();
          ctx.translate(x,y);
          ctx.rotate(rot);
          ctx.beginPath();
          s.pts.forEach(([px,py],idx)=>idx?ctx.lineTo(px,py):ctx.moveTo(px,py));
          ctx.closePath();
          ctx.fillStyle=wasLight
            ?`rgba(245,244,248,${(s.op*fade*.82).toFixed(3)})`
            :`rgba(10,9,15,${(s.op*fade*.86).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle=wasLight
            ?`rgba(109,40,217,${(fade*.72).toFixed(3)})`
            :`rgba(196,181,253,${(fade*.82).toFixed(3)})`;
          ctx.lineWidth=1.0;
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

    $$('.btn-bankai').forEach(btn=>{
      let bx=0,by=0,tbx=0,tby=0,raf=0;
      const stepBtn=()=>{
        bx+=(tbx-bx)*.16;by+=(tby-by)*.16;
        btn.style.transform=`translate3d(${bx.toFixed(2)}px,${by.toFixed(2)}px,0)`;
        if(Math.abs(tbx-bx)+Math.abs(tby-by)>.05){
          raf=requestAnimationFrame(stepBtn);
        }else{
          bx=tbx;by=tby;
          btn.style.transform=(bx===0&&by===0)?'':`translate3d(${bx.toFixed(2)}px,${by.toFixed(2)}px,0)`;
          raf=0;
        }
      };
      const wake=()=>{if(!raf)raf=requestAnimationFrame(stepBtn)};
      btn.addEventListener('pointermove',e=>{
        const r=btn.getBoundingClientRect();
        tbx=((e.clientX-r.left)/r.width-.5)*8;
        tby=((e.clientY-r.top)/r.height-.5)*6-1;
        wake();
      },{passive:true});
      btn.addEventListener('pointerleave',()=>{tbx=0;tby=0;wake()});
    });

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
        trx=-ny*6.5;try_=nx*7.5;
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
          heroH1.style.transform=`translate3d(0,${(p*20).toFixed(1)}px,0)`;
          heroH1.style.opacity=(1-p*.32).toFixed(3);
        }else{
          heroH1.style.transform='';
          heroH1.style.opacity='';
        }
      }
      scEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const p=clamp(1-(r.top/(vh*.9)),0,1);
        const sc=.95+p*.05;
        el.style.setProperty('--sc',sc.toFixed(4));
      });
      parEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const mid=(r.top+r.height/2-vh/2)/vh;
        const spd=parseFloat(el.dataset.par)||20;
        el.style.setProperty('--py',(mid*spd).toFixed(1)+'px');
      });
    };
    const req=()=>{if(!raf)raf=requestAnimationFrame(updateScroll)};
    addEventListener('scroll',req,{passive:true});
    addEventListener('resize',req);
    updateScroll();
  }
})();
