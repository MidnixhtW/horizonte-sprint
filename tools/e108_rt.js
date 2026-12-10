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
function form108(k){const p=P108(k),o=WO108(k);let f=p<.25?0:p<.55?1:p<.8?2:3;if(o.g<3&&f>1)f=1;return f}
function cog108(k){const en=(D108.words[k]||[k])[0];return en.toLowerCase()===k.toLowerCase()}
function F108(k,bud){const o=WO108(k),en=(D108.words[k]||[k])[0];if(cog108(k)){o.g++;o.l=Date.now();return `<span lang="es">${esc(k)}</span>`}
  if(R108&&R108.cold&&R108.phase==="q"&&old117(k)){o.g++;o.l=Date.now();R108.cw.add(k);return `<button class="w108t" data-w108="${esc(k)}" lang="es">${esc(k)}</button>`}
  const f=form108(k);
  if(f===0){if(bud.n>=1||k!==bud.pick)return esc(en);bud.n++}
  o.g++;o.l=Date.now();
  if((f===0||f===1)&&R108&&R108.gl&&R108.phase==="q")R108.gl.add(k);
  if(f===0)return `${esc(en)} <span class="w108n" lang="es">(${esc(k)})</span>`;
  if(f===1)return `<span class="w108l" lang="es">${esc(k)}</span> <span class="w108g">(${esc(en)})</span>`;
  if(f===2)return `<button class="w108t" data-w108="${esc(k)}" lang="es">${esc(k)}</button>`;
  return `<span lang="es">${esc(k)}</span>`}
function W108(text,pri){const ks=[];String(text||"").replace(/\{([^}]+)\}/g,(m,k)=>{ks.push(k);return m});
  const bud={n:0,pick:(pri||[]).concat(ks).find(k=>ks.includes(k)&&!cog108(k)&&form108(k)===0)};return esc(text||"").replace(/\{([^}]+)\}/g,(m,k)=>F108(k,bud)).replace(/(^|[.!?]\s+)((?:<[^>]+>)*)([a-zà-öø-ÿ])/g,(m,p,t,c)=>p+t+c.toUpperCase())}
function sig108(ws,kind){ws.forEach(k=>{const o=WO108(k);if(kind==="good"){o.u++;o.h=Math.min(60,o.h*2)}else if(kind==="fumble")o.h=Math.max(.25,o.h*.5);else o.h=Math.max(.25,o.h*.8)})}
function beats108(key){const E=D108.enc[key];if(!E)return[];const e=S108();return E.beats.filter(b=>!b.has||e.bag.includes(b.has))}
function avail108(key){return beats108(key).length>0}
function pesos108(n){return "$"+String(Math.max(0,Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g,".")}
function open108(key){const D=D108.enc[key];if(!D)return false;const e=S108();const bs=beats108(key);if(!bs.length)return false;
  if(e.pesos==null)e.pesos=400000;
  const mem=e.done[key]&&MEM112[key]?MEM112[key](e):null;if(mem)try{meet52(mem.say,D.title)}catch(_){}
  /* s117: walking in ends any route to this door; a visit on a later day is a cold visit (no gloss before the choice for words you already used right) */
  try{const bid=(ORD112.find(o=>o[0]===key)||[])[1];if(st.nav&&bid&&st.nav.b===bid)clearNav()}catch(_){}
  const cold=!!(e.done[key]&&e.done[key]!==today());
  R108={key,mem,cold,rep:!!e.done[key],cw:new Set(),gl:new Set(),E:Object.assign({},D,{beats:bs}),i:0,phase:"q",t0:Date.now(),nh:null,pick:null,ack:null,rt:Date.now()};openScreen(render108);return true}
function old117(k){const d=S108().ud&&S108().ud[k];return !!(d&&d.some(x=>x!==today()))}
function has117(txt,w){const L="a-záéíóúñü";const re=new RegExp("(^|[^"+L+"])"+w.toLowerCase().split(/\s+/).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,c=>"\\"+c)+"(?:e?s)?").join("\\s+")+"(?![a-záéíóúñü])","i");return re.test(txt)}
function say108(lines){try{(window.HZplaySeq||(()=>false))(lines.filter(Boolean))}catch(_){}}
function next108(){const r=R108;r.i++;r.phase="q";r.rev=0;r.thought=0;if(r.gl)r.gl=new Set();r.pick=null;r.nh=null;r.rh=null;r.ack=r.ackNext||null;r.ackNext=null;r.t0=Date.now();if(r.i>=r.E.beats.length)finish108();render108()}
function finish108(){const r=R108,E=r.E,e=S108();r.phase="end";const first=!e.done[r.key];r.first=first;e.done[r.key]=today();
  const x0=st.xp,c0=st.cash;
  /* s117: rewards and items only on the first clear; a visit on a later day gives a small +10 XP once per day; no cash farming */
  if(first){gainXP(E.xp||20);if(E.cash)gainCash(E.cash)}else if(r.cold){e.rx117=e.rx117||{};if(e.rx117[r.key]!==today()){e.rx117[r.key]=today();gainXP(10)}}
  if(first&&E.trust)gainTrust(E.trust);
  r.gt=0;e.gift=e.gift||{};E.beats.forEach(b=>{if(b.has&&b.trust&&!e.gift[b.has]){e.gift[b.has]=today();try{gainTrust(b.trust)}catch(_){}r.gt+=b.trust}});
  if(first&&E.bag&&!e.bag.includes(E.bag))e.bag.push(E.bag);
  const rm=x=>{const i=e.bag.indexOf(x);if(i>=0)e.bag.splice(i,1)};if(E.use)rm(E.use);E.beats.forEach(b=>{if(b.has)rm(b.has)});
  r.paid="";if(first&&E.cost){if(e.pesos>=E.cost){e.pesos-=E.cost;r.paid="👛 −"+pesos108(E.cost)+" · quedan "+pesos108(e.pesos)}else r.paid="👛 Emily paga esta vez · Emily pays this one"}
  r.got=[st.xp>x0?"+"+(st.xp-x0)+" XP":"",st.cash>c0?"+🪙"+(st.cash-c0):""].filter(Boolean).join(" · ");
  r.eh=W108(E.beats.map(b=>b.end).concat(E.end).filter(Boolean).join(" "),E.endw);save();
  try{window.HZaiFin118&&HZaiFin118(r.key,first,!!r.cold)}catch(_){}}
