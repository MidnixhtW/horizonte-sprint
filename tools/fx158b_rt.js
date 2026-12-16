/* fx158b runtime (s144 Dre agent B: battles, Sin red, El Parche hub). One IIFE, names end in 158b, no chance, no timers for the player.
   1. Battle end screen fits 1280x800: when the result screen (Informe, totals, capture choice) runs past the screen bottom it steps
      to tighter spacing (z158e1), then two columns (z158e2), then a shorter «Ecos nuevos» list (z158e3). Re-checks on text-size changes.
   2. A picture on only some answer options gives the answer away (Sin red: only «¿Me regala un tinto?» had a picture in the
      «El tinto del aeropuerto» fight). In a quiz option group, pictures show on all options or on none.
   3. El Parche hub: LB / RB turn the module list (the «Después de tu día» pager) when the ring is in neither pager.
      Before, they turned the five-pillars pager, so Dre could not reach Boceto, La Pandilla, Confianza... with the shoulders.
   4. Doblaje locked: the hub row said nothing (empty chip); now it says how it opens. */
(function(){"use strict";
if(window.HZ158b)return;window.HZ158b=1;
const V158b=()=>document.getElementById("view");
/* 8 px spare: late fonts and the capture canvas can add a few px after the check */
const tall158b=s=>{const r=s.getBoundingClientRect();return r.bottom>innerHeight-8||document.scrollingElement.scrollHeight>innerHeight};
/* two columns: the Informe and the short notes (.win.small) on the left, totals, misses and the buttons on the right.
   The nodes move (their click handlers and drawn canvases move with them); unwrap puts them back in the same order. */
function unwrap158b(s){const L=s.querySelector(":scope>.z158L"),R=s.querySelector(":scope>.z158R");if(!L&&!R)return;
  const at=L||R;[...(L?L.children:[]),...(R?R.children:[])].forEach(e=>s.insertBefore(e,at));if(L)L.remove();if(R)R.remove()}
function wrap158b(s){const kids=[...s.children],a=kids.findIndex(e=>e.id==="aar47"||(e.classList.contains("win")&&e.classList.contains("small")));if(a<0)return;
  const body=kids.slice(a),left=body.filter(e=>e.id==="aar47"||(e.classList.contains("win")&&e.classList.contains("small"))),right=body.filter(e=>!left.includes(e));if(!right.length)return;
  const L=document.createElement("div"),R=document.createElement("div");L.className="z158L";R.className="z158R";s.insertBefore(L,kids[a]);s.insertBefore(R,kids[a]);
  left.forEach(e=>L.appendChild(e));right.forEach(e=>R.appendChild(e));balance158b(s)}
/* the short notes (.win.small) sit at the seam (end of the left column, top of the right one) and move across while that lowers the taller column */
function balance158b(s){const L=s.querySelector(":scope>.z158L"),R=s.querySelector(":scope>.z158R");if(!L||!R)return;const H=e=>e.getBoundingClientRect().height;const sm=e=>!!e&&e.id!=="aar47"&&e.classList.contains("win")&&e.classList.contains("small");
  for(let i=0;i<8;i++){const lh=H(L),rh=H(R);
    if(lh>rh){const n=L.lastElementChild;if(!sm(n))break;const nh=H(n)+8;if(rh+nh>=lh)break;R.insertBefore(n,R.firstChild)}
    else{const n=R.firstElementChild;if(!sm(n))break;const nh=H(n)+8;if(lh+nh>=rh)break;L.appendChild(n)}}}
function endFit158b(force){const v=V158b();if(!v)return;const s=v.querySelector(":scope>.stack");
  if(!s||!s.querySelector(":scope>#aar47,:scope>.win>table.br,:scope>.z158L"))return;
  if(s.dataset.z158b&&!force)return;s.dataset.z158b="1";
  unwrap158b(s);s.classList.remove("z158e1","z158e2","z158e3");
  for(const c of ["z158e1","z158e2","z158e3"]){if(!tall158b(s))break;s.classList.add(c);if(c==="z158e2")wrap158b(s);else if(c==="z158e3")balance158b(s)}
  if(scrollY)scrollTo(0,0)}
const QSEL158b="[data-sr],[data-sk],[data-co],[data-c48]";
function pics158b(){const v=V158b();if(!v)return;const groups=new Set();
  v.querySelectorAll(QSEL158b).forEach(b=>{if(b.parentElement)groups.add(b.parentElement)});
  if(typeof battle!=="undefined"&&battle&&battle.active)v.querySelectorAll(".opts").forEach(g=>groups.add(g));
  groups.forEach(g=>{const o=[...g.children].filter(e=>e.tagName==="BUTTON");if(o.length<2)return;
    const w=o.filter(b=>b.querySelector("img:not(.z158nopic)"));if(w.length&&w.length<o.length)w.forEach(b=>b.querySelectorAll("img").forEach(i=>i.classList.add("z158nopic")))})}
function dub158b(){const M=window.HZparcheMods;if(!Array.isArray(M))return false;const d=M.find(m=>m&&m.id==="dub");if(!d)return false;if(d.z158b)return true;d.z158b=1;
  const ob=d.badge;d.badge=function(){try{if(typeof d.available==="function"&&!d.available())return "🔒 Termina un lugar · finish a place"}catch(_){}
    return ob?ob.apply(this,arguments):""};return true}
let q158b=0;
/* the Informe and other notes can arrive a moment after the screen: a screen that grew past the bottom is fitted again */
function grew158b(){const v=V158b(),s=v&&v.querySelector(":scope>.stack");if(s&&s.dataset.z158b&&!s.classList.contains("z158e3")&&tall158b(s))endFit158b(true)}
function run158b(){q158b=0;try{endFit158b();grew158b()}catch(_){}try{pics158b()}catch(_){}}
try{new MutationObserver(()=>{if(!q158b)q158b=requestAnimationFrame(run158b)}).observe(document.body,{childList:true,subtree:true})}catch(_){}
/* text size (body ts1 / ts2) changed: fit the end screen again once the new fonts have laid out */
try{let cls158b=document.body.className;new MutationObserver(()=>{if(document.body.className===cls158b)return;cls158b=document.body.className;
  setTimeout(()=>{try{endFit158b(true)}catch(_){}},250);setTimeout(()=>{try{endFit158b(true)}catch(_){}},1200);setTimeout(()=>{try{endFit158b(true)}catch(_){}},2200)}).observe(document.body,{attributes:true,attributeFilter:["class"]})}catch(_){}
let n158b=0;(function tryDub158b(){if(dub158b()||++n158b>40)return;setTimeout(tryDub158b,500)})();
/* 3: hub shoulders. Our wrapper runs before the pager hook (it chains the previous HZsc77) and only acts on the hub with the ring outside both pagers. */
function hubPager158b(){const v=V158b();if(!v)return null;const b=v.querySelector("button[data-mod]:not(#p122camp)");if(!b)return null;
  for(let a=b.parentElement;a&&a!==v;a=a.parentElement)if(a.__hz157&&a.__hz157.pages>1)return a;return null}
function install158b(){const prev=window.HZsc77;if(prev&&prev.__z158b)return;
  const w=function(down,fe,setFocus){try{if(down(4)||down(5)){const c=hubPager158b();if(c){const h=c.__hz157,f=fe||document.activeElement;
        const inAny=!!(f&&f.closest&&f.closest(".hz157bar"))||[...V158b().querySelectorAll("*")].some(e=>e.__hz157&&e.contains(f));
        if(!inAny){const np=h.page+(down(5)?1:-1);if(np>=0&&np<h.pages)h.go(np);return true}}}}catch(_){}
    return prev?prev.apply(this,arguments):false};
  w.__z158b=1;if(prev&&prev.__hz157)w.__hz157=1;window.HZsc77=w}
install158b();setTimeout(install158b,1500);setTimeout(install158b,5000);
window.HZfit158b=endFit158b;
})();
