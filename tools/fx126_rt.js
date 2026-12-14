(function(){
/* fx126 (s126): the last layer. Fixes from the s125 Visual craft, UX/accessibility and Game design reviews.
   1 the gold «🗺 Día» chip really renders gold (self-check: window.HZ126ok / HZ126check()); «Siguiente paso» back to wood
   2 one progress spine: Campaña day + Parche rank (+ coins); the old «Rango N» XP bar, «N días de plan» and «N/58 pasos» are hidden;
     the chip refreshes on HZbus "camp125" / "cp124day"; old XP level-ups say «⭐ XP» instead of «Rango»
   3 answer badges outside battles are numbers (1-9) in one wood-square style, never pad letters; digit keys pick them;
     battle badges use real Xbox colours only while a pad is in use
   4 focus: every screen opens on its first gold/forward button (never 🔊, Volver or the panel); after an answer «Seguir»;
     Mis datos keeps focus in the list; «Hecho con Emily» is never pre-focused; Enter on a HUD chip opens that chip;
     the Menu gets a row for Campaña / Parche / Suerte / Gente / Director; selected tabs look selected
   5 layout: #view up to 1120px wide, two columns for Campaña and the Parche hub, bigger centred battle, one toast column,
     objective card top-left, tutorial card never on top of Emily's bark
   6 style: wood + gold palette, Chakra Petch only, 12px floor (14px English sub-lines on buttons), gold main buttons 18px centred,
     stronger right/wrong answer states (text + colour), scratchable Raspa cells, Spanish never upper-cased
   No timers, no penalties, nothing taken away. Everything is wrapped in try/catch so an old screen can never break. */
"use strict";
if(window.__fx126)return;window.__fx126=1;
const D=document,$=id=>D.getElementById(id);
const M=()=>{try{return typeof mode!=="undefined"?mode:""}catch(_){return ""}};
const VIEW=()=>$("view");
const vis=el=>{if(!el||!el.isConnected)return false;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;const cs=getComputedStyle(el);return cs.visibility!=="hidden"&&cs.display!=="none"&&+cs.opacity>0.05};

/* ================= CSS ================= */
const WOOD="#5a3d28",WOOD0="#120b07",WOOD1="#2b1f17",WOOD2="#3a2a1f",RIM="#7a5434",CREAM="#f4efe6",MUTED="#d9c4a3",GOLD="#e9b23c",INFO="#e9c98a",GOOD="#5fb04a";
const CSS=`
/* --- 1. the spine chip wins: gold, big, first --- */
html body:not(#z126):not(#y126) #world .hud #cp124chip.pri125,html body:not(#z126):not(#y126) .hud #cp124chip.pri125,html body:not(#z126):not(#y126) #cp124chip.pri125{font-size:16px!important;font-weight:700!important;padding:6px 14px!important;min-height:36px!important;
 background:${GOLD}!important;background-image:none!important;color:#2a1606!important;border:2px solid ${WOOD0}!important;border-radius:2px!important;opacity:1!important;text-transform:none!important;letter-spacing:0!important;
 box-shadow:0 3px 0 1px ${WOOD0},inset 0 2px 0 #ffe08a,inset 0 -3px 0 #b07a1c!important;filter:none!important;animation:none!important}
html body:not(#z126):not(#y126) #cp124chip.pri125:focus-visible,html body:not(#z126):not(#y126) #cp124chip.pri125.hz-pf{outline:3px solid #fff4d0!important;outline-offset:2px!important;box-shadow:0 0 0 2px ${WOOD0},0 3px 0 1px ${WOOD0}!important}
html body:not(#z126):not(#y126) #world .hud #p122chip,html body:not(#z126):not(#y126) #world .hud #ai118chip,html body:not(#z126):not(#y126) #world .hud #gn123chip,html body:not(#z126):not(#y126) #world .hud #suChip,html body:not(#z126):not(#y126) #world .hud .chip.sec125,
html body:not(#z126):not(#y126) #world .hud .chip:not(#cp124chip):not(.gold){background:${WOOD1}!important;background-image:none!important;color:${MUTED}!important;border:1px solid ${RIM}!important;font-size:12px!important;opacity:1!important;text-transform:none!important;box-shadow:none!important}
html body:not(#z126):not(#y126) #world .hud #hCash.chip{background:${WOOD1}!important;color:#ffe3a0!important;border:1px solid ${RIM}!important;font-size:12px!important;text-transform:none!important}
html body:not(#z126):not(#y126) #world .hud #hudNext,html body:not(#z126):not(#y126) #world .hud #hudNext.gold{background:${WOOD}!important;background-image:none!important;color:#ffe3a0!important;border:1px solid ${WOOD0}!important;animation:none!important;
 box-shadow:0 0 0 2px ${WOOD0},0 4px 0 1px ${WOOD0},inset 0 2px 0 rgba(255,225,170,.22),inset 0 -3px 0 rgba(0,0,0,.28)!important;text-transform:none!important;font-size:14px!important}
html body:not(#z126):not(#y126) #world .hud #hudNext .hz-gl{color:${MUTED}!important}
html body:not(#z126):not(#y126) #world .hud .chip:focus-visible,html body:not(#z126):not(#y126) #world .hud button:focus-visible{outline:3px solid #ffe08a!important;outline-offset:2px!important}
/* --- 2. one spine: the old XP «Rango N» bars go --- */
html body:not(#z126):not(#y126) #hRank,html body:not(#z126):not(#y126) #hzTopLv,html body:not(#z126):not(#y126) #hzTop .tbar.xp,html body:not(#z126):not(#y126) .hud .bar.xp{display:none!important}
html body:not(#z126):not(#y126) .hide126{display:none!important}
#hzTop #sp126{font-weight:700;color:${GOLD};white-space:nowrap}
/* --- 3. one wood-square key glyph --- */
html body:not(#z126):not(#y126) .opt>.k,html body:not(#z126):not(#y126) .opt>.chip:first-child,html body:not(#z126):not(#y126) .hzi-opt>.chip:first-child,html body:not(#z126):not(#y126) .bt .orbopt .orb,html body:not(#z126):not(#y126) .opt>.orb{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;width:28px!important;height:28px!important;min-width:28px!important;flex:0 0 28px!important;padding:0!important;
 background:${WOOD1}!important;background-image:none!important;border:2px solid ${WOOD0}!important;border-radius:2px!important;box-shadow:inset 0 1px 0 rgba(255,225,170,.18)!important;
 color:${CREAM}!important;font:700 14px/1 "Chakra Petch",system-ui,sans-serif!important;text-shadow:none!important;text-transform:none!important;filter:none!important;animation:none!important}
html body:not(#z126):not(#y126)[data-input=pad] .bt .orbopt[data-k="0"] .orb{background:#3fae4a!important;color:#fff!important}
html body:not(#z126):not(#y126)[data-input=pad] .bt .orbopt[data-k="1"] .orb{background:#d9463b!important;color:#fff!important}
html body:not(#z126):not(#y126)[data-input=pad] .bt .orbopt[data-k="2"] .orb{background:#3b7bd9!important;color:#fff!important}
html body:not(#z126):not(#y126)[data-input=pad] .bt .orbopt[data-k="3"] .orb{background:${GOLD}!important;color:#2a1606!important}
.hz-b{font-family:"Chakra Petch",system-ui,sans-serif!important}
.hz-b.a{background:#3fae4a!important}.hz-b.b{background:#d9463b!important}.hz-b.x{background:#3b7bd9!important}.hz-b.y{background:${GOLD}!important;color:#2a1606!important}
/* --- 4. focus and tabs --- */
html body:not(#z126):not(#y126) #view .btn:focus-visible,html body:not(#z126):not(#y126) #view .opt:focus-visible,html body:not(#z126):not(#y126) #view .hzi-opt:focus-visible,html body:not(#z126):not(#y126) .btn.f126,html body:not(#z126):not(#y126) .opt.f126,html body:not(#z126):not(#y126) .hzi-opt.f126{outline:3px solid #ffe08a!important;outline-offset:2px!important}
html body:not(#z126):not(#y126) #view .btn.gold:focus-visible,html body:not(#z126):not(#y126) .btn.gold.f126{outline:3px solid #fff4d0!important;box-shadow:0 0 0 3px ${WOOD0},0 4px 0 1px ${WOOD0}!important}
html body:not(#z126):not(#y126) [role=tab]{background:#3a2a1f!important;background-image:none!important;color:#f4efe6!important;border:1px solid #7a5434!important;border-radius:2px!important}
html body:not(#z126):not(#y126) #view .bar{background:rgba(18,11,7,.65)!important;background-image:none!important}
html body:not(#z126):not(#y126) [role=tab].on,html body:not(#z126):not(#y126) [role=tab][aria-selected=true],html body:not(#z126):not(#y126) .tab.on{background:${GOLD}!important;background-image:none!important;color:#2a1606!important;font-weight:700!important;opacity:1!important;
 box-shadow:0 0 0 2px ${WOOD0},inset 0 -4px 0 #b07a1c!important;border-color:${WOOD0}!important}
html body:not(#z126):not(#y126) [role=tab].on .hz-gl,html body:not(#z126):not(#y126) [role=tab][aria-selected=true] .hz-gl{color:#3a2408!important}
#hub126{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:6px}
#hub126 .btn{min-height:48px;font-size:15px!important;justify-content:center;text-align:center}
#hub126 .btn .hz-gl{display:block;font-size:12px!important}
/* --- 5. layout --- */
@media (min-width:1000px){
 html body:not(#z126):not(#y126) #view{max-width:1120px!important}
 html body:not(#z126):not(#y126).hz-screen .wrap,html body:not(#z126):not(#y126).hz-battle .wrap{max-width:1140px!important}
 html body:not(#z126):not(#y126) #cpRoot:has(>.win>.cpStep){display:grid!important;grid-template-columns:minmax(0,5fr) minmax(0,6fr)!important;gap:14px!important;align-items:start!important}
 html body:not(#z126):not(#y126) #cpRoot:has(>.win>.cpStep)>.row:first-child{grid-column:1/-1}
 html body:not(#z126):not(#y126) #cpRoot:has(>.win>.cpStep)>.win:has(>.cpStep){grid-column:2!important;grid-row:2/span 3!important}
 html body:not(#z126):not(#y126) #cpRoot:has(>.win>.cpStep)>*:not(.row):not(:has(>.cpStep)){grid-column:1}
 html body:not(#z126):not(#y126) .p122:has(#p122bk){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:14px!important;align-items:start!important}
 html body:not(#z126):not(#y126) .p122:has(#p122bk)>.row:first-child,html body:not(#z126):not(#y126) .p122:has(#p122bk)>#p122camp{grid-column:1/-1}
 html body:not(#z126):not(#y126) .p122:has(#p122bk)>.win:has(.opts){grid-column:2!important;grid-row:3/span 6!important}
 html body:not(#z126):not(#y126) .p122:has(#p122bk)>*:not(.row):not(#p122camp):not(:has(.opts)){grid-column:1}
 html body:not(#z126):not(#y126) #view .stack.bt{display:grid!important;grid-template-columns:560px minmax(0,1fr)!important;column-gap:22px!important;row-gap:12px!important;align-items:start!important;align-content:center!important;min-height:calc(100vh - 60px)}
 html body:not(#z126):not(#y126) #view .stack.bt>.row,html body:not(#z126):not(#y126) #view .stack.bt>.acc-tools{grid-column:1/-1!important}
 html body:not(#z126):not(#y126) #view .stack.bt>.arena{grid-column:1!important;grid-row:2/span 6!important;width:560px!important;height:520px!important;max-width:none!important;max-height:none!important;min-height:520px!important;margin:0!important}
 html body:not(#z126):not(#y126) #view .stack.bt>.deck{grid-column:1!important;grid-row:8!important}
 html body:not(#z126):not(#y126) #view .stack.bt>:not(.row):not(.acc-tools):not(.arena):not(.deck){grid-column:2!important}
}
html body:not(#z126):not(#y126) #view .bt #qtxt,html body:not(#z126):not(#y126) #view .bt .slab{min-height:96px}
#toast126{position:fixed;right:16px;bottom:16px;z-index:9000;display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none;max-width:min(400px,calc(100% - 32px))}
html body:not(#z126):not(#y126) #toast126.up126{bottom:var(--dlg126,16px)!important;max-height:calc(100vh - var(--dlg126,16px) - 16px)!important;overflow:hidden!important}   /* s128: lifted above the open dialogue box */
#toast126>.toast{position:static!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;margin:0!important;max-width:100%!important;animation:none!important}
html body:not(#z126):not(#y126) #obj72{left:16px!important;right:auto!important;top:132px!important;bottom:auto!important;transform:none!important;transform-origin:top left!important;max-width:min(520px,42vw)!important}
html body:not(#z126):not(#y126) #card116{position:fixed!important;top:124px!important;right:16px!important;left:auto!important;bottom:auto!important;transform:none!important;max-width:min(420px,38vw)!important;z-index:60!important}

html body:not(#z126):not(#y126) .p122 .opts .opt .c108{display:grid!important;grid-template-columns:minmax(0,1fr) 128px!important;column-gap:12px!important;align-items:center!important;width:100%;min-width:0;text-align:left}
html body:not(#z126):not(#y126) .p122 .opts .opt .c108>*{grid-column:1;min-width:0}
html body:not(#z126):not(#y126) .p122 .opts .opt .c108>*:nth-child(n+3){grid-column:2!important;grid-row:1/span 2!important;width:128px!important;max-width:128px!important;justify-self:end;text-align:center;white-space:normal;overflow:hidden}
/* --- 6. palette, type, feedback --- */
html body:not(#z126):not(#y126){--sky:#e9c98a!important;--xp:#e9b23c!important}
html body:not(#z126):not(#y126) .bt .xr,html body:not(#z126):not(#y126) .bt .expl{border-color:#5fb04a!important;border-radius:2px!important}
html body:not(#z126):not(#y126) .hz-viz-inline{border-color:#7a5434!important;border-radius:2px!important}
html body:not(#z126):not(#y126) .toast{background:#2b1f17!important;background-image:none!important;border:2px solid #e9b23c!important;border-radius:2px!important;color:#f4efe6!important;box-shadow:0 4px 0 #120b07!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;font-size:14px!important}
html body:not(#z126):not(#y126) #view [data-st115]{background:#2b1f17!important;z-index:3}

html body:not(#z126):not(#y126),html body:not(#z126):not(#y126) *:not(.em76):not(canvas){font-family:"Chakra Petch",system-ui,sans-serif!important}
html body:not(#z126):not(#y126) .lbl{color:${INFO}!important;text-transform:none!important;letter-spacing:.02em!important}
html body:not(#z126):not(#y126) .chip,html body:not(#z126):not(#y126) .tchip,html body:not(#z126):not(#y126) .btn,html body:not(#z126):not(#y126) .opt,html body:not(#z126):not(#y126) .k72,html body:not(#z126):not(#y126) h1,html body:not(#z126):not(#y126) h2,html body:not(#z126):not(#y126) h3,html body:not(#z126):not(#y126) .loc,html body:not(#z126):not(#y126) .p122 b,html body:not(#z126):not(#y126) .p122 .small{text-transform:none!important}
html body:not(#z126):not(#y126) .hz-gl{font-family:inherit!important;font-size:max(12px,.8em)!important}
html body:not(#z126):not(#y126) #view button .hz-gl,html body:not(#z126):not(#y126) #view button .small.muted,html body:not(#z126):not(#y126) #view .opt .small,html body:not(#z126):not(#y126) #view .hzi-opt .small,html body:not(#z126):not(#y126) #dlg button .hz-gl,html body:not(#z126):not(#y126) #dlg button .small{font-size:14px!important;opacity:1!important;color:#e4d3b8!important}
html body:not(#z126):not(#y126) #view .btn.gold .hz-gl,html body:not(#z126):not(#y126) #view .btn.gold .small,html body:not(#z126):not(#y126) #view .btn.gold .small.muted,html body:not(#z126):not(#y126) #view .btn.gold .en71{color:#3a2408!important;opacity:1!important}
html body:not(#z126):not(#y126) #view .btn.gold.wide,html body:not(#z126):not(#y126) .btn.gold.wide{font-size:18px!important;font-weight:700!important;justify-content:center!important;text-align:center!important;min-height:56px!important;align-items:center!important}
html body:not(#z126):not(#y126) .btn.gold.wide .hz-gl{display:block!important;font-size:14px!important}
html body:not(#z126):not(#y126) .fs126{font-size:12px!important}
html body:not(#z126):not(#y126) .loc{background:rgba(43,31,23,.9)!important;border-color:${RIM}!important;color:${CREAM}!important}
html body:not(#z126):not(#y126) .bt .crest,html body:not(#z126):not(#y126) .bt .lvd{background:${WOOD1}!important;background-image:none!important;border-color:${RIM}!important}
html body:not(#z126):not(#y126) .bt canvas#hcYou{background:${WOOD2}!important;background-image:none!important}
html body:not(#z126):not(#y126) .bt .odr,html body:not(#z126):not(#y126) .who,html body:not(#z126):not(#y126) .nxt{font-family:"Chakra Petch",system-ui,sans-serif!important}
html body:not(#z126):not(#y126) .bt .fb,html body:not(#z126):not(#y126) .bt .feedback,html body:not(#z126):not(#y126) .bt .why,html body:not(#z126):not(#y126) .fb108,html body:not(#z126):not(#y126) .bt .res{border-radius:2px!important}
html body:not(#z126):not(#y126) .hz-help .card{background:${WOOD1}!important;border:3px solid ${GOLD}!important;border-radius:2px!important;color:${CREAM}!important}
html body:not(#z126):not(#y126) .hz-help h4{color:${INFO}!important;text-transform:none!important}
html body:not(#z126):not(#y126) .hz-pf{outline:3px solid #ffe08a!important;box-shadow:0 0 0 6px rgba(233,178,60,.25)!important}
html body:not(#z126):not(#y126) .opt.ok,html body:not(#z126):not(#y126) .opt.hk-ok{background:#2f5a2a!important;background-image:none!important;border-color:${GOOD}!important;outline:none!important;box-shadow:inset 0 0 0 3px ${GOOD},0 0 0 2px ${WOOD0}!important;color:#f2ffe8!important;animation:ok126 .24s ease-out}
html body:not(#z126):not(#y126) .opt.no,html body:not(#z126):not(#y126) .opt.hk-no{background:#5a2a26!important;background-image:none!important;border-color:#c0645a!important;box-shadow:inset 0 0 0 2px #c0645a,0 0 0 2px ${WOOD0}!important}
html body:not(#z126):not(#y126) .opt.ok:not(.orbopt)::after,html body:not(#z126):not(#y126) .opt.hk-ok::after{content:"✔ Correcto";margin-left:auto;padding-left:12px;font-weight:700;font-size:14px;color:#cdf0b8;white-space:nowrap}
html body:not(#z126):not(#y126) .opt.no:not(.orbopt)::after,html body:not(#z126):not(#y126) .opt.hk-no::after{content:"✗ Casi";margin-left:auto;padding-left:12px;font-weight:700;font-size:14px;color:#ffd0c8;white-space:nowrap}
@keyframes ok126{0%{transform:scale(1)}50%{transform:scale(1.02)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){html body:not(#z126):not(#y126) .opt.ok,html body:not(#z126):not(#y126) .opt.hk-ok{animation:none}}
html body:not(#z126):not(#y126) .su123-cell:not(.on),html body:not(#z126):not(#y126) .sc126{background:#b8b3a6!important;background-image:repeating-linear-gradient(45deg,#b8b3a6 0 4px,#a9a497 4px 6px)!important;color:#2b2b2b!important;border:2px solid #8d8779!important;
 box-shadow:inset 0 0 0 2px #d6d1c4,0 3px 0 ${WOOD0}!important;font-weight:700!important;text-shadow:none!important}
html body:not(#z126):not(#y126) .su123-cell.on,html body:not(#z126):not(#y126) .sc126.rv126{background:${CREAM}!important;background-image:none!important;color:#2a1606!important;border-color:${RIM}!important;font-size:22px!important}
`;
function css(){if($("fx126css"))return;const s=D.createElement("style");s.id="fx126css";s.textContent=CSS;(D.head||D.documentElement).appendChild(s)}
css();

/* ================= 1 + 2: the spine ================= */
function today(){try{return window.HZcampana124&&HZcampana124.today&&HZcampana124.today()}catch(_){return null}}
function chipText(t){return "🗺 Día "+t.day+(t.done?" ✓":(t.part===3||!t.total)?" · lista ✓":" · paso "+t.k+"/"+t.total)}   /* Dre s141: Day 1 Part 1 done read «paso 0/0» */
function rankName(){try{const P=window.HZparche122&&HZparche122.state&&HZparche122.state();if(P&&HZparche122.RK)return HZparche122.RK[P.rank][0]}catch(_){}
  try{const e=$("hLv");if(e)return (e.textContent||"").replace(/[^\p{L}\s]/gu,"").trim()}catch(_){}return ""}
function spine(){try{const c=$("cp124chip"),t=today();if(c&&t){const s=chipText(t);if(c.textContent.trim()!==s)c.textContent=s}
  const top=$("hzTop");if(top&&t){let sp=$("sp126");if(!sp){sp=D.createElement("span");sp.id="sp126";sp.className="tnum";const lv=$("hzTopLv");(lv&&lv.parentNode===top)?lv.after(sp):top.appendChild(sp)}
    const r=rankName(),s=chipText(t)+(r?" · 🎖 "+r:"");if(sp.textContent!==s)sp.textContent=s}}catch(_){}}
try{if(window.HZbus){["camp125","cp124day","p122","p122boss"].forEach(ev=>HZbus.on(ev,()=>{setTimeout(spine,0);setTimeout(spine,400)}))}}catch(_){}
/* hide the duplicate counters: «N días de plan», «N/58 pasos» */
function hideDup(root){try{(root||D).querySelectorAll(".chip").forEach(c=>{if(c.classList.contains("hide126"))return;const t=(c.textContent||"").trim();
  if(/^(📅\s*)?\d+\s+días? de plan/i.test(t)||/^\d+\/\d+\s+pasos$/i.test(t))c.classList.add("hide126")})}catch(_){}}
/* old XP level-ups said «Rango N» next to the Parche rank: say «⭐ XP N» */
function retoast(el){try{const t=el.textContent||"";if(/^¡?Rango \d+/i.test(t))el.textContent=t.replace(/^(¡?)Rango (\d+)/i,"$1⭐ XP $2")}catch(_){}}
try{const T=window.TITLES;if(Array.isArray(T))T.forEach(x=>{if(x&&x.n==="Recién llegado")x.n="Novato"})}catch(_){}
try{const R=window.RANKS;if(Array.isArray(R))R.forEach(x=>{if(!x)return;if(x.n==="Mi llave")x.n="Pana";if(typeof x.a==="string")x.a=x.a.replace(/^Rango/,"⭐ XP")})}catch(_){}
/* #hLv: the old updHud writes «Rango N» there; it shows the Parche rank */
function hLv(){try{const e=$("hLv");if(e&&/^\s*Rango \d+/.test(e.textContent||"")){const r=rankName();if(r&&!/^Rango/.test(r))e.textContent="🎖 "+r}}catch(_){}}

/* ================= 3: answer badges ================= */
const LET="ABCDEFGHIJK";
function badgeOf(btn){const f=btn.firstElementChild;if(!f)return null;if(!(f.classList.contains("k")||f.classList.contains("chip")))return null;return f}
function relabel(root){try{(root||D).querySelectorAll("button.opt,button.hzi-opt").forEach(b=>{if(b.classList.contains("orbopt")||b.closest(".bt"))return;const k=badgeOf(b);if(!k)return;
  const t=(k.textContent||"").trim();if(k.dataset.l126&&t===k.dataset.n126)return;const i=LET.indexOf(t);if(t.length!==1||i<0)return;
  const n=i<9?String(i+1):"▸";k.dataset.l126=t;k.dataset.n126=n;k.textContent=n;b.dataset.n126=n})}catch(_){}}
function groupOf(el){return (el&&el.closest&&el.closest(".opts"))||null}
function optsIn(g){return [...g.querySelectorAll("button.opt,button.hzi-opt")].filter(b=>!b.disabled&&vis(b))}
function firstGroup(){const v=VIEW();if(!v)return null;const a=D.activeElement,g=groupOf(a);if(g&&v.contains(g))return g;
  const gs=[...v.querySelectorAll(".opts")].filter(g=>g.querySelector("[data-n126]")&&vis(g));if(gs.length)return gs[0];
  const h=v.querySelector(".hzi-opt");return h?h.parentElement:null}
const isMisDatos=()=>{const v=VIEW();return !!(v&&v.querySelector(".opt[data-cp=me]"))};
addEventListener("keydown",e=>{try{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;if(M()!=="screen")return;const a=D.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  const k=e.key||"";
  /* Mis datos: letters and digits only change the group that has focus */
  if(isMisDatos()&&/^[a-z1-9]$/i.test(k)){const g=groupOf(a);e.preventDefault();e.stopImmediatePropagation();if(!g)return;const L=optsIn(g),i=/\d/.test(k)?+k-1:"abcdefghijk".indexOf(k.toLowerCase());if(L[i])L[i].click();return}
  if(/^[1-9]$/.test(k)){const g=firstGroup();if(!g||!g.querySelector("[data-n126]"))return;const L=optsIn(g),b=L[+k-1];if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}}}catch(_){}},true);

/* ================= 4: focus ================= */
const BACKRX=/^\s*(◀\s*)?(volver|back|salir|leave|cerrar|close|atrás|later|luego|cancel)/i;
const isBack=b=>b.hasAttribute("data-back")||BACKRX.test(b.textContent||"")||/^(cpBack|p122bk|run)$/.test(b.id);
const isSound=b=>{const t=(b.textContent||"").trim();return /^🔊|^🔁|^▶?\s*🔊/.test(t)||/oír|escuchar otra vez|replay|play again|sound/i.test(b.getAttribute("aria-label")||"")||(t.length<=3&&/🔊|🎧/.test(t))};
const isEmily=b=>/Hecho con Emily/i.test(b.textContent||"");
const FWD=/^\s*(▶\s*)?(seguir|siguiente(?!\s*paso)|continuar|listo|next|continue|vamos|empezar|start|ok\b)/i;
function cands(v){return [...v.querySelectorAll("button,[role=button],[role=tab],a[href]")].filter(b=>!b.disabled&&b.getAttribute("aria-disabled")!=="true"&&vis(b)&&!isBack(b)&&!isSound(b)&&!isEmily(b)&&!b.hasAttribute("data-pd130b")&&!b.closest(".hz-help"))}
function answered(b){return !!b&&(b.disabled||/\b(ok|no|hk-ok|hk-no)\b/.test(b.className))&&b.classList&&(b.classList.contains("opt")||b.classList.contains("hzi-opt"))}
function datosTarget(v){const gs=[...v.querySelectorAll(".opts")].filter(g=>g.querySelector(".opt[data-cp=me]"));
  for(const g of gs){if(![...g.querySelectorAll(".opt")].some(b=>/✔/.test(b.textContent||"")))return optsIn(g)[0]||null}
  return v.querySelector("[data-cp=datosok]")}
function best(v){const L=cands(v);if(!L.length)return null;
  if(v.querySelector(".opt[data-cp=me]"))return datosTarget(v)||L[0];
  const fwd=L.filter(b=>FWD.test(b.textContent||"")&&!b.classList.contains("opt"));
  const area=b=>{const r=b.getBoundingClientRect();return r.width*r.height};
  const gold=L.filter(b=>b.classList.contains("gold")&&!b.closest(".hud")).sort((x,y)=>area(y)-area(x));
  const opts=L.filter(b=>(b.classList.contains("opt")||b.classList.contains("hzi-opt"))&&!answered(b));
  /* after an answer: Seguir / Siguiente first */
  if(v.querySelector(".opt.ok,.opt.no,.opt.hk-ok,.opt.hk-no")&&fwd.length)return fwd[0];
  return gold[0]||fwd[0]||opts[0]||L[0]}
let sig0="",fT=0,lastNav=0;
D.addEventListener("keydown",e=>{if(/^Arrow|^Tab$/.test(e.key||""))lastNav=Date.now()},true);
function sig(v){const f=v.firstElementChild;const h=v.querySelector("h1,h2,.hzi-line");return M()+"|"+(f?(f.id||"")+"."+(f.className||""):"")+"|"+(h?(h.textContent||"").slice(0,30):"")}
function bad(a,v){if(!a||a===D.body||a===D.documentElement||a===v||!a.isConnected||!vis(a))return true;if(!v.contains(a))return !a.closest(".hud,#dlg,.hz-help");
  return isBack(a)||isSound(a)||isEmily(a)||answered(a)||(a.matches&&a.matches("[data-cp=datosok]")&&v.querySelector(".opt[data-cp=me]")&&datosTarget(v)!==a)}
function ring(el){try{D.querySelectorAll(".f126").forEach(x=>{if(x!==el)x.classList.remove("f126")});el.classList.add("f126");el.addEventListener("blur",()=>el.classList.remove("f126"),{once:true})}catch(_){}}
function focusNow(el){try{el.focus({preventScroll:true,focusVisible:true})}catch(_){try{el.focus()}catch(__){}}ring(el);
  try{if(el.classList.contains("opt")&&isMisDatos())el.scrollIntoView({block:"center"});else el.scrollIntoView({block:"nearest"})}catch(_){}}
function fixFocus(){try{const m=M();if(m!=="screen")return;const v=VIEW();if(!v||v.hidden||v.getBoundingClientRect().height<2)return;if(D.querySelector(".hz-help"))return;
  const s=sig(v),changed=s!==sig0;sig0=s;const a=D.activeElement;
  if(Date.now()-lastNav<350&&!changed)return;  /* the player is moving the ring: leave it */
  const b=best(v);if(!b)return;
  if(changed){const good=a&&v.contains(a)&&!bad(a,v)&&(a.classList.contains("gold")||FWD.test(a.textContent||""));if(good||a===b)ring(a);else focusNow(b);return}
  if(bad(a,v)&&a!==b){focusNow(b);return}
  /* the focused control must be on screen (old renders scroll back to the top) */
  if(a&&v.contains(a)){const r=a.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)try{a.scrollIntoView({block:"center"})}catch(_){}}}catch(_){}}
