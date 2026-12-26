/* ===== s122 El Método Parche: Parche ranks + Fluidez Parche (FP 0–1000) replace the ILR level labels.
   FP = Oído + Reflejo + Flujo + Ritmo + Calle. Each pillar = max · (1 − e^(−owned/K)) · (0.6 + 0.4 · accuracy),
   where "owned" counts items answered right from memory (cold, by ear or said aloud), never ones shown minutes before.
   Reflejo also counts every FSRS card whose stability reached 7 days.
   A rank needs: FP at its threshold, every pillar at half its share, 8+ answers from memory over 2+ days, and its «Sin red»
   boss beaten on a later day than the threshold was first reached. Ranks never drop. Content levels (old curFL) follow the rank,
   and the rank NEVER comes from the content level (s145): Brújula/old levels open content only.
   s126: shown FP and pillars never drop (each pillar keeps its best value, so a miss can't lower the number). Rank 1 is a Day 1–2
   goal: 50 FP, no pillar-balance check, 5 answers from memory on any day, and its boss may be won the same day. Campaign/module
   answers that count as owned also feed the "from memory" tally. The second 30-day plan (ARCS) is retired: the one plan is
   La Campaña; ARCS lives on as optional "Extras" chips with no day counter and no Paisa/rolo slang. ===== */
