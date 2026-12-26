/* js/hero.js: Circular Light/Night switcher + Telemetry SVG sync, tactile Hero print-fan cycler,
   mobile drawer, scroll hairline, active nav highlight, Activity/SQL toggle, and mega email copy */
(()=>{
  const telProj=(CFG.projects||[]).find(p=>p.artifact==='telemetry')||{};
  const telLight=telProj.imgLight||'assets/img/mong87-light.svg';
  const telDark=telProj.imgDark||'assets/img/mong87-dark.svg';

  /* 1. Light <-> Night Theme Switcher with circular View Transition */
  const tBtn=$('#theme-btn');
  const syncThemeAssets=()=>{
    const isNight=root.dataset.theme==='night';
    if(tBtn)tBtn.setAttribute('aria-pressed',String(isNight));
    const src=isNight?telDark:telLight;
    const projTel=$('#proj-tel-img');
    if(projTel)projTel.src=src;
    window.dispatchEvent(new Event('themechange'));
  };
  const applyTheme=next=>{
    if(next==='night')root.dataset.theme='night';else delete root.dataset.theme;
    try{localStorage.setItem('mong87_theme',next)}catch(e){}
    syncThemeAssets();
  };
  if(tBtn){
    tBtn.onclick=()=>{
      const next=root.dataset.theme==='night'?'day':'night';
      const r=tBtn.getBoundingClientRect();
      root.style.setProperty('--tx',Math.round(r.left+r.width/2)+'px');
      root.style.setProperty('--ty',Math.round(r.top+r.height/2)+'px');
      if(document.startViewTransition&&!reduce){
        document.startViewTransition(()=>applyTheme(next));
      }else{
        applyTheme(next);
      }
    };
  }
  syncThemeAssets();
  queueMicrotask(syncThemeAssets);

  /* 2. Hero Tactile Fanned Print Stack (click or Enter/Space cycles front print + gentle drift) */
  const fan=$('#hero-fan'),fanCap=$('#fan-cap'),fanDots=$$('#fan-dots i');
  if(fan){
    const shots=$$('.fan-shot',fan);
    const labels=['01 / 03 \u2014 JOMOKCINEMA','02 / 03 \u2014 Studio Seat Picker','03 / 03 \u2014 Habit Tracker'];
    let topIdx=0;
    const cycle=()=>{
      topIdx=(topIdx+1)%shots.length;
      shots.forEach((el,i)=>{
        const slot=(i-topIdx+shots.length)%shots.length;
        el.dataset.slot=String(slot);
      });
      if(fanCap)fanCap.textContent=labels[topIdx];
      fanDots.forEach((d,i)=>d.classList.toggle('on',i===topIdx));
    };
    fan.addEventListener('click',cycle);
    fan.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cycle()}});
    if(!reduce){
      fan.addEventListener('pointermove',e=>{
        const r=fan.getBoundingClientRect();
        const fx=((e.clientX-r.left)/r.width-.5)*14;
        const fy=((e.clientY-r.top)/r.height-.5)*10;
        fan.style.setProperty('--fx',fx.toFixed(1)+'px');
        fan.style.setProperty('--fy',fy.toFixed(1)+'px');
      });
      fan.addEventListener('pointerleave',()=>{
        fan.style.setProperty('--fx','0px');
        fan.style.setProperty('--fy','0px');
      });
    }
  }

  /* 3. Mobile navigation drawer */
  const mbtn=$('#mbtn'),mdrawer=$('#mdrawer');
  if(mbtn&&mdrawer){
    const close=()=>{mdrawer.hidden=true;mbtn.setAttribute('aria-expanded','false')};
    mbtn.onclick=()=>{
      const open=mdrawer.hidden;
      mdrawer.hidden=!open;
      mbtn.setAttribute('aria-expanded',String(open));
    };
    $$('a',mdrawer).forEach(a=>a.addEventListener('click',close));
    addEventListener('resize',()=>{if(innerWidth>780)close()});
  }

  /* 4. Scroll reading hairline + active nav link highlight */
  const prog=$('.prog');
  const navLinks=$$('.nav a');
  const sections=navLinks.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  const onScroll=()=>{
    const h=document.documentElement.scrollHeight-innerHeight;
    if(prog)prog.style.setProperty('--p',h>0?clamp(scrollY/h,0,1):0);
    let activeId='';
    const y=scrollY+160;
    sections.forEach(sec=>{if(sec.offsetTop<=y)activeId='#'+sec.id});
    navLinks.forEach(a=>a.classList.toggle('on',a.getAttribute('href')===activeId));
  };
  addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  /* 5. Activity / SQL Console tab toggle */
  const tabAct=$('#tab-act'),tabSql=$('#tab-sql'),pAct=$('#panel-act'),pSql=$('#panel-sql');
  if(tabAct&&tabSql&&pAct&&pSql){
    const sw=isSql=>{
      tabAct.setAttribute('aria-pressed',String(!isSql));
      tabSql.setAttribute('aria-pressed',String(isSql));
      pAct.hidden=isSql;pSql.hidden=!isSql;
      if(isSql&&$('#sqi'))setTimeout(()=>$('#sqi').focus(),40);
    };
    tabAct.onclick=()=>sw(false);
    tabSql.onclick=()=>sw(true);
  }

  /* 6. Oversized Click-to-Copy Email */
  const copyBtn=$('#copy-mail'),fb=$('#mail-fb');
  if(copyBtn&&CFG.email){
    copyBtn.textContent=CFG.email;
    copyBtn.onclick=()=>{
      const done=()=>{
        if(fb){
          fb.textContent='Copied \u2713';fb.classList.add('ok');
          setTimeout(()=>{fb.textContent='Copy';fb.classList.remove('ok')},1900);
        }
      };
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(CFG.email).then(done).catch(()=>{
          const t=mk('textarea');t.value=CFG.email;document.body.append(t);t.select();document.execCommand('copy');t.remove();done();
        });
      }else{
        const t=mk('textarea');t.value=CFG.email;document.body.append(t);t.select();document.execCommand('copy');t.remove();done();
      }
    };
  }
})();
