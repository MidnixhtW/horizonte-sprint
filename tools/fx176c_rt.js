/* fx176c runtime (Dre S9 fix #3: the fight and the catch, honest). Injected by tools/fx176c.js after every other step's runtime.
   One shared scope: every top-level name ends in 176c. Seeded chance only (no unseeded rolls), no timers for the player, nothing leaves the page.
   1  The foe takes a turn after every answer, and you see it coming: before you answer, its card shows its next move (a readable threat):
        golpe  «Va a atacar: −N vida»            it hits for N whatever you answer
        carga  «Está cogiendo impulso: −2N vida si fallas»   a right answer stops it (0 damage), a miss lets the 2N hit land
        firme  «Se va a cubrir»                 it braces: your next hit does half (the old hidden foe truco, now announced)
      (inside the foe's card, under its name; at ts1/ts2 the English sub-line of the telegraph is hidden so the arena keeps its rows)
      N = max(1, round(maxVida x (0.055 + 0.008 x foe Nv) x fit x max(0.7, ease))); fit 1.5 when its type fits yours, 0.5 when it
      clashes; ease = fx164a's first-week / calm factor (the miss damage uses it in full; here it is floored at 0.7 so a first-week
      foe still lands 1-2). Hits go through Escudo first.
      The hit lands about 0.4 s after your own hit (un174d's HZhit174d hitstop + number on your sprite, a flash, a shake on a charged hit).
      A knockout costs only the fight (cr170a already: Vida back to 70%, nothing else). The foe's hits are scratches: after a win, a catch
      or a run they heal back (+N vida), so the stakes stay inside the fight and the Vida economy outside it is unchanged.
   2  Catch odds: never «sure». cr170b's 90%+ = 100% band is removed; the odds shown are the clamped p in [5%, 95%] the throw uses.
   3  The tinto is honest: it adds its +10 points on top of the Vida-bar ceiling (still clamped to 95%); the button shows the real gain
      («+10 %», or «+5 %» near the cap) and is off at the cap («ya está en el tope»), so $5 never buys nothing.
   4  Evolution is more than a recolour: form 2 grows a crest (3 spikes), form 3 a bigger one (5 taller spikes) beside cr170a's crown
      (spikes stand where the sprite has a free row above, so the outline changes; with no room a spike ends as a coloured ridge); the
      overlay shows before → after and the move it brings (form 2: «Nueva jugada: Firma …», form 3: «Mejoró su Firma: Súper …»)
      and the new level cap.
   Pure core (window.HZfx176c.core: init, choose, wrap, dmg, gain, odds) runs without a page (tools/fx176c_test.js simulates fights in a vm). */