(function(){
const DAY=864e5,E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const td=()=>today();
const RK=[
 ["Turista","Tourist",0,"Te defiendes con gestos y cognados.","You get by with gestures and cognates."],
 ["Recién llegado","Just landed",50,"Saludas, pides y pagas con frases hechas.","You greet, order and pay with set phrases."],
 ["Mochilero","Backpacker",200,"Agarras precios, números y direcciones de oído.","You catch prices, numbers and directions by ear."],
 ["Mi llave","My buddy",300,"Charlas un par de minutos y sabes cuándo va usted o tú.","Two minutes of small talk; usted or tú without thinking."],
 ["De la casa","One of the family",450,"Cuentas lo que pasó ayer y sigues la charla de la familia.","You tell what happened yesterday and follow family chatter."],
 ["Costeño adoptivo","Adopted costeño",600,"Sigues el habla rápida de la costa, sin eses, y pillas los chistes.","You follow fast coastal speech and get the jokes."],
 ["Mamador de gallo","Banter pro",750,"Te mamas gallo de vuelta e improvisas.","You tease back and improvise."],
 ["Hijo de La Heroica","Child of La Heroica",900,"Charlas sin guion con costeños, rolos y paisas.","Unscripted talk with coastal, Bogotá and Paisa speakers."]];
const BOSS=["","El tinto del aeropuerto","Bazurto sin subtítulos","El almuerzo de Rina","El sancocho del domingo","Dominó por videollamada con Baye","El brindis","La llamada de la abuela"];
const PL=[["oido","Oído","Ear",250,"🎧",120,"Entender de oído, sin texto","Understanding by ear, no text"],
 ["reflejo","Reflejo","Reflex",250,"⚡",150,"Frases que te salen al instante y se quedan","Phrases that come instantly and stick"],
 ["flujo","Soltura","Flow",200,"🗣",50,"Decirlo tú, en voz alta y de memoria","Saying it yourself, aloud, from memory"],
 ["ritmo","Ritmo","Rhythm",150,"🥁",60,"Aguantar el acento costeño rápido","Keeping up with the fast coastal accent"],
 ["calle","Calle","Street sense",150,"🛺",80,"Saber qué decir y cómo, con quién","Knowing what fits, and with whom"]];
const HOW={oido:["boss","hack"],reflejo:["hack","sketch"],flujo:["dub"],ritmo:["boss","det"],calle:["det","boss"]};
/* s126: no longer a day plan (La Campaña is the one 30-day plan). Optional street extras, Costeño only, no day numbers. */
const ARCS=[["La calle","The street",["¿Cuánto vale?","una luca","la plata","¿Dónde queda…?","derecho / a la izquierda","Qué pena con usted","Hágale"]],
 ["El barrio","The barrio",["mi llave","Chévere","Bacano","¿Sí o qué?","Ahorita","¡Qué nota!","usted / tú"]],
 ["La costa","The coast",["¡Eche!","Ajá","Pelao","¡Ey, mi vale!","lo' pelao'","Vaina"]],
 ["Mamando gallo","Banter",["Mamar gallo","Estar amañado","Camellar","¿Qué plan?"]]];
const COAST=/\b(eche|ajá|aja|mi llave|pelao|mi vale|vaina|ahorita|ombe)\b|\w'(\s|$)/i;   /* s147: «vale» (¿Cuánto vale?) and «cuadro» (Botero) were false hits; only «mi vale» is coast */
const POL=/\b(usted|regala|regáleme|qué pena|por favor|le provoca|a la orden|siéntese|con permiso|disculpe)\b/i;
function S(){st.p122=st.p122||{};const p=st.p122;p.pl=p.pl||{};PL.forEach(([k])=>{p.pl[k]=p.pl[k]||{n:0,ok:0,own:{},h:[]}});
  p.cd=p.cd||{n:0,days:{}};p.best=p.best||{};p.th=p.th||{};p.boss=p.boss||{};p.rank=p.rank||0;p.d0=p.d0||td();return p}
const age=id=>{try{const f=HZbr90.state().fs||{},t=f[id];return t?Date.now()-t:1e12}catch(_){return 1e12}};
/* s123: "planted today" = phrases met or answered right today that are not owned yet (they count once recalled on a later day) */
const ymd=t=>{try{if(typeof iso==="function")return iso(new Date(t))}catch(_){}const d=new Date(t),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
function planted(){const p=S(),t=td(),ids={};try{const sn=p.sn||{};Object.keys(sn).forEach(k=>{if(sn[k]&&ymd(sn[k])===t)ids[k]=1})}catch(_){}
  if(p.pt&&p.pt.d===t)Object.keys(p.pt.ids||{}).forEach(k=>{ids[k]=1});return Object.keys(ids).length}
function note(k,id,ok,owned){const P=S().pl[k];if(ok&&!owned&&id){const p=S();if(!p.pt||p.pt.d!==td())p.pt={d:td(),ids:{}};p.pt.ids[id]=1}P.n++;if(ok)P.ok++;P.h.push(ok?1:0);if(P.h.length>60)P.h.shift();if(ok&&owned&&id&&!P.own[id])P.own[id]=td()}
function onAns(e){if(!e||!e.id)return;if(/^(hk|dt|sr|bc|dj|cpa?):/.test(String(e.id)))return;   /* s122 fix 2: module answers count once, through their p122 events */
  const id=String(e.id),k=e.kind||"cold",ok=!!e.ok,old=age(id)>12e5,mem=old&&(k==="cold"||k==="audio"||k==="prod");
  const txt=id.replace(/^[a-z0-9]+[:|]/i,"");
  if(k==="audio")note("oido",id,ok,ok);
  if(k==="prod")note("flujo",id,ok,mem);
  if(k==="cold"||k==="prod")note("reflejo",id,ok,mem);
  if(k==="audio"&&COAST.test(txt))note("ritmo",id,ok,ok);
  if(/^(e108|ai118|b:|sr:|dt:)/.test(id)||POL.test(txt))note("calle",id,ok,mem||k==="audio");
  if(ok&&mem){const c=S().cd;c.n++;c.days[td()]=1}
  save();tick()}
function onP(e){if(!e||!e.pillar||!S().pl[e.pillar])return;const id=(e.mod||"m")+"|"+(e.chunk||e.id||""),sn=S().sn||(S().sn={}),seen=sn[id];if(!seen)sn[id]=Date.now();const later=!!seen&&Date.now()-seen>12e5;
  const prior=!!seen&&ymd(seen)<td(),help=e.kind==="help"||e.kind==="recent",own=!!e.ok&&!help&&(e.said?prior:((e.pillar==="oido"&&(!e.kind||e.kind==="audio"))||later));   /* s147: a self-rated say-aloud owns only on a later day than the first sight */   /* s128: helped or just-shown answers never own; Oído owns on first sight only when heard without text */note(e.pillar,id,!!e.ok,own);   /* s122 fix 3: ritmo no longer owned on first sight */
  if(own&&(later||e.said)){const c=S().cd;c.n++;c.days[td()]=1}   /* s126: a module answer from memory counts toward "answers from memory" */
  if(e.dialect&&e.pillar!=="ritmo"&&e.ok&&COAST.test(String(e.chunk||"")))note("ritmo",id+"#d",true,later||(!!e.said&&prior)||e.pillar==="oido");save();tick()}
function onBoss(e){if(!e||!e.rank||e.practice)return;if(e.won){const p=S(),b=p.boss,r=e.rank;if(!b[r]||!(p.th[r]&&bossDayOK(r,b[r],p.th[r])))b[r]=td();save();tick()}}
/* rank 1 may be won the same day its threshold is reached (Day 1–2 goal); higher ranks need a later day */
const bossDayOK=(r,won,th)=>!!(won&&th&&(r===1?won>=th:won>th));   /* s122 fix 1: a later win replaces a same-day one */
function stable7(){try{return Object.values(st.fs120||{}).filter(c=>c&&c.S>=7).length}catch(_){return 0}}
function pillars(){const p=S(),o={};PL.forEach(([k,,,mx,,K])=>{const P=p.pl[k];let own=Object.keys(P.own).length;if(k==="reflejo")own+=stable7();
  const acc=(P.h.reduce((a,b)=>a+b,0)+1)/(P.h.length+2),raw=Math.round(mx*(1-Math.exp(-own/K))*(.6+.4*acc));
  const v=Math.max(raw,p.best[k]||0);p.best[k]=v;   /* s126: the shown value never drops after misses */
  o[k]={v,mx,own,acc}});return o}
const fp=pl=>Math.min(1000,PL.reduce((a,[k])=>a+pl[k].v,0));
const baseFL=()=>{try{return (FL0||curFL)()}catch(_){return 1}};
const rankOfFL=fl=>[0,0,3,5,6,7][fl]||0,flOfRank=r=>[1,1,1,2,2,3,4,5][r]||1;
function crit(r,pl,f){const t=RK[r][2],p=S(),first=r===1,nd=Object.keys(p.cd.days).length,bok=bossDayOK(r,p.boss[r],p.th[r]);return[
  {id:"fp",ok:f>=t,es:"Llega a "+t+" FP",en:"Reach "+t+" FP",v:f+"/"+t},
  first?{id:"bal",ok:true,es:"Primer rango: sin requisito de pilares",en:"First rank: no pillar balance needed",v:"✓"}:
  {id:"bal",ok:PL.every(([k,,,mx])=>pl[k].v>=Math.round(.5*mx*t/1000)),es:"Cada pilar a la mitad de su parte",en:"Every pillar at half its share",
   v:PL.filter(([k,,,mx])=>pl[k].v<Math.round(.5*mx*t/1000)).map(x=>x[1]).join(", ")||"✓"},
  first?{id:"mem",ok:p.cd.n>=5,es:"5 respuestas de memoria",en:"5 answers from memory",v:Math.min(p.cd.n,5)+"/5"}:
  {id:"mem",ok:p.cd.n>=8&&nd>=2,es:"8 respuestas de memoria en 2 días",en:"8 answers from memory over 2 days",v:p.cd.n+" · "+nd+" días"},
  {id:"boss",ok:bok,es:first?"Gana «"+BOSS[r]+"»":"Gana «"+BOSS[r]+"» otro día",en:first?"Beat the boss":"Beat the boss on a later day",
   v:p.boss[r]?(bok?"✓":"ganado el mismo día: cuenta otro día"):(window.HZboss122?"pendiente":"—")}]}
function state(){const p=S(),pl=pillars(),f=fp(pl);let r=p.rank;
  for(let n=r+1;n<RK.length;n++){const c=crit(n,pl,f);if(c[0].ok&&c[1].ok&&c[2].ok&&!p.th[n]){p.th[n]=td();try{save()}catch(_){}}   /* s122 fix 4: th is saved */
    const bossOK=c[3].ok||(!window.HZboss122&&p.th[n]&&p.th[n]<td());if(c[0].ok&&c[1].ok&&c[2].ok&&bossOK)r=n;else break}
  const earned=r;r=Math.max(r,p.rank);   /* s145: no level floor. The rank moves only on FP, pillar balance, memory answers and its boss; Brújula/old levels open content, never a rank */
  /* s122 fix 1+5: only the next rank can be "ready", and it stays ready until a win lands on a later day than its threshold */
  const ready=[];{const n=r+1;if(n<RK.length){const c=crit(n,pl,f);if(c[0].ok&&c[1].ok&&c[2].ok&&!c[3].ok)ready.push(n)}}
  return{earned,byFloor:r>Math.max(earned,p.rank),rank:r,fp:f,pillars:Object.fromEntries(PL.map(([k])=>[k,pl[k].v])),pl,bossReady:ready,bossWon:Object.assign({},p.boss),th:Object.assign({},p.th)}}
let busy=false;
function tick(){if(busy)return;busy=true;try{const s=state(),p=S();if(s.rank>p.rank){const was=p.rank;p.rank=s.rank;save();if(s.byFloor){if(!p.named){p.named=td();save();renamed(s.rank)}}else celebrate(was,s.rank)}hud(s)}catch(e){}busy=false}
/* s122 fix 6: a rank set by the old content level is a rename, not a rank-up */
function renamed(r){const d=document.createElement("div");d.className="overlay";d.id="p122up";
  d.innerHTML=`<div class="win stack hz-nogl" style="max-width:520px;text-align:center"><div class="lbl">🎖 El Parche</div><div>Tu nivel ahora se llama «${E(RK[r][0])}».</div><div class="small muted">Your level now has a new name: ${E(RK[r][1])}. Same progress, new ranks.</div><button class="btn gold wide" id="p122ok">De una</button></div>`;
  document.body.appendChild(d);const b=d.querySelector("#p122ok");b.onclick=()=>d.remove();setTimeout(()=>{try{b.focus()}catch(_){}},50)}
function celebrate(was,r){try{sfx.rank()}catch(_){}try{confetti()}catch(_){}
  const d=document.createElement("div");d.className="overlay";d.id="p122up";
  d.innerHTML=`<div class="win stack hz-nogl" style="max-width:520px;text-align:center"><div class="lbl">🎖 ¡Subiste de rango! · Rank up!</div>
   <h1 class="pix" style="font-size:20px">${E(RK[r][0])}</h1><div class="small muted">${E(RK[r][1])}</div>
   <div>${E(RK[r][3])}</div><div class="small muted">${E(RK[r][4])}</div>
   <div class="small">Emily: «¡Eche, mi amor! ¡Ya eres «${E(RK[r][0])}»!»</div>
   <button class="btn gold wide" id="p122ok">¡De una!</button></div>`;
  document.body.appendChild(d);const b=d.querySelector("#p122ok");b.onclick=()=>d.remove();setTimeout(()=>{try{b.focus()}catch(_){}},50)}
function hud(s){s=s||state();const e=document.getElementById("hLv");if(e){e.classList.add("hz-nogl");e.textContent="🎖 "+RK[s.rank][0];e.title=RK[s.rank][1]+" · "+s.fp+" FP · Fluidez Parche"}   /* s122 Dre: hz-nogl stops «TuristaTourist» */
  let c=document.getElementById("p122chip");const h=document.getElementById("hCash");
  if(!c&&h){c=document.createElement("button");c.id="p122chip";c.type="button";c.className="chip sec125";c.title="El Parche · tu rango y tu Fluidez";c.onclick=()=>window.HZparche122();
    h.insertAdjacentElement("beforebegin",c)}
  if(c){const pn=planted();c.textContent="🎖 "+s.fp+" FP"+(pn>0?" · 🌱"+pn:"")+(s.bossReady.length?" · ⚔":"")}}

const mods=()=>(window.HZparcheMods||[]);
const modBy=id=>mods().find(m=>m.id===id);
function suggest(s){const pl=s.pl;let w=null;PL.forEach(([k,,,mx])=>{const r=pl[k].v/mx;if(!w||r<w.r)w={k,r}});
  const m=(HOW[w.k]||[]).map(modBy).find(m=>m&&(!m.available||m.available())&&(m.id!=="boss"||s.bossReady.length));return{k:w.k,m}}   /* s122 Dre: no boss tip while every boss is locked */
function bar(v,mx){const p=Math.round(100*Math.min(1,v/Math.max(1,mx)));return `<div style="height:10px;background:rgba(255,255,255,.12);border-radius:5px;overflow:hidden"><i style="display:block;height:100%;width:${p}%;background:var(--gold,#f5c542)"></i></div>`}
const camp125=()=>{try{return window.HZcampana124&&HZcampana124.today&&HZcampana124.today()}catch(_){return null}};
function render(){const s=state(),cd=camp125(),cm=modBy("campana"),r=s.rank,nx=r+1<RK.length?r+1:null,sg=suggest(s);
  const cr=nx?crit(nx,s.pl,s.fp):[],pn=planted();
  view.innerHTML=`<div class="stack e108 p122 hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🎖 El Parche · ${E(RK[r][0])}</h1><button class="btn sm" id="p122bk" data-back>◀ Volver</button></div>
  ${cm&&(!cm.available||cm.available())?`<button class="btn gold wide" id="p122camp" data-mod="campana" style="text-align:left;padding:14px"><span style="font-size:18px">🗺 <b>Hoy: Día ${cd?cd.day:""}</b></span> <span class="small">${cd?(cd.done?"✓ Listo · Done":"· paso "+cd.k+"/"+cd.total+(cd.step?" · "+E(cd.step.ic+" "+cd.step.es):"")):"La Campaña"}</span><br><span class="small">${cd&&cd.done?"Ya puedes salir al barrio. · You can head out to the barrio now.":"Tu curso de 30 días · Your 30-day course"}</span></button>`:""}
  <div class="win stack"><div class="row" style="justify-content:space-between;align-items:baseline"><b style="font-size:18px">${s.fp} FP</b><span class="small muted">Fluidez Parche · 0–1000</span></div>
   ${bar(s.fp,nx?RK[nx][2]:1000)}<div>${E(RK[r][3])}</div><div class="small muted">${E(RK[r][4])}</div>
   ${pn>0?`<div class="small" id="p122seed">🌱 ${pn} ${pn===1?"frase sembrada hoy · cuenta mañana cuando la recuerdes · 1 phrase planted today; it counts tomorrow when you recall it":"frases sembradas hoy · cuentan mañana cuando las recuerdes · "+pn+" phrases planted today; they count tomorrow when you recall them"}</div>`:""}</div>
  <div class="win stack"><div class="lbl">Tus cinco pilares · Your five pillars</div>
   ${PL.map(([k,es,en,mx,ic])=>{const x=s.pl[k];return `<div><div class="row" style="justify-content:space-between"><span>${ic} <b>${es}</b> <span class="small muted">${en}</span></span><span>${x.v}/${mx}</span></div>${bar(x.v,mx)}<div class="small muted">${E(PL.find(p=>p[0]===k)[6])} · ${x.own} ${k==="reflejo"?"frases fijas":"de memoria"}</div></div>`}).join("")}
   ${sg.m?`<button class="btn wide" id="p122sg">💡 Para subir ${E(PL.find(p=>p[0]===sg.k)[1])}: ${E(sg.m.icon+" "+sg.m.es)}</button>`:""}</div>
  ${nx?`<div class="win stack"><div class="lbl">Próximo rango · Next rank: ${E(RK[nx][0])} (${RK[nx][2]} FP)</div>
   ${cr.map(c=>`<div>${c.ok?"✅":"⬜"} ${E(c.es)} <span class="small muted">· ${E(c.en)} · ${E(c.v)}</span></div>`).join("")}
   ${window.HZboss122&&s.bossReady.length?s.bossReady.map(n=>`<button class="btn gold wide" data-boss="${n}">⚔ Reta a «${E(BOSS[n])}»</button>`).join(""):""}</div>`:""}
  <div class="win stack"><div class="lbl">🎮 Después de tu día · After your day</div><div class="opts">
   ${mods().filter(m=>m.id!=="campana").map((m,i)=>{const av=!m.available||m.available();return `<button class="opt" data-mod="${E(m.id)}" ${av?"":"disabled"}><span class="k">${E(m.icon)}</span><span class="c108"><b>${E(m.es)}</b> <span class="small muted">${E(m.en)}</span> ${m.badge?`<span class="chip small">${E(m.badge()||"")}</span>`:""}</span></button>`}).join("")||'<div class="small muted">Pronto · Coming soon</div>'}</div></div>
  ${cd?`<div class="win stack"><div class="lbl">🗓 Día ${cd.day} de 30 · ${E(cd.name||"La Campaña")}</div>
   <div>${(cd.phrases||[]).slice(0,6).map(p=>`<span class="chip">${E(p.es)}</span>`).join(" ")}</div></div>`:""}
  <details class="win"><summary class="small">📚 Extras de la calle (opcional) · Street extras, optional</summary>${ARCS.map(a=>`<div class="small">· <b>${E(a[0])}</b> <span class="muted">(${E(a[1])})</span> · ${a[2].map(E).join(", ")}</div>`).join("")}</details>
  <div class="win stack"><div class="lbl">Los rangos · The ranks</div>
   ${RK.map((x,i)=>`<div class="small">${i<r?"✅":i===r?"🎖":"⬜"} <b>${i}. ${E(x[0])}</b> · ${x[2]} FP${i?` · ⚔ ${E(BOSS[i])}`:""}${s.bossWon[i]?" ✓":""}<div class="muted">${E(x[4])}</div></div>`).join("")}
   <div class="small muted">Los rangos nunca bajan. Ranks never drop.</div></div>
  <button class="btn wide" id="p122dir">🧭 El Director · tu plan de hoy</button></div>`;
  const q=x=>view.querySelector(x);q("#p122bk").onclick=()=>toWorld();
  if(q("#p122sg"))q("#p122sg").onclick=()=>sg.m.open();
  q("#p122dir").onclick=()=>{try{HZdir118()}catch(_){}};
  view.querySelectorAll("[data-mod]").forEach(b=>b.onclick=()=>{const m=modBy(b.dataset.mod);if(m)m.open()});
  view.querySelectorAll("[data-boss]").forEach(b=>b.onclick=()=>window.HZboss122(+b.dataset.boss));
  const f=view.querySelector("#p122camp,#p122sg,[data-boss],[data-mod]:not([disabled])");setTimeout(()=>{try{(f||q("#p122bk")).focus()}catch(_){}},30)}
window.HZparche122=()=>openScreen(render);window.HZparcheHub=()=>window.HZparche122();window.HZparche122.open=window.HZparcheHub;
window.HZparche122.state=state;window.HZparche122.planted=planted;window.HZparche122.RK=RK;window.HZparche122.BOSS=BOSS;window.HZparche122.suggest=()=>{const s=state(),g=suggest(s);return{pillar:g.k,mod:g.m&&g.m.id}};
window.HZparche122.rankName=fl=>RK[rankOfFL(fl)||1][0];
document.addEventListener("keydown",e=>{try{if(mode==="screen"&&document.querySelector(".p122")&&e.key==="Escape"){e.preventDefault();toWorld()}}catch(_){}},true);
/* content level follows the rank (the rank is earned with bosses and balance), never the other way down */
const FL0=typeof curFL==="function"?curFL:null;
try{if(FL0){curFL=function(){const b=FL0.apply(this,arguments);try{return Math.max(b,flOfRank(S().rank))}catch(_){return b}};window.HZFL=curFL}}catch(_){}
try{const u0=updHud;updHud=function(){const r=u0.apply(this,arguments);try{hud()}catch(_){}return r}}catch(_){}
const on=()=>{if(!window.HZbus)return setTimeout(on,500);HZbus.on("answer",onAns);HZbus.on("p122",onP);HZbus.on("p122boss",onBoss)};on();
/* El Director's voice for the parche: one nudge a day when a boss opens */
setInterval(()=>{try{if(mode!=="world")return;const s=state(),p=S();tick();if(s.bossReady.length&&p.nag!==td()&&window.HZboss122){p.nag=td();save();
  toast("🎖 Emily: «¡Ya puedes retar a "+BOSS[s.bossReady[0]]+"! Toca 🎖.» · A rank boss is open: tap 🎖.")}}catch(e){}},4000);
setTimeout(tick,1500);
window.HZ122ok=true;
})();
