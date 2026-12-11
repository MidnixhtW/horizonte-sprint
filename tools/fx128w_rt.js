/* fx128w runtime (s128): 🔁 Repaso en la calle · street review. La Campaña's due phrases come back in the world,
   not only on the 🔁 Repaso screen. Loaded by tools/fx128w.js before </body>, after every other runtime section.
   1. Wild battles: up to 2 of the battle's questions are due Campaña phrases, tagged «🔁 Repaso». The prompt is the family's voiced
      question (audio first; 👁 shows the words), else the phrase's own clip with «¿Qué oíste?», else (battles only) the family's
      question as text. 3 Spanish options. A miss still hits (s126 rule, as recast126 in Las Tierras): the same plain hit reward
      (8 XP + the wild pesos), combo, racha and Vida kept, no «eco», and the right line comes back written and on 🔊.
   2. Map chatter: while you walk on the map with a phrase due, at most once per 3 minutes of play (summed from the map's own frames
      while the world is calm, never a clock you see), a family member nearby, a 📱 voice note from them, or a neighbour says a voiced
      line in a small card. Ⓐ / Enter / tap opens 3 Spanish options, Ⓑ / Esc closes. Ignoring it costs nothing and it fades.
      One answer, then a short recast with 🔊. Same +2 XP either way. Off in dialogue, battles and screens.
   Answers go to the coach exactly like p122_campana report(): HZbr90.ans("cp:"+id, L, ok, kind, 3) and HZbus "p122"
   {mod:"campana",pillar:"oido",ok,ms,chunk,dialect,said:false,kind}. kind: "audio" heard with the words hidden, "cold" the family's
   question read as text, "help" after 👁 (as Campaña's 👁). A right answer clears the phrase from Campaña's miss queue; a miss queues it
   for tomorrow's Repaso (HZcampana124.queue). Battle answers skip the base record() so no fake «m:» card or wound is made.
   Rules: recorded clips only (HZvm88 + HZplaySeq), no device TTS, no typing, no tiles, no mic, no timers, Spanish-only options.
   Names start with w128 / end in W so they never collide with the shared scope. Test hook: window.HZw128_test. */