function choice108(c){return c.say?`<span class="i108">🗣️</span><span lang="es">«${esc(c.say)}»</span>`:`<span class="i108">${c.ic||"👉"}</span><span lang="es" title="${esc(c.en||"")}">${esc(c.act)}</span>`}
function wireW108(){view.querySelectorAll("[data-w108]").forEach(x=>x.onclick=()=>{const k=x.dataset.w108;try{tap48(k)}catch(_){}sig108([k],"tap");if(R108&&R108.cw)R108.cw.delete(k);if(R108&&R108.gl)R108.gl.add(k);x.outerHTML=`<span class="w108l" lang="es">${esc(k)}</span> <span class="w108g">(${esc((D108.words[k]||[k])[0])})</span>`})}
function ready108(){return R108&&Date.now()-(R108.rt||0)>=450}
function render108(){const r=R108;if(!r)return toWorld();const E=r.E;r.rt=Date.now();
  if(r.phase==="end"){const nx=E.next&&D108.enc[E.next]&&avail108(E.next)?D108.enc[E.next]:null;
    view.innerHTML=`<div class="stack e108"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(E.title)}</h1></div>
    ${(()=>{/* s121 Informe (after-action review): what you got, what to hear again, what comes next */const L=r.log||[];if(!L.length)return "";const okN=L.filter(x=>x.ok).length,miss=L.filter(x=>!x.ok);
      const rows=miss.map(x=>{const bb=E.beats[x.i],right=bb.ch.find(y=>y.ok&&y.say)||bb.ch.find(y=>y.ok);return `<div class="small" style="margin-top:4px">${bb.say?`<span lang="es">«${esc(bb.say)}»</span><br>`:""}Tú: ${choice108(bb.ch[x.k])}<br>Mejor: ${choice108(right)} ${right&&right.say?`<button class="btn sm" data-inf="${esc(right.say)}" aria-label="Oír">🔊</button>`:""}</div>`}).join("");
      return `<div class="win stack hz-nogl" style="text-align:left"><div class="lbl">📋 Informe · debrief</div><div class="small">✅ ${okN} de ${L.length}${r.cold?" · sin traducción, de memoria":" · con ayuda en pantalla"}</div>${rows}
        <div class="small muted">${r.cold?"Lo que fallaste vuelve con la gente del barrio (💭). · Misses come back through the 💭 neighbours.":"Vuelve otro día: te lo pregunto sin traducción. · Come back another day: I'll ask without the translation."}</div></div>`})()}
    <div class="win stack" style="text-align:center"><p class="nar108 hz-nogl">${r.eh}</p>${r.mem&&r.mem.at==="end"?`<div class="mem112" style="text-align:left"><div class="lbl">${esc(r.mem.who)} 💬</div><div class="q108" lang="es">«${esc(r.mem.say)}»</div><div class="small muted hz-nogl">${esc(r.mem.en)}</div></div>`:""}${r.got?`<div class="lbl">${esc(r.got)}</div>`:""}${r.paid?`<div class="small">${esc(r.paid)}</div>`:""}${E.bag&&r.first?`<div class="small">🎒 ${esc(E.bag)}</div>`:""}
    ${(E.trust&&r.first?E.trust:0)+(r.gt||0)?`<div class="small">❤️ Confianza +${(E.trust&&r.first?E.trust:0)+(r.gt||0)}</div>`:""}
    ${nx?`<button class="btn gold wide" id="nx108">${esc(nx.title)} ▶</button>`:""}${r.cold&&dlq117(E).length?`<button class="btn wide" id="dl117">🎙 Dilo de memoria · Say it from memory (${dlq117(E).length})</button>`:""}<button class="btn wide" id="lb108">📓 Libreta</button><button class="btn wide" data-back>Volver al barrio</button></div></div>`;
    if(r.mem&&r.mem.at==="end"&&!r.memEnd){r.memEnd=1;setTimeout(()=>say108([r.mem.say]),400)}
    view.querySelectorAll("[data-inf]").forEach(x=>x.onclick=()=>say108([x.dataset.inf]));
    wireBack();wireW108();const g=document.getElementById("nx108"),lb=document.getElementById("lb108"),dl=document.getElementById("dl117");if(g)g.onclick=()=>{if(ready108())open108(E.next)};lb.onclick=()=>{if(ready108())lib108()};if(dl)dl.onclick=()=>{if(ready108())dl117(E)};
    setTimeout(()=>{try{(g||lb).focus()}catch(_){}},80);return}
  const b=E.beats[r.i];if(r.phase==="q"&&r.pl!==r.i){r.pl=r.i;setTimeout(()=>say108([r.i===0&&r.mem&&!r.mem.at?r.mem.say:null,b.say]),250)}if(r.nh==null)r.nh=W108(b.nar,b.w);
  /* s121 think first (later-day visits): the NPC line plays, the narration and its echo words stay hidden, the options wait for
     "Ya lo pensé" (no timer), and correct gestures drop out when a correct spoken line exists, so the pick needs the Spanish. */
  const spk=b.ch.some(x=>x.ok&&x.say)&&!b.ch.every(x=>x.ok),think=r.cold&&spk,thinking=think&&r.phase==="q"&&!r.rev;
  const vis=b.ch.map((x,k)=>k).filter(k=>!(think&&b.ch[k].ok&&!b.ch[k].say));
  const c=r.pick!=null?b.ch[r.pick]:null,re=c&&(c.re||(c.ok&&b.after?b.after:null));
  if(r.phase!=="q"&&r.rh==null)r.rh=W108([re&&re.nar,c&&c.out].filter(Boolean).join(" "),b.w);
  const e=S108();
  view.innerHTML=`<div class="stack e108"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(E.title)}</h1>${backBtn("Salir")}</div>
   <div class="small muted">🎯 <span lang="es">${esc(E.goal[0])}</span> · ${esc(E.goal[1])} · ${r.i+1}/${E.beats.length}${E.cost&&!e.done[r.key]?` · 👛 ${pesos108(e.pesos)}`:""}</div>
   <div class="win stack">${r.phase==="q"&&r.ack?`<div class="you108 small hz-nogl">✓ ${choice108(r.ack)}</div>`:""}${r.i===0&&r.phase==="q"&&r.mem&&!r.mem.at?`<div class="mem112"><div class="lbl">${esc(r.mem.who)} 💬</div><div class="q108" lang="es">«${esc(r.mem.say)}»</div><div class="small muted hz-nogl">${esc(r.mem.en)}</div></div>`:""}${think&&r.phase==="q"?"":`<p class="nar108 hz-nogl">${r.nh}</p>`}
   ${b.say?`<div class="lbl">${esc(b.who)}</div><div class="q108" lang="es">«${esc(b.say)}» <button class="btn sm" id="rp108" aria-label="Replay">🔊</button></div>`:""}
   ${thinking?`<p class="small hz-nogl" style="margin:0">💭 <span lang="es">Piensa qué le contestas, o dilo en voz alta.</span> <span class="muted">Think of your answer, or say it out loud. No rush.</span></p><button class="btn gold wide" id="th108">💭 Ya lo pensé · Ver opciones</button>`
   :r.phase==="q"?`<div class="opts">${vis.map((k,j)=>`<button class="opt" data-myv="1" data-c108="${k}"><span class="k">${"ABCD"[j]}</span><span class="c108">${choice108(b.ch[k])}</span></button>`).join("")}</div>`
   :`<div class="you108 small hz-nogl">${choice108(c)}</div>
     ${re&&re.say?`<div class="lbl">${esc(re.who)}</div><div class="q108" lang="es">«${esc(re.say)}» <button class="btn sm" id="rr108" aria-label="Replay">🔊</button></div>`:""}
     ${r.rh?`<p class="nar108 hz-nogl">${r.rh}</p>`:""}${re&&re.why?`<p class="small why108 hz-nogl">💡 ${W108(re.why)}</p>`:""}<button class="btn gold wide" id="go108">Seguir ▶</button>`}
   </div></div>`;
  wireBack();wireW108();
  const rp=document.getElementById("rp108");if(rp)rp.onclick=()=>say108([b.say]);
  const rr=document.getElementById("rr108");if(rr)rr.onclick=()=>say108([re.say]);
  view.querySelectorAll("[data-c108]").forEach(x=>x.onclick=()=>pick108(+x.dataset.c108));
  const go=document.getElementById("go108");if(go)go.onclick=()=>{if(ready108())next108()};
  const th=document.getElementById("th108");if(th)th.onclick=()=>{if(!ready108())return;r.rev=1;r.thought=1;r.t0=Date.now();render108()};
  setTimeout(()=>{try{const f=th||go||view.querySelector("[data-c108]");if(f&&!view.contains(document.activeElement))f.focus()}catch(_){}},80)}