(function(){
"use strict";
const W176c=typeof window!=="undefined"?window:globalThis;
if(W176c.HZfx176c)return;
const K176c=()=>W176c.CR170core||null;
function rng176c(seed){let a=(seed>>>0)||1;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function hash176c(parts){let h=2166136261;for(const c of parts.join(":"))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h||1}
function ease176c(){try{const e=W176c.HZease164a&&W176c.HZease164a();if(e&&e.f>0)return +e.f}catch(_){}return 1}
const TUNE176c={per0:.055,perLv:.008,trainer:1,fit2:1.5,fitH:.5,golpe:.55,carga:.25,easeMin:.7};
/* ===================== pure core ===================== */
/* one foe hit, before Escudo */
function dmg176c(S,F,ease){const K=K176c(),m=S.team[S.lead]||{};const ff=K&&K.fit?K.fit(F.type,m.type):1;const fm=ff===2?TUNE176c.fit2:ff===.5?TUNE176c.fitH:1;
  const per=(TUNE176c.per0+TUNE176c.perLv*Math.max(1,F.lv|0))*(S.mode==="trainer"?TUNE176c.trainer:1);
  return Math.max(1,Math.round((S.mh|0||27)*per*fm*Math.max(TUNE176c.easeMin,ease==null?1:ease)))}
/* the foe's next move, seeded by the fight seed, the turn and the foe slot (it never reads the pending question) */
function choose176c(S,ease){const I=S.i176c,F=S.foes[S.f];if(!I||!F||F.hp<=0)return S;
  const r=rng176c((I.seed^Math.imul((S.turn|0)+1,0x9E3779B1)^Math.imul((S.f|0)+1,0x85EBCA6B))>>>0);const x=r();
  let k=x<TUNE176c.golpe?"golpe":x<TUNE176c.golpe+TUNE176c.carga?"carga":"firme";
  if(k==="firme"&&!F.truco)k="golpe";
  if(k==="carga"&&I.k==="carga"&&I.f===S.f)k="golpe";   /* never two wind-ups in a row */
  if((S.turn|0)===0&&k==="carga")k="golpe";               /* the first read of a fight is a plain attack */
  I.k=k;I.f=S.f|0;I.n=dmg176c(S,F,ease);I.at=S.turn|0;return S}
function init176c(S,seed,ease){if(!S||!Array.isArray(S.foes))return S;S.i176c={seed:(seed>>>0)||1,k:null,f:S.f|0,n:0,at:0,taken:0,acts:0,healed:0};return choose176c(S,ease)}
/* the page path takes the hit through fx163a/fx164a's Escudo rule and st.hp (like cr170a's env.half, without its pop); the pure path works on S */
function take176c(S,d){d=Math.max(0,d|0);
  if(typeof st!=="undefined"&&st&&typeof W176c.HZtake163a==="function"){const b={mode:"wild",ag163a:S.esc|0};let r=d;try{r=W176c.HZtake163a(b,d)}catch(_){}
    st.hp=Math.max(0,(st.hp|0)-r);S.esc=Math.max(0,b.ag163a|0);S.hp=st.hp|0;return{d:r,soak:d-r}}
  const a=Math.min(S.esc|0,d);S.esc=(S.esc|0)-a;const r=d-a;S.hp=Math.max(0,(S.hp|0)-r);return{d:r,soak:a}}
/* the foe acts on the move it showed */
function act176c(S,S0,I,F){const F0=S0.foes[S0.f],tan=!!(F0&&F0.tan>0);I.acts++;
  if(I.k==="firme"){if(F.truco){F.truco=false;F.guard=1;S.ev.push({t:"foetruco",i:S.f})}S.ev.push({t:"foe176c",k:"firme",i:S.f,d:0,quiet:1});return}
  if(I.k==="carga"&&S.lastOk){S.ev.push({t:"foe176c",k:"carga",broke:1,i:S.f,d:0});return}
  let d=I.k==="carga"?I.n*2:I.n;if(tan)d=Math.ceil(d/2);
  const r=take176c(S,d);I.taken+=r.d;S.ev.push({t:"foe176c",k:I.k,i:S.f,d:r.d,soak:r.soak,tan:tan?1:0});
  if(S.hp<=0)S.phase="lose"}
/* the catch odds with or without the tinto, from the same formula the throw uses */
function odds176c(S,tinto){const K=K176c(),F=S.foes[S.f],s=((K&&K.sp)||{})[F.id]||{},I=S.invite||{};
  return K.catchP({r:s.r,hp:F.hp,max:F.max,reply:I.reply,marks:I.marks,ear:I.ear,tinto:!!tinto,fails:(S.catch&&S.catch.fails)|0})}
/* what the tinto would add, in whole percent as shown */
function gain176c(S){if(!S||!S.catch||S.catch.tinto||!S.invite||S.invite.reply==null)return 0;try{return Math.max(0,Math.round(odds176c(S,true)*100)-Math.round(odds176c(S,false)*100))}catch(_){return 0}}
/* cr170a's step170a calls this (an edit in tools/fx176c.js): step0 is the original step */
function wrap176c(step0,S0,inp,rng,env){const t=inp&&inp.t;const K=K176c();env=env||(K&&K.env0);
  if(t==="tinto"&&S0&&S0.phase==="odds"&&gain176c(S0)<=0)return S0;   /* a tinto at the cap would buy nothing */
  const S=step0(S0,inp,rng,env);if(S===S0||!S||!S.i176c)return S;const I=S.i176c,F=S.foes[S.f],ea=ease176c();
  if(t==="pick"&&S.phase==="resolve"&&S.nextFoe==null&&F&&F.hp>0&&S.hp>0&&I.k)act176c(S,S0,I,F);
  if(S.phase==="lose")return S;
  const F2=S.foes[S.f];
  if(F2&&F2.hp>0&&["choose","ask","resolve"].indexOf(S.phase)>=0&&((t==="pick"&&S.nextFoe==null)||I.f!==(S.f|0)))choose176c(S,ea);
  if(["win","caught","ran","flee"].indexOf(S.phase)>=0&&I.taken>0&&!I.healed){I.healed=1;let n=0;try{n=env&&env.heal?env.heal(S,I.taken):0}catch(_){}if(n>0)S.ev.push({t:"heal",n,s176c:1})}
  return S}
const CORE176c={rng:rng176c,hash:hash176c,dmg:dmg176c,choose:choose176c,init:init176c,wrap:wrap176c,gain:gain176c,odds:odds176c,tune:TUNE176c};
const FX176c=W176c.HZfx176c={core:CORE176c,hits:[],log:[]};
W176c.HZstep176c=wrap176c;
if(typeof document==="undefined"||!document.getElementById)return;

/* ===================== page ===================== */
const E176c=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const gl176c=en=>`<span class="en154 cren">${E176c(en)}</span>`;
const rm176c=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){return false}};
const H176c=()=>W176c.HZcr170||null;
const fn176c=(id,f)=>{try{return H176c()._t.fname(id,f)}catch(_){const s=((K176c()||{}).sp||{})[id];return s?s.forms[Math.max(0,(f|0||1)-1)]:id}};
const day176c=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
/* a new fight: its seed is the day, the save's fight counter and its foes */
W176c.HZinit176c=function(S){if(!S)return S;let sq=0;try{sq=H176c()._t.sv().seq|0}catch(_){}
  return init176c(S,hash176c(["176c",day176c(),sq,S.mode,(S.foes||[]).map(f=>f.id+":"+f.lv).join(",")]),ease176c())};
/* the telegraph on the foe's card (choose, ask and the result panel), always the move that comes after your next answer */
W176c.HZtele176c=function(S){const I=S&&S.i176c,F=S&&S.foes[S.f];if(!I||!I.k||!F||F.hp<=0||["choose","ask","resolve"].indexOf(S.phase)<0||(S.phase==="resolve"&&S.nextFoe!=null))return "";
  /* no name: the line sits inside the foe's own card, under its name (shorter, so it stays one line and the arena keeps its size at ts1/ts2) */
  const n=I.n|0;let es,en,v;
  if(I.k==="carga"){v=2*n;es=`Está cogiendo impulso: −${v} vida si fallas`;en=`Winding up: ${v} damage if you miss. A right answer stops it.`}
  else if(I.k==="firme"){v=0;es="Se va a cubrir";en="Next it braces: your next hit does half."}
  else{v=n;es=`Va a atacar: −${v} vida`;en=`Next it attacks for ${v}, whatever you answer.`}
  return `<div class="crint176c k-${I.k}" role="status" data-k="${I.k}" data-n="${v}"><b lang="es">${E176c(es)}</b>${gl176c(en)}</div>`};
/* the result line for the foe's move, and its hit on your sprite */
function hit176c(e){setTimeout(()=>{const a=document.getElementById("crArena"),me=document.getElementById("crMe");if(!a||!me)return;const rm=rm176c();
  let own=false;const H=W176c.HZhit174d;if(typeof H==="function"&&e.d>0){try{own=!!H({dmg:e.d,fit:1,od:e.k==="carga",foe176c:1},a,me,rm)}catch(_){}}
  if(!rm){me.classList.remove("hurt176c");void me.offsetWidth;me.classList.add("hurt176c");setTimeout(()=>{try{me.classList.remove("hurt176c")}catch(_){}},320);
    if(!own&&e.k==="carga"){a.classList.remove("crshake");void a.offsetWidth;a.classList.add("crshake")}}
  try{if(typeof tone==="function")tone(150,.09)}catch(_){}
  FX176c.hits.push({d:e.d,k:e.k,own,at:Math.round(performance.now())});if(FX176c.hits.length>60)FX176c.hits.shift()},420)}
W176c.HZmsg176c=function(e,S){FX176c.log.push({k:e.k,d:e.d|0,broke:!!e.broke,turn:S.turn});if(FX176c.log.length>200)FX176c.log.shift();
  if(e.quiet)return "";const F=S.foes[e.i]||S.foes[S.f],nm=fn176c(F.id,F.form);
  /* «Frenaste el golpe», not «Lo frenaste»: Tilde Perdida, Hicotea and La Duda are feminine, so no pronoun that has to agree */
  if(e.k==="carga"&&e.broke)return ` <span class="crfoe176c ok"><b lang="es">Frenaste el golpe: ${E176c(nm)} perdió el impulso.</b>${gl176c("You stopped its wind-up: no damage.")}</span>`;
  hit176c(e);const es=(e.k==="carga"?`${nm} te dio duro`:`${nm} te atacó`)+": "+(e.d?"−"+e.d+" vida":"el escudo aguantó")+(e.tan?" (enredado: pegó la mitad)":"")+".";
  return ` <span class="crfoe176c"><b lang="es">${E176c(es)}</b>${gl176c(e.k==="carga"?"Its charged hit landed.":e.d?"It hit back.":"Your shield took it.")}</span>`};
/* the catch panel: the cap note and an honest tinto button */
W176c.HZodds176c=function(S){return Math.round((S.p||0)*100)>=95?`<span class="crsm crcap176c">es el tope${gl176c("95% is the most it gets")}</span>`:""};
W176c.HZtinto176c=function(S,can,cost,kx){const p0=Math.round((S.p||0)*100);
  if(S.catch&&S.catch.tinto)return `<button class="btn" data-cr="tinto" disabled>${kx} Ya se tomó el tinto${gl176c("Coffee given: the odds above include it")}</button>`;
  const g=gain176c(S);
  if(g<=0)return `<button class="btn" data-cr="tinto" disabled data-cap176c="1">${kx} Tinto: ya está en el tope${gl176c("At the cap: a coffee would not change the odds, so it is off")}</button>`;
  return `<button class="btn" data-cr="tinto" ${can?"":"disabled"} data-gain176c="${g}">${kx} Ofrecer un tinto ($${cost}): +${g} %${gl176c("Raises the odds from "+p0+"% to "+(p0+g)+"%, once")}</button>`};
/* tw172a turns the tinto button on for a free-tinto token; at the cap it stays off (and a click there is swallowed before tw172a sees it) */
function capFix176c(){document.querySelectorAll('#cr170root [data-cr="tinto"][data-cap176c]').forEach(b=>{if(!b.disabled)b.disabled=true;
  /* tw172a also appends «· gratis» to the button it switches on; on the off cap button that tag would promise a free coffee that cannot be had */
  b.querySelectorAll(".crsm").forEach(x=>{if(/gratis/.test(x.textContent))x.remove()})})}
addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest('#cr170root [data-cr="tinto"]');if(!b)return;
  if(b.hasAttribute("data-cap176c")){e.stopImmediatePropagation();e.preventDefault();b.disabled=true}},true);
