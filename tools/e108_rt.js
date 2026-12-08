/* ===== e108: action encounters (kiosco, casa, bendición). Choices are actions or Spanish lines; a fumble gets a spoken recast and the same outcome.
   Narration is woven by comprehension per word (no slider): new = English (español), learning = español (gloss), familiar = español you can tap, known = plain. ===== */
const D108=__E108__;
let R108=null;
function S108(){if(!st.e108)st.e108={};const e=st.e108;e.done=e.done||{};e.bag=e.bag||[];e.w=e.w||{};e.used=e.used||{};return e}
function WO108(k){const e=S108();return e.w[k]||(e.w[k]={u:0,h:3,g:0,l:0})}
function P108(k){const pr=(D108.words[k]||["",.3])[1],o=WO108(k);let sp=0;
  try{const ws=words52(k);if(ws.length){const g=ws.map(w=>CZ.w[w]?stage52(CZ.w[w]):-1);const m=Math.min(...g);if(m>=0)sp=[.3,.5,.72,.9][m]}}catch(_){}
  let p=Math.min(.98,Math.max(pr,sp)+.12*o.u);
  if(o.l){const days=(Date.now()-o.l)/864e5;p*=.5+.5*Math.pow(2,-days/Math.max(.25,o.h))}
  return p}
function F108(k,bud){const p=P108(k),o=WO108(k),en=(D108.words[k]||[k])[0];let f=p<.25?0:p<.55?1:p<.8?2:3;
  if(o.g<3&&f>1)f=1;
  if(f===0){if(bud.n>=1)return esc(en);bud.n++}
  o.g++;o.l=Date.now();
  if(f===0)return `${esc(en)} <span class="w108n" lang="es">(${esc(k)})</span>`;
  if(f===1)return `<span class="w108l" lang="es">${esc(k)}</span> <span class="w108g">(${esc(en)})</span>`;
  if(f===2)return `<button class="w108t" data-w108="${esc(k)}" lang="es">${esc(k)}</button>`;
  return `<span lang="es">${esc(k)}</span>`}
function W108(text){const bud={n:0};return esc(text||"").replace(/\{([^}]+)\}/g,(m,k)=>F108(k,bud)).replace(/(^|[.!?]\s+)((?:<[^>]+>)*)([a-zà-öø-ÿ])/g,(m,p,t,c)=>p+t+c.toUpperCase())}
function sig108(ws,kind){ws.forEach(k=>{const o=WO108(k);if(kind==="good"){o.u++;o.h=Math.min(60,o.h*2)}else if(kind==="fumble")o.h=Math.max(.25,o.h*.5);else o.h=Math.max(.25,o.h*.8)})}
function open108(key){const E=D108.enc[key];if(!E)return false;S108();
  R108={key,E,i:0,phase:"q",t0:Date.now(),nh:null,pick:null};openScreen(render108);return true}
function say108(lines){try{(window.HZplaySeq||(()=>false))(lines.filter(Boolean))}catch(_){}}
function next108(){const r=R108;r.i++;r.phase="q";r.pick=null;r.nh=null;r.rh=null;r.t0=Date.now();if(r.i>=r.E.beats.length)finish108();render108()}
function finish108(){const r=R108,E=r.E,e=S108();r.phase="end";const first=!e.done[r.key];r.first=first;e.done[r.key]=today();
  const x0=st.xp,c0=st.cash;
  gainXP(E.xp||20);if(E.cash)gainCash(E.cash);if(first&&E.trust)gainTrust(E.trust);
  if(E.bag&&!e.bag.includes(E.bag))e.bag.push(E.bag);
  if(E.use){const i=e.bag.indexOf(E.use);if(i>=0)e.bag.splice(i,1)}
  r.got=[st.xp>x0?"+"+(st.xp-x0)+" XP":"",st.cash>c0?"+$"+(st.cash-c0):""].filter(Boolean).join(" · ");
  r.eh=W108(E.end);save()}
