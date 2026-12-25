/* cr170a runtime (s170, creature core phase 1). Brief: out/briefs/creature170.md; plain version: reports/Creature core design (s170).md;
   formulas: out/briefs/oss170.md. Data: data/creatures170.json, injected before this script as window.CR170DATA by tools/cr170a.js.
   One shared scope: every top-level name ends in 170a. No unseeded chance (a seeded mulberry32 drives spawns, wobbles and the wild AI),
   no timers for the player, nothing leaves the page.

   Phase 1: one route (El monte de La Popa), 6 creatures (Tucán, Cangrejo, Tití as the starter choice; Falso Amigo, Tilde Perdida,
   Trancón), Invitar = catch with the odds shown before the throw. s172: ONE partner («Tu llave») fights; the rest live in the corral,
   swap freely outside fights, all share fight experience; each creature has a kit (Frase by type, Truco, Rasgo, Firma at form 2/3,
   statuses enredado / picado); trainer fights telegraph their types and let you pick the partner first. (The old Cadena / Mismo parche are off.)
   evolution by level AND the escalera mark of the creature's step, El Pelao as fight 5, Seño Yolanda's Reto.

   Reused, not rewritten: SPECIES / SKILL / drawMonster (duende sprites, trucos), st.dex + st.pxp + dexLv (creature levels), the one
   Vida + Escudo rule (HZag163a, HZdmg163a, HZmiss164a, HZtake163a), the escalera (HZescalera.mark / next, HZstep169f, HZesc91.ixFull
   for step items, HZesc91.stat fallback), HZbr90.ans (every graded pick), record() (the learning record), makeQ (the item builder),
   HZfx166b.pool (chapter-0 fill on fresh saves), HZplaySeq + HZvoiced (recorded clips only), «Ofrecer un tinto» ($5), fx129p's
   ¿Hablamos? pattern (audio first, Y shows the words, 3 Spanish replies), TZ72.BARK.A.ok (voiced barks), confetti, sfx, popText.
   fx129p's peso theft is cut at build time (tools/cr170a.js). Old wild fights run unchanged until the save picks a starter.

   API: window.HZcr170 = {open, route, team(tab), dex, starter, fight(kind), state, core}. Pure core: window.CR170core
   (cr170step = step170a and the formula helpers) works without a page (tools/cr170a_test.js runs it in a vm). */
