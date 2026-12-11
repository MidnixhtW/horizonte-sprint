/* p122_dub (s122, Método Parche): 🎬 Doblaje, shadow-dubbing in a cozy dubbing booth.
   The player voices his own character's lines from the action-encounter scenes (HZd108), aloud, with no microphone (self-rated).
   Content: beats whose correct choice has a `say` line, where both the NPC line and that line have recorded clips (VMAP),
   in places the player has finished (HZs108().done[key]).
   Two modes:
   1. Doblaje con guion: the NPC clip plays, he picks his line (Spanish options), his clip plays, 🎙 ¡Dóblalo! (say it along with
      or right after the clip), then he rates himself. He just heard it, so it reports kind "recent" (or "help" after a wrong pick).
   2. Doblaje de memoria (per line, on a later day than its first dub): the NPC clip plays, his line is hidden, he says it from
      memory, 👁 Revelar shows and plays it, he rates himself: ✅ "prod", 🟡 Casi = FSRS Hard on "pb:key:i" + kind "help".
   A reel is up to 5 takes (fewer when fewer lines are open) and ends with a recap ("Toma perfecta ×N"). No timers; a miss shows and plays the line again and the take
   still counts toward the reel (same progress). State: st.p122.dub. Test hook: window.HZp122_dub_test. */
(function(){
/* s130 Deck pad layer: the same block sits in every Método Parche module and the first one loaded installs it.
   With a controller (body[data-input=pad]) glyph chips (.p130g) and pad hints (.p130pd) show, keyboard letters (.k) and
   keyboard hints (.p130kb) hide, and X / Y / LB / RB press the visible [data-padx] / [data-pady] / [data-padlb] / [data-padrb]
   control of the open module screen (via the shared pad router hook HZsc77). A and B stay the router's: press / back.
   A visible [data-nopadx] leaves X to the router (La Campaña: X = «🧭 Vamos (X)» through HZx). */
(function(){try{if(window.HZp130pad)return;window.HZp130pad=1;
 const R="#bc-root,#cpRoot,#sr122,#dt-root,#dj122,#gn123,#hk-root,.su123,#pcRoot";
 try{const s=document.createElement("style");s.id="p130css";
  s.textContent=`.p130g,.p130pd{display:none}body[data-input=pad] .p130g{display:inline-flex;margin-left:.4em}body[data-input=pad] .p130pd{display:inline}body[data-input=pad] .p130kb{display:none}
body[data-input=pad] :is(${R}) .k:not(.p130keep){display:none}
body[data-input=pad] :is(${R}) .btn.sm{min-width:44px;min-height:44px}`;document.head.appendChild(s)}catch(_){}
 const prev=window.HZsc77,MAP=[[2,"padx"],[3,"pady"],[4,"padlb"],[5,"padrb"]];
 window.HZsc77=function(down,fe,setFocus){if(prev&&prev.apply(this,arguments))return true;
  try{const v=document.getElementById("view");if(!v||v.hidden||!v.querySelector(R))return false;
   const sh=e=>e&&!e.disabled&&e.getClientRects().length;
   for(const [i,k] of MAP){if(!down(i))continue;if(k==="padx"&&sh(v.querySelector("[data-nopadx]")))continue;const b=[...v.querySelectorAll("[data-"+k+"]")].find(sh);if(b){b.click();return true}}}catch(_){}
  return false}}catch(_){}})();
const R5=5,KEYS="abcd";
const DJ=()=>{st.p122=st.p122||{};const d=st.p122.dub=st.p122.dub||{};d.l=d.l||{};d.reels=d.reels||0;d.perfect=d.perfect||0;return d};
const djVM=()=>{try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return window.HZvm88||{}};   /* s122 Dre: VMAP is not a page global; HZvm88 is */
const djHas=t=>{try{return !!(t&&djVM()[String(t).trim()])}catch(_){return false}};
const djPlay=lines=>{try{(window.HZplaySeq||(()=>false))(lines.filter(t=>djHas(t)))}catch(_){}};
const djE=t=>{try{return esc(t)}catch(_){return String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c])}};
const djToday=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const djSave=()=>{try{save()}catch(_){}};

