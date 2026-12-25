/* rb172a runtime (s172): La escalera v3 (out/briefs/rubric172.md). Data: window.HZrubric172r (tools/rb172a_rubric.json).
   One shared scope: every top-level name ends in _172r or 172r. No chance, no timers for the player, nothing leaves the page.
   The save lives in st.rb172r only (v2's st.rb169f is read, never rewritten).

   ======================================== API: window.HZrub172 (the one source of truth) ========================================
   state()        -> the v3 headline: {n, label:"Nivel 3", full:"Nivel 3 · Ya te defiendes", band_es, band_en, crit:[misiones], sub (misiones done),
                     next (1-based step), goal, bossReady:[r], fin, L}. HZnivel() returns the same object (fx169f's nivel169f is wrapped).
   goal()         -> the single next goal {k:"mision"|"jefe"|"fin", es, en, step, mis, r}
   next()/next0() -> the goal's escalera step, 1-based / 0-based. The map header (HZesc91.next), the ☰ menu (z.next) and La escalera all use it.
   mark(n)        -> step n's mark 0-3 (v2's marks, unchanged; cr170's evolution gate reads them through HZescalera.mark)
   misiones(n)    -> Nivel n's misiones with progress: {id, skill, es, en, line_es, line_en, ok, pronto, gated, txt, pips, today}
   warnings()     -> content warnings (a misión whose steps have no authored items)
   z              -> 0-based adapters for fx169c: z.mark(i), z.stat(i), z.next()
   Evidence rule (brief 3.2): audio for 👂, cold or audio for 👀, prod for 💬; recent / help / context / luck never count; a 2-option pick counts 0.5;
   ticked at N weighted right on K distinct items, on D calendar days, the last right gap_h after the first, cc over the last 12 >= bar.
   ===================================================================================================================== */