let fq=0;function soonFocus(){if(fq)return;fq=setTimeout(()=>{fq=0;fixFocus();setTimeout(fixFocus,180);setTimeout(fixFocus,600)},40)}
/* the old code often focuses the whole panel a moment later: take it back */
D.addEventListener("focusin",e=>{try{const v=VIEW();if(v&&(e.target===v||e.target===D.body)&&M()==="screen")soonFocus()}catch(_){}},true);
/* Mis datos: remember where the pick was so focus can stay in that list */
/* Enter / Space on a focused HUD chip opens that chip, not the map action */
addEventListener("keydown",e=>{try{if(e.key!=="Enter"&&e.key!==" ")return;const a=D.activeElement;if(!a||a.tagName!=="BUTTON"||!a.closest(".hud,#hzTop"))return;if(M()!=="world")return;
  e.preventDefault();e.stopImmediatePropagation();a.click()}catch(_){}},true);
/* the Menu gets a row for the hubs that used to be chip-only */
function hubRow(){try{const v=VIEW(),top=v&&v.querySelector("#todayTop");if(!top||$("hub126"))return;
  const H=[["🗺","La Campaña","Your 30 days",()=>{if(window.HZcampana124)HZcampana124();else{const c=$("cp124chip");c&&c.click()}},()=>!!(window.HZcampana124||$("cp124chip"))],
    ["🎖","El Parche","Rank and games",()=>{const c=$("p122chip");c&&c.click()},()=>!!$("p122chip")],
    ["🎲","La suerte","Luck games",()=>{const c=$("suChip");c&&c.click()},()=>!!$("suChip")],
    ["🧑‍🤝‍🧑","La gente","People",()=>{const c=$("gn123chip");c&&c.click()},()=>!!$("gn123chip")],
    ["🧭","El Director","Your coach",()=>{const c=$("ai118chip");c&&c.click()},()=>!!$("ai118chip")]].filter(x=>x[4]());
  if(!H.length)return;const d=D.createElement("div");d.id="hub126";d.className="hz-nogl";
  d.innerHTML=H.map((x,i)=>`<button class="btn" type="button" data-hub126="${i}">${x[0]} ${x[1]}<span class="hz-gl">${x[2]}</span></button>`).join("");
  d.addEventListener("click",e=>{const b=e.target.closest("[data-hub126]");if(!b)return;e.preventDefault();e.stopPropagation();try{H[+b.dataset.hub126][3]()}catch(_){}});
  top.prepend(d)}catch(_){}}

