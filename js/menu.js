/* js/menu.js: 3-layer circular iris menu, curved section lids, scroll progress bar, live CV timeline, and theme toggle */
(()=>{
  const menu=$('#menu'),bg=$('#burger'),top=$('#topbar');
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

  const lidIO=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('opened');lidIO.unobserve(e.target)}
  }),{threshold:.08});
  $$('main>section.s').forEach(s=>lidIO.observe(s));

  const bar=$('.prog i'),hero=$('.hero'),tl=$('#tl');let q=0;
  const upd=()=>{
    q=0;
    const y=scrollY,max=root.scrollHeight-innerHeight;
    if(top)top.classList.toggle('scrolled',y>20);
    if(bar)bar.style.transform=`scaleX(${max>0?clamp(y/max,0,1):0})`;
    if(hero&&y<innerHeight*1.3)hero.style.setProperty('--p',clamp(y/(innerHeight*.9),0,1).toFixed(3));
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

  const names={home:'Overview',tentang:'About',proyek:'Projects',tanya:'SQL Console',cv:'Experience',sertifikat:'Certifications',aktivitas:'Activity',kontak:'Contact'},now=$('#now');
  let cur='home';
  const so=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting&&e.target.id!==cur){cur=e.target.id;if(now)now.textContent=names[cur]||''}
  }),{rootMargin:'-42% 0px -52% 0px'});
  Object.keys(names).forEach(id=>{const el=$('#'+id);if(el)so.observe(el)});

  $('#theme').onclick=()=>{const t=root.dataset.theme==='light'?'dark':'light';root.dataset.theme=t;try{localStorage.setItem('theme6',t)}catch(e){}};
})();