(function(){
"use strict";
if(window.HZrub172ok)return;
const T_172r=window.HZrubric172r||{levels:[],rules:{}},RU_172r=T_172r.rules||{},LV_172r=T_172r.levels||[],SK_172r=T_172r.skills_ui||{};
const NOR_172r=RU_172r.boss_niveles||[1,2,3,4,5,6,8,10];
const E_172r=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
function day_172r(t){const d=new Date(t||Date.now()),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())}
const MIS_172r=[],BY_172r={},STM_172r=[];for(let i=0;i<40;i++)STM_172r[i]=[];
LV_172r.forEach(L=>(L.mis||[]).forEach((m,j)=>{m.nivel=L.nivel;m.j=j;MIS_172r.push(m);BY_172r[m.id]=m;(m.steps||[]).forEach(s=>{if(STM_172r[s-1])STM_172r[s-1].push(m)})}));
let H_172r=null,dirty_172r=true,cache_172r=null,cacheRaw_172r=null,cacheT_172r=0;
const warn_172r=[];

/* ---------------- the save ---------------- */
function S_172r(){if(typeof st==="undefined"||!st)return null;const R=st.rb172r||(st.rb172r={v:3,m:{},mig:0,ann:{},td:{}});R.m=R.m||{};R.ann=R.ann||{};R.td=R.td||{};return R}
function ev_172r(id){const R=S_172r();return R.m[id]||(R.m[id]={r:0,it:{},d:{},t1:0,tl:0,w:[],ok:0,seen:0})}
function sv_172r(){try{if(typeof save==="function")save()}catch(_){}}
function need_172r(m){const L=(LV_172r[m.nivel-1]||{}).need||{n:4,k:2,days:2,gap_h:20,cc:.5};
  return {n:m.skill==="resp"?Math.ceil(L.n*(RU_172r.resp_scale||.75)):L.n,k:L.k,days:L.days,gap:L.gap_h,cc:L.cc}}
function cc_172r(W){if(!W||!W.length)return 0;let a=0,g=0;W.forEach(x=>{a+=x[0]?1:0;g+=1/Math.max(2,x[1]||3)});a/=W.length;g/=W.length;return g>=1?0:Math.max(0,(a-g)/(1-g))}
const AUTH_172r={};
function auth_172r(m){if(AUTH_172r[m.id]!=null)return AUTH_172r[m.id];let n=-1;
  try{if(H_172r&&H_172r.its){const set={};m.steps.forEach(s=>{(H_172r.its(s-1).ids||[]).forEach(id=>{set[id]=1})});n=Object.keys(set).length;AUTH_172r[m.id]=n;
    if(!n){const w="Nivel "+m.nivel+" · "+m.t_es+": sin contenido en los pasos "+m.steps.join(", ");if(warn_172r.indexOf(w)<0)warn_172r.push(w)}}}catch(_){}
  return n}

/* ---------------- answers (called from fx169f's logger with the resolved kind) ---------------- */
window.HZans172r=function(id,k,ok,opts,t,td,steps0,rec){const R=S_172r();if(!R||id==null)return;id=String(id);t=t||Date.now();td=td||day_172r(t);
  opts=+opts||3;
  let ms=[];const add=m=>{if(ms.indexOf(m)<0)ms.push(m)};
  (steps0||[]).forEach(i=>(STM_172r[i]||[]).forEach(add));
  const cm=id.match(/^cr:([^:]+)/);if(cm){try{const sp=((window.CR170DATA||{}).species||[]).find(s=>s.id===cm[1]);if(sp&&sp.step)(STM_172r[sp.step-1]||[]).forEach(add)}catch(_){}}
  if(k==="prod"&&rec&&rec.l)MIS_172r.forEach(m=>{if(m.skill==="resp"&&m.nivel===rec.l)add(m)});
  if(!ms.length)return;
  const never=(RU_172r.never_counts||["recent","help","context","luck"]).indexOf(k)>=0,graded=opts>=(RU_172r.min_opts||2),cw=opts===2?(RU_172r.two_option_count||.5):1;
  ms.forEach(m=>{const e=ev_172r(m.id);if(k!=="luck")e.seen=(e.seen||0)+1;if(never||!graded)return;
    const al=(RU_172r.skills||{})[m.skill]||[];if(al.indexOf(k)<0)return;
    e.w.push([ok?1:0,opts]);const W=RU_172r.window||12;if(e.w.length>W)e.w.splice(0,e.w.length-W);
    if(ok){e.r=+(e.r+cw).toFixed(2);e.it[id]=1;e.d[td]=1;if(!e.t1)e.t1=t;e.tl=Math.max(e.tl||0,t)}});
  dirty_172r=true};

/* ---------------- one misión ---------------- */
function eval_172r(m){const e=ev_172r(m.id),q=need_172r(m),a=auth_172r(m),K=Math.max(1,a>0?Math.min(q.k,a):q.k);
  const nIt=Object.keys(e.it).length,nD=Object.keys(e.d).length,gapOk=(e.tl-e.t1)>=q.gap*36e5,c=cc_172r(e.w);
  const today=e.r>=q.n&&nIt>=K&&c>=q.cc,raw=today&&nD>=q.days&&gapOk;
  return {m,e,q,K,nIt,nD,gapOk,c,today,raw,pronto:a===0&&!e.ok&&!nIt}}
function oirDone_172r(n){return LV_172r[n-1].mis.filter(m=>m.skill==="oir").every(m=>{const x=eval_172r(m);return x.e.ok||x.pronto})}
function tick_172r(){let ch=false;LV_172r.forEach(L=>L.mis.forEach(m=>{const x=eval_172r(m);if(x.e.ok||!x.raw)return;
  if(m.skill==="resp"&&RU_172r.resp_needs_oir!==false&&!oirDone_172r(L.nivel))return;x.e.ok=1;x.e.okT=Date.now();ch=true}));if(ch)sv_172r();return ch}
function misView_172r(n){return LV_172r[n-1].mis.map(m=>{const x=eval_172r(m),e=x.e,q=x.q,ok=!!e.ok;
  const gated=!ok&&m.skill==="resp"&&RU_172r.resp_needs_oir!==false&&!oirDone_172r(n);
  const r=Math.min(q.n,Math.floor(e.r)),d=Math.min(q.days,x.nD);
  /* s172 look v2: game words, no «aciertos» / «día n de N» */
  let txt;if(ok)txt="✓ ¡Cumplida!";else if(x.pronto)txt="Pronto · coming soon";else if(gated)txt="🔒 Primero la misión 👂 · after the 👂 quest";
  else if(x.today&&!(x.nD>=q.days&&x.gapOk))txt="Hoy ✓ · vuelve mañana · today ✓: come back tomorrow";
  else if(!e.r&&e.seen)txt="Ya la viste · ahora de memoria · seen it: now from memory";
  else txt="Golpes "+"●".repeat(r)+"○".repeat(Math.max(0,Math.min(8,q.n)-r));
  const sk=SK_172r[m.skill]||{};
  return {id:m.id,m172r:1,skill:m.skill,ic:sk.ic||"·",sk_es:sk.es||"",sk_en:sk.en||"",es:m.t_es,en:m.t_en,line_es:m.es,line_en:m.en,steps:m.steps.slice(),ok,pronto:x.pronto,gated,
    txt,today:x.today,seen1:!e.r&&!!e.seen,pips:{r,n:q.n,d,D:q.days},cc:+x.c.toFixed(2)}})}

/* ---------------- old saves: v2 evidence becomes one day of evidence, never a tick ---------------- */
function mig_172r(raw){const R=S_172r();if(!R||R.mig)return;R.mig=1;let R2={};try{R2=st.rb169f||{}}catch(_){}
  const M=(raw&&raw.marks)||[],now=Date.now(),td=day_172r(now);let any=0;
  MIS_172r.forEach(m=>{const v2=m.steps.some(s=>(M[s-1]||0)>=2)||m.nivel<(+R2.nv||1);if(!v2)return;const e=ev_172r(m.id);if(e.ok||e.mg)return;const q=need_172r(m);any++;
    e.r=Math.max(e.r,q.n);m.steps.forEach(s=>{const P=(R2.sp||{})[String(s-1)];if(!P)return;Object.keys(P.ri||{}).forEach(id=>{if(Object.keys(e.it).length<q.k)e.it[id]=1});(P.w||[]).forEach(x=>e.w.push([x[0]?1:0,+x[1]||3]))});
    const W=RU_172r.window||12;if(e.w.length>W)e.w.splice(0,e.w.length-W);
    e.d={};e.d[td]=1;e.t1=now;e.tl=now;e.mg=1});
  R.migN=any;if(any)R.card=1;sv_172r()}

/* ---------------- Nivel, goal, boss ---------------- */
function lvDone_172r(n){return LV_172r[n-1].mis.every(m=>{const x=eval_172r(m);return x.e.ok||x.pronto})}
function locked_172r(s,M){return s>1&&(M[s-2]||0)<1&&(M[s-1]||0)<1}
function unlock_172r(s,M){let j=s;while(j>1&&(M[j-2]||0)<1)j--;return j}
function pick_172r(m,M){for(const s of m.steps)if((M[s-1]||0)<2&&!locked_172r(s,M))return s;
  for(const s of m.steps)if((M[s-1]||0)<3&&!locked_172r(s,M))return s;return unlock_172r(m.steps[0],M)}
function compute_172r(raw){const M=raw.marks||[];mig_172r(raw);tick_172r();
  let floor=1;for(let r=1;r<NOR_172r.length;r++){let w=false;try{w=H_172r.won(r)}catch(_){}if(w)floor=Math.max(floor,NOR_172r[r])}
  let n=Math.min(10,floor),ready=[],fin=false;
  while(lvDone_172r(n)){if(n>=10){fin=true;break}const r=NOR_172r.indexOf(n+1);let w=false;try{w=r>0&&H_172r.won(r)}catch(_){}if(r>0&&!w){ready=[r];break}n++}
  const L=LV_172r[n-1],crit=misView_172r(n),sub=crit.filter(c=>c.ok).length;
  let goal;
  if(ready.length){let s=4*n;for(let i=4*n-4;i<4*n;i++)if((M[i]||0)<3){s=i+1;break}
    goal={k:"jefe",r:ready[0],step:s,es:"⚔ Reto: gana el jefe Sin red y abres Nivel "+(n+1),en:"Boss: win the Sin red fight to open Nivel "+(n+1)}}
  else if(fin){let s=40;for(let i=0;i<40;i++)if((M[i]||0)<3){s=i+1;break}goal={k:"fin",step:s,es:"Paso "+s+" · sigue jugando con la familia",en:"Step "+s+": keep playing with the family"}}
  else{const open=crit.filter(c=>!c.ok&&!c.pronto),g=open.find(c=>!c.gated)||open[0],m=BY_172r[g?g.id:L.mis[0].id];const s=pick_172r(m,M);const nm=((H_172r.step&&H_172r.step(s,M,s-1))||{});
    const own=m.steps.indexOf(s)>=0;goal={k:"mision",mis:m.id,step:s,es:"Paso "+s+" · "+(nm.es||"")+(own?" · misión «":" · abre el camino a «")+m.t_es+"»",en:"Step "+s+": "+(nm.en||"")+(own?" · quest “":" · opens the way to “")+m.t_en+"”",line_es:m.es,line_en:m.en}}
  const v=Object.assign({},raw,{n,letter:"",sub,met:sub,label:"Nivel "+n,full:"Nivel "+n+" · "+L.band_es,band_es:L.band_es,band_en:L.band_en,name:L.band_es,nameEn:L.band_en,
    can_es:goal.line_es||goal.es,can_en:goal.line_en||goal.en,L:Math.max(+raw.L||1,Math.ceil(n/2)),crit,next:goal.step,bossReady:ready,pct:crit.length?sub/crit.length:0,goal,fin,v3:1});
  try{v.step=H_172r.step(goal.step,M,goal.step-1)}catch(_){}
  wins_172r(v);return v}
/* small wins: «¡Lista por hoy!» once a day per misión; the migration note once */
function wins_172r(v){const R=S_172r(),td=day_172r();
  v.crit.forEach(c=>{if(!c.ok&&c.today&&!c.pronto&&R.td[c.id]!==td&&!(c.pips.d>=c.pips.D)){R.td[c.id]=td;
    setTimeout(()=>{try{toast("🗺️ «"+c.es+"»: hoy ✓ · vuelve mañana y la cierras. · Today ✓: come back tomorrow to finish it.")}catch(_){}},400)}});
  if(R.card===1){R.card=2;sv_172r();setTimeout(()=>{try{toast("🪜 La escalera ahora va por misiones. Lo que ya hiciste cuenta: las misiones a medias se cierran otro día. · La escalera now runs on quests; what you did counts, half-done ones finish on another day.")}catch(_){}},1500)}}
window.HZdec172r=function(raw,h){if(!raw||!raw.marks||!S_172r())return raw;H_172r=h||H_172r;
  if(cache_172r&&cacheRaw_172r===raw&&!dirty_172r&&Date.now()-cacheT_172r<3000)return cache_172r;
  const v=compute_172r(raw);cache_172r=v;cacheRaw_172r=raw;cacheT_172r=Date.now();dirty_172r=false;return v};
function cur_172r(){try{const v=window.HZnivel&&HZnivel();if(v&&v.v3)return v}catch(_){}return null}

/* ---------------- toasts and the Nivel-up card (hooks from fx169f's up169f / celebrate169f) ---------------- */
window.HZupT172r=function(was,v){const R=S_172r();(v.crit||[]).filter(c=>c.ok&&!R.ann[c.id]).forEach(c=>{R.ann[c.id]=1;
  try{sfx.rank()}catch(_){}try{toast("🗺️ ¡Misión cumplida! «"+c.es+"» · Quest complete: “"+c.en+"”")}catch(_){}});sv_172r()};
window.HZcele172r=function(v){try{sfx.rank()}catch(_){}try{confetti()}catch(_){}const R=S_172r();(LV_172r[v.n-2]||{mis:[]}).mis.forEach(m=>{if(R)R.ann[m.id]=1});
  const old=document.getElementById("nv169f");if(old)old.remove();const d=document.createElement("div");d.className="overlay";d.id="nv169f";
  const ms=(v.crit||[]).map(c=>`<div>${E_172r(c.ic)} <b>${E_172r(c.es)}</b><span class="small muted en154">${E_172r(c.en)}</span></div>`).join("");
  d.innerHTML=`<div class="win stack hz-nogl nv172r" role="dialog" aria-modal="true" aria-labelledby="nv172rT" style="max-width:540px;text-align:center"><div class="lbl">🪜 La escalera</div>
   <h1 class="pix" id="nv172rT" style="font-size:20px">¡Abriste ${E_172r(v.label)}!</h1><div class="small muted">${E_172r(v.full)} · ${E_172r(v.band_en)}: a new zone</div>
   <div class="small">Tus nuevas misiones · your new quests</div><div class="ms172r">${ms}</div>
   <div class="small">Emily: «¡Eche, mi amor! ¡Ya vas en ${E_172r(v.label)}!»</div><div class="small muted en154">“Wow, love! You're at ${E_172r(v.label)} now!”</div>
   <button class="btn gold wide" id="nv169fOk" type="button">¡De una!</button></div>`;
  document.body.appendChild(d);const b=d.querySelector("#nv169fOk");b.onclick=()=>d.remove();setTimeout(()=>{try{b.focus()}catch(_){}},50)};

/* ---------------- La escalera v3 screen ---------------- */
let sel_172r=null,foc_172r=null,det_172r=false;
/* s172 look v2 (Dre: «reads like a report card»): a game quest screen. Zone title + a bar to the Reto de nivel, misiones as quest cards,
   one big gold «Siguiente misión», a slim zone track for the 10 Niveles; the step list waits behind «Ver detalles». Same evidence rules. */
function st_172r(c){if(c.ok)return["✓ ¡Cumplida!","Done!"];if(c.pronto)return["Pronto","Coming soon"];if(c.gated)return["🔒 Primero la misión 👂","After the 👂 quest"];
  if(c.today&&!(c.pips.d>=c.pips.D))return["Hoy ✓ · vuelve mañana","Today ✓: come back tomorrow"];if(c.seen1)return["Ya la viste · ahora de memoria","Seen it: now from memory"];return null}
function pips_172r(c){if(c.ok||c.pronto||c.gated)return "";const P=c.pips;let s="";for(let i=0;i<Math.min(P.n,8);i++)s+=`<i class="${i<P.r?"on":""}"></i>`;
  return `<span class="pp172r" role="img" aria-label="${P.r} de ${P.n} golpes">${s}</span>`}
function misRow_172r(c,cur){const ic=c.ok?"✓":c.gated?"🔒":c.ic,s=st_172r(c);
  return `<div class="mi172r${c.ok?" ok172r":""}${cur?" cur172r":""}${c.gated||c.pronto?" dim172r":""}" data-mi172r="${E_172r(c.id)}"><span class="ic172r" aria-hidden="true">${ic}</span><div class="tx172r"><b>${E_172r(c.es)}</b><span class="en154">${E_172r(c.en)}</span>
   <div class="ln172r">${E_172r(c.line_es)}</div><div class="pr172r">${pips_172r(c)}${s?`<span class="wk172r">${E_172r(s[0])}<span class="en154 i172r">${E_172r(s[1])}</span></span>`:""}</div></div></div>`}
function goGoal_172r(){const v=cur_172r();if(!v)return;if(v.goal.k==="jefe"){try{if(window.HZboss122)return HZboss122(v.goal.r)}catch(_){}try{return HZparche122()}catch(_){}}
  try{HZescalera.go(v.goal.step)}catch(_){}}
function cta_172r(v){const g=v.goal;
  if(g.k==="jefe")return `<span class="cl172r">⚔ Reto de nivel</span><b class="cm172r">Gana el jefe Sin red y abres Nivel ${v.n+1}</b><span class="en154">Level boss: win the Sin red fight to open Nivel ${v.n+1}</span>`;
  if(g.k==="fin")return `<span class="cl172r">▶ Sigue jugando</span><b class="cm172r">La familia te espera</b><span class="en154">Keep playing with the family · Peldaño ${g.step}</span>`;
  const m=BY_172r[g.mis]||{};return `<span class="cl172r">▶ Siguiente misión <span class="pd172r">Peldaño ${g.step}</span></span><b class="cm172r">«${E_172r(m.t_es||"")}»</b><span class="cw172r">${E_172r(g.line_es||"")}</span><span class="en154">Next quest: ${E_172r(m.t_en||"")}</span>`}
function track_172r(n,lvSel){return LV_172r.map(l=>{const k=l.nivel,cls=k<n?"past":k===n?"now":k===n+1?"next":"far";
  /* the next zone teases its first misión when it shares the current band name (bands come in pairs) */
  const nm=k===n+1&&LV_172r[n-1]&&LV_172r[n-1].band_es===l.band_es&&l.mis[0]?"«"+l.mis[0].t_es+"»":l.band_es;const lab=k===n||k===n+1?`<span class="zn172r">${k}</span> ${E_172r(k===n?l.band_es:nm)}`:`<span class="zn172r">${k<n?"✓":k}</span>`;
  return `<div class="zt172r ${cls}${k===lvSel&&k!==n?" sel":""}" role="listitem" aria-label="Nivel ${k} · ${E_172r(l.band_es)}${k===n?", aquí estás":k<n?", superado":""}">${lab}</div>`}).join("")}
function render_172r(){const v=cur_172r();if(!v)return;const n=v.n,lvSel=Math.max(1,Math.min(10,sel_172r||n)),L=LV_172r[lvSel-1],M=v.marks||[],here=lvSel===n;
  const crit=(here?v.crit:misView_172r(lvSel));let rep=0;try{rep=HZescalera.repaso().length}catch(_){}
  const done=crit.filter(c=>c.ok).length,boss=here&&v.bossReady.length>0;
  const bar=crit.map(c=>`<i class="${c.ok?"on":c.today?"half":""}"></i>`).join("");
  const rows=[0,1,2,3].map(j=>{const s=4*lvSel-3+j;let si={};try{si=H_172r.step(s,M,v.next-1)}catch(_){}let sto=null;try{sto=HZesc91.story(s-1)}catch(_){}
    return `<div class="row st169f${s===v.next?" cur169f":""}${foc_172r===s?" cur169f":""}" data-st169f="${s}"><span class="chip mk169f${si.mark>=2?" good":""}" title="${E_172r(si.mark_en)}">${E_172r(si.glyph||"·")}</span>
     <div class="tx169f"><b>${s}. ${E_172r(si.es)}</b><span class="en154">${E_172r(si.en)}</span></div>
     ${sto&&!si.locked&&lvSel<=n?`<button class="btn sm" type="button" data-ci169f="${E_172r(sto.id)}">Escuchar</button>`:""}${!si.checkpoint&&s>=11&&lvSel<=n?`<button class="btn sm" type="button" data-dr169f="${s-1}" ${si.locked?"disabled":""}>Practicar</button>`:""}</div>`}).join("");
  const curMis=v.goal&&v.goal.mis;
  view.innerHTML=`<div class="stack esc169f esc172r hz-nogl">
   <div class="hd172r"><div><span class="kk172r">🪜 La escalera</span><h1 class="pix">${E_172r("Nivel "+lvSel+" · "+L.band_es)}</h1><span class="en154">${E_172r(L.band_en)}${here?"":" · a zone ahead"}</span></div><button class="btn sm" id="esc169fBk" type="button" data-back>◀ Volver<span class="en154">Back</span></button></div>
   <div class="bb172r" aria-label="${done} de ${crit.length} misiones; al final, el Reto de nivel"><div class="bt172r">${bar}</div><span class="bo172r${boss?" on":""}">⚔ Reto de nivel<span class="en154">Level boss</span></span></div>
   ${det_172r?`<div class="win stack"><div class="lbl">Pasos · Nivel ${lvSel} · ${E_172r(L.band_es)}<span class="en154">Steps</span></div><div class="sg172r">${rows}</div></div>`
    :`<div class="lbl ml172r">Misiones de Nivel ${lvSel}<span class="en154">Nivel ${lvSel} quests</span></div><div class="ms172r">${crit.map(c=>misRow_172r(c,here&&c.id===curMis)).join("")}</div>`}
   ${here?`<button class="btn gold cta172r" id="esc169fGo" type="button">${cta_172r(v)}</button>`:`<button class="btn gold cta172r" id="esc169fGo" type="button"><span class="cl172r">◀ Tu zona</span><b class="cm172r">Volver a Nivel ${n}</b><span class="en154">Back to your zone</span></button>`}
   <div class="go172r">${rep?`<button class="btn sm" id="esc169fRep" type="button">Repaso · ${rep}<span class="en154">Review</span></button>`:""}<button class="btn sm" id="esc172rDet" type="button" aria-pressed="${det_172r}">${det_172r?"Ver misiones":"Ver detalles"}<span class="en154">${det_172r?"Quests":"Details"}</span></button><span class="dy172r">Días con español: ${+v.days||0}</span></div>
   <div class="tr172r" role="list" aria-label="La ruta: Niveles 1 a 10">${track_172r(n,lvSel)}</div></div>`;
  const q=x=>view.querySelector(x);
  q("#esc169fBk").onclick=()=>{try{toWorld()}catch(_){}};
  q("#esc169fGo").onclick=here?goGoal_172r:()=>{sel_172r=null;foc_172r=null;render_172r()};
  q("#esc172rDet").onclick=()=>{det_172r=!det_172r;render_172r();try{q("#esc172rDet").focus()}catch(_){}};
  if(q("#esc169fRep"))q("#esc169fRep").onclick=()=>{try{HZescalera.repasoGo()}catch(_){}};
  view.querySelectorAll("[data-ci169f]").forEach(b=>b.onclick=()=>{try{HZesc91.ciStart(b.dataset.ci169f)}catch(_){}});
  view.querySelectorAll("[data-dr169f]").forEach(b=>b.onclick=()=>{try{HZesc91.drill(+b.dataset.dr169f)}catch(_){}});
  setTimeout(()=>{try{const fr=det_172r&&foc_172r&&q('[data-st169f="'+foc_172r+'"] button:not([disabled])');(fr||q("#esc169fGo")).focus()}catch(_){}},30)}
window.HZscr172r=function(nivel,step){if(step){step=Math.max(1,Math.min(40,+step||1));sel_172r=Math.ceil(step/4);foc_172r=step;det_172r=true}else{sel_172r=nivel||null;foc_172r=null;det_172r=false}
  try{openScreen(render_172r)}catch(_){}};

/* ---------------- the El Parche hub and the ☰ headline (fx122 / fx162c call these at call time) ---------------- */
window.HZhubFix169f=function(root){if(!root)return;const v=cur_172r();if(!v)return;const h1=root.querySelector("h1");if(h1&&/El Parche/.test(h1.textContent))h1.textContent="🎖 El Parche · "+v.label;
  const chips=v.crit.map(c=>`<span class="chip${c.ok?" good":""}" title="${E_172r(c.line_es+" · "+c.line_en)}">${c.ok?"✓":E_172r(c.ic)} ${E_172r(c.es)}</span>`).join("");
  [...root.querySelectorAll(".win")].forEach(w=>{const t=w.textContent||"";
    if(/Fluidez Parche|🪜 Nivel/.test(t)&&!w.querySelector("[data-boss]")&&!w.classList.contains("z172r")){w.classList.add("z159fp","hd169f","z172r");
      w.innerHTML=`<div class="row" style="justify-content:space-between;align-items:baseline"><b style="font-size:18px">🪜 ${E_172r(v.full)}</b><span class="small muted">La escalera</span></div>
       <div class="small">${E_172r(v.goal.es)}</div><div class="small muted en154">${E_172r(v.goal.en)}</div><button class="btn wide" id="hd169fGo" type="button">🪜 La escalera · misiones de ${E_172r(v.label)}</button>`}
    else if(/Tus cinco pilares|Las siete pruebas|Misiones ·/.test(t)){w.classList.add("z159pil");w.innerHTML=`<div class="lbl">Misiones · ${E_172r(v.label)}</div><div class="pr169f">${chips}</div>`}
    else if(/Próximo rango|Próximo nivel|Reto de nivel/.test(t)){w.classList.add("z159nx");const bb=[...w.querySelectorAll("[data-boss]")];const miss=v.crit.filter(c=>!c.ok&&!c.pronto);
      w.innerHTML=v.bossReady.length?`<div class="lbl">Reto de nivel · Boss</div><div class="small">Cumpliste las misiones de ${E_172r(v.label)}. Gana el jefe Sin red y abres Nivel ${v.n+1}.</div><div class="small muted en154">Quests done: win the Sin red fight to open Nivel ${v.n+1}.</div>`
       :`<div class="lbl">Próximo nivel · Nivel ${Math.min(10,v.n+1)}</div><div class="small">${miss.length?"Te faltan: "+miss.map(c=>E_172r(c.es)).join(", "):"¡Todo listo!"}</div><div class="small muted en154">${miss.length?"Quests left: "+miss.map(c=>E_172r(c.en)).join(", "):"All set!"}</div>`;
      bb.forEach(b=>{b.textContent="⚔ "+b.textContent.replace(/^⚔\s*/,"").replace(/ · sube de nivel$/,"")+" · abre el siguiente nivel";w.appendChild(b)})}
    else if(/Los rangos/.test(t))w.remove()});
  const hb=root.querySelector("#hd169fGo");if(hb)hb.onclick=()=>window.HZescalera()};
window.HZheadH169f=function(){const v=cur_172r();if(!v)return '<span class="h162c"><b>🪜 La escalera</b>';
  return `<span class="h162c"><b>🪜 ${E_172r(v.full)}</b><span class="en154">${E_172r(v.band_en)} · your level on La escalera</span>`+
   `<span class="small muted">Siguiente: ${E_172r(v.goal.es)}<span class="en154">Next: ${E_172r(v.goal.en)}</span></span></span>`};

/* ---------------- the API ---------------- */
const next_172r=()=>{const v=cur_172r();return v?v.next:1};
const mark_172r=n=>{try{return HZescalera.mark(n)}catch(_){return 0}};
window.HZrub172={state:()=>cur_172r(),goal:()=>{const v=cur_172r();return v?v.goal:null},next:next_172r,next0:()=>next_172r()-1,mark:mark_172r,
  misiones:n=>{const v=cur_172r();n=Math.max(1,Math.min(10,+n||(v?v.n:1)));return v&&n===v.n?v.crit:misView_172r(n)},warnings:()=>warn_172r.slice(),table:T_172r,
  z:{mark:i=>mark_172r((+i||0)+1),stat:i=>mark_172r((+i||0)+1),next:()=>next_172r()-1},
  _t:{ev:ev_172r,eval:m=>eval_172r(BY_172r[m]),need:m=>need_172r(BY_172r[m]),S:S_172r,mig:mig_172r,cc:cc_172r,dirty:()=>{dirty_172r=true;try{HZescalera._t.dirty()}catch(_){}},
    reset:()=>{try{delete st.rb172r}catch(_){}dirty_172r=true;cache_172r=null;try{HZescalera._t.dirty()}catch(_){}const R=S_172r();R.mig=1;return R},MIS:MIS_172r,BY:BY_172r,auth:m=>auth_172r(BY_172r[m])}};

/* ---------------- wiring: La escalera's own entry points open the v3 screen ---------------- */
function wire_172r(){const old=window.HZescalera;if(!old||old.__172r)return !!old;const nw=function(){window.HZscr172r(null,null)};Object.keys(old).forEach(k=>{nw[k]=old[k]});
  nw.open=n=>window.HZscr172r(null,n);nw.openLevel=n=>window.HZscr172r(n,null);nw.__172r=1;window.HZescalera=nw;
  try{if(window.HZesc91)HZesc91.next=()=>next_172r()-1}catch(_){}
  try{if(window.HZbus)HZbus.on("p122boss",()=>{dirty_172r=true})}catch(_){}
  return true}
function boot_172r(){if(!wire_172r())return setTimeout(boot_172r,400);try{HZnivel();if(window.HZhud169f)HZhud169f()}catch(_){}}
boot_172r();
/* Escape / B: fx169f's handler already backs out of any "#view .esc169f" screen, and this one carries that class */
window.HZrub172ok=1;
})();