function pick108(k){const r=R108;if(!r||r.phase!=="q"||!ready108())return;const b=r.E.beats[r.i],c=b.ch[k];if(!c)return;r.pick=k;r.ack=null;try{if(r.key==="kiosco"&&r.i===1)S108().aji113=k===1?"sin":"poco"}catch(_){}
  const dt=Date.now()-r.t0,ok=!!c.ok,ws=b.w||[];
  sig108(ws,ok?"good":"fumble");if(dt>15000)sig108(ws,"slow");
  if(ok){try{catch52(words52(ws.join(" ")),"e108")}catch(_){}}
  const e=S108();e.ud=e.ud||{};const txt=((c.say||"")+" "+(c.act||"")).toLowerCase();const uw=c.w||ws.filter(w=>has117(txt,w));
  /* s121: the Libreta ✋ only counts a word you picked without its gloss on screen (honest credit) */
  if(ok&&!b.ch.every(x=>x.ok))uw.filter(w=>r.thought||!(r.gl&&r.gl.has(w))).forEach(w=>{e.used[w]=(e.used[w]||0)+1;const d=e.ud[w]||(e.ud[w]=[]);const t=today();if(!d.includes(t)){d.push(t);if(d.length>5)d.shift()}});
  /* s117: the coach only counts a pick as cold when its key word was shown unglossed on a later-day visit; glossed picks are "recent" (weight .5) */
  const kind117=r.cold&&ws.some(w=>old117(w)&&(r.thought||!(r.gl&&r.gl.has(w))))?"cold":"recent";
  const free=b.ch.every(x=>x.ok);if(!free){try{window.HZbr90&&HZbr90.ans("e108:"+r.key+":"+r.i,1,ok,kind117,r.thought?view.querySelectorAll("[data-c108]").length||b.ch.length:b.ch.length)}catch(_){}
    (r.log=r.log||[]).push({i:r.i,ok,k})}
  try{meet52([b.say,c.say,c.re&&c.re.say].filter(Boolean).join(" "),r.E.title)}catch(_){}
  try{ok?sfx.ok(1):sfx.tap&&sfx.tap()}catch(_){}
  const re=c.re||(ok&&b.after?b.after:null);
  if(!re&&!c.out){const nb=r.E.beats[r.i+1];say108([c.say,nb&&nb.say]);r.pl=r.i+1;r.ackNext=c;save();return next108()}
  say108([c.say,re&&re.say]);
  r.phase="a";save();render108()}
