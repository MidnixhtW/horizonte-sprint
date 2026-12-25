/* fx169c runtime (s169 overhaul, package c: hub and menus). See tools/fx169c.js.
   One shared scope: every top-level name ends in 169c. No chance, no timers for the player, nothing leaves the page.
   The ☰ menu's top pane (fx164e1's #m164, 8 doors, HZflow164's «Siguiente paso» #cont72) becomes a two-column dashboard:
     left   the Nivel meter (HZnivel(): «Nivel 1A», the level name, the seven proofs), the tabs Aprender / Probar / Repasar fallos
            (role=tab: the pad's LB / RB switch them) and the 4 Etapas of La escalera as tracks (steps 1-10, 11-20, 21-30, 31-40)
     right  a live preview of the selected Etapa (its 10 steps with their marks · 👀 ✓ ★, a mastery ring), the lesson card for the
            tab (next step / the Etapa's checkpoint and Test Out / the missed items) and ONE primary CTA: #cont72 (HZnext)
     below  fx164e1's 8 doors, unchanged (same buttons, same handlers), in one row.
   Data comes from the ladder (HZnivel, HZesc91.stat / next, or a richer HZescalera.mark / next / steps if package f adds one);
   nothing here computes a level or a mark. Step names are the esc91 ladder's (copied in at patch time) unless f exposes its own. */
