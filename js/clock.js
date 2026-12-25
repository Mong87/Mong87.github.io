/* js/clock.js: live Jakarta WIB clock in footer */
(()=>{
  const clk=$('#clock');if(!clk)return;
  const fmt=d=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Jakarta'}).format(d);
  const tick=()=>{clk.textContent='Jakarta \u00B7 '+fmt(new Date())+' WIB'};
  tick();setInterval(tick,20000);
})();
