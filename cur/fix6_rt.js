
/* ---------- 25. Review fixes: earned rewards, no stakes, one daily list, recall first, extras after the toast ---------- */
/* care packages: a known reward in a fixed rotation (no rolls); exclusive looks are earned by milestones */
const CARE_R=[["$80 in pesos",()=>{st.cash+=80}],["3 Capture nets",()=>{st.items.net+=3}],["2 Tintos and 1 Intel",()=>{st.items.coffee+=2;st.items.intel++}],["An arepa and a Xolo call",()=>{st.items.mre++;st.items.wingman++}],["$120 in pesos",()=>{st.cash+=120}],["A Master net",()=>{st.items.mnet++}]];
openCare=function(){st.careN=(st.careN||0)+1;const r=CARE_R[(st.careN-1)%CARE_R.length];r[1]();save();return{t:r[0]+". (Next: "+CARE_R[st.careN%CARE_R.length][0]+")"}};
const MILES=[["El brindis: give the family toast",()=>!!st.toast],["A 7-day Hoy streak",()=>(st.hoy&&st.hoy.streak||0)>=7],["Reach A2",()=>curFL()>=2],["Reach B1",()=>curFL()>=3],["50 phrases in your album",()=>Object.keys(st.alb||{}).length>=50],
 ["Everyone at «De confianza»",()=>FAM.every(([id])=>(st.fam[id]||0)>=75)],["Uncover the whole map",()=>PLACES.every(p=>st.map&&st.map[p[0]])],["Finish every story",()=>CI.every(x=>st.ci.done[x.id])],["Complete a Reto de Emily",()=>!!(st.emc&&st.emc.done)],
 ["All 3 missions in one week",()=>!!(st.mis&&Object.keys(st.mis.done).length>=3)],["Reach B2",()=>curFL()>=4],["A 30-day Hoy streak",()=>(st.hoy&&st.hoy.streak||0)>=30],["Reach C1",()=>curFL()>=5]];
const CRATES=Object.keys(LOOKS).filter(k=>LOOKS[k].crate);const crateMile=k=>MILES[CRATES.indexOf(k)%MILES.length];
window.HZcrateHow=k=>"Earn: "+crateMile(k)[0];
CRATES.forEach(k=>{if(LOOKS[k].d)LOOKS[k].d=LOOKS[k].d.replace(/Care package exclusive\.\s*/,"Earned look. ")});
setInterval(()=>{try{CRATES.forEach(k=>{if(st.look.own.includes(k))return;const m=crateMile(k);if(m[1]()){st.look.own.push(k);save();toast("👕 Earned: "+LOOKS[k].n+" ("+m[0]+"). It's in your Locker.")}})}catch(e){}},5000);
/* capture uses your first-try accuracy in that fight */
window.HZcapAcc=b=>{const fv=Object.values((b&&b.firstTry)||{});return fv.length?fv.filter(Boolean).length/fv.length:0};
/* confidence check: off by default (no stakes either way) */
if(st.betsDef==null){st.betsDef=1;st.bets=false;save()}
/* one streak: the Hoy streak; the old answer streak mirrors it */
touchStreak=function(){};
setInterval(()=>{try{if(st.streak&&st.hoy){st.streak.n=st.hoy.streak||0;st.streak.last=st.hoy.last||st.streak.last}}catch(e){}},3000);
/* Mandados becomes the optional extras screen */
const _roX=renderOrders;renderOrders=function(){const r=_roX.apply(this,arguments);try{const st0=view.querySelector(".stack");if(st0&&!document.getElementById("xtraNote"))st0.insertAdjacentHTML("afterbegin",`<div class="win small" id="xtraNote" style="border-color:#FFC93C">⭐ Extras · optional. Your daily plan is <b>Hoy</b> in the menu; everything here is a bonus, never a chore.</div>`)}catch(e){}return r};
/* side modes open after the toast */
const SIDE=["spire","desk","motor","orderly","hangar","bunker"];const sideLocked=b=>b&&SIDE.includes(b.id)&&!st.toast;
const _ebX=enterBuilding;enterBuilding=function(b){if(sideLocked(b)){dialog([{who:b.n,t:"Este es un extra. Se abre después del brindis con la familia. This one is an extra: it opens after the family toast. For now, follow Tu ruta (X)."}]);return}return _ebX.apply(this,arguments)};
const _dbX=drawBuilding;drawBuilding=function(b,ox,oy,s){_dbX.apply(this,arguments);if(!sideLocked(b)||!window.bOpen(b))return;try{const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,W=b.w*T*s,H=b.h*T*s;cx.save();cx.fillStyle="rgba(12,15,23,.5)";cx.fillRect(px,py,W,H);
  const fs=Math.max(8,Math.round(5.5*s));cx.font=`${fs}px "Press Start 2P", monospace`;cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#FCD116";cx.fillText("🔒 EXTRA",px+W/2,py+H/2);cx.restore()}catch(e){}};
/* menu: Hoy and Tu vida first; the detailed progress cards fold into one section */
const _rmX=renderMenu;renderMenu=function(){const r=_rmX.apply(this,arguments);try{if(!document.getElementById("progFold")){const ids=["pathBox","rubBox","hrsBox"].map(i=>document.getElementById(i)).filter(Boolean);if(ids.length){
   const rb=document.getElementById("rutaBtn"),lb=document.getElementById("lifeBtn");if(rb&&lb)lb.insertAdjacentElement("afterend",rb);
   const d=document.createElement("details");d.id="progFold";d.className="win";d.innerHTML=`<summary style="cursor:pointer;font-weight:700">📊 Tu progreso · level checks, listening hours, placement</summary><div class="stack" style="gap:8px;margin-top:8px"></div>`;
   ids[0].insertAdjacentElement("beforebegin",d);const box=d.querySelector(".stack");ids.forEach(e=>box.appendChild(e));
   try{if(sessionStorage.getItem("hz_prog")==="1")d.open=true}catch(e){}d.addEventListener("toggle",()=>{try{sessionStorage.setItem("hz_prog",d.open?"1":"0")}catch(e){}})}}}catch(e){console.warn(e)}return r};
/* recall first: on by default from A2 (unless you turned it off), always on in boss fights; it counts as unaided recall */
function rfDefault(){try{if(!window.HZrf)return;if(localStorage.getItem("hz_recall")===null&&curFL()>=2)HZrf(true)}catch(e){}}
rfDefault();setInterval(rfDefault,5000);
const _sbX=startBoss;startBoss=function(){let prev=null;try{if(window.HZrf){prev=HZrf();HZrf(true)}}catch(e){}const r=_sbX.apply(this,arguments);try{if(battle&&battle.mode==="boss")battle._rfPrev=prev}catch(e){}return r};
const _ebB=endBattle;endBattle=function(){const b=battle;const r=_ebB.apply(this,arguments);try{if(b&&b.mode==="boss"&&b._rfPrev!=null&&window.HZrf){HZrf(b._rfPrev);b._rfPrev=null}}catch(e){}return r};
