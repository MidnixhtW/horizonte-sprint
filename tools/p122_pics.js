/* s123 Método Parche: 🖼 Álbum de fotos (id "pics", prefix "pc:")
   AI-made pixel pictures for 48 words and 12 everyday sentences (data in tools/pics123_data.js -> window.HZpics123).
   Browse: tap a card to flip it (Spanish, 🔊 if a recorded line has it, small English line).
   Play «¿Qué ves?»: a picture, three Spanish options (a/b/c), rounds of 8, words first met on an earlier day come first ("cold").
   A miss shows the right answer with the picture and keeps the same progress. No typing, no timers.
   Also: window.HZpicFor(text) -> data URL, small pictures beside Spanish answer options and Libreta rows, vizFind58 wrap. */
(function(){
"use strict";
/* s130 Deck pad layer: the same block sits in every Método Parche module and the first one loaded installs it.
   With a controller (body[data-input=pad]) glyph chips (.p130g) and pad hints (.p130pd) show, keyboard letters (.k) and
   keyboard hints (.p130kb) hide, and X / Y / LB / RB press the visible [data-padx] / [data-pady] / [data-padlb] / [data-padrb]
   control of the open module screen (via the shared pad router hook HZsc77). A and B stay the router's: press / back.
   A visible [data-nopadx] leaves X to the router (La Campaña: X = «🧭 Vamos (X)» through HZx). */
(function(){try{if(window.HZp130pad)return;window.HZp130pad=1;
 const R="#bc-root,#cpRoot,#sr122,#dt-root,#dj122,#gn123,#hk-root,.su123,#pcRoot";
 try{const s=document.createElement("style");s.id="p130css";
  s.textContent=`.p130g,.p130pd{display:none}body[data-input=pad] .p130g{display:inline-flex;margin-left:.4em}body[data-input=pad] .p130pd{display:inline}body[data-input=pad] .p130kb{display:none}
body[data-input=pad] :is(${R}) .k:not(.p130keep){display:none}
body[data-input=pad] :is(${R}) .btn.sm{min-width:44px;min-height:44px}`;document.head.appendChild(s)}catch(_){}
 const prev=window.HZsc77,MAP=[[2,"padx"],[3,"pady"],[4,"padlb"],[5,"padrb"]];
 window.HZsc77=function(down,fe,setFocus){if(prev&&prev.apply(this,arguments))return true;
  try{const v=document.getElementById("view");if(!v||v.hidden||!v.querySelector(R))return false;
   const sh=e=>e&&!e.disabled&&e.getClientRects().length;
   for(const [i,k] of MAP){if(!down(i))continue;if(k==="padx"&&sh(v.querySelector("[data-nopadx]")))continue;const b=[...v.querySelectorAll("[data-"+k+"]")].find(sh);if(b){b.click();return true}}}catch(_){}
  return false}}catch(_){}})();
const NORM=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[¿?¡!.,;:«»"()]/g," ").replace(/\s+/g," ").trim();
const TD=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const E=t=>{try{return esc(t)}catch(_){return String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}};
const PICS=()=>window.HZpics123||{};
const EN=()=>window.HZpics123en||{};
const VM=()=>(typeof VMAP!=="undefined"&&VMAP)||window.HZvm88||{};
const SENT=k=>/^[¿¡A-ZÁÉÍÓÚÑ]/.test(k);   /* sentences start with a capital or ¿ ¡; words are lowercase */
const isSent=k=>SENT(k);
const keys=()=>Object.keys(PICS());
const wordKeys=()=>keys().filter(k=>!isSent(k));
const sentKeys=()=>keys().filter(k=>isSent(k));
const S=()=>{st.p122=st.p122||{};const p=st.p122.pics=st.p122.pics||{};p.seen=p.seen||{};p.ok=p.ok||{};p.n=p.n||0;return p};

/* ---------- global picture hook ---------- */
let IDX=null;
function idx(){const ks=keys();if(IDX&&IDX.n===ks.length)return IDX;
  IDX={n:ks.length,list:ks.map(k=>[k,NORM(k)]).sort((a,b)=>b[1].length-a[1].length),cache:new Map()};return IDX}
/* s126: idioms never get the literal picture (no picture beats a wrong one): «mi llave» = buddy, not a door key;
   «mamar gallo» = to tease, not a rooster. The «¡Eche, mi llave!» sentence picture still matches (longer keys win first). */
const IDIOM={llave:/ mi llave /,gallo:/ mam[a-z]* (de )?gallo /};
function keyFor(text){const I=idx(),n=" "+NORM(text)+" ";if(n.trim()==="")return null;
  if(I.cache.has(n))return I.cache.get(n);let hit=null;
  for(const [k,nk] of I.list){if(IDIOM[nk]&&IDIOM[nk].test(n))continue;if(n.indexOf(" "+nk+" ")>=0){hit=k;break}}
  if(I.cache.size>800)I.cache.clear();I.cache.set(n,hit);return hit}
window.HZpicFor=function(text){const k=keyFor(text);return k?PICS()[k]:null};
window.HZpicKey123=keyFor;

/* ---------- vizFind58 wrap: prefer the new picture ---------- */
try{if(typeof vizFind58==="function"&&!vizFind58.__p123){const _v=vizFind58;
  const w=function(text){let o=null;try{o=_v.apply(this,arguments)}catch(_){}
    const k=keyFor(text);if(!k)return o;const pic=PICS()[k];
    return o?Object.assign({},o,{pic}):{w:k,i:"🖼",en:EN()[k]||"",es:k,pic}};
  w.__p123=1;vizFind58=w}}catch(_){}

/* ---------- decorate Spanish answer options and Libreta rows ---------- */
const IMG=(u,s)=>`<img class="pic123" alt="" src="${u}" width="${s}" height="${s}" style="width:${s}px;height:${s}px;image-rendering:pixelated;vertical-align:middle;margin-right:6px;border-radius:4px;flex:none">`;
function decorate(root){root=root||document.getElementById("view")||(typeof view!=="undefined"?view:null);if(!root||!root.querySelectorAll)return;
  try{if(!Object.keys(PICS()).length)return;
    root.querySelectorAll(".opt .c108:not([data-pic])").forEach(el=>{el.setAttribute("data-pic","1");
      const u=window.HZpicFor(el.textContent);if(u)el.insertAdjacentHTML("afterbegin",IMG(u,40))});
    root.querySelectorAll(".e108 .row b[lang=\"es\"]:not([data-pic])").forEach(el=>{el.setAttribute("data-pic","1");
      const u=window.HZpicFor(el.textContent);if(u)el.insertAdjacentHTML("beforebegin",IMG(u,32))})}catch(_){}}
try{if(typeof MutationObserver!=="undefined"&&typeof document!=="undefined"){
  const v=document.getElementById("view");let t=0;
  if(v)new MutationObserver(()=>{if(t)return;t=setTimeout(()=>{t=0;decorate(v)},30)}).observe(v,{childList:true,subtree:true})}}catch(_){}

/* ---------- recorded line lookup ---------- */
const lineCache={};
function lineFor(k){if(k in lineCache)return lineCache[k];const vm=VM(),nk=NORM(k);let best=null;
  if(vm[k])best=k;else for(const t of Object.keys(vm)){if((" "+NORM(t)+" ").indexOf(" "+nk+" ")>=0&&t.length<110&&(!best||t.length<best.length))best=t}
  return lineCache[k]=best}

/* ---------- state ---------- */
const PM={ph:"browse",flip:null,q:[],i:0,opts:null,got:null,res:[],t0:0};
function seen(k){const p=S();if(!p.seen[k]){p.seen[k]=TD();save()}}
function badge(){const p=S(),W=wordKeys();return Object.keys(p.seen).filter(k=>W.includes(k)).length+"/"+(W.length||48)}

function build(){const p=S(),t=TD();const all=keys();
  const cold=all.filter(k=>p.seen[k]&&p.seen[k]<t),rest=all.filter(k=>!cold.includes(k));
  const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const out=[...sh(cold),...sh(rest)].slice(0,8);return sh(out)}
function optsFor(k){const pool=(isSent(k)?sentKeys():wordKeys()).filter(x=>x!==k);
  /* s143 (fx156b audit): same word count first, so «tinto» never sits next to «mote de queso» and length never gives it away */
  const nw=x=>String(x).trim().split(/\s+/).length,kw=nw(k);
  const d=pool.map(x=>[(nw(x)===kw?0:1)+Math.random(),x]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>x[1]);
  const o=[k,...d].map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return {o,ans:o.indexOf(k)}}

/* ---------- rendering ---------- */
const back=()=>`<button class="btn sm" id="pcBack" data-back aria-label="Volver · Back">◀ Volver</button>`;
function head(t){return `<div class="stack e108" id="pcRoot"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${t}</h1>${back()}</div>`}
function card(k,big){const u=PICS()[k],s=isSent(k);
  return `<img alt="" src="${u}" style="width:${big?(s?192:120):(s?128:72)}px;height:${big?(s?144:120):(s?96:72)}px;image-rendering:pixelated;border-radius:6px">`}
function renderBrowse(){const p=S(),f=PM.flip,ks=keys();
  let h=head("🖼 Álbum de fotos")+`<div class="win stack hz-nogl"><div class="small"><span class="p130kb">Toca una foto para ver la palabra. <span class="muted">Tap a picture to see the word.</span></span><span class="p130pd">Mueve el aro a una foto y presiona A para ver la palabra. <span class="muted">Ring a picture and press A to see the word.</span></span></div>
  <div class="row" style="flex-wrap:wrap;gap:8px">${ks.map(k=>`<button class="btn sm pcCard" data-k="${E(k)}" style="padding:4px;${f===k?"outline:2px solid gold":""}">${card(k,false)}<div class="small" style="max-width:${isSent(k)?128:72}px">${p.seen[k]||f===k?E(k):"?"}</div>${f===k&&EN()[k]?`<div class="small muted" style="max-width:${isSent(k)?128:72}px">${E(EN()[k])}</div>`:""}</button>`).join("")}</div></div>`;
  if(f){const l=lineFor(f);h+=`<div class="win stack hz-nogl" style="text-align:center">${card(f,true)}<div class="pix" style="font-size:16px" lang="es">${E(f)}</div>${l?`<button class="btn sm" id="pcSay" data-padx="1">🔊 Escuchar<span class="p130g hz-b x" aria-hidden="true">X</span></button>`:""}<div class="small muted">${E(EN()[f]||"")}</div></div>`}
  h+=`<button class="btn gold wide" id="pcPlay">¿Qué ves? <span class="small">· play</span></button></div>`;
  view.innerHTML=h;wire()}
function renderPlay(){const k=PM.q[PM.i];if(k==null)return renderEnd();
  const o=PM.opts,p=S(),first=PM.got==null;
  let h=head(`🖼 ¿Qué ves? <span class="small">${PM.i+1}/${PM.q.length}</span>`)+`<div class="win stack hz-nogl" style="text-align:center">${card(k,true)}`;
  if(first)h+=`<div class="opts">${o.o.map((x,i)=>`<button class="opt pcOpt" data-i="${i}"><span class="k">${"ABC"[i]}</span><span class="c108" lang="es">${E(x)}</span></button>`).join("")}</div>`;
  else{h+=`<div class="pix" style="font-size:15px" lang="es">${PM.got?"✔ ":"👉 "}${E(k)}</div><div class="small muted">${E(EN()[k]||"")}</div>${PM.got?"":`<div class="small">Casi. Esta es la respuesta, y seguimos igual. <span class="muted">Close. This is the answer; same progress.</span></div>`}${lineFor(k)?`<button class="btn sm" id="pcSay" data-padx="1">🔊 Escuchar<span class="p130g hz-b x" aria-hidden="true">X</span></button>`:""}<button class="btn gold wide" id="pcNext">Seguir ▶</button>`}
  h+=`</div></div>`;view.innerHTML=h;wire()}
function renderEnd(){const n=PM.res.filter(Boolean).length;
  view.innerHTML=head("🖼 ¿Qué ves?")+`<div class="win stack hz-nogl"><div class="pix" style="font-size:15px">${n}/${PM.res.length} ✔</div><div class="small muted">Las fotos nuevas ya están en tu álbum. · New pictures are in your album.</div><button class="btn gold wide" id="pcAgain">Otra ronda · Another round</button><button class="btn wide" id="pcAlbum">Ver el álbum · Browse</button></div></div>`;
  wire()}

function say(k){const l=lineFor(k);if(l&&window.HZplaySeq)try{window.HZplaySeq([l])}catch(_){}}
function start(){PM.ph="play";PM.q=build();PM.i=0;PM.res=[];PM.got=null;PM.opts=PM.q.length?optsFor(PM.q[0]):null;PM.t0=Date.now();renderPlay()}
function pick(i){const k=PM.q[PM.i];if(PM.got!=null)return;const p=S(),ok=i===PM.opts.ans;
  const kind=p.seen[k]&&p.seen[k]<TD()?"cold":"recent";const ms=Date.now()-PM.t0;
  if(!p.seen[k])p.seen[k]=TD();if(ok)p.ok[k]=(p.ok[k]||0)+1;p.n++;save();
  try{HZbr90.ans("pc:"+k,1,ok,kind,3)}catch(_){}
  try{HZbus.emit("p122",{mod:"pics",pillar:"reflejo",ok,ms,chunk:k,dialect:null,said:false})}catch(_){}
  PM.res.push(ok);PM.got=ok;try{ok?sfx.ok(1):sfx.tap()}catch(_){}if(ok)try{gainXP(2)}catch(_){}
  renderPlay()}
function next(){PM.i++;PM.got=null;PM.t0=Date.now();if(PM.i<PM.q.length)PM.opts=optsFor(PM.q[PM.i]);renderPlay()}
function leave(){if(PM.ph==="play"&&PM.got===null&&PM.q.length&&PM.i<PM.q.length){PM.ph="browse";return renderBrowse()}toWorld()}

function wire(){
  const $=id=>document.getElementById(id);
  view.querySelectorAll("[data-back]").forEach(b=>b.onclick=()=>{try{sfx.tap()}catch(_){}if(PM.ph==="play"){PM.ph="browse";renderBrowse()}else toWorld()});
  view.querySelectorAll(".pcCard").forEach(b=>b.onclick=()=>{PM.flip=b.dataset.k;seen(PM.flip);try{sfx.tap()}catch(_){}renderBrowse()});
  view.querySelectorAll(".pcOpt").forEach(b=>b.onclick=()=>pick(+b.dataset.i));
  const m=(id,f)=>{const e=$(id);if(e)e.onclick=f};
  m("pcSay",()=>say(PM.ph==="play"?PM.q[PM.i]:PM.flip));m("pcPlay",start);m("pcNext",next);m("pcAgain",start);m("pcAlbum",()=>{PM.ph="browse";renderBrowse()});
  let f=null;if(PM.ph!=="play"&&PM.flip!=null)f=[...view.querySelectorAll(".pcCard")].find(b=>b.dataset.k===PM.flip)||null;
  f=f||view.querySelector("#pcNext,#pcAgain,.pcOpt,#pcPlay");if(f&&f.focus)f.focus()}
document.addEventListener("keydown",e=>{if(typeof mode!=="undefined"&&mode!=="screen")return;if(!view||!view.querySelector||!view.querySelector("#pcBack"))return;
  const k=(e.key||"").toLowerCase();
  if(PM.ph==="play"&&PM.got==null&&"abc".includes(k)&&k.length===1){const i="abc".indexOf(k);if(PM.opts&&i<PM.opts.o.length){e.preventDefault();pick(i)}}
  else if(k==="escape"){e.preventDefault();if(PM.ph==="play"){PM.ph="browse";renderBrowse()}else toWorld()}});

function open(){PM.ph="browse";PM.flip=null;openScreen(renderBrowse)}
window.HZparcheMods=window.HZparcheMods||[];
window.HZparcheMods.push({id:"pics",icon:"🖼",es:"Álbum de fotos",en:"Picture memory",rank:0,available:()=>keys().length>0,badge,open});
window.HZp122_pics_test={PM,keyFor,lineFor,build,optsFor,pick,start,next,decorate,badge,isSent,state:S,wordKeys,sentKeys};
})();
