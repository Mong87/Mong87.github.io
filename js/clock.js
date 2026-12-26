/* js/clock.js: live Jakarta WIB clock in top bar and footer */
(()=>{
  const clk=$('#clock'),tclk=$('#top-clock');
  if(!clk&&!tclk)return;
  const fmt=d=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Jakarta'}).format(d);
  const tick=()=>{
    const label='Jakarta \u00B7 '+fmt(new Date())+' WIB';
    if(tclk)tclk.textContent=label;
    if(clk)clk.textContent=label;
  };
  tick();setInterval(tick,20000);
})();
