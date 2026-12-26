/* fx177d runtime (s177, fight length: a hits-to-kill budget). Injected by tools/fx177d.js after the other runtimes.
   One shared scope: every top-level name ends in 177d. No unseeded chance (none is needed), no timers for the player, nothing leaves the page.

   Before (cr170a): a foe's Vida was 16 + 5 x its level (x1.25 for Trancón) while your hit grew with your PLAYER level (base 10 -> 30,
   fed by every activity, doubled in happy hour), +5% per creature level, x1.0-1.4 rarity and x2 type fit. Nothing tied the two
   curves, so the answers needed to win fell from 3-4 to 1 as you played: one question per fight, no tension, no kit decisions,
   no «weaken it, then invite it».
   Now: each foe's Vida is a budget of right answers. At the start of a fight (cr170a's battle170a calls HZbattle177d, one edit in
   tools/fx177d.js), for every foe:
       e = your partner's plain Frase hit on it (exactly cr170a's formula: base x fit x (1 + .05 (Nv - 1)) x rarity, rounded)
       T = the target answers (below); Vida = round((T - .35) x e), so T plain hits win and T - 1 do not.
   T: wild 3 (+1 for a rare spirit, E/L, +1 for the Trancón twist); trainers 2 per creature and 3 for the ace (Seño Yolanda: her last
   two), so El Pelao = 5, El Pelao vuelve = 7, Seño Yolanda's Reto = 8 with a neutral partner. Then ±1, never a multiple:
       type   your type fits it: -1; it clashes: +1          (the damage numbers still show x2 / x0.5)
       level  your partner 3+ levels above it: -1; 2+ below: +1
       sharp  wild only: 90%+ of your last 10-12 first answers right: +1 (longer, richer fights once you are sharp)
   clamped to 2..5 per creature. Then the survivability cap (bounded dynamic difficulty): the exact chance that this fight knocks you
   out is computed from your Vida + Escudo, the miss damage, fx176c's foe hit (when it is in the page) and your accuracy estimate
   (trailing first answers, prior 0.5 over 4); while it is over 10%, one answer comes off the longest budget, never below 2 per
   creature, and to 1 only when even 2 each would knock you out more than 30% of the time (a trainer's last creature never goes to 1).
   So a struggling or hurt player gets shorter fights, a strong one longer ones; a miss still costs only Vida.
   Kits (Firma x2 / x2.5, Racha x3, Truco x3, picado +3, El Pelao's hint) and the foe's «firme» move it by about one answer, which is the
   point: they matter again. A creature that joins mid-fight (tw172a's «llamó a su parche») gets T = 2 with the same type / level rule
   (CR170core.foeMax is wrapped only while a fx177d fight is on screen).
   Honest: this changes only the foes' Vida. Nothing here writes the learning record, La escalera, marks, Brújula, rank, pesos or XP; the
   trailing hits it reads live in st.fx177d (additive {v:1,h:[]}, a bad value is rebuilt, other keys kept) and only set fight length.
   Kill switch: ON177d = false restores cr170a's Vida exactly.
   Pure core (window.HZfx177d.core: eHit, target, hpFor, pHat, koP, cap, scale, joinMax, mig, acc, push, tune) runs without a page
   (tools/fx177d_test.js). */(function(){
"use strict";
const W177d=typeof window!=="undefined"?window:globalThis;
if(W177d.HZfx177d)return;
const ON177d=true;   /* kill switch: false = cr170a's 16 + 5 x Nv Vida, untouched */
const TUNE177d={wild:3,trainer:2,ace:3,aces:1,leaderAces:2,joiner:2,rare:1,twist:1,min:2,max:5,delta:.35,lvUp:3,lvDown:2,accN:12,accHi:.9,accHiN:10,
  prior:.5,priorN:4,pLo:.3,pHi:.97,eps:.1,eps2:.3,carga:.2,firme:.2};   /* fx176c's move mix per foe turn (.55 golpe / .25 carga / .20 firme; firme once per foe, never two cargas in a row: carga ~.2) */
const K177d=()=>W177d.CR170core||null;
/* ===================== pure core ===================== */
/* your partner's plain Frase hit on F: cr170a's step170a arithmetic without Firma / Racha / guard / picado */
function eHit177d(m,F,base,fit){const fm=fit==null?1:fit;return Math.max(1,Math.round((base|0||11)*fm*(1+.05*((m.lv|0||1)-1))*(m.pow||1)))}
/* the answer budget for one foe. o = {mode, kind, slot, n (foes in the fight), fit, mLv, fLv, r (foe rarity), twist, acc ({ok, n}), joiner} */
function target177d(o){const U=TUNE177d,why=[];let T;
  if(o.joiner){T=U.joiner;why.push("joiner")}
  else if(o.mode==="trainer"){const aces=o.kind==="leader"?U.leaderAces:U.aces,n=Math.max(1,o.n|0);T=(o.slot|0)>=n-aces?U.ace:U.trainer;why.push(T===U.ace?"ace":"trainer")}
  else{T=U.wild;why.push("wild");if(o.r==="E"||o.r==="L"){T+=U.rare;why.push("rare")}if(o.twist==="Trancón"){T+=U.twist;why.push("twist")}}
  if(o.fit===2){T--;why.push("fit-")}else if(o.fit===.5){T++;why.push("fit+")}
  const d=(o.mLv|0||1)-(o.fLv|0||1);if(d>=U.lvUp){T--;why.push("lv-")}else if(d<=-U.lvDown){T++;why.push("lv+")}
  const a=o.acc;if(a&&!o.joiner&&o.mode!=="trainer"&&(a.n|0)>=U.accHiN&&a.ok/a.n>=U.accHi){T++;why.push("sharp+")}
  T=Math.max(U.min,Math.min(U.max,T));return{T,why}}
const hpFor177d=(T,e)=>Math.max(1,Math.round((T-TUNE177d.delta)*e));
/* your accuracy estimate: the trailing first answers with a cautious prior (0.5 over 4 answers), clamped */
function pHat177d(acc){const U=TUNE177d,ok=acc?acc.ok|0:0,n=acc?acc.n|0:0;return Math.max(U.pLo,Math.min(U.pHi,(ok+U.prior*U.priorN)/(n+U.priorN)))}
/* the chance this fight knocks you out, computed exactly (a small dynamic program over (foe, half-hits on it, damage, its «firme»),
   no dice): you need Ts[i] plain hits on foe i (Vida = (T - .35) x hit, so a halved hit leaves one more to do); each answer is right
   with p; a miss costs D; after every answer that does not finish a foe, that foe moves (fx176c): before its «firme» is spent
   golpe g0 (N_i) / carga c (nothing if you were right, 2 N_i if you missed) / firme f0 (no damage, your next right answer does half),
   after it golpe 1 - c. Knocked out when the damage reaches B (Vida + Escudo). Without fx176c (all N_i = 0) only misses cost Vida. */
function koP177d(Ts,p,D,Ns,B){if(!(B>0))return 0;const U=TUNE177d,c=U.carga,f0=U.firme,g0=1-c-f0,g1=1-c,q=1-p,nF=Ts.length;
  /* the state (foe, half-hits, damage, brace) packed into one integer key (d < B, h <= 2 max T): same insertion order as a string key,
     so the sums are identical, without building and splitting strings (the cap calls this up to ~15 times at a fight start) */
  const Bk=Math.ceil(B)+1,Hk=2*Math.max(1,...Ts)+2;
  let cur=new Map([[0,1]]),ko=0;
  for(let a=0;a<90&&cur.size;a++){const nx=new Map();
    const add=(i,h,d,fl,w)=>{if(w<=0)return;if(d>=B){ko+=w;return}const key=((i*Hk+h)*Bk+d)*3+fl;nx.set(key,(nx.get(key)||0)+w)};
    const foeMove=(i,h,d,fl,w,missed)=>{const N=Ns[i]|0;   /* the foe still standing acts */
      if(fl===0){add(i,h,d+N,0,w*g0);add(i,h,d+(missed?2*N:0),0,w*c);add(i,h,d,1,w*f0)}else{add(i,h,d+N,fl,w*g1);add(i,h,d+(missed?2*N:0),fl,w*c)}};
    for(const [key,w] of cur){const fl=key%3,r1=(key-fl)/3,d=r1%Bk,r2=(r1-d)/Bk,h=r2%Hk,i=(r2-h)/Hk;
      /* right: +2 halves, or +1 while it is braced (then the brace is spent) */
      const h1=h+(fl===1?1:2),fl1=fl===1?2:fl;
      if(h1>=2*Ts[i]){if(i+1<nF)add(i+1,0,d,0,w*p)}else foeMove(i,h1,d,fl1,w*p,false);
      foeMove(i,h,d+(D|0),fl,w*q,true)}
    cur=nx}
  return ko}/* the survivability cap: while the fight's knockout chance is over eps, take one answer off the longest budget. Floor 2 per creature;
   only when even all-2 would knock you out more than eps2 of the time may a creature go to 1 (a trainer's LAST creature never does;
   Seño Yolanda's first ace may, in that emergency only: protecting both raised struggling learners' knockouts, review s177) */
function cap177d(Ts,why,p,D,Ns,B,wild){const U=TUNE177d;let k=0;if(!(B>0))return Ts;
  const low=koP177d(Ts.map(()=>U.min),p,D,Ns,B)>U.eps2,fl=i=>low&&(wild||i<Ts.length-1)?1:U.min;
  while(k++<40&&koP177d(Ts,p,D,Ns,B)>U.eps){let j=-1;Ts.forEach((T,i)=>{if(T>fl(i)&&(j<0||T>Ts[j]))j=i});if(j<0)break;Ts[j]--;why[j]=(why[j]?why[j]+",":"")+"safe-"}
  return Ts}/* re-budget every foe of a fresh battle state (S from cr170a's battle170a). Returns S (mutated); a state it already did is left alone.
   env (optional): {ease} for the foe's hit (fx176c's dmg176c, when that runtime is in the page; without it foes don't hit back) */
function scale177d(S,acc,env){if(!ON177d||!S||!Array.isArray(S.foes)||!S.foes.length||S.s177d)return S;const K=K177d(),m=S.team&&S.team[S.lead|0];if(!K||!m)return S;
  env=env||{};const sp=K.sp||{},n=S.foes.length,info={v:1,T:[],e:[],why:[],old:[],p:0,cap:0};
  const X6=W177d.HZfx176c&&W177d.HZfx176c.core,dmg=typeof env.dmg==="function"?env.dmg:(X6&&typeof X6.dmg==="function"?(S1,F)=>X6.dmg(S1,F,env.ease==null?1:env.ease):null);
  const Ts=[],why=[],es=[],Ns=[];
  S.foes.forEach((F,i)=>{const s=sp[F.id]||{},fit=K.fit(m.type,F.type),e=eHit177d(m,F,S.base,fit);
    const t=target177d({mode:S.mode,kind:S.kind,slot:i,n,fit,mLv:m.lv,fLv:F.lv,r:s.r,twist:s.twist,acc});
    Ts.push(t.T);why.push(t.why.join(","));es.push(e);let N=0;try{N=dmg?(dmg(S,F)|0):0}catch(_){N=0}Ns.push(N)});
  const p=pHat177d(acc),T0=Ts.slice();cap177d(Ts,why,p,S.D|0,Ns,(S.hp|0)+(S.esc|0),S.mode!=="trainer");info.p=+p.toFixed(3);info.cap=T0.reduce((a,b)=>a+b,0)-Ts.reduce((a,b)=>a+b,0);
  S.foes.forEach((F,i)=>{const mx=hpFor177d(Ts[i],es[i]);info.old.push(F.max|0);info.T.push(Ts[i]);info.e.push(es[i]);info.why.push(why[i]);
    const frac=F.max>0?Math.max(0,Math.min(1,F.hp/F.max)):1;F.max=mx;F.hp=Math.max(F.hp>0?1:0,Math.round(mx*frac))});
  S.s177d=info;return S}
/* a creature that joins mid-fight: the same budget with T = 2 */
function joinMax177d(S,lv,s){const K=K177d(),m=S.team[S.lead|0];const fit=K.fit(m.type,s.type),e=eHit177d(m,{lv},S.base,fit);
  const t=target177d({joiner:1,fit,mLv:m.lv,fLv:lv});S.s177d.T.push(t.T);S.s177d.e.push(e);S.s177d.why.push(t.why.join(","));return hpFor177d(t.T,e)}
/* save: st.fx177d = {v:1, h:[0/1 ...]} (the last accN first answers in creature fights). Additive; a bad value is rebuilt, other keys kept */
function mig177d(x){const o=x&&typeof x==="object"&&!Array.isArray(x)?x:{};if(!Array.isArray(o.h))o.h=[];o.h=o.h.filter(v=>v===0||v===1).slice(-TUNE177d.accN);if(!o.v)o.v=1;return o}
function acc177d(o){const h=(o&&Array.isArray(o.h)?o.h:[]).slice(-TUNE177d.accN);return{ok:h.reduce((a,b)=>a+b,0),n:h.length}}
function push177d(o,ok){o=mig177d(o);o.h.push(ok?1:0);if(o.h.length>TUNE177d.accN)o.h=o.h.slice(-TUNE177d.accN);return o}
const CORE177d={on:ON177d,tune:TUNE177d,eHit:eHit177d,target:target177d,hpFor:hpFor177d,pHat:pHat177d,koP:koP177d,cap:cap177d,scale:scale177d,joinMax:joinMax177d,mig:mig177d,acc:acc177d,push:push177d};
const FX177d=W177d.HZfx177d={core:CORE177d,last:null};
/* the page or a vm with st: the trailing accuracy */
const sv177d=()=>{try{if(typeof st!=="undefined"&&st){st.fx177d=mig177d(st.fx177d);return st.fx177d}}catch(_){}return null};
/* fx164a's first-week / calm factor, the same one fx176c's foe hit reads */
const ease177d=()=>{try{const e=W177d.HZease164a&&W177d.HZease164a();if(e&&e.f>0)return +e.f}catch(_){}return 1};
/* cr170a's battle170a hands every new fight here (tools/fx177d.js) */
W177d.HZbattle177d=function(S){if(!ON177d)return S;const o=sv177d();const r=scale177d(S,o?acc177d(o):null,{ease:ease177d()});FX177d.last=r&&r.s177d||null;return r};
/* tw172a's mid-fight joiner asks CR170core.foeMax; while a fx177d fight is on screen it gets the joiner budget */
function wrapMax177d(){const K=K177d();if(!K||typeof K.foeMax!=="function"||K.foeMax.__z177d)return!!(K&&K.foeMax&&K.foeMax.__z177d);const f0=K.foeMax;
  const f=function(lv,s){try{if(ON177d&&s){const H=W177d.HZcr170,A=H&&H.state&&H.state(),S=A&&A.S;
      if(S&&S.s177d&&S.team&&S.team[S.lead|0]&&["choose","ask","resolve"].indexOf(S.phase)>=0)return joinMax177d(S,lv|0||1,s)}}catch(_){}return f0.apply(this,arguments)};
  f.__z177d=1;f.orig=f0;K.foeMax=f;return true}
wrapMax177d();
if(typeof document==="undefined"||!document.getElementById)return;

/* ===================== page ===================== */
/* every graded pick in a creature fight feeds the trailing accuracy (after cr170a's own handler ran: the turn must have moved) */
function onPick177d(e){const b=e.target&&e.target.closest&&e.target.closest('#cr170root [data-cr="pick"]');if(!b||b.disabled)return;
  const H=W177d.HZcr170,A=H&&H.state&&H.state(),S0=A&&A.S;if(!S0||S0.phase!=="ask"||!S0.q||!S0.s177d)return;const t0=S0.turn|0;
  setTimeout(()=>{try{const A1=H.state(),S1=A1&&A1.S;if(!S1||S1===S0||(S1.turn|0)!==t0+1||typeof S1.lastOk!=="boolean")return;
    st.fx177d=push177d(st.fx177d,S1.lastOk);
    /* no extra save per answer (the game saves often; this only sets the next fight's length): once when the fight ends, because
       cr170a's own end-of-fight save ran before this push */
    if(["win","lose","caught","ran","flee"].indexOf(S1.phase)>=0){try{if(typeof save==="function")save()}catch(_){}}}catch(_){}},0)}
document.addEventListener("click",onPick177d,true);
function boot177d(){sv177d();wrapMax177d()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot177d);else boot177d();
addEventListener("load",boot177d);
})();
