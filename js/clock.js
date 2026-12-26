/* js/clock.js: live Jakarta WIB clock in footer and hero studio desk stamp */
(()=>{
  const clk=$('#clock'),dclk=$('#desk-clock');
  if(!clk&&!dclk)return;
  const fmt=d=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Jakarta'}).format(d);
  const tick=()=>{
    const t=fmt(new Date())+' WIB';
    if(clk)clk.textContent='Jakarta \u00B7 '+t;
    if(dclk)dclk.textContent='5 repos \u00B7 '+t;
  };
  tick();setInterval(tick,20000);
})();
