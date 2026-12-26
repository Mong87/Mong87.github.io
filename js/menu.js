/* js/menu.js: Adaptive floating corner chrome, full-screen curtain menu, spring cursor ring,
   magnetic links, Activity/SQL switcher, and click-to-copy email */
(()=>{
  const bar=$('.prog i'),chrome=$('#chrome'),mBtn=$('#mbtn'),curt=$('#curtain');
  const darkIds=['home','schema','kontak'];

  let q=0;
  const upd=()=>{
    q=0;
    const max=root.scrollHeight-innerHeight;
    if(bar)bar.style.transform=`scaleX(${max>0?clamp(scrollY/max,0,1):0})`;

    /* Adapt floating corner chrome ink to current chapter background */
    if(chrome&&!(curt&&curt.classList.contains('open'))){
      let onDark=false;
      for(const id of darkIds){
        const el=$('#'+id);
        if(!el)continue;
        const r=el.getBoundingClientRect();
        if(r.top<=48&&r.bottom>=48){onDark=true;break}
      }
      chrome.classList.toggle('on-light',!onDark);
    }
  };
  addEventListener('scroll',()=>{q||(q=requestAnimationFrame(upd))},{passive:true});
  addEventListener('resize',()=>{q||(q=requestAnimationFrame(upd))},{passive:true});
  addEventListener('DOMContentLoaded',upd);upd();

  /* Full-screen curtain menu */
  const setMenu=open=>{
    if(!curt||!mBtn)return;
    curt.classList.toggle('open',open);
    mBtn.setAttribute('aria-expanded',String(open));
    const lbl=$('.mlbl',mBtn);if(lbl)lbl.textContent=open?'Close':'Menu';
    if(open&&chrome)chrome.classList.remove('on-light');else upd();
  };
  if(mBtn)mBtn.onclick=()=>setMenu(!curt.classList.contains('open'));
  if(curt){
    $$('a',curt).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&curt.classList.contains('open'))setMenu(false)});
  }

  /* Spring cursor ring + magnetic pull on Hero links */
  if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    const ring=mk('div','cur-ring');ring.setAttribute('aria-hidden','true');
    document.body.append(ring);
    let tx=-100,ty=-100,cx=-100,cy=-100,craf=0;
    const tick=()=>{
      cx+=(tx-cx)*0.18;cy+=(ty-cy)*0.18;
      ring.style.transform=`translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      if(Math.hypot(tx-cx,ty-cy)>0.2)craf=requestAnimationFrame(tick);else craf=0;
    };
    addEventListener('pointermove',e=>{
      tx=e.clientX;ty=e.clientY;ring.classList.add('vis');
      if(!craf)craf=requestAnimationFrame(tick);
      const hit=e.target.closest('a,button,.ex-card,.trk,.en-node,.tb');
      ring.classList.toggle('big',!!hit);
    },{passive:true});
    document.addEventListener('pointerleave',()=>ring.classList.remove('vis'));

    $$('.mag-link').forEach(el=>{
      el.addEventListener('pointermove',e=>{
        const r=el.getBoundingClientRect();
        const dx=(e.clientX-(r.left+r.width/2))*0.18;
        const dy=(e.clientY-(r.top+r.height/2))*0.24;
        el.style.transform=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
      });
      el.addEventListener('pointerleave',()=>{el.style.transform=''});
    });
  }

  /* Activity vs SQL Console segmented switch */
  const tabAct=$('#tab-act'),tabSql=$('#tab-sql'),pAct=$('#panel-act'),pSql=$('#panel-sql');
  const setTab=which=>{
    const isSql=which==='sql';
    if(tabAct)tabAct.setAttribute('aria-pressed',String(!isSql));
    if(tabSql)tabSql.setAttribute('aria-pressed',String(isSql));
    if(pAct)pAct.hidden=isSql;
    if(pSql)pSql.hidden=!isSql;
    if(isSql){const inp=$('#sqi');if(inp)inp.focus({preventScroll:true})}
  };
  if(tabAct)tabAct.onclick=()=>setTab('act');
  if(tabSql)tabSql.onclick=()=>setTab('sql');

  /* Click-to-copy email address */
  const cp=$('#copy-mail');
  if(cp){
    let tm=0;
    cp.onclick=async()=>{
      const val=CFG.email||'raymondtompeter99@gmail.com';
      try{await navigator.clipboard.writeText(val)}catch(e){
        const ta=document.createElement('textarea');ta.value=val;ta.style.cssText='position:fixed;opacity:0';
        document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();
      }
      cp.classList.add('done');cp.textContent='Copied \u2713';
      clearTimeout(tm);
      tm=setTimeout(()=>{cp.classList.remove('done');cp.textContent='Copy'},1800);
    };
  }
})();
