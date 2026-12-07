
/* ---------- 15. Full-screen HUD actions, X and Y in menus, Delete Save, Subject Hub with Test Out ---------- */
/* Next move and Mandados live in the top HUD now that the touch pad is gone everywhere */
(function hudActions(){const mb=document.getElementById("menuBtn");if(!mb||document.getElementById("hudNext"))return;
  mb.insertAdjacentHTML("beforebegin",`<button class="btn sm gold" id="hudNext" title="Next move (X, or N)">Next move</button><button class="btn sm" id="hudOrd" title="Mandados (Y, or M)">Mandados</button>`);
  document.getElementById("hudNext").onclick=()=>{const b=document.getElementById("nextBtn");b&&b.click()};
  document.getElementById("hudOrd").onclick=()=>{const b=document.getElementById("ordersBtn");b&&b.click()}})();
document.addEventListener("keydown",e=>{if(typeof mode==="undefined"||mode!=="world"||e.ctrlKey||e.altKey||e.metaKey)return;const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"))return;
  if(e.key==="n"||e.key==="N"){e.preventDefault();document.getElementById("hudNext").click()}else if(e.key==="m"||e.key==="M"){e.preventDefault();document.getElementById("hudOrd").click()}});
/* X replays the Spanish on screen; Y shows or hides the English */
document.head.insertAdjacentHTML("beforeend",`<style>body.hz-hideen .hz-gl,body.hz-hideen .hz-en{display:none!important}</style>`);
window.HZx=function(){const card=document.querySelector(".hz-pf")&&document.querySelector(".hz-pf").closest("[data-subj]");if(card){testOut(card.dataset.subj);return}
  const el=[...view.querySelectorAll("div")].find(d=>d.children.length===0&&/^«[\s\S]+»$/.test(d.textContent.trim()));if(el){sayES(el.textContent.trim().slice(1,-1));return}
  const q=view.querySelector(".slab");if(q)sayES(q.textContent.trim())};
window.HZy=function(){const b=document.body;if(b.classList.contains("hz-noen"))b.classList.toggle("hz-showen");else b.classList.toggle("hz-hideen")};

/* Delete Save: two steps, controller-friendly, then a fresh start at A1 */
function resetModal(step){const old=document.getElementById("hzReset");if(old)old.remove();if(!step)return;
  document.body.insertAdjacentHTML("beforeend",`<div id="hzReset" role="dialog" aria-modal="true" style="position:fixed;inset:0;z-index:9000;background:rgba(5,8,16,.82);display:grid;place-items:center">
   <div class="win stack" style="max-width:460px;gap:10px;padding:18px"><h2 class="pix" style="font-size:13px">${step===1?"¿Seguro? · Are you sure?":"Último paso · Last step"}</h2>
   <div>${step===1?"This deletes your progress: levels, items, relics, family trust and achievements. Your settings like map size stay.":"Press Confirm Reset to wipe the save and start over at the placement test. This can't be undone."}</div>
   <div class="row" style="gap:8px"><button class="btn" id="rsNo">Cancelar · Cancel</button><button class="btn ${step===1?"gold":""}" id="rsYes" style="${step===2?"background:var(--bad);color:#fff":""}">${step===1?"Sí, borrar · Yes, delete":"Confirm Reset"}</button></div></div></div>`);
  document.getElementById("rsNo").onclick=()=>resetModal(0);document.getElementById("rsYes").onclick=()=>{if(step===1)return resetModal(2);
    try{save=()=>{}}catch(_){}const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^horizonte/i.test(k))keys.push(k)}keys.forEach(k=>localStorage.removeItem(k));
    try{Storage.prototype.setItem=function(){}}catch(_){}location.reload()};setTimeout(()=>{const n=document.getElementById("rsNo");n&&n.focus()},50)}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("hzReset")){e.preventDefault();resetModal(0)}},true);

