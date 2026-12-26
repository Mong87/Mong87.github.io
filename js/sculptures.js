/* js/sculptures.js: 100% Original Minimalist Matte-Ceramic Architectural Three.js Sculptures
   1) Hero (#sc-hero): Noguchi / Tadao Ando inspired Cantilevered Ceramic Monolith & Counterweight Balance
      — stacked beveled matte-ceramic slabs, floating architectural bridge, warm vermilion-lacquer focal sphere,
      and brushed brass equilibrium rod reacting softly to pointer movement.
   2) Strata (#sc-strata): Scroll-Reactive Kinetic 3NF Normalization Sculpture
      — 8 matte-ceramic relational tablets that smoothly unstack from 1 chaotic unnormalized tower
      into 3 balanced normalized architectural clusters as you scroll into Schema Lab! */
(()=>{
  if(typeof THREE==='undefined')return;
  const stages=[];

  /* Procedural matte bisque-ceramic micro-grain texture */
  const makeCeramicTex=()=>{
    const c=document.createElement('canvas');c.width=c.height=192;
    const g=c.getContext('2d'),im=g.createImageData(192,192),d=im.data;
    for(let i=0;i<d.length;i+=4){
      const v=124+Math.floor(Math.random()*24);
      d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
    }
    g.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);
    return t;
  };
  const tex=makeCeramicTex();

  const stoneMat=new THREE.MeshStandardMaterial({color:0xebe5da,roughness:0.86,metalness:0.0,bumpMap:tex,bumpScale:0.01});
  const warmMat=new THREE.MeshStandardMaterial({color:0xdfd7c8,roughness:0.82,metalness:0.0,bumpMap:tex,bumpScale:0.012});
  const inkMat=new THREE.MeshStandardMaterial({color:0x23211e,roughness:0.55,metalness:0.08});
  const accMat=new THREE.MeshStandardMaterial({color:0xc23523,roughness:0.42,metalness:0.05});
  const brassMat=new THREE.MeshStandardMaterial({color:0xb58942,roughness:0.35,metalness:0.65});

  const syncTheme=()=>{
    const dark=document.documentElement.dataset.theme==='dark';
    stoneMat.color.setHex(dark?0x2d2b28:0xeee8dc);
    warmMat.color.setHex(dark?0x3a3732:0xe2dacb);
    inkMat.color.setHex(dark?0xeae5db:0x22201d);
    accMat.color.setHex(dark?0xe04b38:0xc23523);
    stages.forEach(s=>{
      if(s.key)s.key.intensity=dark?1.35:1.18;
      if(s.hemi){
        s.hemi.color.setHex(dark?0x706c64:0xfffcf5);
        s.hemi.groundColor.setHex(dark?0x161513:0xb3aa9b);
      }
    });
  };

  /* Helper: chamfered architectural slab geometry (ExtrudeGeometry with smooth rounded corners) */
  const roundedSlab=(w,h,d,r=0.08)=>{
    const sh=new THREE.Shape(),hw=w/2,hh=h/2;
    sh.moveTo(-hw+r,-hh);
    sh.lineTo(hw-r,-hh);sh.quadraticCurveTo(hw,-hh,hw,-hh+r);
    sh.lineTo(hw,hh-r);sh.quadraticCurveTo(hw,hh,hw-r,hh);
    sh.lineTo(-hw+r,hh);sh.quadraticCurveTo(-hw,hh,-hw,hh-r);
    sh.lineTo(-hw,-hh+r);sh.quadraticCurveTo(-hw,-hh,-hw+r,-hh);
    const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:0.028,bevelThickness:0.028});
    g.center();
    return g;
  };

  const makeStage=(el,fov=32)=>{
    const w=Math.max(el.clientWidth||400,200),h=Math.max(el.clientHeight||200,140);
    let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setSize(w,h,false);
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.04;
    el.innerHTML='';el.appendChild(renderer.domElement);

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(fov,w/h,0.1,100);
    const hemi=new THREE.HemisphereLight(0xfffcf5,0xb3aa9b,0.86);
    const key=new THREE.DirectionalLight(0xfffaf0,1.18);key.position.set(5,8,7);
    const fill=new THREE.DirectionalLight(0xeef2f7,0.38);fill.position.set(-6,2,4);
    const rim=new THREE.DirectionalLight(0xffffff,0.32);rim.position.set(-3,-4,-5);
    scene.add(hemi,key,fill,rim);

    const st={el,renderer,scene,camera,hemi,key,visible:true,update:()=>{}};
    stages.push(st);

    new ResizeObserver(()=>{
      const nw=el.clientWidth,nh=el.clientHeight;
      if(nw<20||nh<20)return;
      camera.aspect=nw/nh;camera.updateProjectionMatrix();
      renderer.setSize(nw,nh,false);renderer.render(scene,camera);
    }).observe(el);
    new IntersectionObserver(es=>{st.visible=es[0].isIntersecting},{rootMargin:'120px'}).observe(el);
    return st;
  };

  /* =====================================================================
     1. HERO: CANTILEVERED CERAMIC MONOLITH & EQUILIBRIUM SCULPTURE
     ===================================================================== */
  const heroEl=$('#sc-hero');
  if(heroEl){
    const st=makeStage(heroEl,30);
    if(st){
      st.camera.position.set(0.25,0.6,9.2);
      st.camera.lookAt(0,-0.04,0);

      const rootG=new THREE.Group();
      st.scene.add(rootG);

      /* Flat Horizontal Ceramic Foundation Plinth */
      const base=new THREE.Mesh(roundedSlab(2.95,1.88,0.22,0.14),warmMat);
      base.rotation.x=Math.PI/2;
      base.position.set(0,-1.68,0);
      rootG.add(base);

      /* Vertical Brushed-Ceramic Structural Pier */
      const pierL=new THREE.Mesh(roundedSlab(0.56,2.65,0.68,0.07),stoneMat);
      pierL.position.set(-0.68,-0.28,-0.12);
      rootG.add(pierL);

      /* Offset Stepped Monolith Slab (cantilevered horizontally) */
      const beam=new THREE.Mesh(roundedSlab(2.95,0.44,0.88,0.08),stoneMat);
      beam.position.set(0.18,0.58,0.10);
      rootG.add(beam);

      /* Floating Upper Ceramic Tablet (subtle hover oscillation) */
      const topSlab=new THREE.Mesh(roundedSlab(1.72,0.30,1.12,0.08),warmMat);
      topSlab.position.set(-0.32,1.38,0.12);
      rootG.add(topSlab);

      /* Sculptural Sumi-Ink Architectural Counterweight Arch */
      const archG=new THREE.Group();
      archG.position.set(0.45,-0.22,0.08);
      const arch=new THREE.Mesh(new THREE.TorusGeometry(1.18,0.095,24,84,Math.PI*1.32),inkMat);
      arch.rotation.z=-0.55;
      archG.add(arch);
      rootG.add(archG);

      /* Fine Brushed-Brass Equilibrium Axis & Relational Key Pins */
      const rod=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,3.95,16),brassMat);
      rod.rotation.z=0.58;
      rod.position.set(0.05,0.08,0.22);
      rootG.add(rod);

      const ringThin=new THREE.Mesh(new THREE.TorusGeometry(1.52,0.022,16,96),brassMat);
      ringThin.rotation.set(1.18,0.34,0.2);
      ringThin.position.set(0.05,0.12,0);
      rootG.add(ringThin);

      /* Signature Archival Vermilion Lacquer Counterweight Sphere (Hanko Focal Point) */
      const orb=new THREE.Mesh(new THREE.SphereGeometry(0.32,36,28),accMat);
      orb.position.set(1.18,-0.88,0.38);
      rootG.add(orb);

      /* Small Secondary Floating Keystone Cube */
      const keyBlock=new THREE.Mesh(roundedSlab(0.46,0.46,0.46,0.06),stoneMat);
      keyBlock.position.set(-1.35,1.02,0.52);
      rootG.add(keyBlock);

      let mx=0,my=0,cx=0,cy=0,t=0;
      window.addEventListener('pointermove',e=>{
        mx=(e.clientX/window.innerWidth-0.5)*2;
        my=(e.clientY/window.innerHeight-0.5)*2;
      },{passive:true});

      st.update=dt=>{
        t+=dt;
        cx+=(mx-cx)*0.05;cy+=(my-cy)*0.05;
        rootG.rotation.y=-0.32+cx*0.42+Math.sin(t*0.32)*0.08;
        rootG.rotation.x=0.06+cy*0.18;
        topSlab.position.y=1.38+Math.sin(t*0.9)*0.055;
        orb.position.y=-0.88+Math.cos(t*1.1)*0.08;
        keyBlock.position.y=1.02+Math.sin(t*1.2+1.2)*0.07;
        keyBlock.rotation.y=t*0.35;
        keyBlock.rotation.x=t*0.22;
        ringThin.rotation.z=0.2+t*0.16;
      };
    }
  }

  /* =====================================================================
     2. KINETIC 3NF NORMALIZATION STRATA (SCROLL-REACTIVE ABOVE SCHEMA LAB)
     ===================================================================== */
  const strataEl=$('#sc-strata');
  if(strataEl){
    const st=makeStage(strataEl,26);
    if(st){
      st.camera.position.set(0,1.25,9.2);
      st.camera.lookAt(0,0,0);
      const grp=new THREE.Group();
      st.scene.add(grp);

      /* 8 ceramic relational tablets: UNF single flat pile -> 3NF 3 clean normalized clusters */
      const blocks=[];
      const specs=[
        {unf:[-0.2,-0.72,0], nf3:[-3.3,-0.32,0.1], w:1.25, mat:stoneMat},
        {unf:[0.15,-0.50,0.05], nf3:[-3.3,0.12,0.1], w:1.25, mat:warmMat},
        {unf:[-0.1,-0.28,-0.04], nf3:[-1.1,-0.38,0], w:1.38, mat:stoneMat},
        {unf:[0.12,-0.06,0.02], nf3:[-1.1,0.04,0], w:1.38, mat:stoneMat},
        {unf:[-0.08,0.16,0.04], nf3:[-1.1,0.46,0], w:1.38, mat:warmMat},
        {unf:[0.1,0.38,-0.02], nf3:[1.25,-0.22,-0.05], w:1.32, mat:stoneMat},
        {unf:[-0.12,0.60,0.02], nf3:[1.25,0.22,-0.05], w:1.32, mat:accMat},
        {unf:[0.05,0.82,0], nf3:[3.35,0.0,0.08], w:1.18, mat:inkMat}
      ];
      specs.forEach(s=>{
        const m=new THREE.Mesh(roundedSlab(s.w,0.22,0.92,0.05),s.mat);
        grp.add(m);
        blocks.push({m,s});
      });

      /* Brass foreign-key connector bars that fade/scale in as blocks normalize to 3NF */
      const link1=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,1.9,12),brassMat);
      link1.rotation.z=Math.PI/2;link1.position.set(-2.2,0,0.05);
      const link2=link1.clone();link2.position.set(0.08,0,0);
      const link3=link1.clone();link3.position.set(2.3,0,0.02);
      grp.add(link1,link2,link3);

      let targetP=0.65,curP=0.65,t=0;
      const onScroll=()=>{
        const r=strataEl.getBoundingClientRect();
        const prog=clamp((window.innerHeight*0.85-r.top)/(window.innerHeight*0.65),0,1);
        targetP=prog;
      };
      window.addEventListener('scroll',onScroll,{passive:true});
      onScroll();

      st.update=dt=>{
        t+=dt;
        curP+=(targetP-curP)*0.08;
        const e=curP*curP*(3-2*curP); // smoothstep
        blocks.forEach(({m,s},i)=>{
          m.position.x=s.unf[0]+(s.nf3[0]-s.unf[0])*e;
          m.position.y=s.unf[1]+(s.nf3[1]-s.unf[1])*e+Math.sin(t*1.1+i*0.6)*0.028;
          m.position.z=s.unf[2]+(s.nf3[2]-s.unf[2])*e;
          m.rotation.y=(1-e)*(i%2?0.22:-0.18)+Math.sin(t*0.4+i)*0.04;
        });
        [link1,link2,link3].forEach(l=>{l.scale.set(1,Math.max(0.001,e),1)});
        grp.rotation.y=Math.sin(t*0.25)*0.08;
      };
    }
  }

  syncTheme();
  new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

  let last=performance.now();
  const loop=now=>{
    const dt=Math.min((now-last)/1000,0.05);last=now;
    stages.forEach(s=>{
      if(!s.visible)return;
      if(!reduce)s.update(dt);
      s.renderer.render(s.scene,s.camera);
    });
    requestAnimationFrame(loop);
  };
  stages.forEach(s=>{s.update(0.016);s.renderer.render(s.scene,s.camera)});
  requestAnimationFrame(loop);
})();
