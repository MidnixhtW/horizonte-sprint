/* fx166a runtime (s166 Dre round, slice a «town and story»): see tools/fx166a.js. One shared scope: every top-level name ends in 166a.
   No chance, no network, no new interval timers. */
(function(){
if(window.HZ166aok)return;
const LOG166a={rc:0,nav:0,dir:0,end:0,mash:0,gift:0};
const vis166a=e=>!!(e&&e.isConnected&&e.getClientRects().length);
function setF166a(el){if(!el)return;try{if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(el)}catch(_){}try{el.focus({preventScroll:true})}catch(_){}}

/* 1  💭 messenger: the Director's recall opens first, whoever wrapped talkTo after fx118 (fx129b barrio people, fx164e2 anchors...).
      The «Llévame al recuerdo» route is cleared once the 💭 opens (it used to stay on screen after the recall). */
function wrapTalk166a(){try{if(typeof talkTo!=="function"||talkTo.__z166a)return;const prev=talkTo;
  const w=function(n){try{if(n&&window.HZopenRecall166a&&HZopenRecall166a(n)){LOG166a.rc++;
      try{if(st.nav&&st.nav.npc===n.id&&typeof clearNav==="function"){clearNav();LOG166a.nav++}}catch(_){}return}}catch(_){}
    return prev.apply(this,arguments)};
  w.__z166a=1;talkTo=w}catch(_){}}
wrapTalk166a();setTimeout(wrapTalk166a,1500);setTimeout(wrapTalk166a,5000);document.addEventListener("DOMContentLoaded",wrapTalk166a);

/* 2  💭 Recuerdo / 🔥 Reto: the first press within 0.6 s of the options appearing does nothing (the A that opened «Ya lo pensé»
      can't land on an option). Same rule as the encounters (fx164b). */
let rcAt166a=0,rcSet166a=null;
function rcSeen166a(v){const os=v?[...v.querySelectorAll("[data-rc118]")]:[];if(!os.length){rcSet166a=null;return}
  const k=os.map(b=>b.dataset.rc118).join(",")+"|"+((v.querySelector(".q108")||{}).textContent||"");if(k!==rcSet166a){rcSet166a=k;rcAt166a=Date.now()}}
document.addEventListener("click",e=>{try{const b=e.target&&e.target.closest&&e.target.closest("[data-rc118]");if(!b)return;
  if(Date.now()-rcAt166a<600){e.preventDefault();e.stopImmediatePropagation();LOG166a.mash++}}catch(_){}},true);

/* 3  El Director's panel at 1280x800 (default text): it grew to ~900 px (vehicles, odds, «Cerebro»). The two explainer panels
      «Cómo decide el Director» and «Cerebro del Director» fold into a ▶ line (A opens them); at Large / Larger text fx157c pages them. */
function foldWin166a(w){if(!w||w.tagName==="DETAILS"||w.dataset.d166a)return false;const l=w.querySelector(":scope>.lbl");if(!l)return false;
  w.dataset.d166a="1";const d=document.createElement("details");d.className=w.className+" d166a";d.dataset.d166a="1";
  const sm=document.createElement("summary");sm.innerHTML=l.innerHTML;l.remove();d.appendChild(sm);while(w.firstChild)d.appendChild(w.firstChild);
  d.addEventListener("toggle",()=>{try{if(window.HZfit165a)HZfit165a()}catch(_){}});w.replaceWith(d);return true}
function dir166a(v){const ai=v&&v.querySelector(".stack.ai118");if(!ai||!ai.querySelector("#dx118"))return;
  /* Spanish name for the one English vehicle label */
  try{const tw=document.createTreeWalker(ai,NodeFilter.SHOW_TEXT);let t;while((t=tw.nextNode()))if(t.nodeValue.indexOf("Electric scooter")>=0)t.nodeValue=t.nodeValue.replace("Electric scooter","Scooter eléctrico")}catch(_){}
  const big=/\bts[12]\b/.test(document.body.className);
  /* s173: at Large / Larger text the full-width gold «💭 Llévame al recuerdo» under the paged panels pushed page 1 to ~808 px
     (the tall «Hoy» list can't be split). It moves up into the title row beside «Volver», Spanish line + English sub-line, same handler. */
  if(big){const g=ai.querySelector(":scope>#dg118"),hd=ai.querySelector(":scope>.row"),bk=hd&&hd.querySelector("#dx118");
    if(g&&bk&&!g.dataset.d173){g.dataset.d173="1";g.classList.remove("wide");g.classList.add("sm");
      g.innerHTML='💭 Llévame al recuerdo<span class="en154">Take me to the memory</span>';
      hd.style.gap="8px";g.style.marginLeft="auto";bk.before(g);try{if(ai.__hz157)ai.__hz157.refresh()}catch(_){}}
    return}
  const de=document.scrollingElement||document.documentElement;if(de.scrollHeight<=innerHeight+1)return;
  const wins=[...ai.querySelectorAll(":scope>.win")];const by=t=>wins.find(w=>{const l=w.querySelector(":scope>.lbl");return l&&l.textContent.indexOf(t)>=0});
  let k=0;for(const t of ["Cómo decide","Cerebro del Director","Vehículos de la familia"]){if(de.scrollHeight<=innerHeight+1)break;if(foldWin166a(by(t))){LOG166a.dir++;k++}}
  if(k)try{window.scrollTo(0,0)}catch(_){}}

/* 4  encounter end cards (debrief / gift / blessing): the pad ring starts on the way forward, not on a tap-to-gloss word.
      A gloss tap counts as «looked it up» in Cazapalabras, so an A press there lowered a word (seen with «familia» on the gift card). */
function end166a(v){const root=v&&v.querySelector(".stack.e108");if(!root||root.id==="cpRoot"||root.dataset.e166a)return;
  if(root.querySelector("[data-c108],#go108,#th108"))return;
  const btns=[...root.querySelectorAll("button")].filter(vis166a);const go=root.querySelector("#nx108")||btns.find(b=>/Volver al barrio/i.test(b.textContent||""));if(!go)return;
  root.dataset.e166a="1";const fix=()=>{const a=document.querySelector(".hz-pf")||document.activeElement;if(!go.isConnected)return;
    if(!a||!root.contains(a)||(a.classList&&a.classList.contains("w108t"))){setF166a(go);LOG166a.end++}};
  setTimeout(fix,0);[150,450,900].forEach(ms=>setTimeout(fix,ms))}

/* 5  the mango gift: señorita Rina answers with her recorded line (she said nothing before). The mochila needs a new clip (report). */
function gift166a(){try{const D=window.HZd108&&HZd108();const R=D&&D.enc&&D.enc.regalo;if(!R||R.__g166a)return;
  const say="¿Quieres un jugo de mango?";if(!(window.HZvoiced&&HZvoiced(say)))return;
  const bt=R.beats.find(b=>b.has==="Mangos ×5");if(!bt)return;R.__g166a=1;
  bt.ch.forEach(c=>{if(!c.re)c.re={who:"Señorita Rina",say,nar:"She's offering you a mango juice."}});/* s167 advisor: plain English sub-line */LOG166a.gift++}catch(_){}}
gift166a();setTimeout(gift166a,1500);setTimeout(gift166a,5000);

let raf166a=0;
function run166a(){raf166a=0;wrapTalk166a();const v=document.getElementById("view");if(!v)return;try{rcSeen166a(v)}catch(_){}try{dir166a(v)}catch(_){}try{end166a(v)}catch(_){}}
function q166a(){if(!raf166a)raf166a=requestAnimationFrame(()=>setTimeout(run166a,0))}
function obs166a(){const v=document.getElementById("view");if(!v)return;new MutationObserver(q166a).observe(v,{childList:true,subtree:true})}
if(document.getElementById("view"))obs166a();else document.addEventListener("DOMContentLoaded",obs166a);
window.HZ166a={log:LOG166a,run:run166a,fold:foldWin166a};
window.HZ166aok=1;
})();
