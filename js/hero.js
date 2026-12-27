/* js/hero.js: Soul Society Kyoka Suigetsu Shatter Switcher, 60fps spring-lerp Seireitei skyline parallax,
   quick-inspect bindings, silky rAF smooth scroll, mobile drawer, Activity/SQL toggle, and email copy */
(()=>{
  const telProj=(CFG.projects||[]).find(p=>p.artifact==='telemetry')||{};
  const telLight=telProj.imgLight||'assets/img/mong87-light.svg';
  const telDark=telProj.imgDark||'assets/img/mong87-dark.svg';

  /* 1. Seireitei Night (Default) <-> Soul Society Daylight Switcher with Kyoka Suigetsu Shatter FX */
  const tBtn=$('#theme-btn'),kSeal=$('#kyoka-seal'),hShatter=$('#hero-shatter');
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
    try{localStorage.setItem('mong87_ss_mode',next)}catch(e){}
    syncThemeAssets();
  };
  const shatterSwitch=triggerEl=>{
    const next=root.dataset.theme==='light'?'night':'light';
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

  /* 2. Calm 60fps Spring-Lerp Parallax across Seireitei Skyline Vector */
  const heroSec=$('.hero'),skyEl=$('#seireitei-skyline');
  if(heroSec&&skyEl&&!reduce){
    let bx=0,by=0,tbx=0,tby=0,pRaf=0;
    const stepParallax=()=>{
      bx+=(tbx-bx)*.075;
      by+=(tby-by)*.075;
      skyEl.style.setProperty('--bpx',bx.toFixed(2)+'px');
      skyEl.style.setProperty('--bpy',by.toFixed(2)+'px');
      if(Math.abs(tbx-bx)+Math.abs(tby-by)>.05){
        pRaf=requestAnimationFrame(stepParallax);
      }else{
        bx=tbx;by=tby;
        skyEl.style.setProperty('--bpx',bx.toFixed(2)+'px');
        skyEl.style.setProperty('--bpy',by.toFixed(2)+'px');
        pRaf=0;
      }
    };
    const wake=()=>{if(!pRaf)pRaf=requestAnimationFrame(stepParallax)};
    heroSec.addEventListener('pointermove',e=>{
      const r=heroSec.getBoundingClientRect();
      const nx=(e.clientX-r.left)/Math.max(1,r.width)-.5;
      const ny=(e.clientY-r.top)/Math.max(1,r.height)-.5;
      tbx=-nx*16;tby=-ny*8;
      wake();
    },{passive:true});
    heroSec.addEventListener('pointerleave',()=>{tbx=0;tby=0;wake()});
  }

  /* Quick-inspect bindings for Hero bottom cinema index rail */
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

  /* 4. Scroll reading hairline + active nav highlight (incl. bottom #contact) */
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