(function(){
"use strict";
if(window.HZ169cok)return;
const STEPS169c=__STEPS169c__;
const E169c=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LVN169c=[[2,"Primeros pasos","First steps"],[4,"Ya te defiendes","You get by"],[6,"Ya conversas","You hold a conversation"],[8,"Hablas con soltura","You speak with ease"],[10,"Como en casa","Like at home"]];
const PRF169c=[["Escuchas","You hear it"],["Reconoces","You recognize it"],["Entiendes","Its steps make sense"],["Oyes","You catch it by ear"],["Recuerdas","Still there days later"],["Usas","You use it"],["Fluyes","It flows"]];
const MK169c=[["·","Por delante","Ahead of you"],["👀","Visto","Seen"],["✓","Lo entiendes","You understand it"],["★","Lo dominas","You own it"]];
const TABS169c=[["learn","Aprender","Learn"],["test","Probar","Test out"],["miss","Repasar fallos","Drill misses"]];
let sel169c=-1,tab169c="learn",built169c=null;

/* ---------- data (read only) ---------- */
function fn169c(k){const H=window.HZescalera,X=window.HZesc91||{};if(H&&typeof H[k]==="function")return H[k];if(typeof X[k]==="function")return X[k];return null}
function mark169c(i){try{const f=fn169c("mark")||fn169c("stat");const v=f?+f(i):0;return v>=0&&v<=3?Math.floor(v):0}catch(_){return 0}}
function next169c(){try{const f=fn169c("next");const v=f?+f():-1;return isFinite(v)&&v>=0&&v<40?v:-1}catch(_){return -1}}
function name169c(i){try{const H=window.HZescalera,X=window.HZesc91||{};let L=(H&&H.steps)||X.steps;if(typeof L==="function")L=L();
  if(L&&L[i]){const r=L[i];if(Array.isArray(r))return[String(r[0]),String(r[1]||"")];if(r.es)return[String(r.es),String(r.en||"")]}}catch(_){}
  return STEPS169c[i]||["Paso "+(i+1),""]}
function niv169c(){let v=null;try{v=window.HZnivel&&HZnivel()}catch(_){}v=v||{};const n=Math.max(1,Math.min(10,Math.round(+v.n)||1));const nm=LVN169c.find(x=>n<=x[0])||LVN169c[0];
  const crit=Array.isArray(v.crit)?v.crit:[];return{n,label:v.label||("Nivel "+n+"A"),es:v.name||v.es||nm[1],en:v.nameEn||v.en||nm[2],crit}}
function marks169c(){const M=[];for(let i=0;i<40;i++)M.push(mark169c(i));return M}
function etOf169c(i){return Math.max(0,Math.min(3,Math.floor(i/10)))}
function auto169c(){const nx=next169c();if(nx>=0)return etOf169c(nx);const v=niv169c();return etOf169c(4*v.n-1)}
function etNext169c(e,M){const nx=next169c();if(nx>=10*e&&nx<10*e+10)return nx;for(let i=10*e;i<10*e+10;i++)if(M[i]<2)return i;return -1}
function misses169c(){try{return typeof missPool==="function"?missPool().filter(id=>typeof IBY!=="undefined"&&IBY[id]):[]}catch(_){return[]}}

/* ---------- actions (each opens a real screen) ---------- */
function openLadder169c(){try{if(typeof window.HZescalera==="function")return HZescalera()}catch(_){}}
function openTest169c(){try{if(typeof renderHub==="function")return openScreen(renderHub)}catch(_){}}
function drillMiss169c(){const ids=misses169c();if(!ids.length){try{if(window.HZrepaso)return HZrepaso()}catch(_){}return}
  try{const its=ids.slice(0,10).map(id=>IBY[id]).filter(Boolean);startDrill("ch",its)}catch(_){}}

/* ---------- drawing ---------- */
function ring169c(ok,st){const r=26,c=2*Math.PI*r,a=c*ok/10,b=c*st/10;
  return `<svg class="rg169c" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="r0169c"/>${ok?`<circle cx="32" cy="32" r="${r}" class="r1169c" stroke-dasharray="${a.toFixed(1)} ${c.toFixed(1)}"/>`:""}${st?`<circle cx="32" cy="32" r="${r}" class="r2169c" stroke-dasharray="${b.toFixed(1)} ${c.toFixed(1)}"/>`:""}</svg>`}
function meter169c(b){const v=niv169c();const first=v.crit.findIndex(c=>!(c&&c.ok));
  b.innerHTML=`<span class="mh169c"><b class="nv169c">${E169c(v.label)}</b><span class="nn169c">${E169c(v.es)}<span class="en154">${E169c(v.en)}</span></span><span class="go169c">La escalera</span></span>`+
   `<span class="pf169c">${PRF169c.map((p,k)=>{const ok=!!(v.crit[k]&&v.crit[k].ok);return `<span class="p169c${ok?" ok169c":""}"><i aria-hidden="true">${ok?"✓":"·"}</i>${E169c(p[0])}</span>`}).join("")}</span>`+
   `<span class="nx169c">${first>=0?`Siguiente prueba: <b>${E169c(PRF169c[first][0])}</b> · ${E169c(v.crit[first]&&v.crit[first].txt||"")}<span class="en154">Next proof: ${E169c(PRF169c[first][1])}</span>`:`Este nivel está completo<span class="en154">This level is complete</span>`}</span>`;
  b.setAttribute("aria-label",v.label+", "+v.es+". Abrir La escalera")}
function track169c(b,e,M){const s=M.slice(10*e,10*e+10),ok=s.filter(x=>x>=2).length,nx=next169c(),here=nx>=10*e&&nx<10*e+10;
  b.classList.toggle("on",e===sel169c);b.setAttribute("aria-pressed",String(e===sel169c));
  b.innerHTML=`<span class="tn169c">Etapa ${e+1}${here?` <span class="hr169c">Aquí vas</span>`:""}</span><span class="ts169c">Pasos ${10*e+1}-${10*e+10}<span class="en154">Steps ${10*e+1}-${10*e+10}</span></span>`+
   `<span class="tp169c"><span class="br169c"><i style="width:${ok*10}%"></i></span><b>${ok}/10 ✓</b></span>`}
function preview169c(p,M){const e=sel169c,s=M.slice(10*e,10*e+10),ok=s.filter(x=>x>=2).length,st=s.filter(x=>x===3).length,nx=etNext169c(e,M);
  p.innerHTML=`<div class="ph169c"><div class="rw169c">${ring169c(ok,st)}<span class="rn169c"><b>${ok}</b>/10</span></div><div class="pt169c"><b>Etapa ${e+1} · Pasos ${10*e+1}-${10*e+10}</b><span class="en154">Stage ${e+1}: ${ok} of 10 steps understood${st?", "+st+" owned":""}</span></div></div>`+
   `<ol class="sl169c">${s.map((k,j)=>{const i=10*e+j,n=name169c(i),cp=(i+1)%10===0;return `<li class="si169c m${k}169c${i===nx?" nx169c":""}"><span class="mk169c" title="${E169c(MK169c[k][1])}">${MK169c[k][0]}</span><span class="sn169c">${i+1}. ${E169c(n[0])}${cp?' <span class="cp169c">Prueba</span>':""}</span></li>`}).join("")}</ol>`+
   `<div class="lg169c">${MK169c.map(m=>`<span>${m[0]} ${E169c(m[1])}</span>`).join("")}</div>`}
function card169c(c,M){const e=sel169c;let h="",act=null,lbl=null;
  if(tab169c==="learn"){const i=etNext169c(e,M);
    if(i<0){h=`<span class="ck169c">Etapa ${e+1} al día</span><b class="cn169c">Ya entiendes los 10 pasos</b><span class="en154">You understand all 10 steps. Keep them fresh in La escalera.</span>`;lbl=["Ver La escalera","Open the ladder"]}
    else{const n=name169c(i),k=M[i];h=`<span class="ck169c">Próximo paso · ${i+1}</span><b class="cn169c">${E169c(n[0])}</b><span class="en154">${E169c(n[1])}</span><span class="cm169c">${MK169c[k][0]} ${E169c(MK169c[k][1])}<span class="en154">${E169c(MK169c[k][2])}</span></span>`;lbl=["Abrir este paso","Open this step in La escalera"]}
    act=openLadder169c}
  else if(tab169c==="test"){const i=10*e+9,n=name169c(i),k=M[i];
    h=`<span class="ck169c">Prueba de la Etapa ${e+1} · paso ${i+1}</span><b class="cn169c">${E169c(n[0])} <span class="cm169c">${MK169c[k][0]} ${E169c(MK169c[k][1])}</span></b><span class="en154">${E169c(n[1])}. Already know a topic? Pass its test (85%) and its chapters open.</span>`;
    lbl=["Probar un tema","Test out of a topic"];act=openTest169c}
  else{const n=misses169c().length;
    if(n){h=`<span class="ck169c">Repasar fallos</span><b class="cn169c">${n===1?"Tienes 1 fallo por repasar":"Tienes "+n+" fallos por repasar"}</b><span class="en154">${n===1?"1 miss":n+" misses"} to drill: a miss never costs you anything, it just comes back until it sticks.</span>`;lbl=["Repasar fallos","Drill my misses"];act=drillMiss169c}
    else{h=`<span class="ck169c">Repasar fallos</span><b class="cn169c">No tienes fallos por repasar</b><span class="en154">No misses to drill. Today's review keeps the rest fresh.</span>`;lbl=["Repaso de hoy","Today's review"];act=drillMiss169c}}
  c.innerHTML=`<div class="cx169c">${h}</div>`;const b=document.createElement("button");b.type="button";b.className="btn ca169c";b.id="ca169c";
  b.innerHTML=`<span class="s164">${E169c(lbl[0])}</span><span class="en154">${E169c(lbl[1])}</span>`;b.onclick=()=>{try{act()}catch(_){}};c.appendChild(b);
  c.dataset.tab=tab169c}
function tabs169c(t){t.querySelectorAll("[data-tab169c]").forEach(b=>{const on=b.dataset.tab169c===tab169c;b.classList.toggle("on",on);b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1})}

/* ---------- one refresh for the whole dashboard (focus stays on the element it was on: buttons are updated in place) ---------- */
function refresh169c(full){const d=document.querySelector("#m164 .d169c");if(!d)return;const M=marks169c();if(sel169c<0)sel169c=auto169c();
  if(full){const mt=d.querySelector("#mt169c");if(mt)meter169c(mt)}
  d.querySelectorAll("[data-et169c]").forEach(b=>track169c(b,+b.dataset.et169c,M));
  const p=d.querySelector("#pv169c");if(p)preview169c(p,M);
  const a=document.activeElement,hadCard=a&&a.id==="ca169c";const c=d.querySelector("#lc169c");if(c)card169c(c,M);
  tabs169c(d);if(hadCard)focus169c(d.querySelector("#ca169c"))}
function focus169c(el){if(!el)return;try{if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(el);else el.focus({preventScroll:true})}catch(_){try{el.focus()}catch(__){}}}
function select169c(e){if(e===sel169c)return;sel169c=e;refresh169c(false)}
function setTab169c(k,keep){if(!TABS169c.some(t=>t[0]===k))return;tab169c=k;refresh169c(false);
  /* the pad's LB / RB click the tab and then drop the ring: put it back where it was (or on the tab when the tab itself was clicked) */
  if(keep&&keep.isConnected)setTimeout(()=>focus169c(keep),0)}

/* ---------- build: restructure the top pane once per #m164 ---------- */
function build169c(){const m=document.getElementById("m164");if(!m)return false;const tp=m.querySelector(':scope>.p164[data-p="top"]');if(!tp)return false;
  if(tp.querySelector(":scope>.d169c"))return true;
  const ct=tp.querySelector("#cont72"),g=tp.querySelector(":scope>.g164");if(!ct||!g)return false;
  if(built169c!==m){built169c=m;sel169c=-1;tab169c="learn"}
  tp.classList.add("t169c");
  const d=document.createElement("div");d.className="d169c";
  d.innerHTML=`<section class="l169c" aria-label="Tu nivel y La escalera">`+
   `<button type="button" class="mt169c hz-nogl" id="mt169c"></button>`+
   `<div class="tb169c" role="tablist" aria-label="Aprender, probar o repasar">${TABS169c.map(t=>`<button type="button" class="tab169c hz-nogl" role="tab" data-tab169c="${t[0]}"><span class="s164">${E169c(t[1])}</span><span class="en154">${E169c(t[2])}</span></button>`).join("")}</div>`+
   `<div class="tk169c" role="group" aria-label="Las cuatro etapas">${[0,1,2,3].map(e=>`<button type="button" class="tr169c hz-nogl" data-et169c="${e}"></button>`).join("")}</div>`+
   `</section><section class="r169c" aria-label="Vista de la etapa"><div class="pv169c" id="pv169c"></div><div class="lc169c" id="lc169c"></div></section>`;
  const r=d.querySelector(".r169c");r.appendChild(ct);const sr=tp.querySelector("#sr164");if(sr)r.appendChild(sr);
  tp.insertBefore(d,g);
  d.querySelector("#mt169c").onclick=openLadder169c;
  d.querySelectorAll("[data-tab169c]").forEach(b=>b.onclick=()=>{const a=document.activeElement;setTab169c(b.dataset.tab169c,a&&a!==document.body&&a.closest&&a.closest("#m164")?(a.matches("[data-tab169c]")?b:a):null)});
  d.querySelectorAll("[data-et169c]").forEach(b=>{b.onclick=()=>{select169c(+b.dataset.et169c);focus169c(d.querySelector("#ca169c"))};b.addEventListener("focus",()=>select169c(+b.dataset.et169c))});
  refresh169c(true);return true}

/* keep the pane in sync: fx164e1 rebuilds #m164 on every renderMenu; marks / level change after play */
let rq169c=0;
function pass169c(){rq169c=0;try{if(build169c()){const d=document.querySelector("#m164 .d169c");if(d&&!d.__s169c){d.__s169c=1;refresh169c(true)}}}catch(e){window.HZ169cerr=String(e&&e.stack||e)}}
function sched169c(){if(rq169c)return;rq169c=requestAnimationFrame(pass169c)}
function start169c(){const v=document.getElementById("view");if(!v){setTimeout(start169c,400);return}
  new MutationObserver(sched169c).observe(v,{childList:true,subtree:true});sched169c()}
start169c();
/* every time the menu opens again, re-read the level and the marks (an answer since the last visit may have moved them) */
if(typeof renderMenu==="function"){const rm169c=renderMenu;renderMenu=function renderMenu169c(){const r=rm169c.apply(this,arguments);[0,80,400].forEach(ms=>setTimeout(()=>{try{if(build169c())refresh169c(true)}catch(_){}},ms));return r};renderMenu.__z169c=1;window.renderMenu=renderMenu}
document.addEventListener("keydown",e=>{try{if(!document.querySelector("#m164 .p164.on .d169c"))return;const a=document.activeElement;if(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))return;
  /* keyboard twin of LB / RB: [ and ] switch the tab */
  if(e.key==="["||e.key==="]"){const i=TABS169c.findIndex(t=>t[0]===tab169c),j=(i+(e.key==="]"?1:-1)+TABS169c.length)%TABS169c.length;setTab169c(TABS169c[j][0],a&&a!==document.body?a:null);e.preventDefault()}}catch(_){}},true);

window.HZhub169c={sel:()=>sel169c,tab:()=>tab169c,select:e=>{sel169c=Math.max(0,Math.min(3,+e||0));refresh169c(false)},setTab:k=>setTab169c(k),refresh:()=>refresh169c(true),steps:()=>STEPS169c.slice()};
window.HZ169cok=1;
})();
