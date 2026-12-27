/* js/hero.js: Warm Daylight / Charcoal theme switcher, Hero mini-player sync,
   quick-inspect, silky cancelable smooth scroll, mobile drawer, Activity/SQL toggle, and email copy */
(()=>{
  const telProj=(CFG.projects||[]).find(p=>p.artifact==='telemetry')||{};
  const telLight=telProj.imgLight||'assets/img/mong87-light.svg';
  const telDark=telProj.imgDark||'assets/img/mong87-dark.svg';

  /* 1. Warm Daylight Studio (Default) <-> Clean Warm Charcoal Dark Mode */
  const tBtn=$('#theme-btn');
  const syncThemeAssets=()=>{
    const isDark=root.dataset.theme==='dark';
    if(tBtn){
      tBtn.setAttribute('aria-pressed',String(isDark));
      tBtn.title=isDark?'Switch to light mode':'Switch to dark mode';
    }
    const projTel=$('#proj-tel-img');
    if(projTel)projTel.src=isDark?telDark:telLight;
    window.dispatchEvent(new Event('themechange'));
  };
  const applyTheme=next=>{
    if(next==='dark')root.dataset.theme='dark';else delete root.dataset.theme;
    try{localStorage.setItem('mong87_studio_theme',next)}catch(e){}
    syncThemeAssets();
  };
  if(tBtn){
    tBtn.onclick=()=>applyTheme(root.dataset.theme==='dark'?'light':'dark');
  }
  syncThemeAssets();
  queueMicrotask(syncThemeAssets);

  /* 2. Hero Mini-Player Card sync with #maud / #hplay */
  const hbMusic=$('#hb-music'),hbPlay=$('#hb-play'),hbSt=$('#hb-audio-st'),hbProg=$('#hb-prog');
  const aud=$('#maud'),hPlay=$('#hplay');
  if(hbPlay&&hPlay){
    hbPlay.addEventListener('click',()=>hPlay.click());
  }
  if(aud&&hbMusic){
    const syncMini=on=>{
      hbMusic.classList.toggle('go',on);
      if(hbSt)hbSt.textContent=on?'Playing':'Ready';
    };
    aud.addEventListener('play',()=>syncMini(true));
    aud.addEventListener('pause',()=>syncMini(false));
    aud.addEventListener('timeupdate',()=>{
      if(hbProg&&aud.duration)hbProg.style.setProperty('--p',(aud.currentTime/aud.duration*100).toFixed(1)+'%');
    });
  }

  /* 3. Quick-inspect bindings for Hero Bento cards */
  $$('[data-hero-inspect]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      if(window.openProjectModal){
        window.openProjectModal(+btn.dataset.heroInspect,btn.dataset.heroMode||undefined);
      }
    });
  });

  /* 4. Mobile navigation drawer */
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

  /* 5. Scroll reading hairline + active nav highlight */
  const prog=$('.prog');
  const navLinks=$$('.nav a');
  const sections=navLinks.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  const contactSec=$('#contact');
  const onScroll=()=>{
    const maxY=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    if(prog)prog.style.setProperty('--p',maxY>0?clamp(scrollY/maxY,0,1):0);
    let activeId='';
    const y=scrollY+160;
    sections.forEach(sec=>{if(sec.offsetTop<=y)activeId='#'+sec.id});
    if(contactSec){
      const cr=contactSec.getBoundingClientRect();
      if(scrollY>=maxY-60||cr.top<=innerHeight*.45)activeId='#contact';
    }
    navLinks.forEach(a=>a.classList.toggle('on',a.getAttribute('href')===activeId));
  };
  addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  /* Silky cancelable smooth scroll for all in-page navigation links */
  let scrollRaf=0;
  const stopSmooth=()=>{if(scrollRaf){cancelAnimationFrame(scrollRaf);scrollRaf=0}};
  addEventListener('wheel',stopSmooth,{passive:true});
  addEventListener('touchstart',stopSmooth,{passive:true});

  const smoothScrollTo=(getDest,onDone)=>{
    stopSmooth();
    if(reduce){window.scrollTo({top:getDest(),behavior:'instant'});if(onDone)onDone();return}
    const startY=scrollY,t0=performance.now();
    const dist=Math.abs(getDest()-startY);
    const dur=clamp(Math.round(360+dist*.055),420,760);
    const step=now=>{
      const p=clamp((now-t0)/dur,0,1);
      const ease=1-Math.pow(1-p,3);
      const dest=getDest();
      window.scrollTo({top:startY+(dest-startY)*ease,behavior:'instant'});
      if(p<1){scrollRaf=requestAnimationFrame(step)}
      else{scrollRaf=0;window.scrollTo({top:getDest(),behavior:'instant'});onScroll();if(onDone)onDone()}
    };
    scrollRaf=requestAnimationFrame(step);
  };

  $$('.nav a[href^="#"], .nav-cta[href^="#"], .mdrawer a[href^="#"], .id[href="#top"], .hero-actions a[href^="#"], .hero-bento a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const href=a.getAttribute('href');
      if(!href||href==='#')return;
      const target=$(href);
      if(!target)return;
      e.preventDefault();
      if(mdrawer&&!mdrawer.hidden){
        mdrawer.hidden=true;
        if(mbtn)mbtn.setAttribute('aria-expanded','false');
      }
      const isBottom=href==='#contact';
      const getDest=()=>{
        const maxY=Math.max(0,document.documentElement.scrollHeight-innerHeight);
        if(href==='#top')return 0;
        if(isBottom)return maxY;
        return clamp(target.getBoundingClientRect().top+scrollY-80,0,maxY);
      };
      smoothScrollTo(getDest,()=>{
        if(isBottom){
          const mail=$('#copy-mail');
          if(mail){mail.classList.remove('ping');void mail.offsetWidth;mail.classList.add('ping')}
        }
      });
      try{history.replaceState(null,'',href)}catch(err){}
    });
  });

  /* 6. Activity / SQL Console tab toggle */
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

  /* 7. Click-to-Copy Email (Hero quick button + Closing oversized button) */
  const copyText=(text,onDone)=>{
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(onDone).catch(()=>{
        const t=mk('textarea');t.value=text;document.body.append(t);t.select();document.execCommand('copy');t.remove();onDone();
      });
    }else{
      const t=mk('textarea');t.value=text;document.body.append(t);t.select();document.execCommand('copy');t.remove();onDone();
    }
  };

  const heroCopy=$('#hero-copy-mail');
  if(heroCopy&&CFG.email){
    let hTimer=0;
    heroCopy.onclick=()=>{
      copyText(CFG.email,()=>{
        clearTimeout(hTimer);
        heroCopy.textContent='Copied email \u2713';
        heroCopy.classList.add('copied');
        hTimer=setTimeout(()=>{
          heroCopy.textContent='Copy email';
          heroCopy.classList.remove('copied');
        },1900);
      });
    };
  }

  const copyBtn=$('#copy-mail'),fb=$('#mail-fb');
  if(copyBtn&&CFG.email){
    let cTimer=0;
    copyBtn.textContent=CFG.email;
    copyBtn.onclick=()=>{
      copyText(CFG.email,()=>{
        if(fb){
          clearTimeout(cTimer);
          fb.textContent='Copied \u2713';fb.classList.add('ok');
          cTimer=setTimeout(()=>{fb.textContent='Copy';fb.classList.remove('ok')},1900);
        }
      });
    };
  }
})();
