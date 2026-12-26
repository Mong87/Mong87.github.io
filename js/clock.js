/* js/clock.js: live ticking HH:MM:SS Jakarta WIB instrument clock */
(()=>{
  const clk=$('#clock'),tclk=$('#top-clock');
  if(!clk&&!tclk)return;
  const fmt=d=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZone:'Asia/Jakarta'}).format(d);
  const tick=()=>{
    const t=fmt(new Date())+' WIB';
    if(tclk)tclk.textContent=t;
    if(clk)clk.textContent='JAKARTA \u00B7 '+t;
  };
  tick();setInterval(tick,1000);
})();