/* Subject Hub: pick a topic, Learn it, or Test Out of it (85% or better) */
const SUBJ=[
 {id:"core",es:"Gramática y verbos",en:"Core Grammar & Verbs",chs:[0,9,1,5,7,8,14,15,17,18,11]},
 {id:"costa",es:"Habla colombiana y costeña",en:"Colombian & Costeño Talk",chs:[12,24]},
 {id:"familia",es:"Familia y sobremesa",en:"Family & Table",chs:[19]},
 {id:"fe",es:"Fe y liturgia",en:"Faith & Liturgy",chs:[22]},
 {id:"trabajo",es:"Trabajo, turno y estudio",en:"Work, Shift & Studio",chs:[20,13]}];
if(!st.prog.testOut)st.prog.testOut={};
const subjOf=ch=>SUBJ.find(s=>s.chs.includes(ch));
const testedCh=ch=>{const s=subjOf(ch);return!!(s&&st.prog.testOut[s.id])};
/* a tested-out subject counts as beaten for leveling and opens its chapters right away */
const _bossesAt=bossesAt;bossesAt=function(l){return Object.keys(CHLV).filter(c=>CHLV[c]===l&&(chDone(+c)||testedCh(+c))).length};
const _chOpenS=chOpen;chOpen=ch=>_chOpenS(ch)||testedCh(ch);
const subjItems=s=>ITEMS.filter(it=>it.kind==="m"&&s.chs.includes(it.ch)&&it.a&&it.wrong&&it.wrong.length>=3);
const subjProg=s=>{const done=s.chs.filter(c=>chDone(c)).length;return{done,total:s.chs.length,mastered:!!st.prog.testOut[s.id]||done===s.chs.length}};
let hubFilter="all";
function renderHub(){const rows=SUBJ.filter(s=>{const p=subjProg(s);return hubFilter==="all"||(hubFilter==="mastered"?p.mastered:!p.mastered)});
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Temas · Subjects</h1>${backBtn("Back")}</div>
   <div class="row" role="tablist" aria-label="Filter" style="gap:6px">${[["all","Todos · All"],["progress","En progreso · In progress"],["mastered","Dominados · Mastered"]].map(([k,t])=>`<button class="btn sm ${hubFilter===k?"gold":""}" role="tab" aria-selected="${hubFilter===k}" data-hf="${k}">${t}</button>`).join("")}<span class="small muted" style="align-self:center">LB / RB</span></div>
   <div class="small muted">A: Learn the next lesson. X: Test Out (12 mixed questions, 85% to pass).</div>
   ${rows.map(s=>{const p=subjProg(s),t=st.prog.testOut[s.id];return `<div class="win stack" data-subj="${s.id}" style="gap:6px"><div class="row" style="justify-content:space-between"><div><b>${s.es}</b><div class="small muted">${s.en}</div></div><span class="chip ${p.mastered?"good":""}">${t?"Tested out":p.mastered?"Mastered":p.done+"/"+p.total+" chapters"}</span></div>
     <div class="row" style="gap:8px"><button class="btn gold" data-learn="${s.id}" style="flex:1">Aprender · Learn</button><button class="btn" data-test="${s.id}" style="flex:1">Test Out</button></div></div>`}).join("")||`<div class="small muted">Nothing here yet.</div>`}</div>`;
  wireBack();view.querySelectorAll("[data-hf]").forEach(b=>b.onclick=()=>{hubFilter=b.dataset.hf;renderHub()});
  view.querySelectorAll("[data-learn]").forEach(b=>b.onclick=()=>learn(b.dataset.learn));view.querySelectorAll("[data-test]").forEach(b=>b.onclick=()=>testOut(b.dataset.test))}
window.renderHub=renderHub;
function learn(id){const s=SUBJ.find(x=>x.id===id);const ch=s.chs.find(c=>chOpen(c)&&!chDone(c));
  if(ch==null){toast(s.chs.some(c=>!chOpen(c))?"The next chapter here opens at your next level, or Test Out to skip ahead.":"You've finished this subject. Test Out any time to review.");return}
  const ls=Object.values(LBY).filter(l=>l.ch===ch);if(ls.length&&typeof openBrief==="function")openBrief(ls[0].id)}
let TO=null;
function testOut(id){const s=SUBJ.find(x=>x.id===id),pool=subjItems(s);if(pool.length<6){toast("Not enough questions in this subject yet.");return}
  const byCh={};pool.forEach(it=>(byCh[it.ch]=byCh[it.ch]||[]).push(it));const qs=[];const chs=Object.keys(byCh);let i=0;
  while(qs.length<12&&i<200){const c=chs[i%chs.length],arr=byCh[c];const it=arr[Math.floor(Math.random()*arr.length)];if(!qs.includes(it))qs.push(it);i++}
  TO={s,qs,i:0,right:0,miss:[]};openScreen(toRender)}
function toRender(){const it=TO.qs[TO.i];if(!it)return toDone();const opts=[it.a,...it.wrong.slice(0,3)].map(t=>({t,ok:t===it.a})).sort(()=>Math.random()-.5);TO.opts=opts;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Test Out · ${TO.s.es}</h1><span class="chip">${TO.i+1}/${TO.qs.length}</span></div>
   <div class="slab">${esc(it.q)}</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-to="${k}"><span class="k">${"ABXY"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
   <button class="btn wide" data-to="-1">No sé · I don't know</button></div>`;
  view.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>{const k=+b.dataset.to,ok=k>=0&&TO.opts[k].ok;if(ok)TO.right++;else{TO.miss.push(it);try{wound(it.id)}catch(_){}}TO.i++;toRender()})}
