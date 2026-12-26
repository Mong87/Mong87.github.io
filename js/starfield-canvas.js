/* js/starfield-canvas.js: Elastic Starlight Contour-Wave Gravity Field for the 100vh Hero
   Smooth spring-physics undulating horizon contours that bend organically toward cursor velocity
   with zero cliché particle-network triangles. Pauses automatically offscreen. */
(()=>{
  const cv=$('#star-canvas');
  if(!cv)return;
  const ctx=cv.getContext('2d');
  if(!ctx)return;

  let W=0,H=0,dpr=1,raf=0,visible=true;
  const ptr={x:-999,y:-999,tx:-999,ty:-999,active:false,speed:0};
  const COLS=26,ROWS=11;
  let pts=[];

  const buildMesh=()=>{
    pts=[];
    for(let r=0;r<ROWS;r++){
      const row=[];
      const ny=r/(ROWS-1);
      for(let c=0;c<COLS;c++){
        const nx=c/(COLS-1);
        const bx=(nx*1.12-0.06)*W;
        const by=(0.14+ny*0.76)*H;
        row.push({bx,by,x:bx,y:by,vx:0,vy:0,phase:nx*3.8+ny*2.4});
      }
      pts.push(row);
    }
  };

  /* Subtle warm starlight glints placed organically */
  const stars=Array.from({length:34},(_,i)=>({
    nx:((i*73.13)%100)/100,
    ny:((i*41.79)%88)/100,
    r:0.7+(i%3)*0.45,
    ph:i*1.37
  }));

  const resize=()=>{
    const rect=cv.parentElement.getBoundingClientRect();
    W=Math.max(320,rect.width);
    H=Math.max(480,rect.height);
    dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(W*dpr);
    cv.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    buildMesh();
  };

  const hero=cv.parentElement;
  hero.addEventListener('pointermove',e=>{
    const r=hero.getBoundingClientRect();
    const nx=e.clientX-r.left,ny=e.clientY-r.top;
    ptr.speed=Math.min(40,Math.hypot(nx-ptr.tx,ny-ptr.ty));
    ptr.tx=nx;ptr.ty=ny;ptr.active=true;
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{ptr.active=false});

  let t=0;
  const draw=()=>{
    raf=0;
    if(!visible)return;
    t+=reduce?0.004:0.014;
    const playing=$('#deck')&&$('#deck').classList.contains('go');
    const amp=playing?1.45:1;

    if(ptr.active){
      ptr.x+=(ptr.tx-ptr.x)*0.14;
      ptr.y+=(ptr.ty-ptr.y)*0.14;
    }else{
      ptr.x+=(W*0.68-ptr.x)*0.025;
      ptr.y+=(H*0.36-ptr.y)*0.025;
    }
    ptr.speed*=0.9;

    ctx.clearRect(0,0,W,H);

    /* Soft cursor-reactive warm twilight light bloom */
    const g=ctx.createRadialGradient(ptr.x,ptr.y,0,ptr.x,ptr.y,Math.min(W,H)*0.56);
    g.addColorStop(0,playing?'rgba(212,175,106,0.16)':'rgba(212,175,106,0.11)');
    g.addColorStop(0.45,'rgba(116,136,196,0.06)');
    g.addColorStop(1,'rgba(11,12,17,0)');
    ctx.fillStyle=g;
    ctx.fillRect(0,0,W,H);

    /* Subtle starlight glints */
    stars.forEach(s=>{
      const tw=0.22+0.42*(0.5+0.5*Math.sin(t*1.6+s.ph));
      ctx.fillStyle=`rgba(244,234,210,${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.nx*W,s.ny*H,s.r,0,Math.PI*2);
      ctx.fill();
    });

    /* Update elastic spring-wave contour points */
    const rad=Math.min(W,H)*0.32;
    for(let r=0;r<ROWS;r++){
      for(let c=0;c<COLS;c++){
        const p=pts[r][c];
        const waveY=Math.sin(t+p.phase)*11*amp+Math.cos(t*0.65-c*0.28)*6*amp;
        let tx=p.bx,ty=p.by+waveY;
        if(ptr.active&&!reduce){
          const dx=p.bx-ptr.x,dy=ty-ptr.y,dist=Math.hypot(dx,dy);
          if(dist<rad&&dist>1){
            const f=Math.pow(1-dist/rad,2);
            const pull=28+ptr.speed*0.9;
            tx-=dx/dist*f*pull;
            ty-=dy/dist*f*pull;
          }
        }
        p.vx=(p.vx+(tx-p.x)*0.12)*0.78;
        p.vy=(p.vy+(ty-p.y)*0.12)*0.78;
        p.x+=p.vx;p.y+=p.vy;
      }
    }

    /* Draw smooth silk-like horizontal contour curves */
    for(let r=0;r<ROWS;r++){
      const row=pts[r];
      const mid=1-Math.abs((r/(ROWS-1))-0.5)*1.5;
      const alpha=0.06+Math.max(0,mid)*0.13;
      ctx.beginPath();
      ctx.moveTo(row[0].x,row[0].y);
      for(let c=1;c<COLS-1;c++){
        const mx=(row[c].x+row[c+1].x)/2,my=(row[c].y+row[c+1].y)/2;
        ctx.quadraticCurveTo(row[c].x,row[c].y,mx,my);
      }
      const last=row[COLS-1];
      ctx.lineTo(last.x,last.y);
      ctx.strokeStyle=r===Math.floor(ROWS/2)
        ?`rgba(212,175,106,${(alpha*1.65).toFixed(3)})`
        :`rgba(244,241,234,${alpha.toFixed(3)})`;
      ctx.lineWidth=r===Math.floor(ROWS/2)?1.2:0.85;
      ctx.stroke();
    }

    /* Subtle cross-tick highlights near cursor */
    if(ptr.active&&!reduce){
      for(let r=0;r<ROWS;r++){
        for(let c=0;c<COLS;c+=2){
          const p=pts[r][c],d=Math.hypot(p.x-ptr.x,p.y-ptr.y);
          if(d<rad*0.75){
            const a=(1-d/(rad*0.75))*0.45;
            ctx.fillStyle=`rgba(212,175,106,${a.toFixed(3)})`;
            ctx.beginPath();ctx.arc(p.x,p.y,1.4,0,Math.PI*2);ctx.fill();
          }
        }
      }
    }

    if(!reduce)raf=requestAnimationFrame(draw);
  };

  const io=new IntersectionObserver(es=>{
    visible=es[0].isIntersecting;
    if(visible&&!raf)raf=requestAnimationFrame(draw);
  },{threshold:0.01});
  io.observe(hero);

  let rtm=0;
  addEventListener('resize',()=>{clearTimeout(rtm);rtm=setTimeout(()=>{resize();if(reduce)draw()},120)});
  resize();
  draw();
})();
