/* js/hero.js: Aizen Kyoka Suigetsu Shatter-Glass Reality Switcher, multi-plane Hero parallax,
   Hero mirror-shard quick inspector, adaptive frosted header, silky rAF smooth scroll,
   mobile drawer, Activity/SQL toggle, and click-to-copy email */
(()=>{
  const telProj=(CFG.projects||[]).find(p=>p.artifact==='telemetry')||{};
  const telLight=telProj.imgLight||'assets/img/mong87-light.svg';
  const telDark=telProj.imgDark||'assets/img/mong87-dark.svg';
  const topWrap=$('.top-wrap');
  const aboutSec=$('#about');

  const syncHeaderSurface=()=>{
    if(!topWrap||!aboutSec)return;
    if(root.dataset.theme==='light'){topWrap.classList.remove('over-light');return}
    const r=aboutSec.getBoundingClientRect();
    topWrap.classList.toggle('over-light',r.top<=66&&r.bottom>66);
  };

  /* 1. Muken Abyss (Default) <-> Kyoka Suigetsu Moonlit Mirror Switcher with Shatter-Glass FX */
  const tBtn=$('#theme-btn'),kSeal=$('#kyoka-seal'),hShatter=$('#hero-shatter'),hudLbl=$('#hud-mode-lbl');
  const syncThemeAssets=()=>{
    const isLight=root.dataset.theme==='light';
    if(tBtn)tBtn.setAttribute('aria-pressed',String(isLight));
    if(hudLbl)hudLbl.textContent=isLight?'MOONLIT MIRROR \u00B7 \u6C34\u6708':'MUKEN SEAL \u00B7 \u93E1\u82B1\u6C34\u6708';
    const src=isLight?telLight:telDark;
    const projTel=$('#proj-tel-img');
    if(projTel)projTel.src=src;
    syncHeaderSurface();
    window.dispatchEvent(new Event('themechange'));
  };
  const applyTheme=next=>{
    if(next==='light')root.dataset.theme='light';else delete root.dataset.theme;
    try{localStorage.setItem('mong87_aizen_mode',next)}catch(e){}
    syncThemeAssets();
  };
  const shatterSwitch=triggerEl=>{
    const next=root.dataset.theme==='light'?'muken':'light';
    const r=triggerEl.getBoundingClientRect();
    const ox=Math.round(r.left+r.width/2),oy=Math.round(r.top+r.height/2);
    if(window.triggerKyokaShatter&&!reduce){
      window.triggerKyokaShatter(ox,oy,()=>applyTheme(next));
    }else{
      applyTheme(next);
    }
  };
  [tBtn,kSeal,hShatter].forEach(el=>{if(el)el.onclick=()=>shatterSwitch(el)});
  syncThemeAssets();
  queueMicrotask(syncThemeAssets);

  /* 2. 60fps Spring-Lerp Multi-Plane Parallax across Aizen Bankai Hero Art & Rotating Kido Seal */
  const heroSec=$('.hero'),heroBg=$('#hero-bg'),kidoSeal=$('#kido-seal');
  if(heroSec&&!reduce){
    let bx=0,by=0,sx=0,sy=0,tbx=0,tby=0,tsx=0,tsy=0,pRaf=0;
    const stepParallax=()=>{
      bx+=(tbx-bx)*.08;
      by+=(tby-by)*.08;
      sx+=(tsx-sx)*.065;
      sy+=(tsy-sy)*.065;
      if(heroBg){
        heroBg.style.setProperty('--bpx',bx.toFixed(2)+'px');
        heroBg.style.setProperty('--bpy',by.toFixed(2)+'px');
      }
      if(kidoSeal){
        kidoSeal.style.setProperty('--spx',sx.toFixed(2)+'px');
        kidoSeal.style.setProperty('--spy',sy.toFixed(2)+'px');
      }
      if(Math.abs(tbx-bx)+Math.abs(tby-by)+Math.abs(tsx-sx)+Math.abs(tsy-sy)>.06){
        pRaf=requestAnimationFrame(stepParallax);
      }else{
        bx=tbx;by=tby;sx=tsx;sy=tsy;
        if(heroBg){heroBg.style.setProperty('--bpx',bx.toFixed(2)+'px');heroBg.style.setProperty('--bpy',by.toFixed(2)+'px')}
        if(kidoSeal){kidoSeal.style.setProperty('--spx',sx.toFixed(2)+'px');kidoSeal.style.setProperty('--spy',sy.toFixed(2)+'px')}
        pRaf=0;
      }
    };
    const wake=()=>{if(!pRaf)pRaf=requestAnimationFrame(stepParallax)};
    heroSec.addEventListener('pointermove',e=>{
      const r=heroSec.getBoundingClientRect();
      const nx=(e.clientX-r.left)/Math.max(1,r.width)-.5;
      const ny=(e.clientY-r.top)/Math.max(1,r.height)-.5;
      tbx=-nx*24;tby=-ny*16;
      tsx=nx*36;tsy=ny*24;
      wake();
    },{passive:true});
    heroSec.addEventListener('pointerleave',()=>{
      tbx=0;tby=0;tsx=0;tsy=0;wake();
    });
  }

  /* Quick-inspect bindings for Hero Mirror-Shard project strip */
  $$('[data-hero-inspect]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      if(window.openProjectModal){
        window.openProjectModal(+btn.dataset.heroInspect,btn.dataset.heroMode||undefined);
      }
    });
  });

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

  /* 4. Scroll reading hairline + active nav highlight (incl. bottom #contact) + adaptive frosted header */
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
    syncHeaderSurface();
  };
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',syncHeaderSurface);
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

  $$('.nav a[href^="#"], .mdrawer a[href^="#"], .id[href="#top"], .hero-actions a[href^="#"]').forEach(a=>{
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
        return clamp(target.getBoundingClientRect().top+scrollY-64,0,maxY);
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