function toDone(){const n=TO.qs.length,pct=Math.round(TO.right/n*100),pass=pct>=85,s=TO.s;
  if(pass&&!st.prog.testOut[s.id]){st.prog.testOut[s.id]=1;gainXP(100);if(typeof gainCash==="function")gainCash(50)}save();
  const weak=[...new Set(TO.miss.map(it=>(LBY[it.lid]||{}).t).filter(Boolean))];
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">${pct}% · ${pass?"¡Superado! Tested out":"Todavía no · Not yet"}</h1>
   <div class="win stack" style="gap:4px">${pass?`<div>${esc(s.en)} is marked Tested Out: +100 XP and $50. Its chapters are open now and count toward your next level.</div>`:`<div>You need 85% to test out. You got ${TO.right} of ${n}.</div>`}
    ${TO.miss.length?`<div class="small muted">Your misses went to the Clinic for spaced review${pass?", so nothing is lost":""}.</div>`:""}</div>
   ${weak.length?`<div class="win stack" style="gap:4px"><div class="lbl">Work on</div>${weak.map(w=>`<div class="small">· ${esc(w)}</div>`).join("")}</div>`:""}
   ${TO.miss.length?`<button class="btn gold wide" id="toFix">Practicar lo que fallé · Drill just my misses (${TO.miss.length})</button>`:""}
   <button class="btn wide" id="toHub">Volver a Temas · Back to Subjects</button></div>`;
  const f=document.getElementById("toFix");if(f)f.onclick=()=>startBattle({mode:"train",title:"Repaso: "+s.es,items:shuffle(TO.miss.slice()),requeue:true,atk:2,safe:true});
  document.getElementById("toHub").onclick=()=>openScreen(renderHub)}
const _rmH=renderMenu;
renderMenu=function(){_rmH.apply(this,arguments);const p=document.getElementById("pathBox");if(!p||document.getElementById("hubBtn"))return;
  p.insertAdjacentHTML("beforeend",`<button class="btn gold sm" id="hubBtn">Temas · Subjects (Learn or Test Out)</button>`);document.getElementById("hubBtn").onclick=()=>openScreen(renderHub);
  const ex=document.getElementById("exitBtn"),it=ex&&ex.closest(".item");if(it&&!document.getElementById("delSave")){it.insertAdjacentHTML("beforebegin",`<div class="item"><div><span>Borrar partida · Delete Save</span><div class="small muted">Start over from the placement test. Asks twice.</div></div><button class="btn sm" id="delSave" style="border-color:var(--bad);color:var(--bad)">Start Over</button></div>`);
    document.getElementById("delSave").onclick=()=>resetModal(1)}};
