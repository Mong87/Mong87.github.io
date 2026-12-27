/* js/atmosphere.js: Procedural Soul Society Arc Negacion (反膜) Golden Light Pillar, Garganta Rift,
   3D-Tilting Kyoka Suigetsu Mirror Facets, Interactive Water Ripples, Clean Shatter Transition,
   and 60fps Spring-Lerp Tactile Surfaces (ZERO AI wallpapers!) */
(()=>{
  /* ---------------------------------------------------------------------
     1. PROCEDURAL NEGACION LIGHT SHAFT, GARGANTA RIFT & KYOKA SUIGETSU SHARDS
     --------------------------------------------------------------------- */
  const initSoulSocietyCanvas=canvas=>{
    if(!canvas||reduce)return;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const isHero=canvas.dataset.scene==='hero';
    let w=0,h=0,visible=true;
    let mx=0,tmx=0;

    const resize=()=>{
      const dpr=Math.min(1.5,devicePixelRatio||1);
      w=Math.max(1,Math.floor(canvas.clientWidth));
      h=Math.max(1,Math.floor(canvas.clientHeight));
      canvas.width=Math.floor(w*dpr);
      canvas.height=Math.floor(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    resize();addEventListener('resize',resize);

    /* Ascending 3D-tilting Kyoka Suigetsu crystal mirror facets & pale-gold Negacion motes */
    const N=isHero?26:16;
    const pts=Array.from({length:N},(_,i)=>({
      rx:.56+Math.random()*.36,
      y:Math.random()*h,
      vy:-(.22+Math.random()*.42),
      vx:(Math.random()-.5)*.10,
      sz:2.0+Math.random()*4.6,
      a:.22+Math.random()*.46,
      rot:Math.random()*Math.PI*2,
      vr:(Math.random()-.5)*.012,
      tilt:Math.random()*Math.PI*2,
      vt:.010+Math.random()*.014,
      kind:i%3===0?'shard':'mote',
      ph:Math.random()*Math.PI*2
    }));

    /* Interactive Suigetsu mirror-water click ripples */
    const ripples=[];
    const parent=canvas.parentElement;
    if(parent){
      parent.addEventListener('pointermove',e=>{
        const r=canvas.getBoundingClientRect();
        tmx=((e.clientX-r.left)/Math.max(1,r.width)-.5)*28;
      },{passive:true});
      parent.addEventListener('pointerleave',()=>{tmx=0});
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
        mx+=(tmx-mx)*.06;

        /* Center axis of the iconic Negacion celestial pillar descending onto Sokyoku Hill */
        const bx=(w>780?w*.74:w*.66)+mx*.45;
        const bw=Math.min(280,Math.max(120,w*(isHero?.20:.15)));

        /* A. Volumetric Negacion (反膜) Vertical Light Shaft + Shimmering Light Curtains */
        ctx.save();
        const outerG=ctx.createLinearGradient(bx-bw*1.35,0,bx+bw*1.35,0);
        if(light){
          outerG.addColorStop(0,'rgba(181,137,39,0)');
          outerG.addColorStop(.5,'rgba(181,137,39,.10)');
          outerG.addColorStop(1,'rgba(181,137,39,0)');
        }else{
          outerG.addColorStop(0,'rgba(223,194,120,0)');
          outerG.addColorStop(.26,'rgba(223,194,120,.055)');
          outerG.addColorStop(.5,'rgba(243,223,168,.155)');
          outerG.addColorStop(.74,'rgba(223,194,120,.055)');
          outerG.addColorStop(1,'rgba(223,194,120,0)');
        }
        ctx.fillStyle=outerG;
        ctx.fillRect(bx-bw*1.35,0,bw*2.7,h);

        /* Inner sharp core Negacion beam with crisp vertical edges (Episode 62 pillar) */
        const pulse=.92+.08*Math.sin(t*1.2);
        const coreW=bw*.56*pulse;
        const coreG=ctx.createLinearGradient(bx-coreW,0,bx+coreW,0);
        if(light){
          coreG.addColorStop(0,'rgba(181,137,39,0)');
          coreG.addColorStop(.14,'rgba(181,137,39,.14)');
          coreG.addColorStop(.5,'rgba(255,250,235,.32)');
          coreG.addColorStop(.86,'rgba(181,137,39,.14)');
          coreG.addColorStop(1,'rgba(181,137,39,0)');
        }else{
          coreG.addColorStop(0,'rgba(223,194,120,0)');
          coreG.addColorStop(.12,'rgba(223,194,120,.16)');
          coreG.addColorStop(.5,'rgba(255,249,232,.26)');
          coreG.addColorStop(.88,'rgba(223,194,120,.16)');
          coreG.addColorStop(1,'rgba(223,194,120,0)');
        }
        ctx.fillStyle=coreG;
        ctx.fillRect(bx-coreW,0,coreW*2,h);

        /* Razor vertical pillar boundary hairlines (exact Negacion light membrane edges!) */
        const edgeOp=light?.18:.24;
        ctx.strokeStyle=`rgba(223,194,120,${(edgeOp*pulse).toFixed(3)})`;
        ctx.lineWidth=.85;
        [-coreW*.86,coreW*.86].forEach(off=>{
          ctx.beginPath();
          ctx.moveTo(bx+off,0);
          ctx.lineTo(bx+off,h);
          ctx.stroke();
        });

        /* Subtle internal vertical light striations drifting upward inside the pillar */
        for(let k=0;k<5;k++){
          const sx=bx+(k-2)*coreW*.34+Math.sin(t*.4+k*1.7)*6;
          const op=(light?.06:.11)*(.6+.4*Math.sin(t*.9+k*2.1));
          ctx.strokeStyle=`rgba(255,248,228,${op.toFixed(3)})`;
          ctx.lineWidth=1;
          ctx.beginPath();
          ctx.moveTo(sx,0);
          ctx.lineTo(sx,h);
          ctx.stroke();
        }

        /* B. Sleek Celestial Garganta Sky Aperture at top of the Negacion beam (Hero scene) */
        if(isHero){
          const slitW=coreW*1.85;
          ctx.save();
          ctx.translate(bx,4);
          ctx.scale(1,.14);
          const ag=ctx.createRadialGradient(0,0,slitW*.08,0,0,slitW);
          ag.addColorStop(0,light?'rgba(181,137,39,.48)':'rgba(255,250,235,.72)');
          ag.addColorStop(.45,light?'rgba(181,137,39,.18)':'rgba(223,194,120,.28)');
          ag.addColorStop(1,'rgba(223,194,120,0)');
          ctx.fillStyle=ag;
          ctx.beginPath();
          ctx.arc(0,0,slitW,0,Math.PI*2);
          ctx.fill();
          ctx.restore();

          /* Razor hairline fracture across the sky aperture */
          ctx.save();
          ctx.strokeStyle=light?'rgba(154,116,32,.36)':'rgba(243,223,168,.52)';
          ctx.lineWidth=.9;
          ctx.beginPath();
          ctx.moveTo(bx-slitW*.88,2);
          ctx.lineTo(bx-slitW*.22,6);
          ctx.lineTo(bx+slitW*.18,3);
          ctx.lineTo(bx+slitW*.88,2);
          ctx.stroke();
          ctx.restore();
        }

        /* C. Seamlessly Feathered Horizon Pool Reflection beneath Sokyoku Hill */
        const poolY=h*.86;
        ctx.save();
        ctx.translate(bx,poolY);
        ctx.scale(1.55,.26);
        const poolG=ctx.createRadialGradient(0,0,6,0,0,bw*1.05);
        poolG.addColorStop(0,light?'rgba(181,137,39,.16)':'rgba(243,223,168,.22)');
        poolG.addColorStop(.52,light?'rgba(181,137,39,.05)':'rgba(223,194,120,.07)');
        poolG.addColorStop(1,'rgba(223,194,120,0)');
        ctx.fillStyle=poolG;
        ctx.beginPath();
        ctx.arc(0,0,bw*1.05,0,Math.PI*2);
        ctx.fill();
        ctx.restore();
        ctx.restore();

        /* D. Interactive Suigetsu Concentric Mirror-Water Ripples */
        for(let i=ripples.length-1;i>=0;i--){
          const rp=ripples[i],age=(now-rp.t0)/1100;
          if(age>=1){ripples.splice(i,1);continue}
          const ease=1-Math.pow(1-age,2.2);
          for(let ring=0;ring<2;ring++){
            const ra=Math.max(0,age-ring*.14);
            if(ra<=0||ra>=1)continue;
            const rad=12+ease*150-ring*24;
            if(rad<=0)continue;
            const op=(1-ra)*(ring===0?.50:.22);
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(rp.x,rp.y,rad,rad*.40,0,0,Math.PI*2);
            ctx.strokeStyle=light?`rgba(154,116,32,${op.toFixed(3)})`:`rgba(243,223,168,${op.toFixed(3)})`;
            ctx.lineWidth=ring===0?1.15:.75;
            ctx.stroke();
            ctx.restore();
          }
        }

        /* E. Ascending 3D Kyoka Suigetsu Crystal Mirror Facets & Light Motes */
        for(let i=0;i<N;i++){
          const p=pts[i];
          p.y+=p.vy;
          p.rot+=p.vr;
          p.tilt+=p.vt;
          if(p.y<-24){p.y=h+18;p.rx=.56+Math.random()*.36}
          const px=p.rx*w+Math.sin(t*.65+p.ph)*14+mx*.22;

          const edgeFade=Math.min(1,p.y/90,(h-p.y)/90);
          const alpha=Math.max(0,p.a*edgeFade*(light?.52:1));
          ctx.save();
          ctx.translate(px,p.y);
          ctx.rotate(p.rot);
          if(p.kind==='shard'){
            const sx=Math.max(.22,Math.abs(Math.cos(p.tilt)));
            ctx.scale(sx,1);
            ctx.beginPath();
            ctx.moveTo(0,-p.sz*2.1);
            ctx.lineTo(p.sz*.88,-p.sz*.15);
            ctx.lineTo(p.sz*.16,p.sz*1.85);
            ctx.lineTo(-p.sz*.78,p.sz*.25);
            ctx.closePath();
            const g=ctx.createLinearGradient(-p.sz,-p.sz*2,p.sz,p.sz*2);
            if(light){
              g.addColorStop(0,`rgba(255,255,255,${(alpha*.88).toFixed(3)})`);
              g.addColorStop(1,`rgba(154,116,32,${(alpha*.28).toFixed(3)})`);
            }else{
              g.addColorStop(0,`rgba(255,251,238,${(alpha*.62).toFixed(3)})`);
              g.addColorStop(.5,`rgba(223,194,120,${(alpha*.32).toFixed(3)})`);
              g.addColorStop(1,`rgba(14,18,28,${(alpha*.40).toFixed(3)})`);
            }
            ctx.fillStyle=g;
            ctx.fill();
            ctx.strokeStyle=light?`rgba(154,116,32,${(alpha*.55).toFixed(3)})`:`rgba(245,246,250,${(alpha*.82).toFixed(3)})`;
            ctx.lineWidth=.75;
            ctx.stroke();
          }else{
            ctx.fillStyle=light?`rgba(154,116,32,${(alpha*.75).toFixed(3)})`:`rgba(243,223,168,${(alpha*.88).toFixed(3)})`;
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
  $$('.motes-canvas').forEach(initSoulSocietyCanvas);

  /* ---------------------------------------------------------------------
     2. CLEAN KYOKA SUIGETSU MIRROR-GLASS FRACTURE REALITY SWITCH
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
          gold:Math.random()>.76,
          op:.44+Math.random()*.28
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
        ctx.fillStyle=wasLight?`rgba(245,244,240,${(kp*.18).toFixed(3)})`:`rgba(223,194,120,${(kp*.12).toFixed(3)})`;
        ctx.fillRect(0,0,W,H);
        ctx.strokeStyle=wasLight?'rgba(10,12,18,.88)':'rgba(245,246,250,.96)';
        ctx.shadowColor=wasLight?'rgba(154,116,32,.50)':'rgba(223,194,120,.90)';
        ctx.shadowBlur=14;
        ctx.lineWidth=1.55;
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
          if(s.gold){
            ctx.fillStyle=`rgba(223,194,120,${(s.op*fade*.42).toFixed(3)})`;
          }else{
            ctx.fillStyle=wasLight
              ?`rgba(245,244,240,${(s.op*fade*.84).toFixed(3)})`
              :`rgba(10,12,18,${(s.op*fade*.86).toFixed(3)})`;
          }
          ctx.fill();
          ctx.strokeStyle=wasLight
            ?`rgba(154,116,32,${(fade*.70).toFixed(3)})`
            :`rgba(243,223,168,${(fade*.78).toFixed(3)})`;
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

    $$('.btn-captain').forEach(btn=>{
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
