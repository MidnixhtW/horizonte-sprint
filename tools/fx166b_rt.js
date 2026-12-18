/* fx166b runtime (s166, Dre round 6, agent b: play systems). See tools/fx166b.js for the list. Names end in 166b; no chance here.
   1  Parche hub tiles: fx126 turned the module initials into digits (G->7, H->8, C->3, B->2) and on the pad fx152 drew A/B/X/Y on the
      first four, so the hub showed «7», «8», «3X», «2B» on tiles those buttons never open (B backs out). CSS (fx166b.js) shows the
      initial again; this pass clears the stale data-n126 so the digit keys and the pad glyph rules leave the tiles alone.
   3  Heart meters: fx147 hides emoji used as chrome inside labels; the filled ♥ of «Amistad ♥♡♡♡♡» is data, not chrome (CSS).
   4  Confianza (fx129f): the person page ran to 1110 px; it pages like the other menu screens (fx157 fit). Raw emoji in the family
      tabs (Tari's 🧔🏽 has no picture) are dropped so the tabs read as names.
   5  Fight report, Spanish first: fx164f puts a word joiner after «$» so amounts are not scaled twice; fx126c's patterns then missed
      «N more for the daily mandado “…” (+$6)». The joiner is ignored for matching (and kept in the output). Mandado and bounty
      names inside «» get their Spanish name too.
   7  First wild fights: with fewer than 8 studied items the game filled a wild fight from chapters 0, 9, 1 and 5 (conjugation
      drills, ser/estar, articles) that nobody had shown the player yet. Until 8 items are studied, unstudied items come from
      chapter 0 (Primeros pasos: usted, ¿qué más?, ¿me regala un tinto?, para llevar, hace calor). Only fights started by
      wildEncounter() are touched. */
(function(){
if(window.HZfx166b)return;
const D166b=document;
const V166b=()=>D166b.getElementById("view");
const PIC166b=/\p{Extended_Pictographic}/u;

/* ---------- 1. hub tiles ---------- */
function hub166b(){try{const v=V166b();if(!v)return;v.querySelectorAll(".z159mods button.opt[data-mod]").forEach(b=>{const k=b.querySelector(":scope>.k");
  if(b.dataset.n126)delete b.dataset.n126;if(k&&k.dataset.n126&&k.dataset.l126){const l=k.dataset.l126;delete k.dataset.n126;k.dataset.g166b=l;k.textContent=l+"​"}})}catch(_){}}

/* ---------- 4. Confianza ---------- */
function conf166b(){try{const v=V166b();if(!v)return;v.querySelectorAll("#f129root .f129tab").forEach(t=>{[...t.childNodes].forEach(n=>{if(n.nodeType===3&&PIC166b.test(n.nodeValue)){n.nodeValue=n.nodeValue.replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}‍️]/gu,"").trim()}})})}catch(_){}}
function fitMine166b(){try{const M=window.HZfit157&&window.HZfit157.mine;if(Array.isArray(M)&&!M.__z166b){M.__z166b=1;M.push(v=>!!v.querySelector("#f129root .f129tabs"))}}catch(_){}}

/* ---------- 5. fight report: Spanish first ---------- */
const NAMES166b={"Win 3 battles":"Gana 3 peleas","Answer 50 questions":"Contesta 50 preguntas","Beat any boss with zero misses":"Vence a un jefe sin un solo fallo",
  "Get 15 right in a row":"Acierta 15 seguidas","Clear 5 Sobremesa scenarios":"Completa 5 escenas de Sobremesa","Clear 6 Sobremesa scenarios":"Completa 6 escenas de Sobremesa",
  "Clear 8 echoes at El Café":"Limpia 8 ecos en El Café","Catch 2 gremlins in the potrero":"Atrapa 2 duendes en el monte","Catch 2 gremlins in the tall grass":"Atrapa 2 duendes en el monte",
  "Redeem 5 questions in Bodega 13":"Recupera 5 preguntas en la Bodega 13"};
