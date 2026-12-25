/* cr170b runtime snippets (s171, creature screens fix pass). tools/cr170b.js splices each section below into cr170a's runtime
   (the <script id="cr170a_rt"> block) at an exact anchor. Same closure as cr170a, so cr170a's names are in scope; new names end in 170b.
   Sections: core (pure, no page), defs (page helpers), vBattle (the fight screen, classic layout). Seeded chance only (no unseeded rolls), no timers. */
//==== core
/* a shown chance of 90% or more is a sure thing: the odds jump to 100% (shown as 100%, rolled as 100%), so a «95%» never fails */
const SURE170b=.9;
/* the first wild fights prefer species you don't own yet (until you own 3), picked by weight with the fight's seeded rng; then repeats are fine */
function spawnPref170b(route,next,seen,own,rng){own=own||{};const T=spawnable170a(route,next,seen),un=T.filter(r=>!own[r.sp]);
  if(!un.length||Object.keys(own).length>=3)return spawn170a(route,next,seen,rng);
  const tot=un.reduce((a,r)=>a+r.w,0);let x=rng()*tot,row=un[un.length-1];for(const r of un){if((x-=r.w)<0){row=r;break}}
  return{sp:row.sp,lv:row.lv[0]+Math.floor(rng()*(row.lv[1]-row.lv[0]+1)),pref:1}}
/* the odds ceiling by the foe's Vida bar (before the pity bonus): above half 70%, above 30% 85%, at 30% or less 95% (so 100%, sure).
   The pity bonus (+15% after 2 failed throws) goes on top, so two misses on a mid bar also make it sure. */
function capHp170b(o){const r=o.max>0?Math.max(0,Math.min(o.max,o.hp))/o.max:1;return r>.5?.7:r>.3?.85:.95}
/* one seed per throw: the day, the fight number, a saved throw counter, the creature, its fails and the turn (FNV-1a) */
function rollSeed170b(parts){let h=2166136261;for(const c of parts.join(":"))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h||1}
//==== defs
/* the seed of the next throw; the counter is saved, so a reload never replays the same roll */
function roll170b(){const s=sv170a(),S=CR170a.S;s.rolls=(s.rolls|0)+1;save170a();const F=S&&S.foes[S.f];
  return rollSeed170b([today170a(),s.seq|0,s.rolls,F?F.id:"",S?S.catch.fails|0:0,S?S.turn|0:0])}
/* after every Frase / Truco answer: the right Spanish line and what it means (English sub-line), in the same panel */
const isEn170b=t=>/\b(the|you|what|how|do|does|is|are|say|which|word|means?|would|like|your|my|it|an?|when|where|who|can)\b/i.test(t)&&!/[¿¡áéíóúñ]/i.test(t);
function teach170b(q,ok){if(!q||!Array.isArray(q.opts))return "";const rt=q.opts.find(o=>o.ok);if(!rt)return "";let it=null;try{it=IBY[q.id]||null}catch(_){}
  const p=String(q.q||""),quoted=/["“]([^"”]{2,80})["”]/.exec(p);let en="";
  if(quoted&&isEn170b(quoted[1]))en=quoted[1];else if(isEn170b(p)&&!(it&&it.kind==="m"))en=p.replace(/\s*\([^)]*\)\s*$/,"");else en=q.why||(it&&it.why)||"";
  return `<div class="crteach170b" lang="es"><span class="crlbl">${ok?"¡Eso! Así se dice:":"Así se dice:"}</span> <b>«${E170a(rt.t)}»</b>${en?gl170a(en):""}</div>`}
/* fill the 1280x800 stage: the root takes the height left under it (in the #view zoom of ts1 / ts2), then each big sprite gets the
   largest whole multiple of its 16x16 art that fits its box, redrawn at that size so the pixels stay crisp */
function fit170b(v){const R=v&&v.querySelector("#cr170root");if(!R)return;const z=parseFloat(getComputedStyle(v).zoom)||1;
  R.style.height="10px";const r0=R.getBoundingClientRect(),visual=Math.abs(r0.height-10*z)<1.5,topV=visual?r0.top:r0.top*z;
  const pb=(parseFloat(getComputedStyle(v).paddingBottom)||0)+(parseFloat(getComputedStyle(v.parentElement).paddingBottom)||0);
  let H=Math.max(320,Math.floor((innerHeight-topV)/z-pb-4));R.style.height=H+"px";
  for(let k=0;k<3;k++){const over=document.scrollingElement.scrollHeight-innerHeight;if(over<=0)break;H-=Math.ceil(over/z)+1;R.style.height=H+"px"}
  R.querySelectorAll("canvas[data-big]").forEach(c=>{const b=c.parentElement;if(!b)return;const k=Math.max(2,Math.min(+c.dataset.big||8,Math.floor(Math.min(b.clientWidth,b.clientHeight)/16)));
    const px=16*k;if(c.width!==px){c.width=px;c.height=px}c.style.width=c.style.height=px+"px";drawCr170a(c,c.dataset.cr170,+c.dataset.f||1,c.dataset.boss==="1",c.dataset.flip==="1")})}
/* juice: a catch = gold flash + sparkles, a small hop, then it shrinks toward your team (about 0.7 s, after ~1 s of wobbles); an evolution
   gets a bigger version. Never blocks input: the panel with its buttons is already on screen. Reduced motion: a still gold glow + the sounds. */
