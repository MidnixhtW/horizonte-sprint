
/* ---------- 9. Progression engine ----------
   A short adaptive placement test finds your level (A1 to C1). The city, the chapters and the side systems open one level at a time,
   and people teach you a scene's key phrases the first time you meet them. You move up a level by beating most of the bosses at your level. */
const LVN=["","A1","A2","B1","B2","C1"],LVES=["","Primeros pasos","Ya te defiendes","Ya conversas","Hablas con soltura","Como en casa"],LVEN=["","First steps","You get by","You hold a conversation","You speak with ease","Like you're at home"];
const CHLV={0:1,9:1,1:1,5:2,7:2,8:2,13:3,14:3,15:3,17:3,18:3,19:3,20:4,22:4,11:4,12:4,24:5};
const NEED={1:2,2:2,3:4,4:3};   /* bosses at your level that move you up */
const BLV={bmt:1,heritage:1,mpf:1,hq:2,pme:2,eoc:3,fin:4,sq:4,gym:4,clinic:1,lib:2,orderly:2,bx:2,lounge:3,board:3,drill:3,studio:3,brief:3,comm:3,chapel:3,spire:4,desk:4,motor:4,hangar:4,bunker:4,
 ct_casa:1,ct_kiosco:1,ct_torre:1,ct_sdomingo:1,ct_catedral:1,ct_bovedas:2,ct_bazurto:2,ct_trinidad:2,ct_muelle:2,ct_parroquia:2,ct_claver:2,ct_sanjorge:2,ct_castillo:3,ct_popa:3};