(function(){
"use strict";
if(window.HZw128)return;
const W128={inv:null,play:0,lastF:null,cool:{},nextTry:0,padPrev:[],stick:0,swallow:0};
const INVITE_MS=30000,EVERY_MS=180000,COOL_MS=20*60000,NEAR_FAM=7,NEAR_NPC=5,MISS_XP=8;
const nowW=()=>(typeof performance!=="undefined"&&performance.now)?performance.now():Date.now();
const escW=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const normW=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[¿?¡!.,;:«»"()]/g," ").replace(/\s+/g," ").trim();
const cleanW=es=>String(es||"").replace(/\s*\([^)]*\)\s*/g," ").replace(/\s+/g," ").trim();
const narW=es=>/^\s*\(/.test(es||"");
const dataW=()=>window.HZmi124||null;
const hookW=()=>window.HZp122_campana_test||null;
const vmW=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const hasW=t=>!!(t&&String(t).indexOf("[")<0&&vmW()[String(t).trim()]);   /* a line with an open slot is never played */
const playW=lines=>{lines=(lines||[]).filter(hasW);if(!lines.length||!window.HZplaySeq)return false;try{return window.HZplaySeq(lines)!==false}catch(_){return false}};
const dispW=t=>{t=String(t||"");try{const h=hookW();if(h&&typeof h.disp==="function")return String(h.disp(t)||"")}catch(_){}return t};
const shW=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const LW=p=>p?({1:1,2:1,3:2,4:3,5:4})[p.stage]||2:2;   /* same as Campaña's Lph */
const padGlyphW=i=>window.HZPS?(i?"○":"✕"):(i?"Ⓑ":"Ⓐ");
/* Steam Deck / pad: glyph chips in the pad layer's .hz-b look while body[data-input=pad]; the plain Ⓐ / Ⓑ stay for keyboard and touch */
const GLW={0:["A","a","✕"],1:["B","b","○"],X:["X","x","□"],DP:["✚","","✚"],L3:["L3","","L3"],R3:["R3","","R3"]};
const chipW=k=>{const g=GLW[k]||[k,"",k];return `<span class="hz-b ${g[1]} w128pad" aria-hidden="true">${window.HZPS?g[2]:g[0]}</span>`};
const gW=i=>`<span class="w128kb">${padGlyphW(i)}</span>${chipW(i)}`;
const hintW=parts=>`<span class="w128hint w128pad" aria-hidden="true">${parts.map(([k,es])=>`<span>${chipW(k)} ${escW(es)}</span>`).join("")}</span>`;

/* ---------- who is talking ---------- */
const WHOW={rina:["La señora Rina","Ms Rina"],tachi:["Tía Tachi","Aunt Tachi"],cousins:["Un primo de Emily","One of Emily's cousins"],baye:["Baye","Baye"],
  emily:["Emily","Emily"],fredo:["Fredo","Fredo"],tari:["Tari","Tari"]};
const NPCW={tachi:"lee",cousins:"vega",baye:"okafor",emily:"boone",fredo:"torres"};
function whoW(w){const d=WHOW[w]||["Alguien de la familia","Someone in the family"];let es=d[0],en=d[1];
  if(w==="rina")try{const R=hookW()&&hookW().RINA;if(R&&R.es){es=/^señora /i.test(R.es)?"La "+R.es:R.es;en=R.en||en}}catch(_){}
  return {es,en}}
function npcOfW(w){try{const h=hookW();if(h&&h.WHO&&h.WHO[w]&&("npc" in h.WHO[w]))return h.WHO[w].npc||null}catch(_){}return NPCW[w]||null}

/* ---------- phrase index: the family turns each phrase answers (same source as Campaña's cueFor) ---------- */
let IXW=null;
function idxW(){const d=dataW();if(!d||!Array.isArray(d.phrases))return null;if(IXW&&IXW.d===d)return IXW;
  const by={},pn={},cue={},ans={};d.phrases.forEach(p=>{by[p.id]=p;pn[normW(p.es)]=pn[normW(p.es)]||p.id;pn[normW(cleanW(p.es))]=p.id});
  const add=(who,es,en,aes,pid)=>{const key=normW(es),A=ans[key]||(ans[key]=new Set()),n=normW(cleanW(aes));A.add(n);
    const p=pid&&by[pid]?pid:pn[n];if(!p)return;A.add(normW(cleanW(by[p].es)));const L=cue[p]||(cue[p]=[]);if(!L.some(c=>c.key===key))L.push({who,es,en,key})};
  (d.trees||[]).forEach(t=>{(t.questions||[]).forEach(q=>{if(narW(q.es))return;(q.answers||[]).forEach(a=>add(q.who,q.es,q.en,a.es,a.phrase))});
    (t.curveballs||[]).forEach(c=>{if(narW(c.es)||!c.move)return;add(c.who,c.es,c.en,c.move.es,null)})});
  IXW={d,by,cue,ans};return IXW}

/* one review item: o.voiced → only lines with a recorded clip (map chatter) */
function mkW(pid,o){o=o||{};const X=idxW();if(!X)return null;const p=X.by[pid];if(!p)return null;
  const right=dispW(cleanW(p.es)).trim();if(!right||right.indexOf("[")>=0)return null;
  const cs=X.cue[pid]||[],vc=cs.find(c=>hasW(c.es))||null;
  /* battles only: no clip and no family question → Campaña's own Spanish situation line («Llegas a la casa. ¿Cómo saludas?»), as Repaso does */
  let sit=null;if(!vc&&!hasW(p.es)&&!cs.length&&!o.voiced)try{const h=hookW(),q=h&&typeof h.mkQ==="function"?h.mkQ(pid,[],{}):null;if(q&&Array.isArray(q.sit)&&q.sit[0])sit=q.sit}catch(_){}
  const mode=vc?"cue":hasW(p.es)?"heard":(cs.length&&!o.voiced)?"text":sit?"sit":null;if(!mode)return null;
  const cue=mode==="cue"?vc:mode==="text"?cs[0]:null;
  /* never offer another good reply to the same family question as a «wrong» option */
  const bad=new Set([normW(right),normW(cleanW(p.es))]);if(cue&&X.ans[cue.key])X.ans[cue.key].forEach(x=>bad.add(x));
  const met=id=>{try{return !!(window.HZcampana124&&HZcampana124.met&&HZcampana124.met(id))}catch(_){return false}};
  const cand=[];shW(X.d.phrases).forEach(x=>{if(x.id===pid)return;const t=dispW(cleanW(x.es)).trim();if(!t||t.indexOf("[")>=0)return;
    const n=normW(t);if(!n||bad.has(n))return;cand.push({t,n,sc:(x.fn!==p.fn?4:0)+(met(x.id)?2:0)})});   /* another function first (as Campaña's mkQ), then phrases already met */
  cand.sort((a,b)=>b.sc-a.sc);const dd=[];for(const c of cand){if(dd.length>=2)break;if(!dd.some(x=>x.n===c.n))dd.push(c)}
  if(dd.length<2)return null;
  let en=dispW(cleanW(p.en||"")).trim();if(en.indexOf("[")>=0)en="";
  return {pid,mode,cue,sit,right,en,pillar:mode==="sit"?(p.reg==="usted"||p.fn==="respect"?"calle":"reflejo"):"oido",line:mode==="cue"?cue.es:mode==="heard"?p.es:null,recast:hasW(p.es)?p.es:null,
    opts:shW([{t:right,ok:true}].concat(dd.map(x=>({t:x.t,ok:false})))),L:LW(p)}}
/* due Campaña phrases (queued misses first, then FSRS R<0.9), minus the ones asked in the last 20 minutes */
function dueW(n,o){let ids=[];try{ids=(window.HZcampana124&&HZcampana124.due)?HZcampana124.due(12)||[]:[]}catch(_){}
  const t=Date.now(),out=[];for(const id of ids){if(out.length>=n)break;if(W128.cool[id]&&t-W128.cool[id]<COOL_MS)continue;const it=mkW(id,o);if(it)out.push(it)}return out}

/* ---------- reporting (mirrors p122_campana report() and the Repaso bookkeeping in pickCheck) ---------- */
function repW(it,ok,kind,ms){
  try{if(window.HZbr90)HZbr90.ans("cp:"+it.pid,it.L,ok,kind,it.opts.length)}catch(_){}
  try{if(window.HZbus)HZbus.emit("p122",{mod:"campana",pillar:it.pillar||"oido",ok,ms:ms==null?null:ms,chunk:it.right,dialect:"costeno",said:false,kind})}catch(_){}
  try{const c=st.p122&&st.p122.campana;if(c){if(c.ok&&typeof c.ok==="object")c.ok[it.pid]=(c.ok[it.pid]||0)+(ok?1:0);
    if(ok&&c.queue)delete c.queue[it.pid];if(ok&&kind!=="help"&&c.own&&!c.own[it.pid])c.own[it.pid]=typeof today==="function"?today():new Date().toISOString().slice(0,10)}}catch(_){}
  if(!ok)try{window.HZcampana124&&HZcampana124.queue&&HZcampana124.queue(it.pid)}catch(_){}
  W128.cool[it.pid]=Date.now();try{save()}catch(_){}}

/* ---------- 1. wild battles ---------- */
function promptW(it){const w=it.cue?whoW(it.cue.who):null;
  if(it.mode==="cue")return "🔊 "+w.es+" te dice algo. ¿Qué le contestas?";
  if(it.mode==="heard")return "🔊 ¿Qué oíste?";
  if(it.mode==="sit"){const t=dispW(it.sit[0]);return /\?\s*$/.test(t)?t:t+" ¿Qué dices?"}
  return w.es+": «"+dispW(it.cue.es)+"» ¿Qué le contestas?"}
function qOfW(it){const pr=promptW(it);
  /* kind "r" keeps the English «Why … is right» panel off; wrong[] lets makeQ rebuild it (Xolo / alibi) with the same options */
  const item={id:"w128:"+it.pid,kind:"r",q:pr,a:it.right,wrong:it.opts.filter(o=>!o.ok).map(o=>o.t),why:"",w128:it};
  return {it:item,q:pr,opts:it.opts.map(o=>({t:o.t,ok:!!o.ok})),why:""}}
function injectW(){const b=typeof battle!=="undefined"?battle:null;
  if(!b||b.w128!=null||b.mode!=="wild"||b.ig||b.A98||b.hoyR||!Array.isArray(b.queue))return 0;b.w128=0;
  const L=b.queue.length;if(L<2)return 0;const slots=[...new Set([1,Math.min(L-1,3)])];   /* never slot 0: it is already on screen */
  const its=dueW(slots.length,{voiced:false});
  its.forEach((it,j)=>{const q=qOfW(it);b.queue[slots[j]]=q;if(Array.isArray(b.items)&&b.items.length===L)b.items[slots[j]]=q.it});
  b.w128=its.length;return its.length}
function viewW(){try{if(typeof view!=="undefined"&&view)return view}catch(_){}return document.getElementById("view")}
function decoW(b,q,m){const v=viewW();if(!v||!v.querySelector)return;
  if(b.phase==="q"){if(q._w128t==null){q._w128t=Date.now();try{q._w128h=st.items?st.items.hook||0:0}catch(_){}}
    const hk=v.querySelector('[data-it="hook"]');if(hk)hk.disabled=true;   /* Truco has no lesson mnemonic for a Campaña phrase */
    const slab=v.querySelector("#qtxt");
    if(slab&&!v.querySelector(".w128tag")){
      slab.insertAdjacentHTML("beforebegin",`<div class="w128tag hz-nogl">🔁 Repaso<span class="hz-gl" data-l96="1">Review from La Campaña</span></div>`);
      const voiced=m.mode==="cue"||m.mode==="heard";let h=`<div class="w128bar hz-nogl">`;
      if(voiced)h+=`<button class="btn sm" id="w128pl" type="button">🔊 Otra vez<span class="hz-gl" data-l96="1">Play again</span></button>`+
        (q._w128eye?`<div class="w128line" lang="es">«${escW(dispW(m.line))}»</div>`:`<button class="btn sm" id="w128eye" type="button">👁 Ver texto<span class="hz-gl" data-l96="1">Show the words</span></button>`);
      if(voiced)h+=hintW([["L3","oír otra vez"]].concat(q._w128eye?[]:[["R3","ver texto"]]));
      h+=`<span class="hz-gl" data-l96="1">${m.mode==="heard"?"Listen, then pick what you heard.":m.mode==="sit"?escW(m.sit[1]||"Pick what you'd say in Spanish."):"Pick your reply in Spanish."}</span></div>`;
      slab.insertAdjacentHTML("afterend",h);
      const pl=v.querySelector("#w128pl");if(pl)pl.onclick=()=>playW([m.line]);
      const ey=v.querySelector("#w128eye");if(ey)ey.onclick=()=>{q._w128eye=1;try{renderBattle()}catch(_){}}}
    if((m.mode==="cue"||m.mode==="heard")&&!q._w128p){q._w128p=1;setTimeout(()=>{try{if(battle===b&&b.queue[b.i]===q&&b.phase==="q")playW([m.line])}catch(_){}},250)}
    return}
  if(b.phase==="result"){const why=v.querySelector(".why");if(!why||why.querySelector(".w128rc"))return;const ok=!!b.lastOk,w=m.cue?whoW(m.cue.who):null;
    const rc=`<div class="w128rc hz-nogl">`+
      (m.cue?`<div class="small"><b>${escW(w.es)}:</b> <span lang="es">«${escW(dispW(m.cue.es))}»</span>${m.cue.en?`<span class="w128en">${escW(m.cue.en)}</span>`:""}</div>`:"")+
      `<div class="w128ans"><span lang="es">«${escW(m.right)}»</span>${m.recast?` <button class="btn sm" id="w128rp" type="button" aria-label="Escuchar · Listen">🔊 ${chipW("X")}</button>`:""}</div>`+
      (m.en?`<span class="w128en">${escW(m.en)}</span>`:"")+
      (ok?"":`<div class="small" style="margin-top:6px;color:var(--sky)">Te va a salir otra vez en tu 🔁 Repaso de La Campaña. No pasa nada.<span class="hz-gl" data-l96="1">It comes back in your Campaña review. No harm done.</span></div>`)+`</div>`;
    if(ok)why.insertAdjacentHTML("beforeend",rc);
    else why.innerHTML=`<b>¡Igual cuenta! Así se dice:</b>${q._w128xp?` <span class="small">+${q._w128xp} XP</span>`:""}<span class="hz-gl" data-l96="1">It still hits. Here's how you say it:</span>`+rc;
    const rp=v.querySelector("#w128rp");if(rp)rp.onclick=()=>playW([m.recast]);
    if(m.recast&&!q._w128r){q._w128r=1;setTimeout(()=>{try{if(battle===b&&b.queue[b.i]===q)playW([m.recast])}catch(_){}},ok?450:250)}}}

/* pad X / Y in a 🔁 Repaso battle question go through window.HZx / HZy (the pad layer calls them: L3 / R3 while answering, X / Y after):
   X = the recorded line again (never the base HZx's device voice), Y = 👁 while the words are hidden; anything else passes through */
function curW(){try{const b=typeof battle!=="undefined"?battle:null;if(!b||!b.active&&b.active!==undefined||typeof mode!=="undefined"&&mode!=="battle")return null;
  const q=b.queue&&b.queue[b.i],m=q&&q.it&&q.it.w128;return m?{b,q,m}:null}catch(_){return null}}
function hookXYW(){if(W128.xy)return;W128.xy=1;const x0=window.HZx,y0=window.HZy;
  window.HZx=function(){try{const c=curW();if(c){const v=c.m.mode==="cue"||c.m.mode==="heard";
      if(c.b.phase==="q"){if(v)playW([c.m.line]);return}if(c.b.phase==="result"&&c.m.recast){playW([c.m.recast]);return}}}catch(_){}
    return typeof x0==="function"?x0.apply(this,arguments):undefined};
  window.HZy=function(){try{const c=curW();if(c&&c.b.phase==="q"&&(c.m.mode==="cue"||c.m.mode==="heard")&&!c.q._w128eye){c.q._w128eye=1;try{renderBattle()}catch(_){}return}}catch(_){}
    return typeof y0==="function"?y0.apply(this,arguments):undefined}}
function installBattleW(){hookXYW();
  if(typeof startBattle==="function"&&!startBattle.__w128){const f=startBattle;startBattle=function(){const r=f.apply(this,arguments);try{injectW()}catch(e){console.warn("w128",e)}return r};startBattle.__w128=1}
  if(typeof renderBattle==="function"&&!renderBattle.__w128){const f=renderBattle;renderBattle=function(){
      const b=typeof battle!=="undefined"?battle:null,q=b&&b.queue&&b.queue[b.i],m=q&&q.it&&q.it.w128;
      if(m&&b.phase==="q"){b._lfDone=b.i;   /* no listening-first sayES on our prompt */
        if(b.hook){b.hook=false;try{if(q._w128h!=null&&st.items&&(st.items.hook||0)<q._w128h)st.items.hook=q._w128h}catch(_){}}}
      const r=f.apply(this,arguments);if(m)try{decoW(b,q,m)}catch(e){console.warn("w128",e)}return r};renderBattle.__w128=1}
  if(typeof answer==="function"&&!answer.__w128){const f=answer;answer=function(k){const b=typeof battle!=="undefined"?battle:null;let q=null,i0=-1,pre=null;
      try{if(b&&b.phase==="q"){q=b.queue[b.i];i0=b.i;if(q&&q.it&&q.it.w128)pre={combo:b.combo||0,od:b.od||0,hp:st.hp,wrong:b.wrong||0,hc:!!(st.hc&&q.it.id in st.hc)}}}catch(_){}
      const r=f.apply(this,arguments);
      try{if(pre&&b.phase!=="q"&&b.i===i0&&b.pick===k){const m=q.it.w128,ok=!!b.lastOk;
        repW(m,ok,m.mode==="text"||m.mode==="sit"?"cold":q._w128eye?"help":"audio",q._w128t?Date.now()-q._w128t:null);
        if(b.firstTry)delete b.firstTry[q.it.id];   /* Campaña reviews never count toward the capture mark, either way */
        if(st.hc&&!pre.hc)delete st.hc[q.it.id];
        if(b.betMsg&&/El Café/.test(b.betMsg))b.betMsg="";
        if(!ok){b.combo=pre.combo;b.od=pre.od;if(st.hp<pre.hp)st.hp=pre.hp;b.wrong=pre.wrong;
          const j=Array.isArray(b.misses)?b.misses.lastIndexOf(q.it):-1;if(j>=0)b.misses.splice(j,1);
          const cash=(b.mode==="wild"?4:3)*(b.golden?3:1);try{gainXP(MISS_XP)}catch(_){}try{gainCash(cash)}catch(_){}b.xp=(b.xp||0)+MISS_XP;b.cash=(b.cash||0)+cash;q._w128xp=MISS_XP;
          try{save()}catch(_){}try{renderBattle()}catch(_){}}}}catch(e){console.warn("w128",e)}
      return r};answer.__w128=1}
  /* the battle's own record() would make an «m:w128:…» coach card, a wound and a Libreta entry: skip it, keep the day's answer count */
  if(typeof record==="function"&&!record.__w128){const f=record;record=function(id){if(/^w128:/.test(String(id))){try{st.day.ans=(st.day.ans||0)+1}catch(_){}
      try{touchStreak()}catch(_){}try{checkDaily()}catch(_){}try{checkQuests()}catch(_){}return}return f.apply(this,arguments)};record.__w128=1}}

/* ---------- 2. map chatter ---------- */
function visW(e){try{return !!(e&&e.getClientRects&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden")}catch(_){return false}}
function calmW(){try{if(typeof mode==="undefined"||mode!=="world")return false;if(typeof dlgOpen!=="undefined"&&dlgOpen)return false;
  if(visW(document.getElementById("dlg")))return false;const v=viewW();if(v&&!v.hidden)return false;
  if(document.querySelector(".overlay")||document.getElementById("stop114"))return false;return true}catch(_){return false}}
const distW=n=>Math.max(Math.abs(n.x-P.x),Math.abs(n.y-P.y));
function chatW(){const its=dueW(4,{voiced:true});if(!its.length)return false;const NP=typeof NPCS!=="undefined"?NPCS:[];
  for(const it of its){let npc=null,phone=false,name=null;
    if(it.cue){const id=npcOfW(it.cue.who),n=id&&NP.find(x=>x&&x.id===id&&x.x!=null);if(n&&distW(n)<=NEAR_FAM)npc=n;else phone=true;name=whoW(it.cue.who)}
    else{const n=NP.filter(x=>x&&x.x!=null&&x.id!=="boone"&&distW(x)<=NEAR_NPC).sort((a,b)=>distW(a)-distW(b))[0];if(!n)continue;npc=n;name={es:n.n,en:n.n}}
    showW(it,npc,phone,name);return true}
  return false}
function showW(it,npc,phone,name){dropW(true);const el=document.createElement("div");el.id="w128card";el.className="w128card hz-nogl";
  W128.inv={it,npc:npc?npc.id:null,phone,name,age:0,open:false,pick:null,hi:0,eye:false,t0:null,el};
  renderW();document.body.appendChild(el);playW([it.line])}
/* every action is its own <button> (the card itself is not a click target) */
function wireW(I){const el=I.el,it=I.it;try{if(!el.querySelectorAll)return;el.querySelectorAll("button[data-w128],button[data-w128o]").forEach(t=>t.onclick=()=>{if(W128.inv!==I)return;
    if(t.hasAttribute("data-w128o"))return pickW(+t.getAttribute("data-w128o"));const a=t.getAttribute("data-w128");
    if(a==="open")openW();else if(a==="x")dropW();else if(a==="play")playW([it.line]);else if(a==="rc")playW([it.recast]);else if(a==="eye"){I.eye=true;renderW()}})}catch(_){}}
function renderW(){const I=W128.inv;if(!I)return;try{renderW0(I)}finally{wireW(I)}}
function renderW0(I){const it=I.it,el=I.el,heard=it.mode==="heard",A=gW(0),B=gW(1);
  const hd=`<div class="w128hd">🔁 Repaso en la calle<span class="hz-gl" data-l96="1">Street review</span></div>`;
  const msg=`<div class="w128msg">${I.phone?"📱 "+escW(I.name.es)+" te mandó un audio.":"💬 "+escW(I.name.es)+" te dice algo."}<span class="hz-gl" data-l96="1">${I.phone?escW(I.name.en)+" sent you a voice note.":escW(I.name.en)+" says something to you."}</span></div>`;
  if(!I.open){el.setAttribute("role","status");el.setAttribute("aria-live","polite");
    el.innerHTML=hd+msg+`<div class="w128row"><button type="button" class="w128b w128go" data-w128="open">${A} Contestar<span class="hz-gl" data-l96="1">Answer</span></button>`+
      `<button type="button" class="w128b" data-w128="play" aria-label="Escuchar otra vez · Play again">🔊</button>`+
      `<button type="button" class="w128b" data-w128="x" aria-label="Ahora no · Close">${B} Ahora no<span class="hz-gl" data-l96="1">Not now</span></button></div>`;return}
  el.setAttribute("role","group");el.removeAttribute("aria-live");el.setAttribute("aria-label","Repaso en la calle");
  if(I.pick==null){el.innerHTML=hd+msg+`<div class="w128q">${heard?"¿Qué oíste?":"¿Qué le contestas?"}<span class="hz-gl" data-l96="1">${heard?"What did you hear?":"What do you answer?"}</span></div>`+
      (I.eye?`<div class="w128line" lang="es">«${escW(dispW(it.line))}»</div>`:"")+
      hintW([["DP","elige"],[0,"contesta"],[1,"cerrar"]])+`<div class="w128opts">${it.opts.map((o,i)=>`<button type="button" class="w128o${i===I.hi?" on":""}" data-w128o="${i}" lang="es"><span class="k">${i+1}</span>${escW(o.t)}</button>`).join("")}</div>`+
      `<div class="w128row"><button type="button" class="w128b" data-w128="play">🔊 Otra vez<span class="hz-gl" data-l96="1">Play again</span></button>`+
      (I.eye?"":`<button type="button" class="w128b" data-w128="eye">👁 Ver texto<span class="hz-gl" data-l96="1">Show the words</span></button>`)+
      `<button type="button" class="w128b" data-w128="x" aria-label="Cerrar · Close">${B} Cerrar<span class="hz-gl" data-l96="1">Close</span></button></div>`;return}
  const ok=!!it.opts[I.pick].ok,cn=it.cue?whoW(it.cue.who):null;
  el.innerHTML=hd+`<div class="w128res">${ok?"✅ ¡Eso es!":"Así se dice:"}</div>`+
    (it.cue?`<div class="w128small"><b>${escW(cn.es)}:</b> <span lang="es">«${escW(dispW(it.cue.es))}»</span>${it.cue.en?`<span class="w128en">${escW(it.cue.en)}</span>`:""}</div>`:"")+
    `<div class="w128ans" lang="es">«${escW(it.right)}»${it.recast?` <button type="button" class="w128b" data-w128="rc" aria-label="Escuchar · Listen">🔊</button>`:""}</div>`+
    (it.en?`<span class="w128en">${escW(it.en)}</span>`:"")+
    (ok?"":`<div class="w128small">Te va a salir otra vez en tu 🔁 Repaso. No pasa nada.<span class="hz-gl" data-l96="1">It comes back in your Repaso. No harm done.</span></div>`)+
    `<div class="w128small">+2 XP</div><div class="w128row"><button type="button" class="w128b w128go" data-w128="x">${A} Seguir<span class="hz-gl" data-l96="1">Continue</span></button></div>`}
function openW(){const I=W128.inv;if(!I||I.open)return;I.open=true;I.hi=0;I.t0=Date.now();renderW()}
function moveW(d){const I=W128.inv;if(!I||!I.open||I.pick!=null)return;const n=I.it.opts.length;I.hi=(I.hi+d+n)%n;renderW()}
function pickW(i){const I=W128.inv;if(!I||!I.open||I.pick!=null)return;const o=I.it.opts[i];if(!o)return;I.pick=i;const ok=!!o.ok;
  repW(I.it,ok,I.eye?"help":"audio",I.t0?Date.now()-I.t0:null);
  try{gainXP(2)}catch(_){}try{ok?sfx.ok(1):sfx.tap()}catch(_){}renderW();if(I.it.recast)setTimeout(()=>{if(W128.inv===I)playW([I.it.recast])},250)}
function dropW(quiet){const I=W128.inv;if(!I)return;W128.inv=null;W128.swallow=nowW()+300;try{I.el.remove()}catch(_){}}
function fadeW(){const I=W128.inv;if(!I)return;W128.inv=null;try{I.el.classList.add("w128fade");setTimeout(()=>{try{I.el.remove()}catch(_){}},600)}catch(_){}}
function drawW(cx,camX,camY,s,T,I){if(!I.npc||!cx||typeof NPCS==="undefined")return;const n=NPCS.find(x=>x&&x.id===I.npc);if(!n)return;
  const x=(n.x*T-camX+8)*s,y=(n.y*T-camY+8)*s,W=cx.canvas.width,H=cx.canvas.height;if(!(x>0&&x<W&&y>0&&y<H))return;
  cx.save();cx.textAlign="center";cx.font=`${Math.max(14,Math.round(10*s))}px sans-serif`;cx.fillText("💬",x,y-16*s+Math.sin(nowW()/200)*2*s);cx.restore()}
/* the map's own frame hook: play time only counts while the world is calm, and each frame adds at most 250 ms */
function frameW(cx,camX,camY,s,T){const t=nowW(),dt=W128.lastF==null?0:Math.min(250,Math.max(0,t-W128.lastF));W128.lastF=t;
  const calm=calmW(),I=W128.inv;
  if(I){if(!calm)return;I.age+=dt;if(!I.open&&I.age>INVITE_MS)fadeW();else drawW(cx,camX,camY,s,T,I);return}
  if(!calm)return;W128.play+=dt;if(W128.play<EVERY_MS||t<W128.nextTry)return;W128.nextTry=t+4000;
  if(typeof P==="undefined"||!P||!P.moving)return;
  if(chatW())W128.play=0}
const padAW=()=>{try{const p=window.HZpadM;return !!(p&&p.buttons&&p.buttons[0]&&p.buttons[0].pressed)}catch(_){return false}};
function padW(){try{requestAnimationFrame(padW)}catch(_){return}
  try{if(W128.inv&&!calmW())dropW(true);const p=window.HZpadM;const pr=i=>!!(p&&p.buttons&&p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5));
    const cur=[];for(let i=0;i<16;i++)cur[i]=pr(i);const ay=p&&p.axes?p.axes[1]||0:0,sv=ay<-.6?-1:ay>.6?1:0;
    const dn=i=>cur[i]&&!W128.padPrev[i],sd=sv!==W128.stick&&sv!==0;W128.padPrev=cur;W128.stick=sv;
    const I=W128.inv;if(!I)return;
    if(!I.open){if(dn(0))openW();else if(dn(1))dropW()}
    else if(I.pick==null){if(dn(12)||(sd&&sv<0))moveW(-1);else if(dn(13)||(sd&&sv>0))moveW(1);else if(dn(0))pickW(I.hi);else if(dn(1))dropW()}
    else if(dn(0)||dn(1))dropW()}catch(e){}}
function keyW(e){const I=W128.inv;if(!I)return;const k=e.key,ent=k==="Enter"||k===" "||k==="z"||k==="Z",esc=k==="Escape"||k==="Backspace";let used=true;
  if(!I.open){if(ent)openW();else if(esc)dropW();else used=false}
  else if(I.pick==null){if(k==="ArrowUp"||k==="w"||k==="W")moveW(-1);else if(k==="ArrowDown"||k==="s"||k==="S")moveW(1);
    else if(k==="ArrowLeft"||k==="ArrowRight"||k==="a"||k==="A"||k==="d"||k==="D"){}else if(/^[1-3]$/.test(k))pickW(+k-1);else if(ent)pickW(I.hi);else if(esc)dropW();else used=false}
  else{if(ent||esc)dropW();else if(/^Arrow/.test(k)){}else used=false}
  if(used){e.preventDefault();e.stopImmediatePropagation()}}
function installMapW(){
  {const m0=window.HZmap112;window.HZmap112=function(cx,camX,camY,s,t,T){if(m0)try{m0.apply(this,arguments)}catch(_){}try{frameW(cx,camX,camY,s,T)}catch(_){}}}
  /* Ⓐ on the pad and a tap on the map centre call interact(): while the card is up they open it (the pad's A is read in padW) */
  if(typeof interact==="function"&&!interact.__w128){const f=interact;interact=function(){
      if(W128.inv||nowW()<W128.swallow){if(W128.inv&&!W128.inv.open&&!padAW())openW();return}return f.apply(this,arguments)};interact.__w128=1}
  /* while the options are open the d-pad picks an option, it does not walk */
  if(typeof tryMove==="function"&&!tryMove.__w128){const f=tryMove;tryMove=function(){if(W128.inv&&W128.inv.open)return;return f.apply(this,arguments)};tryMove.__w128=1}
  try{addEventListener("keydown",keyW,true)}catch(_){}
  try{requestAnimationFrame(padW)}catch(_){}}

/* ---------- style: Deck-size text (12 px minimum), 44 px touch targets, wood-panel colours ---------- */
function cssW(){if(document.getElementById("w128css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="w128css">
#w128card{position:fixed;left:50%;bottom:calc(76px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(92vw,420px);z-index:45;isolation:isolate;
 background:rgba(42,29,20,.96);color:#f3e6cc;border:2px solid #e9b23c;border-radius:8px;padding:10px 12px;font:14px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.35);transition:opacity .5s ease}
#w128card.w128fade{opacity:0}
#w128card .hz-gl,#w128card .w128en,.w128rc .w128en,.w128bar .hz-gl,.w128tag .hz-gl{font-size:12px!important}
.w128hd{font-weight:700;color:#e9b23c;font-size:13px;margin-bottom:4px}
.w128msg,.w128q{font-size:14px;margin-top:2px}.w128q{font-weight:700;margin-top:6px}
.w128row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.w128b{min-height:44px;min-width:44px;padding:6px 12px;font-size:14px;border-radius:6px;border:2px solid #8a6a3c;background:#3a2a1c;color:#f3e6cc;cursor:pointer}
.w128go{border-color:#e9b23c;background:#e9b23c;color:#2a1700;font-weight:700}
.w128opts{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.w128o{min-height:44px;text-align:left;padding:8px 10px;font-size:15px;border-radius:6px;border:2px solid #8a6a3c;background:#3a2a1c;color:#f3e6cc;cursor:pointer}
.w128o.on,.w128o:focus-visible,.w128b:focus-visible{border-color:#e9b23c;outline:2px solid #e9b23c;outline-offset:1px}
.w128o .k{display:inline-block;min-width:1.4em;color:#e9b23c;font-weight:700}
body:not([data-input=pad]) .w128pad{display:none!important}body[data-input=pad] .w128kb{display:none!important}
body[data-input=pad] .w128o .k{display:none}
.w128hint{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:13px;opacity:.9;margin-top:4px;width:100%}.w128hint span{display:inline-flex;gap:4px;align-items:center}
.w128bar .hz-b,.w128rc .hz-b{margin-left:4px}
.w128res{font-weight:700;font-size:15px}.w128ans{font-size:16px;font-weight:700;margin-top:4px}.w128small{font-size:13px;margin-top:4px}
.w128en{display:block;font-size:12px;opacity:.8;font-weight:400}.w128line{font-size:15px;margin-top:4px}
.w128tag{display:inline-block;align-self:flex-start;font-size:12px;font-weight:700;padding:2px 8px;border-radius:10px;border:1px solid var(--sky,#6cc3e6);color:var(--sky,#6cc3e6)}
.w128bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:13px}.w128bar .w128line{width:100%}
.w128rc{margin-top:8px;padding-top:6px;border-top:1px dashed currentColor}
@media (prefers-reduced-motion:reduce){#w128card{transition:none}}
</style>`)}

try{cssW()}catch(_){}
try{installBattleW()}catch(e){console.warn("w128 battle",e)}
try{installMapW()}catch(e){console.warn("w128 map",e)}
window.HZw128={due:n=>dueW(n||4,{}),item:mkW};
window.HZw128_test={W128,mkW,dueW,idxW,repW,qOfW,injectW,promptW,chatW,showW,openW,pickW,moveW,dropW,frameW,keyW,calmW,whoW,
  consts:{INVITE_MS,EVERY_MS,COOL_MS,MISS_XP}};
})();
