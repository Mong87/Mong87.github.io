/* js/atmosphere.js: Aizen Muken Reiatsu & Kyoka Suigetsu Water-Mirror WebGL2 Shader,
   rising obsidian-glass & Reiatsu motes, interactive Kyoka Suigetsu Shatter-Glass overlay,
   spring-lag interactive cursor, 3D tactile surfaces, and scroll-linked parallax choreography */
(()=>{
  /* ---------------------------------------------------------------------
     1. AIZEN MUKEN REIATSU × KYOKA SUIGETSU WATER-MIRROR SHADER
     --------------------------------------------------------------------- */
  const initCanvas=canvas=>{
    if(!canvas)return;
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'})
           ||canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});

    let mx=.5,my=.45,tmx=.5,tmy=.45;
    addEventListener('pointermove',e=>{
      tmx=e.clientX/Math.max(1,innerWidth);
      tmy=1-e.clientY/Math.max(1,innerHeight);
    },{passive:true});

    const getPalette=()=>{
      const light=root.dataset.theme==='light';
      return light
        ?{bg:[.949,.937,.969],c1:[.77,.68,.95],c2:[.86,.80,.97],c3:[.93,.85,.70],str:.72,caustic:.18}
        :{bg:[.020,.016,.039],c1:[.37,.12,.72],c2:[.68,.33,.98],c3:[.92,.77,.42],str:1.05,caustic:.36};
    };

    if(gl){
      const vs=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
      const fs=`
        precision mediump float;
        uniform vec2 u_res;
        uniform vec2 u_m;
        uniform float u_t;
        uniform float u_str;
        uniform float u_caustic;
        uniform vec3 u_bg;
        uniform vec3 u_c1;
        uniform vec3 u_c2;
        uniform vec3 u_c3;

        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
        float noise(vec2 p){
          vec2 i=floor(p),f=fract(p);
          vec2 u=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
        }
        float fbm(vec2 p){
          float v=0.,a=.5;
          for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.04+vec2(1.7,9.2);a*=.5;}
          return v;
        }
        void main(){
          vec2 uv=gl_FragCoord.xy/u_res;
          /* Upward Reiatsu spiritual pressure flow */
          vec2 p=vec2(uv.x*2.1,uv.y*2.05 - u_t*.085);
          float t=u_t*.16;
          vec2 q=vec2(fbm(p+vec2(t*.5,t*.85)),fbm(p+vec2(5.2-t*.4,1.3+t*.65)));
          float d=length(uv-u_m);
          float mPull=exp(-d*2.3)*.44;
          vec2 r=vec2(fbm(p+2.2*q+vec2(1.7,9.2)+t*.34),fbm(p+2.2*q+vec2(8.3,2.8)-t*.38));
          float f=fbm(p+1.95*r+mPull);

          /* Kyoka Suigetsu mirror-water specular caustic crest */
          float ridge=pow(max(0.,1.-abs(f-.56)*4.8),3.0);
          float glint=pow(max(0.,1.-abs(r.x-.52)*5.4),3.0);

          vec3 col=u_bg;
          col=mix(col,u_c1,smoothstep(.20,.82,f)*.64*u_str);
          col=mix(col,u_c2,smoothstep(.30,.88,q.x+mPull*.32)*.46*u_str);
          col=mix(col,u_c2*1.12,ridge*u_caustic);
          col=mix(col,u_c3,(glint*.34+smoothstep(.54,.94,r.y+mPull*.55)*.16)*u_str);

          /* Smooth vertical dissolve into page obsidian/porcelain ground */
          float fade=smoothstep(0.,.18,uv.y)*smoothstep(1.,.82,uv.y);
          col=mix(u_bg,col,fade);
          gl_FragColor=vec4(col,1.);
        }`;
      const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null};
      const vsh=compile(gl.VERTEX_SHADER,vs),fsh=compile(gl.FRAGMENT_SHADER,fs);
      if(vsh&&fsh){
        const prog=gl.createProgram();
        gl.attachShader(prog,vsh);gl.attachShader(prog,fsh);gl.linkProgram(prog);
        if(gl.getProgramParameter(prog,gl.LINK_STATUS)){
          gl.useProgram(prog);
          const buf=gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER,buf);
          gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
          const loc=gl.getAttribLocation(prog,'p');
          gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
          const U={
            res:gl.getUniformLocation(prog,'u_res'),
            m:gl.getUniformLocation(prog,'u_m'),
            t:gl.getUniformLocation(prog,'u_t'),
            str:gl.getUniformLocation(prog,'u_str'),
            caustic:gl.getUniformLocation(prog,'u_caustic'),
            bg:gl.getUniformLocation(prog,'u_bg'),
            c1:gl.getUniformLocation(prog,'u_c1'),
            c2:gl.getUniformLocation(prog,'u_c2'),
            c3:gl.getUniformLocation(prog,'u_c3')
          };
          const resize=()=>{
            const dpr=Math.min(1.5,devicePixelRatio||1);
            const w=Math.max(1,Math.floor(canvas.clientWidth*dpr*.65));
            const h=Math.max(1,Math.floor(canvas.clientHeight*dpr*.65));
            if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
          };
          resize();addEventListener('resize',resize);

          let visible=true;
          if('IntersectionObserver' in window){
            new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:0}).observe(canvas);
          }
          const t0=performance.now();
          const draw=now=>{
            if(visible){
              mx+=(tmx-mx)*.045;my+=(tmy-my)*.045;
              const P=getPalette();
              gl.uniform2f(U.res,canvas.width,canvas.height);
              gl.uniform2f(U.m,mx,my);
              gl.uniform1f(U.t,reduce?1.8:(now-t0)/1000);
              gl.uniform1f(U.str,P.str);
              gl.uniform1f(U.caustic,P.caustic);
              gl.uniform3fv(U.bg,P.bg);gl.uniform3fv(U.c1,P.c1);gl.uniform3fv(U.c2,P.c2);gl.uniform3fv(U.c3,P.c3);
              gl.drawArrays(gl.TRIANGLES,0,6);
            }
            if(!reduce)requestAnimationFrame(draw);
          };
          requestAnimationFrame(draw);
          window.addEventListener('themechange',()=>{if(reduce)requestAnimationFrame(draw)});
          return;
        }
      }
    }

    /* Silky Canvas 2D fallback (zero failure on software/headless GPUs) */
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const resize=()=>{
      canvas.width=Math.max(1,Math.floor(canvas.clientWidth*.5));
      canvas.height=Math.max(1,Math.floor(canvas.clientHeight*.5));
    };
    resize();addEventListener('resize',resize);
    const t0=performance.now();
    const draw2d=now=>{
      const w=canvas.width,h=canvas.height,t=reduce?1:(now-t0)*.00034;
      mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
      const light=root.dataset.theme==='light';
      ctx.fillStyle=light?'#F2EFF7':'#05040A';
      ctx.fillRect(0,0,w,h);
      const blobs=light
        ?[[.24+Math.sin(t)*.09,.30+Math.cos(t*.8)*.08,.56,'rgba(167,139,250,.26)'],[.76+Math.cos(t*.9)*.09,.38+Math.sin(t)*.09,.52,'rgba(196,181,253,.32)'],[mx,1-my,.45,'rgba(233,196,106,.22)']]
        :[[.24+Math.sin(t)*.10,.34+Math.cos(t*.8)*.09,.58,'rgba(139,60,245,.36)'],[.76+Math.cos(t*.9)*.09,.48+Math.sin(t)*.09,.54,'rgba(192,132,252,.26)'],[mx,1-my,.44,'rgba(233,196,106,.16)']];
      blobs.forEach(([bx,by,br,col])=>{
        const x=bx*w,y=by*h,r=Math.max(w,h)*br;
        const g=ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      });
      if(!reduce)requestAnimationFrame(draw2d);
    };
    requestAnimationFrame(draw2d);
    window.addEventListener('themechange',()=>{if(reduce)requestAnimationFrame(draw2d)});
  };

  $$('.atmo-canvas').forEach(initCanvas);

  /* ---------------------------------------------------------------------
     2. RISING REIATSU EMBERS & KYOKA SUIGETSU CRYSTAL SLIVERS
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

    const N=24;
    const pts=Array.from({length:N},(_,i)=>({
      x:Math.random()*w,
      y:Math.random()*h,
      vy:-(.22+Math.random()*.42),
      vx:(Math.random()-.5)*.14,
      sz:1.6+Math.random()*3.4,
      a:.20+Math.random()*.46,
      rot:Math.random()*Math.PI,
      vr:(Math.random()-.5)*.012,
      kind:i%5===0?'gold':i%3===0?'shard':'reiatsu',
      ph:Math.random()*Math.PI*2
    }));

    if('IntersectionObserver' in window){
      new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:0}).observe(canvas);
    }

    const tick=now=>{
      if(visible){
        ctx.clearRect(0,0,w,h);
        const light=root.dataset.theme==='light';
        const t=now*.001;
        for(let i=0;i<N;i++){
          const p=pts[i];
          p.y+=p.vy;
          p.x+=p.vx+Math.sin(t*.7+p.ph)*.14;
          p.rot+=p.vr;
          if(p.y<-20){p.y=h+18;p.x=Math.random()*w}
          if(p.x<-20)p.x=w+16;
          if(p.x>w+20)p.x=-16;

          const edgeFade=Math.min(1,p.y/90,(h-p.y)/90);
          const alpha=Math.max(0,p.a*edgeFade*(light?.55:1));
          ctx.save();
          ctx.translate(p.x,p.y);
          ctx.rotate(p.rot);
          if(p.kind==='shard'){
            /* Delicate mirror-glass sliver */
            ctx.beginPath();
            ctx.moveTo(0,-p.sz*2.1);
            ctx.lineTo(p.sz*.65,0);
            ctx.lineTo(0,p.sz*2.1);
            ctx.lineTo(-p.sz*.65,0);
            ctx.closePath();
            ctx.fillStyle=light?`rgba(109,40,217,${(alpha*.45).toFixed(3)})`:`rgba(216,180,254,${(alpha*.55).toFixed(3)})`;
            ctx.fill();
            ctx.strokeStyle=light?`rgba(109,40,217,${(alpha*.6).toFixed(3)})`:`rgba(243,240,250,${(alpha*.75).toFixed(3)})`;
            ctx.lineWidth=.7;
            ctx.stroke();
          }else{
            /* Soft glowing Reiatsu / Hogyoku spark */
            const col=p.kind==='gold'
              ?(light?`rgba(154,107,22,${alpha.toFixed(3)})`:`rgba(233,196,106,${alpha.toFixed(3)})`)
              :(light?`rgba(109,40,217,${alpha.toFixed(3)})`:`rgba(192,132,252,${alpha.toFixed(3)})`);
            ctx.fillStyle=col;
            ctx.beginPath();
            ctx.arc(0,0,p.sz*.62,0,Math.PI*2);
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
     3. INTERACTIVE "SHATTER, KYOKA SUIGETSU" MIRROR-GLASS FRACTURE FX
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
    const maxR=Math.hypot(W,H)*1.08;
    const rays=13;
    const angles=Array.from({length:rays},(_,i)=>(i/rays)*Math.PI*2+(Math.random()-.5)*.24).sort((a,b)=>a-b);

    /* Build crisp angular mirror shards tinted with the shattering reality */
    const shards=[];
    for(let i=0;i<rays;i++){
      const a1=angles[i],a2=angles[(i+1)%rays];
      const rings=[0,maxR*.18,maxR*.44,maxR*.76,maxR*1.08];
      for(let k=0;k<rings.length-1;k++){
        const r0=rings[k]*(.82+Math.random()*.28);
        const r1=rings[k+1]*(.85+Math.random()*.24);
        const pts=[
          [cx+Math.cos(a1)*r0,cy+Math.sin(a1)*r0],
          [cx+Math.cos(a1)*r1,cy+Math.sin(a1)*r1],
          [cx+Math.cos(a2)*r1,cy+Math.sin(a2)*r1],
          ...(k>0?[[cx+Math.cos(a2)*r0,cy+Math.sin(a2)*r0]]:[])
        ];
        const mx0=pts.reduce((s,p)=>s+p[0],0)/pts.length;
        const my0=pts.reduce((s,p)=>s+p[1],0)/pts.length;
        const da=Math.atan2(my0-cy,mx0-cx);
        const spd=120+Math.random()*260+k*65;
        shards.push({
          pts:pts.map(p=>[p[0]-mx0,p[1]-my0]),
          x:mx0,y:my0,
          vx:Math.cos(da)*spd,
          vy:Math.sin(da)*spd+110,
          vr:(Math.random()-.5)*1.55,
          tint:Math.random()>.78?'gold':'main',
          op:.42+Math.random()*.30
        });
      }
    }

    const t0=performance.now(),crackMs=180,dur=940;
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
        /* Phase 1: Razor-bright silver-amethyst fracture lines snapping across the illusion */
        const kp=clamp(Math.max(.18,dt/crackMs),0,1);
        ctx.save();
        ctx.fillStyle=wasLight?`rgba(242,239,247,${(kp*.20).toFixed(3)})`:`rgba(168,85,247,${(kp*.16).toFixed(3)})`;
        ctx.fillRect(0,0,W,H);
        ctx.strokeStyle=wasLight?'rgba(109,40,217,.94)':'rgba(243,240,250,.98)';
        ctx.shadowColor=wasLight?'rgba(109,40,217,.7)':'rgba(192,132,252,.98)';
        ctx.shadowBlur=16;
        ctx.lineWidth=1.8;
        angles.forEach(a=>{
          const len=maxR*kp;
          ctx.beginPath();
          ctx.moveTo(cx,cy);
          ctx.lineTo(cx+Math.cos(a)*len,cy+Math.sin(a)*len);
          ctx.stroke();
        });
        ctx.restore();
      }else{
        /* Phase 2: Shattered mirror facets burst outward revealing the alternate reality */
        const sp=clamp((dt-crackMs)/(dur-crackMs),0,1);
        const ease=sp*sp;
        const fade=1-Math.pow(sp,1.25);
        shards.forEach(s=>{
          const x=s.x+s.vx*ease*.52;
          const y=s.y+s.vy*ease*.58+280*ease*ease;
          const rot=s.vr*ease;
          ctx.save();
          ctx.translate(x,y);
          ctx.rotate(rot);
          ctx.beginPath();
          s.pts.forEach(([px,py],idx)=>idx?ctx.lineTo(px,py):ctx.moveTo(px,py));
          ctx.closePath();
          if(s.tint==='gold'){
            ctx.fillStyle=`rgba(233,196,106,${(s.op*fade*.52).toFixed(3)})`;
          }else{
            ctx.fillStyle=wasLight
              ?`rgba(242,239,247,${(s.op*fade*.82).toFixed(3)})`
              :`rgba(18,12,34,${(s.op*fade*.85).toFixed(3)})`;
          }
          ctx.fill();
          ctx.strokeStyle=wasLight
            ?`rgba(109,40,217,${(fade*.75).toFixed(3)})`
            :`rgba(216,180,254,${(fade*.85).toFixed(3)})`;
          ctx.lineWidth=1.15;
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
     4. SPRING-LAG INTERACTIVE CURSOR & 3D TACTILE SURFACES (Desktop pointers)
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

    /* Subtle magnetic pull on primary CTA pill */
    $$('.btn-ink').forEach(btn=>{
      btn.addEventListener('pointermove',e=>{
        const r=btn.getBoundingClientRect();
        const dx=((e.clientX-r.left)/r.width-.5)*10;
        const dy=((e.clientY-r.top)/r.height-.5)*8;
        btn.style.transform=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
      });
      btn.addEventListener('pointerleave',()=>{btn.style.transform=''});
    });

    /* Subtle Reiatsu spotlight inside JOMOKCINEMA flagship stage */
    $$('.flag-stage').forEach(st=>{
      st.addEventListener('pointermove',e=>{
        const r=st.getBoundingClientRect();
        st.style.setProperty('--sx',(e.clientX-r.left).toFixed(0)+'px');
        st.style.setProperty('--sy',(e.clientY-r.top).toFixed(0)+'px');
        st.style.setProperty('--spot','1');
      });
      st.addEventListener('pointerleave',()=>{st.style.setProperty('--spot','0')});
    });

    /* 3D perspective tilt + specular sheen on Moonlit Porcelain vs Kurohitsugi Obsidian spreads */
    $$('.duo-frame').forEach(fr=>{
      fr.addEventListener('pointermove',e=>{
        const r=fr.getBoundingClientRect();
        const nx=(e.clientX-r.left)/r.width-.5;
        const ny=(e.clientY-r.top)/r.height-.5;
        fr.style.setProperty('--rx',(-ny*7).toFixed(2)+'deg');
        fr.style.setProperty('--ry',(nx*8).toFixed(2)+'deg');
        fr.style.setProperty('--sx',(e.clientX-r.left).toFixed(0)+'px');
        fr.style.setProperty('--sy',(e.clientY-r.top).toFixed(0)+'px');
        fr.style.setProperty('--sh','1');
      });
      fr.addEventListener('pointerleave',()=>{
        fr.style.setProperty('--rx','0deg');
        fr.style.setProperty('--ry','0deg');
        fr.style.setProperty('--sh','0');
      });
    });
  }

  /* ---------------------------------------------------------------------
     5. SCROLL-LINKED SCALE, HERO DRIFT & DEPTH PARALLAX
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
          heroH1.style.transform=`translate3d(0,${(p*26).toFixed(1)}px,0)`;
          heroH1.style.opacity=(1-p*.36).toFixed(3);
        }else{
          heroH1.style.transform='';
          heroH1.style.opacity='';
        }
      }
      scEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const p=clamp(1-(r.top/(vh*.9)),0,1);
        const sc=.93+p*.07;
        const rad=Math.round((1-p)*18);
        el.style.setProperty('--sc',sc.toFixed(4));
        el.style.setProperty('--rad-dyn',rad+'px');
      });
      parEls.forEach(el=>{
        const r=el.getBoundingClientRect();
        const mid=(r.top+r.height/2-vh/2)/vh;
        const spd=parseFloat(el.dataset.par)||24;
        el.style.setProperty('--py',(mid*spd).toFixed(1)+'px');
      });
    };
    const req=()=>{if(!raf)raf=requestAnimationFrame(updateScroll)};
    addEventListener('scroll',req,{passive:true});
    addEventListener('resize',req);
    updateScroll();
  }
})();