function stage108(k){const e=S108(),o=e.w[k]||{g:0},n=e.used[k]||0,d=(e.ud&&e.ud[k]||[]).length;return n>=3&&d>=2?3:n>=1?2:o.g>=2?1:0}
function lib108(){const e=S108(),ks=Object.keys(D108.words).filter(k=>e.used[k]||e.w[k]&&e.w[k].g);
  const row=k=>{const f=stage108(k),en=D108.words[k][0];return `<div class="row" style="justify-content:space-between"><span><b lang="es">${esc(k)}</b> <span class="muted">${esc(en)}</span></span><span class="small">${["🌱","🔎","✋","⭐"][f]}${e.used[k]?" ×"+e.used[k]:""}</span></div>`};
  const fromEnd=!!(R108&&R108.phase==="end");
  view.innerHTML=`<div class="stack e108"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📓 Libreta</h1>${fromEnd?`<button class="btn sm" id="bk108t">◀ Volver</button>`:backBtn("Volver")}</div>
   <div class="win stack hz-nogl"><div class="lbl">Palabras que encontraste · Words you met</div>${ks.length?ks.map(row).join(""):`<p class="small muted">Nothing yet. Visit the beach kiosco.</p>`}
   <div class="small muted">🌱 seen once · 🔎 seen again · ✋ you picked it right · ⭐ right 3 times, on 2 different days. ×N counts the right picks that used the word.</div></div>
   <div class="win stack"><div class="lbl">👛 Billetera · Wallet</div><div>${pesos108(e.pesos==null?400000:e.pesos)} pesos</div></div>
   <div class="win stack"><div class="lbl">🎒 Bolsa · Bag</div>${e.bag.length?e.bag.map(x=>`<div>${esc(x)}</div>`).join(""):`<p class="small muted">Empty.</p>`}</div>
   ${hall112()}
   ${R108&&R108.phase==="end"?`<button class="btn wide" id="bk108">◀ ${esc(R108.E.title)}</button>`:""}</div>`;
  wireBack();const bk=document.getElementById("bk108");if(bk)bk.onclick=()=>openScreen(render108);const bt=document.getElementById("bk108t");if(bt){bt.onclick=()=>openScreen(render108);setTimeout(()=>{try{bt.focus()}catch(_){}},80)}}
