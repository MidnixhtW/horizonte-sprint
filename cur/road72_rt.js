/* ===== 72-81. Research roadmap, page half (2026-12-04, "Go ahead and add everything") =====
   Loads after polish-js, so its wrappers are outermost.
   1  One next step: HZstep() = the move Siguiente paso makes. It drives the map's objective line, the menu's Continuar
      tile (the one primary button) and the recap in the View/help overlay. The duplicate "start here" card goes.
   2  Screen manager: every openScreen is logged with its cause (input or timer). A screen a timer tries to open while
      you're walking waits until you stop. Toasts wait while you walk too.
   7  Cartagena palette: night wall, balcony wood, ochre, terracotta, and one signature colour (picó yellow) used only
      for the primary action and focus.
   9  Button contract: A choose, B back, X hear again (next step on the map), Y English. A footer bar shows only the
      buttons that do something on this screen (controller only). English setting: Siempre (default), Al mantener Y,
      Nunca. Las Tierras parts (4, 6, 8, 10) live in the Tierras script; step 3 is tools/smoke72.js. */
(function(){
"use strict";
const $i=id=>document.getElementById(id),V=()=>$i("view"),E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const now=()=>performance.now();

/* ---------- 1. one next step ---------- */
function tz(){try{return window.TZdebug&&TZdebug.Z}catch(e){return null}}
window.HZstep=function(){
  try{const Z=tz();const ci=st.ci&&st.ci.done?Object.keys(st.ci.done).length:0;
    if(Z&&!Z.offered&&!Z.intro&&ci>=1&&!Object.keys(Z.beat||{}).length)return{k:"tierras",es:"Las Tierras de la Costa",en:"New: understanding is your weapon"}}catch(e){}
  try{return window.HZstep72?HZstep72():{k:"?",es:"Siguiente paso",en:"Next step"}}catch(e){return{k:"?",es:"Siguiente paso",en:"Next step"}}};
document.head.insertAdjacentHTML("beforeend",`<style id="step72">
#obj72{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--hud63,54px) + 10px);z-index:40;display:flex;align-items:center;gap:10px;max-width:min(620px,70vw);
 padding:6px 14px 6px 8px;border-radius:10px;background:rgba(18,14,12,.86);border:1px solid var(--line72);color:var(--ink);font:600 14px/1.2 "Chakra Petch",system-ui,sans-serif;cursor:pointer;text-align:left}
#obj72 .g72{flex:none;min-width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--sig);color:#1a1200;font-size:12px;font-weight:700}
#obj72 .t72{display:flex;flex-direction:column;min-width:0}#obj72 .t72 b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#obj72 .t72 .hz-gl{font-size:12px;font-weight:500;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body:not(.w72) #obj72{display:none}
#cont72{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;min-height:64px!important;padding:10px 16px!important}
#cont72 .k72{font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.8}#cont72 .s72{font-size:18px;font-weight:700}
#cont72 .hz-gl{font-size:12px;font-weight:500;opacity:.8}
.hz-help .rc72{border:1px solid var(--line72);border-radius:10px;padding:10px 12px;margin-bottom:10px;background:rgba(255,210,63,.06)}
.hz-help .rc72 b{color:var(--sig)}.hz-help .rc72 div{margin-top:3px}
/* S2 fix: answer buttons with no number badge use the full width (story questions wrapped one word per line) */
.opt > span:only-child{grid-column:1/-1}
</style>`);
function drawObj(){const inW=typeof mode!=="undefined"&&mode==="world"&&!document.querySelector(".dlg:not([hidden]),#dlg:not([hidden])");document.body.classList.toggle("w72",!!inW);
  if(!inW)return;let o=$i("obj72");if(!o){o=document.createElement("button");o.id="obj72";o.className="hz-nogl";o.type="button";o.title="Siguiente paso (X)";o.onclick=()=>{try{HZnext()}catch(e){}};document.body.appendChild(o)}
  const s=HZstep(),key=s.es+"|"+s.en;if(o.dataset.k===key)return;o.dataset.k=key;
  o.innerHTML=`<span class="g72">${window.HZPS?"□":"X"}</span><span class="t72"><b>${E(s.es)}</b><span class="hz-gl">${E(s.en)}</span></span>`}
setInterval(()=>{try{drawObj();const tb=$i("tzBtn");if(tb)tb.classList.remove("gold")}catch(e){}},700);
/* S2 fix: keyboard X does what pad X does. On the street it is the next step (the pill shows X); elsewhere it hears the line again. */
document.addEventListener("keydown",e=>{if(e.key!=="x"&&e.key!=="X")return;if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable))return;
  /* final audit: the live street check (not the 700 ms one), and nothing during the battle timing bar, where pad X does nothing either */
  const inW=typeof mode!=="undefined"&&mode==="world"&&!document.querySelector(".dlg:not([hidden]),#dlg:not([hidden])");
  if(!document.getElementById("tz-fight")&&inW){const b=$i("hudNext")||$i("obj72");if(b){e.preventDefault();b.click()}return}
  if(!document.getElementById("tz-fight")&&typeof battle!=="undefined"&&battle&&battle.phase==="timing")return;
  if(window.HZx){e.preventDefault();try{HZx()}catch(er){}}});
