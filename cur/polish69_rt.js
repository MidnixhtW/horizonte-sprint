/* ===== 69–71. Calm opening, Deck dashboard, one visual system (2026-12-04) =====
   Loads last (after Las Tierras), so its menu wrapper is the outermost one.
   69 Calm opening (Dre S1): the new-words list folds behind one button and the Listen button comes first; no noun-gender
      lecture inside conversations; the coffee cart and street vendors offer real replies that don't fit as the wrong
      choices (a meaning test) instead of broken Spanish; the main button on teach cards stays on screen.
   70 Deck dashboard: on screens 960 px and wider the menu becomes two columns that fit 1280x800 with no scrolling. The
      real boxes and buttons are moved, not copied, so every click handler keeps working.
   71 One visual system: one surface/colour/type token set, one font for UI (Chakra Petch; the pixel font stays on the map),
      quiet hairline cards without neon glows, one primary (amber) button per view, one focus ring for keyboard, mouse and
      controller, no decorative emoji at the start of buttons, and stitched «Español · English» labels split into a Spanish
      label with a small English line underneath (the same English toggle as the rest of the game). */
(function(){
"use strict";
const V=()=>document.getElementById("view");

/* ---------- 69. calm opening ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="calm69">#gx52{display:none!important}#tGo{position:sticky;bottom:12px;z-index:6;box-shadow:0 8px 24px rgba(0,0,0,.45)}
details.nw69{border:1px solid rgba(148,163,184,.16);border-radius:12px;background:var(--panel,#111827);padding:10px 14px}
details.nw69>summary{cursor:pointer;font-weight:600;list-style:none;outline-offset:3px}details.nw69>summary::-webkit-details-marker{display:none}
details.nw69[open]>summary{margin-bottom:8px}</style>`);
function foldWords(){const v=V();if(!v)return;const go=v.querySelector("#nwGo");if(!go||go.dataset.f69)return;go.dataset.f69=1;
  const col=go.parentElement;const cards=[...col.children].filter(c=>c!==go&&(c.matches(".win")||c.id==="nw57"||c.id==="hard61")&&/Palabras nuevas|También nuevas|new words|lot of new words/i.test(c.textContent));
  if(!cards.length)return;
  const d=document.createElement("details");d.className="nw69";d.innerHTML=`<summary>📖 Palabras nuevas<span class="hz-gl">New words in this story (optional)</span></summary>`;
  col.insertBefore(go,cards[0]);col.insertBefore(d,cards[0]);cards.forEach(c=>d.appendChild(c));try{go.focus({preventScroll:true})}catch(e){}}
/* coffee cart and street vendors: wrong choices are real replies from other conversations */
function meaningWrongs(){try{if(!window.SCN)return;const all=[];Object.entries(SCN).forEach(([k,S])=>(S.rounds||[]).forEach(r=>{if(r&&r.ok)all.push([k,r.ok])}));
  Object.entries(SCN).forEach(([k,S])=>{if(!(k==="cafe"||/^e_ct_/.test(k))||!S.rounds)return;S.rounds.forEach(r=>{if(!r||!r.ok||r.m69)return;r.m69=1;const L=r.ok.length;
    const pool=all.filter(([kk,o])=>kk!==k&&o!==r.ok).map(x=>x[1]).sort((a,b)=>Math.abs(a.length-L)-Math.abs(b.length-L)).slice(0,12);const pick=[];
    while(pick.length<3&&pool.length){const o=pool.splice(Math.floor(Math.random()*pool.length),1)[0];if(!pick.includes(o))pick.push(o)}
    r.wrong=pick.map(o=>[o,"That's a real reply, just not to «"+r.say+"» ("+(r.en||"")+")."])})})}catch(e){console.warn(e)}}
setTimeout(meaningWrongs,0);

/* ---------- 70. Deck dashboard ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="dash70">
#dash70{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,.96fr);gap:12px;align-items:start}
#dash70>.col{display:flex;flex-direction:column;gap:8px;min-width:0}
#dash70 .win{padding:10px 13px!important;margin:0!important}
#dash70 .btn.wide{min-height:42px!important;padding:8px 12px!important}
#dash70 .grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#dash70 #hoyBox{gap:4px!important;font-size:15px}
#dash70 #hoyBox .btn.sm{min-height:32px!important;padding:4px 10px!important}
#dash70 #prog47{gap:6px!important}
#dash70 #extraMenuBtns,#dash70 #visualMenuBtns{display:flex;flex-wrap:wrap;gap:6px}
#dash70 #extraMenuBtns .btn,#dash70 #visualMenuBtns .btn{flex:1 1 30%;min-height:36px!important;padding:6px 8px!important}
body.dash70 .menu-zone{display:none!important}
</style>`);
function dash(){const v=V();if(!v||window.innerWidth<960)return;const top=v.querySelector("#todayTop");if(!top||v.querySelector("#dash70"))return;
  const $i=id=>document.getElementById(id);const life=$i("lifeBtn")&&$i("lifeBtn").parentElement;
  const L=[$i("ta53"),$i("hoyBox"),$i("extraMenuBtns"),$i("visualMenuBtns")].filter(Boolean);
  const R=[$i("prog47"),$i("tzMenuBtn"),$i("rutaBtn"),life,$i("hist59"),$i("sprintBtn"),$i("more48")].filter(Boolean);
  if(!L.length||!R.length)return;
  const g=document.createElement("div");g.id="dash70";const a=document.createElement("div");a.className="col";const b=document.createElement("div");b.className="col";
  L.forEach(e=>a.appendChild(e));R.forEach(e=>b.appendChild(e));g.appendChild(a);g.appendChild(b);top.insertBefore(g,top.firstChild);
  document.body.classList.add("dash70");window.scrollTo(0,0)}
if(typeof renderMenu==="function"){const prev=renderMenu;renderMenu=function(){const r=prev.apply(this,arguments);try{dash();pass71()}catch(e){console.warn("dash70",e)}return r}}
addEventListener("resize",()=>{try{if(typeof screen!=="undefined"&&screen===renderMenu&&mode==="screen"&&!V().querySelector("#dash70")&&innerWidth>=960)renderMenu()}catch(e){}});

/* ---------- 71. one visual system ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="ui71">
:root{--bg:#070B14;--panel:#111827;--panel2:#162036;--ink:#F8FAFC;--muted:#94A3B8;--gold:#F59E0B;--good:#10B981;--bad:#F43F5E;--line71:rgba(148,163,184,.16);--focus:#F59E0B}
html body{background:radial-gradient(ellipse at 50% -10%,#14203d 0%,#070B14 60%) fixed!important;color:var(--ink)}
html body #view{font-family:"Chakra Petch",system-ui,-apple-system,"Segoe UI",sans-serif}
html body #view h1,html body #view h1.pix,html body #view .pix:not(canvas){font-family:"Chakra Petch",system-ui,sans-serif!important;font-weight:700!important;font-size:21px!important;letter-spacing:.005em!important;text-transform:none!important;line-height:1.25!important}
html body #view .win:not([style*="border-color"]):not(.tz-card){background:var(--panel)!important;border:1px solid var(--line71)!important;box-shadow:0 6px 18px rgba(0,0,0,.32)!important}
html body #view .btn{font-family:"Chakra Petch",system-ui,sans-serif!important;text-transform:none!important;letter-spacing:.01em!important;font-weight:600!important}
html body #view .btn:not(.gold):not(.opt){background:var(--panel2)!important;border:1px solid var(--line71)!important;box-shadow:none!important}
html body #view .btn.gold:not(.q71){background:var(--gold)!important;color:#1a1200!important;border:1px solid #d48806!important;box-shadow:0 6px 18px rgba(245,158,11,.25)!important}
html body #view .btn.gold.q71{background:var(--panel2)!important;color:var(--ink)!important;border:1px solid rgba(245,158,11,.45)!important;box-shadow:none!important}
html body #view .btn .en71{display:block;font-size:12px;font-weight:500;opacity:.72;margin-top:2px;letter-spacing:0}
html body #view .btn.gold:not(.q71) .en71{opacity:.8}
html body :is(button,a,[tabindex],.btn,.opt,summary):focus-visible,html body[data-input="pad"] :focus-visible{outline:3px solid #F59E0B!important;outline-offset:3px!important;box-shadow:none}
html body #view .lbl{letter-spacing:.06em}
</style>`);
const EMO=/^[\s‍️]*(?:[←-⯿☀-➿⌀-⏿⬀-⯿]|\ud83c[\udc00-\udfff]|\ud83d[\udc00-\udfff]|\ud83e[\udc00-\udfff])[️‍]*(?:\ud83c[\udffb-\udfff])?\s*/;
function cleanBtn(b){if(b.dataset.c71||b.closest(".opt,#tz-root .opt,[data-k],.cardx,.dm-tile,#hzOSK,#rcf"))return;b.dataset.c71=1;
  const kids=[...b.childNodes];const t=kids.find(n=>n.nodeType===3&&n.nodeValue.trim());if(!t)return;
  let s=t.nodeValue;if(b.childNodes.length===1||kids.filter(n=>n.nodeType===3&&n.nodeValue.trim()).length===1){const s2=s.replace(EMO,"");if(s2.trim().length>=2)s=s2}
  const m=s.match(/^\s*(.+?)\s+·\s+(.+?)\s*$/);
  if(m&&!b.querySelector(".hz-gl,.en71")&&/[a-z]/i.test(m[2])&&!/[áéíóúñ¿¡]/i.test(m[2])){t.nodeValue=m[1];const e=document.createElement("span");e.className="en71 hz-gl";e.textContent=m[2];b.insertBefore(e,t.nextSibling)}else t.nodeValue=s}
function onePrimary(){const v=V();if(!v)return;const golds=[...v.querySelectorAll(".btn.gold")].filter(b=>b.offsetParent!==null&&!b.closest(".opt"));if(golds.length<2){golds.forEach(b=>b.classList.remove("q71"));return}
  const main=golds.find(b=>/^(cont72|nwGo|tGo|hudNext|tzGo|tzOn|tzNext|v66go|ptGo)$/.test(b.id))||golds.find(b=>b.classList.contains("wide"))||golds[0];
  golds.forEach(b=>b.classList.toggle("q71",b!==main))}
function pass71(){const v=V();if(!v)return;v.querySelectorAll("button.btn").forEach(cleanBtn);onePrimary()}
let t71=0;new MutationObserver(()=>{clearTimeout(t71);t71=setTimeout(()=>{try{foldWords();pass71()}catch(e){}},30)}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
window.HZ69ok=true;
})();
