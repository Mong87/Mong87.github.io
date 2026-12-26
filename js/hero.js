/* js/hero.js: Paper/Night circular-ripple switcher, 3D Holo @Mong87 Studio Pass, Hero real-screenshot stage,
   Interactive Desk Pinboard & Ink Stamp, live cursor coords, mobile drawer, scroll progress, Activity/SQL toggle, Copy email */
(()=>{
  const telProj=(CFG.projects||[]).find(p=>p.artifact==='telemetry')||{};
  const telLight=telProj.imgLight||'assets/img/mong87-light.svg';
  const telDark=telProj.imgDark||'assets/img/mong87-dark.svg';

  /* 1. Paper <-> Night Theme Switcher with circular View Transition & auto Telemetry SVG sync */
  const tBtn=$('#theme-btn'),tLbl=$('#theme-lbl');
  const syncThemeAssets=()=>{
    const isNight=root.dataset.theme==='night';
    if(tLbl)tLbl.textContent=isNight?'Paper':'Night';
    if(tBtn)tBtn.setAttribute('aria-pressed',String(isNight));
    const src=isNight?telDark:telLight;
    ['#hero-tel-img','#hero-tel-thumb','#proj-tel-img'].forEach(sel=>{
      const el=$(sel);if(el)el.src=src;
    });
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
  /* Re-sync once projects.js mounts #proj-tel-img */
  queueMicrotask(syncThemeAssets);

  /* 2. Signature Artifact #1: 3D Holographic @Mong87 Studio ID Pass */
  const idCard=$('#id-card');
  if(idCard){
    const toggleFlip=()=>{
      const fl=idCard.classList.toggle('flipped');
      idCard.setAttribute('aria-pressed',String(fl));
      idCard.classList.remove('tilting');
      idCard.style.setProperty('--rx','0deg');
      idCard.style.setProperty('--ry','0deg');
      idCard.style.setProperty('--ho','0');
    };
    idCard.addEventListener('click',toggleFlip);
    idCard.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleFlip()}});
    if(!reduce){
      idCard.addEventListener('pointermove',e=>{
        if(idCard.classList.contains('flipped'))return;
        const r=idCard.getBoundingClientRect();
        const nx=(e.clientX-r.left)/r.width,ny=(e.clientY-r.top)/r.height;
        idCard.classList.add('tilting');
        idCard.style.setProperty('--rx',((.5-ny)*14).toFixed(2)+'deg');
        idCard.style.setProperty('--ry',((nx-.5)*16).toFixed(2)+'deg');
        idCard.style.setProperty('--mx',(nx*100).toFixed(1)+'%');
        idCard.style.setProperty('--my',(ny*100).toFixed(1)+'%');
        idCard.style.setProperty('--ho','1');
      });
      idCard.addEventListener('pointerleave',()=>{
        idCard.classList.remove('tilting');
        idCard.style.setProperty('--rx','0deg');
        idCard.style.setProperty('--ry','0deg');
        idCard.style.setProperty('--ho','0');
      });
    }
  }

  /* 3. Hero 4-slide real-screenshot showcase */
  const ITEMS=[
    {t:'JOMOKCINEMA',s:'PHP \u00B7 MySQL 3NF \u00B7 Google Cloud Run',light:false,svg:false,live:'https://jomokcinema-821070928982.asia-south1.run.app',code:'https://github.com/Mong87/jomokcinema'},
    {t:'JOMOKCINEMA \u2014 Seat Selection',s:'db_jomokcinema \u00B7 13 tables & views \u00B7 15-min seat hold',light:false,svg:false,live:'https://jomokcinema-821070928982.asia-south1.run.app',code:'https://github.com/Mong87/jomokcinema'},
    {t:'Habit Tracker',s:'Vanilla JavaScript \u00B7 LocalStorage \u00B7 12-week heatmap',light:true,svg:false,live:'https://mong87.github.io/habit-tracker/',code:'https://github.com/Mong87/habit-tracker'},
    {t:'Mong87 Profile Telemetry',s:'Python \u00B7 GitHub Actions \u00B7 WakaTime \u00B7 SVG',light:true,svg:true,live:'https://github.com/Mong87',code:'https://github.com/Mong87/Mong87'}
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
      vp.classList.toggle('is-svg-vp',it.svg);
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

  /* 4. Signature Artifact #3: Interactive Studio Desk Pinboard (Drag Badges + Click to Stamp) */
  const board=$('#desk-board'),resetBtn=$('#desk-reset');
  if(board){
    const stickers=$$('.stk',board);
    let topZ=6;
    const placeHome=()=>{
      const bw=board.clientWidth||440,bh=board.clientHeight||212;
      const compact=bw<390;
      const presets=compact
        ?[[14,48,-3],[178,48,2],[14,126,2],[168,128,-2]]
        :[[26,52,-4],[228,48,3],[44,128,2],[252,130,-3]];
      stickers.forEach((el,i)=>{
        const [x,y,r]=presets[i]||[20+i*40,56,0];
        const maxX=Math.max(10,bw-el.offsetWidth-12);
        const maxY=Math.max(40,bh-el.offsetHeight-12);
        const cx=clamp(x,10,maxX),cy=clamp(y,40,maxY);
        el._x=cx;el._y=cy;el._r=r;
        el.style.setProperty('--x',cx+'px');
        el.style.setProperty('--y',cy+'px');
        el.style.setProperty('--r',r+'deg');
      });
    };
    requestAnimationFrame(placeHome);
    addEventListener('resize',placeHome);

    let dragged=false;
    stickers.forEach(el=>{
      let on=false,sx=0,sy=0,ox=0,oy=0;
      el.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        e.stopPropagation();
        on=true;dragged=false;sx=e.clientX;sy=e.clientY;ox=el._x||0;oy=el._y||0;
        el.style.zIndex=++topZ;el.classList.add('drag');
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove',e=>{
        if(!on)return;
        const dx=e.clientX-sx,dy=e.clientY-sy;
        if(Math.abs(dx)>3||Math.abs(dy)>3)dragged=true;
        const maxX=Math.max(8,board.clientWidth-el.offsetWidth-8);
        const maxY=Math.max(36,board.clientHeight-el.offsetHeight-8);
        el._x=clamp(ox+dx,8,maxX);el._y=clamp(oy+dy,36,maxY);
        el.style.setProperty('--x',Math.round(el._x)+'px');
        el.style.setProperty('--y',Math.round(el._y)+'px');
      });
      const up=()=>{if(!on)return;on=false;el.classList.remove('drag')};
      el.addEventListener('pointerup',up);
      el.addEventListener('pointercancel',up);
    });

    const stamps=['MONG·87','3NF OK','APPROVED','WIB +7'];
    let sc=0;
    board.addEventListener('click',e=>{
      if(e.target.closest('.stk')||e.target.closest('.desk-reset')||dragged){dragged=false;return}
      const r=board.getBoundingClientRect();
      const x=clamp(e.clientX-r.left,40,r.width-40);
      const y=clamp(e.clientY-r.top,46,r.height-22);
      const st=mk('span','ink-stamp',stamps[sc++%stamps.length]);
      const ang=(Math.random()*16-8).toFixed(1)+'deg';
      st.style.left=Math.round(x)+'px';
      st.style.top=Math.round(y)+'px';
      st.style.setProperty('--sr',ang);
      board.append(st);
      const all=$$('.ink-stamp',board);
      if(all.length>12)all[0].remove();
    });

    if(resetBtn){
      resetBtn.onclick=e=>{
        e.stopPropagation();
        $$('.ink-stamp',board).forEach(s=>s.remove());
        placeHome();
      };
    }
  }

  /* 5. Live Footer Pointer Coordinates */
  const xyEl=$('#foot-xy');
  if(xyEl){
    addEventListener('pointermove',e=>{
      const x=String(Math.round(e.clientX)).padStart(4,'0');
      const y=String(Math.round(e.clientY)).padStart(4,'0');
      xyEl.textContent=`X ${x} \u00B7 Y ${y}`;
    },{passive:true});
  }

  /* 6. Mobile navigation drawer */
  const mbtn=$('#mbtn'),mdrawer=$('#mdrawer');
  if(mbtn&&mdrawer){
    const close=()=>{mdrawer.hidden=true;mbtn.setAttribute('aria-expanded','false')};
    mbtn.onclick=()=>{
      const open=mdrawer.hidden;
      mdrawer.hidden=!open;
      mbtn.setAttribute('aria-expanded',String(open));
    };
    $$('a',mdrawer).forEach(a=>a.addEventListener('click',close));
    addEventListener('resize',()=>{if(innerWidth>860)close()});
  }

  /* 7. Scroll reading hairline + active nav link highlight */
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

  /* 8. Activity / SQL Console segmented toggle */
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

  /* 9. Copy email button */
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
