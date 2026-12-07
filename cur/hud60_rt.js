/* ---------- 60. HUD compacto: the map HUD is one slim bar (2026-12-01) ----------
   The map HUD wrapped into 2-4 rows with lots of empty space. Now: level + XP bar on the left, chips and buttons on the
   right in one row; the "Errands" gloss inside the Mandados button is hidden; smaller ring and buttons. Narrow windows
   drop the 📜🎬✋🗣️ stats chip first, then let the buttons wrap. Appended after the page loads so it wins over later CSS. */
(function(){const css=`
#world .hud{display:flex!important;align-items:center!important;gap:10px!important;padding:6px 10px!important;min-height:0!important;flex-wrap:nowrap!important;grid-template-columns:none!important}
#world .hud>.hudl{flex:1 1 140px!important;min-width:110px!important;display:flex!important;align-items:center!important;gap:8px!important;margin:0!important}
#world .hud>.hudl .bar.xp{flex:1 1 auto!important;margin:0!important}
#world .hud>.hudl .lbl{white-space:nowrap}
#world .hud>.row{flex:0 1 auto!important;flex-wrap:nowrap!important;max-width:none!important;gap:6px!important;align-items:center!important;justify-content:flex-end!important;margin:0!important}
#world .hud #hudOrd .hz-gl,#world .hud #hudNext .hz-gl,#world .hud #menuBtn .hz-gl{display:none!important}
#world .hud .btn.sm{min-height:32px!important;padding:5px 10px!important;white-space:nowrap}
#world .hud .chip{padding:4px 8px!important;white-space:nowrap}
#world .hud .mring{width:30px!important;height:30px!important;min-width:30px!important}
#world .hud #hIn50{white-space:nowrap}
@media (max-width:1150px){#world .hud #hIn50{display:none!important}}
@media (max-width:860px){#world .hud{flex-wrap:wrap!important}#world .hud>.row{flex:1 1 100%!important;flex-wrap:wrap!important}}`;
  const add=()=>{if(document.getElementById("hud60"))return;const s=document.createElement("style");s.id="hud60";s.textContent=css;document.body.appendChild(s);try{sizeCanvas()}catch(e){}};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else setTimeout(add,0)})();
/* ---- calm first minutes: toasts queue one at a time; a brand-new game skips meta tips and holds reminders ---- */
if(!st.t60){st.t60=Date.now();try{save()}catch(e){}}
const fresh60=()=>Date.now()-(st.t60||0)<3*60*1000&&(st.xp||0)<200;
const TQ60=[];let tBusy60=false,held60=[];
const SKIP60=/^Day 1 streak|^Tip: text size/;
const HOLD60=/^Reto del día|^R'eto|^Tu meta de hoy|^Day \d+ streak/;
function tNext60(prevFn){const t=TQ60.shift();if(t==null){tBusy60=false;return}tBusy60=true;try{prevFn(t)}catch(e){}setTimeout(()=>tNext60(prevFn),2900)}
toast=(function(prev){return function(t){t=String(t==null?"":t).replace(/^R'eto del día':/,"Reto del día:");
  if(fresh60()){if(SKIP60.test(t))return;if(HOLD60.test(t)){if(!held60.includes(t))held60.push(t);return}}
  if(TQ60.includes(t))return;TQ60.push(t);if(TQ60.length>4)TQ60.splice(0,TQ60.length-4);if(!tBusy60)tNext60(prev)}})(toast);
setInterval(()=>{try{if(held60.length&&!fresh60()&&typeof mode!=="undefined"&&mode==="world"){const h=held60.shift();toast(h)}}catch(e){}},20000);
window.HZ60ok=true;
