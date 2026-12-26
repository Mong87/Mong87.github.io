/* js/menu.js: Hardware instrument bar active section tracking, scroll progress hairline,
   live cursor X/Y coordinate telemetry, Dark Obsidian / Braun Silver rotary switch,
   Telemetry/SQL tab switch, and click-to-copy email button */
(()=>{
  const bar=$('.prog i'),thm=$('#theme'),thmTxt=$('#theme-txt'),xyEl=$('#cur-xy');
  let q=0;
  const upd=()=>{
    q=0;
    const max=root.scrollHeight-innerHeight;
    if(bar)bar.style.transform=`scaleX(${max>0?clamp(scrollY/max,0,1):0})`;
  };
  addEventListener('scroll',()=>{q||(q=requestAnimationFrame(upd))},{passive:true});
  addEventListener('DOMContentLoaded',upd);upd();

  /* Live cursor coordinate readout in Hero instrument telemetry strip */
  if(xyEl&&!reduce){
    let xraf=0,lx=0,ly=0;
    addEventListener('pointermove',e=>{
      lx=Math.round(e.clientX);ly=Math.round(e.clientY);
      if(!xraf)xraf=requestAnimationFrame(()=>{
        xraf=0;
        xyEl.textContent=`${String(lx).padStart(4,'0')} X ${String(ly).padStart(4,'0')} Y`;
      });
    },{passive:true});
  }

  /* Active section tracking on top instrument nav */
  const secs=['proyek','schema','tentang','aktivitas','kontak'];
  const so=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){
      const id=e.target.id;
      $$('.top-nav a').forEach(a=>a.classList.toggle('on',a.dataset.sec===id));
    }
  }),{rootMargin:'-28% 0px -56% 0px'});
  secs.forEach(id=>{const el=$('#'+id);if(el)so.observe(el)});

  /* Rotary Theme Switch: Obsidian Dark (default) <-> Braun Silver Light */
  const syncTheme=()=>{
    const isLight=root.dataset.theme==='light';
    if(thmTxt)thmTxt.textContent=isLight?'LAB':'OBS';
  };
  syncTheme();
  if(thm)thm.onclick=()=>{
    const t=root.dataset.theme==='light'?'dark':'light';
    root.dataset.theme=t;syncTheme();
    try{localStorage.setItem('theme13',t)}catch(e){}
  };

  /* Telemetry vs SQL Console segmented switch */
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
      try{
        await navigator.clipboard.writeText(val);
      }catch(e){
        const ta=document.createElement('textarea');
        ta.value=val;ta.style.cssText='position:fixed;opacity:0';
        document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();
      }
      cp.classList.add('done');cp.textContent='COPIED \u2713';
      clearTimeout(tm);
      tm=setTimeout(()=>{cp.classList.remove('done');cp.textContent='COPY EMAIL'},1800);
    };
  }
})();
