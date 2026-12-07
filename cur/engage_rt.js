/* ---------- 45. Healthy engagement (design review, 2026-11-30) ----------
   1 No chance-based rewards: lotteries and scratch cards are gone, care packages and crates give fixed rewards in a set
     order, and drops come from playing well. Special passes are earned, never sold.
   2 Spaced review: the Repaso pulls the phrases your memory model says are fading (recall under 80%), weakest first.
   3 Confianza: scenes and boss conversations with a family member build their trust, and each trust tier unlocks a
     voiced story about that person.
   4 A clear "done for today": finishing the daily plan shows what you said today and tells you to stop.
   5 "Ya lo digo": the phrase album, grouped by situation, now also fills from scenes and Dilo tú. */

/* 45a. Shop and rewards without chance */
const _bad45=(k,v)=>/lott|scratch|zscr/i.test(k)||/lottery|scratch|jackpot/i.test((v.n||"")+" "+(v.d||""))||/special pass|streak/i.test((v.n||"")+" "+(v.d||""));
[BOOSTS,BXSUP].forEach(o=>Object.keys(o).forEach(k=>{const v=o[k];if(_bad45(k,v)){delete o[k];return}
  if(/mystery crate/i.test(v.n||"")){v.n=v.n.replace(/mystery crate/i,"Locker crate");v.d=(v.d||"").replace(/random care package drops/i,"care packages").replace(/rare drops?/gi,m=>/s$/.test(m)?"Locker looks":"Locker look")}}));
try{for(let i=BMPOOL.length-1;i>=0;i--){const o=BMPOOL[i];if(_bad45(o.k||"",o)||(/^d/.test(o.k||"")&&!BOOSTS[o.k.slice(1)]&&!BXSUP[o.k.slice(1)]&&/black market/.test(o.n||"")))BMPOOL.splice(i,1)}}catch(e){}
try{Object.defineProperty(ITEMDEF,"pass",{enumerable:false})}catch(e){}
/* care packages: a Locker look every 4th package (in a set order), otherwise a fixed rotation of supplies */
const CARE45=[()=>{st.items.coffee+=2;st.items.intel++;return"2 Tinto and 1 Pista."},()=>{st.cash+=100;return"$100 in pesos."},()=>{st.items.mre++;st.items.wingman++;return"An arepa and a Xolo call."},()=>{st.items.net+=4;return"4 Capture nets."}];
openCare=function(){st.careN45=(st.careN45||0)+1;const ex=Object.keys(LOOKS).filter(k=>LOOKS[k].crate&&!st.look.own.includes(k));
  if((st.carePity>=7||st.careN45%4===0)&&ex.length){st.carePity=0;const k=ex[0];st.look.own.push(k);return{rare:true,t:"Locker look: "+LOOKS[k].n+"! It's in your Locker."}}
  st.carePity=0;return{t:CARE45[st.careN45%4]()}};
/* supply drops come after a 95%+ battle (build step) and rotate through a fixed list */
supplyDrop=function(){st.sd45=(st.sd45||0)+1;return[()=>{st.cash+=80;return"$80 in pesos"},()=>{st.items.intel+=2;st.items.wingman++;return"2 Pistas and a Xolo call"},()=>{st.items.mnet++;return"a Master net"},()=>"a care package: "+openCare().t][st.sd45%4]()};