/* ---------- content ---------- */
function djLines(){let D,S;try{D=window.HZd108&&HZd108();S=window.HZs108&&HZs108()}catch(_){}
  if(!D||!D.enc)return[];const done=(S&&S.done)||{},out=[];
  Object.keys(D.enc).forEach(key=>{if(!done[key])return;const E=D.enc[key];(E.beats||[]).forEach((b,i)=>{
    if(!b||!b.say||!Array.isArray(b.ch)||b.ch.every(x=>x.ok))return;const c=b.ch.find(x=>x.ok&&x.say);
    if(!c||!djHas(b.say)||!djHas(c.say))return;
    out.push({id:key+":"+i,key,i,title:E.title||key,who:b.who||"",npc:b.say,line:c.say,en:c.en||"",ch:b.ch,c})})});
  return out}
const djRec=id=>{const d=DJ();return d.l[id]||(d.l[id]={d0:null,n:0,ok:0,m:null,mn:0})};
/* ready from memory: first dubbed on an earlier day, and not yet dubbed from memory today */
const djReady=x=>{const l=DJ().l[x.id],t=djToday();return !!(l&&l.d0&&l.d0<t&&l.m!==t)};
const djMemList=()=>djLines().filter(djReady);

/* ---------- director's notes, keyed to features of the line ---------- */
const NOTES=[
 [/s(?=[\s,.;:!?¿¡»]|$)/i,"Más costeño: suelta la s final, «do' arepa'».","More costeño: let the final s go soft, almost silent."],
 [/[aeiouáéíó]d[oa]s?\b/i,"Más costeño: la d entre vocales casi se cae, «pescao».","More costeño: the d between vowels nearly disappears."],
 [/\?/,"Sube la voz al final: es pregunta, con ganas.","Lift your voice at the end: it's a question."],
 [/por favor|gracias/i,"Con cariño: «por favor» bien suavecito, sin afán.","Warmly: say «por favor» soft and easy."],
 [/mi llave|\beche\b|ajá|pelao|vaina|bacano|qué nota/i,"Con sabor: dilo como de la casa, con confianza.","With flavour: say it like family, relaxed."],
 [/r(?=[\s,.;:!?»]|$)/i,"La r final, suavecita: casi no suena.","Soft final r: it barely sounds."],
 [/¡/,"¡Con energía, que es exclamación!","With energy: it's an exclamation."]];
function djNote(line,n){const m=NOTES.filter(([re])=>re.test(line));if(!m.length)return["Natural, sin afán, como hablándole a un vecino.","Natural, no rush, like talking to a neighbour."];
  const x=m[(n||0)%m.length];return[x[1],x[2]]}

/* ---------- reporting ---------- */
let djLastKey={};
try{window.HZbus&&HZbus.on&&HZbus.on("answer",e=>{try{if(e&&String(e.id).startsWith("dj:"))djLastKey[e.id]=e.key}catch(_){}})}catch(_){}
/* v: 2 ✅, 1 🟡, 0 💭. mem: from memory. helped: picked a wrong option first (script mode). */
function djReport(x,v,mem,helped){const id="dj:"+x.id,ok=v>=1;
  const kind=mem?(v===1?"help":"prod"):(helped||v===1?"help":"recent");
  delete djLastKey[id];
  try{window.HZbr90&&HZbr90.ans(id,1,ok,kind,0)}catch(_){}
  /* the shared answer hook has no FSRS card for "dj:" ids; memory takes review the line's production card ("pb:", shared with
     🎙 Dilo de memoria) directly, unless the hook already mapped this id to a card */
  if(mem&&!djLastKey[id]){try{window.HZfsrs120&&HZfsrs120.grade("pb:"+x.key+":"+x.i,v===2?3:v===1?2:1)}catch(_){}}
  try{window.HZbus&&HZbus.emit("p122",{mod:"dub",pillar:"flujo",ok,ms:null,said:!!mem,chunk:x.line,dialect:"costeno"})}catch(_){}
  const l=djRec(x.id),t=djToday();if(!l.d0)l.d0=t;l.n++;if(v===2)l.ok++;if(mem){l.m=t;if(v===2)l.mn++}djSave();return{id,ok,kind}}

