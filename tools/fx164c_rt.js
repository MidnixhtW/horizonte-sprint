/* ===== fx164c: learning algorithms, honest and sustainable (see tools/fx164c.js for the anchors that call these helpers).
   One recall target (RET) for every review system; Repaso size grows with the due pile; new Salón items per day shrink when
   lesson reviews pile up; El Parche owns an item only on a later day; Las Tierras lines share the FSRS store. No chance here. ===== */
(function(){
const DAY164=864e5,RET164=.85;
window.HZret164=()=>RET164;
try{if(window.HZK120)HZK120.due=RET164}catch(_){}
/* Repaso size: 6 while ≤ 8 are due, then one more question per 2 due items, at most 15 (still a short session) */
window.HZrepN164=d=>{d=+d||0;return d<=8?6:Math.min(15,6+Math.ceil((d-8)/2))};
const ymd164=t=>{try{if(typeof iso==="function")return iso(new Date(t))}catch(_){}const d=new Date(t),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
const td164=()=>{try{return today()}catch(_){return ymd164(Date.now())}};
const Rof164=c=>{try{return window.HZfsrs120.R((Date.now()-c.t)/DAY164,c.S)}catch(_){return 1}};
/* lesson items due (same rule as the Repaso: R below RET) and Campaña phrases due (answered cp: cards below RET) */
function lessonDue164(){let n=0;try{for(const id of Object.keys(st.mem||{})){if(!IBY[id])continue;const r=recallP(id);if(r!=null&&r<RET164)n++}}catch(_){}return n}
window.HZcpDue164=()=>{let n=0;try{const F=st.fs120||{};for(const k in F){if(k.slice(0,3)==="cp:"&&F[k]&&F[k].S&&Rof164(F[k])<RET164)n++}}catch(_){}return n};
/* new items per day: the full amount while ≤ 20 are due, then f = 1 − (due − 20)/36, never below 1/6 (12 Salón items → 2) */
const frac164=d=>d<=20?1:Math.max(1/6,1-(d-20)/36);
window.HZnewCap164=kind=>{const cp=kind==="cp",load=cp?window.HZcpDue164():lessonDue164(),base=cp?16:12;return{load,frac:+frac164(load).toFixed(2),cap:Math.round(base*frac164(load))}};
function newToday164(){let n=0;try{const f=HZbr90.state().fs||{},t=td164();for(const k in f)if(k.slice(0,2)==="m:"&&ymd164(f[k])===t)n++}catch(_){}return n}
/* El Parche: is this answer on a later calendar day than the first sight (or ≥ 1 day after the card's last review)? */
window.HZlat164=(id,prev)=>{let f=null;try{f=(HZbr90.state().fs||{})[id]}catch(_){}if(prev!=null&&Date.now()-prev>=DAY164)return true;if(!f)return true;return ymd164(f)<td164()};
/* FP can go down now; say so calmly, at most once a day */
window.HZfpAdj164=(s,p)=>{if(!s||!p)return;if(p.fp164==null){p.fp164=s.fp;return}
  if(s.fp<p.fp164&&p.fpN164!==td164()){p.fpN164=td164();try{toast("📊 Tu Fluidez se ajustó: "+s.fp+" FP. Cuenta lo que recuerdas en días distintos y sin pistas. · Your Fluency adjusted: it counts what you recall on different days, without hints.")}catch(_){}}
  if(p.fp164!==s.fp){p.fp164=s.fp;try{save()}catch(_){}}};
/* rank boss: 2 rated tries per rank per day; later tries that day are Práctica */
const BT164=()=>{const p=st.p122||(st.p122={}),t=td164();if(!p.bt164||p.bt164.d!==t)p.bt164={d:t,n:{}};return p.bt164};
window.HZbossTry164=r=>{const b=BT164();b.n[r]=(b.n[r]||0)+1;try{save()}catch(_){}};
window.HZbossCap164=r=>{const b=BT164();if((b.n[r]||0)<2)return false;
  try{toast("🥊 Hoy ya hiciste 2 intentos de rango. Este va de práctica; mañana cuenta otra vez. · Two ranked tries today: this one is practice. Tomorrow it counts again.")}catch(_){}return true};
/* Las Tierras: coach73 mirrors the shared FSRS card t:<line> (graded once per answer by the fx120 hook) */
window.HZfs164=function(x,v,g,did){const F=window.HZfsrs120;if(!F||!F.card||!F.grade||!x)return false;try{const k=("t:"+v).slice(0,120);let c=F.card(k);
  if(!did||!c)c=F.grade(k,g===1?1:did?Math.min(3,g):2);if(!c||!c.S)return false;
  x.s=c.S;x.df=c.D;x.t=c.t;if(g===1)x.l=(x.l||0)+1;x.due=g===1?Date.now()+6e4:c.t+Math.round(F.ivl(c.S,RET164)*DAY164);return true}catch(_){return false}};
/* once: owns recorded on the same day as the first sight (the old rule) are dropped, so old saves follow the honest rule too */
function mig164(){try{const p=st.p122;if(!p||!p.pl||p.mig164)return;const f=(window.HZbr90&&HZbr90.state().fs)||{},sn=p.sn||{};let n=0;
  Object.keys(p.pl).forEach(k=>{const own=p.pl[k].own||{};Object.keys(own).forEach(id=>{const base=id.replace(/#d$/,""),first=f[id]||f[base]||sn[base];if(first&&ymd164(first)===own[id]){delete own[id];n++}})});
  p.mig164=td164();p.mig164n=n;save()}catch(_){}}
setTimeout(mig164,1200);
/* new Salón items: when today's new items reach the cap and lessons are due, a lesson with new items asks for a Repaso first */
function gate164(lid){try{const its=(ITEMS||[]).filter(it=>it&&it.lid===lid&&!(st.seen&&st.seen[it.id]));if(!its.length)return false;
  const c=window.HZnewCap164("m"),nt=newToday164();if(nt<c.cap||c.load<3||typeof window.HZrepaso!=="function")return false;
  openScreen(()=>{view.innerHTML=`<div class="stack hz-nogl" id="gate164"><div class="win stack" style="text-align:center"><h1 class="pix" style="font-size:16px">🔁 Primero, un repaso</h1>
   <div>Hoy ya conociste ${nt} frases nuevas y tienes ${c.load} por repasar. Repasa un rato y la lección te espera.</div>
   <div class="small muted en154">You met ${nt} new phrases today and ${c.load} are due. Review a bit first; the lesson will wait.</div>
   <button class="btn gold wide" id="g164go">🔁 Repasar ahora <span class="small en154">Review now</span></button>
   <button class="btn wide" id="g164bk" data-back>◀ Volver <span class="small en154">Back</span></button></div></div>`;
   const go=document.getElementById("g164go"),bk=document.getElementById("g164bk");go.onclick=()=>{try{HZrepaso()}catch(_){}};bk.onclick=()=>{try{toWorld()}catch(_){}};
   [30,250,600].forEach(ms=>setTimeout(()=>{try{const a=document.activeElement;if(go.isConnected&&(!a||a===document.body||a.id==="view"))go.focus()}catch(_){}},ms))});return true}catch(_){return false}}
try{if(typeof openBrief==="function"){const ob164=openBrief;openBrief=function(lid){if(gate164(lid))return;return ob164.apply(this,arguments)}}}catch(_){}
window.HZ164c={RET:RET164,repN:window.HZrepN164,newCap:window.HZnewCap164,newToday:newToday164,lessonDue:lessonDue164,gate:gate164,mig:mig164};
})();
