/* js/hero.js: Yokoso Soul Society split curtain, Kyoka Suigetsu theme switcher, quick-inspect,
   silky rAF smooth scroll, mobile drawer, Activity/SQL toggle, and email copy */
(()=>{
  const telProj=(CFG.projects||[]).find(p=>p.artifact==='telemetry')||{};
  const telLight=telProj.imgLight||'assets/img/mong87-light.svg';
  const telDark=telProj.imgDark||'assets/img/mong87-dark.svg';

  /* 0. Cinematic "Yokoso, Watashi no Soul Society" split-curtain entrance (1.45s total, replayable!) */
  const curtain=$('#ss-curtain');
  let cT1=0,cT2=0;
  const playIntro=()=>{
    if(!curtain||reduce){if(curtain)curtain.hidden=true;return}
    clearTimeout(cT1);clearTimeout(cT2);
    curtain.hidden=false;
    curtain.classList.remove('open');
    void curtain.offsetWidth;
    cT1=setTimeout(()=>curtain.classList.add('open'),1050);
    cT2=setTimeout(()=>{curtain.hidden=true},1880);
  };
  playIntro();
  const repBtn=$('#replay-intro');
  if(repBtn)repBtn.onclick=()=>{window.scrollTo({top:0,behavior:'instant'});playIntro()};

  /* 1. Monochrome Obsidian (Default) <-> Manga Paper Light Switcher with Kyoka Suigetsu Glass Cut */
  const tBtn=$('#theme-btn'),kSeal=$('#kyoka-seal');
  const syncThemeAssets=()=>{
    const isLight=root.dataset.theme==='light';
    if(tBtn)tBtn.setAttribute('aria-pressed',String(isLight));
    const src=isLight?telLight:telDark;
    const projTel=$('#proj-tel-img');
    if(projTel)projTel.src=src;
    window.dispatchEvent(new Event('themechange'));
  };
  const applyTheme=next=>{
    if(next==='light')root.dataset.theme='light';else delete root.dataset.theme;
    try{localStorage.setItem('mong87_mode',next)}catch(e){}
    syncThemeAssets();
  };
  const shatterSwitch=triggerEl=>{
    const next=root.dataset.theme==='light'?'dark':'light';
    const r=triggerEl.getBoundingClientRect();
    const ox=Math.round(r.left+r.width/2),oy=Math.round(r.top+r.height/2);
    if(window.triggerKyokaShatter&&!reduce){
      window.triggerKyokaShatter(ox,oy,()=>applyTheme(next));
    }else{
      applyTheme(next);
    }
  };
  [tBtn,kSeal].forEach(el=>{if(el)el.onclick=()=>shatterSwitch(el)});
  syncThemeAssets();
  queueMicrotask(syncThemeAssets);

  /* Quick-inspect bindings for Hero direct index */
  $$('[data-hero-inspect]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      if(window.openProjectModal){
        window.openProjectModal(+btn.dataset.heroInspect,btn.dataset.heroMode||undefined);
      }
    });
  });

  /* 2. Mobile navigation drawer */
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

  /* 3. Scroll reading hairline + active nav highlight (incl. bottom #contact) */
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

  /* Silky cancelable smooth scroll for all in-page nav links */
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

  $$('.nav a[href^="#"], .mdrawer a[href^="#"], .id[href="#top"], .hl-index a[href^="#"]').forEach(a=>{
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
        return clamp(target.getBoundingClientRect().top+scrollY-56,0,maxY);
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

  /* 4. Activity / SQL Console tab toggle */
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

  /* 5. Oversized Click-to-Copy Email */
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