function contTile(){const v=V();if(!v||v.querySelector("#cont72"))return;const top=v.querySelector("#todayTop");if(!top)return;
  const s=HZstep();const b=document.createElement("button");b.className="btn gold wide hz-nogl";b.id="cont72";
  b.innerHTML=`<span class="k72">Continuar · ${window.HZPS?"□":"X"}</span><span class="s72">${E(s.es)}</span><span class="hz-gl">${E(s.en)}</span>`;b.dataset.c71=1;
  b.onclick=()=>{try{HZnext()}catch(e){}};
  const cols=v.querySelectorAll("#dash70>.col"),col=cols[1]||cols[0];/* right column: the left one is the tall Hoy list */(col||top).insertBefore(b,(col||top).firstChild);
  const ta=$i("ta53");if(ta&&s.k==="recall")ta.style.display="none";
  const tzb=$i("tzMenuBtn");if(tzb&&s.k!=="tierras")tzb.classList.remove("gold");
  try{b.focus({preventScroll:true})}catch(e){}}
if(typeof renderMenu==="function"){const prev=renderMenu;renderMenu=function(){const r=prev.apply(this,arguments);try{contTile()}catch(e){console.warn("cont72",e)}return r}}
function recap(h){if(!h||h.querySelector(".rc72"))return;const c=h.querySelector(".card")||h;const s=HZstep(),r=window.HZroute72&&HZroute72(),Z=tz();
  const lv=($i("hLv")||{}).textContent||"";const beat=Z?Object.keys(Z.beat||{}).length:0;
  const d=document.createElement("div");d.className="rc72";
  d.innerHTML=`<b>Dónde vas · Where you are</b><div>${E(lv)}${r?` · ruta ${r.done}/${r.total} pasos · route steps`:""}${Z&&Z.intro?` · Tierras: ${beat}/7 jefes`:""}</div><div><b>Siguiente:</b> ${E(s.es)} <span class="small muted">· ${E(s.en)}</span></div>`;
  c.insertBefore(d,c.firstChild)}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList&&n.classList.contains("hz-help"))try{recap(n)}catch(e){}}).observe(document.body,{childList:true});

/* ---------- 2. screen manager: causes, no screens opened by timers while walking, toasts wait ---------- */
let lastIn=-1e9,lastMove=-1e9;const MOVEK=/^(Arrow(Up|Down|Left|Right)|w|a|s|d|W|A|S|D)$/;
addEventListener("keydown",e=>{lastIn=now();if(MOVEK.test(e.key))lastMove=now()},true);
addEventListener("pointerdown",()=>{lastIn=now()},true);addEventListener("click",()=>{lastIn=now()},true);
let yHeld=false;
function padPoll(){try{const ps=navigator.getGamepads?navigator.getGamepads():[];for(const p of ps){if(!p)continue;
    if(p.buttons.some(b=>b&&b.pressed))lastIn=now();
    const ax=Math.max(Math.abs(p.axes[0]||0),Math.abs(p.axes[1]||0));if(ax>.42||[12,13,14,15].some(i=>p.buttons[i]&&p.buttons[i].pressed))lastMove=now();
    const y=!!(p.buttons[3]&&p.buttons[3].pressed);if(y!==yHeld){yHeld=y;holdY(y)}}}catch(e){}}