if(!st.prog)st.prog={placed:0,asked:0,taught:{},seen:1};
function bossesAt(l){return Object.keys(CHLV).filter(c=>CHLV[c]===l&&chDone(+c)).length}
function curFL(){let fl=1;while(fl<5&&bossesAt(fl)>=NEED[fl])fl++;return Math.max(fl,st.prog.placed||0)}
window.HZFL=curFL;
const chOpen=ch=>(CHLV[ch]||1)<=curFL();
const bLevel=b=>{if(!b)return 1;if(BLV[b.id])return BLV[b.id];const cs=(b.chs||[]).map(c=>CHLV[c]||1);return cs.length?Math.min(...cs):1};
window.bOpen=b=>bLevel(b)<=curFL();
const lockMsg=l=>`Se abre en ${LVN[l]}. Opens at ${LVN[l]}. You're ${LVN[curFL()]}: keep going with what's open now and this one comes to you.`;
const _ebP=enterBuilding;
enterBuilding=function(b){if(b&&!window.bOpen(b)){dialog([{who:b.n,t:lockMsg(bLevel(b))}]);return}return _ebP.apply(this,arguments)};
const _dbP=drawBuilding;
drawBuilding=function(b,ox,oy,s){_dbP.apply(this,arguments);if(window.bOpen(b))return;try{const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,W=b.w*T*s,H=b.h*T*s;cx.save();cx.fillStyle="rgba(12,15,23,.55)";cx.fillRect(px,py,W,H);
  const fs=Math.max(8,Math.round(5.5*s));cx.font=`${fs}px "Press Start 2P", monospace`;cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#FCD116";cx.fillText("🔒 "+LVN[bLevel(b)],px+W/2,py+H/2);cx.restore()}catch(e){}};
if(typeof openBrief==="function"){const _ob=openBrief;openBrief=function(lid){const ch=LBY[lid]&&LBY[lid].ch;if(ch!=null&&!chOpen(ch)){toast(lockMsg(CHLV[ch]));return}return _ob.apply(this,arguments)}}
if(typeof startBoss==="function"){const _sb=startBoss;startBoss=function(ch){if(!chOpen(ch)){toast(lockMsg(CHLV[ch]));return}return _sb.apply(this,arguments)}}
/* lock lessons and bosses above your level inside a building */
function lockLessons(){view.querySelectorAll("[data-l],[data-boss]").forEach(x=>{const ch=x.dataset.boss!=null?+x.dataset.boss:(LBY[x.dataset.l]||{}).ch;if(ch==null||chOpen(ch)||x.dataset.lk)return;
  x.dataset.lk=1;x.disabled=true;x.style.opacity=".45";x.insertAdjacentHTML("beforeend",`<span class="chip" style="margin-left:6px">🔒 ${LVN[CHLV[ch]]}</span>`)})}
new MutationObserver(()=>{try{lockLessons()}catch(e){}}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});

/* side systems open with your level */
const GATE={Mochila:2,Monedas:3,Insignias:3,Misiones:3};
const BTN_LV={relMenu:2,frBtn:2,sitBtn:2,domBtn:3,dexBtn:3,passBtn:3,secBtn:3};
window.HZGATE=function(){const fl=curFL();
  Object.entries(BTN_LV).forEach(([id,l])=>{const e=document.getElementById(id);if(e&&l>fl){const box=e.closest(".item")||e;box.style.display="none"}});
  const heads={Mochila:/^Rucksack/,Monedas:/^Challenge coins/,Insignias:/^Decorations/,Misiones:/^Quest log/};
  view.querySelectorAll("h2").forEach(h=>{const k=Object.keys(heads).find(k=>heads[k].test(h.textContent.trim()));if(k&&GATE[k]>fl){const w=h.closest(".win");if(w)w.style.display="none"}})};
const OPENS_AT=l=>BUILD.filter(b=>bLevel(b)===l).map(b=>b.n).slice(0,8);

/* the placement test: three questions per level, move up on two right, stop at the first level you don't pass */
const PT={on:false};
function ptPick(l,n){const chs=Object.keys(CHLV).filter(c=>CHLV[c]===l).map(Number);const pool=ITEMS.filter(it=>it.kind==="m"&&chs.includes(it.ch)&&it.a&&it.wrong&&it.wrong.length>=3);
  const out=[];const used=new Set();while(out.length<n&&used.size<pool.length){const it=pool[Math.floor(Math.random()*pool.length)];if(used.has(it.id))continue;used.add(it.id);out.push(it)}return out}
function startPlacement(){Object.assign(PT,{on:true,band:1,qs:ptPick(1,3),i:0,right:0,passed:0,total:0});openScreen(renderPT)}
function renderPT(){const it=PT.qs[PT.i];if(!it)return ptBand();
  const opts=[it.a,...it.wrong.slice(0,3)].map(t=>({t,ok:t===it.a})).sort(()=>Math.random()-.5);PT.opts=opts;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Prueba de nivel</h1><span class="chip">${LVN[PT.band]} · ${PT.i+1}/3</span></div>
   <div class="small muted">Placement test. No penalty for missing: it just finds your starting point. Pick "No sé" if you don't know.</div>
   <div class="slab">${esc(it.q)}</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-pt="${k}"><span class="k">${"ABXY"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
   <button class="btn wide" data-pt="-1">No sé · I don't know</button></div>`;
  view.querySelectorAll("[data-pt]").forEach(x=>x.onclick=()=>{const k=+x.dataset.pt;PT.total++;if(k>=0&&PT.opts[k].ok)PT.right++;PT.i++;renderPT()})}
function ptBand(){if(PT.right>=2){PT.passed=PT.band;if(PT.band<5){PT.band++;PT.qs=ptPick(PT.band,3);PT.i=0;PT.right=0;return renderPT()}}ptDone()}
function ptDone(){PT.on=false;const lv=Math.min(5,Math.max(1,PT.passed+1));st.prog.placed=lv;st.prog.asked=1;save();const fl=curFL();
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">Tu nivel: ${LVN[fl]}</h1>
   <div class="win stack" style="gap:4px"><b>${LVES[fl]}</b><div class="small muted">${LVEN[fl]}. You answered ${PT.total} questions.</div></div>
   <div class="win stack" style="gap:4px"><div class="lbl">Open for you now</div><div class="small">Everything up to ${LVN[fl]}: the chapters at your level, the family's house, and these places in Cartagena.</div>
    <div class="small muted">${esc(BUILD.filter(b=>b.ctg&&bLevel(b)<=fl).map(b=>b.n).join(", "))}</div></div>
   ${fl<5?`<div class="win stack" style="gap:4px"><div class="lbl">Opens at ${LVN[fl+1]}</div><div class="small muted">${esc(OPENS_AT(fl+1).join(", "))}</div><div class="small">Beat ${NEED[fl]} bosses at your level to move up.</div></div>`:""}
   <button class="btn gold wide" id="ptGo">¡Vamos! · Let's go</button></div>`;
  document.getElementById("ptGo").onclick=()=>{st.prog.lastFL=fl;save();if(typeof toWorld==="function")toWorld();else renderMenu()}}
function placementIntro(){view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">¿Cuánto español sabes?</h1>
   <div class="small muted">How much Spanish do you know? A short test finds your level, then the game starts you there and opens up as you improve.</div>
   <button class="btn gold wide" id="ptStart">Hacer la prueba<div class="small muted">Take the test, about 3 minutes</div></button>
   <button class="btn wide" id="ptZero">Empiezo de cero<div class="small muted">Start from the beginning at A1</div></button></div>`;
  document.getElementById("ptStart").onclick=startPlacement;
  document.getElementById("ptZero").onclick=()=>{st.prog.placed=1;st.prog.asked=1;st.prog.lastFL=curFL();save();toast("Empezamos en A1. We start at A1.");if(typeof toWorld==="function")toWorld()}}
window.HZPLACE=()=>openScreen(placementIntro);
setTimeout(()=>{if(!st.prog.asked&&typeof openScreen==="function")openScreen(placementIntro)},1800);

/* people teach you first: the first time you meet a scene, the person walks you through its key phrases */
const _ss=startScene;
startScene=function(key){const S=window.SCN&&SCN[key];
  if(!S||st.prog.taught[key]||!S.rounds||!S.rounds.length||!S.rounds[0].ok||arguments[1]==="taught")return _ss.apply(this,arguments);
  const args=[...arguments],rs=(S.ordered?S.rounds:S.rounds).slice(0,Math.min(3,S.pick||S.rounds.length)),who=(rs[0].who||S.title||"").trim();
  openScreen(()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(who)} te enseña</h1>${backBtn("Later")}</div>
    <div class="small muted">${esc(who)} teaches you first. Listen, say each line out loud, then try it for real.</div>
    ${rs.map((r,i)=>`<div class="win stack" style="gap:4px"><div class="small muted">${esc(r.who||who)} says:</div><div>«${esc(r.say)}»</div><div class="small muted">${esc(r.en||"")}</div>
      <div style="margin-top:4px"><b>You can answer:</b> ${esc(r.ok)}</div>${r.why?`<div class="small" style="color:var(--gold)">${esc(r.why)}</div>`:""}
      <button class="btn sm" data-say="${i}">🔊 Escuchar</button></div>`).join("")}
    <button class="btn gold wide" id="tGo">Ahora tú · Your turn</button></div>`;
   wireBack();view.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>{const r=rs[+b.dataset.say];sayES(r.say+" ... "+r.ok)});
   document.getElementById("tGo").onclick=()=>{st.prog.taught[key]=1;save();_ss.apply(window,args)}});
  return true};

