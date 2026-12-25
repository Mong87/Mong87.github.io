/* js/menu.js: 3-layer circular iris menu, scroll progress, live CV timeline, section HUD, and theme [L/D] switch */
(()=>{
  const menu=$('#menu'),bg=$('#burger'),thm=$('#theme');
  const setMenu=o=>{
    if(o){const r=bg.getBoundingClientRect();menu.style.setProperty('--ox',(r.left+r.width/2).toFixed(1)+'px');menu.style.setProperty('--oy',(r.top+r.height/2).toFixed(1)+'px')}
    menu.classList.toggle('open',o);
    menu.setAttribute('aria-hidden',!o);
    bg.setAttribute('aria-expanded',o);
    document.body.style.overflow=o?'hidden':'';
  };
  bg.onclick=()=>setMenu(!menu.classList.contains('open'));
  $$('a',menu).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

  const bar=$('.prog i'),tl=$('#tl');let q=0;
  const upd=()=>{
    q=0;
    const y=scrollY,max=root.scrollHeight-innerHeight;
    if(bar)bar.style.transform=`scaleX(${max>0?clamp(y/max,0,1):0})`;
    if(tl){
      const r=tl.getBoundingClientRect();
      if(r.bottom>-80&&r.top<innerHeight+80){
        tl.style.setProperty('--tp',clamp((innerHeight*.64-r.top)/r.height,0,1).toFixed(3));
        [...tl.children].forEach(x=>x.classList.toggle('lit',x.getBoundingClientRect().top<innerHeight*.64));
      }
    }
  };
  addEventListener('scroll',()=>{q||(q=requestAnimationFrame(upd))},{passive:true});
  addEventListener('DOMContentLoaded',upd);upd();

  const names={
    home:'01 / OVERVIEW',proyek:'02 / SELECTED WORK',schema:'03 / SCHEMA LAB',
    tentang:'04 / ABOUT',tanya:'05 / SQL CONSOLE',cv:'06 / EXPERIENCE',
    sertifikat:'07 / CERTIFICATIONS',aktivitas:'08 / ACTIVITY',kontak:'09 / CONTACT'
  },now=$('#now');
  let cur='home';
  const so=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting&&e.target.id!==cur){
      cur=e.target.id;
      if(now)now.textContent=names[cur]||'';
      $$('.top-nav a').forEach(a=>a.classList.toggle('on',a.dataset.sec===cur));
    }
  }),{rootMargin:'-38% 0px -52% 0px'});
  Object.keys(names).forEach(id=>{const el=$('#'+id);if(el)so.observe(el)});

  const syncThemeLabel=()=>{if(thm)thm.textContent=root.dataset.theme==='dark'?'Theme [D]':'Theme [L]'};
  syncThemeLabel();
  if(thm)thm.onclick=()=>{
    const t=root.dataset.theme==='light'?'dark':'light';
    root.dataset.theme=t;syncThemeLabel();
    try{localStorage.setItem('theme7',t)}catch(e){}
  };
})();