window.HZlib108r=lib108;
/* s117: 🎙 Dilo de memoria for this place, on a visit on a later day. The NPC's line plays, you answer out loud from memory,
   then the right line is shown and played (recorded clips only), and you rate yourself. No typing, no tiles. */
function dlq117(E){const q=[];E.beats.forEach((b,i)=>{if(!b.say||b.ch.every(x=>x.ok))return;const c=b.ch.find(x=>x.ok&&x.say);if(c)q.push({i,who:b.who,npc:b.say,ans:c.say})});return q}
let DL117=null;
function dl117(E){const q=dlq117(E);if(!q.length)return;DL117={E,key:R108.key,q,i:0,show:0,said:0};openScreen(dlr117)}
function dlr117(){const d=DL117;if(!d)return toWorld();const it=d.q[d.i];
  if(!it){view.innerHTML=`<div class="stack e108"><h1 class="pix" style="font-size:15px">🎙 ${esc(d.E.title)}</h1><div class="win stack" style="text-align:center"><p>Lo dijiste de memoria: <b>${d.said}/${d.q.length}</b></p><div class="small muted hz-nogl">${d.said?`You said ${d.said} of ${d.q.length} from memory. That's real recall.`:`Nothing came this time, and that's fine. These lines come back on your next visit.`}</div><button class="btn gold wide" id="dlb117">◀ ${esc(d.E.title)}</button></div></div>`;
    const b=document.getElementById("dlb117");b.onclick=()=>openScreen(render108);setTimeout(()=>{try{b.focus()}catch(_){}},80);return}
  if(!d.show&&d.pl!==d.i){d.pl=d.i;setTimeout(()=>say108([it.npc]),250)}
  view.innerHTML=`<div class="stack e108"><div class="row" style="justify-content:space-between"><span class="lbl">🎙 Dilo de memoria · ${d.i+1}/${d.q.length}</span><button class="btn sm" id="dlx117">◀ Salir</button></div>
   <div class="win stack"><div class="lbl">${esc(it.who)}</div><div class="q108" lang="es">«${esc(it.npc)}» <button class="btn sm" id="dlp117" aria-label="Replay">🔊</button></div>
   ${d.show?`<div class="q108" lang="es" style="border-left:3px solid var(--gold);padding-left:8px">🗣️ «${esc(it.ans)}»</div><div class="small muted hz-nogl">¿Cómo te fue? · How did it go?</div>
     <div class="opts"><button class="opt" data-r117="2"><span class="k">A</span><span>✅ Lo dije · I said it</span></button><button class="opt" data-r117="1"><span class="k">B</span><span>🟡 Casi · Close</span></button><button class="opt" data-r117="0"><span class="k">C</span><span>💭 No me salió · It didn't come</span></button></div>`
   :`<div class="small muted hz-nogl">¿Qué le dices? Dilo en voz alta primero. · What do you say? Say it out loud first, then look.</div><button class="btn gold wide" id="dls117">👁 Mostrar · Show me</button>`}</div></div>`;
  document.getElementById("dlx117").onclick=()=>openScreen(render108);document.getElementById("dlp117").onclick=()=>say108([it.npc]);
  const sh=document.getElementById("dls117");if(sh){sh.onclick=()=>{d.show=1;dlr117();say108([it.ans])};setTimeout(()=>{try{sh.focus()}catch(_){}},80)}
  view.querySelectorAll("[data-r117]").forEach(x=>x.onclick=()=>{const v=+x.dataset.r117;if(v===2)d.said++;
    if(v!==1){try{window.HZbr90&&HZbr90.ans("e117:"+d.key+":"+it.i,1,v===2,"prod",0)}catch(_){}}
    else{try{window.HZfsrs120&&HZfsrs120.grade("pb:"+d.key+":"+it.i,2)}catch(_){}}   /* s121: «Casi» is a Hard review, not nothing */
    try{meet52(it.ans,d.E.title)}catch(_){}d.i++;d.show=0;dlr117()});
  const f=view.querySelector("[data-r117]");if(f)setTimeout(()=>{try{f.focus()}catch(_){}},80)}
window.HZd108=()=>D108;window.HZs108=S108;window.HZch108=choice108;
window.HZenc108=open108;window.HZlibreta=()=>openScreen(lib108);window.HZw108=k=>({p:P108(k),o:WO108(k)});
const SC108={};Object.keys(D108.enc).forEach(k=>{if(D108.enc[k].scene)SC108[D108.enc[k].scene]=k});
{const prev108=startScene;startScene=function(key){if(SC108[key]&&!window.HZold108)return open108(SC108[key]);return prev108.apply(this,arguments)};
 if(window.startScene!==startScene){const pw108=window.startScene;window.startScene=function(key){if(SC108[key]&&!window.HZold108)return open108(SC108[key]);return pw108.apply(this,arguments)}}}
﻿/* s112: people remember, the goal shows on the map, hidden finds */
const MEM112={
 kiosco:e=>e.aji113==="sin"?{who:"Vendedor de la playa",say:"¡Volviste, mi llave! ¿Otra vez dos arepas, sin ají?",en:"You're back, buddy! Two arepas again, no hot sauce?"}:e.aji113==="poco"?{who:"Vendedor de la playa",say:"¡Volviste, mi llave! ¿Otra vez dos arepas, con poquito ají?",en:"You're back, buddy! Two arepas again, with a little hot sauce?"}:{who:"Vendedor de la playa",say:"¡Volviste, mi llave! ¿Otra vez dos arepas?",en:"You're back, buddy! Two arepas again?"},
 casa:e=>{const g=e.gift||{},old=k=>g[k]&&g[k]!==today();
   if(old("Mochila wayuu"))return{who:"Señora Rina",say:"Mijo, todo el barrio me pregunta por la mochila. ¡Qué regalo tan lindo!",en:"Honey, the whole neighborhood asks me about the mochila. What a lovely gift!"};
   if(old("Mangos ×5"))return{who:"Señora Rina",say:"Mijo, el jugo de mango de anoche quedó buenísimo.",en:"Honey, last night's mango juice came out great."};
   return{who:"Señora Rina",say:"¡Volviste! Aquí siempre hay un plato para ti.",en:"You're back! There's always a plate for you here."}},
 bazurto:e=>e.gift&&e.gift["Mangos ×5"]?{who:"La vendedora",say:"¡Ay, volvió mi amor! ¿Le gustaron los mangos a la señora?",en:"Oh, my love is back! Did the lady like the mangos?"}:null,
 bovedas:e=>e.gift&&e.gift["Mochila wayuu"]?{who:"La artesana",say:"¡Usted otra vez! ¿A la señora le gustó la mochila?",en:"You again! Did the lady like the mochila?"}:null,
 plaza:()=>({at:"end",who:"El mesero",say:"¡Mis clientes! ¿Dos limonadas de coco, como la otra vez?",en:"My customers! Two coconut lemonades, like last time?"}),
 lancha:()=>({who:"El lanchero",say:"¡Mi llave! ¿Otra vez pa' las islas?",en:"Buddy! To the islands again?"})};
const ORD112=[["kiosco","ct_kiosco"],["bazurto","ct_bazurto"],["bovedas","ct_bovedas"],["plaza","ct_sdomingo"],["lancha","ct_muelle"]];
const FIND112=[
 {id:"concha",b:"ct_kiosco",ic:"🐚",es:"una concha",en:"a seashell",say:"¡Mira, una concha! Qué linda.",sen:"Look, a seashell! So pretty."},
 {id:"moneda",b:"ct_bazurto",ic:"🪙",es:"una moneda de mil",en:"a 1.000 peso coin",say:"¡Una moneda de mil! Guárdala, mi amor.",sen:"A thousand peso coin! Keep it, love.",pesos:1000},
 {id:"postal",b:"ct_bovedas",ic:"🖼️",es:"una postal vieja",en:"an old postcard",say:"Una postal vieja de Cartagena. ¡Para el álbum!",sen:"An old Cartagena postcard. For the album!"},
 {id:"flor",b:"ct_sdomingo",ic:"🌺",es:"una flor de cayena",en:"a hibiscus flower",say:"¡Una flor de cayena! A mi mamá le encantan.",sen:"A hibiscus flower! My mom loves them."},
 {id:"pluma",b:"ct_muelle",ic:"🪶",es:"una pluma de pelícano",en:"a pelican feather",say:"Una pluma de pelícano. ¡Qué grande!",sen:"A pelican feather. It's huge!"}];
function bopen112(b){try{return typeof window.bOpen!=="function"||!!window.bOpen(b)}catch(_){return true}}
function goal112(){const e=S108();for(const[k,id]of ORD112){if(e.done[k])continue;const b=BUILD.find(x=>x.id===id);if(b&&avail108(k))return{b,k}}return null}
const ENC112={};ORD112.forEach(([k,id])=>ENC112[id]=k);
function mapOK112(k){const g=goal112();return !!(S108().done[k]||g&&g.k===k)&&avail108(k)}
{const bo112=window.bOpen;if(typeof bo112==="function"){window.bOpen=b=>{if(b&&ENC112[b.id]&&mapOK112(ENC112[b.id]))return true;return bo112(b)};try{bOpen=window.bOpen}catch(_){}}}
setTimeout(()=>{const eb112=enterBuilding;enterBuilding=function(b){const k=b&&ENC112[b.id];if(k&&mapOK112(k)&&!window.HZold108)return open108(k);return eb112.apply(this,arguments)}},0);
let FP112=null;
function fpos112(){if(FP112)return FP112;FP112={};FIND112.forEach(f=>{const b=BUILD.find(x=>x.id===f.b);if(!b)return;
  for(let r=3;r<=7&&!FP112[f.id];r++)for(let dy=-r;dy<=r&&!FP112[f.id];dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=b.dx+dx,y=b.dy+dy;
    if(!MAP[y]||MAP[y][x]==null||MAP[y][x]==="D"||blocked(x,y))continue;FP112[f.id]=[x,y];break}});return FP112}
function hall112(){const e=S108(),f=e.found112||{},n=FIND112.filter(x=>f[x.id]).length;
  return `<div class="win stack hz-nogl"><div class="lbl">🔍 Hallazgos · Finds ${n}/${FIND112.length}</div>${n?FIND112.filter(x=>f[x.id]).map(x=>`<div>${x.ic} <b lang="es">${esc(x.es)}</b> <span class="muted">${esc(x.en)}</span></div>`).join(""):`<p class="small muted">Nothing yet. Little sparkles hide near the places you visit.</p>`}</div>`}
window.HZarr112=function(){const e=S108();e.found112=e.found112||{};const fp=fpos112();for(const f of FIND112){const p=fp[f.id];if(!p||e.found112[f.id]||p[0]!==P.x||p[1]!==P.y)continue;
  e.found112[f.id]=today();if(f.pesos)e.pesos=(e.pesos==null?400000:e.pesos)+f.pesos;save();
  say108([f.say]);try{meet52(f.say,"Hallazgo")}catch(_){}try{sfx.ok(1)}catch(_){}
  /* s117: a find card that stays 4 s (the shared toast queue cut it to about 1 s) */
  try{document.querySelectorAll(".find117").forEach(x=>x.remove());const d=document.createElement("div");d.className="find117";d.setAttribute("role","status");
    d.innerHTML=`<div class="fi117">${f.ic}</div><div><div class="lbl">Hallazgo · Find</div><div lang="es"><b>Emily:</b> «${esc(f.say)}»</div><div class="small muted">${esc(f.sen)}${f.pesos?" · 👛 +"+pesos108(f.pesos):""}</div></div>`;
    document.body.appendChild(d);setTimeout(()=>d.classList.add("out117"),3600);setTimeout(()=>d.remove(),4000)}catch(_){}}};
let M117=null;
window.HZmap112=function(cx,camX,camY,s,t,T){const e=S108(),W=cx.canvas.width,H=cx.canvas.height,px=(x,y)=>[(x*T-camX+8)*s,(y*T-camY+8)*s];
  /* s117: a route to a place you already finished is stale; drop it so the orange goal arrow comes back */
  try{if(st.nav&&st.nav.b&&ENC112[st.nav.b]&&e.done[ENC112[st.nav.b]])clearNav()}catch(_){}
  // people who remember you (not drawn when you stand at that door, so it never sits on you)
  cx.textAlign="center";cx.font=`${Math.round(9*s)}px sans-serif`;
  ORD112.forEach(([k,id])=>{if(!e.done[k])return;const b=BUILD.find(x=>x.id===id);if(!b)return;if(Math.abs(b.dx-P.x)+Math.abs(b.dy-P.y)<=1)return;const[x,y]=px(b.dx,b.dy);if(x<0||x>W||y<0||y>H)return;cx.fillText("💬",x,y-14*s)});
  // hidden finds sparkle only when you are close
  const fp=fpos112(),f=e.found112||{};FIND112.forEach(d=>{const p=fp[d.id];if(!p||f[d.id])return;if(Math.max(Math.abs(p[0]-P.x),Math.abs(p[1]-P.y))>4)return;
    const[x,y]=px(p[0],p[1]),k=(Math.sin(t/220+p[0])+1)/2,r=(2+3*k)*s;cx.fillStyle=`rgba(255,240,170,${.5+.5*k})`;cx.beginPath();cx.moveTo(x,y-r);cx.lineTo(x+r*.3,y-r*.3);cx.lineTo(x+r,y);cx.lineTo(x+r*.3,y+r*.3);cx.lineTo(x,y+r);cx.lineTo(x-r*.3,y+r*.3);cx.lineTo(x-r,y);cx.lineTo(x-r*.3,y-r*.3);cx.closePath();cx.fill()});
  // the next goal
  const g=goal112();if(!g)return;const[mx,my0]=px(g.b.dx,g.b.dy),my=my0-22*s+Math.sin(t/180)*2*s;cx.lineWidth=Math.max(1,s/2);
  if(mx>0&&mx<W&&my>0&&my<H){cx.fillStyle="#FF8A5B";cx.strokeStyle="#2A0E00";cx.beginPath();cx.arc(mx,my,7*s,0,Math.PI*2);cx.fill();cx.stroke();cx.fillStyle="#FFF";cx.font=`${Math.round(8*s)}px "Press Start 2P", monospace`;cx.textBaseline="middle";cx.fillText("!",mx+.5*s,my+.5*s);cx.textBaseline="alphabetic";
    cx.font=`${Math.max(9,Math.round(3.4*s))}px "Press Start 2P", monospace`;const lb=D108.enc[g.k].title,tw=cx.measureText(lb).width,lh=Math.max(9,Math.round(3.4*s));
    /* s117: the label goes see-through when a person stands under it */
    const lx0=mx-tw/2-4,ly0=my-9*s-lh-6,lx1=lx0+tw+8,ly1=ly0+lh+8,under=[P].concat(typeof NPCS!=="undefined"?NPCS:[]).some(n=>{if(!n||n.x==null)return false;const[nx,ny]=px(n.x,n.y);return nx>lx0-8*s&&nx<lx1+8*s&&ny>ly0-4*s&&ny<ly1+16*s});
    cx.save();if(under)cx.globalAlpha=.4;cx.fillStyle="rgba(20,10,0,.78)";cx.fillRect(lx0,ly0,tw+8,lh+8);cx.fillStyle="#FFE2B0";cx.textBaseline="middle";cx.fillText(lb,mx,my-9*s-lh/2-2);cx.textBaseline="alphabetic";cx.restore()}
  else if(!st.nav){
    /* s117: aim at a point about 10 steps along the walkable route, so the arrow leads to the gap in a wall instead of straight at it */
    let ax=mx,ay=my;try{if(typeof findPath==="function"){if(!M117||M117.x!==P.x||M117.y!==P.y||M117.k!==g.k){const p=findPath(g.b.dx,g.b.dy);M117={x:P.x,y:P.y,k:g.k,p:p&&p.length?p[Math.min(p.length-1,10)]:null}}
      if(M117.p){const q=px(M117.p[0],M117.p[1]);ax=q[0];ay=q[1]}}}catch(_){}
    const ang=Math.atan2(ay-H/2,ax-W/2),ex=Math.max(14*s,Math.min(W-14*s,W/2+Math.cos(ang)*W)),ey=Math.max(28*s,Math.min(H-14*s,H/2+Math.sin(ang)*H));cx.save();cx.translate(ex,ey);cx.rotate(ang);cx.fillStyle="#FF8A5B";cx.strokeStyle="#2A0E00";cx.beginPath();cx.moveTo(10*s,0);cx.lineTo(-5*s,-7*s);cx.lineTo(-5*s,7*s);cx.closePath();cx.fill();cx.stroke();cx.restore()}};
window.HZgoal112=()=>{const g=goal112();return g&&{k:g.k,b:g.b.id}};window.HZfind112=()=>fpos112();

document.head.insertAdjacentHTML("beforeend",`<style id="e108css">.e108 .mem112{border-left:3px solid var(--gold);padding-left:8px}.e108 .nar108{margin:0;line-height:1.55}.e108 .w108n{color:var(--gold);font-weight:700}.e108 .w108l{font-weight:700}.e108 .w108g{opacity:.75;font-size:.9em}.e108 .w108t{font:inherit;font-weight:700;background:none;border:0;border-bottom:2px dotted currentColor;color:inherit;padding:0;cursor:pointer}.e108 .q108{font-size:1.15em;font-weight:700}.e108 .i108{margin-right:.5em}.e108 .you108{opacity:.8}.e108 .opt .c108{display:flex;gap:.5em;align-items:baseline;text-align:left;min-width:0}.e108 .c108>span:last-child{flex:1;min-width:0}.e108 .why108{margin:0;opacity:.9;border-left:3px solid var(--gold);padding-left:8px;text-align:left}.find117{position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:60;display:flex;gap:12px;align-items:center;max-width:min(520px,calc(100% - 32px));padding:10px 16px;background:#2a1d14;color:#f3e6cc;border:2px solid #5a3d28;outline:1px solid rgba(233,178,60,.55);outline-offset:-5px;border-radius:4px;box-shadow:0 8px 24px rgba(0,0,0,.5);transition:opacity .4s}.find117 .fi117{font-size:28px}.find117.out117{opacity:0}</style>`);