/* ---------- evolution: a crest on the sprite, and the overlay shows before → after and the move ---------- */
function evoArt176c(c,id,form){const f=form|0;if(f<2||!c||!c.getContext)return;const W=c.width,H=c.height;if(W<16||H<16)return;
  const sc=Math.floor(Math.min(W,H)/16)||1,ox=Math.floor((W-16*sc)/2),oy=Math.floor((H-16*sc)/2),g=c.getContext("2d");let im;try{im=g.getImageData(0,0,W,H)}catch(_){return}const p=im.data;
  const cell=(x,y)=>{if(x<0||y<0||x>15||y>15)return null;const px=ox+x*sc+(sc>>1),py=oy+y*sc+(sc>>1);if(px>=W||py>=H)return null;const i=(py*W+px)*4;return p[i+3]>8?[p[i],p[i+1],p[i+2]]:null};
  const G=[];let x0=16,x1=-1;for(let y=0;y<16;y++){G[y]=[];for(let x=0;x<16;x++){const v=cell(x,y);G[y][x]=v;if(v){x0=Math.min(x0,x);x1=Math.max(x1,x)}}}if(x1<0)return;
  /* cr170a's form-3 crown (#ffd34d) is not body: the crest never takes its colour and never stands on it */
  const crown=v=>!!v&&v[0]>=245&&v[1]>=200&&v[1]<=222&&v[2]<=95;
  /* the crest colour: the most saturated body colour (a bright beak, shell or fur) */
  let best=null,bs=-1;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const v=G[y][x];if(!v||crown(v))continue;const mx=Math.max(v[0],v[1],v[2]),mn=Math.min(v[0],v[1],v[2]),s=mx-mn+(mx>200?20:0);if(s>bs&&mx>90){bs=s;best=v}}
  const col=best?`rgb(${best[0]},${best[1]},${best[2]})`:"#e8ecf4";
  const top=x=>{for(let y=0;y<16;y++)if(G[y][x])return y;return 16};
  /* spike columns: on body, never on the crown; columns with a free row above first (so the outline really changes), then nearest the
     body's centre; spaced 2 apart, 1 apart only if the body is too narrow */
  const n=f>=3?5:3,hmax=f>=3?4:3,cx=Math.round((x0+x1)/2),cand=[],all=[];
  for(let x=x0;x<=x1;x++){const t=top(x);if(t<16&&!crown(G[t][x]))all.push(x)}
  /* head columns first (top within 2 rows of the highest body row), so a spike never sprouts from a shoulder or the chest's side edge */
  const tmin=all.reduce((m,x)=>Math.min(m,top(x)),16),sc176c=x=>(top(x)>=1?2:0)+(top(x)<=tmin+2?1:0);
  all.sort((a,b)=>(sc176c(b)-sc176c(a))||(Math.abs(a-cx)-Math.abs(b-cx))||(a-b));
  for(const gap of [2,1])for(const x of all)if(cand.length<n&&cand.indexOf(x)<0&&cand.every(y=>Math.abs(y-x)>=gap))cand.push(x);
  cand.sort((a,b)=>a-b);const mid=(cand.length-1)/2;let drawn=0,cells=0;
  g.fillStyle=col;
  /* each spike grows up into free space; where the sprite already touches the top it becomes a coloured ridge on the head instead */
  cand.forEach((x,i)=>{const h=Math.max(2,hmax-Math.round(Math.abs(i-mid))),t=top(x);let up=0;
    for(let k=1;k<=h;k++){const y=t-k;if(y<0||G[y][x])break;g.fillRect(ox+x*sc,oy+y*sc,sc,sc);up++}
    let rid=0;for(let y=t;up+rid<2&&y<16;y++){if(!G[y][x]||crown(G[y][x]))break;g.fillRect(ox+x*sc,oy+y*sc,sc,sc);rid++}
    if(up+rid>0){drawn++;cells+=up+rid}});
  c.dataset.crest176c=String(drawn);c.dataset.crestpx176c=String(cells)}
