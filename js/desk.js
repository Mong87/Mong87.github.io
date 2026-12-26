/* js/desk.js: Tactile Interactive Desk pointer-drag physics, z-index stacking, bounds clamping, and layout reset */
(()=>{
  const board=$('#desk-board'),resetBtn=$('#desk-reset');
  if(!board)return;
  const cards=$$('.dcard',board);
  let topZ=10;

  const isMobile=()=>window.matchMedia('(max-width:700px)').matches;

  const markDirty=dirty=>{
    if(resetBtn)resetBtn.classList.toggle('dirty',dirty);
  };

  cards.forEach(card=>{
    let active=false,moved=false,pid=null,sx=0,sy=0,ox=0,oy=0,minX=0,maxX=0,minY=0,maxY=0;

    card.addEventListener('pointerdown',e=>{
      if(isMobile()||e.button!==0)return;
      if(e.target.closest('a,button'))return;
      active=true;moved=false;pid=e.pointerId;
      sx=e.clientX;sy=e.clientY;
      ox=parseFloat(card.dataset.tx||'0');
      oy=parseFloat(card.dataset.ty||'0');

      /* compute clamping boundaries relative to board so cards never disappear off-edge */
      const br=board.getBoundingClientRect(),cr=card.getBoundingClientRect();
      const baseLeft=cr.left-br.left-ox,baseTop=cr.top-br.top-oy;
      minX=-baseLeft+8;
      maxX=br.width-baseLeft-cr.width-8;
      minY=-baseTop+8;
      maxY=br.height-baseTop-cr.height-8;

      card.style.zIndex=String(++topZ);
      card.setPointerCapture(pid);
    });

    card.addEventListener('pointermove',e=>{
      if(!active||e.pointerId!==pid)return;
      const dx=e.clientX-sx,dy=e.clientY-sy;
      if(!moved&&Math.hypot(dx,dy)>4){
        moved=true;
        card.classList.add('dragging');
        markDirty(true);
      }
      if(!moved)return;
      const nx=clamp(ox+dx,minX,maxX);
      const ny=clamp(oy+dy,minY,maxY);
      card.dataset.tx=String(nx);
      card.dataset.ty=String(ny);
      card.style.setProperty('--tx',nx.toFixed(1)+'px');
      card.style.setProperty('--ty',ny.toFixed(1)+'px');
    });

    const end=e=>{
      if(!active||e.pointerId!==pid)return;
      active=false;
      card.classList.remove('dragging');
      try{card.releasePointerCapture(pid)}catch(err){}
    };
    card.addEventListener('pointerup',end);
    card.addEventListener('pointercancel',end);
  });

  if(resetBtn){
    resetBtn.onclick=()=>{
      cards.forEach((c,i)=>{
        c.dataset.tx='0';c.dataset.ty='0';
        c.style.setProperty('--tx','0px');
        c.style.setProperty('--ty','0px');
        c.style.zIndex=String(3+i);
      });
      topZ=10;
      markDirty(false);
    };
  }

  /* Quick interactive triggers inside desk cards */
  const openLabBtn=$('#desk-open-lab');
  if(openLabBtn){
    openLabBtn.onclick=()=>{
      const sec=$('#schema');
      if(sec)sec.scrollIntoView({behavior:reduce?'auto':'smooth'});
    };
  }
  const openCertBtn=$('#desk-open-cert');
  if(openCertBtn){
    openCertBtn.onclick=()=>{
      const firstCert=$('#sertifikat .trk');
      if(firstCert)firstCert.click();
    };
  }
})();
