/* js/menu.js: Draggable floating glassmorphic nav pill, dropdown drawer, scroll progress, and Light/Dark marble switch */
(()=>{
  const wrap=$('#nav-float'),pill=$('#nav-pill'),btn=$('#burger'),drawer=$('#nav-drawer'),thm=$('#theme'),thmTxt=$('#theme-txt');
  const setOpen=o=>{
    if(!drawer||!btn)return;
    drawer.hidden=!o;
    btn.setAttribute('aria-expanded',String(o));
  };
  if(btn)btn.onclick=e=>{e.stopPropagation();setOpen(drawer.hidden)};
  if(drawer)$$('a',drawer).forEach(a=>a.addEventListener('click',()=>setOpen(false)));
  document.addEventListener('click',e=>{
    if(drawer&&!drawer.hidden&&wrap&&!wrap.contains(e.target))setOpen(false);
  });
  addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false)});

  /* Smooth pointer dragging on the floating top-left glassmorphic pill */
  if(wrap&&pill){
    let down=false,moved=false,pid=null,sx=0,sy=0,ox=0,oy=0,nx=0,ny=0;
    pill.addEventListener('pointerdown',e=>{
      if(e.button!==0||e.target.closest('button,a'))return;
      down=true;moved=false;pid=e.pointerId;
      sx=e.clientX;sy=e.clientY;ox=nx;oy=ny;
      pill.setPointerCapture(pid);
    });
    pill.addEventListener('pointermove',e=>{
      if(!down||e.pointerId!==pid)return;
      const dx=e.clientX-sx,dy=e.clientY-sy;
      if(!moved&&Math.hypot(dx,dy)>4){moved=true;pill.classList.add('dragging')}
      if(!moved)return;
      nx=clamp(ox+dx,-16,window.innerWidth-170);
      ny=clamp(oy+dy,-16,window.innerHeight-110);
      wrap.style.setProperty('--nx',nx.toFixed(1)+'px');
      wrap.style.setProperty('--ny',ny.toFixed(1)+'px');
    });
    const end=e=>{
      if(!down||e.pointerId!==pid)return;
      down=false;pill.classList.remove('dragging');
      try{pill.releasePointerCapture(pid)}catch(err){}
    };
    pill.addEventListener('pointerup',end);
    pill.addEventListener('pointercancel',end);
  }

  /* Hairline top scroll progress */
  const bar=$('.prog i');let q=0;
  const upd=()=>{
    q=0;
    const max=root.scrollHeight-innerHeight;
    if(bar)bar.style.transform=`scaleX(${max>0?clamp(scrollY/max,0,1):0})`;
  };
  addEventListener('scroll',()=>{q||(q=requestAnimationFrame(upd))},{passive:true});
  addEventListener('DOMContentLoaded',upd);upd();

  /* Light Limestone (default) <-> Nocturnal Marble Dark Mode */
  const syncTheme=()=>{
    const isDark=root.dataset.theme==='dark';
    if(thmTxt)thmTxt.textContent=isDark?'Light Mode':'Dark Mode';
  };
  syncTheme();
  if(thm)thm.onclick=()=>{
    const t=root.dataset.theme==='dark'?'light':'dark';
    root.dataset.theme=t;syncTheme();
    try{localStorage.setItem('theme10',t)}catch(e){}
  };
})();