/* ================= 5: overlays ================= */
function toastBox(){let b=$("toast126");if(!b){b=D.createElement("div");b.id="toast126";b.setAttribute("aria-live","polite");D.body.appendChild(b)}return b}
function adoptToast(t){try{if(t.parentElement&&t.parentElement.id==="toast126")return;retoast(t);toastBox().appendChild(t);placeToasts()}catch(_){}}
/* s128: the toast column never covers the bottom dialogue box (#dlg): while it is open the column sits above its top edge */
function dlgRect(){const d=$("dlg");if(!d||d.hidden||!vis(d))return null;const r=d.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight?r:null}
function placeToasts(){try{const b=$("toast126");if(!b)return;const r=dlgRect();
  if(r&&r.right>innerWidth-16-Math.min(400,innerWidth-32)){const up=Math.round(Math.min(innerHeight-60,Math.max(16,innerHeight-r.top+8)));const v=up+"px";
    if(b.style.getPropertyValue("--dlg126")!==v)b.style.setProperty("--dlg126",v);b.classList.add("up126")}
  else if(b.classList.contains("up126")){b.classList.remove("up126");b.style.removeProperty("--dlg126")}}catch(_){}}
function toastClear(){try{const b=$("toast126"),r=dlgRect();if(!b||!r||!b.firstElementChild)return true;const t=b.getBoundingClientRect();
  return t.bottom<=r.top+1||t.left>=r.right||t.right<=r.left}catch(_){return true}}