function choice108(c){return c.say?`<span class="i108">🗣️</span><span lang="es">«${esc(c.say)}»</span>`:`<span class="i108">${c.ic||"👉"}</span><span lang="es" title="${esc(c.en||"")}">${esc(c.act)}</span>`}
function render108(){const r=R108;if(!r)return toWorld();const E=r.E;
  if(r.phase==="end"){const nx=E.next&&D108.enc[E.next];
    view.innerHTML=`<div class="stack e108"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(E.title)}</h1></div>
    <div class="win stack" style="text-align:center"><p class="nar108 hz-nogl">${r.eh}</p>${r.got?`<div class="lbl">${esc(r.got)}</div>`:""}${E.bag?`<div class="small">🎒 ${esc(E.bag)}</div>`:""}
    ${E.trust&&r.first?`<div class="small">❤️ Confianza +${E.trust}</div>`:""}
    ${nx?`<button class="btn gold wide" id="nx108">${esc(nx.title)} ▶</button>`:""}<button class="btn wide" id="lb108">📓 Libreta</button><button class="btn wide" data-back>Volver al barrio</button></div></div>`;
    wireBack();const g=document.getElementById("nx108");if(g)g.onclick=()=>open108(E.next);document.getElementById("lb108").onclick=()=>lib108();
    setTimeout(()=>{try{(g||view.querySelector("[data-back]")).focus()}catch(_){}},80);return}
  const b=E.beats[r.i];if(r.phase==="q"&&r.pl!==r.i){r.pl=r.i;if(b.say)setTimeout(()=>say108([b.say]),250)}if(r.nh==null)r.nh=W108(b.nar);
  const c=r.pick!=null?b.ch[r.pick]:null,re=c&&(c.re||(c.ok&&b.after?b.after:null));
  if(r.phase!=="q"&&r.rh==null)r.rh=W108([re&&re.nar,c&&c.out].filter(Boolean).join(" "));
  view.innerHTML=`<div class="stack e108"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(E.title)}</h1>${backBtn("Salir")}</div>
   <div class="small muted">🎯 <span lang="es">${esc(E.goal[0])}</span> · ${esc(E.goal[1])} · ${r.i+1}/${E.beats.length}</div>
   <div class="win stack"><p class="nar108 hz-nogl">${r.nh}</p>
   ${b.say?`<div class="lbl">${esc(b.who)}</div><div class="q108" lang="es">«${esc(b.say)}» <button class="btn sm" id="rp108" aria-label="Replay">🔊</button></div>`:""}
   ${r.phase==="q"?`<div class="opts">${b.ch.map((x,k)=>`<button class="opt" data-myv="1" data-c108="${k}"><span class="k">${"ABCD"[k]}</span>${choice108(x)}</button>`).join("")}</div>`
   :`<div class="you108 small hz-nogl">${choice108(c)}</div>
     ${re?`<div class="lbl">${esc(re.who)}</div><div class="q108" lang="es">«${esc(re.say)}» <button class="btn sm" id="rr108" aria-label="Replay">🔊</button></div>`:""}
     ${r.rh?`<p class="nar108 hz-nogl">${r.rh}</p>`:""}<button class="btn gold wide" id="go108">Seguir ▶</button>`}
   </div></div>`;
  wireBack();
  const rp=document.getElementById("rp108");if(rp)rp.onclick=()=>say108([b.say]);
  const rr=document.getElementById("rr108");if(rr)rr.onclick=()=>say108([re.say]);
  view.querySelectorAll("[data-w108]").forEach(x=>x.onclick=()=>{const k=x.dataset.w108;try{tap48(k)}catch(_){}sig108([k],"tap");x.outerHTML=`<span class="w108l" lang="es">${esc(k)}</span> <span class="w108g">(${esc((D108.words[k]||[k])[0])})</span>`});
  view.querySelectorAll("[data-c108]").forEach(x=>x.onclick=()=>pick108(+x.dataset.c108));
  const go=document.getElementById("go108");if(go)go.onclick=next108;
  setTimeout(()=>{try{const f=go||view.querySelector("[data-c108]");if(f&&!view.contains(document.activeElement))f.focus()}catch(_){}},80)}
