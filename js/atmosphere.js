/* js/atmosphere.js: Organic flowing WebGL2 atmospheric light field (with silky Canvas 2D fallback),
   spring-lag interactive cursor, and scroll-linked parallax/scale choreography */
(()=>{
  /* ---------------------------------------------------------------------
     1. ORGANIC ATMOSPHERIC LIGHT FIELD (Hero & Closing — subtle, alive, zero clutter)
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
        ?{bg:[.957,.945,.918],c1:[.90,.74,.71],c2:[.75,.82,.96],c3:[.94,.85,.73],str:.76}
        :{bg:[.035,.035,.059],c1:[.42,.24,.88],c2:[.84,.21,.28],c3:[.18,.44,.92],str:1.0};
    };

    if(gl){
      const vs=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
      const fs=`
        precision mediump float;
        uniform vec2 u_res;
        uniform vec2 u_m;
        uniform float u_t;
        uniform float u_str;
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
          for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}
          return v;
        }
        void main(){
          vec2 uv=gl_FragCoord.xy/u_res;
          vec2 p=uv*2.15;
          float t=u_t*.15;
          vec2 q=vec2(fbm(p+vec2(t,t*.6)),fbm(p+vec2(5.2-t*.5,1.3+t*.4)));
          float d=length(uv-u_m);
          float mPull=exp(-d*2.2)*.42;
          vec2 r=vec2(fbm(p+2.1*q+vec2(1.7,9.2)+t*.36),fbm(p+2.1*q+vec2(8.3,2.8)-t*.3));
          float f=fbm(p+1.85*r+mPull);

          vec3 col=u_bg;
          col=mix(col,u_c1,smoothstep(.24,.84,f)*.54*u_str);
          col=mix(col,u_c2,smoothstep(.32,.90,q.x)*.44*u_str);
          col=mix(col,u_c3,smoothstep(.26,.82,r.y+mPull*.65)*.40*u_str);

          /* Subtle top/bottom dissolve into solid page ground */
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
              gl.uniform1f(U.t,reduce?1.4:(now-t0)/1000);
              gl.uniform1f(U.str,P.str);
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
      const w=canvas.width,h=canvas.height,t=reduce?1:(now-t0)*.0003;
      mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
      const light=root.dataset.theme==='light';
      ctx.fillStyle=light?'#F4F1EA':'#09090F';
      ctx.fillRect(0,0,w,h);
      const blobs=light
        ?[[.24+Math.sin(t)*.09,.30+Math.cos(t*.8)*.08,.56,'rgba(218,162,150,.30)'],[.76+Math.cos(t*.9)*.09,.36+Math.sin(t)*.09,.52,'rgba(162,188,236,.32)'],[mx,1-my,.45,'rgba(232,196,158,.28)']]
        :[[.24+Math.sin(t)*.10,.30+Math.cos(t*.8)*.08,.58,'rgba(124,88,248,.34)'],[.76+Math.cos(t*.9)*.09,.44+Math.sin(t)*.09,.54,'rgba(229,72,77,.28)'],[mx,1-my,.48,'rgba(56,128,248,.26)']];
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
     2. SPRING-LAG INTERACTIVE CURSOR & 3D TACTILE SURFACES (Desktop pointers)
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

    /* Subtle cinema spotlight inside JOMOKCINEMA flagship stage */
    $$('.flag-stage').forEach(st=>{
      st.addEventListener('pointermove',e=>{
        const r=st.getBoundingClientRect();
        st.style.setProperty('--sx',(e.clientX-r.left).toFixed(0)+'px');
        st.style.setProperty('--sy',(e.clientY-r.top).toFixed(0)+'px');
        st.style.setProperty('--spot','1');
      });
      st.addEventListener('pointerleave',()=>{st.style.setProperty('--spot','0')});
    });

    /* 3D perspective tilt + specular sheen on Ivory vs Obsidian duo spreads */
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
     3. SCROLL-LINKED SCALE, HERO DRIFT & DEPTH PARALLAX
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
