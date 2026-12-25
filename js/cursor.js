/* js/cursor.js: spring-damped magnetic labeled cursor, live viewport X/Y coordinate HUD, and fast entrance curtain lift */
(()=>{
  /* lift entrance curtain cleanly once first frame paints */
  const ct=$('#curtain');
  if(ct){
    if(reduce)ct.remove();
    else setTimeout(()=>{ct.classList.add('gone');setTimeout(()=>ct.remove(),850)},280);
  }

  const xy=$('#hud-xy'),cur=$('#cur'),pill=$('#curp');
  let tx=-100,ty=-100,cx=-100,cy=-100,seen=false;

  addEventListener('pointermove',e=>{
    tx=e.clientX;ty=e.clientY;
    if(xy){
      const px=String(Math.max(0,Math.round(tx))).padStart(4,'0');
      const py=String(Math.max(0,Math.round(ty))).padStart(4,'0');
      xy.textContent=`${px} X \u00B7 ${py} Y`;
    }
    if(cur){
      if(!seen){cx=tx;cy=ty;seen=true;cur.classList.add('vis')}
      const hit=e.target&&e.target.closest?e.target.closest('[data-cur]'):null;
      const lbl=hit?hit.dataset.cur:'';
      if(lbl){pill.textContent=lbl;cur.classList.add('lbl')}
      else{pill.textContent='';cur.classList.remove('lbl')}
    }
  },{passive:true});

  document.addEventListener('pointerleave',()=>{if(cur)cur.classList.remove('vis')});
  document.addEventListener('pointerenter',()=>{if(cur&&seen)cur.classList.add('vis')});

  if(cur&&!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    const tick=()=>{
      cx+=(tx-cx)*0.18;cy+=(ty-cy)*0.18;
      cur.style.transform=`translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();