function pick108(k){const r=R108,b=r.E.beats[r.i],c=b.ch[k];if(r.phase!=="q")return;r.pick=k;
  const dt=Date.now()-r.t0,ok=!!c.ok,ws=b.w||[];
  sig108(ws,ok?"good":"fumble");if(dt>15000)sig108(ws,"slow");
  if(ok){try{catch52(words52(ws.join(" ")),"e108")}catch(_){}}
  const e=S108();ws.forEach(w=>{e.used[w]=(e.used[w]||0)+1});
  try{window.HZbr90&&HZbr90.ans("e108:"+r.key+":"+r.i,1,ok,"context",b.ch.length)}catch(_){}
  try{meet52([b.say,c.say,c.re&&c.re.say].filter(Boolean).join(" "),r.E.title)}catch(_){}
  try{ok?sfx.ok(1):sfx.tap&&sfx.tap()}catch(_){}
  const re=c.re||(ok&&b.after?b.after:null);
  if(!re&&!c.out){const nb=r.E.beats[r.i+1];say108([c.say,nb&&nb.say]);r.pl=r.i+1;save();return next108()}
  say108([c.say,re&&re.say]);
  r.phase="a";save();render108()}
function lib108(){const e=S108(),ks=Object.keys(D108.words).filter(k=>e.used[k]||e.w[k]&&e.w[k].g);
  const row=k=>{const p=P108(k),f=p<.25?0:p<.55?1:p<.8?2:3,en=D108.words[k][0];return `<div class="row" style="justify-content:space-between"><span><b lang="es">${esc(k)}</b> <span class="muted">${esc(en)}</span></span><span class="small">${["🌱","🔎","✋","⭐"][f]}${e.used[k]?" ×"+e.used[k]:""}</span></div>`};
  view.innerHTML=`<div class="stack e108"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📓 Libreta</h1>${backBtn("Volver")}</div>
   <div class="win stack hz-nogl"><div class="lbl">Palabras que usaste · Words you used</div>${ks.length?ks.map(row).join(""):`<p class="small muted">Nothing yet. Visit the beach kiosco.</p>`}
   <div class="small muted">🌱 new · 🔎 learning · ✋ familiar · ⭐ known. They grow as you use them.</div></div>
   <div class="win stack"><div class="lbl">🎒 Bolsa · Bag</div>${e.bag.length?e.bag.map(x=>`<div>${esc(x)}</div>`).join(""):`<p class="small muted">Empty.</p>`}</div>
   ${R108&&R108.phase==="end"?`<button class="btn wide" id="bk108">◀ ${esc(R108.E.title)}</button>`:""}</div>`;
  wireBack();const bk=document.getElementById("bk108");if(bk)bk.onclick=()=>openScreen(render108)}
window.HZenc108=open108;window.HZlibreta=()=>openScreen(lib108);window.HZw108=k=>({p:P108(k),o:WO108(k)});
const SC108={};Object.keys(D108.enc).forEach(k=>{if(D108.enc[k].scene)SC108[D108.enc[k].scene]=k});
{const prev108=startScene;startScene=function(key){if(SC108[key]&&!window.HZold108)return open108(SC108[key]);return prev108.apply(this,arguments)};
 if(window.startScene!==startScene){const pw108=window.startScene;window.startScene=function(key){if(SC108[key]&&!window.HZold108)return open108(SC108[key]);return pw108.apply(this,arguments)}}}
document.head.insertAdjacentHTML("beforeend",`<style id="e108css">.e108 .nar108{margin:0;line-height:1.55}.e108 .w108n{color:var(--gold);font-weight:700}.e108 .w108l{font-weight:700}.e108 .w108g{opacity:.75;font-size:.9em}.e108 .w108t{font:inherit;font-weight:700;background:none;border:0;border-bottom:2px dotted currentColor;color:inherit;padding:0;cursor:pointer}.e108 .q108{font-size:1.15em;font-weight:700}.e108 .i108{margin-right:.5em}.e108 .you108{opacity:.8}</style>`);
