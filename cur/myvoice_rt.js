
/* ---------- 14. Your own voice (Empa's Voice) for your answers ----------
   Your answers in every scene are recorded in your cloned voice. You hear yourself say the right answer when you pick it,
   when you build it in Dilo tú, and after their line on a teaching screen. */
function lineLen(t){const e=VMAP[(t||"").trim()];if(!e)return 0;if(e[2]!=null)return e[2]-Math.max(0,e[1]);const a=vEl(e[0]);return isFinite(a.duration)?a.duration:2.5}
function playSeq(lines){lines=lines.filter(t=>VMAP[(t||"").trim()]);if(!lines.length)return false;let d=0;lines.forEach((t,i)=>{setTimeout(()=>playLine(t),d*1000);d+=lineLen(t)+.45});return true}
window.HZplaySeq=playSeq;
/* in a scene, clicking the option that holds a recorded answer of yours plays it (only right answers are recorded) */
new MutationObserver(()=>{view.querySelectorAll("button:not([data-myv])").forEach(b=>{b.dataset.myv=1;const spans=[...b.querySelectorAll("span,div")].map(x=>x.textContent.trim());const t=[b.textContent.trim(),...spans].find(x=>MINE.has(x));
  if(t)b.addEventListener("click",()=>setTimeout(()=>playLine(t),120))})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