/* Spanish voice: ask for Colombian Spanish, then any Spanish voice */
function sayES(t){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="es-CO";u.rate=.92;
  const vs=speechSynthesis.getVoices();const v=vs.find(v=>/es[-_]CO/i.test(v.lang))||vs.find(v=>/es[-_](419|MX|US)/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
if(typeof say==="function")say=sayES;window.sayES=sayES;

/* your path: level, what's next, and a toast when a new level opens */
const _rmP=renderMenu;
renderMenu=function(){_rmP.apply(this,arguments);const u=document.getElementById("usBox");if(!u||document.getElementById("pathBox"))return;const fl=curFL(),need=NEED[fl],have=bossesAt(fl);
  u.insertAdjacentHTML("afterend",`<div class="win stack" id="pathBox" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Tu camino · Your path</b><span class="chip good">${LVN[fl]} · ${LVES[fl]}</span></div>
   ${fl<5?`<div class="small">Next: ${LVN[fl+1]}. Beat ${need} bosses at ${LVN[fl]} (${Math.min(have,need)}/${need}).</div><div class="bar" style="height:10px"><i style="width:${Math.min(100,have/need*100)}%;background:var(--gold)"></i></div>
    <div class="small muted">Opens at ${LVN[fl+1]}: ${esc(OPENS_AT(fl+1).join(", "))}</div>`:`<div class="small">Everything is open.</div>`}
   <button class="btn sm" id="ptAgain">${st.prog.placed?"Repetir la prueba de nivel · Retake the placement test":"Hacer la prueba de nivel · Take the placement test"}</button></div>`);
  document.getElementById("ptAgain").onclick=()=>openScreen(placementIntro)};
setInterval(()=>{try{const fl=curFL();if(st.prog.lastFL==null){st.prog.lastFL=fl;return}if(fl>st.prog.lastFL){st.prog.lastFL=fl;save();
  if(typeof dialog==="function"&&!dlgOpen)dialog([{who:"Emily",t:`¡Subiste a ${LVN[fl]}, amor! ${LVES[fl]}. You moved up to ${LVN[fl]}. New places and chapters just opened: ${OPENS_AT(fl).slice(0,4).join(", ")}.`}])}}catch(e){}},2500);
