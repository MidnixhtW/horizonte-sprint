/* ===== p122 boss: 🎧 Sin red. Rank-up boss fights, audio first, no safety net.
   One boss per Parche rank 1-7. Each turn: the NPC clip plays with its text hidden (🔊 otra vez replays it), the player
   opens 👁 Ver opciones when ready (no timer), picks a Spanish reply, then the line, his reply's clip and a short English
   gist appear. Win with 70% right over 6-8 turns. A miss shows the right line and how the NPC answers, then goes on.
   Losing costs nothing. Opt-in "Modo sin red total" hides English even after picks for a bonus coin roll on a win (coins only).
   Locked bosses show the FP still needed; an opt-in «🥊 Práctica» (4 turns of the rank-1 scene) lets a Day-1 player meet
   the fight format and never counts for rank; the airport boss uses only arrival scenes; distractors for early ranks are short.
   Content: HZd108().enc beats plus voiced SCN rounds; a line without a VMAP clip is never used. ===== */
(function(){
"use strict";
/* Deck pad layer: the same block sits in every Método Parche module and the first one loaded installs it.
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
const RANKS=["Turista","Recién llegado","Mochilero","Mi llave","De la casa","Costeño adoptivo","Mamador de gallo","Hijo de La Heroica"];
/* d: HZd108 encounter keys; k: SCN scene keys (whole scenes); t: text filter over SCN rounds (NPC line, reply or speaker; npcOnly: NPC line only);
   mix: fill from everything voiced; audio: options are clips only, no text, no gestures */
const BOSS=[null,
 {r:1,ic:"☕",es:"El tinto del aeropuerto",en:"The airport coffee",d:[],k:/^(f_air|f_taxi|cafe|ct_tintero|ct_coco)$/,t:null,
  fun:"Recién aterrizas: migración, el taxi y el primer tinto. Hace un calor tremendo y nadie habla despacio.",funEn:"You just landed: immigration, the taxi and your first coffee. It's brutally hot and nobody talks slowly."},
 {r:2,ic:"🥭",es:"Bazurto sin subtítulos",en:"Bazurto, no subtitles",d:["bazurto"],k:/^(c_bazurto|ct_palenquera|ct_pescador|ct_coco|ct_sombrerero)$/,t:/mangos?\b|mi amor|mi vida|cada uno|pesca|fruta|dulcecit/i,
  fun:"El mercado grita. Las vendedoras te dicen «mi amor» y no esperan.",funEn:"The market shouts. Vendors call you «mi amor» and don't wait."},
 {r:3,ic:"🍲",es:"El almuerzo de Rina",en:"Rina's lunch",d:["casa","bendicion","regalo"],k:/^(c_almuerzo|f_mesa)$/,t:null,
  fun:"La señorita Rina te sirve el plato más grande. Ella te está midiendo.",funEn:"Ms. Rina serves you the biggest plate. She's sizing you up."},
 {r:4,ic:"🍽️",es:"El sancocho del domingo",en:"Sunday sancocho",d:["casa","plaza"],k:/^(f_mesa|f_sobremesa|familia|c_almuerzo|f_qurbono)$/,t:/(^|[^a-záéíóúüñ])(Rina|mijo)(?![a-záéíóúüñ])/i,
  fun:"Toda la familia en una mesa, todos hablando a la vez.",funEn:"The whole family at one table, everyone talking at once."},
 /* Baye is only ever on a call: the dominó and the toast happen on a video call */
 {r:5,ic:"🁫",es:"Dominó por videollamada con Baye",en:"Dominoes with Baye on a video call",d:["lancha"],k:/^(comoasi|fin)$/,t:/(^|[^a-záéíóúüñ])(eche|ajá|mi llave|pelaos?|Jairo)(?![a-záéíóúüñ])/i,
  fun:"¡Eche! En la videollamada, Baye tira la ficha y habla rapidito. Aguanta.",funEn:"On the video call, Baye slaps down a tile and talks fast. Hang in there."},
 {r:6,ic:"🥂",es:"El brindis",en:"The toast",d:[],k:/^(f_dinner|f_pascua)$/,t:/brindis|salud|felicit|cumplea|boda|casar|celebr|fiesta|matrimonio|bendig|gloria|qam|por fin/i,npcOnly:true,
  fun:"Baye levanta la copa en la videollamada. Todos te miran a ti.",funEn:"Baye raises his glass on the video call. Everyone looks at you."},
 {r:7,ic:"📞",es:"La llamada de la abuela",en:"Grandma's phone call",d:[],k:/^(llamada|familia)$/,t:null,mix:true,audio:true,
  fun:"Suena el teléfono. Es la abuela. No hay cara, no hay texto: solo su voz.",funEn:"The phone rings. It's Grandma. No face, no text: just her voice."}];

/* ---------- small helpers ---------- */
const VM=()=>(typeof VMAP!=="undefined"&&VMAP)||window.VMAP||window.HZvm88||{};   /* VMAP is not a page global; HZvm88 is */
const ST=()=>(typeof st!=="undefined"&&st)||window.st||null;
const VIEW=()=>(typeof view!=="undefined"&&view)||window.view||document.getElementById("view");
const tx=t=>String(t==null?"":t).trim();
/* recorded lines that must not play until they are re-recorded: their own words put Baye in person or show Rina and Baye as one
   household (Emily's «con mis papás» Qurbono and Pascua lines, Baye hosting «Aquí hay de todo», offering a beer, at the dominó table,
   taking you fishing, his youth in Cartagena), or the clip is in another speaker's voice (Tía Tachi's «¡Al-Masih qam!» plays in
   señorita Rina's voice). The voice map loses the key (HZvm88 is VMAP), so no screen, boss or case file built from the voice map uses
   them; a screen that still shows one of these texts shows it with no clip. The Oído costeño ear-drill list (VL47) is not reachable from
   here, so its rows for these lines are removed at build time (tools/fx164b.js and tools/fx93.js); the VL47 splice below only acts if
   the list is ever made global. */
const MUTE122b=["Amor, el domingo vamos a la Qurbono con mis papás. ¿Vienes?","¿Qué quieres comer? Aquí hay de todo.",
 "Este año tu Pascua y la de mis papás caen en fechas distintas.",
 "¿Quieres una cerveza bien fría?","Cuando yo era joven, Cartagena era muy diferente.",
 "Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?","Bienvenido. Siéntate, que el dominó no se juega solo.",
 "¡Al-Masih qam! Así decimos en el Líbano. ¿Cómo lo dicen ustedes?"];
(function(){try{const V=window.HZvm88;if(V)MUTE122b.forEach(t=>{if(Object.prototype.hasOwnProperty.call(V,t))delete V[t]})}catch(_){}
  try{if(typeof VL47!=="undefined"&&Array.isArray(VL47))for(let i=VL47.length-1;i>=0;i--)if(VL47[i]&&MUTE122b.indexOf(VL47[i][0])>=0)VL47.splice(i,1)}catch(_){}})();
const has=t=>!!(t&&VM()[tx(t)]);
const H=t=>{try{return esc(t)}catch(_){return String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}};
const day=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const sv=()=>{try{save()}catch(_){}};
const emit=(e,p)=>{try{window.HZbus&&HZbus.emit(e,p)}catch(_){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const L=r=>Math.min(5,1+Math.floor(r/2));
const need=n=>Math.ceil(n*.7-1e-9);
const LT="a-záéíóúüñ";
const INV=/vamos|vienes|vengan|quiere|quieres|te llevo|¿le |¿me compra|o qué\?|¿listo|provoca/i;
const ACC=/claro que|de una|vamos|dale|me encantaría|con (mucho )?gusto|me lo llevo|hágale|¡listo|^listo|^sí(?![a-záéíóúüñ])/i;
const POLITE=new RegExp("(?:^|[^"+LT+"])(?:usted|ustedes|señor|señora|seño|por favor|le puedo|me regala|le debo|disculpe|con permiso|perdón|qué pena|a la orden|mucho gusto|que dios lo bendiga|doña|don)(?!["+LT+"])","i");
function S(){const s=ST();if(!s)return {won:{},tries:{},best:{},xp:{}};s.p122=s.p122||{};const b=s.p122.bossx=s.p122.bossx||{};
  /* stats live in st.p122.bossx; migrate the old object entries out of st.p122.boss (the core's rank→date map) */
  const o=s.p122.boss;if(o&&typeof o==="object")["won","tries","best","xp"].forEach(k=>{if(o[k]&&typeof o[k]==="object"){b[k]=Object.assign({},o[k],b[k]||{});delete o[k]}});
  b.won=b.won||{};b.tries=b.tries||{};b.best=b.best||{};b.xp=b.xp||{};b.miss=b.miss||{};return b}
function core(){try{if(window.HZparche122&&typeof HZparche122.state==="function")return HZparche122.state()||null}catch(_){}return null}
function readyList(){const c=core();return c&&Array.isArray(c.bossReady)?c.bossReady.map(Number):[1]}
function wonMap(){const c=core();return Object.assign({},S().won,(c&&c.bossWon)||{})}
function status(r){if(wonMap()[r])return "won";if(readyList().includes(r))return "ready";return "locked"}

/* ---------- content ---------- */
function D(){try{return window.HZd108?HZd108():null}catch(_){return null}}
function normR(r){if(!r)return null;if(Array.isArray(r))r={who:r[0],say:r[1],en:r[2],ok:r[3],wrong:r[4],why:r[5]};
  let ok=r.ok;if(typeof ok!=="string"&&Array.isArray(r.opts)){const o=r.opts.find(x=>x&&x.ok);ok=o&&o.t}
  if(typeof ok!=="string"||typeof r.say!=="string")return null;return {who:r.who||"",say:tx(r.say),en:r.en||"",ok:tx(ok),why:r.why||""}}
let SC=null;
const NOBY=w=>/(^|[^a-záéíóúüñ])baye(?![a-záéíóúüñ])/i.test(String(w||""));
/* scene lines by others that put Baye at the scene in person (the scene runtime drops them only once that scene starts) */
const NOSCN122b=["Ey, ¿después jugamos dominó con mi papá?"];
function scnRounds(){if(SC)return SC;const out=[],SCN=window.SCN||{};
  Object.keys(SCN).forEach(k=>{const sc=SCN[k];if(!sc||!Array.isArray(sc.rounds))return;const rs=sc.rounds.map(normR);
    /* scenes happen in person, so Baye's old scene rounds never join a boss, as a turn or as the reply shown after a miss */
    const off=r=>!r||NOBY(r.who||sc.who)||NOSCN122b.indexOf(r.say)>=0;
    rs.forEach((r,i)=>{if(off(r)||!has(r.say)||!has(r.ok))return;const nx=rs[i+1],nok=nx&&!off(nx);out.push({k,i,who:r.who||sc.who||"",say:r.say,en:r.en,ok:r.ok,why:r.why,next:nok&&has(nx.say)?nx.say:null,nextEn:nok?nx.en:""})})});
  if(out.length)SC=out;return out}
const ENG={};
function eng(t){t=tx(t);if(!t)return "";if(window.HZREN&&HZREN[t])return HZREN[t];if(ENG[t])return ENG[t];
  const r=scnRounds().find(x=>x.say===t);return r?(ENG[t]=r.en):""}
function narEn(n){const W=(D()||{}).words||{};return String(n||"").replace(/\{([^}]+)\}/g,(m,k)=>(W[k]||[k])[0])}
/* every voiced RIGHT reply line we may borrow as a distractor (never the learner-error lines) */
function replyBank(){const out=[];const DD=D();if(DD&&DD.enc)Object.keys(DD.enc).forEach(key=>DD.enc[key].beats.forEach((b,i)=>(b.ch||[]).forEach(c=>{if(c.ok&&c.say&&has(c.say))out.push({say:tx(c.say),src:"e."+key,q:tx(b.say)})})));
  scnRounds().forEach(r=>out.push({say:r.ok,src:"s."+r.k,q:r.say}));const seen=new Set();return out.filter(o=>!seen.has(o.say)&&seen.add(o.say))}

/* La Campaña family trees (window.HZmi124.trees) as boss turns for ranks 3-7. The NPC question must have a clip; the player's
   replies are phrasebook lines with no clip, so these turns show the reply options as text (t.txt), even in the audio boss. A tree
   enters a rank only when the Campaña has taught it by that rank's matching day (TREES), so the boss tests what the course met. */
const MI=()=>window.HZmi124||null;
const TDAY={t01:1,t06:4,t10:8,t12:21,t11:23},MATCH_DAY={3:8,4:14,5:21,6:23,7:30};   /* the Campaña day each boss matches; tree days as in data/mi_espanol.json */
const TREES={};[3,4,5,6,7].forEach(r=>TREES[r]=Object.keys(TDAY).filter(id=>TDAY[id]<=MATCH_DAY[r]));
const WHO={rina:"Rina",baye:"Baye",tachi:"Tachi",cousins:"Los primos",tari:"Tari",fredo:"Fredo",emily:"Emily"};
const fixR=s=>String(s==null?"":s).replace(/se[ñn]ora(\s+Rina)/g,"señorita$1").replace(/Ms\.\s+Rina/g,"Miss Rina");   /* «señorita Rina» / Miss Rina, never señora / Ms. */
const okA=a=>a&&a.es&&!/[\[(]/.test(a.es);
function treeById(id){const M=MI();return M&&M.trees&&M.trees.find(x=>x.id===id)||null}
function treeTurns(rank,ord){const out=[];(TREES[rank]||[]).forEach(id=>{const T=treeById(id);if(!T)return;
  T.questions.forEach((q,i)=>{const say=tx(fixR(q.es));if(!say||/^\(/.test(say)||!has(say))return;const as=(q.answers||[]).filter(okA);if(!as.length)return;
    const a=shuf(as)[0],rs=tx(fixR(a.es));
    out.push({id:"t."+id+"."+i,src:"t."+id,tree:id,wk:q.who,who:WHO[q.who]||q.who,say,en:fixR(q.en||""),opts:[{say:rs,act:null,ic:"👉",en:fixR(a.en||""),ok:true,re:null,why:""}],why:"",next:null,nextEn:"",ord:ord*100+i,txt:!has(rs)})})});
  return out}
/* every other tree reply, borrowed as a distractor for tree turns only (they have no clips, so never for an audio-only turn) */
/* words the Campaña has met by day D: phrasebook lines taught up to D, plus the questions and replies of trees up to D */
const nrmW=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zñ]+/g," ").trim().split(" ").filter(Boolean);
const KNOWN={};function known(D){if(KNOWN[D])return KNOWN[D];const M=MI(),w=new Set();if(!M)return KNOWN[D]=w;
  (M.phrases||[]).forEach(p=>{if(p.day<=D)nrmW(p.es).forEach(x=>w.add(x))});
  (M.trees||[]).forEach(T=>{if(T.day<=D)T.questions.forEach(q=>{nrmW(q.es).forEach(x=>w.add(x));(q.answers||[]).forEach(a=>nrmW(a.es).forEach(x=>w.add(x)))})});return KNOWN[D]=w}
const covOf=(t,D)=>{const K=known(D),ws=nrmW(t.say).concat(nrmW(((t.opts.find(o=>o.ok&&o.say)||{}).say)||""));return ws.length?ws.filter(x=>K.has(x)).length/ws.length:1};
let TB=null;
function treeBank(){if(TB)return TB;TB=[];const M=MI();((M&&M.trees)||[]).forEach(T=>T.questions.forEach(q=>(q.answers||[]).filter(okA).forEach(a=>TB.push({say:tx(fixR(a.es)),src:"t."+T.id,q:tx(fixR(q.es)),treeOnly:true}))));return TB}
const TUW=/(^|[^a-záéíóúüñ])(tú|contigo|vos|tutéame)(?![a-záéíóúüñ])/i,USW=/(^|[^a-záéíóúüñ])(usted|señora|señorita|señor|doña|don)(?![a-záéíóúüñ])/i;
const regOK=(wk,line)=>/^(rina|baye|tachi)$/.test(wk||"")?!TUW.test(line):/^(cousins|tari|fredo|emily)$/.test(wk||"")?!USW.test(line):true;
let TEN=null;function treeEn(say){if(!TEN){TEN={};const M=MI();((M&&M.trees)||[]).forEach(T=>T.questions.forEach(q=>(q.answers||[]).forEach(a=>{TEN[tx(fixR(a.es))]=fixR(a.en||"")})))}return TEN[say]||""}
const wc=x=>String(x||"").trim().split(/\s+/).filter(Boolean).length;

/* a turn: {id, src, who, say, en, opts:[{say|act, ic, en, ok, re}], why, next, nextEn, ord} */
function turnsFromEnc(key,ord){const DD=D();const E=DD&&DD.enc&&DD.enc[key];if(!E)return [];const out=[];
  E.beats.forEach((b,i)=>{if(!b.say||!has(b.say)||NOBY(b.who))return;
    const ch=(b.ch||[]).filter(c=>c.say?has(c.say):!!c.act);
    const okSay=ch.some(c=>c.ok&&c.say);const opts=ch.filter(c=>!(c.ok&&!c.say&&okSay)).map(c=>({say:c.say?tx(c.say):null,act:c.say?null:c.act,ic:c.ic||"👉",en:c.say?eng(c.say):(c.en||""),ok:!!c.ok,re:c.re&&c.re.say&&has(c.re.say)?c.re:null,
      reEn:c.re?(eng(c.re.say)||narEn(c.re.nar)):"",why:c.re&&c.re.why||""}));
    if(!opts.some(o=>o.ok))return;
    const nb=E.beats[i+1];out.push({id:key+"."+i,src:"e."+key,who:b.who||"",say:tx(b.say),en:eng(b.say)||narEn(b.nar),opts,why:"",next:nb&&nb.say&&has(nb.say)?tx(nb.say):null,nextEn:nb&&nb.say?eng(nb.say):"",ord:ord*100+i})});
  return out}
function turnFromScn(r,ord){return {id:"s."+r.k+"."+r.i,src:"s."+r.k,who:r.who,say:r.say,en:r.en||eng(r.say),opts:[{say:r.ok,act:null,en:eng(r.ok),ok:true,re:null,why:""}],why:r.why||"",next:r.next,nextEn:r.nextEn||"",ord:ord*100+r.i}}
function target(r){return r<=2?6:r<=5?7:8}
function nOpts(r){return r<=3?3:4}
function pool(rank){const B=BOSS[rank];if(!B)return {main:[],fill:[]};const main=[],seen=new Set();let ord=0;
  const add=(arr,t)=>arr.forEach(x=>{if(seen.has(x.say))return;seen.add(x.say);x.hard=!!t;t?fill.push(x):main.push(x)});const fill=[];
  B.d.forEach(k=>add(turnsFromEnc(k,ord++)));
  const R=scnRounds(),keys=[];R.forEach(x=>{if(!keys.includes(x.k))keys.push(x.k)});
  keys.forEach(k=>{const rs=R.filter(x=>x.k===k);const sel=rs.filter(x=>B.k.test(k)||(B.t&&(B.t.test(x.say)||(!B.npcOnly&&(B.t.test(x.ok)||B.t.test(x.who))))));if(sel.length)add(sel.map(x=>turnFromScn(x,ord)),false);ord++});
  if(TREES[rank])add(treeTurns(rank,ord++),false);   /* what the Campaña taught */
  /* ranks 3-7: a scene line whose words the matching Campaña day has not met yet waits in the harder fill (when enough turns remain) */
  if(MATCH_DAY[rank]){const keep=main.filter(t=>covOf(t,MATCH_DAY[rank])>=.7);if(keep.length>=target(rank)+2){main.filter(t=>keep.indexOf(t)<0).forEach(t=>{t.hard=true;fill.push(t)});main.length=0;keep.forEach(t=>main.push(t))}}
  /* thin content: reuse finished places at harder settings (finished encounters first, then any voiced scene) */
  let done={};try{done=(window.HZs108&&HZs108().done)||{}}catch(_){}
  const DD=D();if(DD&&DD.enc){const ek=Object.keys(DD.enc);ek.filter(k=>done[k]).concat(ek.filter(k=>!done[k])).forEach(k=>add(turnsFromEnc(k,ord++),true))}
  keys.forEach(k=>{add(R.filter(x=>x.k===k).map(x=>turnFromScn(x,ord)),true);ord++});
  return {main,fill}}
function dress(t,rank,B,bank){const audio=!!B.audio,hard=t.hard||audio;const n=hard?4:nOpts(rank);
  let opts=t.opts.map(o=>Object.assign({},o));if(audio||hard)opts=opts.filter(o=>o.say||!o.ok);   /* harder: no correct gestures */
  if(audio)opts=opts.filter(o=>o.say);
  if(!opts.some(o=>o.ok))opts=t.opts.filter(o=>o.ok&&o.say).map(o=>Object.assign({},o));
  if(!opts.some(o=>o.ok))return null;
  const right=opts.find(o=>o.ok&&o.say)||opts.find(o=>o.ok);
  /* keep one right answer plus wrong ones; trim extras */
  let wrong=shuf(opts.filter(o=>!o.ok));const extraOk=opts.filter(o=>o.ok&&o!==right);
  wrong=wrong.slice(0,n-1);let list=[right].concat(wrong);if(list.length<n)list=list.concat(extraOk.slice(0,n-list.length));
  const used=new Set(list.map(o=>o.say).filter(Boolean).concat([t.say]));
  /* fairness: never borrow the answer to a question that shares words with this one, and never a generic "yes, let's go"
     when the NPC is inviting or offering: either could be right here too */
  const ws=t=>new Set((t.toLowerCase().match(/[a-záéíóúüñ]{4,}/g)||[]));const nw=ws(t.say),lap=c=>[...ws(c)].filter(w=>nw.has(w)).length;
  const inv=INV.test(t.say);
  /* early bosses never borrow long, advanced lines (no C1 «Por un lado…; por otro lado…» in a rank-1 fight) */
  const rw=wc(right.say||""),maxW=Math.max(rank<=2?8:rank<=4?12:99,rw+2),lvlOK=x=>(x.split(/\s+/).length<=maxW)&&(rank>4||!/;|por un lado|por otro lado|sin embargo|aunque|hubiera|hubiese|extrañaría/i.test(x));
  const qfB=x=>/[¿?]/.test(x||""),rc=x=>(Math.abs(wc(x.say)-rw)<=2?0:Math.abs(wc(x.say)-rw)<=4?1:2)*2+(qfB(x.say)!==qfB(right.say)?1:0);   /* similar length first, so length never gives the answer away; then the same question form */
  const src=(t.tree?treeBank().concat(bank):bank).filter(b=>!used.has(b.say)&&b.src!==t.src&&lap(b.q||"")===0&&!(inv&&ACC.test(b.say))&&lvlOK(b.say)&&(!t.tree||regOK(t.wk,b.say)));
  const cand=shuf(src).sort((a,b)=>rc(b)-rc(a));   /* pop() takes the closest length first; ties stay shuffled */
  const mk=c=>({say:c.say,act:null,en:eng(c.say)||(c.treeOnly?treeEn(c.say):""),ok:false,re:null,why:""});
  while(list.length<n&&cand.length){const c=cand.pop();used.add(c.say);list.push(mk(c))}
  /* an authored wrong line much shorter than the right one is swapped for a borrowed line of similar length */
  if(right.say&&rw>=3){const lw=o=>wc(o.say||o.act),tell=()=>rw>=Math.max(0,...list.filter(o=>o!==right).map(lw))+3;
    for(let g=0;g<n&&tell();g++){let j=cand.length-1;while(j>=0&&Math.abs(wc(cand[j].say)-rw)>2)j--;if(j<0)break;
      const w0=list.filter(o=>o!==right&&!o.ok).sort((x,y)=>lw(x)-lw(y))[0];if(!w0)break;const c=cand.splice(j,1)[0];used.add(c.say);list[list.indexOf(w0)]=mk(c)}}
  return Object.assign({},t,{opts:shuf(list),right,txt:!!t.txt||(!!t.tree&&!has(right.say))})}
/* lines missed before come first, then lines never met, then the rest by falling memory (FSRS retrievability via HZfsrs120.Rnow, the same
   "sr:<rank>:<id>" key HZbr90.ans receives; fx120's keyOf keeps "sr:" ids unchanged). A same-day retry has R near 1 for everything, so a boss-owned miss mark (st.p122.bossx.miss) puts missed lines first too. */
const bkey=(rank,t)=>"sr:"+rank+":"+t.id;
const ord2=(a,rank)=>{const F=window.HZfsrs120,M=S().miss||{};
  const r=t=>{const k=bkey(rank,t);let v=0.9;try{if(F&&F.Rnow){const x=F.Rnow(k);if(x!=null)v=x}}catch(e){}return M[k]?v-1:v};
  return a.map(t=>[t,r(t)]).sort((x,y)=>x[1]-y[1]).map(x=>x[0])};
function build(rank){const B=BOSS[rank];if(!B)return [];const P=pool(rank),N=target(rank),bank=replyBank();
  let pick=ord2(shuf(P.main),rank).slice(0,N);if(pick.length<N)pick=pick.concat(ord2(shuf(P.fill),rank).slice(0,N-pick.length));
  if(B.mix){const m=ord2(shuf(P.main),rank).slice(0,Math.ceil(N/2));pick=m.concat(ord2(shuf(P.fill),rank).slice(0,N-m.length))}
  pick.sort((a,b)=>a.ord-b.ord);return pick.map(t=>dress(t,rank,B,bank)).filter(Boolean)}

/* ---------- audio: one cancellable sequence of recorded clips ---------- */
let TM=[];
function stopSeq(){TM.forEach(clearTimeout);TM=[]}
function dur(t){const e=VM()[tx(t)];let rt=1;try{rt=window.HZrate?(+HZrate()||1):1}catch(_){}return e&&e[2]!=null?Math.max(.4,(e[2]-Math.max(0,e[1]))/rt):2.5}
function play(lines,delay){stopSeq();lines=(lines||[]).map(tx).filter(has);let d=delay||0;
  lines.forEach(t=>{TM.push(setTimeout(()=>{try{window.HZplaySeq&&HZplaySeq([t])}catch(_){}},d*1000));d+=dur(t)+.45});return lines.length>0}

/* ---------- fight state and logic (no DOM, so node can test it) ---------- */
let F=null,UI="list",LR=1;
function start(rank,sinRed,practice){const B=BOSS[rank];const pre=introH.pre;let turns=!practice&&pre&&pre.r===rank?pre.turns:build(rank);introH.pre=null;
  if(practice)turns=turns.slice(0,4);   /* 🥊 Práctica: a short sparring round that never counts for rank */
  F={rank,B,turns,i:0,phase:"listen",hits:0,log:[],sinRed:!practice&&!!sinRed,practice:!!practice,t0:Date.now(),armed:-1,armT:0,pick:-1,res:null};return F}
function answer(k){const f=F;if(!f||f.phase!=="pick")return null;const t=f.turns[f.i];const o=t&&t.opts[k];if(!o)return null;
  const ok=!!o.ok,ms=Math.max(0,Date.now()-f.t0);f.phase="after";f.pick=k;if(ok)f.hits++;
  f.log.push({i:f.i,k,ok});
  try{window.HZbr90&&HZbr90.ans("sr:"+f.rank+":"+t.id,L(f.rank),ok,"audio",t.opts.length)}catch(_){}
  try{const b=S(),mk=bkey(f.rank,t);if(ok)delete b.miss[mk];else b.miss[mk]=1}catch(_){}
  const chunk=t.right.say||t.right.act||null;
  emit("p122",{mod:"boss",pillar:"oido",ok,ms,chunk,dialect:"costeno",said:false});
  if(POLITE.test(t.say)||POLITE.test(t.right.say||""))emit("p122",{mod:"boss",pillar:"calle",ok,ms,chunk,dialect:"costeno",said:false});
  /* what the NPC says back: to your pick if it has a recast, else to the right line, else the next line of the scene */
  const ans=o.re?{say:o.re.say,en:o.reEn}:(!ok&&t.right.re)?{say:t.right.re.say,en:t.right.reEn}:(!ok&&t.next)?{say:t.next,en:t.nextEn}:(ok&&o.re)?{say:o.re.say,en:o.reEn}:null;
  f.res={ok,o,ans,why:o.why||(!ok?t.why:"")};return f.res}
function nextTurn(){const f=F;if(!f)return;f.i++;f.pick=-1;f.res=null;f.armed=-1;f.t0=Date.now();f.phase=f.i>=f.turns.length?"end":"listen";if(f.phase==="end")finish()}
function finish(){const f=F,b=S(),r=f.rank,n=f.turns.length;const won=n>0&&f.hits>=need(n);f.won=won;
  if(f.practice){f.xp=0;f.care=null;f.first=false;b.spar=(b.spar||0)+1;sv();try{if(won)sfx.ok(1)}catch(_){}return}   /* no rank, no boss event */
  b.tries[r]=(b.tries[r]||0)+1;b.best[r]=Math.max(b.best[r]||0,n?Math.round(100*f.hits/n):0);
  f.first=won&&!b.won[r];if(won&&!b.won[r])b.won[r]=day();
  /* same progress win or lose: a small XP once a day per boss */
  f.xp=0;if(b.xp[r]!==day()){b.xp[r]=day();f.xp=20;try{gainXP(20)}catch(_){}}
  /* the sin-red bonus is a coin roll only (chance rewards pay coins, never looks or items) */
  f.care=null;b.bn=b.bn||{};if(won&&f.sinRed&&b.bn[r]!==day()){b.bn[r]=day();try{if(window.HZprd&&HZprd("boss122",.5)){const s0=ST();if(s0){s0.cash=Math.max(0,(s0.cash||0)+BONUS);f.care={coins:BONUS};try{updHud()}catch(_){}}}}catch(_){}}
  sv();emit("p122boss",{rank:r,won});
  try{if(won){sfx.rank();confetti()}if(f.care)toast("🪙 Bonus sin red: +"+f.care.coins+" monedas")}catch(_){}}
const BONUS=25;

/* ---------- UI ---------- */
function css(){if(document.getElementById("sr122css"))return;const s=document.createElement("style");s.id="sr122css";
  s.textContent=`#sr122 .sr-big{font-size:22px;line-height:1.25;margin:4px 0}#sr122 .sr-hp{height:12px;border-radius:6px;background:rgba(0,0,0,.25);overflow:hidden;margin:4px 0}
#sr122 .sr-hp>i{display:block;height:100%;background:#d9483b}#sr122 .sr-hid{font-size:16px;padding:14px;border:2px dashed rgba(127,127,127,.5);border-radius:8px;text-align:center}
#sr122 .sr-line{font-size:17px}#sr122 .sr-ok{color:#2e8b57;font-weight:bold}#sr122 .sr-no{color:#c0392b;font-weight:bold}#sr122 .opt[disabled]{opacity:.55}
#sr122 .opt.sr-arm{outline:3px solid #c9a227}#sr122 .sr-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#sr122 .small{font-size:14px}`;document.head.appendChild(s)}
function hdr(title,back){if(F&&F.practice&&UI==="fight")title="🥊 Práctica · "+title;return `<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${title}</h1><button class="btn sm" id="sr-back" data-back="1" aria-label="${back?"Volver a "+back:"Volver"} · Back">◀ ${back||"Volver"}</button></div>`}
function lineH(t){return `<span lang="es" class="sr-line">«${H(t)}»</span>`}
function optH(o,k,audio,armed){const key=`<span class="k">${"ABCD"[k]}</span>`;
  if(audio)return `<button class="opt${armed?" sr-arm":""}" data-sr="${k}" data-myv="1">${key}<span class="c108">📞 ${armed?`▶ <span class="p130kb">Toca otra vez para decirla</span><span class="p130pd">Presiona A otra vez para decirla</span>`:`Respuesta ${k+1}`}</span></button>`;
  return `<button class="opt" data-sr="${k}" data-myv="1">${key}<span class="c108">${o.say?`<span class="i108">🗣️</span><span lang="es">«${H(o.say)}»</span>`:`<span class="i108">${H(o.ic||"👉")}</span><span lang="es">${H(o.act)}</span>`}</span></button>`}
function youH(o){return o.say?lineH(o.say):`<span>${H(o.ic||"👉")} <span lang="es">${H(o.act)}</span></span>`}
function enH(t,f){return t&&!(f&&f.sinRed)?`<div class="small muted hz-nogl">${H(t)}</div>`:""}
function hpH(f){const n=f.turns.length,left=Math.max(0,n-f.i);const won=n>0&&f.hits>=need(n);return `<div class="small hz-nogl">❤️ ${f.B.es}: quedan ${left} ${left===1?"turno":"turnos"} · ${won?"✔ Ya ganaste. Lo demás es por gusto · Won. The rest is optional":"✔ "+f.hits+"/"+need(n)}</div><div class="sr-hp"><i style="width:${n?100*left/n:0}%"></i></div>`}

function render(){const v=VIEW();if(!v)return;css();v.innerHTML=UI==="list"?listH():UI==="intro"?introH():fightH();wire()}
function lockH(r){const c=core(),RK=window.HZparche122&&HZparche122.RK,thr=RK&&RK[r]?RK[r][2]:THR[r],fp=c&&+c.fp||0,n=Math.max(0,thr-fp);
  return n>0?"🔒 Faltan "+n+" FP":"🔒 FP listos: mira en 🎖 lo que falta"}
const THR=[0,50,200,300,450,600,750,900];
function listH(){const rows=[1,2,3,4,5,6,7].map(r=>{const B=BOSS[r],s=status(r),w=wonMap()[r];
    const st_=s==="won"?`✅ Ganado${typeof w==="string"?" · "+H(w):""}`:s==="ready"?"⚔️ ¡Listo para pelear!":lockH(r);
    return `<button class="opt" data-boss="${r}" data-myv="1" ${s==="locked"?"disabled aria-disabled=\"true\"":""}><span class="k p130keep">${r}</span><span class="c108" style="display:block;text-align:left"><b>${B.ic} ${H(B.es)}</b><br><span class="small">Sube a: ${H(RANKS[r])} · ${st_}</span><br><span class="small muted hz-nogl">${H(B.en)} · rank ${r} boss</span></span></button>`}).join("");
  const c=core();return `<div class="stack e108" id="sr122">${hdr("🎧 Sin red")}<div class="win stack"><div class="small">Jefes de rango: solo audio, sin red. Perder no cuesta nada.${c?` · FP ${H(c.fp)}`:""}</div><div class="small muted hz-nogl">Rank-up bosses: audio only, no safety net. Losing costs nothing.</div>
   <button class="btn gold wide" id="sr-spar" data-myv="1">🥊 Práctica: conoce la pelea · no cuenta para el rango</button><div class="small muted hz-nogl">Sparring: 4 turns to learn the format. It never counts for your rank.</div>
   <div class="opts">${rows}</div></div></div>`}
function introH(){const B=BOSS[LR],on=!!introH.sr;if(!introH.pre||introH.pre.r!==LR)introH.pre={r:LR,turns:build(LR)};const n=introH.pre.turns.length;   /* real turn count, win = ceil(70%) */
  return `<div class="stack e108" id="sr122">${hdr("🎧 Sin red","Jefes")}<div class="win stack" style="text-align:center">
   <div style="font-size:40px">${B.ic}</div><div class="pix sr-big">${H(B.es)}</div>
   <div>❤️ ${n} turnos · gana con ${need(n)} · sube a <b>${H(RANKS[LR])}</b></div>
   <div lang="es">${H(B.fun)}</div><div class="small muted hz-nogl">${H(B.funEn)}</div>
   <div class="small">🔇 El texto no se ve. Escucha, <span class="p130kb">toca</span><span class="p130pd">presiona A en</span> 👁 Ver opciones cuando quieras y responde.${B.audio?" Las respuestas también son solo audio.":""}</div>
   <div class="small muted hz-nogl">Text is hidden. Listen, open the options whenever you're ready, and answer. No timer.</div>
   <button class="btn sm" id="sr-red" aria-pressed="${on}">${on?"✅":"⬜"} Modo sin red total</button>
   <div class="small muted hz-nogl">Optional: no English even after you answer. Win for a chance at +$${BONUS} coins.</div>
   <button class="btn gold wide" id="sr-go">⚔️ ¡A pelear!</button></div></div>`}
function fightH(){const f=F;if(!f||!f.turns.length)return `<div class="stack e108" id="sr122">${hdr("🎧 Sin red","Jefes")}<div class="win stack"><div>No hay líneas grabadas para este jefe todavía.</div><div class="small muted hz-nogl">No recorded lines for this boss yet.</div></div></div>`;
  if(f.phase==="end")return endH();const t=f.turns[f.i],B=f.B;let body="";
  if(f.phase==="listen"||f.phase==="pick"){
    body=`<div class="small">🗣️ ${H(t.who||"…")}</div><div class="sr-hid">🔇 ${B.audio?"📞 Al teléfono":"Texto oculto"}</div>
     <div class="sr-row"><button class="btn sm" id="sr-rep" data-myv="1" data-padx="1">🔊 otra vez<span class="p130g hz-b x" aria-hidden="true">X</span></button>${f.phase==="listen"?`<button class="btn gold" id="sr-see" data-myv="1">👁 Ver opciones</button>`:""}</div>
     ${f.phase==="pick"?`<div class="opts">${t.opts.map((o,k)=>optH(o,k,B.audio&&!t.txt,f.armed===k)).join("")}</div>`:""}`}
  else{const R=f.res,o=R.o;
    body=`<div class="${R.ok?"sr-ok":"sr-no"}">${R.ok?"✔ ¡Eso!":"✖ Casi. Sigue la charla."}</div>
     <div><span class="small">${NOBY(t.who)?"📱 "+H(t.who)+(B.audio?", por teléfono,":", por videollamada,"):"🗣️ "+H(t.who||"")} dijo:</span><div class="sr-row">${lineH(t.say)}<button class="btn sm" data-pl="npc" data-myv="1" data-padx="1" aria-label="Oír">🔊<span class="p130g hz-b x" aria-hidden="true">X</span></button></div>${enH(t.en,f)}</div>
     <div><span class="small">Tú:</span><div class="sr-row">${youH(o)}${o.say&&has(o.say)?`<button class="btn sm" data-pl="you" data-myv="1" aria-label="Oír">🔊</button>`:""}</div>${enH(o.en,f)}</div>
     ${!R.ok?`<div><span class="small">Lo mejor:</span><div class="sr-row">${youH(t.right)}${t.right.say&&has(t.right.say)?`<button class="btn sm" data-pl="right" data-myv="1" aria-label="Oír">🔊</button>`:""}</div>${enH(t.right.en,f)}</div>`:""}
     ${R.ans?`<div><span class="small">${R.ok?"Te responde:":"Así te respondería:"}</span><div class="sr-row">${lineH(R.ans.say)}<button class="btn sm" data-pl="ans" data-myv="1" aria-label="Oír">🔊</button></div>${enH(R.ans.en,f)}</div>`:""}
     ${R.why?enH("💡 "+R.why,f):""}
     <button class="btn gold wide" id="sr-next" data-myv="1">${f.i+1>=f.turns.length?"Ver resultado ▶":"Siguiente ▶"}</button>`}
  return `<div class="stack e108" id="sr122">${hdr(B.ic+" "+H(B.es),"Jefes")}<div class="win stack">${hpH(f)}${body}</div></div>`}
function endH(){const f=F,n=f.turns.length,B=f.B;const miss=f.log.filter(x=>!x.ok);
  const rows=miss.map(x=>{const t=f.turns[x.i];return `<div class="small" style="margin-top:6px"><div class="sr-row">${lineH(t.say)}<button class="btn sm" data-ph="${x.i}" data-myv="1" aria-label="Oír">🔊</button></div>Mejor: ${youH(t.right)}${enH(t.en,f)}</div>`}).join("");
  const care=f.care?`<div>🪙 ¡Bonus sin red! +${f.care.coins} monedas</div>`:"";
  return `<div class="stack e108" id="sr122">${hdr(B.ic+" "+H(B.es),"Jefes")}<div class="win stack" style="text-align:center">
   <div class="pix sr-big">${f.practice?"🥊 ¡Buen calentamiento!":f.won?"🏆 ¡Ganaste!":"🤝 Vuelve cuando quieras"}</div>
   <div>✔ ${f.hits} de ${n} · necesitabas ${need(n)}</div>
   ${f.practice?`<div>🥊 Práctica lista. No cuenta para el rango: ya conoces la pelea.</div><div class="small muted hz-nogl">Sparring done. It doesn't count for rank; now you know the format.</div>`:f.won?`<div>Subes a <b>${H(RANKS[f.rank])}</b>.</div><div class="small muted hz-nogl">You beat the rank ${f.rank} boss.</div>`:`<div class="small">Perder no cuesta nada. Cada vez suena distinto.</div><div class="small muted hz-nogl">Losing costs nothing. Retry any time; the lines change.</div>`}
   ${care}
   ${rows?`<div style="text-align:left"><div class="lbl">Para oír otra vez</div>${rows}</div>`:""}
   <button class="btn gold wide" id="sr-again" data-myv="1">🔁 Otra vez</button><button class="btn wide" id="sr-list" data-myv="1">Jefes</button></div></div>`}

function backFrom(){stopSeq();if(UI==="list"){F=null;try{if(window.HZparche122&&typeof HZparche122.open==="function"){HZparche122.open();return}}catch(_){}try{toWorld()}catch(_){}return}
  UI="list";F=null;render()}
function beginTurn(){const f=F;if(!f||f.phase!=="listen")return;f.t0=Date.now();const t=f.turns[f.i];if(!t)return;play([t.say],.25)}
function pickK(k){const f=F;if(!f||f.phase!=="pick"||!f.turns[f.i].opts[k])return;
  if(f.B.audio&&!f.turns[f.i].txt){const o=f.turns[f.i].opts[k];if(f.armed!==k||Date.now()-f.armT<350){if(f.armed===k)return;f.armed=k;f.armT=Date.now();play([o.say]);render();return}}
  const R=answer(k);if(!R)return;try{R.ok?sfx.ok(1):sfx.tap()}catch(_){}
  play([R.o.say,R.ans&&R.ans.say].filter(Boolean),.15);render()}
function wire(){const v=VIEW();if(!v)return;const q=s=>v.querySelector(s),on=(s,fn)=>{const e=q(s);if(e)e.onclick=fn};
  on("#sr-back",backFrom);
  v.querySelectorAll("[data-boss]").forEach(b=>b.onclick=()=>{if(b.disabled)return;try{sfx.tap()}catch(_){}LR=+b.dataset.boss;introH.sr=false;UI="intro";render()});
  on("#sr-red",()=>{introH.sr=!introH.sr;render();const e=q("#sr-red");e&&e.focus()});
  on("#sr-go",()=>{start(LR,!!introH.sr);UI="fight";render();beginTurn()});
  on("#sr-spar",()=>{try{sfx.tap()}catch(_){}LR=1;start(1,false,true);UI="fight";render();beginTurn()});
  on("#sr-rep",()=>{const f=F;if(f&&f.turns[f.i])play([f.turns[f.i].say])});
  on("#sr-see",()=>{const f=F;if(f&&f.phase==="listen"){f.phase="pick";render()}});
  v.querySelectorAll("[data-sr]").forEach(b=>b.onclick=()=>pickK(+b.dataset.sr));
  v.querySelectorAll("[data-pl]").forEach(b=>b.onclick=()=>{const f=F,t=f&&f.turns[f.i],R=f&&f.res;if(!t||!R)return;const w=b.dataset.pl;
    play([w==="npc"?t.say:w==="you"?R.o.say:w==="right"?t.right.say:R.ans&&R.ans.say])});
  v.querySelectorAll("[data-ph]").forEach(b=>b.onclick=()=>{const t=F&&F.turns[+b.dataset.ph];if(t)play([t.say,t.right.say])});
  on("#sr-next",()=>{nextTurn();render();beginTurn()});
  on("#sr-again",()=>{const r=F?F.rank:LR,sr=F?F.sinRed:false,pr=F?F.practice:false;start(r,sr,pr);UI="fight";render();beginTurn()});
  on("#sr-list",()=>{stopSeq();UI="list";F=null;render()});
  /* focus the first actionable button */
  const f=F;let el=null;if(UI==="fight"&&f){el=f.phase==="listen"?q("#sr-see"):f.phase==="pick"?q(f.armed>=0?`[data-sr="${f.armed}"]`:"[data-sr]"):f.phase==="after"?q("#sr-next"):q("#sr-again")}
  else if(UI==="intro")el=q("#sr-go");else el=q("[data-boss]:not([disabled])")||q("#sr-spar");
  el=el||q(".btn.gold:not([disabled])")||q("button:not([disabled]):not([data-back])");if(el&&el.focus)el.focus()}
document.addEventListener("keydown",e=>{if(!document.getElementById("sr122")||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==="Escape"){e.preventDefault();backFrom();return}
  const k="abcd".indexOf((e.key||"").toLowerCase());if(k>=0&&UI==="fight"&&F&&F.phase==="pick"&&!e.repeat){e.preventDefault();pickK(k)}});

function open(rank){try{css()}catch(_){}stopSeq();if(rank){LR=+rank;introH.sr=false;UI="intro"}else{UI="list";F=null}try{openScreen(render)}catch(_){render()}}
window.HZboss122=r=>open(Math.max(1,Math.min(7,+r||1)));
window.HZparcheMods=window.HZparcheMods||[];
HZparcheMods.push({id:"boss",icon:"🎧",es:"Sin red",en:"Rank-up boss fights, audio only",rank:1,available:()=>true,
  badge:()=>{try{const n=[1,2,3,4,5,6,7].filter(r=>status(r)==="ready").length;return n?(n===1?"¡1 jefe listo!":"¡"+n+" jefes listos!"):""}catch(_){return ""}},
  open:()=>open()});

/* test hook: pure logic, no DOM needed */
window.HZp122_boss_test={BOSS,RANKS,pool,build,status,need,target,lockH,
  spar:pattern=>{start(1,false,true);const f=F;f.turns.forEach((t,i)=>{f.phase="pick";const k=t.opts.findIndex(o=>!!o.ok===!!(pattern?pattern[i%pattern.length]:1));answer(k>=0?k:0);nextTurn()});const out={n:f.turns.length,won:f.won,practice:f.practice};F=null;return out},
  counts:()=>[1,2,3,4,5,6,7].map(r=>{const p=pool(r);return {rank:r,main:p.main.length,fill:p.fill.length,turns:build(r).length}}),
  sim:(rank,pattern,sinRed)=>{start(rank,sinRed);const f=F;f.turns.forEach((t,i)=>{f.phase="pick";const want=pattern?!!pattern[i%pattern.length]:true;
      const k=t.opts.findIndex(o=>!!o.ok===want);answer(k>=0?k:0);nextTurn()});const out={won:f.won,hits:f.hits,n:f.turns.length,care:f.care,log:f.log,ids:f.turns.map(t=>t.id)};F=null;return out},
  dressMain:rank=>{const B=BOSS[rank],bank=replyBank();return pool(rank).main.map(t=>dress(t,rank,B,bank)).filter(Boolean)},
  ord2,bkey,treeTurns,TREES,MATCH_DAY,MUTE:MUTE122b,wc,fixR,reset:()=>{SC=null;TB=null;TEN=null}};
})();
