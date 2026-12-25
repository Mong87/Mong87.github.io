/* js/clock.js: jam WIB di footer */
(()=>{
  const clk=$('#clock'),fmt=d=>new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'}).format(d);
  const tick=()=>{clk.textContent='Sekarang '+fmt(new Date()).replace(':','.')+' WIB'};tick();setInterval(tick,20000);
})();