/* ---------- reel ---------- */
let RL=null;
function djShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function djNewReel(mode){const all=djLines();let q;
  if(mode==="mem"){q=djShuffle(djMemList()).slice(0,R5)}
  else{const by=all.slice().sort((a,b)=>(djRec(a.id).n-djRec(b.id).n)||(Math.random()-.5));q=by.slice(0,Math.max(1,Math.min(R5,by.length)))}   /* reel = min(5, lines available), never the same line repeated to pad it */
  return{mode,q,t:0,phase:"npc",res:[],pick:null,wrong:0,pl:-1,order:null}}
function djStart(mode){const r=djNewReel(mode);if(!r.q.length)return openScreen(djHome);RL=r;openScreen(djTake)}
function djBack(){RL=null;try{if(typeof window.HZparcheHub==="function")return window.HZparcheHub()}catch(_){}toWorld()}

/* ---------- styles (unique class names) ---------- */
function djCss(){if(document.getElementById("dj122css"))return;const s=document.createElement("style");s.id="dj122css";
  s.textContent=`.dj122-clap{display:flex;align-items:center;gap:10px;background:#1d1a22;color:#f4ecd8;border-radius:6px;padding:6px 10px;border-top:8px solid transparent;border-image:repeating-linear-gradient(135deg,#f4ecd8 0 10px,#1d1a22 10px 20px) 8;font-size:14px}
.dj122-clap b{font-size:16px;letter-spacing:1px}.dj122-reel{display:flex;gap:4px;margin-left:auto}.dj122-reel span{width:24px;height:20px;border:2px solid #f4ecd8;border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:12px}
.dj122-reel span.on{background:#f4ecd8;color:#1d1a22}.dj122-rec{color:#e0524a;font-weight:bold;font-size:15px}.dj122-line{font-size:17px;border-left:3px solid var(--gold,#e8b84a);padding-left:8px}
.dj122-hid{font-size:17px;letter-spacing:3px;opacity:.7}.dj122-note{font-size:14px;background:rgba(232,184,74,.12);border-radius:4px;padding:6px 8px}`;
  document.head.appendChild(s)}
const RATE=[[2,"✅ Lo dije","I said it"],[1,"🟡 Casi","Close"],[0,"💭 No me salió","It didn't come"]];

/* ---------- screens ---------- */
function djFocus(sel){setTimeout(()=>{try{const f=view.querySelector(sel);if(f)f.focus()}catch(_){}},80)}
function djHead(title){return `<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${title}</h1><button class="btn sm" id="djx" data-back="1" aria-label="Volver · Back">◀ Volver</button></div>`}
function djWireX(){const b=document.getElementById("djx");if(b)b.onclick=()=>{if(RL&&RL.phase!=="end"&&RL.q.length){RL=null;openScreen(djHome)}else djBack()}}
function djHome(){djCss();RL=null;const all=djLines(),mem=djMemList(),d=DJ();
  view.innerHTML=`<div class="stack e108" id="dj122">${djHead("🎬 Doblaje")}
   <div class="win stack"><div class="dj122-clap"><b>🎬 CABINA</b><span class="hz-nogl">Rollo nº${d.reels+1}</span></div>
   <p style="margin:0" lang="es">Tú le pones la voz a tu personaje. Oyes la escena y dices tu línea en voz alta.</p>
   <div class="small muted hz-nogl">You voice your own character: hear the scene, say your line out loud, rate yourself. No mic, no clock.</div>
   ${all.length?`<div class="opts"><button class="opt" data-djk="0" data-djm="script"><span class="k">A</span><span>📜 Doblaje con guion <span class="small muted hz-nogl">· with the script (${all.length} líneas)</span></span></button>
     <button class="opt" data-djk="1" data-djm="mem" ${mem.length?"":"disabled"}><span class="k">B</span><span>🧠 Doblaje de memoria <span class="small muted hz-nogl">· ${mem.length?`from memory (${Math.min(R5,mem.length)} listas)`:"unlocks the day after a line's first dub"}</span></span></button></div>`
   :`<p class="small muted hz-nogl">Termina una escena del barrio (el kiosco, la casa…) y sus líneas llegan a la cabina. · Finish a neighbourhood scene and its lines come to the booth.</p>`}
   ${d.perfect?`<div class="small hz-nogl">🏆 Tomas perfectas: ${d.perfect} · Rollos: ${d.reels}</div>`:""}</div></div>`;
  djWireX();view.querySelectorAll("[data-djm]").forEach(b=>b.onclick=()=>{if(!b.disabled)djStart(b.dataset.djm)});
  djFocus("[data-djm]:not([disabled])")||0;if(!all.length)djFocus("#djx")}
