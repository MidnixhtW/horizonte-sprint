/* fx159b runtime (s145, Dre agent B): Método Parche screens at Larger text (body.ts2) and the Boceto draw screen.
   - El Parche hub at Larger text: the panels are tagged (z159fp, z159pil, z159nx, z159mods, ...) so the CSS in tools/fx159b.js
     can lay them out as one row (FP · pillars · next rank) over a full-width three-column module grid, with no pager and no scroll.
     fx157c's own pagers on the pillars / modules / ranks are taken down first (they paged the modules one per page, 12 pages).
   - Boceto draw screen: the pad's A lands on «▶ Escuchar» (hear the word first), never on «Borrar».
   Runs after each #view render and on a text-size switch, after fx157c's 400 ms pass. No timers for the player, no chance.
   Names end in 159b (one shared scope). */
(function(){
if(window.HZfit159b)return;
const big159b=()=>document.body.classList.contains("ts2");
function tag159b(v){
  const hub=v.querySelector(".stack.p122.c157hub");if(!hub)return false;
  const cols=hub.querySelector(":scope>.c157cols");if(!cols)return false;
  const wins=[...cols.querySelectorAll(":scope>.c157col>.win,:scope>.c157col>details")];
  const has=(w,t)=>(w.textContent||"").indexOf(t)>=0;
  wins.forEach(w=>{
    if(w.matches("details"))w.classList.add("z159ext");
    else if(w.querySelector(":scope>.opts>button[data-mod]"))w.classList.add("z159mods");
    else if(has(w,"Tus cinco pilares"))w.classList.add("z159pil");
    else if(has(w,"Próximo rango"))w.classList.add("z159nx");
    else if(has(w,"Los rangos"))w.classList.add("z159rk");
    else if(w.querySelector(":scope .chip")&&!has(w,"FP"))w.classList.add("z159ph");
    else if(has(w,"Fluidez Parche"))w.classList.add("z159fp")});
  const on=big159b();
  if(on){/* fx157c pagers hide items with .hz157off: take them down so every module and pillar shows */
    [cols.querySelector(".c157m .opts"),cols.querySelector(".z159pil"),cols.querySelector(".z159rk")].forEach(c=>{try{if(c&&c.__hz157)c.__hz157.destroy()}catch(_){}});
    cols.querySelectorAll(".hz157off").forEach(e=>e.classList.remove("hz157off"));
    cols.querySelectorAll(".hz157bar").forEach(e=>e.remove())}
  hub.classList.toggle("z159hub",on);
  /* more modules than the grid holds (later builds may register more): page the module grid itself with the shared pager */
  if(on){const o=cols.querySelector(".z159mods>.opts"),de=document.scrollingElement||document.documentElement;
    if(o&&!o.__hz157&&de.scrollHeight>innerHeight+2&&typeof window.HZpage157==="function"){try{window.HZpage157(o,":scope>button",{key:"z159mods",bottom:innerHeight-16})}catch(_){}}}
  return true}
function sketch159b(v){const pl=v.querySelector("#bc-root #bcPlay")||v.querySelector("#bc-root #bcPen");
  if(!pl||v.__z159bc===pl)return;v.__z159bc=pl;
  /* the module focuses «Saltar dibujo» at 80 ms and the pad router's focus memory can land on «Borrar» a little later:
     put A on ▶ Escuchar unless the player has already moved (checked three times in the first second) */
  const fix=()=>{try{if(!pl.isConnected)return;const a=document.activeElement;if(!a||a===document.body||!v.contains(a)||a.id==="bcSkip"||(a.closest&&a.closest(".bc-tools")&&a.id!=="bcPen"))pl.focus({preventScroll:true})}catch(_){}};
  [140,480,960].forEach(ms=>setTimeout(fix,ms))}
let busy159b=false;
function run159b(){if(busy159b)return;busy159b=true;try{const v=document.getElementById("view");if(v&&!v.hidden){tag159b(v);sketch159b(v)}}catch(_){}finally{busy159b=false}}
function start159b(){const v=document.getElementById("view");if(!v)return setTimeout(start159b,500);
  let t159b=0;new MutationObserver(()=>{run159b();clearTimeout(t159b);t159b=setTimeout(run159b,520)}).observe(v,{childList:true});
  run159b()}
let ts159b="";
new MutationObserver(()=>{const t=big159b()?"2":"";if(t===ts159b)return;ts159b=t;setTimeout(run159b,60);setTimeout(run159b,560)}).observe(document.body,{attributes:true,attributeFilter:["class"]});
addEventListener("resize",()=>setTimeout(run159b,520));
window.HZfit159b={run:run159b};
start159b();
})();
