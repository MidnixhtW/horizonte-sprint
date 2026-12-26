/* Battle copy Spanish-first, Las Tierras map on arrow keys and d-pad, page language. Names end in 126c. */
(function(){
/* 1. HZtt126: English battle strings → Spanish main line + English sub-line (hz-gl, hidden by the Y toggle) */
const esc126c=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const FIX126c={
 "Hit!":"¡Golpe!",
 "Time's up!":"Se acabó el tiempo. No cuenta como fallo.",
 "Almost. Good catch.":"Casi. Mira cómo es.",
 "Tough round":"Ronda dura",
 "No worries: you're back at El Café. No pesos lost. Your misses come back as echoes so you can win them back.":"Tranquilo: vuelves a El Café. No pierdes pesos. Lo que fallaste vuelve como eco para que lo ganes después.",
 "Room cleared":"Sala superada",
 "Retreated":"Te retiraste",
 "The Elite boss is still standing.":"El jefe élite sigue en pie.",
 "The boss is still standing.":"El jefe sigue en pie.",
 "Golden Gremlin defeated!":"Duende dorado vencido",
 "Elite rematch won.":"Revancha élite ganada.",
 "Rematch won.":"Revancha ganada.",
 "Practice round: ¡Excelente!":"Ronda de práctica: sin fallar",
 "Perfecto. La suegra is impressed.":"Perfecto. La suegra quedó encantada.",
 "Practice round: casi":"Ronda de práctica: casi",
 "La suegra noticed. Your misses went to El Café.":"Lo que fallaste se fue a El Café para repasarlo.",
 "It got away":"Se escapó",
 "Gremlins feed on missed questions. Hit El Café.":"Los duendes comen de lo que fallas. Pasa por El Café y lo repasas.",
 "Mirror shattered":"Espejo roto",
 "The mirror held":"El espejo aguantó",
 "Treatment done":"Tratamiento listo",
 "Called it. You were sure, and you were right.":"¡La tenías! Estabas seguro y acertaste.",
 "Overconfident. You were sure and wrong. That's the most dangerous kind of miss in a real conversation, so it goes to El Café first.":"Muy seguro, pero no era. En una charla real ese es el fallo más traicionero, así que va primero a El Café.",
 "Lucky guess. It counts, but it's going to El Café until you actually know it.":"Le atinaste de suerte. Cuenta, pero va a El Café hasta que te la sepas."};
const RX126c=[
 [/^(.+) defeated!?$/,m=>"¡Venciste "+(/^El /.test(m[1])?"al "+m[1].slice(3):"a "+m[1])+"!"],
 [/^(\d+)% right on the first try\. You grab a corrientazo after: HP restored\.$/,m=>m[1]+"% bien a la primera. Después te comes un corrientazo: vida completa."],
 [/^Elite clear\. Double rewards, and your Elite badge for Chapter (.+)\.$/,m=>"Élite superado. Premio doble y tu insignia Élite del capítulo "+m[1]+"."],
 [/^You earned the (.+) medal\.$/,m=>"Ganaste la medalla "+m[1]+"."],
 [/^Treated (\d+) of (\d+)\. Cleared echoes are gone for good\. The rest come back on a later day\.$/,m=>"Curaste "+m[1]+" de "+m[2]+". Los ecos curados se van para siempre; los demás vuelven otro día."],
 [/^(\d+)% on facts asked a new way\. You own these, not just the wording\.$/,m=>m[1]+"% con las mismas ideas preguntadas de otra forma. Son tuyas, no solo las palabras."],
 [/^(\d+)% when the same facts were flipped\..*$/,m=>m[1]+"% cuando se dieron vuelta las mismas ideas. Reconoces las palabras, pero la idea aún no es tuya. Lo fallado se fue a El Café."],
 [/^(\d+) more for the daily mandado “(.+)” \(\+\$(\d+)\)$/,m=>"Te faltan "+m[1]+" para el mandado del día «"+m[2]+"» (+$"+m[3]+")"],
 [/^(\d+) more answers to check in \((?:streak day|plan days:) (\d+)\)$/,m=>"Te faltan "+m[1]+" respuestas para marcar el día (días de plan: "+m[2]+")"],
 [/^(\d+) more for the bounty “(.+)”$/,m=>"Te faltan "+m[1]+" para la recompensa «"+m[2]+"»"],
 [/^(\d+) XP to Horizonte Pass tier (\d+): (.+)$/,m=>"Te faltan "+m[1]+" puntos para el nivel "+m[2]+" del Pase: "+m[3]],
 [/^Happy Hour: 2x XP and pesos for (\d+) more minutes$/,m=>"Hora feliz: progreso y pesos dobles por "+m[1]+" minutos más"]];
window.HZtt126=function(s){s=String(s==null?"":s);let es=FIX126c[s];if(es==null)for(const[rx,f]of RX126c){const m=s.match(rx);if(m){es=f(m);break}}
  let en=s.replace(/^(\d+) XP to Horizonte Pass tier/,"$1 points to Horizonte Pass tier").replace(/2x XP and pesos/,"double progress and pesos");
  if(es!=null&&es!==s)en=en.replace(/¡/g,"").replace(/!+(?=\s|$)/g,".");   /* the English sub-line stays calm: no exclamation marks */
  if(es==null||es===s)return esc126c(en);return esc126c(es)+'<span class="hz-gl" data-l96="1">'+esc126c(en)+'</span>'};

/* 2. Las Tierras map: arrow keys and the d-pad move between region nodes; Enter/A travels.
   Window capture runs before the screen-wide arrow handler, which only knows buttons. */
if(window.SVGElement&&!SVGElement.prototype.click)SVGElement.prototype.click=function(){this.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window}))};
const nodes126c=()=>{const r=document.getElementById("tz-root"),m=r&&r.querySelector(".tz-map");return m?[...m.querySelectorAll(".rg[tabindex]")].filter(n=>n.getBoundingClientRect().width>2):[]};
const best126c=ns=>{const open=ns.filter(n=>!/\(locked\)/.test(n.getAttribute("aria-label")||""));return open[open.length-1]||ns[0]};
const ctr126c=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const fo126c=el=>{try{el.focus({preventScroll:true});el.scrollIntoView({block:"nearest"})}catch(_){}};
window.addEventListener("keydown",e=>{try{
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!dir||e.ctrlKey||e.altKey||e.metaKey)return;
  const ns=nodes126c();if(!ns.length)return;const root=document.getElementById("tz-root"),map=root.querySelector(".tz-map"),a=document.activeElement;
  const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
  const btns=[...root.querySelectorAll("button")].filter(b=>b.offsetParent&&!b.disabled);
  const after=btns.filter(b=>map.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING),before=btns.filter(b=>map.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_PRECEDING);
  if(ns.includes(a)){const[ax,ay]=ctr126c(a);let pick=null,bs=1e9;
    ns.forEach(n=>{if(n===a)return;const[bx,by]=ctr126c(n),dx=bx-ax,dy=by-ay,al=dx*dir[0]+dy*dir[1];if(al<=2)return;const sc=al+2.2*Math.abs(dx*dir[1]-dy*dir[0]);if(sc<bs){bs=sc;pick=n}});
    stop();if(pick)return fo126c(pick);
    if(dir[1]>0&&after[0])return fo126c(after[0]);if(dir[1]<0&&before.length)return fo126c(before[before.length-1]);return}
  if(!a||a===document.body||!root.contains(a)){if(dir[1]!==0){stop();fo126c(best126c(ns))}return}
  if((dir[1]>0&&a===before[before.length-1])||(dir[1]<0&&a===after[0])){stop();fo126c(best126c(ns))}
}catch(_){}},true);
/* on a fresh map screen, focus the newest open region so A / Enter work straight away */
let t126c=0,t126cr=0;const auto126c=()=>{try{const ns=nodes126c();if(!ns.length)return;const a=document.activeElement,root=document.getElementById("tz-root");
  if(a&&a!==document.body&&root&&root.contains(a)&&a.id!=="tzBack")return;if(a&&a.closest&&a.closest(".overlay,#dlg"))return;fo126c(best126c(ns))}catch(_){}};
