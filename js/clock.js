/* js/clock.js: live Jakarta WIB clock synced across bottom telemetry HUD and footer */
(()=>{
  const clk=$('#clock'),hud=$('#hud-clock');
  const fmtHM=d=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Jakarta'}).format(d);
  const fmtHMS=d=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZone:'Asia/Jakarta'}).format(d);
  const tick=()=>{
    const d=new Date();
    if(clk)clk.textContent='Jakarta \u00B7 '+fmtHM(d)+' WIB';
    if(hud)hud.textContent='GMT+7 ID \u00B7 '+fmtHMS(d);
  };
  tick();setInterval(tick,1000);
})();
