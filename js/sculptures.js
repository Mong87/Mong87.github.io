/* js/sculptures.js: Three.js Matte White Museum Plaster Sculptures
   1) Hero: Classical Armillary Astrolabe on Fluted Plinth (mouse-reactive)
   2) Relief: Carved Classical Five-Arch Colonnade Bas-Relief Tablet (cursor parallax skylight)
   3) Column: Sticky 24-Flute Classical Ionic Column with Spiral Volutes (scroll-synced rotation & glide)
   Auto-adapts between Matte White Plaster (Light Mode) and Carved Obsidian Marble (Dark Mode). */
(()=>{
  if(typeof THREE==='undefined')return;
  const scenes=[];

  /* Procedural fine cast-plaster micro-grain bump texture (zero external image downloads) */
  const makePlasterTexture=()=>{
    const c=document.createElement('canvas');c.width=c.height=256;
    const g=c.getContext('2d'),img=g.createImageData(256,256),d=img.data;
    for(let i=0;i<d.length;i+=4){
      const n=122+Math.floor(Math.random()*28);
      d[i]=d[i+1]=d[i+2]=n;d[i+3]=255;
    }
    g.putImageData(img,0,0);
    const t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(3,3);
    return t;
  };
  const plasterTex=makePlasterTexture();

  const makePlasterMat=()=>{
    const dark=document.documentElement.dataset.theme==='dark';
    return new THREE.MeshStandardMaterial({
      color:dark?0x383836:0xeae8e2,
      roughness:dark?0.74:0.87,
      metalness:0.0,
      bumpMap:plasterTex,
      bumpScale:0.012
    });
  };
  const sharedMat=makePlasterMat();
  const accentMat=makePlasterMat();

  const syncThemeMaterials=()=>{
    const dark=document.documentElement.dataset.theme==='dark';
    sharedMat.color.setHex(dark?0x3a3a38:0xebe9e3);
    sharedMat.roughness=dark?0.72:0.87;
    accentMat.color.setHex(dark?0x464643:0xe2e0d9);
    accentMat.roughness=dark?0.68:0.84;
    scenes.forEach(s=>{
      if(s.key)s.key.intensity=dark?1.35:1.18;
      if(s.hemi){
        s.hemi.color.setHex(dark?0x666a73:0xfaf9f5);
        s.hemi.groundColor.setHex(dark?0x141413:0x9b9991);
        s.hemi.intensity=dark?0.68:0.82;
      }
      if(s.rim)s.rim.intensity=dark?0.65:0.34;
    });
  };

  /* Helper: initialize lightweight transparent WebGL stage with 3-point museum skylight */
  const createStage=(el,fov=32)=>{
    const w=Math.max(el.clientWidth||360,200),h=Math.max(el.clientHeight||360,200);
    let renderer;
    try{
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
    }catch(e){return null}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setSize(w,h,false);
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.03;
    el.innerHTML='';
    el.appendChild(renderer.domElement);

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(fov,w/h,0.1,100);

    const hemi=new THREE.HemisphereLight(0xfaf9f5,0x9b9991,0.82);
    const key=new THREE.DirectionalLight(0xfffdf8,1.18);
    key.position.set(5.5,8.5,7.2);
    const fill=new THREE.DirectionalLight(0xe4ebf5,0.42);
    fill.position.set(-6,2.5,5);
    const rim=new THREE.DirectionalLight(0xffffff,0.34);
    rim.position.set(-4,-3,-6);
    scene.add(hemi,key,fill,rim);

    const entry={el,renderer,scene,camera,hemi,key,fill,rim,visible:true,update:()=>{}};
    scenes.push(entry);

    const ro=new ResizeObserver(()=>{
      const nw=el.clientWidth,nh=el.clientHeight;
      if(nw<20||nh<20)return;
      camera.aspect=nw/nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw,nh,false);
      renderer.render(scene,camera);
    });
    ro.observe(el);

    const io=new IntersectionObserver(es=>{
      entry.visible=es[0].isIntersecting;
    },{rootMargin:'120px'});
    io.observe(el);

    return entry;
  };

  /* Helper: build authentic 24-flute concave column shaft BufferGeometry with classical entasis */
  const createFlutedShaft=(radiusBot,radiusTop,height,flutes=24,radialSegs=120,heightSegs=14)=>{
    const geo=new THREE.CylinderGeometry(radiusTop,radiusBot,height,radialSegs,heightSegs,false);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const r=Math.hypot(x,z);
      if(r<0.001)continue;
      const t=(y+height/2)/height; // 0 bottom -> 1 top
      // Classical entasis slight swell around 1/3 height
      const entasis=1+0.036*Math.sin(t*Math.PI);
      // Smooth fade of flutes at extreme top & bottom ends (apophyge)
      const fluteMask=Math.min(1,Math.min(t*14,(1-t)*14));
      const ang=Math.atan2(z,x);
      const phase=((ang*flutes)/(Math.PI*2)%1+1)%1;
      // Flat narrow arris (0..0.14 & 0.86..1.0), crisp semicircular concave flute in between
      let groove=0;
      if(phase>0.12&&phase<0.88){
        const u=(phase-0.12)/0.76;
        groove=Math.sin(u*Math.PI);
      }
      const nr=r*entasis-groove*radiusBot*0.088*fluteMask;
      const scale=nr/r;
      pos.setX(i,x*scale);
      pos.setZ(i,z*scale);
    }
    geo.computeVertexNormals();
    return geo;
  };

  /* =====================================================================
     SCULPTURE 1: HERO CLASSICAL ARMILLARY ASTROLABE ON FLUTED PLINTH
     ===================================================================== */
  const heroEl=$('#sc-hero');
  if(heroEl){
    const st=createStage(heroEl,31);
    if(st){
      st.camera.position.set(0,0.35,8.2);
      const rootG=new THREE.Group();
      rootG.position.y=-0.12;
      st.scene.add(rootG);

      /* Classical lathe-turned pedestal + stepped plinth */
      const plinth=new THREE.Mesh(new THREE.BoxGeometry(1.95,0.28,1.95),sharedMat);
      plinth.position.y=-2.28;
      rootG.add(plinth);

      const basePts=[
        new THREE.Vector2(0.01,-2.14),
        new THREE.Vector2(0.84,-2.14),
        new THREE.Vector2(0.86,-2.03),
        new THREE.Vector2(0.72,-1.94),
        new THREE.Vector2(0.58,-1.84),
        new THREE.Vector2(0.64,-1.74),
        new THREE.Vector2(0.46,-1.64),
        new THREE.Vector2(0.42,-1.32),
        new THREE.Vector2(0.54,-1.20),
        new THREE.Vector2(0.32,-1.10),
        new THREE.Vector2(0.01,-1.10)
      ];
      const baseMesh=new THREE.Mesh(new THREE.LatheGeometry(basePts,48),sharedMat);
      rootG.add(baseMesh);

      /* Small fluted drum collar on pedestal */
      const drum=new THREE.Mesh(createFlutedShaft(0.47,0.44,0.42,16,128,8),accentMat);
      drum.position.y=-1.45;
      rootG.add(drum);

      /* Cradle arc supporting the outer meridian */
      const cradle=new THREE.Mesh(new THREE.TorusGeometry(1.56,0.065,20,72,Math.PI),sharedMat);
      cradle.position.y=0.45;
      cradle.rotation.z=Math.PI;
      rootG.add(cradle);

      /* Armillary Sphere Assembly */
      const sphereG=new THREE.Group();
      sphereG.position.y=0.48;
      rootG.add(sphereG);

      // Outer sculpted meridian ring + 24 radial degree notches
      const rOuter=new THREE.Mesh(new THREE.TorusGeometry(1.44,0.085,28,96),sharedMat);
      sphereG.add(rOuter);
      for(let i=0;i<24;i++){
        const a=(i/24)*Math.PI*2;
        const tick=new THREE.Mesh(new THREE.BoxGeometry(0.032,0.12,0.19),accentMat);
        tick.position.set(Math.cos(a)*1.44,Math.sin(a)*1.44,0);
        tick.rotation.z=a+Math.PI/2;
        sphereG.add(tick);
      }

      // Inner rotating celestial sub-rings
      const innerA=new THREE.Group();
      sphereG.add(innerA);
      const rEq=new THREE.Mesh(new THREE.TorusGeometry(1.22,0.068,24,84),sharedMat);
      rEq.rotation.x=Math.PI/2;
      innerA.add(rEq);

      // Broad classical zodiac/ecliptic belt (cylindrical band with molded rims)
      const band=new THREE.Mesh(new THREE.CylinderGeometry(1.16,1.16,0.34,64,1,true),sharedMat);
      band.material=sharedMat.clone();band.material.side=THREE.DoubleSide;
      const bandTop=new THREE.Mesh(new THREE.TorusGeometry(1.16,0.028,14,72),accentMat);
      bandTop.rotation.x=Math.PI/2;bandTop.position.y=0.17;
      const bandBot=bandTop.clone();bandBot.position.y=-0.17;
      const ecliptic=new THREE.Group();
      ecliptic.add(band,bandTop,bandBot);
      ecliptic.rotation.z=0.41;
      innerA.add(ecliptic);

      // Orthogonal inner meridian ring
      const innerB=new THREE.Group();
      const rMer=new THREE.Mesh(new THREE.TorusGeometry(0.96,0.055,20,72),sharedMat);
      rMer.rotation.y=Math.PI/2;
      innerB.add(rMer);
      sphereG.add(innerB);

      // Central faceted architectural marble polyhedron + polar axis spear
      const core=new THREE.Mesh(new THREE.IcosahedronGeometry(0.42,0),sharedMat);
      innerB.add(core);

      const spear=new THREE.Mesh(new THREE.CylinderGeometry(0.026,0.036,3.45,16),accentMat);
      spear.rotation.z=-0.41;
      sphereG.add(spear);

      const finial=new THREE.Mesh(new THREE.ConeGeometry(0.085,0.28,16),sharedMat);
      finial.position.set(Math.sin(0.41)*1.78,Math.cos(0.41)*1.78,0);
      finial.rotation.z=-0.41;
      sphereG.add(finial);

      let mx=0,my=0,cx=0,cy=0;
      window.addEventListener('pointermove',e=>{
        mx=(e.clientX/window.innerWidth-0.5)*2;
        my=(e.clientY/window.innerHeight-0.5)*2;
      },{passive:true});

      let t=0;
      st.update=dt=>{
        t+=dt;
        cx+=(mx-cx)*0.055;
        cy+=(my-cy)*0.055;
        rootG.rotation.y=t*0.18+cx*0.55;
        rootG.rotation.x=cy*0.22;
        innerA.rotation.y=-t*0.24;
        innerB.rotation.x=t*0.22;
        core.rotation.y=t*0.35;
        core.rotation.z=t*0.2;
        // Keep double-sided band synced on theme switch
        band.material.color.copy(sharedMat.color);
        band.material.roughness=sharedMat.roughness;
      };
    }
  }

  /* =====================================================================
     SCULPTURE 2: CARVED CLASSICAL ARCHITECTURAL BAS-RELIEF TABLET
     ===================================================================== */
  const reliefEl=$('#sc-relief');
  if(reliefEl){
    const st=createStage(reliefEl,28);
    if(st){
      st.camera.position.set(0,0,10.2);
      const tablet=new THREE.Group();
      st.scene.add(tablet);

      // Main weathered stone slab
      const slab=new THREE.Mesh(new THREE.BoxGeometry(8.2,3.7,0.42),sharedMat);
      slab.position.z=-0.16;
      tablet.add(slab);

      // Raised outer stone border moldings (top, bottom, left, right)
      const topBar=new THREE.Mesh(new THREE.BoxGeometry(8.35,0.30,0.58),sharedMat);
      topBar.position.set(0,1.76,0.02);
      const botBar=new THREE.Mesh(new THREE.BoxGeometry(8.38,0.28,0.58),sharedMat);
      botBar.position.set(0,-1.76,0.02);
      const leftBar=new THREE.Mesh(new THREE.BoxGeometry(0.28,3.6,0.52),sharedMat);
      leftBar.position.set(-4.04,0,0);
      const rightBar=leftBar.clone();rightBar.position.x=4.04;
      tablet.add(topBar,botBar,leftBar,rightBar);

      // Classical dentil molding blocks along upper frieze
      for(let i=-17;i<=17;i++){
        const dent=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.14,0.16),accentMat);
        dent.position.set(i*0.22,1.52,0.16);
        tablet.add(dent);
      }

      // 5 Semicircular Classical Arches + 6 Fluted Engaged Pilasters + Spandrel Rosettes
      const archCount=5,span=7.4,step=span/archCount;
      for(let i=0;i<=archCount;i++){
        const px=-span/2+i*step;
        // Engaged half-fluted pilaster
        const pil=new THREE.Mesh(createFlutedShaft(0.15,0.14,2.55,14,72,6),sharedMat);
        pil.position.set(px,-0.16,0.12);
        tablet.add(pil);
        // Pilaster capital & base block
        const cap=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.15,0.32),accentMat);
        cap.position.set(px,1.14,0.14);
        const bas=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.16,0.32),accentMat);
        bas.position.set(px,-1.50,0.14);
        tablet.add(cap,bas);

        if(i<archCount){
          const cx=px+step/2;
          // Recessed arch niche back-curve + protruding archivolt ring
          const arch=new THREE.Mesh(new THREE.TorusGeometry(step*0.44,0.085,16,36,Math.PI),sharedMat);
          arch.position.set(cx,0.42,0.12);
          tablet.add(arch);
          // Arch inner fillet
          const archIn=new THREE.Mesh(new THREE.TorusGeometry(step*0.33,0.036,12,28,Math.PI),accentMat);
          archIn.position.set(cx,0.42,0.10);
          tablet.add(archIn);
          // Keystone wedge at arch apex
          const key=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.24,0.22),accentMat);
          key.position.set(cx,0.42+step*0.44,0.16);
          tablet.add(key);

          // Sculptural geometric relief figure inside each arch bay (alternating obelisk, rings, rosette)
          if(i===2){
            // Center arch: raised classical sun/astrolabe relief medallion
            const med=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.055,16,40),sharedMat);
            med.position.set(cx,-0.25,0.13);
            const med2=new THREE.Mesh(new THREE.OctahedronGeometry(0.24,0),accentMat);
            med2.position.set(cx,-0.25,0.16);
            med2.scale.set(1,1,0.45);
            tablet.add(med,med2);
          }else if(i===1||i===3){
            // Flanking arches: carved Ionic laurel medallion + stepped relief block
            const ring=new THREE.Mesh(new THREE.TorusGeometry(0.30,0.045,14,32),sharedMat);
            ring.position.set(cx,-0.12,0.12);
            const plinthR=new THREE.Mesh(new THREE.BoxGeometry(0.56,0.52,0.14),accentMat);
            plinthR.position.set(cx,-0.92,0.10);
            tablet.add(ring,plinthR);
          }else{
            // Outer arches: carved classical amphora/column silhouette in low relief
            const urnPts=[
              new THREE.Vector2(0.01,-0.55),new THREE.Vector2(0.22,-0.55),new THREE.Vector2(0.14,-0.42),
              new THREE.Vector2(0.28,-0.12),new THREE.Vector2(0.24,0.18),new THREE.Vector2(0.11,0.34),
              new THREE.Vector2(0.19,0.48),new THREE.Vector2(0.01,0.48)
            ];
            const urn=new THREE.Mesh(new THREE.LatheGeometry(urnPts,24),sharedMat);
            urn.position.set(cx,-0.42,0.10);
            urn.scale.set(1,1,0.42);
            tablet.add(urn);
          }
        }
      }

      // Subtle spandrel bosses between arches
      for(let i=1;i<archCount;i++){
        const px=-span/2+i*step;
        const boss=new THREE.Mesh(new THREE.SphereGeometry(0.095,16,12),accentMat);
        boss.scale.set(1,1,0.45);
        boss.position.set(px,1.28,0.16);
        tablet.add(boss);
      }

      let rx=0,ry=0,tx=0,ty=0;
      reliefEl.addEventListener('pointermove',e=>{
        const r=reliefEl.getBoundingClientRect();
        tx=((e.clientX-r.left)/r.width-0.5)*0.22;
        ty=((e.clientY-r.top)/r.height-0.5)*0.16;
      },{passive:true});
      reliefEl.addEventListener('pointerleave',()=>{tx=0;ty=0});

      let t=0;
      st.update=dt=>{
        t+=dt;
        rx+=(ty-rx)*0.06;
        ry+=(tx-ry)*0.06;
        tablet.rotation.y=ry+Math.sin(t*0.35)*0.035;
        tablet.rotation.x=rx+Math.cos(t*0.28)*0.018;
      };
    }
  }

  /* =====================================================================
     SCULPTURE 3: STICKY 24-FLUTE CLASSICAL IONIC COLUMN (SCROLL-SYNCED)
     ===================================================================== */
  const colEl=$('#sc-column');
  if(colEl){
    const st=createStage(colEl,30);
    if(st){
      st.camera.position.set(0,0,7.2);
      const col=new THREE.Group();
      st.scene.add(col);

      const H=6.8;
      // 24-flute entasis marble shaft
      const shaft=new THREE.Mesh(createFlutedShaft(0.56,0.49,H,24,120,12),sharedMat);
      col.add(shaft);

      // Molded Attic Base (plinth + lower torus + scotia + upper torus)
      const basePlinth=new THREE.Mesh(new THREE.BoxGeometry(1.56,0.28,1.56),sharedMat);
      basePlinth.position.y=-H/2-0.56;
      col.add(basePlinth);

      const atticPts=[
        new THREE.Vector2(0.01,-0.42),
        new THREE.Vector2(0.76,-0.42),
        new THREE.Vector2(0.79,-0.32),
        new THREE.Vector2(0.72,-0.22),
        new THREE.Vector2(0.61,-0.14),
        new THREE.Vector2(0.69,-0.04),
        new THREE.Vector2(0.67,0.06),
        new THREE.Vector2(0.56,0.12),
        new THREE.Vector2(0.01,0.12)
      ];
      const attic=new THREE.Mesh(new THREE.LatheGeometry(atticPts,48),sharedMat);
      attic.position.y=-H/2;
      col.add(attic);

      // Astragal necking collar + sculpted Echinus
      const astragal=new THREE.Mesh(new THREE.TorusGeometry(0.51,0.042,16,48),accentMat);
      astragal.rotation.x=Math.PI/2;
      astragal.position.y=H/2+0.02;
      col.add(astragal);

      const echinusPts=[
        new THREE.Vector2(0.49,0.02),
        new THREE.Vector2(0.56,0.14),
        new THREE.Vector2(0.68,0.28),
        new THREE.Vector2(0.62,0.36),
        new THREE.Vector2(0.01,0.36)
      ];
      const echinus=new THREE.Mesh(new THREE.LatheGeometry(echinusPts,40),sharedMat);
      echinus.position.y=H/2;
      col.add(echinus);

      // Ionic Cushion Bolsters + 4 Logarithmic Spiral Volute Scrolls (left & right, front & back)
      const bolster=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,1.48,28),sharedMat);
      bolster.rotation.z=Math.PI/2;
      bolster.position.y=H/2+0.26;
      col.add(bolster);

      const makeVoluteCurve=(dirX)=>{
        const pts=[];
        const turns=2.55,steps=68;
        for(let i=0;i<=steps;i++){
          const u=i/steps;
          const a=u*turns*Math.PI*2;
          const r=0.31*(1-u*0.86);
          pts.push(new THREE.Vector3(dirX*(0.66+Math.cos(a)*r),H/2+0.22+Math.sin(a)*r,0));
        }
        return new THREE.CatmullRomCurve3(pts);
      };
      [-1,1].forEach(dx=>{
        const curve=makeVoluteCurve(dx);
        const tubeGeo=new THREE.TubeGeometry(curve,72,0.042,10,false);
        [-0.31,0.31].forEach(dz=>{
          const scroll=new THREE.Mesh(tubeGeo,sharedMat);
          scroll.position.z=dz;
          col.add(scroll);
          // Central volute eye boss
          const eye=new THREE.Mesh(new THREE.SphereGeometry(0.068,14,12),accentMat);
          eye.position.set(dx*0.66,H/2+0.22,dz+(dz>0?0.03:-0.03));
          col.add(eye);
        });
        // Lateral roll cylinder joining front & back volutes
        const roll=new THREE.Mesh(new THREE.CylinderGeometry(0.29,0.29,0.62,24),sharedMat);
        roll.rotation.x=Math.PI/2;
        roll.position.set(dx*0.66,H/2+0.22,0);
        col.add(roll);
      });

      // Molded Square Abacus Cap
      const abacus=new THREE.Mesh(new THREE.BoxGeometry(1.42,0.16,1.12),sharedMat);
      abacus.position.y=H/2+0.56;
      col.add(abacus);
      const abacusTop=new THREE.Mesh(new THREE.BoxGeometry(1.52,0.08,1.22),accentMat);
      abacusTop.position.y=H/2+0.67;
      col.add(abacusTop);

      const projSec=$('#proyek');
      let targetP=0,curP=0,t=0;
      const onScroll=()=>{
        if(!projSec)return;
        const r=projSec.getBoundingClientRect();
        const span=Math.max(1,r.height-window.innerHeight);
        targetP=clamp(-r.top/span,0,1);
      };
      window.addEventListener('scroll',onScroll,{passive:true});
      onScroll();

      st.update=dt=>{
        t+=dt;
        curP+=(targetP-curP)*0.07;
        // Glide smoothly from Ionic capital (top) down to fluted shaft & Attic base (bottom)
        col.position.y=-2.25+curP*4.45;
        col.rotation.y=curP*Math.PI*1.35+t*0.12;
      };
    }
  }

  /* Sync theme dynamically when Light/Dark switches */
  syncThemeMaterials();
  new MutationObserver(syncThemeMaterials).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

  /* Single shared 60fps rAF loop rendering only visible sculptures */
  let last=performance.now();
  const loop=now=>{
    const dt=Math.min((now-last)/1000,0.05);
    last=now;
    scenes.forEach(s=>{
      if(!s.visible)return;
      if(!reduce)s.update(dt);
      s.renderer.render(s.scene,s.camera);
    });
    requestAnimationFrame(loop);
  };
  // Initial render pass immediately even if reduced-motion is enabled
  scenes.forEach(s=>{s.update(0.016);s.renderer.render(s.scene,s.camera)});
  requestAnimationFrame(loop);
})();