/* ================= 6: 12px floor ================= */
const seen=new WeakSet();
function floor12(root){try{const r=root||D.body;const all=r.querySelectorAll("*");for(let i=0;i<all.length&&i<4000;i++){const e=all[i];if(seen.has(e))continue;seen.add(e);
  if(e.tagName==="CANVAS"||e.tagName==="SCRIPT"||e.tagName==="STYLE"||e.classList.contains("em76"))continue;let own=false;for(const n of e.childNodes)if(n.nodeType===3&&n.nodeValue.trim()){own=true;break}
  if(!own)continue;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs&&fs<11.9)e.classList.add("fs126")}}catch(_){}}

/* ================= wiring ================= */
let vq=0;
function onView(){if(vq)return;vq=setTimeout(()=>{vq=0;const v=VIEW();relabel(v);hideDup(v);hubRow();floor12(v);soonFocus()},30)}
function onBody(muts){let viewHit=false;for(const m of muts){for(const n of m.addedNodes){if(n.nodeType!==1)continue;
    if(n.classList&&n.classList.contains("toast"))adoptToast(n);
    const v=VIEW();if(v&&(n===v||v.contains(n)))viewHit=true;else if(n.querySelector&&(n.matches(".hzi-opt,.opt")||n.querySelector(".opt,.hzi-opt")))relabel(n)}}
  if(viewHit)onView();const tb=$("toast126");if(tb&&(tb.firstElementChild||tb.classList.contains("up126")))placeToasts()}