function djClap(r,x){const n=r.t+1;
  return `<div class="dj122-clap hz-nogl"><b>🎬 TOMA ${n}</b><span>${djE(x.title)}</span><span class="dj122-reel" aria-label="Toma ${n} de ${r.q.length}">${r.q.map((_,k)=>{const o=r.res[k];
    return `<span class="${k<r.t?"on":""}">${o?(o.v===2?"✅":o.v===1?"🟡":"💭"):k===r.t?"●":""}</span>`}).join("")}</span></div>`}
function djTake(){djCss();const r=RL;if(!r)return djHome();if(r.t>=r.q.length)return djEnd();
  const x=r.q[r.t],mem=r.mode==="mem",l=djRec(x.id),note=djNote(x.line,l.n);
  if(r.phase==="npc"&&r.pl!==r.t){r.pl=r.t;r.order=djShuffle(x.ch.map((_,k)=>k));setTimeout(()=>djPlay([x.npc]),250)}
  const npcHtml=`<div class="lbl">${djE(x.who)}</div><div class="q108" lang="es">«${djE(x.npc)}» <button class="btn sm" id="djpn" aria-label="Oír otra vez"${r.phase==="npc"?` data-padx="1">🔊<span class="p130g hz-b x" aria-hidden="true">X</span>`:">🔊"}</button></div>`;
  const lineHtml=`<div class="lbl">🎙 Tú</div><div class="q108 dj122-line" lang="es">«${djE(x.line)}» <button class="btn sm" id="djpl" aria-label="Oír tu línea" data-padx="1">🔊<span class="p130g hz-b x" aria-hidden="true">X</span></button></div>${x.en?`<div class="small muted hz-nogl">${djE(x.en)}</div>`:""}`;
  const noteHtml=`<div class="dj122-note hz-nogl">🎬 <b>Nota del director:</b> <span lang="es">${djE(note[0])}</span><div class="small muted">${djE(note[1])}</div></div>`;
  const rateHtml=`<div class="small muted hz-nogl">¿Cómo te salió? · How did that take go?</div><div class="opts">${RATE.map(([v,es,en],k)=>`<button class="opt" data-djk="${k}" data-djr="${v}"><span class="k">${"ABC"[k]}</span><span>${es} <span class="small muted hz-nogl">· ${en}</span></span></button>`).join("")}</div>`;
  let body="";
  if(r.phase==="npc"&&!mem){body=`${npcHtml}<div class="small muted hz-nogl">¿Qué dice tu personaje? · Pick your character's line.</div>
     <div class="opts">${r.order.map((k,j)=>`<button class="opt" data-djk="${j}" data-djc="${k}"><span class="k">${"ABCD"[j]}</span><span class="c108">${(window.HZch108||(c=>djE(c.say||c.act)))(x.ch[k])}</span></button>`).join("")}</div>`}
  else if(r.phase==="npc"&&mem){body=`${npcHtml}<div class="lbl">🎙 Tú</div><div class="dj122-hid" aria-label="línea oculta">«· · · · · ·»</div>
     <p class="small hz-nogl" style="margin:0">🧠 <span lang="es">Dila en voz alta, de memoria.</span> <span class="muted">Say your line out loud from memory, then reveal it. No rush.</span></p>
     <button class="btn gold wide" id="djrev">👁 Revelar · Reveal</button>`}
  else if(r.phase==="fix"){const c=x.ch[r.pick],why=c&&c.re&&c.re.why;
     body=`${npcHtml}<div class="you108 small hz-nogl">${(window.HZch108||(c=>djE(c.say||c.act)))(c)}</div>
     <p class="small hz-nogl" style="margin:0">${c&&c.ok?"👍 Buena idea, pero en la cabina se habla. · Good instinct, but in the booth you speak.":"🎬 ¡Corten! En el guion tu personaje dice esto. · Cut! In the script your character says this."}${why?`<br>💡 ${djE(why)}`:""}</p>
     ${lineHtml}<button class="btn gold wide" id="djgo">🎙 ¡Dóblalo! · Dub it</button>`}
  else if(r.phase==="line"){body=`${npcHtml}${lineHtml}${noteHtml}<p class="small hz-nogl" style="margin:0">🎙 <span lang="es">Dilo con el audio o justo después.</span> <span class="muted">Say it along with the clip or right after.</span></p>
     <button class="btn gold wide" id="djgo">🎙 ¡Dóblalo! · Dub it</button>`}
  else if(r.phase==="rec"){body=`${npcHtml}${lineHtml}${mem?noteHtml:""}<div class="dj122-rec">● REC</div>${rateHtml}`}
  else if(r.phase==="miss"){body=`${npcHtml}${lineHtml}${noteHtml}<p class="small hz-nogl" style="margin:0">💭 <span lang="es">Tranquilo: la toma cuenta igual. Óyela otra vez y dila conmigo.</span> <span class="muted">No problem: the take still counts. Hear it again and say it along. It comes back in a later reel.</span></p>
     <button class="btn wide" id="djagain">🔁 Otra toma · Once more</button><button class="btn gold wide" id="djnx">${r.t+1<r.q.length?"Siguiente toma ▶":"¡Corten! ▶"}</button>`}
  view.innerHTML=`<div class="stack e108" id="dj122">${djHead(mem?"🧠 Doblaje de memoria":"📜 Doblaje con guion")}<div class="win stack">${djClap(r,x)}${body}</div></div>`;
  djWireX();
  const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f;return b};
  on("djpn",()=>djPlay([x.npc]));on("djpl",()=>djPlay([x.line]));
  view.querySelectorAll("[data-djc]").forEach(b=>b.onclick=()=>djPick(+b.dataset.djc));
  on("djrev",()=>{r.phase="rec";djPlay([x.line]);djTake()});
  on("djgo",()=>{r.phase="rec";djPlay([x.line]);djTake()});
  view.querySelectorAll("[data-djr]").forEach(b=>b.onclick=()=>djRate(+b.dataset.djr));
  on("djagain",()=>djPlay([x.line]));on("djnx",()=>djNext());
  djFocus("#djgo,#djrev,#djnx,[data-djc],[data-djr]")}