/* 45b. Spaced review: what your memory model says is fading comes back first */
function due45(){const out=[];const seen=new Set();
  Object.keys(st.mem||{}).forEach(id=>{const it=IBY[id];if(!it||(typeof itemOpen==="function"&&!itemOpen(it)))return;const p=recallP(id);if(p!=null&&p<.8){out.push([it,p]);seen.add(id)}});
  Object.keys(st.w||{}).forEach(id=>{const it=IBY[id],w=st.w[id];if(!it||seen.has(id)||!w||!w.due||w.due>today())return;out.push([it,recallP(id)||0])});
  return out.sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
window.HZdue=()=>due45().length;
quickReview=function(){const due=due45();let items=due.slice(0,10);
  if(items.length<6){const have=new Set(items.map(i=>i.id));const extra=Object.keys(st.mem||{}).map(id=>IBY[id]).filter(it=>it&&!have.has(it.id)&&(typeof itemOpen!=="function"||itemOpen(it))).sort((a,b)=>(recallP(a.id)||0)-(recallP(b.id)||0));items=items.concat(extra.slice(0,6-items.length))}
  if(items.length<3){const base=ITEMS.filter(it=>typeof itemOpen!=="function"||itemOpen(it));items=items.concat(shuffle(base).slice(0,6-items.length))}
  startBattle({mode:"train",title:"Repaso · "+(due.length?due.length+" para hoy":"práctica"),items:shuffle(items),requeue:true,atk:2,safe:true,hoyR:true,rep45:true})};
const _eb45=endBattle;endBattle=function(){const b=battle;const r=_eb45.apply(this,arguments);try{if(b&&b.rep45){const h=view.querySelector("h1");if(h&&!/Knocked/i.test(h.textContent))h.textContent="Repaso listo · Review done"}}catch(e){}return r};
const _ebn45=endButtons;endButtons=function(b,ko){if(b&&b.rep45&&!ko)return `<button class="btn gold wide" data-act="world">Listo · Done</button>`;return _ebn45.apply(this,arguments)};

/* 45c. Confianza: scenes and boss conversations with a family member build trust; each tier unlocks a voiced story */
const MEM45=__MEM45__;
const famOf45=t=>{t=String(t||"").toLowerCase();return /rina/.test(t)?"rina":/baye/.test(t)?"baye":/fredo/.test(t)?"fredo":/\btari\b/.test(t)?"tari":/tachi/.test(t)?"tachi":null};
const _tr45=trust;trust=function(id,n){const v0=st.fam[id]||0,t0=tierOf(v0);const r=_tr45.apply(this,arguments);try{const v1=st.fam[id]||0,t1=tierOf(v1),td=today();
  if(!st.hoy)st.hoy={};if(st.hoy.tgd!==td){st.hoy.tgd=td;st.hoy.tg={}}st.hoy.tg[id]=(st.hoy.tg[id]||0)+(v1-v0);
  if(t1>t0&&MEM45[id]&&MEM45[id][t1-1]){st.fam.story=st.fam.story||{};st.fam.story[id]=t1;setTimeout(()=>toast("📖 "+FAMN[id][1]+" te contó una historia. Escúchala en Tu vida → Familia."),2600)}save()}catch(e){}return r};
const wrapDone45=S=>{if(!S||S._t45||typeof S.done!=="function")return;const d=S.done;S.done=function(r,n){try{const id=famOf45(S.who||(S.rounds&&S.rounds[0]&&S.rounds[0].who));if(id&&n)trust(id,r>=n?6:r>=n-1?4:2,"conversación")}catch(e){}return d.apply(this,arguments)};S._t45=1};
let key45=null;const _ss45=window.startScene;window.startScene=startScene=function(key){key45=key;const r=_ss45.apply(this,arguments);try{wrapDone45(SCN[key]);if(typeof DT!=="undefined"&&DT&&DT.key===key)wrapDone45(DT.S)}catch(e){}return r};
function storyScreen45(id){const f=FAMN[id],t=tierOf(st.fam[id]||0),list=(MEM45[id]||[]).slice(0,t);
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">📖 ${f[2]} ${f[1]} · Historias</h1><button class="btn sm" id="stBack">Back</button></div>
   <div class="small muted">One story per trust level. Listen first, then read.</div>
   ${list.map((s,i)=>`<div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between"><span class="chip">${esc(TIERS[i+1][1])}</span><button class="btn sm gold" data-sp="${i}">🔊 Escuchar</button></div><div style="font-size:18px;line-height:1.45">${esc(s[0])}</div><div class="small muted hz-gl">${esc(s[1])}</div></div>`).join("")}
   ${t<4?`<div class="small muted">Next story at ${esc(TIERS[t+1][1])} (${TIERS[t+1][0]} confianza).</div>`:""}</div>`;
  document.getElementById("stBack").onclick=()=>HZlife("fam");view.querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>{try{sayES(list[+b.dataset.sp][0])}catch(e){}});
  try{view.querySelector("[data-sp]").focus()}catch(e){}if(st.fam.story)delete st.fam.story[id];save();if(list.length)try{sayES(list[list.length-1][0])}catch(e){}}
const _lf45=lifeFam;lifeFam=function(body){_lf45(body);try{FAM.forEach(([id])=>{const t=tierOf(st.fam[id]||0);if(!t)return;const btn=body.querySelector(`[data-talk="${id}"]`);if(!btn)return;
  const b=document.createElement("button");b.className="btn sm"+(st.fam.story&&st.fam.story[id]?" gold":"");b.textContent="📖 Historias ("+t+")"+(st.fam.story&&st.fam.story[id]?" · nueva":"");b.onclick=()=>openScreen(()=>storyScreen45(id));btn.parentNode.appendChild(b)})}catch(e){console.warn(e)}};

/* 45d. "Ya lo digo": phrases you produced, grouped by where you'd use them */
const PL45={cafe:"En el café",family:"Con la familia",classroom:"En clase",plaza:"En la plaza",office:"En la oficina",studio:"En el estudio",church:"En la iglesia",clinic:"En la clínica",airport:"En el aeropuerto",taxi:"En el taxi",street:"En la calle",travel:"De viaje"};
if(!st.albP)st.albP={};
let IDX45=null;const placeOf45=t=>{if(!IDX45){IDX45={};try{Object.values(SCN).forEach(S=>(S.rounds||[]).forEach(r=>{if(r.ok&&!IDX45[r.ok])IDX45[r.ok]=PL45[S.theme]||"Conversaciones"}))}catch(e){}
  try{Object.values(TALK).forEach(a=>a.forEach(x=>{IDX45[x[2][0]]="Con la familia"}))}catch(e){}try{TOAST.forEach(p=>{IDX45[p[1][0]]="El brindis"})}catch(e){}try{LT.forEach(T=>T.s.forEach(x=>{IDX45[x[1]]="Pensar en español"}))}catch(e){}}
  return IDX45[t]||"Otras frases"};
const _al45=albAdd;albAdd=function(t,place){_al45(t);try{t=(t||"").trim();if(t&&!st.albP[t]){st.albP[t]=place||placeOf45(t);save()}}catch(e){}};
/* a right pick in a scene plays sfx.ok (the scene code is private): find the round on screen and file its answer */
try{const _ok45=sfx.ok;sfx.ok=function(){try{const S=key45&&SCN[key45];if(S&&S.rounds&&view&&view.textContent&&!view.querySelector(".bt")){const tx=view.textContent;const R=S.rounds.find(r=>r.say&&r.ok&&tx.includes(r.say));if(R)albAdd(R.ok,PL45[S.theme]||"Conversaciones")}}catch(e){}return _ok45.apply(this,arguments)}}catch(e){}
const _dtr45=dtRender;dtRender=function(){const r=_dtr45.apply(this,arguments);try{if(DT&&DT.checked&&DT.checked.ok){const R=DT.rs[DT.i];if(R&&R.ok)albAdd(R.ok,PL45[DT.S.theme]||"Conversaciones")}}catch(e){}return r};
try{const a=LTABS.find(x=>x[0]==="alb");if(a)a[1]="Ya lo digo"}catch(e){}
lifeAlb=function(body){const keys=Object.keys(st.alb),td=today(),groups={};keys.forEach(k=>{const p=st.albP[k]||placeOf45(k);(groups[p]=groups[p]||[]).push(k)});
  const nToday=keys.filter(k=>st.alb[k]===td).length,order=Object.keys(groups).sort((a,b)=>groups[b].length-groups[a].length);let n=0;const flat=[];
  body.innerHTML=`<div class="win stack" style="gap:4px"><b>🗣️ Ya lo puedo decir · ${keys.length} frase${keys.length===1?"":"s"}</b><div class="small muted">Every phrase you've said yourself in a scene, Dilo tú, a family talk or a thinking track${nToday?", "+nToday+" of them today":""}. Tap one to hear it.</div></div>
   ${keys.length?order.map(p=>`<div class="win stack" style="gap:4px"><div class="row" style="justify-content:space-between"><b>${esc(p)}</b><span class="chip">${groups[p].length}</span></div>${groups[p].sort((a,b)=>st.alb[b].localeCompare(st.alb[a])).slice(0,30).map(k=>{flat.push(k);return `<button class="btn sm" data-ap="${n++}" style="text-align:left;justify-content:flex-start;text-transform:none;letter-spacing:0">${st.alb[k]===td?"🆕":"🔊"} ${esc(k)}</button>`}).join("")}</div>`).join(""):`<div class="small muted">Empty for now. Finish a scene or talk with the family to start filling it.</div>`}`;
  body.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>{try{sayES(flat[+b.dataset.ap])}catch(e){}})};

/* 45e. Done for today: the plan's end says what you did, then tells you to stop */
const _hb45=hoyBox;hoyBox=function(){let h=_hb45.apply(this,arguments);try{const n=due45().length;h=h.replace("3-minute review","Repaso espaciado"+(n?" · "+n+" para hoy":" · todo al día"))}catch(e){}return h};
hoyCheck=function(){const s=hoyState(),H=s.H,td=today();if(s.route&&s.story&&s.review&&H.cel!==td){H.cel=td;H.last=td;H.streak=(H.streak||0)+1;gainXP(40);trustRandom(4,2);save();try{sfx.rank()}catch(e){}setTimeout(doneToday45,500)}};
function doneToday45(){const td=today(),H=st.hoy,said=Object.keys(st.alb||{}).filter(k=>st.alb[k]===td),tg=H.tgd===td?H.tg||{}:{};
  const tomorrow=Object.keys(st.mem||{}).filter(id=>{const m=st.mem[id];return m&&IBY[id]&&Math.pow(2,-((Date.now()+864e5-m.t)/864e5)/m.h)<.8}).length;
  const d=document.createElement("div");d.className="overlay";d.innerHTML=`<div class="win stack" style="max-width:560px;width:100%;gap:10px">
   <h2 class="pix" style="font-size:15px">☀️ ¡Listo por hoy!</h2>
   <div>Racha: <b>${H.streak} día${H.streak===1?"":"s"}</b>. That's today's plan done.</div>
   ${said.length?`<div class="stack" style="gap:4px"><div class="small muted">Hoy dijiste · You said today:</div>${said.slice(0,6).map(t=>`<div>«${esc(t)}»</div>`).join("")}</div>`:""}
   ${Object.keys(tg).filter(k=>tg[k]>0).length?`<div class="small">Confianza hoy: ${Object.keys(tg).filter(k=>tg[k]>0).map(k=>esc(FAMN[k]?FAMN[k][1]:k)+" +"+tg[k]).join(" · ")}</div>`:""}
   <div class="small muted">Mañana te esperan ${tomorrow} frases en el Repaso. Stopping here is the plan: your memory does its work overnight. Anything more today is a bonus.</div>
   <div class="row" style="gap:8px"><button class="btn gold" id="dt45a" style="flex:1">Hasta mañana</button><button class="btn" id="dt45b" style="flex:1">Seguir un rato (bonus)</button></div></div>`;
  document.body.appendChild(d);const a=d.querySelector("#dt45a");a.onclick=()=>{d.remove();try{toWorld()}catch(e){}};d.querySelector("#dt45b").onclick=()=>d.remove();try{a.focus()}catch(e){}}
window.HZdoneToday=doneToday45;
window.HZ45ok=true; /* the section ran to the end (checked by tests) */