const v126c=document.getElementById("view");if(v126c)new MutationObserver(()=>{clearTimeout(t126c);t126c=setTimeout(auto126c,180)}).observe(v126c,{childList:true});
/* a region screen (Las Tierras) opens with the pad ring on the first open node, not on «Mapa».
   Tag the back button like every other Volver (the pad layer then skips it) and put the ring on the first node that is open and not done. */
const regTag126c=()=>{try{const bk=document.getElementById("tzBack");if(bk&&!bk.hasAttribute("data-back")){bk.setAttribute("data-back","1");if(!bk.getAttribute("aria-label"))bk.setAttribute("aria-label","Volver · Back")}}catch(_){}};
const regFocus126c=()=>{try{const root=document.getElementById("tz-root");if(!root||!root.querySelector(".tz-path"))return;const a=document.activeElement;
  if(a&&a!==document.body&&root.contains(a)&&a.id!=="tzBack"&&a!==root.querySelector(".tz-node"))return;if(a&&a.closest&&a.closest(".overlay,#dlg"))return;
  const open=[...root.querySelectorAll(".tz-node:not([disabled])")];const el=open.slice(1).find(n=>!n.classList.contains("done"))||open[0];   /* node 0 is the Sitio de Gracia (never "done"): the next undone fight comes first */if(el)fo126c(el)}catch(_){}};
if(v126c)new MutationObserver(()=>{regTag126c();clearTimeout(t126cr);t126cr=setTimeout(regFocus126c,60)}).observe(v126c,{childList:true});
document.head.insertAdjacentHTML("beforeend",'<style id="fx126ccss">#tz-root .tz-map .rg:focus{filter:drop-shadow(0 0 5px #ffe08a) drop-shadow(0 0 2px #fff)}</style>');

/* 3. the page is Spanish-first */
try{document.documentElement.lang="es"}catch(_){}
window.HZ126c=true;
})();