function djPick(k){const r=RL;if(!r||r.phase!=="npc")return;const x=r.q[r.t],c=x.ch[k];if(!c)return;r.pick=k;
  if(c===x.c){try{sfx.ok(1)}catch(_){}r.phase="line";djPlay([x.line]);return djTake()}
  try{sfx.tap&&sfx.tap()}catch(_){}r.wrong=1;r.phase="fix";djPlay([x.line]);djTake()}
function djRate(v){const r=RL;if(!r||r.phase!=="rec")return;const x=r.q[r.t],mem=r.mode==="mem";
  djReport(x,v,mem,!!r.wrong);r.res[r.t]={v,id:x.id,line:x.line};
  try{v===2?sfx.ok(1):sfx.tap&&sfx.tap()}catch(_){}
  if(v===0){r.phase="miss";djPlay([x.line]);return djTake()}
  djNext()}
function djNext(){const r=RL;if(!r)return;r.t++;r.phase="npc";r.pick=null;r.wrong=0;djTake()}
function djEnd(){djCss();const r=RL;if(!r)return djHome();const d=DJ();
  if(!r.closed){r.closed=1;d.reels++;const p=r.res.filter(o=>o&&o.v===2).length;d.perfect+=p;r.perf=p;djSave();
    try{gainXP(r.res.length*2+p*2)}catch(_){}try{p===r.res.length&&p?(sfx.rank?sfx.rank():0,confetti()):0}catch(_){}}
  const p=r.perf||0,n=r.res.length,mem=r.mode==="mem";
  const cheer=p===n&&n?"¡Rollo perfecto! Eso quedó de película.":p?"¡Eso! Ya suenas a la costa.":"Buen ensayo: así se calienta la voz.";
  const cheerEn=p===n&&n?"Perfect reel! That's a wrap, movie quality.":p?"Nice! You're starting to sound coastal.":"Good rehearsal: that's how a voice warms up.";
  view.innerHTML=`<div class="stack e108" id="dj122">${djHead("🎬 ¡Corten!")}
   <div class="win stack" style="text-align:center"><div class="dj122-clap" style="justify-content:center"><b>🎞 ROLLO Nº${d.reels}</b></div>
   <div class="pix" style="font-size:18px">🏆 Toma perfecta ×${p}</div><p style="margin:0" lang="es">${cheer}</p><div class="small muted hz-nogl">${cheerEn} ${n} takes${mem?", all from memory":""}.</div></div>
   <div class="win stack hz-nogl" style="text-align:left"><div class="lbl">🎞 El rollo · The reel</div>${r.res.map((o,k)=>`<div class="row" style="gap:8px;align-items:center"><span>${o.v===2?"✅":o.v===1?"🟡":"💭"}</span><span lang="es" style="flex:1">«${djE(o.line)}»</span><button class="btn sm" data-djp="${k}" aria-label="Oír">🔊</button></div>`).join("")}
   ${!mem?`<div class="small muted">🧠 Mañana estas líneas se pueden doblar de memoria. · Tomorrow these lines unlock for memory dubbing.</div>`:""}</div>
   <div class="opts"><button class="opt" data-djk="0" id="djagain2"><span class="k">A</span><span>🎬 Otro rollo · Another reel</span></button><button class="opt" data-djk="1" id="djhome"><span class="k">B</span><span>🎙 Cabina · Booth</span></button></div></div>`;
  djWireX();view.querySelectorAll("[data-djp]").forEach(b=>b.onclick=()=>djPlay([r.res[+b.dataset.djp].line]));
  const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
  on("djagain2",()=>{const m=r.mode==="mem"&&djMemList().length?"mem":"script";djStart(m)});
  on("djhome",()=>openScreen(djHome));djFocus("#djagain2")}