function name166b(n){if(NAMES166b[n])return NAMES166b[n];const m=/^Get (\d+) right in Ch (\d+) (.+) \(your weakest\)$/.exec(n);return m?"Acierta "+m[1]+" en el cap. "+m[2]+" "+m[3]+" (tu punto débil)":null}
function tt166b(){const T0=window.HZtt126;if(typeof T0!=="function"||T0.__z166b)return false;
  const T=function(s){const s0=String(s==null?"":s);let r;const c=s0.replace(/⁠/g,"");r=T0.call(this,c);
    if(c!==s0){if(/hz-gl/.test(r))r=r.replace(/\+\$(?=\d)/,"+$⁠");else r=T0.call(this,s0)}
    /* «name» inside the Spanish main line only (the English sub-line keeps the English name) */
    const i=r.indexOf('<span class="hz-gl"');const head=i>=0?r.slice(0,i):r,tail=i>=0?r.slice(i):"";
    return head.replace(/«([^«»<]{3,80})»/g,(m,n)=>{const es=name166b(n);return es?"«"+es+"»":m})+tail};
  T.__z166b=1;window.HZtt126=T;return true}

/* ---------- 7. first wild fights draw from chapter 0 ---------- */
let wild166b=0;
function studied166b(){try{return ITEMS.filter(it=>st.seen[it.id]||st.stars[it.lid])}catch(_){return null}}
function ok166b(it){try{return !!it&&(it.ch===0||!!st.seen[it.id]||!!st.stars[it.lid])}catch(_){return true}}
function pool166b(items){const S=studied166b();if(!S||S.length>=8||!Array.isArray(items)||items.every(ok166b))return items;
  const keep=items.filter(ok166b);const n=Math.max(3,items.length);
  /* fill in order of how little the player has seen each chapter-0 item (fewest first), then by id: no chance */
  const ch0=ITEMS.filter(it=>it.ch===0&&!keep.includes(it)).map(it=>[it,((st.seen[it.id]||{}).r||0)+((st.seen[it.id]||{}).w||0),String(it.id)]).sort((a,b)=>a[1]-b[1]||(a[2]<b[2]?-1:a[2]>b[2]?1:0)).map(x=>x[0]);
  /* rotate the start by how many wild fights this save has had, so fights don't always open the same way */
  const r=ch0.length?((st.w166b=(st.w166b|0)+1)%ch0.length):0;const rot=ch0.slice(r).concat(ch0.slice(0,r));
  return keep.concat(rot).slice(0,n)}
function wrapWild166b(){try{if(typeof wildEncounter!=="function"||wildEncounter.__z166b||typeof startBattle!=="function")return false;
  const W0=wildEncounter;const W=function(){wild166b=Date.now();return W0.apply(this,arguments)};W.__z166b=1;wildEncounter=W;window.wildEncounter=W;
  if(!startBattle.__z166b){const S0=startBattle;const SB=function(cfg){try{if(cfg&&cfg.mode==="wild"&&!cfg.queue&&wild166b&&Date.now()-wild166b<3000){wild166b=0;const it=pool166b(cfg.items);if(it!==cfg.items)cfg=Object.assign({},cfg,{items:it})}}catch(_){}
    return S0.apply(this,[cfg].concat([].slice.call(arguments,1)))};SB.__z166b=1;startBattle=SB;window.startBattle=SB}
  return true}catch(_){return false}}

/* ---------- wiring ---------- */
let q166b=0;function run166b(){q166b=0;hub166b();conf166b()}
function obs166b(){const v=V166b();if(!v)return false;new MutationObserver(()=>{if(!q166b)q166b=requestAnimationFrame(run166b)}).observe(v,{childList:true,subtree:true});run166b();return true}
function boot166b(){fitMine166b();tt166b();wrapWild166b();obs166b()}
if(D166b.readyState==="loading")D166b.addEventListener("DOMContentLoaded",boot166b);else boot166b();
/* steps that load after this one may define the hooks late: try again once the page has settled */
setTimeout(()=>{fitMine166b();tt166b();wrapWild166b()},0);addEventListener("load",()=>{fitMine166b();tt166b();wrapWild166b()});
window.HZfx166b={hub:hub166b,conf:conf166b,tt:()=>window.HZtt126,pool:pool166b,name:name166b};
window.HZ166bok=1;
})();
