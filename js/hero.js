/* js/hero.js: Circular Midnight/Light switcher + Telemetry SVG sync, 3D card-shuffle Hero deck,
   adaptive frosted header over Warm Ivory #about, mobile drawer, scroll hairline, Activity/SQL toggle, and email copy */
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
  const tBtn=$('#theme-btn'),kSeal=$('#kyoka-seal');
  const syncThemeAssets=()=>{
    const isLight=root.dataset.theme==='light';
    if(tBtn)tBtn.setAttribute('aria-pressed',String(isLight));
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
  if(tBtn)tBtn.onclick=()=>shatterSwitch(tBtn);
  if(kSeal)kSeal.onclick=()=>shatterSwitch(kSeal);
  syncThemeAssets();
  queueMicrotask(syncThemeAssets);

  /* 2. 3D Perspective Card-Shuffle Hero Deck (physical deal-out sweep + hover tilt + gentle auto-cycle) */
  const fan=$('#hero-fan'),fanCap=$('#fan-cap'),fanDots=$$('#fan-dots i');
  if(fan){
    const shots=$$('.fan-shot',fan);
    const labels=['01 / 03 \u2014 JOMOKCINEMA','02 / 03 \u2014 Studio Seat Picker','03 / 03 \u2014 Habit Tracker'];
    let topIdx=0,dealing=false,hovering=false,autoId=0;

    const commitSlots=()=>{
      topIdx=(topIdx+1)%shots.length;
      shots.forEach((el,i)=>{
        const slot=(i-topIdx+shots.length)%shots.length;
        el.dataset.slot=String(slot);
      });
      if(fanCap)fanCap.textContent=labels[topIdx];
      fanDots.forEach((d,i)=>d.classList.toggle('on',i===topIdx));
    };

    const startAuto=()=>{
      clearInterval(autoId);
      if(reduce)return;
      autoId=setInterval(()=>{
        if(!hovering&&!document.hidden&&scrollY<innerHeight*.75)cycle(false);
      },7500);
    };

    const cycle=(manual=true)=>{
      if(dealing||!shots.length)return;
      if(manual)startAuto();
      if(reduce){commitSlots();return}
      const front=shots[topIdx];
      dealing=true;
      front.classList.add('dealing');
      setTimeout(()=>{
        commitSlots();
        front.classList.remove('dealing');
        setTimeout(()=>{dealing=false},220);
      },240);
    };

    fan.addEventListener('click',()=>cycle(true));
    fan.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cycle(true)}});

    if(!reduce){
      fan.addEventListener('pointerenter',()=>{hovering=true});
      fan.addEventListener('pointermove',e=>{
        const r=fan.getBoundingClientRect();
        const nx=(e.clientX-r.left)/r.width-.5;
        const ny=(e.clientY-r.top)/r.height-.5;
        fan.style.setProperty('--frx',(-ny*10).toFixed(2)+'deg');
        fan.style.setProperty('--fry',(nx*13).toFixed(2)+'deg');
      });
      fan.addEventListener('pointerleave',()=>{
        hovering=false;
        fan.style.setProperty('--frx','0deg');
        fan.style.setProperty('--fry','0deg');
      });
      startAuto();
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

  /* Silky cancelable smooth scroll for all in-page nav links (never stalls on long scrolls or repeat clicks) */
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