setInterval(padPoll,90);
const walking=()=>typeof mode!=="undefined"&&mode==="world"&&now()-lastMove<1100;
const LOG=window.HZscreens72=[];
if(typeof openScreen==="function"){const real=openScreen;let waitT=null;
  openScreen=function(fn){const cause=now()-lastIn<1600?"input":"timer";LOG.push({n:(fn&&fn.name)||"anon",cause,t:Math.round(now())});if(LOG.length>200)LOG.shift();
    if(cause==="timer"&&walking()){clearInterval(waitT);const args=arguments,self=this;LOG[LOG.length-1].held=true;
      waitT=setInterval(()=>{if(!walking()){clearInterval(waitT);waitT=null;if(typeof mode!=="undefined"&&mode==="world")real.apply(self,args)}},250);return}
    return real.apply(this,arguments)};window.openScreen=openScreen}
if(typeof toast==="function"){const realT=toast;const Q=[];let qT=null;
  toast=function(){if(walking()){Q.push([this,arguments]);if(!qT)qT=setInterval(()=>{if(walking())return;clearInterval(qT);qT=null;Q.splice(0).forEach(([s,a])=>realT.apply(s,a))},300);return}return realT.apply(this,arguments)};window.toast=toast}

/* ---------- 7. Cartagena palette (overrides the ui71 tokens) ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="pal72">
:root,html body,html body.hd{--bg:#120E0C!important;--panel:#1D1613!important;--panel2:#2A1F1A!important;--ink:#F6EEDF!important;--muted:#BCA88E!important;--sig:#FFD23F!important;--gold:#FFD23F!important;--ochre:#D9A441!important;--terra:#B4532A!important;--wood:#6B3A24!important;--good:#2FA88A!important;--bad:#E2533F!important;--line72:rgba(217,164,65,.22)!important;--line71:rgba(217,164,65,.20)!important;--focus:#FFD23F!important}
/* the old body.hd theme re-declares these tokens on body, so they are set there too */
html body,html body.hd{background:linear-gradient(180deg,#1A1310 0%,#120E0C 55%,#0E0B0A 100%) fixed!important}
html body #view .win:not([style*="border-color"]):not(.tz-card){background:var(--panel)!important;border:1px solid var(--line71)!important;box-shadow:none!important}
html body #view .win[style*="border-color"]:not(.tz-card){background:var(--panel)!important;box-shadow:none!important}
html body #view .btn:not(.gold):not(.opt){background:var(--panel2)!important;border:1px solid var(--line71)!important;color:var(--ink)!important}
html body #view .btn.gold:not(.q71),#hudNext.gold{background:var(--sig)!important;color:#1A1200!important;border:1px solid #C9A21E!important;box-shadow:none!important}
html body #view .btn.gold.q71{background:var(--panel2)!important;color:var(--ink)!important;border:1px solid rgba(217,164,65,.5)!important}
html body #view .chip{border-color:var(--line72)!important}
html body #view .chip:not(.good):not(.bad):not(.gold){background:var(--panel2)!important}
html body #world .hud.win{background:rgba(29,22,19,.92)!important;border:1px solid var(--line71)!important;box-shadow:none!important}
#hzTop{background:rgba(18,14,12,.94)!important;border-bottom:1px solid var(--line71)!important;box-shadow:none!important}
html body :is(button,a,[tabindex],.btn,.opt,summary):focus-visible,html body[data-input="pad"] :focus-visible{outline:3px solid var(--sig)!important;outline-offset:3px!important}
html body #view .muted,html body #view .small.muted{color:var(--muted)!important}
html body #view .good,html body #view .chip.good{color:var(--good)!important;border-color:var(--good)!important}
</style>`);

/* ---------- 9. footer glyph bar and the English setting ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="foot72">
#foot72{position:fixed;left:0;right:0;bottom:0;z-index:45;display:flex;justify-content:center;gap:22px;padding:6px 12px;background:rgba(18,14,12,.94);border-top:1px solid var(--line72);font:600 13px/1.2 "Chakra Petch",system-ui,sans-serif;color:var(--ink)}
#foot72 span{display:inline-flex;align-items:center;gap:6px}#foot72 i{font-style:normal;min-width:22px;height:22px;padding:0 5px;border-radius:11px;display:inline-grid;place-items:center;background:#3a2d25;color:var(--ink);font-size:12px}
#foot72 i.a{background:#2FA88A;color:#04130f}#foot72 i.b{background:#E2533F;color:#1a0503}#foot72 i.x{background:#3d7fd9;color:#fff}#foot72 i.y{background:var(--sig);color:#1a1200}
body:not(.f72) #foot72{display:none}body.f72 #view{padding-bottom:44px!important}
#en72 .btn.on72{background:var(--sig)!important;color:#1a1200!important}
</style>`);
const G=k=>window.HZPS?{A:"✕",B:"○",X:"□",Y:"△",M:"Options"}[k]:{A:"A",B:"B",X:"X",Y:"Y",M:"☰"}[k];
function foot(){const pad=document.body.dataset.input==="pad",scr=typeof mode!=="undefined"&&(mode==="screen"||mode==="battle");document.body.classList.toggle("f72",pad&&scr);if(!(pad&&scr))return;
  let f=$i("foot72");if(!f){f=document.createElement("div");f.id="foot72";f.setAttribute("aria-hidden","true");document.body.appendChild(f)}
  const v=V();const back=!!(v&&v.querySelector("[data-back],#tzBack,#qt47")||[...(v?v.querySelectorAll("button"):[])].some(b=>/^(Back|Volver|Salir|Atrás|Leave|Close|Cerrar)/i.test(b.textContent.trim())));
  const hear=!!(v&&v.querySelector("#tzRep,[data-inpl],.hz-hear,[id*='Rep']"))||[...(v?v.querySelectorAll("button"):[])].some(b=>/🔊|Otra vez|Escuchar/.test(b.textContent));
  const en=enMode()!=="nunca"&&!!(v&&v.querySelector(".hz-gl,.en50,.en71"));
  const parts=[["a","A","Elegir · Select"]];if(back)parts.push(["b","B","Atrás · Back"]);if(hear)parts.push(["x","X","Oír otra vez · Hear again"]);if(en)parts.push(["y","Y",enMode()==="mantener"?"Mantén: inglés · Hold: English":"Inglés · English"]);parts.push(["m","M","Menú"]);
  const h=parts.map(([c,k,t])=>`<span><i class="${c}">${G(k)}</i>${t}</span>`).join("");if(f.dataset.h!==h){f.dataset.h=h;f.innerHTML=h}}
setInterval(()=>{try{foot()}catch(e){}},400);
const EK="hz_en72";const enMode=()=>{try{return localStorage.getItem(EK)||"siempre"}catch(e){return"siempre"}};
function applyEn(){const m=enMode(),b=document.body.classList;if(m==="siempre")return;b.add("hz-noen");if(m==="nunca"||!yHeld)b.remove("hz-showen")}
function holdY(on){if(enMode()!=="mantener")return;document.body.classList.toggle("hz-showen",on)}
addEventListener("keydown",e=>{if((e.key==="y"||e.key==="Y")&&!e.repeat&&!/input|textarea/i.test((e.target&&e.target.tagName)||"")){yHeld=true;holdY(true)}});
addEventListener("keyup",e=>{if(e.key==="y"||e.key==="Y"){yHeld=false;holdY(false)}});
if(typeof window.HZy==="function"){const hy=window.HZy;window.HZy=function(){const m=enMode();if(m==="mantener")return;const r=hy.apply(this,arguments);if(m==="nunca")document.body.classList.remove("hz-showen");return r}}
function setEn(m){try{localStorage.setItem(EK,m)}catch(e){}const b=document.body.classList;if(m==="siempre"){b.remove("hz-noen","hz-showen")}applyEn();drawEnRow()}
function drawEnRow(){const mv=$i("musVol");if(!mv)return;const it=mv.closest(".item");if(!it)return;let r=$i("en72");
  if(!r){it.insertAdjacentHTML("afterend",`<div class="item" id="en72"><div><span>Inglés · English</span><div class="small muted">Siempre shows the English line. Al mantener Y shows it only while you hold Y. Nunca hides it.</div></div><div class="row" style="gap:6px"></div></div>`);r=$i("en72")}
  const m=enMode(),row=r.querySelector(".row");row.innerHTML=[["siempre","Siempre"],["mantener","Al mantener Y"],["nunca","Nunca"]].map(([k,t])=>`<button class="btn sm${m===k?" on72":""}" data-en72="${k}">${t}</button>`).join("");
  row.querySelectorAll("[data-en72]").forEach(b=>b.onclick=()=>setEn(b.dataset.en72))}
new MutationObserver(()=>{if($i("musVol")&&!$i("en72"))try{drawEnRow()}catch(e){}}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
applyEn();setInterval(applyEn,1500);
window.HZen72={get:enMode,set:setEn};
window.HZ81ok=true;
})();