const chime170b=n=>{try{const J=W170a.HZjuice169e&&W170a.HZjuice169e.snd;if(J&&typeof J.chime==="function"){J.chime(n);return true}}catch(_){}return false};
function sparks170b(box,n,cls){if(!box)return;let h="";for(let i=0;i<n;i++){const a=i/n*Math.PI*2;h+=`<i class="crspk170b" style="--dx:${Math.round(Math.cos(a)*90)}%;--dy:${Math.round(Math.sin(a)*90)}%"></i>`}
  const w=document.createElement("span");w.className="crspks170b "+(cls||"");w.setAttribute("aria-hidden","true");w.innerHTML=h;box.appendChild(w);setTimeout(()=>{try{w.remove()}catch(_){}},1200)}
function caughtFx170b(){const f=document.getElementById("crFoe");if(!chime170b(4))sfx170a("rank");if(!f)return;
  if(rm170a()){f.classList.add("crglow170b");return}
  f.classList.remove("crcatch170b");void f.offsetWidth;f.classList.add("crcatch170b");sparks170b(f.parentElement,8)}
function evoFx170b(d){const c=d&&d.querySelector("canvas");try{const J=W170a.HZjuice169e&&W170a.HZjuice169e.snd;if(J&&typeof J.rise==="function")J.rise();else chime170b(5)}catch(_){}
  if(!c)return;if(rm170a()){c.classList.add("crglow170b");return}c.classList.add("crevo170b");sparks170b(d.querySelector(".crevo"),12,"big");try{confetti()}catch(_){}}
//==== vBattle
function vBattle170a(){const S=CR170a.S,C=CR170a.ctx;if(!S)return "";const F=S.foes[S.f],M=S.team[S.lead],ui=CR170a.ui;
  const fm=fit170a(M.type,F.type);const fitTxt=fm===2?"Le cae bien":fm===.5?"Le cae mal":"Normal";
  const foeTeam=S.foes.length>1?`<span class="crfp" role="img" aria-label="${S.foes.filter(x=>x.hp>0).length} de ${S.foes.length}">${S.foes.map((x,i)=>`<i class="${x.hp>0?"on":""}${i===S.f?" cur":""}"></i>`).join("")}</span>`:"";
  const tele=S.telegraph?`<div class="crtele" role="status">${E170a(S.who)} va a cambiar a ${E170a(foeName170a(S.foes[S.telegraph.to]))}…${gl170a((C.whoEn||S.who)+" is about to swap in "+foeName170a(S.foes[S.telegraph.to]))}</div>`:"";
  const head=`<div class="crhd"><h1>${E170a(S.title)}${S.who&&S.who!==S.title?" · "+E170a(S.who):""}</h1>${S.mode==="wild"&&["choose","resolve","stay"].indexOf(S.phase)>=0?`<button class="btn sm" data-back data-cr="run">${key170a("B")} Huir${gl170a("Run")}</button>`:""}</div>`;
  /* classic layout: the foe top right with its card top left, your lead bottom left with its card bottom right (with the fit tag), the actions under it */
  const arena=`<div class="crarena cr170b${F.hp<=0?" down":""}" id="crArena">
    <div class="crinfo crfoeinfo"><b class="crnm">${E170a(foeName170a(F))}</b><span class="crln">Nv ${F.lv} ${tag170a(F.type)}${F.guard?` <span class="crst">firme</span>`:""}${F.tan?` <span class="crst">enredado ${F.tan}</span>`:""}${F.pic?` <span class="crst">picado ${F.pic}</span>`:""}</span>${bar170a(F.hp,F.max,"foe",foeName170a(F)+" vida")}${foeTeam}${tele}</div>
    <div class="crspr crfoespr"><canvas id="crFoe" data-cr170="${F.id}" data-f="${F.form}" data-flip="1" data-big="12" width="96" height="96" aria-hidden="true"></canvas></div>
    <div class="crspr crmespr"><canvas id="crMe" data-cr170="${M.id}" data-f="${M.form}" data-big="12" width="96" height="96" aria-hidden="true"></canvas></div>
    <div class="crinfo crmeinfo"><b class="crnm">${E170a(fname170a(M.id,M.form))}</b><span class="crln">Nv ${M.lv} ${chip170a(mark170a(M.step))} ${tag170a(M.type)} <span class="crfit f${String(fm).replace(".","")}">${E170a(fitTxt)}${gl170a(fm===2?"It fits":fm===.5?"It clashes":"Neutral")}</span></span>
      <span class="crln">Tu vida ${S.hp}/${S.mh}${S.esc?" · Escudo "+S.esc:""}</span>${bar170a(S.hp,S.mh,"hp","Tu vida")}<span class="crln">Racha ${S.od}/${S.odMax}</span>${bar170a(S.od,S.odMax,"od","Racha")}</div>
  </div>`;
  const strip=S.team.length>1?`<div class="crstrip crbt">${S.team.map((m,i)=>`<div class="crcard${i===S.lead?" lead":""}"><canvas data-cr170="${m.id}" data-f="${m.form}" width="32" height="32" aria-hidden="true"></canvas><span class="crcn"><b>${E170a(fname170a(m.id,m.form))}</b><span class="crln">Nv ${m.lv} ${chip170a(mark170a(m.step))} ${tag170a(m.type)}</span></span></div>`).join("")}</div>`:"";
  return head+arena+strip+`<div class="crpanel" id="crPanel">${panel170a(S,C,ui)}</div>`}
