/* js/hero.js: Hero real-screenshot showcase switcher, scroll progress, sticky nav highlight, mobile drawer, Activity/SQL tabs, Copy email */
(()=>{
  /* 1. Hero 4-slide real-screenshot showcase */
  const ITEMS=[
    {t:'JOMOKCINEMA',s:'PHP \u00B7 MySQL 3NF \u00B7 Google Cloud Run',light:false,live:'https://jomokcinema-821070928982.asia-south1.run.app',code:'https://github.com/Mong87/jomokcinema'},
    {t:'JOMOKCINEMA \u2014 Seat Selection',s:'db_jomokcinema \u00B7 13 tables & views \u00B7 15-min seat hold',light:false,live:'https://jomokcinema-821070928982.asia-south1.run.app',code:'https://github.com/Mong87/jomokcinema'},
    {t:'Habit Tracker',s:'Vanilla JavaScript \u00B7 LocalStorage \u00B7 12-week heatmap',light:true,live:'https://mong87.github.io/habit-tracker/',code:'https://github.com/Mong87/habit-tracker'},
    {t:'Mong87 Profile Telemetry',s:'Python \u00B7 GitHub Actions \u00B7 WakaTime \u00B7 SVG',light:true,live:'https://github.com/Mong87',code:'https://github.com/Mong87/Mong87'}
  ];
  const grid=$('#stage-grid'),vp=$('#vp'),imgs=$$('.slide-img'),tabs=$$('.st-item');
  const capT=$('#cap-t'),capS=$('#cap-s'),capLive=$('#cap-live'),capCode=$('#cap-code');
  if(grid&&vp&&imgs.length){
    let cur=0,timer=0,paused=false;
    const resetTimer=()=>{
      clearInterval(timer);
      if(reduce)return;
      timer=setInterval(()=>{if(!paused)show(cur+1)},5500);
    };
    const show=i=>{
      cur=(i+ITEMS.length)%ITEMS.length;
      const it=ITEMS[cur];
      vp.classList.toggle('is-light',it.light);
      imgs.forEach((im,k)=>im.classList.toggle('on',k===cur));
      tabs.forEach((tb,k)=>{
        const on=k===cur;
        tb.classList.toggle('on',on);
        tb.setAttribute('aria-selected',String(on));
        if(on){
          const p=$('.st-prog',tb);
          if(p){p.style.animation='none';p.offsetHeight;p.style.animation=''}
        }
      });
      if(capT)capT.textContent=it.t;
      if(capS)capS.textContent=it.s;
      if(capLive)capLive.href=it.live;
      if(capCode)capCode.href=it.code;
      resetTimer();
    };
    tabs.forEach((tb,k)=>{
      tb.addEventListener('click',()=>show(k));
      tb.addEventListener('pointerenter',()=>{if(cur!==k)show(k)});
    });
    grid.addEventListener('pointerenter',()=>{paused=true;grid.classList.add('paused')});
    grid.addEventListener('pointerleave',()=>{paused=false;grid.classList.remove('paused')});
    vp.addEventListener('click',()=>show(cur+1));
    if(!reduce){
      vp.addEventListener('pointermove',e=>{
        const r=vp.getBoundingClientRect();
        const dx=((e.clientX-r.left)/r.width-.5)*-10;
        const dy=((e.clientY-r.top)/r.height-.5)*-8;
        vp.style.setProperty('--px',dx.toFixed(1)+'px');
        vp.style.setProperty('--py',dy.toFixed(1)+'px');
      });
      vp.addEventListener('pointerleave',()=>{
        vp.style.setProperty('--px','0px');
        vp.style.setProperty('--py','0px');
      });
    }
    show(0);
  }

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

  /* 3. Scroll reading hairline + active nav link highlight */
  const prog=$('.prog');
  const navLinks=$$('.nav a');
  const sections=navLinks.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  const onScroll=()=>{
    const h=document.documentElement.scrollHeight-innerHeight;
    if(prog)prog.style.setProperty('--p',h>0?clamp(scrollY/h,0,1):0);
    let activeId='';
    const y=scrollY+140;
    sections.forEach(sec=>{if(sec.offsetTop<=y)activeId='#'+sec.id});
    navLinks.forEach(a=>a.classList.toggle('on',a.getAttribute('href')===activeId));
  };
  addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  /* 4. Activity / SQL Console segmented toggle */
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

  /* 5. Copy email button */
  const copyBtn=$('#copy-mail');
  if(copyBtn&&CFG.email){
    copyBtn.onclick=()=>{
      const done=()=>{
        copyBtn.textContent='Copied \u2713';copyBtn.classList.add('ok');
        setTimeout(()=>{copyBtn.textContent='Copy email';copyBtn.classList.remove('ok')},1800);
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
