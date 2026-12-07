
/* ---------- 34. Performance governor ----------
   Watches frame times in the background and trades looks for smoothness only when it has to.
   It compares each frame with the screen's own refresh (the fastest 10% of frames), so a Deck frame-rate cap is not mistaken for lag.
   Tier 0 full · 1 lighter effects (no night lighting, snow, aurora, shadows, CSS motion) · 2 map at 75% resolution · 3 map at 60% and 30 fps.
   It steps down after two slow windows in a row and back up after 20 steady seconds. The tier it settles on is remembered for the next launch. */
const GOV={tier:0,frames:[],last:0,slow:0,good:0,cool:0};
const govCss=document.createElement("style");govCss.textContent="body.hz-lite *,body.hz-lite *::before,body.hz-lite *::after{transition:none!important;animation:none!important;box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important}";document.head.appendChild(govCss);
function govApply(t,why){t=Math.max(0,Math.min(3,t));const prev=GOV.tier;GOV.tier=t;st.prog.gTier=t;
  window.HZlite=t>=1;document.body.classList.toggle("hz-lite",t>=1);
  const res=t>=3?.6:t>=2?.75:1;const resChanged=(window.HZres||1)!==res;window.HZres=res;window.HZhalf=t>=3;
  if(resChanged&&typeof sizeCanvas==="function"&&typeof mode!=="undefined"&&mode==="world")try{sizeCanvas()}catch(e){}
  if(why&&prev!==t)console.info("[governor] tier",prev,"→",t,why)}
window.HZgov={tier:()=>GOV.tier,set:t=>govApply(t,"manual")};
function govTick(now){requestAnimationFrame(govTick);const d=now-GOV.last;GOV.last=now;
  if(document.hidden||d>250||typeof mode==="undefined"||(mode!=="world"&&mode!=="battle"))return;GOV.frames.push(d);if(GOV.frames.length<120)return;
  const f=GOV.frames.sort((a,b)=>a-b);GOV.frames=[];const base=Math.max(6,f[Math.floor(f.length*.1)]),avg=f.reduce((a,b)=>a+b,0)/f.length,spikes=f.filter(x=>x>base*1.8).length/f.length;
  if(GOV.cool>0){GOV.cool--;return}
  if(avg>base*1.3||spikes>.08){GOV.good=0;if(++GOV.slow>=2&&GOV.tier<3){GOV.slow=0;GOV.cool=2;govApply(GOV.tier+1,"avg "+avg.toFixed(1)+"ms base "+base.toFixed(1)+"ms spikes "+Math.round(spikes*100)+"%")}}
  else if(avg<base*1.08&&spikes<.02){GOV.slow=0;if(++GOV.good>=10&&GOV.tier>0){GOV.good=0;GOV.cool=2;govApply(GOV.tier-1,"steady")}}
  else{GOV.slow=0;GOV.good=0}}
govApply(st.prog.gTier||0);requestAnimationFrame(t=>{GOV.last=t;requestAnimationFrame(govTick)});
