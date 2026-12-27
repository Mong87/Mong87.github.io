/* js/atmosphere.js: Malevolent Shrine Scorched Shibuya Ash & Embers, Interactive Dismantle (解) Slash Cuts,
   Fullscreen Cleave & Dismantle (解・捌) Domain Reality Transition, and 60fps Spring-Lerp Surfaces */
(()=>{
  /* ---------------------------------------------------------------------
     1. SHIBUYA SCORCHED ASH, SMOLDERING EMBERS & INTERACTIVE DISMANTLE SLASHES
     --------------------------------------------------------------------- */
  const initShrineAtmosphere=canvas=>{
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

    /* Delicate drifting Shibuya ash flakes & subtle rising crimson cinders */
    const N=22;
    const pts=Array.from({length:N},(_,i)=>({
      x:w*(.35+Math.random()*.64),
      y:Math.random()*h,
      vy:i%3===0?-(.22+Math.random()*.38):(.10+Math.random()*.20),
      vx:(Math.random()-.5)*.22,
      sz:1.2+Math.random()*2.6,
      a:.22+Math.random()*.42,
      rot:Math.random()*Math.PI*2,
      vr:(Math.random()-.5)*.014,
      ember:i%3===0,
      ph:Math.random()*Math.PI*2
    }));

    /* Razor-sharp Dismantle (解) slash arcs triggered on click or quiet ambient intervals */
    const slashes=[];
    const spawnSlash=(x,y,ambient=false)=>{
      const ang=(-0.55+(Math.random()-.5)*.85);
      const len=ambient?(110+Math.random()*160):(170+Math.random()*190);
      slashes.push({x,y,ang,len,t0:performance.now(),dur:ambient?560:460,ambient});
    };

    const parent=canvas.parentElement;
    if(parent){
      parent.addEventListener('pointerdown',e=>{
        if(e.target.closest('a,button,input'))return;
        const r=canvas.getBoundingClientRect();
        spawnSlash(e.clientX-r.left,e.clientY-r.top,false);
      },{passive:true});
    }

    let nextAmbient=performance.now()+3400;

    if('IntersectionObserver' in window){
      new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:0}).observe(canvas);
    }

    const tick=now=>{
      if(visible){
        ctx.clearRect(0,0,w,h);
        const light=root.dataset.theme==='light';
        const t=now*.001;

        if(now>=nextAmbient&&w>640){
          nextAmbient=now+4200+Math.random()*3200;
          spawnSlash(w*(.54+Math.random()*.36),h*(.22+Math.random()*.52),true);
        }

        /* Render incandescent Dismantle (解) razor slash cuts */
        for(let i=slashes.length-1;i>=0;i--){
          const sl=slashes[i];
          const age=(now-sl.t0)/sl.dur;
          if(age>=1){slashes.splice(i,1);continue}
          const grow=Math.min(1,age/.26);
          const fade=age<.26?1:1-Math.pow((age-.26)/.74,1.35);
          const half=sl.len*.5*grow;
          const dx=Math.cos(sl.ang)*half,dy=Math.sin(sl.ang)*half;
          const op=fade*(sl.ambient?.52:.92);

          ctx.save();
          ctx.translate(sl.x,sl.y);
          ctx.beginPath();
          ctx.moveTo(-dx,-dy);
          ctx.lineTo(dx,dy);
          ctx.strokeStyle=light?`rgba(185,28,28,${(op*.75).toFixed(3)})`:`rgba(220,38,38,${(op*.88).toFixed(3)})`;
          ctx.shadowColor=light?'rgba(185,28,28,.45)':'rgba(239,68,68,.95)';
          ctx.shadowBlur=sl.ambient?10:16;
          ctx.lineWidth=sl.ambient?1.4:2.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(-dx*.82,-dy*.82);
          ctx.lineTo(dx*.82,dy*.82);
          ctx.strokeStyle=light?`rgba(255,255,255,${(op*.75).toFixed(3)})`:`rgba(255,244,240,${(op*.92).toFixed(3)})`;
          ctx.shadowBlur=0;
          ctx.lineWidth=.85;
          ctx.stroke();
          ctx.restore();
        }

        /* Render drifting Shibuya ash & smoldering crimson embers */
        for(let i=0;i<N;i++){
          const p=pts[i];
          p.y+=p.vy;
          p.x+=p.vx+Math.sin(t*.65+p.ph)*.15;
          p.rot+=p.vr;
          if(p.vy<0&&p.y<-18){p.y=h+14;p.x=w*(.36+Math.random()*.62)}
          if(p.vy>0&&p.y>h+18){p.y=-14;p.x=w*(.36+Math.random()*.62)}
          if(p.x<-18)p.x=w+14;
          if(p.x>w+18)p.x=-14;

          const edgeFade=Math.min(1,p.y/80,(h-p.y)/80);
          const alpha=Math.max(0,p.a*edgeFade*(light?.42:1));
          ctx.save();
          ctx.translate(p.x,p.y);
          ctx.rotate(p.rot);
          if(p.ember){
            ctx.shadowColor='rgba(220,38,38,.9)';
            ctx.shadowBlur=8;
            ctx.fillStyle=light?`rgba(185,28,28,${alpha.toFixed(3)})`:`rgba(239,68,68,${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(0,0,p.sz*.6,0,Math.PI*2);
            ctx.fill();
          }else{
            ctx.fillStyle=light?`rgba(40,30,30,${(alpha*.5).toFixed(3)})`:`rgba(242,236,228,${(alpha*.48).toFixed(3)})`;
            ctx.fillRect(-p.sz*.8,-p.sz*.35,p.sz*1.6,p.sz*.7);
          }
          ctx.restore();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  $$('.motes-canvas').forEach(initShrineAtmosphere);

  /* ---------------------------------------------------------------------
     2. FULLSCREEN CLEAVE & DISMANTLE (解・捌) MULTI-SLASH REALITY SWITCH
     --------------------------------------------------------------------- */
  const sCanvas=$('#shatter-fx');
  let slashRaf=0;
  window.triggerDomainSlash=(ox,oy,onFlip)=>{
    if(!sCanvas||reduce){if(onFlip)onFlip();return}
    const ctx=sCanvas.getContext('2d');
    if(!ctx){if(onFlip)onFlip();return}
    cancelAnimationFrame(slashRaf);

    const wasLight=root.dataset.theme==='light';
    const dpr=Math.min(1.5,devicePixelRatio||1);
    const W=innerWidth,H=innerHeight;
    sCanvas.style.display='block';
    sCanvas.width=Math.floor(W*dpr);
    sCanvas.height=Math.floor(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);

    const cx=ox??W*.5,cy=oy??H*.5;
    const diag=Math.hypot(W,H)*1.12;
    /* 6 crisp intersecting Cleave & Dismantle blade trajectories */
    const cuts=[
      {x:W*.46,y:H*.48,ang:-0.42,delay:0,w:3.2},
      {x:W*.54,y:H*.52,ang:0.34,delay:36,w:2.6},
      {x:cx,y:cy,ang:-0.78,delay:68,w:2.2},
      {x:W*.32,y:H*.66,ang:-0.26,delay:92,w:2.4},
      {x:W*.68,y:H*.32,ang:0.62,delay:118,w:2.0},
      {x:W*.50,y:H*.50,ang:-0.14,delay:145,w:2.8}
    ];

    const sparks=Array.from({length:28},()=>{
      const a=Math.random()*Math.PI*2;
      const spd=180+Math.random()*360;
      return {
        x:W*(.2+Math.random()*.6),y:H*(.2+Math.random()*.6),
        vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,
        sz:1.4+Math.random()*2.2
      };
    });

    const t0=performance.now(),flipMs=210,dur=660;
    let flipped=false;
    const draw=now=>{
      const dt=Math.max(0,now-t0);
      const p=clamp(dt/dur,0,1);
      ctx.clearRect(0,0,W,H);

      if(!flipped&&dt>=flipMs){
        flipped=true;
        if(onFlip)onFlip();
      }

      /* Brief crimson-obsidian domain flash around the peak cut */
      const flash=dt<flipMs?clamp(dt/flipMs,0,1)*.26:Math.max(0,1-(dt-flipMs)/240)*.24;
      if(flash>.005){
        ctx.fillStyle=wasLight?`rgba(18,12,13,${flash.toFixed(3)})`:`rgba(153,27,27,${flash.toFixed(3)})`;
        ctx.fillRect(0,0,W,H);
      }

      /* Draw each razor Cleave & Dismantle slash blade */
      cuts.forEach(c=>{
        const ldt=dt-c.delay;
        if(ldt<0)return;
        const lp=clamp(ldt/(dur-c.delay),0,1);
        const extend=Math.min(1,lp/.22);
        const fade=lp<.22?1:1-Math.pow((lp-.22)/.78,1.35);
        if(fade<=.01)return;
        const half=diag*.52*extend;
        const dx=Math.cos(c.ang)*half,dy=Math.sin(c.ang)*half;

        ctx.save();
        ctx.translate(c.x,c.y);
        ctx.beginPath();
        ctx.moveTo(-dx,-dy);
        ctx.lineTo(dx,dy);
        ctx.strokeStyle=`rgba(220,38,38,${(fade*.92).toFixed(3)})`;
        ctx.shadowColor='rgba(239,68,68,1)';
        ctx.shadowBlur=18;
        ctx.lineWidth=c.w*(0.6+0.6*fade);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-dx*.92,-dy*.92);
        ctx.lineTo(dx*.92,dy*.92);
        ctx.strokeStyle=`rgba(255,248,244,${(fade*.96).toFixed(3)})`;
        ctx.shadowBlur=0;
        ctx.lineWidth=Math.max(.9,c.w*.42);
        ctx.stroke();
        ctx.restore();
      });

      /* Flying crimson sparks post-cleave */
      if(dt>80){
        const sp=clamp((dt-80)/(dur-80),0,1);
        const sf=1-sp;
        sparks.forEach(s=>{
          const x=s.x+s.vx*sp*.42;
          const y=s.y+s.vy*sp*.42+90*sp*sp;
          ctx.fillStyle=`rgba(252,165,165,${(sf*.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x,y,s.sz*sf,0,Math.PI*2);
          ctx.fill();
        });
      }

      if(p<1){slashRaf=requestAnimationFrame(draw)}
      else{ctx.clearRect(0,0,W,H);sCanvas.style.display='none';slashRaf=0}
    };
    draw(t0);
    slashRaf=requestAnimationFrame(draw);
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

    $$('.btn-domain').forEach(btn=>{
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
