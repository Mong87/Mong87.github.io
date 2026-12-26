/* js/menu.js: Quiet top bar scroll state, active section tracking, Light/Dark theme toggle,
   Activity/SQL segmented tab switcher, and click-to-copy email button */
(()=>{
  const top=$('#topbar'),bar=$('.prog i'),thm=$('#theme'),thmTxt=$('#theme-txt');
  let q=0;
  const upd=()=>{
    q=0;
    if(top)top.classList.toggle('scrolled',scrollY>12);
    const max=root.scrollHeight-innerHeight;
    if(bar)bar.style.transform=`scaleX(${max>0?clamp(scrollY/max,0,1):0})`;
  };
  addEventListener('scroll',()=>{q||(q=requestAnimationFrame(upd))},{passive:true});
  addEventListener('DOMContentLoaded',upd);upd();

  /* Active link tracking for top navigation */
  const secs=['proyek','schema','tentang','aktivitas','kontak'];
  const so=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){
      const id=e.target.id;
      $$('.top-nav a').forEach(a=>a.classList.toggle('on',a.dataset.sec===id));
    }
  }),{rootMargin:'-30% 0px -55% 0px'});
  secs.forEach(id=>{const el=$('#'+id);if(el)so.observe(el)});

  /* Light (default) / Carbon Dark toggle */
  const syncTheme=()=>{
    const isDark=root.dataset.theme==='dark';
    if(thmTxt)thmTxt.textContent=isDark?'Light':'Dark';
  };
  syncTheme();
  if(thm)thm.onclick=()=>{
    const t=root.dataset.theme==='dark'?'light':'dark';
    root.dataset.theme=t;syncTheme();
    try{localStorage.setItem('theme12',t)}catch(e){}
  };

  /* Activity vs SQL Console segmented switcher */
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
      cp.classList.add('done');cp.textContent='Copied';
      clearTimeout(tm);
      tm=setTimeout(()=>{cp.classList.remove('done');cp.textContent='Copy'},1800);
    };
  }
})();