/* ---------- controller / keyboard: a-d pick [data-djk], Escape goes back ---------- */
document.addEventListener("keydown",e=>{try{if(typeof mode!=="undefined"&&mode!=="screen")return;if(!document.getElementById("dj122"))return;
  const key=(e.key||"").toLowerCase();
  if(key==="escape"){e.preventDefault();e.stopPropagation();const b=document.getElementById("djx");if(b)b.click();return}
  if(e.ctrlKey||e.altKey||e.metaKey)return;const k=KEYS.indexOf(key);if(k<0||key.length!==1)return;
  const b=view.querySelector(`[data-djk="${k}"]:not([disabled])`);if(b){e.preventDefault();e.stopPropagation();b.click()}}catch(_){}},true);

/* ---------- register ---------- */
window.HZparcheMods=window.HZparcheMods||[];
HZparcheMods.push({id:"dub",icon:"🎬",es:"Doblaje",en:"Dub your character's lines out loud",rank:1,
  available:()=>djLines().length>0,
  badge:()=>{const n=djMemList().length;return n?`🧠 ${n} de memoria`:""},
  open:()=>openScreen(djHome)});
window.HZp122_dub=()=>openScreen(djHome);
window.HZp122_dub_test={lines:djLines,memList:djMemList,ready:djReady,note:djNote,report:djReport,newReel:djNewReel,rec:djRec,state:DJ,
  start:djStart,pick:djPick,rate:djRate,reveal:()=>{if(RL&&RL.phase==="npc"&&RL.mode==="mem"){RL.phase="rec";djTake()}},dub:()=>{if(RL&&(RL.phase==="line"||RL.phase==="fix")){RL.phase="rec";djTake()}},
  next:djNext,reel:()=>RL};
})();