function boot(){try{css();const mo=new MutationObserver(onBody);mo.observe(D.body,{childList:true,subtree:true});
  D.querySelectorAll(".toast").forEach(adoptToast);onView();
  const dl=$("dlg");if(dl)new MutationObserver(placeToasts).observe(dl,{attributes:true,attributeFilter:["hidden","class","style"]});addEventListener("resize",placeToasts)}catch(_){}}
if(D.body)boot();else addEventListener("DOMContentLoaded",boot);
function tick(){try{css();spine();hLv();placeToasts();hideDup($("hzTop")||undefined);if(M()==="world"){const h=D.querySelector("#world .hud");if(h)floor12(h)}check()}catch(_){}}
setInterval(tick,1000);setTimeout(tick,500);

/* ================= self-check ================= */
function check(){try{const c=$("cp124chip");if(!c||M()!=="world"||!vis(c))return window.HZ126ok;const cs=getComputedStyle(c),n=$("hudNext");
  const r={chipBg:cs.backgroundColor,chipFont:cs.fontSize,chipGold:cs.backgroundColor==="rgb(233, 178, 60)",chipBig:parseFloat(cs.fontSize)>=16,
    nextWood:!n||getComputedStyle(n).backgroundColor==="rgb(90, 61, 40)",toastClear:toastClear(),viewWide:(()=>{const v=VIEW();return !!v&&(innerWidth<1000||getComputedStyle(v).maxWidth==="1120px")})()};
  try{const cv=$("cv");if(cv&&cv.width){const k=parseFloat(cv.style.width||cv.getBoundingClientRect().width)*(devicePixelRatio||1)/cv.width;r.mapScale=Math.round(k*1000)/1000;r.mapInteger=Math.abs(k-Math.round(k))<0.01}}catch(_){}
  window.HZ126last=r;window.HZ126ok=r.chipGold&&r.chipBig&&r.nextWood;return window.HZ126ok}catch(_){return false}}
window.HZ126check=()=>{check();return window.HZ126last||null};
window.HZ126ok=false;
if(window.HZ126dev)window.__f126={fixFocus,best,sig,bad,cands,M};
})();