(function(){
"use strict";
const W170a=typeof window!=="undefined"?window:globalThis;
if(W170a.HZcr170a)return;
const D170a=W170a.CR170DATA||{species:[],types:[],fit:{},catch_base:{},routes:{},trainers:{},combos:[],ui:{}};
const SPX170a={};(D170a.species||[]).forEach(s=>{SPX170a[s.id]=s});

/* ===================================== pure core (no page, no st) ===================================== */
function rng170a(seed){let a=(seed>>>0)||1;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const FV170a={h:.5,"1":1,"2":2};
function fit170a(a,d){const T=D170a.types||[],r=(D170a.fit||{})[a],j=T.indexOf(d);if(typeof r!=="string"||j<0)return 1;return FV170a[r[j]]||1}
const RM170a=Object.assign({natural:1.6,stiff:1.2,wrong:.7},D170a.reply_mult||{});
/* s172: each creature's kit (its data kit, else its type's default) and its rarity power (C < U < R < E < L) */
const TIERP170a=Object.assign({C:1,U:1.1,R:1.2,E:1.3,L:1.4},D170a.tier_pow||{});
function kit170a(id){const s=SPX170a[id]||{},k=s.kit||(D170a.kit_default||{})[s.type]||{};return{trait:k.trait||"",fx:k.fx||"pic",sig:k.sig_n||["Firma",""]}}
/* catch odds [oss §1]: o = {r, hp, max, reply, marks (step + 2 neighbours), ear, tinto, fails} */
function catchP170a(o){const base=(D170a.catch_base||{})[o.r]||.3;const mast=Math.min(1.25,1+.05*Math.max(0,o.marks|0));
  const hurt=o.max>0?1-Math.max(0,Math.min(o.max,o.hp))/o.max:0;
  const p=base*(1+.8*hurt)*(RM170a[o.reply]||1)*mast+(o.ear?.1:0)+(o.tinto?.1:0)+((o.fails|0)>=2?.15:0);
  return Math.max(.05,Math.min(.95,p))}
const pips170a=p=>Math.max(0,Math.min(5,Math.round(p*5)));
/* three wobbles, each passes with p^(1/3): the real odds stay p */
function wobble170a(p,rng){const q=Math.pow(p,1/3);let n=0;for(let i=0;i<3;i++){if(rng()<q)n++;else break}return{n,ok:n===3}}
const CAP170a=[4,7,10];
const capLv170a=f=>CAP170a[Math.max(1,Math.min(3,f|0||1))-1];
/* evolution: a level AND the escalera mark of the creature's step; the form never goes down */
function formOf170a(f0,lv,mark){const f=1+((lv>=4&&mark>=2)?1:0)+((lv>=7&&mark>=3)?1:0);return Math.max(f0|0||1,f)}
/* pxp after a win [oss §6]: the lead +1; the bench +1 on every 2nd win (integer half share); below the route floor +1 extra on every 2nd win */
function gains170a(team,lead,half,floor,lvs){const add={},h=Object.assign({},half||{});
  (team||[]).forEach(id=>{let g=0;if(id===lead)g=1;else{h[id]=(h[id]|0)?0:1;if(!h[id])g=1}
    if(((lvs||{})[id]|0)<floor){const k="c:"+id;h[k]=(h[k]|0)?0:1;if(!h[k])g++}
    add[id]=g});
  return{add,half:h}}
/* spawn gate: step <= next + 1, or already seen; then a pick by weight and a level inside the row's band */
function spawnable170a(route,next,seen){return(route.table||[]).filter(r=>{const s=SPX170a[r.sp];return !!s&&s.live!==false&&s.catch!==false&&((s.step|0)<=(next|0)+1||!!(seen&&seen[r.sp]))})}
function spawn170a(route,next,seen,rng){const T=spawnable170a(route,next,seen);if(!T.length)return null;
  const tot=T.reduce((a,r)=>a+r.w,0);let x=rng()*tot,row=T[T.length-1];for(const r of T){if((x-=r.w)<0){row=r;break}}
  return{sp:row.sp,lv:row.lv[0]+Math.floor(rng()*(row.lv[1]-row.lv[0]+1))}}
const repel170a=(wildLv,leadLv,form3,on)=>wildLv<leadLv-3||!!(form3&&on);
const foeMax170a=(lv,s)=>Math.round((16+5*(lv|0))*(s&&s.twist==="Trancón"?1.25:1));
/* s172: one partner. Its kit rides along: pow (rarity), trait (passive), sig (its Firma effect, from form 2; x2 once, x2.5 twice at form 3) */
function battle170a(o){const S=battle0170a(Object.assign({},o,{team:(o.team||[]).slice(0,1)}));if(S.team[0]&&S.team[0].trait==="coraza")S.shield=true;return S}
function battle0170a(o){
  const mem=m=>{const s=SPX170a[m.id]||{},k=kit170a(m.id),f=m.form|0||1;return{id:m.id,lv:m.lv|0||1,form:f,type:m.type||s.type,fam:s.fam,step:s.step|0||1,skill:m.skill||s.skill||"remove1",uses:m.uses|0||1,used:0,
    pow:TIERP170a[s.r]||1,trait:k.trait,sig:f>=2?k.fx:null,sigMult:f>=3?2.5:2,sigUses:f>=3?2:1,sigUsed:0}};
  return{v:1,mode:o.mode||"wild",kind:o.kind||o.mode||"wild",title:o.title||"",who:o.who||"",team:(o.team||[]).map(mem),lead:0,
    foes:(o.foes||[]).map(f=>{const s=SPX170a[f.id]||{};const mx=foeMax170a(f.lv,s);return{id:f.id,lv:f.lv|0||1,form:f.form|0||1,type:s.type,fam:s.fam,hp:mx,max:mx,truco:true,swapped:false,guard:0,tan:0,pic:0,lastAct:null}}),
    f:0,phase:"choose",hp:o.hp|0,mh:o.mh|0||27,esc:o.esc|0,D:o.D|0||4,base:o.base|0||11,od:0,odMax:o.odMax|0||5,shield:false,x3:false,
    chain:[],last:[],free:false,telegraph:null,nextFoe:null,q:null,removed:[],pick:null,lastOk:null,ev:[],turn:0,right:0,wrong:0,parcheAt:-1,
    catch:{fails:0,tinto:false},invite:null,p:0,streak:0}}
const clone170a=S=>JSON.parse(JSON.stringify(S));
/* the pure HP rule (same arithmetic as fx164a's HZmiss164a / fx163a's HZtake163a); the page passes an env that calls those */
const ENV0170a={miss(S){let d=S.D;if(S.shield){S.shield=false;S.esc+=S.D}const a=Math.min(S.esc,d);S.esc-=a;d-=a;S.hp=Math.max(0,S.hp-d);return{d,soak:a}},
  half(S,d){const a=Math.min(S.esc,d);S.esc-=a;d-=a;S.hp=Math.max(0,S.hp-d);return{d,soak:a}},
  heal(S,n){const h0=S.hp;S.hp=Math.min(S.mh,S.hp+n);return S.hp-h0}};
function truco170a(S,m,q,rng,env){const k=m.skill;
  const cross=n=>{const w=q.opts.map((o,i)=>o.ok||S.removed.includes(i)?-1:i).filter(i=>i>=0);for(let j=0;j<n&&w.length>1;j++){const i=Math.floor(rng()*w.length);S.removed.push(w.splice(i,1)[0])}};
  if(k==="remove2")cross(2);else if(k==="shield"||k==="mist")S.shield=true;else if(k==="heal")S.ev.push({t:"heal",n:env.heal(S,10+2*m.lv)});
  else if(k==="freeze"||k==="scavenge"||k==="midas")S.ev.push({t:"heal",n:env.heal(S,5)});else if(k==="overdrive")S.od=S.odMax;else if(k==="triplebite")S.x3=true;
  else cross(m.lv>=5?2:1)}
function combos170a(S){const c=S.chain,n=c.length;
  if(n>=3){const a=c.slice(-3);if(new Set(a).size===3){S.od=S.odMax;S.ev.push({t:"combo",id:"cadena"});S.chain=[];return}}
  if(n>=2){const a=c[n-2],b=c[n-1];if(a!==b&&S.team[a]&&S.team[b]&&S.team[a].type===S.team[b].type&&S.parcheAt!==S.turn){S.esc+=S.D;S.parcheAt=S.turn;S.ev.push({t:"combo",id:"parche"})}}}
/* trainer AI [oss §5]: score = expDmg x fit + 50 x canKO + 15 x trucoUnused - 10 x repeat. It reads only S, never the next question. */
function ai170a(S){const F=S.foes[S.f],m=S.team[S.lead],ff=fit170a(F.type,m.type),ko=S.D*ff>=S.hp+S.esc?1:0;
  return[{a:"hit",s:S.D*ff+50*ko-(F.lastAct==="hit"?10:0)},{a:"truco",s:F.truco?15-(F.lastAct==="truco"?10:0):-99}].sort((x,y)=>y.s-x.s)}
function foeTurn170a(S,rng){const F=S.foes[S.f];if(!F||F.hp<=0)return;const m=S.team[S.lead];
  /* a leader / the rival swaps once per creature when your lead fits it and a teammate of theirs doesn't, telegraphed one turn ahead */
  if(S.mode==="trainer"&&!S.telegraph&&!F.swapped&&fit170a(m.type,F.type)===2){const j=S.foes.findIndex((x,i)=>i!==S.f&&x.hp>0&&!x.swapped&&fit170a(m.type,x.type)<2);
    if(j>=0){S.telegraph={to:j};S.ev.push({t:"telegraph",to:j});F.lastAct="swap";return}}
  const sc=ai170a(S);let act;
  if(S.mode==="trainer")act=sc[0].a;else{const a=Math.max(.001,sc[0].s),b=Math.max(.001,sc[1].s);act=rng()*(a+b)<a?sc[0].a:sc[1].a}
  if(act==="truco"&&F.truco){F.truco=false;F.guard=1;S.ev.push({t:"foetruco",i:S.f})}
  F.lastAct=act}
/* cr170step(S, input, rng, env) -> S'. inputs: {t:"frase",q} {t:"truco",q} {t:"firma",q} {t:"pick",k} {t:"next"} ({t:"relevo"} is gone: one partner)
   {t:"invitar",line,opts,marks} {t:"eye"} {t:"reply",k,heard} {t:"tinto"} {t:"throw"} {t:"back"} {t:"run"} */
function step170a(S0,inp,rng,env){const S=clone170a(S0);env=env||ENV0170a;rng=rng||rng170a(1);S.ev=[];const t=inp&&inp.t;
  const foe=()=>S.foes[S.f],me=()=>S.team[S.lead];
  const doSwap=()=>{const T=S.telegraph;S.telegraph=null;if(T&&S.foes[T.to]&&S.foes[T.to].hp>0){const fr=S.f;S.foes[fr].swapped=true;S.f=T.to;S.foes[S.f].swapped=true;S.ev.push({t:"foeswap",from:fr,to:S.f})}};
  const ask=q=>{S.q=q;S.pick=null;S.phase="ask";S.free=false};
  switch(t){
  case"frase":if(S.phase!=="choose"||!inp.q)return S0;doSwap();S.removed=[];ask(inp.q);S.act="frase";return S;
  case"truco":{if(S.phase!=="choose"||!inp.q)return S0;const m=me();if(m.used>=m.uses)return S0;doSwap();m.used++;S.removed=[];S.q=inp.q;truco170a(S,m,inp.q,rng,env);ask(inp.q);S.act="truco";S.ev.push({t:"truco",k:m.skill});return S}
  case"relevo":return S0;   /* s172: one partner, no swaps inside a fight */
  case"firma":{if(S.phase!=="choose"||!inp.q)return S0;const m=me();if(!m.sig||m.sigUsed>=m.sigUses)return S0;doSwap();m.sigUsed++;S.removed=[];ask(inp.q);S.act="firma";S.ev.push({t:"firma"});return S}
  case"pick":{if(S.phase!=="ask"||!S.q)return S0;const k=inp.k|0,o=S.q.opts[k];if(!o||S.removed.includes(k))return S0;
    S.pick=k;const ok=!!o.ok;S.lastOk=ok;S.turn++;const m=me(),F=foe(),fir=S.act==="firma";
    /* statuses on the foe count down one per answer: picado = your hits +3, enredado = its next hit does half */
    const picOn=F.pic>0,tanOn=F.tan>0;if(F.pic>0)F.pic--;if(F.tan>0)F.tan--;
    if(ok){S.right++;S.streak=(S.streak|0)+1;const fm=fit170a(m.type,F.type);let mult=fm*(1+.05*(m.lv-1))*(m.pow||1),od=false;
      if(fir)mult*=m.sigMult||2;
      if(S.od>=S.odMax){mult*=3;S.od=0;od=true}else if(S.x3){mult*=3;S.x3=false}
      if(F.guard){if(m.trait!=="terco"&&!(fir&&m.sig==="pierce"))mult*=.5;F.guard=0}
      const dmg=Math.max(1,Math.round(S.base*mult))+(picOn?3:0);F.hp=Math.max(0,F.hp-dmg);if(!od)S.od=Math.min(S.odMax,S.od+1+(m.trait==="racha"?1:0));
      S.chain.push(S.lead);S.last.push({by:S.lead,ok:true,fam:m.fam,type:m.type});S.ev.push({t:"hit",dmg,fit:fm,od,firma:fir,pic:picOn});
      if(m.trait==="picante"){F.pic=Math.max(F.pic,2);S.ev.push({t:"status",k:"pic",n:F.pic})}
      if(m.trait==="pegajoso"){F.tan=Math.max(F.tan,2);S.ev.push({t:"status",k:"tan",n:F.tan})}
      if(m.trait==="curita"&&S.streak%2===0)S.ev.push({t:"heal",n:env.heal(S,2)});
      if(fir){const x=m.sig;if(x==="od")S.od=S.odMax;else if(x==="tan"){F.tan=3;S.ev.push({t:"status",k:"tan",n:3})}else if(x==="pic"){F.pic=3;S.ev.push({t:"status",k:"pic",n:3})}else if(x==="heal")S.ev.push({t:"heal",n:env.heal(S,6)})}
      S.free=false}
    else{S.wrong++;S.streak=0;const r=env.miss(S);if(tanOn&&r.d>0){const back=Math.floor(r.d/2);if(back){env.heal(S,back);r.d-=back}}S.ev.push({t:"miss",d:r.d,soak:r.soak,tan:tanOn});S.chain=[];S.last.push({by:S.lead,ok:false,fam:m.fam,type:m.type});S.free=false}
    S.act=null;if(S.last.length>6)S.last=S.last.slice(-6);
    if(S.hp<=0){S.phase="lose";return S}
    if(F.hp<=0){S.ev.push({t:"down",i:S.f});S.telegraph=null;const nx=S.foes.findIndex((x,i)=>i!==S.f&&x.hp>0);if(nx<0){S.phase="win";return S}S.nextFoe=nx;S.phase="resolve";return S}
    foeTurn170a(S,rng);S.phase="resolve";return S}
  case"next":if(S.phase!=="resolve")return S0;if(S.nextFoe!=null){S.f=S.nextFoe;S.nextFoe=null;S.ev.push({t:"foein",i:S.f})}S.q=null;S.pick=null;S.removed=[];S.phase="choose";return S;
  case"invitar":if(S.mode!=="wild"||S.phase!=="choose"||!inp.line||!Array.isArray(inp.opts))return S0;S.invite={line:inp.line,opts:inp.opts,marks:inp.marks|0,pick:null,eye:false,ear:false,reply:null};S.phase="invite";S.free=false;return S;
  case"eye":if(S.phase!=="invite"||!S.invite)return S0;S.invite.eye=true;return S;
  case"reply":{if(S.phase!=="invite"||!S.invite||S.invite.pick!=null)return S0;const I=S.invite,o=I.opts[inp.k|0];if(!o)return S0;I.pick=inp.k|0;I.reply=o.q;I.ear=!!inp.heard&&!I.eye;
    if(o.q==="wrong"){S.wrong++;const r=env.miss(S);S.ev.push({t:"miss",d:r.d,soak:r.soak});S.chain=[];if(S.hp<=0){S.phase="lose";return S}}else S.right++;
    S.phase="odds";S.p=pOf170a(S);return S}
  case"tinto":if((S.phase!=="odds"&&S.phase!=="invite")||S.catch.tinto)return S0;S.catch.tinto=true;S.ev.push({t:"pay",n:5});if(S.phase==="odds")S.p=pOf170a(S);return S;
  case"throw":{if(S.phase!=="odds")return S0;const w=wobble170a(S.p,rng);S.ev.push({t:"wobble",n:w.n,ok:w.ok});if(w.ok){S.phase="caught";return S}S.catch.fails++;S.phase=S.catch.fails>=3?"flee":"stay";return S}
  case"back":if(S.phase!=="stay")return S0;S.phase="choose";S.invite=null;return S;
  case"run":if(S.mode!=="wild"||["choose","resolve","stay"].indexOf(S.phase)<0)return S0;S.phase="ran";return S}
  return S0}
function pOf170a(S){const F=S.foes[S.f],s=SPX170a[F.id]||{},I=S.invite||{};return catchP170a({r:s.r,hp:F.hp,max:F.max,reply:I.reply,marks:I.marks,ear:I.ear,tinto:S.catch.tinto,fails:S.catch.fails})}
const CORE170a={rng:rng170a,fit:fit170a,catchP:catchP170a,pips:pips170a,wobble:wobble170a,capLv:capLv170a,formOf:formOf170a,gains:gains170a,
  spawnable:spawnable170a,spawn:spawn170a,repel:repel170a,foeMax:foeMax170a,battle:battle170a,step:step170a,kit:kit170a,tier:TIERP170a,ai:ai170a,env0:ENV0170a,data:D170a,sp:SPX170a};
W170a.CR170core=CORE170a;W170a.cr170step=step170a;
if(typeof document==="undefined"||!document.getElementById){W170a.HZcr170a=1;return}

/* ===================================== the page ===================================== */
const E170a=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const gl170a=en=>`<span class="en154 cren">${E170a(en)}</span>`;
const UI170a=k=>(D170a.ui||{})[k]||[k,""];
const TY170a=t=>(D170a.type_ui||{})[t]||[t,t];
const ROUTE170a=()=>(D170a.routes||{}).monte_popa||{table:[],lv:[2,5]};
const has170a=f=>{try{return typeof f==="function"}catch(_){return false}};
const rm170a=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){return false}};
const sfx170a=k=>{try{if(typeof sfx!=="undefined"&&sfx&&typeof sfx[k]==="function")sfx[k](1)}catch(_){}};
const tone170a=(f,d)=>{try{if(typeof tone==="function")tone(f,d)}catch(_){}};
const pop170a=(t,c)=>{try{popText(t,c)}catch(_){}};
const toast170a=t=>{try{toast(t)}catch(_){}};
const save170a=()=>{try{save()}catch(_){}};
const view170a=()=>document.getElementById("view");
const today170a=()=>{try{return today()}catch(_){const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}};
/* the voice-map key for a line: exact, or without a final period (the advisor added periods to lines that were recorded without one) */
const vk170a=t=>{const k=String(t==null?"":t).trim();if(!k)return null;try{if(W170a.HZvoiced){if(W170a.HZvoiced(k))return k;const k2=k.replace(/\.$/,"");if(k2!==k&&W170a.HZvoiced(k2))return k2}}catch(_){}return null};
const voiced170a=t=>!!vk170a(t);
/* recorded clips first (the voice map); a line with no clip plays its v170 clip: the copy embedded at build time (window.CR170CLIPS, a data: URI,
   so the standalone HTML plays it), else audio/v170/<file> next to the page; with neither it stays text */
const V170a=D170a.v170||{},vf170a={};
function playFile170a(t){const k=String(t||"").trim(),f=V170a[k];if(!f||k[0]==="_")return false;try{if(st.prog&&st.prog.voice===false)return false}catch(_){}if(vf170a[f]===0)return false;
  const em=(W170a.CR170CLIPS||{})[f];const miss=()=>{vf170a[f]=0;if(NEEDS170a.indexOf(k)<0)NEEDS170a.push(k)};
  const go=(src,fb)=>{const a=new Audio(src);a.onerror=fb;const p=a.play();if(p&&p.catch)p.catch(()=>{})};
  try{go(em||("audio/v170/"+f),em?()=>{try{go("audio/v170/"+f,miss)}catch(_){miss()}}:miss)}catch(_){return false}return true}
/* a line recorded for this slice (v170, embedded) wins over an older clip of the same words */
const play170a=t=>{if(clip170a(t)&&playFile170a(t))return true;const vk=vk170a(t);if(vk&&has170a(W170a.HZplaySeq)){try{if(W170a.HZplaySeq([vk])!==false)return true}catch(_){}}return playFile170a(t)};
const clip170a=k=>{const f=V170a[String(k||"").trim()];return !!(f&&typeof (W170a.CR170CLIPS||{})[f]==="string"&&/^data:audio\/mpeg;base64,/.test(W170a.CR170CLIPS[f]))};
/* lines this slice shows with no recorded clip (text only; see the report's «needs recording») */
const NEEDS170a=[];

/* ---------- the save: st.cr170 (versioned) ---------- */
function sv170a(){if(typeof st==="undefined"||!st)return null;const s=st.cr170||(st.cr170={v:1,starter:null,team:[],own:{},seen:{},routes:{},beaten:{},half:{},seq:0,repel:false,afilado:{}});
  s.team=Array.isArray(s.team)?s.team.filter(id=>SPX170a[id]):[];s.own=s.own||{};s.seen=s.seen||{};s.routes=s.routes||{};s.beaten=s.beaten||{};s.half=s.half||{};s.afilado=s.afilado||{};
  s.routes.monte_popa=s.routes.monte_popa||{best:0,cleared:false,n:0};s.seq=s.seq|0;
  /* s172: one partner. A v1 team of 3 migrates: its first slot becomes the partner, the others stay in the corral (s.own) */
  if(!s.partner||!SPX170a[s.partner]||!s.own[s.partner])s.partner=s.team.find(id=>s.own[id])||(s.starter&&s.own[s.starter]?s.starter:(Object.keys(s.own).find(id=>SPX170a[id])||null));
  s.team=s.partner?[s.partner]:[];return s}
function setPartner170a(id){const s=sv170a();if(!s||!SPX170a[id]||!s.own[id])return false;s.partner=id;s.team=[id];save170a();return true}
const started170a=()=>{try{return !!(typeof st!=="undefined"&&st&&st.cr170&&st.cr170.starter)}catch(_){return false}};
function seed170a(){const s=sv170a();s.seq=(s.seq|0)+1;let h=2166136261;for(const c of today170a()+":"+s.seq)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}

/* ---------- species index: duendes keep their SPECIES row; the three animals are added after the old 13 ---------- */
function idx170a(id){const s=SPX170a[id];if(!s||typeof SPECIES==="undefined")return -1;const nm=s.sp||s.forms[0];return SPECIES.findIndex(x=>x&&x.n===nm)}
const COL170a={tucan:"#F39C32",cangrejo:"#E2553F",titi:"#9A6A3A"};
function addSpecies170a(){try{if(typeof SPECIES==="undefined"||SPECIES.__cr170a)return;
  (D170a.starters||[]).forEach(id=>{const s=SPX170a[id];if(!s||idx170a(id)>=0)return;SPECIES.push({n:s.forms[0],r:s.r,col:COL170a[id]||"#A6B0CC",cr170:id});
    if(typeof SKILL!=="undefined"&&Array.isArray(SKILL)){const t=s.truco||["Truco",""];SKILL.push({k:s.skill||"remove1",n:t[0],d:t[1]})}});
  Object.defineProperty(SPECIES,"__cr170a",{value:1});
  /* old wild fights keep rolling the old 13 only */
  if(typeof rollSpecies==="function"&&!rollSpecies.__cr170a){const R0=rollSpecies;const R=function(){const extra=SPECIES.splice(13);try{return R0.apply(this,arguments)}finally{SPECIES.push(...extra)}};R.__cr170a=1;rollSpecies=R;W170a.rollSpecies=R}}catch(e){try{console.warn("cr170a species",e)}catch(_){}}}

/* ---------- levels, forms, marks ---------- */
function mark170a(step){try{const H=W170a.HZescalera;if(H&&typeof H.mark==="function"){const v=+H.mark(step);if(v>=0&&v<=3)return v|0}}catch(_){}
  try{const X=W170a.HZesc91;if(X&&typeof X.stat==="function"){const v=+X.stat(step-1);if(v>=0&&v<=3)return v|0}}catch(_){}return 0}
function next170a(){try{const H=W170a.HZescalera;if(H&&typeof H.next==="function"){const v=+H.next();if(v>=1)return v|0}}catch(_){}
  try{const X=W170a.HZesc91;if(X&&typeof X.next==="function"){const v=+X.next();if(v>=0)return(v|0)+1}}catch(_){}return 1}
const marks3170a=step=>mark170a(step)+(step>1?mark170a(step-1):0)+(step<40?mark170a(step+1):0);
function rawLv170a(id){const i=idx170a(id);if(i<0)return 1;try{return dexLv(i)}catch(_){return 1}}
function lv170a(id){const s=sv170a(),o=s&&s.own[id];return Math.min(rawLv170a(id),capLv170a(o?o.form:1))}
function form170a(id){const s=sv170a(),o=s&&s.own[id];return o?Math.max(1,o.form|0):1}
/* s172: an individual can carry its own type / form name (st.cr170.own[id].type / .fname, e.g. a branch form); the species row stays as is */
const indiv170a=id=>{try{const s=sv170a();return(s&&s.own[id])||null}catch(_){return null}};
const typeOf170a=id=>{const o=indiv170a(id);return(o&&o.type&&(D170a.types||[]).indexOf(o.type)>=0)?o.type:(SPX170a[id]||{}).type};
const fname170a=(id,f)=>{const s=SPX170a[id];if(!s)return id;const o=indiv170a(id);if(o&&o.fname&&(f|0||1)===(o.form|0||1))return String(o.fname);return s.forms[Math.max(0,Math.min(s.forms.length-1,(f||1)-1))]};
const fading170a=id=>{try{const s=SPX170a[id];return !!(W170a.HZstep169f&&HZstep169f(s.step).fading)}catch(_){return false}};
/* own a creature at level L (st.dex / st.pxp, keyed by the species index) */
function setLv170a(id,L){const i=idx170a(id);if(i<0)return;try{st.dex=st.dex||{};st.pxp=st.pxp||{};if(!st.dex[i])st.dex[i]=1;const b=1+Math.floor(((st.dex[i]||1)-1)/2);st.pxp[i]=Math.max(st.pxp[i]|0,3*Math.max(0,L-b))}catch(_){}}
function own170a(id,L){const s=sv170a();if(!s.own[id]){s.own[id]={caught:Date.now(),form:1,fails:0,variant:0};setLv170a(id,L);s.own[id].form=formOf170a(1,lv170a(id),mark170a(SPX170a[id].step));return true}
  s.own[id].variant=(s.own[id].variant|0)+1;return false}
/* evolution check: after a win and whenever the team screen opens. Returns [[id, oldForm, newForm]] */
function evoCheck170a(){const s=sv170a(),out=[];Object.keys(s.own).forEach(id=>{const sp=SPX170a[id];if(!sp)return;const o=s.own[id];let f=o.form|0||1;
    for(let k=0;k<2;k++){const f2=formOf170a(f,Math.min(rawLv170a(id),capLv170a(f)),mark170a(sp.step));if(f2>f)f=f2;else break}
    if(f>(o.form|0||1)){out.push([id,o.form|0||1,f]);o.form=f}});if(out.length)save170a();return out}
/* migration: fx129p's active partner + the next two recruits join the first team (after the starter) */
function migrate170a(){const s=sv170a();if(s.mig)return;s.mig=1;try{const P=W170a.HZpandilla129&&HZpandilla129.state&&HZpandilla129.state();if(!P||!Array.isArray(P.crew))return;
  const ids=[];const add=sp=>{const nm=(typeof SPECIES!=="undefined"&&SPECIES[sp])?SPECIES[sp].n:null;const d=(D170a.species||[]).find(x=>x.sp===nm&&x.catch!==false);if(d&&ids.indexOf(d.id)<0)ids.push(d.id)};
  const crew=P.crew.slice();const act=crew.find(m=>m&&P.act!=null&&(m.id===P.act||m.uid===P.act));if(act&&act.sp!=null)add(act.sp);crew.forEach(m=>{if(m&&m.sp!=null&&!m.pelao)add(m.sp)});
  ids.slice(0,2).forEach(id=>own170a(id,Math.max(2,rawLv170a(id))))}catch(_){}}

/* ---------- battle questions: the lead's escalera step items, the existing item builder ---------- */
const EN170a=/\b(the|you|is|are|what|it's|i'm|my|your|and|of|to|for|with|this|that|yes|he|she|they|we|means?)\b/i;
const esOpt170a=o=>!(EN170a.test(o.t)&&!/[áéíóúñ¿¡]/i.test(o.t));
function qOk170a(q){return !!(q&&!q.recall&&Array.isArray(q.opts)&&q.opts.length>=3&&q.opts.length<=4&&q.opts.filter(o=>o.ok).length===1&&q.opts.every(esOpt170a))}
function stepItems170a(step){try{const X=W170a.HZesc91&&HZesc91.ixFull&&HZesc91.ixFull();const ids=X&&X[step-1]?X[step-1].ids:[];return ids.map(id=>IBY[id]).filter(Boolean)}catch(_){return []}}
function fresh170a(){try{return ITEMS.filter(it=>st.seen[it.id]||st.stars[it.lid]).length<8}catch(_){return true}}
/* s172: questions come from min(the creature's step, your next step + 1): HZrub172.next0()+2 when it exists (s172i: next0 is 0-based, so +1 was only the next step itself), else the escalera's next + 1 */
function qStep170a(step){let n=0;try{if(W170a.HZrub172&&typeof W170a.HZrub172.next0==="function"){const v=+W170a.HZrub172.next0();if(v>=0)n=(v|0)+2}}catch(_){}if(!n)n=next170a()+1;return Math.max(1,Math.min(step|0||1,n))}
function qFor170a(m,rng){const sq=qStep170a(m.step);let its=stepItems170a(sq);
  try{if(fresh170a()&&W170a.HZfx166b&&HZfx166b.pool)its=HZfx166b.pool(its)}catch(_){}
  const mk=it=>{try{const q=makeQ(it);return qOk170a(q)?q:null}catch(_){return null}};
  let qs=its.map(mk).filter(Boolean);
  if(qs.length<4){try{qs=ITEMS.filter(it=>it.ch===0).map(mk).filter(Boolean)}catch(_){qs=[]}}
  if(!qs.length)return null;
  const seen=q=>{try{const r=st.seen[q.it.id]||{};return(r.r|0)+(r.w|0)}catch(_){return 0}};
  qs.sort((a,b)=>seen(a)-seen(b));const top=qs.slice(0,Math.min(6,qs.length));const q=top[Math.floor(rng()*top.length)];
  const kind=mark170a(sq)===0?"help":"cold";
  return{q:String(q.q||""),opts:q.opts.slice(0,4).map(o=>({t:String(o.t),ok:!!o.ok})),id:q.it.id,kind,why:q.why||""}}
function logQ170a(q,ok){if(!q||!q.id)return;try{const B=W170a.HZbr90;const a0=B&&B.ans;if(B)B.ans=function(){};try{if(typeof record==="function")record(q.id,ok)}finally{if(B)B.ans=a0}
    if(B&&B.ans)B.ans("m:"+q.id,B.lvOf?B.lvOf(q.id):1,ok,q.kind||"cold",4)}catch(_){}}
function invite170a(id,rng){const s=SPX170a[id];if(!s||!Array.isArray(s.replies))return null;const o=s.replies.map(r=>({t:r[0],q:r[1]}));
  for(let i=o.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const x=o[i];o[i]=o[j];o[j]=x}
  return{line:{t:s.phrase,en:s.en||"",voiced:voiced170a(s.phrase)},opts:o}}

/* ---------- pixel art: the three animals, 16x16, drawn in code in the game's chunky outlined style ---------- */
const ART170a={
 tucan:{px:["................","....kkkk........","...kbbbbk.......","..kbbbbbbkkkkkk.","..kbbekbbyyyyyyk","..kbbbbbbooooork","..kwwwbbbkkkkkk.",".kwwwwbbbk......",".kwwwbbbbbk.....",".kwybbbbbbbk....",".kbbbbbbbbbk....","..kbbbbbbbbbk...","...kbbbbbbbbk...","....kkkkkkkkbbk.",".ggggkgggkggggg.","................"],
   pal:[{k:"#07080b",b:"#353b4d",w:"#f6efd9",y:"#ffd34d",o:"#f39c32",r:"#e0483a",e:"#59b8ff",g:"#8a5a2b"},{y:"#ff7ab8",o:"#3ecf8e"},{y:"#ff7ab8",o:"#3ecf8e"}],crown:[4,0]},
 cangrejo:{px:["................",".kk..........kk.","kCCk........kCCk","kCcCk......kCcCk",".kcck.k..k.kcck.","..kck.w..w.kck..","...kkkkkkkkkk...","..kCCCCCCCCCCk..",".kcCCccccccCCck.",".kccccckkccccck.",".kcccccccccccck.","..kcccccccccck..",".k.kkkkkkkkkk.k.","k.k.k......k.k.k","................","................"],
   pal:[{k:"#07080b",c:"#e2553f",C:"#ff8a6b",w:"#f6efd9"},{c:"#3d7be0",C:"#7fb2ff"},{c:"#3d7be0",C:"#7fb2ff"}],crown:[6,0]},
 titi:{px:["...w.wwww.w.....","..wwwwwwwwww....",".wwwwwwwwwwww...","..kffffffffk....","..kfekffekfk....","..kffffffffk....","...kffnnffk.....","....kffffk......","...kbbbbbbk.....","..kbbwwwwbbk....","..kbbwwwwbbk....","..kbbbbbbbbk.kk.","..kbbk..kbbk..kb","..kkk....kkk.kbk",".............kbk","..............k."],
   pal:[{k:"#07080b",w:"#f6efd9",f:"#2b2622",e:"#ffd34d",n:"#6a564a",b:"#9a6a3a"},{e:"#07080b",b:"#c8843a"},{w:"#ffe9a8",e:"#07080b",b:"#c8843a"}],crown:[4,0]}};
function drawArt170a(c,id,form,flip){const A=ART170a[id];if(!c||!A)return false;const g=c.getContext("2d"),W=c.width,H=c.height,f=Math.max(1,Math.min(3,form|0||1));
  const pal=Object.assign({},A.pal[0],f>=2?A.pal[1]:{},f>=3?A.pal[2]:{});const sc=Math.floor(Math.min(W,H)/16)||1,ox=Math.floor((W-16*sc)/2),oy=Math.floor((H-16*sc)/2);
  g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
  A.px.forEach((row,y)=>{for(let x=0;x<16;x++){const ch=row[x];if(ch==="."||!pal[ch])continue;g.fillStyle=pal[ch];g.fillRect(ox+(flip?15-x:x)*sc,oy+y*sc,sc,sc)}});
  if(f>=3){const[cx,cy]=A.crown;g.fillStyle="#ffd34d";[[0,1],[1,1],[2,1],[3,1],[4,1],[0,0],[2,0],[4,0]].forEach(([dx,dy])=>g.fillRect(ox+(flip?15-(cx+dx):cx+dx)*sc,oy+(cy+dy)*sc,sc,sc))}
  return true}
function drawCr170a(c,id,form,boss,flip){if(!c)return;if(drawArt170a(c,id,form,flip))return;const i=idx170a(id);try{if(i>=0)drawMonster(c,spSeed(i),SPECIES[i].col,!!boss)}catch(_){}}
function drawAll170a(root){(root||document).querySelectorAll("canvas[data-cr170]").forEach(c=>drawCr170a(c,c.dataset.cr170,+c.dataset.f||1,c.dataset.boss==="1",c.dataset.flip==="1"))}

/* ---------- shared bits of markup ---------- */
const chip170a=(m)=>{const g=["·","👀","✓","★"][m]||"·";return `<span class="crmk m${m}" title="${E170a((["Por delante","Visto","Lo entiendes","Lo dominas"])[m]||"")}">${g}</span>`};
const tag170a=t=>{const u=TY170a(t);return `<span class="crty t-${E170a(t)}">${E170a(u[0])}</span>`};
const key170a=k=>`<span class="crk" aria-hidden="true">${k}</span>`;
const bar170a=(v,mx,cls,lab)=>`<span class="crbar ${cls||""}" role="progressbar" aria-label="${E170a(lab||"")}" aria-valuenow="${Math.max(0,v|0)}" aria-valuemin="0" aria-valuemax="${mx|0}"><i style="width:${Math.max(0,Math.min(100,mx>0?v/mx*100:0))}%"></i></span>`;
function card170a(id,o){o=o||{};const sp=SPX170a[id];const f=o.form||form170a(id),lv=o.lv||lv170a(id),m=mark170a(sp.step);
  return `<canvas data-cr170="${id}" data-f="${f}" width="64" height="64" aria-hidden="true"></canvas><span class="crcn"><b>${E170a(fname170a(id,f))}</b><span class="crln">Nv ${lv} ${chip170a(m)} ${tag170a(typeOf170a(id))}${fading170a(id)?`<span class="crleaf">${E170a(UI170a("repaso")[0])}</span>`:""}</span></span>`}

/* s172 kit text: Fuerza (rarity), Frase (by type), Truco, Rasgo (passive), Firma (form 2; Súper at form 3) */
const tmove170a=t=>(D170a.type_move||{})[t]||["Frase",""];
const fxEn170a=x=>(D170a.fx_ui||{})[x]||"";
const stars170a=id=>{const p=TIERP170a[(SPX170a[id]||{}).r]||1,n=p>=1.3?3:p>=1.1?2:1;return "★★★".slice(0,n)+"☆☆☆".slice(0,3-n)};
function kitHtml170a(id,f,short){const s=SPX170a[id]||{},k=kit170a(id),tr=(D170a.traits||{})[k.trait]||["—",""],t=(s.truco||[])[0]||trucoName170a({id}),te=(s.truco||[])[1]||"",tm=tmove170a(s.type);
  const L=(lab,es,en,off)=>`<span class="crkit${off?" off":""}"><b>${lab}</b> ${E170a(es)}${en?` <span class="cren">${E170a(en)}</span>`:""}</span>`;
  return `<span class="crkits">${short?"":L("Fuerza",stars170a(id),"rarity power")}${short?"":L("Frase",tm[0],tm[1])}${L("Truco",t,short?"":te)}${L("Rasgo",tr[0],short?tr[1].split(":")[0]:tr[1])}${L(f>=3?"Súper":"Firma",k.sig[0]+(f>=3?" +":""),f>=2?(f>=3?"x2.5, twice a fight: "+fxEn170a(k.fx):short?"x2, "+fxEn170a(k.fx):k.sig[1]):short?"form 2":"opens at form 2",f<2)}</span>`}
/* ---------- screens ---------- */
const CR170a={scr:null,S:null,ctx:null,rng:null,tab:"team",ui:{},back:null};
function show170a(scr){CR170a.scr=scr;if(scr==="team")setTimeout(()=>evoShow170a(evoCheck170a()),250);try{if(typeof screen!=="undefined"&&screen===render170a)return render170a()}catch(_){}
  /* already on a creature screen: switch in place (openScreen can hold a timer-caused switch while the avatar walks) */
  if(document.getElementById("cr170root")){try{screen=render170a}catch(_){}return render170a()}openScreen(render170a)}
function render170a(){const v=view170a();if(!v)return;const f={starter:vStarter170a,route:vRoute170a,team:vTeam170a,battle:vBattle170a,prep:vPrep170a}[CR170a.scr]||vRoute170a;
  v.innerHTML=`<div id="cr170root" class="cr170 hz-nogl no76" data-scr="${E170a(CR170a.scr||"route")}" data-ph="${E170a(CR170a.S&&CR170a.scr==="battle"?CR170a.S.phase:"")}">${f()}</div>`;drawAll170a(v);wire170a(v)}
function leave170a(){CR170a.scr=null;CR170a.S=null;const b=CR170a.back;CR170a.back=null;try{if(b)return b()}catch(_){}try{toWorld()}catch(_){}}
function open170a(){const s=sv170a();if(!s)return;migrate170a();if(!s.starter)return show170a("starter");evoShow170a(evoCheck170a());show170a("route")}

function vStarter170a(){const u=UI170a("starter");
  return `<div class="crhd"><h1>${E170a(u[0])}${gl170a(u[1])}</h1><button class="btn sm" data-back data-cr="leave">Volver${gl170a("Back")}</button></div>
  <p class="crp">${E170a(ROUTE170a().es)}: escoge tu llave. Las otras criaturas las atrapas en el monte, y cambias de llave cuando quieras.${gl170a("Pick your buddy. You catch the others in the bush and can switch buddies any time.")}</p>
  <div class="crstart">${(D170a.starters||[]).map(id=>{const s=SPX170a[id];return `<button class="btn crpick" data-cr="pick" data-id="${id}"><span class="crspr"><canvas data-cr170="${id}" data-f="1" data-big="10" width="96" height="96" aria-hidden="true"></canvas></span>
    <b class="crbig">${E170a(s.forms[0])}</b><span class="crln">${tag170a(s.type)} <span>paso ${s.step}</span></span><span class="crq">«${E170a(s.phrase)}»</span>${gl170a(s.en||"")}${kitHtml170a(id,1,false)}</button>`}).join("")}</div>`}

function typeHint170a(t){const T=D170a.types||[];const fits=T.filter(d=>fit170a(t,d)===2).map(d=>TY170a(d)[0]),cl=T.filter(d=>fit170a(t,d)===.5).map(d=>TY170a(d)[0]);return "le cae bien a "+fits.join(" y ")+(cl.length?"; le cae mal a "+cl.join(" y "):"")}

function vRoute170a(){const s=sv170a(),R=ROUTE170a(),r=s.routes.monte_popa,n=Math.min(5,r.n|0),Y=(D170a.trainers||{}).yolanda||{},P=(D170a.trainers||{}).rival1||{},pid=s.partner;
  const pips=[0,1,2,3,4].map(i=>`<i class="${i<n||r.cleared?"on":""}${i===4?" boss":""}" title="${i===4?E170a(P.es):"Pelea "+(i+1)}"></i>`).join("");
  const rival=!r.cleared&&n>=4,beat=!!s.beaten.yolanda,own=Object.keys(s.own).filter(id=>SPX170a[id]).length,pel=String(P.es).replace(/^El /,"");
  return `<div class="crhd"><h1>${E170a(R.es)}${gl170a(R.en)}</h1><button class="btn sm" data-back data-cr="leave">Volver${gl170a("Back")}</button></div>
  <div class="crrow2"><div class="crbox stack"><span class="crlbl">Tu recorrido · ${r.cleared?"completo":n+" de 5"}</span><span class="crpips" role="img" aria-label="${r.cleared?5:n} de 5">${pips}</span>
    <span class="crsm">${r.cleared?"Le ganaste al "+E170a(pel)+". El Reto de "+E170a(Y.es)+" está abierto.":"La pelea 5 es contra el "+E170a(pel)+", un pelao del barrio."}</span>${gl170a(r.cleared?"Route cleared: the Reto is open.":"Fight 5 is against El Pelao, a barrio kid.")}
    ${rival?`<button class="btn gold wide" data-cr="prep" data-k="rival">${key170a("A")} Pelear con el ${E170a(pel)}${gl170a("Fight El Pelao: see his creatures first")}</button>`:`<button class="btn gold wide" data-cr="fight" data-k="wild">${key170a("A")} Buscar pelea${gl170a("Find a fight")}</button>`}
    <button class="btn wide" data-cr="prep" data-k="leader" ${r.cleared?"":"disabled"}>Reto: ${E170a(Y.es)} · ${E170a(Y.place||"")}${beat?" ✓":""}${gl170a(r.cleared?(beat?"Reto won. Rematch any time.":"Her Reto: three market creatures. You see them first."):"Opens after fight 5")}</button>
    <button class="btn wide" data-cr="team">${key170a("Y")} Cambiar llave y Barriodex${gl170a("Switch buddy, see the album")}</button></div>
   <div class="crbox stack crcompa"><span class="crlbl">${E170a(UI170a("team")[0])}${gl170a("Your buddy fights. Your corral shares the experience.")}</span>${pid?`<div class="crcard lead big">${card170a(pid)}</div>${kitHtml170a(pid,form170a(pid),false)}`:""}
    <span class="crsm">${own} criatura${own===1?"":"s"} · Aquí salen: ${spawnable170a(R,next170a(),s.seen).map(x=>E170a(SPX170a[x.sp].forms[0])).join(", ")||"—"}.</span>${gl170a("More creatures show up as you climb La escalera.")}</div></div>`}

function vTeam170a(){const s=sv170a(),tab=CR170a.tab==="dex"?"dex":"team",pid=s.partner;
  const tabs=`<div class="crtabs" role="tablist"><button class="btn sm crtab${tab==="team"?" on":""}" role="tab" aria-selected="${tab==="team"}" data-cr="tab" data-t="team">Llave y corral${gl170a("Buddy and corral")}</button><button class="btn sm crtab${tab==="dex"?" on":""}" role="tab" aria-selected="${tab==="dex"}" data-cr="tab" data-t="dex">Barriodex${gl170a("Creature album")}</button></div>`;
  let body="";
  if(tab==="team"){const own=Object.keys(s.own).filter(id=>SPX170a[id]&&id!==pid);
    body=`<div class="crrow2 crcorral"><div class="crbox stack"><span class="crlbl">${E170a(UI170a("team")[0])}${gl170a("Fights with you. Switch any time, free.")}</span>${pid?`<div class="crcard lead big">${card170a(pid)}</div>${kitHtml170a(pid,form170a(pid),false)}`:""}</div>
     <div class="crbox stack"><span class="crlbl">${E170a(UI170a("corral")[0])}${gl170a("A on a creature makes it your buddy. All of them share fight experience.")}</span>
     <div class="crgrid two">${own.map(id=>`<button class="btn crcard" data-cr="partner" data-id="${id}">${card170a(id)}</button>`).join("")||`<span class="crsm">Atrapa más en el monte con Invitar.${gl170a("Catch more in the bush with Invite.")}</span>`}</div></div></div>`}
  else{const live=(D170a.species||[]).filter(x=>x.live!==false);const rest=(D170a.species||[]).filter(x=>x.live===false&&x.catch!==false).length;
    body=`<div class="crgrid dex">${live.map(sp=>{const o=s.own[sp.id],seen=!!s.seen[sp.id]||!!o,f=o?form170a(sp.id):1,m=mark170a(sp.step);
      return `<div class="crcard dexc${o?"":" un"}${sp.id===pid?" lead":""}"><canvas data-cr170="${sp.id}" data-f="${f}" width="64" height="64" aria-hidden="true" class="${seen?"":"sil"}"></canvas><span class="crcn"><b>${seen?E170a(fname170a(sp.id,f))+" <span class=\"crstar\" title=\"Fuerza\">"+stars170a(sp.id)+"</span>":"¿?"}</b>
       <span class="crln">${tag170a(o?typeOf170a(sp.id):sp.type)} paso ${sp.step} ${chip170a(m)} ${o?"Nv "+lv170a(sp.id)+" · forma "+f:seen?"Visto":"Sin ver"}</span>${seen?kitHtml170a(sp.id,f,true):""}</span></div>`}).join("")}</div>
    <span class="crsm">${Object.keys(s.own).length} atrapadas · ${rest} más en otras rutas.${gl170a("Forms grow with a level AND the step's mark: ✓ for form 2, ★ for form 3.")}</span>`}
  return `<div class="crhd"><h1>${tab==="team"?"Tu llave y el corral":"Barriodex"}</h1><button class="btn sm" data-back data-cr="route">Volver${gl170a("Back")}</button></div>${tabs}${body}`}
/* s172 before a trainer fight: their creatures (types told up front) and your pick of partner */
function vPrep170a(){const s=sv170a(),R=ROUTE170a(),X=CR170a.prepX,k=X?X.k:(CR170a.prep==="rival"?"rival":"leader"),T=X?X.o.trainer:((D170a.trainers||{})[k==="rival"?R.boss:R.leader]||{team:[]}),pid=s.partner;
  const tm=(T.team||[]).map(x=>Array.isArray(x)?x:[x.id,x.lv,x.form]).filter(x=>SPX170a[x[0]]);
  const types=[...new Set(tm.map(x=>(SPX170a[x[0]]||{}).type))],own=Object.keys(s.own).filter(id=>SPX170a[id]);
  const score=id=>{const t=typeOf170a(id);let g=0,b=0;tm.forEach(x=>{const f=fit170a(t,SPX170a[x[0]].type);if(f===2)g++;else if(f===.5)b++});return[g,b]};
  return `<div class="crhd"><h1>${k==="leader"?"Reto":"Pelea"}: ${E170a(T.es||"")}${gl170a("Their creatures are shown first: pick the partner that fits")}</h1><button class="btn sm" data-back data-cr="route">Volver${gl170a("Back")}</button></div>
  <div class="crbox"><span class="crlbl">Sus criaturas: ${types.map(tag170a).join(" ")}${gl170a("Their types, told before the fight")}</span>
   <div class="crline">${tm.map(([id,lv,f])=>`<span class="crfoe1"><canvas data-cr170="${id}" data-f="${f||1}" data-flip="1" width="64" height="64" aria-hidden="true"></canvas><span class="crcn"><b>${E170a(fname170a(id,f||1))}</b><span class="crln">Nv ${lv} ${tag170a(SPX170a[id].type)}</span></span></span>`).join("")}</div></div>
  <span class="crlbl">Escoge tu llave para esta pelea${gl170a("A on a creature makes it your buddy")}</span>
  <div class="crgrid">${own.map(id=>{const[g,b]=score(id);return `<button class="btn crcard${id===pid?" lead":""}" data-cr="partner" data-id="${id}">${card170a(id)}<span class="crsm crfitn">${g?"le cae bien a "+g:"—"}${b?" · le cae mal a "+b:""}</span></button>`}).join("")}</div>
  <button class="btn gold wide" data-cr="go" data-k="${k}">${key170a("A")} ¡A pelear con ${E170a(pid?fname170a(pid,form170a(pid)):"")}!${gl170a("Start the fight")}</button>`}

/* ---------- the fight ---------- */
function foeName170a(F){return fname170a(F.id,F.form)}
function vBattle170a(){const S=CR170a.S,C=CR170a.ctx;if(!S)return "";const F=S.foes[S.f],M=S.team[S.lead],ui=CR170a.ui;
  const fm=fit170a(M.type,F.type);const fitTxt=fm===2?"Le cae bien":fm===.5?"Le cae mal":"Normal";
  const foeTeam=S.foes.length>1?`<span class="crfp">${S.foes.map((x,i)=>`<i class="${x.hp>0?"on":""}${i===S.f?" cur":""}"></i>`).join("")}</span>`:"";
  const tele=S.telegraph?`<div class="crtele" role="status">${E170a(S.who)} va a cambiar a ${E170a(foeName170a(S.foes[S.telegraph.to]))}…${gl170a((C.whoEn||S.who)+" is about to swap in "+foeName170a(S.foes[S.telegraph.to]))}</div>`:"";
  const head=`<div class="crhd"><h1>${E170a(S.title)}${S.who&&S.who!==S.title?" · "+E170a(S.who):""}</h1>${S.mode==="wild"&&["choose","resolve","stay"].indexOf(S.phase)>=0?`<button class="btn sm" data-back data-cr="run">${key170a("B")} Huir${gl170a("Run")}</button>`:""}</div>`;
  const arena=`<div class="crarena${F.hp<=0?" down":""}" id="crArena"><div class="crme"><canvas id="crMe" data-cr170="${M.id}" data-f="${M.form}" width="96" height="96" aria-hidden="true"></canvas><span class="crcn"><b>${E170a(fname170a(M.id,M.form))}</b><span class="crln">Nv ${M.lv} ${tag170a(M.type)}</span></span></div>
    <div class="crmid"><span class="crfit f${String(fm).replace(".","")}">${E170a(fitTxt)}${gl170a(fm===2?"It fits":fm===.5?"It clashes":"Neutral")}</span>${tele}</div>
    <div class="crfoe"><span class="crcn"><b>${E170a(foeName170a(F))}</b><span class="crln">Nv ${F.lv} ${tag170a(F.type)}${F.guard?" <span class='crsm'>firme</span>":""}</span>${bar170a(F.hp,F.max,"foe",foeName170a(F)+" vida")}${foeTeam}</span><canvas id="crFoe" data-cr170="${F.id}" data-f="${F.form}" data-flip="1" width="96" height="96" aria-hidden="true"></canvas></div></div>`;
  const strip=`<div class="crstrip crbt">${S.team.map((m,i)=>`<div class="crcard${i===S.lead?" lead":""}"><canvas data-cr170="${m.id}" data-f="${m.form}" width="40" height="40" aria-hidden="true"></canvas><span class="crcn"><b>${E170a(fname170a(m.id,m.form))}</b><span class="crln">Nv ${m.lv} ${chip170a(mark170a(m.step))} ${tag170a(m.type)}</span></span></div>`).join("")}
    <div class="crcard you"><span class="crcn"><b>Tú</b><span class="crln">Vida ${S.hp}/${S.mh}${S.esc?" · Escudo "+S.esc:""}</span>${bar170a(S.hp,S.mh,"hp","Tu vida")}${bar170a(S.od,S.odMax,"od","Racha")}</span></div></div>`;
  return head+arena+strip+`<div class="crpanel" id="crPanel">${panel170a(S,C,ui)}</div>`}
function panel170a(S,C,ui){const M=S.team[S.lead],F=S.foes[S.f];
  if(S.phase==="choose"){
    const left=M.uses-M.used,weak=S.mode==="wild"&&F.hp>0&&SPX170a[F.id].catch!==false,xInv=S.mode==="wild";
    const tr=(SPX170a[M.id].truco||[])[0]||trucoName170a(M);
    return `<div class="cracts four"><button class="btn gold" data-cr="frase">${key170a("A")} ${E170a(UI170a("frase")[0])} · ${E170a(tmove170a(M.type)[0])}${gl170a(UI170a("frase")[1]+": "+tmove170a(M.type)[1])}</button>
      <button class="btn" data-cr="truco" ${left>0?"":"disabled"}>${xInv?"":key170a("X")} ${E170a(UI170a("truco")[0])}: ${E170a(tr)} (${left})${gl170a(UI170a("truco")[1])}</button>
      ${M.sig?`<button class="btn" data-cr="firma" ${M.sigUsed<M.sigUses?"":"disabled"}>${key170a("Y")} ${E170a(M.form>=3?"Súper":UI170a("firma")[0])}: ${E170a(kit170a(M.id).sig[0])} (${M.sigUses-M.sigUsed})${gl170a("x"+(M.sigMult||2)+" damage, "+fxEn170a(M.sig))}</button>`:`<button class="btn" data-cr="listen">${key170a("Y")} ${E170a(UI170a("listen")[0])}${gl170a(UI170a("listen")[1])}</button>`}
      ${S.mode==="wild"?`<button class="btn" data-cr="invitar" ${weak?"":"disabled"}>${xInv?key170a("X"):""} ${E170a(UI170a("invitar")[0])}${gl170a("Invite it: the lower its bar, the better the odds")}</button>`:""}</div>
      ${C.msg?`<div class="crmsg">${C.msg}</div>`:""}`}
  if(S.phase==="ask"){const q=S.q;return `<div class="crslab" lang="es">${E170a(q.q)}</div>
    <div class="cropts">${q.opts.map((o,k)=>`<button class="btn crop${S.removed.includes(k)?" gone":""}" data-cr="pick" data-k="${k}" ${S.removed.includes(k)?"disabled":""}><span class="crk">${k+1}</span> ${E170a(o.t)}</button>`).join("")}</div>`}
  if(S.phase==="resolve"){const q=S.q,rt=q&&q.opts.find(o=>o.ok);const msg=`<div class="crmsg ${S.lastOk?"ok":"no"}">${C.msg||""}${!S.lastOk&&rt?` Era: <b lang="es">${E170a(rt.t)}</b>`:""}</div>`;
    /* snappy turns: the result and the next move share one panel (no extra «Seguir» press); a downed foe still gets a «Seguir» */
    if(S.nextFoe!=null)return msg+`<button class="btn gold wide" data-cr="next">${key170a("A")} Seguir: sale el siguiente${gl170a("Next: their next creature")}</button>`;
    return msg+panel170a(Object.assign({},S,{phase:"choose"}),Object.assign({},C,{msg:""}),ui)}
  if(S.phase==="invite"){const I=S.invite,shown=I.eye||!I.line.voiced;return `<span class="crlbl">${E170a(foeName170a(F))} te dice:${gl170a(I.line.voiced?"Listen. Y shows the words.":"Read it and answer.")}</span>
    ${shown?`<div class="crslab" lang="es">«${E170a(I.line.t)}»${gl170a(I.line.en)}</div>`:`<div class="crslab muted" aria-label="Texto escondido · Words hidden">🔊 … <span class="crsm">${key170a("X")} otra vez · ${key170a("Y")} ver</span></div>`}
    <div class="cracts">${I.opts.map((o,k)=>`<button class="btn wide" data-cr="reply" data-k="${k}" lang="es">${E170a(o.t)}</button>`).join("")}</div>`}
  if(S.phase==="odds"){const I=S.invite,o=I.opts[I.pick],n=pips170a(S.p),q=o.q;const fb=q==="natural"?["¡Así mismo se dice!","That's how it's said here."]:q==="stiff"?["Se entiende, pero suena muy formal.","Correct, but stiff."]:["Uy, eso no pega aquí.","That doesn't fit here."];
    const tcost=5,can=(st.cash|0)>=tcost&&!S.catch.tinto;
    const wn=q==="wrong"&&(SPX170a[F.id]||{}).wrong_note;
    return `<div class="crmsg ${q==="wrong"?"no":"ok"}">${E170a(fb[0])}${gl170a(fb[1])}</div>${wn?`<div class="crmsg crnote170a" lang="es">${E170a(wn[0])}${gl170a(wn[1])}</div>`:""}
    <div class="crodds"><span class="crlbl">¿Qué tan probable es que se venga?${gl170a("How likely it is to come with you")}</span><span class="crpips big" role="img" aria-label="${n} de 5">${[0,1,2,3,4].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}</span><b>${Math.round(S.p*100)}%</b></div>
    <div class="cracts four"><button class="btn gold" data-cr="throw">${key170a("A")} Invitar ya${gl170a("Invite now")}</button><button class="btn" data-cr="tinto" ${can?"":"disabled"}>${key170a("X")} Ofrecer un tinto ($${tcost})${gl170a(S.catch.tinto?"Already offered":"+10% odds, once")}</button></div>`}
  if(S.phase==="stay")return `<div class="crmsg">${E170a(UI170a("stay")[0])}${gl170a(UI170a("stay")[1])} <span class="crsm">${3-S.catch.fails} intento${3-S.catch.fails===1?"":"s"} más${S.catch.fails>=2?" · +15%":""}</span></div><button class="btn gold wide" data-cr="back">${key170a("A")} Seguir${gl170a("Back to the fight")}</button>`;
  return endPanel170a(S,C)}
const fitWord170a=f=>f===2?"le cae bien":f===.5?"le cae mal":"normal";
function trucoName170a(M){try{const i=idx170a(M.id);return SKILL[i].n}catch(_){return "Truco"}}
function endPanel170a(S,C){const F=S.foes[S.f],nm=foeName170a(F);let h="";
  if(S.phase==="caught")h=`<div class="crmsg ok"><b>${E170a(UI170a("caught")[0].replace("{X}",nm))}</b>${gl170a(UI170a("caught")[1].replace("{X}",nm))}${C.end||""}</div>`;
  else if(S.phase==="flee")h=`<div class="crmsg">${E170a(UI170a("flee")[0].replace("{X}",nm))}${gl170a(UI170a("flee")[1].replace("{X}",nm))} <span class="crsm">No pierdes nada.</span></div>`;
  else if(S.phase==="win")h=`<div class="crmsg ok"><b>¡Ganaste!</b>${gl170a("You won!")}${C.end||""}</div>`;
  else if(S.phase==="lose")h=`<div class="crmsg no"><b>Te quedaste sin vida.</b> No pierdes nada: ni criaturas, ni marcas, ni pesos.${gl170a("Out of Vida. Nothing is lost: creatures, marks and pesos stay.")}</div>`;
  else if(S.phase==="ran")h=`<div class="crmsg">Te fuiste del monte.${gl170a("You left.")}</div>`;
  return h+`<div class="cracts four">${S.phase==="caught"&&C.newId&&sv170a().partner!==C.newId?`<button class="btn" data-cr="mkp" data-id="${C.newId}">${key170a("Y")} Hacerla tu llave${gl170a("Make it your buddy")}</button>`:""}${S.phase==="lose"?`<button class="btn gold" data-cr="retry">${key170a("A")} Reintentar${gl170a("Try again")}</button>`:""}<button class="btn${S.phase==="lose"?"":" gold"}" data-cr="route">${S.phase==="lose"?"":key170a("A")+" "}Volver al monte${gl170a("Back to the route")}</button></div>`}

/* ---------- fight start / input / end ---------- */
function member170a(id){const i=idx170a(id),lv=lv170a(id),sp=SPX170a[id];let sk=sp.skill;try{if(!sk&&i>=0&&SKILL[i])sk=SKILL[i].k}catch(_){}const af=(sv170a().afilado||{})[id]===today170a()?1:0;
  return{id,lv,form:form170a(id),type:typeOf170a(id),skill:sk||"remove1",uses:1+Math.floor(lv/5)+af}}
function fight170a(kind,again,opts){opts=opts||{};const s=sv170a();if(!s.starter)return show170a("starter");const R=ROUTE170a();CR170a.ui={};
  const rng=rng170a(seed170a());let foes,mode="wild",title=R.es,who="",T=null;
  if(opts.trainer&&Array.isArray(opts.trainer.team)){T=opts.trainer;mode="trainer";who=T.es||"";title=opts.title||T.es||R.es;foes=T.team.map(x=>Array.isArray(x)?{id:x[0],lv:x[1],form:x[2]||1}:{id:x.id,lv:x.lv,form:x.form||1}).filter(f=>SPX170a[f.id]);foes.forEach(f=>{s.seen[f.id]=1})}
  else if(Array.isArray(opts.foe)&&opts.foe.length){foes=opts.foe.map(x=>Array.isArray(x)?{id:x[0],lv:x[1],form:x[2]||1}:{id:x.id||x.sp,lv:x.lv|0||2,form:x.form||1}).filter(f=>SPX170a[f.id]);if(opts.title)title=opts.title;foes.forEach(f=>{s.seen[f.id]=1})}
  else if(kind==="wild"){const w=spawn170a(R,next170a(),s.seen,rng);if(!w){toast170a("Hoy no sale nada en el monte. · Nothing out today.");return}
    const lead=s.team[0],o3=s.own[w.sp]&&form170a(w.sp)>=3;if(lead&&repel170a(w.lv,lv170a(lead),o3,s.repel))return repelWin170a(w);
    foes=[{id:w.sp,lv:w.lv,form:1}];s.seen[w.sp]=1}
  else{T=(D170a.trainers||{})[kind==="rival"?R.boss:R.leader];if(!T)return;if(kind==="leader"&&!s.routes.monte_popa.cleared)return;mode="trainer";who=T.es;title=kind==="leader"?"Reto":R.es;
    foes=T.team.map(([id,lv,form])=>({id,lv,form:form||1}));foes.forEach(f=>{s.seen[f.id]=1})}
  if(!foes||!foes.length)return;
  if(again&&CR170a.last&&CR170a.last.kind===kind)foes=CR170a.last.foes;
  CR170a.last={kind,foes};
  try{if(st.hp<=0)st.hp=Math.ceil(maxHP()/2)}catch(_){}
  let esc=0,D=4,base=11,odm=5,mh=27;try{mh=maxHP()}catch(_){}try{esc=W170a.HZag163a?HZag163a():0}catch(_){}try{D=W170a.HZdmg163a?HZdmg163a({mode:"wild"}):Math.round(mh*.15)}catch(_){}
  try{base=10+Math.min(20,level(st.xp))}catch(_){}try{odm=odMax()}catch(_){}
  CR170a.S=battle170a({mode,kind,title,who,team:[member170a(s.partner)],foes,hp:st.hp|0,mh,esc,D,base,odMax:odm});
  CR170a.rng=rng;CR170a.ctx={kind,T,opts,whoEn:T?T.en:"",msg:intro170a(kind,T,foes[0]),end:""};save170a();
  try{sfx170a("enc")}catch(_){}show170a("battle");
  setTimeout(()=>{if(CR170a.S&&CR170a.S.turn===0){if(T&&T.intro)say170a(T.intro[0]);else say170a(SPX170a[foes[0].id].phrase)}},300)}
function say170a(t){if(!play170a(t)&&t&&NEEDS170a.indexOf(t)<0)NEEDS170a.push(t)}
function intro170a(kind,T,f){const sp=SPX170a[f.id];if(T&&T.intro)return `<b lang="es">${E170a(T.es)}: «${E170a(T.intro[0])}»</b>${gl170a(T.intro[1])}`;
  return `¡Salió ${E170a(sp.forms[0])}! <span lang="es">«${E170a(sp.phrase)}»</span>${gl170a("A wild "+sp.forms[0]+" appeared: «"+(sp.en||"")+"»")}`}
function repelWin170a(w){const s=sv170a(),lead=s.team[0];toast170a("Ganaste sin pelear · Won without a fight");gainP170a([lead],lead,true);routeTick170a("wild");save170a();show170a("route")}
function env170a(){return{miss(S){if(typeof W170a.HZmiss164a!=="function")return ENV0170a.miss(S);const b={mode:"wild",active:true,atk:4,ag163a:S.esc,shield:S.shield,i:S.turn};
    try{W170a.HZmiss164a(b)}catch(_){return ENV0170a.miss(S)}S.shield=false;S.esc=Math.max(0,b.ag163a|0);S.hp=st.hp|0;const d=b.dmg164a||{};return{d:d.hp|0,soak:d.esc|0}},
  half(S,d){const b={mode:"wild",ag163a:S.esc};let r=d;try{r=W170a.HZtake163a?HZtake163a(b,d):d}catch(_){}st.hp=Math.max(0,(st.hp|0)-r);S.esc=Math.max(0,b.ag163a|0);S.hp=st.hp;save170a();try{pop170a(r?"−"+r+" vida":"🛡️","var(--bad)")}catch(_){}return{d:r,soak:d-r}},
  heal(S,n){const h0=st.hp|0;try{st.hp=Math.min(maxHP(),h0+n)}catch(_){st.hp=h0+n}S.hp=st.hp;save170a();return st.hp-h0}}}
function act170a(inp){const S0=CR170a.S;if(!S0)return;const S=step170a(S0,inp,CR170a.rng,env170a());if(S===S0)return;CR170a.S=S;const C=CR170a.ctx;let msg="";
  for(const e of S.ev){
    if(e.t==="hit"){const u=e.fit===2?UI170a("fit2"):e.fit===.5?UI170a("fith"):null;msg+=`<b>${E170a(fname170a(S.team[S.lead].id,S.team[S.lead].form))} lo dijo bien: ${e.dmg} de daño${e.od?" (¡A tope! ×3)":""}${e.firma?" (¡Firma!)":""}.</b>${u?` <span class="crfit f${String(e.fit).replace(".","")}">${E170a(u[0])}</span>${gl170a(u[1])}`:""}`;juiceHit170a(e)}
    else if(e.t==="miss"){msg+=`<b>Casi.</b> ${e.d?"−"+e.d+" vida":"El escudo aguantó"}${e.tan?" (enredado: pegó la mitad)":""}.${gl170a(e.d?"The foe hit you.":"Your shield took it.")}`}
    else if(e.t==="combo"){const c=(D170a.combos||[]).find(x=>x.id===e.id)||{es:e.id,en:""};msg+=` <span class="crcombo">${E170a(c.es)}!</span>${gl170a(e.id==="cadena"?"Chain: Overdrive is full, next hit x3":"Same crew: +1 Escudo")}`;sfx170a("crit");setTimeout(()=>pop170a("¡"+c.es.toUpperCase()+"!","var(--gold)"),260)}
    else if(e.t==="telegraph"){if(C.T&&C.T.mid)say170a(C.T.mid[0])}
    else if(e.t==="foeswap"){toast170a(E170a(S.who)+" cambió a "+foeName170a(S.foes[e.to])+".");}
    else if(e.t==="foetruco"){msg+=` ${E170a(foeName170a(S.foes[e.i]))} se plantó: tu próximo golpe hace la mitad del daño.${gl170a("It dug in: your next hit does half.")}`}
    else if(e.t==="down"){msg+=` <b>${E170a(foeName170a(S.foes[e.i]))} ya no puede más.</b>`}
    else if(e.t==="foein"){const F=S.foes[e.i];toast170a("Sale "+foeName170a(F)+" · Nv "+F.lv);slide170a()}
    else if(e.t==="status"){msg+=` <span class="crst">${e.k==="pic"?"picado":"enredado"} ${e.n}</span>${gl170a(e.k==="pic"?"Stung: your next hits do +3":"Tangled: its next hit does half")}`}
    else if(e.t==="firma"){sfx170a("crit")}
    else if(e.t==="heal"){pop170a("+"+e.n+" vida","var(--ok)")}
    else if(e.t==="pay"){try{st.cash=Math.max(0,(st.cash|0)-e.n);if(typeof updHud==="function")updHud()}catch(_){}toast170a("☕ Se toma el tinto y se relaja. · It sips the coffee and relaxes.");save170a()}
    else if(e.t==="relevo"){msg=`${E170a(fname170a(S.team[e.to].id,S.team[e.to].form))} entra${e.free?" gratis":""}.`}
    else if(e.t==="half"){msg+=` ${e.d?"−"+e.d+" vida":"El escudo aguantó"} por el cambio.${gl170a("The swap cost you a light hit.")}`}}
  if(inp.t==="pick"){const q=S0.q;logQ170a(q,!!S.lastOk);if(S.lastOk)sfx170a("ok");else sfx170a("no")}
  if(inp.t==="reply"){const I=S.invite,o=I.opts[I.pick];try{const B=W170a.HZbr90,sp=SPX170a[S.foes[S.f].id],nv=(W170a.HZstep169f?HZstep169f(sp.step).nivel:1)||1;
      if(B&&B.ans)B.ans("cr:"+sp.id+":0",Math.max(1,Math.ceil(nv/2)),o.q!=="wrong",I.ear?"audio":"prod",3)}catch(_){}
    setTimeout(()=>play170a(I.opts.find(x=>x.q==="natural").t),250)}
  if(inp.t==="throw"){CR170a.ui.wob=S.ev.find(e=>e.t==="wobble");}
  C.msg=msg||(S.phase==="choose"?C.msg:"");
  if(inp.t==="throw")return wobbleShow170a(S);
  if(["win","caught","flee","lose","ran"].indexOf(S.phase)>=0)return end170a(S,inp);
  render170a()}
function routeTick170a(kind){const s=sv170a(),r=s.routes.monte_popa;if(kind==="rival"){r.cleared=true;r.n=5}else if(!r.cleared)r.n=Math.min(4,(r.n|0)+1);r.best=Math.max(r.best|0,r.n|0)}
function gainP170a(team,lead,quiet){const s=sv170a(),R=ROUTE170a(),lvs={};team.forEach(id=>lvs[id]=lv170a(id));const g=gains170a(team,lead,s.half,R.lv[0],lvs);s.half=g.half;const ups=[];
  Object.keys(g.add).forEach(id=>{const n=g.add[id];if(!n)return;const i=idx170a(id);if(i<0)return;const l0=lv170a(id);try{st.pxp[i]=(st.pxp[i]|0)+n}catch(_){}const l1=lv170a(id);if(l1>l0)ups.push([id,l1]);
    else if(rawLv170a(id)>capLv170a(form170a(id))&&l1===l0)ups.push([id,l1,"cap"])});
  return ups}
function end170a(S,inp){const C=CR170a.ctx,s=sv170a();let end="";const team=Object.keys(s.own).filter(id=>SPX170a[id]),lead=S.team[S.lead].id;   /* s172: the whole corral shares the experience */
  if(S.phase==="win"||S.phase==="caught"){const ups=gainP170a(team,lead);if(["wild","rival","leader"].indexOf(C.kind)>=0&&!(C.opts&&(C.opts.trainer||C.opts.noTick)))routeTick170a(C.kind==="rival"?"rival":C.kind==="leader"?"leader":"wild");
    let pay=C.opts&&C.opts.pay!=null?C.opts.pay|0:C.kind==="leader"?150:C.kind==="rival"?40:8;try{gainCash(pay)}catch(_){}const upc=ups.filter(u=>u[0]!==lead&&!u[2]).length;end+=`<div class="crsm">+$${pay}${team.length>1?" · el corral también ganó experiencia"+(upc?" ("+upc+" subieron)":""):""}${team.length>1?gl170a("Your other creatures earned experience too."):""}</div>`;
    if(C.kind==="leader"&&!(C.opts&&C.opts.trainer)){s.beaten.yolanda=Date.now();const w=C.T.win;end+=`<div lang="es"><b>${E170a(C.T.es)}: «${E170a(w[0])}»</b>${gl170a(w[1])}</div>`;say170a(w[0]);try{confetti()}catch(_){}sfx170a("win")}
    else if((C.kind==="rival"||C.kind==="leader")&&C.T&&C.T.win){const w=C.T.win;end+=`<div lang="es"><b>${E170a(C.T.es)}: «${E170a(w[0])}»</b>${gl170a(w[1])}</div>`;say170a(w[0]);sfx170a("win")}
    if(S.phase==="caught"){const F=S.foes[S.f],L=Math.max(F.lv,lv170a(lead)-1),first=own170a(F.id,L);C.newId=first?F.id:null;   /* s172: it arrives near your buddy's level */
      end+=first?`<div class="crsm">Llega a Nv ${lv170a(F.id)}, casi como tu llave, y queda en tu corral.${gl170a("It arrives near your buddy's level, in your corral.")}</div>`:`<div class="crsm">Ya la tenías: te trae colores de feria (solo se ve distinta).${gl170a("A repeat: a cosmetic colour variant.")}</div>`;
      try{confetti()}catch(_){}sfx170a("rank");say170a("¡Se vino contigo!");setTimeout(()=>play170a(SPX170a[F.id].phrase),1300)}
    ups.filter(u=>u[0]===lead).forEach(u=>{end+=`<div class="crsm">${E170a(fname170a(u[0],form170a(u[0])))}: ${u[2]==="cap"?"Nv "+u[1]+" es el tope de esta forma (la experiencia se guarda)":"sube a Nv "+u[1]}.</div>`});
    C.end=end;save170a();render170a();setTimeout(()=>evoShow170a(evoCheck170a()),500);return}
  if(S.phase==="lose"){try{st.hp=Math.ceil(maxHP()*.7)}catch(_){}if(C.T&&C.T.lose){C.end="";say170a(C.T.lose[0])}save170a()}
  render170a()}

/* ---------- juice (reduced motion: colour and sound only) ---------- */
function juiceHit170a(e){setTimeout(()=>{const a=document.getElementById("crArena"),f=document.getElementById("crFoe");if(!a)return;const rm=rm170a();
  pop170a((e.fit===2?"¡"+e.dmg+"!":String(e.dmg)),e.fit===2?"var(--gold)":e.fit===.5?"var(--ink2)":"var(--ink)");
  if(e.fit===.5)tone170a(180,.12);
  if(rm)return;a.classList.add("hs170");setTimeout(()=>a.classList.remove("hs170"),e.fit===2?120:70);if(f){f.classList.remove("crflash");void f.offsetWidth;f.classList.add("crflash")}
  if(e.fit===2){a.classList.remove("crshake");void a.offsetWidth;a.classList.add("crshake");try{const ok=W170a.TZ72&&TZ72.BARK&&TZ72.BARK.A&&TZ72.BARK.A.ok;if(ok){const s=sv170a();s.bk=((s.bk|0)+1)%ok.length;const l=ok[s.bk][0];play170a(l)}}catch(_){}}},30)}
function slide170a(){if(rm170a())return;setTimeout(()=>{const f=document.getElementById("crFoe");if(f){f.classList.remove("crslide");void f.offsetWidth;f.classList.add("crslide")}},30)}
function wobbleShow170a(S){const w=CR170a.ui.wob||{n:0,ok:false};CR170a.ui.wobbling=1;render170a();const f=document.getElementById("crFoe");const rm=rm170a();let k=0;
  const p=document.getElementById("crPanel");if(p)p.innerHTML=`<div class="crmsg">Invitando…${gl170a("Inviting…")}</div>`;
  const tick=()=>{if(k<Math.max(1,w.n)){k++;tone170a(300+k*120,.08);if(f&&!rm){f.classList.remove("crwob");void f.offsetWidth;f.classList.add("crwob")}return setTimeout(tick,450)}
    CR170a.ui.wobbling=0;if(S.phase==="caught"||S.phase==="flee")return end170a(CR170a.S,{t:"throw"});sfx170a("no");render170a()};setTimeout(tick,200)}
function evoShow170a(list){if(!list||!list.length)return;const [id,f0,f1]=list[0];const nm0=fname170a(id,f0),nm1=fname170a(id,f1),u=UI170a("evo");
  const d=document.createElement("div");d.className="overlay cr170evo"+(rm170a()?"":" cr170evoA");d.setAttribute("role","dialog");d.innerHTML=`<div class="crevo"><canvas data-cr170="${id}" data-f="${f1}" width="128" height="128" aria-hidden="true"></canvas><b class="crevn">${E170a(nm1)}</b><span>${E170a(u[0].replace("{X}",nm0).replace("{Y}",nm1))}</span>${gl170a(u[1].replace("{X}",nm0).replace("{Y}",nm1))}<button class="btn gold" id="crEvoOk">${key170a("A")} ¡Bacano!</button></div>`;
  document.body.appendChild(d);drawAll170a(d);try{sfx170a("rank")}catch(_){}say170a("¡Mira cómo creció!");setTimeout(()=>play170a(SPX170a[id].phrase),1300);
  const ok=d.querySelector("#crEvoOk");ok.onclick=()=>{d.remove();evoShow170a(list.slice(1));try{render170a()}catch(_){}};try{ok.focus({preventScroll:true})}catch(_){}}

/* ---------- wiring ---------- */
function wire170a(v){v.querySelectorAll("[data-cr]").forEach(b=>b.onclick=e=>{e.preventDefault();click170a(b)})}
function click170a(b){const a=b.dataset.cr,S=CR170a.S,s=sv170a();
  if(a==="leave")return leave170a();
  if(a==="pick"&&CR170a.scr==="starter"){const id=b.dataset.id;s.starter=id;own170a(id,2);s.partner=id;s.team=[id];migrate170a();save170a();toast170a("¡"+SPX170a[id].forms[0]+" arranca contigo! · "+SPX170a[id].forms[0]+" starts with you!");play170a(SPX170a[id].phrase);return show170a("route")}
  if(a==="route"){CR170a.S=null;return show170a("route")}
  if(a==="team"){CR170a.tab="team";CR170a.ui={};return show170a("team")}
  if(a==="tab"){CR170a.tab=b.dataset.t;CR170a.ui={};return render170a()}
  if(a==="partner"||a==="mkp"){const id=b.dataset.id;if(setPartner170a(id)){toast170a("¡"+fname170a(id,form170a(id))+" es tu llave! · Your buddy now");play170a(SPX170a[id].phrase)}if(a==="mkp"){b.disabled=true;return}return render170a()}
  if(a==="prep"){CR170a.prepX=null;CR170a.prep=b.dataset.k==="rival"?"rival":"leader";return show170a("prep")}
  if(a==="go"){const X=CR170a.prepX;CR170a.prepX=null;return fight170a(b.dataset.k,false,X&&X.k===b.dataset.k?X.o:undefined)}
  if(a==="fight")return fight170a(b.dataset.k);
  if(a==="retry"){try{st.hp=maxHP()}catch(_){}return fight170a(CR170a.ctx.kind,true,CR170a.ctx.opts)}
  if(!S)return;
  if(S.phase==="resolve"&&S.nextFoe==null&&["frase","truco","firma","invitar"].indexOf(a)>=0)advance170a();
  if(a==="frase"){const q=qFor170a(S.team[S.lead],CR170a.rng);if(!q)return toast170a("No hay preguntas listas.");CR170a.ctx.msg="";return act170a({t:"frase",q})}
  if(a==="truco"){const q=qFor170a(S.team[S.lead],CR170a.rng);if(!q)return;CR170a.ctx.msg="";return act170a({t:"truco",q})}
  if(a==="firma"){const q=qFor170a(S.team[S.lead],CR170a.rng);if(!q)return;CR170a.ctx.msg="";return act170a({t:"firma",q})}
  if(a==="listen"){const C=CR170a.ctx,F=S.foes[S.f];say170a(C.T&&C.T.intro?C.T.intro[0]:SPX170a[F.id].phrase);return}
  if(a==="relevoO"){CR170a.ui.relevo=1;return render170a()}
  if(a==="relevoX"){CR170a.ui.relevo=0;return render170a()}
  if(a==="relevo"){CR170a.ui.relevo=0;return act170a({t:"relevo",to:+b.dataset.i})}
  if(a==="pick")return act170a({t:"pick",k:+b.dataset.k});
  if(a==="next")return act170a({t:"next"});
  if(a==="invitar"){const iv=invite170a(S.foes[S.f].id,CR170a.rng);if(!iv)return;const sp=SPX170a[S.foes[S.f].id];CR170a.ui.heard=0;act170a({t:"invitar",line:iv.line,opts:iv.opts,marks:marks3170a(sp.step)});
    if(iv.line.voiced){setTimeout(()=>{if(play170a(iv.line.t))CR170a.ui.heard=1},250)}else say170a(iv.line.t);return}
  if(a==="reply")return act170a({t:"reply",k:+b.dataset.k,heard:!!CR170a.ui.heard});
  if(a==="tinto")return act170a({t:"tinto"});
  if(a==="throw")return act170a({t:"throw"});
  if(a==="back")return act170a({t:"back"});
  if(a==="run"){act170a({t:"run"});return}}
function advance170a(){const S=step170a(CR170a.S,{t:"next"},CR170a.rng,env170a());if(S!==CR170a.S)CR170a.S=S}
const onScr170a=()=>!!document.getElementById("cr170root");
function padX170a(){if(!onScr170a())return false;const S=CR170a.S,scr=CR170a.scr;
  if(scr==="battle"&&S){if((S.phase==="choose"||(S.phase==="resolve"&&S.nextFoe==null))&&!CR170a.ui.relevo){const b=document.querySelector('#cr170root [data-cr="'+(S.mode==="wild"?"invitar":"truco")+'"]');if(b&&!b.disabled)b.click()}
    else if(S.phase==="invite"){if(play170a(S.invite.line.t))CR170a.ui.heard=1}else if(S.phase==="odds"){const b=document.querySelector('#cr170root [data-cr="tinto"]');if(b&&!b.disabled)b.click()}}
  return true}
function padY170a(){if(!onScr170a())return false;const S=CR170a.S,scr=CR170a.scr;
  if(scr==="battle"&&S){if(S.phase==="choose"||(S.phase==="resolve"&&S.nextFoe==null)){const b=document.querySelector('#cr170root [data-cr="firma"],#cr170root [data-cr="listen"]');if(b&&!b.disabled)b.click()}else if(S.phase==="invite"&&!S.invite.eye){act170a({t:"eye"})}else if(S.phase==="caught"){const b=document.querySelector('#cr170root [data-cr="mkp"]');if(b&&!b.disabled)b.click()}}
  else if(scr==="route"){const b=document.querySelector('#cr170root [data-cr="team"]');if(b)b.click()}
  return true}
function hookXY170a(){if(W170a.HZx&&W170a.HZx.__z170a)return;const x0=W170a.HZx,y0=W170a.HZy;
  const X=function(){try{if(padX170a())return}catch(_){}return typeof x0==="function"?x0.apply(this,arguments):undefined};X.__z170a=1;W170a.HZx=X;
  const Y=function(){try{if(padY170a())return}catch(_){}return typeof y0==="function"?y0.apply(this,arguments):undefined};Y.__z170a=1;W170a.HZy=Y}
/* keyboard fallback: 1-4 answer; Escape never drops you out of a trainer fight */
document.addEventListener("keydown",e=>{if(!onScr170a()||!CR170a.S||CR170a.scr!=="battle")return;const S=CR170a.S;
  if(S.phase==="ask"&&/^[1-4]$/.test(e.key)){const b=document.querySelector('#cr170root [data-cr="pick"][data-k="'+(+e.key-1)+'"]');if(b&&!b.disabled){e.preventDefault();b.click()}}
  else if(e.key==="Escape"&&!(S.mode==="wild"&&["choose","resolve","stay"].indexOf(S.phase)>=0)){e.stopImmediatePropagation();e.preventDefault()}},true);

/* ---------- old wild fights stay for saves without a starter; with one, the tall grass is the route ---------- */
function wrapWild170a(){try{if(typeof wildEncounter!=="function"||wildEncounter.__z170a)return false;const W0=wildEncounter;
  const Wn=function(){if(started170a()){try{CR170a.back=null;return fight170a("wild")}catch(e){try{console.warn("cr170a wild",e)}catch(_){}}}return W0.apply(this,arguments)};
  Wn.__z170a=1;wildEncounter=Wn;W170a.wildEncounter=Wn;return true}catch(_){return false}}
/* ---------- the Parche hub: Rutas / Tu equipo / Barriodex ---------- */
function hub170a(){try{const v=view170a();if(!v||v.querySelector("#cr170hub"))return;const hub=v.querySelector(".c157hub");if(!hub)return;const col=hub.querySelector(".c157col.c157b")||hub.querySelector(".c157col")||hub;
  const s=sv170a(),st0=!!(s&&s.starter);
  col.insertAdjacentHTML("beforeend",`<div class="win hz-nogl" id="cr170hub"><div class="crhub2"><button class="btn" type="button" data-crh="route">Criaturas${gl170a(st0?"El monte de La Popa":"Pick your first creature")}</button><button class="btn" type="button" data-crh="team">Tu llave${gl170a("Buddy and corral")}</button><button class="btn" type="button" data-crh="dex">Barriodex${gl170a("Album")}</button></div></div>`);
  col.querySelectorAll("[data-crh]").forEach(b=>b.onclick=()=>{const k=b.dataset.crh;CR170a.back=()=>{try{W170a.HZparche122()}catch(_){toWorld()}};const s2=sv170a();migrate170a();
    if(!s2.starter)return show170a("starter");if(k==="route")return open170a();CR170a.tab=k==="dex"?"dex":"team";show170a("team")})}catch(e){try{console.warn("cr170a hub",e)}catch(_){}}}
let q170a=0;function obs170a(){const v=view170a();if(!v)return false;new MutationObserver(()=>{if(!q170a)q170a=requestAnimationFrame(()=>{q170a=0;hub170a()})}).observe(v,{childList:true,subtree:true});return true}
function boot170a(){addSpecies170a();wrapWild170a();hookXY170a();if(!boot170a.o)boot170a.o=obs170a()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot170a);else boot170a();
setTimeout(boot170a,0);addEventListener("load",()=>{boot170a();setTimeout(()=>{hookXY170a();wrapWild170a()},1500)});

W170a.HZcr170={open:()=>{CR170a.back=null;open170a()},route:()=>show170a("route"),team:t=>{CR170a.tab=t==="dex"?"dex":"team";show170a("team")},dex:()=>{CR170a.tab="dex";show170a("team")},
  starter:()=>show170a("starter"),fight:(k,o)=>{k=k||"wild";if(o&&o.trainer&&!o.noPrep){CR170a.prep=k;CR170a.prepX={k,o};return show170a("prep")}CR170a.prepX=null;return fight170a(k,false,o)},partner:()=>{const s=sv170a();return s?s.partner:null},setPartner:id=>setPartner170a(id),prep:k=>{CR170a.prepX=null;CR170a.prep=k==="rival"?"rival":"leader";show170a("prep")},state:()=>CR170a,core:CORE170a,needs:()=>NEEDS170a.slice(),
  _t:{sv:sv170a,idx:idx170a,lv:lv170a,form:form170a,mark:mark170a,next:next170a,qFor:qFor170a,evo:evoCheck170a,own:own170a,act:act170a,click:click170a,invite:invite170a,setLv:setLv170a,drawArt:drawArt170a,started:started170a,migrate:migrate170a,clip:clip170a,vk:vk170a,qStep:qStep170a,typeOf:typeOf170a,fname:fname170a,setPartner:setPartner170a}};
W170a.HZcr170a=1;
})();
