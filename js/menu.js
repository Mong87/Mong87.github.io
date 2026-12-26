/* js/menu.js: Bottom-center Floating Architectural Dock section tracking, scroll progress, and Warm Washi / Sumi Dark switch */
(()=>{
  const bar=$('.prog i'),thm=$('#theme'),thmTxt=$('#theme-txt');
  let q=0;
  const upd=()=>{
    q=0;
    const max=root.scrollHeight-innerHeight;
    if(bar)bar.style.transform=`scaleX(${max>0?clamp(scrollY/max,0,1):0})`;
  };
  addEventListener('scroll',()=>{q||(q=requestAnimationFrame(upd))},{passive:true});
  addEventListener('DOMContentLoaded',upd);upd();

  const secs=['home','proyek','schema','tentang','tanya','kontak'];
  const so=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){
      const id=e.target.id;
      $$('.dock-nav a').forEach(a=>a.classList.toggle('on',a.dataset.sec===id));
    }
  }),{rootMargin:'-35% 0px -55% 0px'});
  secs.forEach(id=>{const el=$('#'+id);if(el)so.observe(el)});

  const syncTheme=()=>{
    const isDark=root.dataset.theme==='dark';
    if(thmTxt)thmTxt.textContent=isDark?'Light':'Dark';
  };
  syncTheme();
  if(thm)thm.onclick=()=>{
    const t=root.dataset.theme==='dark'?'light':'dark';
    root.dataset.theme=t;syncTheme();
    try{localStorage.setItem('theme11',t)}catch(e){}
  };
})();
