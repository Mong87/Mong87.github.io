/* js/menu.js: 3-layer circular iris menu, sticky-recede Hero depth, frosted top bar, scroll progress, live CV timeline, and theme switch */
(()=>{
  const menu=$('#menu'),bg=$('#burger'),top=$('#topbar'),thm=$('#theme');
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

  const bar=$('.prog i'),hero=$('.hero'),tl=$('#tl');let q=0;
  const upd=()=>{
    q=0;
    const y=scrollY,max=root.scrollHeight-innerHeight;
    if(top)top.classList.toggle('scrolled',y>24);
    if(bar)bar.style.transform=`scaleX(${max>0?clamp(y/max,0,1):0})`;
    if(hero&&y<innerHeight*1.4)hero.style.setProperty('--p',clamp(y/(innerHeight*.95),0,1).toFixed(3));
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

  const secs=['proyek','schema','tentang','sertifikat','aktivitas','kontak'];
  const so=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){
      const id=e.target.id;
      $$('.top-nav a').forEach(a=>a.classList.toggle('on',a.dataset.sec===id));
    }
  }),{rootMargin:'-36% 0px -54% 0px'});
  secs.forEach(id=>{const el=$('#'+id);if(el)so.observe(el)});

  const syncTheme=()=>{if(thm)thm.textContent=root.dataset.theme==='light'?'Dark':'Light'};
  syncTheme();
  if(thm)thm.onclick=()=>{
    const t=root.dataset.theme==='light'?'dark':'light';
    root.dataset.theme=t;syncTheme();
    try{localStorage.setItem('theme8',t)}catch(e){}
  };
})();