W176c.HZevoArt176c=evoArt176c;
W176c.HZevo176c=function(d,id,f0,f1){const box=d&&d.querySelector(".crevo"),cv=box&&box.querySelector("canvas[data-cr170]");const K=K176c();if(!cv||!K)return;
  /* before → after (the new form stays the first canvas: tw172a's branch choice reads it) */
  const pair=document.createElement("div");pair.className="crpair176c";cv.replaceWith(pair);pair.appendChild(cv);
  pair.insertAdjacentHTML("beforeend",`<span class="crarr176c" aria-hidden="true">→</span><canvas class="crold176c" data-cr170="${E176c(id)}" data-f="${f0|0||1}" width="64" height="64" aria-hidden="true"></canvas>`);
  const k=K.kit(id),sig=k.sig||["Firma",""],fx=((K.data||{}).fx_ui||{})[k.fx]||"",c0=K.capLv(f0),c1=K.capLv(f1);
  const mv=f1>=3?(f0>=2?[`Mejoró su Firma: Súper ${sig[0]} +`,`Upgraded move: x2.5 damage, twice a fight${fx?", "+fx:""}`]:[`Nueva jugada: Súper ${sig[0]} +`,`New move: x2.5 damage, twice a fight${fx?", "+fx:""}`]):[`Nueva jugada: Firma ${sig[0]}`,sig[1]||("x2 damage"+(fx?", "+fx:""))];
  const ok=box.querySelector("#crEvoOk");const h=`<div class="crnew176c"><span class="crlbl" lang="es">${E176c(mv[0])}</span>${gl176c(mv[1])}<span class="crsm" lang="es">Ahora puede subir hasta Nv ${c1} (antes ${c0}).</span>${gl176c("Level cap "+c0+" → "+c1)}</div>`;
  if(ok)ok.insertAdjacentHTML("beforebegin",h);else box.insertAdjacentHTML("beforeend",h);d.dataset.evo176c=f0+">"+f1};
/* boot: keep the cap fix after every re-render (tw172a's observer can switch the button on) */
function boot176c(){const v=document.getElementById("view");if(!v||boot176c.on)return;boot176c.on=1;
  new MutationObserver(capFix176c).observe(v,{childList:true,subtree:true,attributes:true,attributeFilter:["disabled"]})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot176c);else boot176c();
addEventListener("load",boot176c);
})();
