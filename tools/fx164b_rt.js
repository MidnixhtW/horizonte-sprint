/* La Campaña and the action encounters. One shared scope: every top-level name ends in 164b.
   1. Focus: while a flow screen is open (#view .e108: La Campaña, encounters, bosses) the dead-end fixer may not add its
      header «Siguiente paso» (a hidden [data-hz-next-fixed] sentinel makes it a no-op); any stray one is removed, and nothing outside the
      step (that button, #hudNext, #obj72) may take the focus from the step. A campaign step left half-way (a stray B, Volver, the world)
      resumes where it was when it is opened again the same session, until it is finished.
   2. Día 1: 12 phrases (8 in Parte 1 that preview the Escucha lines, 4 in Parte 2); the other rescue lines live in 🛟 Rescate and later
      days. Escucha (days 1-3) plays only family lines the player can mostly follow (≥ 70 % of the words met on cards or earlier).
   3. Encounters: options shuffled per beat and day (seeded hash, no chance); the pad ring starts on 🔊 (or a wrong option), never on
      the right one; a pick < 600 ms after the options appear is ignored (a mash is not «understood»); B = Salir (as the header says),
      X = 🔊 again; the option chips show numbers, not face buttons. Escucha: the ring starts on «No le entendí», never «Le entendí»,
      and a «Le entendí» < 600 ms after the line appears counts as «No le entendí».
   4. 👂 Oído y yo «ajá» drill: each line keyed by its meaning (saludo / ¿y entonces? / te escucho / así es), never by punctuation;
      a line that can't be keyed is dropped.
   5. Cards with no recording do not promise «oírla».
   6. Campaign misses: «Casi» only for a near miss (one word, or the same line in the other register), else «Era esta»; plus one short why.
   7. Encounter narration English fades by Parche rank: full at Turista, the first sentence only (rest as a small sub-line) to rank 3,
      then a small sub-line only.
   8. After day 30: «🔁 Semana libre», a repeating cycle of family talks (one per day) + Repaso, and Las Tierras as the post-30 mode.
   9. Facts in the course data: no «¡Eche!» to Tía Tachi; «mijo» glossed «son» everywhere.
  10. Course data fixes: 19C:0 why, 19C:5 (yesterday + hizo), 19C:6 (donde su mamá), 19C:9 señorita Rina tip, 20C:9 por / en la noche note.
  11. One gloss for «¡Ajá! ¿Y entonces?»; «e'tá / mi'mo» spelling; the call card only names someone who speaks on the next screen;
      «Comida y mesa» is señorita Rina's visit (🏠), also in Semana libre. */
(function(){if(window.HZ164b)return;
/* 12. Tari says «hermano», never «cuñado»: tools/fx164b.js rewrites these lines in the text, so their old clips (which say «cuñado») must
      not play under any copy of the old text either. Each key is deleted from the voice map at load; the lines wait for a re-record.
      «¡Salud, cuñado!» (El brindis) is left to tools/dz172a.js. */
const MUTE164b=["¿Qué más, cuñado? ¿Vamos por una cerveza?","Oye, cuñado, tu español ya suena costeño. ¡Bacano!",
  "Trabajo en ciberseguridad, cuñado. Si algún día te hackean, me llamas.","Cuñado, ¿qué haces exactamente en la Fuerza Aérea?",
  "Cuñado, tú y yo tenemos algo en común: servimos a nuestros países y queremos a la misma persona, mi hermana. Cuenta conmigo siempre.",
  "¡Eso, cuñado!","¡Bien, cuñado!","¡De una, cuñado!","¿Qué? No, cuñado."];
/* Fredo's «cuñao» clips (tools/fx164b.js already shows these lines as «hermano»), his «dominó con mi papá» invite (Baye in person) and
   the novena «en la casa de Tía Tachi» (she lives in Florida): screens built from the voice-map keys themselves (Oído drills, minimal
   pairs, word lookups) would still show and play them, so their keys go too. */
const MUTEX164b=["¿Qué más, cuñao? ¿Todo bien?","¡Oye, cuñao! ¿Jugamos fútbol?","Erda, cuñao, ya hablas más costeño que yo. ¿Quién te enseñó?",
  "¡Quiubo, cuñao! Bienvenido al combo.","Oye, cuñao, ¿jugamos fútbol mañana en la tarde?",
  "Cuñao, al principio pensé que eras otro gringo más. Pero te esforzaste, aprendiste, y ahora hasta bailas champeta. Para mí ya eres como un hermano.",
  "Ey, ¿después jugamos dominó con mi papá?","Hoy rezamos la novena en la casa de Tía Tachi. Después hay natilla y buñuelos."];
const MUTED164b=[];
try{const V=window.HZvm88;if(V)MUTE164b.concat(MUTEX164b).forEach(t=>{if(Object.prototype.hasOwnProperty.call(V,t)){delete V[t];MUTED164b.push(t)}})}catch(_){}
const V164b=()=>document.getElementById("view");
const T164b=()=>window.HZp122_campana_test||null;
const vis164b=e=>!!(e&&e.getClientRects&&e.getClientRects().length);
const E164b=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const NRM164b=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-zñ0-9' ]+/g," ").replace(/\s+/g," ").trim();
const day164b=()=>{try{return today()}catch(_){const d=new Date(),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())}};
const now164b=()=>(window.performance&&performance.now)?performance.now():Date.now();
function h164b(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function perm164b(n,seed){const a=[...Array(n).keys()];let x=seed||1;for(let i=n-1;i>0;i--){x=Math.imul(x^(x>>>15),2246822507)>>>0;x=(x^(x>>>13))>>>0;const j=x%(i+1);const t=a[i];a[i]=a[j];a[j]=t}return a}
function inScreen164b(){try{return typeof mode==="undefined"||mode==="screen"}catch(_){return true}}
function focus164b(el){if(!el)return;try{if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(el)}catch(_){}try{el.focus({preventScroll:true})}catch(_){}}
const ST164b=()=>{try{st.fx164b=st.fx164b||{};return st.fx164b}catch(_){return {}}};
const LOG164b={dead:0,steal:0,resume:0,shuf:0,mash:0,aja:0,why:0,fade:0,esc:0};

/* ---------- 9 + 2: course data (window.HZmi124) ---------- */
const D1_164b={p1say:["p009","p164a","p087","p011","p010","p001","p003"],p1hear:["p017"],p2say:["p004","p007","p480"],p2hear:["p015"],
  moved:{p012:2,p002:2,p006:3,p013:3,p005:4,p014:4,p008:5,p016:5,p113:6,p481:6,p482:7}};
const NEWP164b={id:"p164a",en:"How are you?",es:"¿Cómo estás?",lit:"How you-are?",fn:"greet",who:"any",reg:"tú",day:1,stage:2,freq:"high",note:"Family say it to you the minute you walk in. With elders you answer «Bien, gracias a Dios. ¿Y usted?»."};
function data164b(){const d=window.HZmi124;if(!d||!d.days||!d.phrases||d.__z164b)return false;
  const r1=d.days[0],P={};d.phrases.forEach(p=>P[p.id]=p);
  /* only on the known day-1 shape, so a rebuilt course is never rewritten blindly */
  if(!r1||!Array.isArray(r1.say)||r1.say.join()!=="p001,p002,p003,p004,p006,p007,p113,p480"||!P.p087||!P.p009)return false;
  if(!P.p164a){d.phrases.push(Object.assign({},NEWP164b));P.p164a=d.phrases[d.phrases.length-1]}
  r1.say=D1_164b.p1say.concat(D1_164b.p2say);r1.listen=D1_164b.p1hear.concat(D1_164b.p2hear);r1.new_phrases=r1.say.concat(r1.listen);
  const r6=d.days[5];if(r6&&Array.isArray(r6.say))r6.say=r6.say.filter(x=>x!=="p087");if(r6&&Array.isArray(r6.new_phrases))r6.new_phrases=r6.new_phrases.filter(x=>x!=="p087");
  P.p087.day=1;
  Object.keys(D1_164b.moved).forEach(id=>{const n=D1_164b.moved[id],r=d.days[n-1];if(!r||!P[id])return;P[id].day=n;
    r.listen=(r.listen||[]).filter(x=>x!==id).concat(id);if(Array.isArray(r.new_phrases)&&r.new_phrases.indexOf(id)<0)r.new_phrases.push(id)});
  /* Parte 1 = the phrases that preview Escucha (p122 reads D1P1 by reference) */
  try{const T=T164b();if(T&&Array.isArray(T.D1P1)){T.D1P1.length=0;D1_164b.p1say.concat(D1_164b.p1hear).forEach(x=>T.D1P1.push(x))}}catch(_){}
  /* facts: no «¡Eche!» to Tía Tachi (t02, t04) */
  (d.trees||[]).forEach(t=>(t.curveballs||[]).forEach(c=>{if(c.who!=="tachi"||!c.move)return;
    if(c.move.es==="¡Eche! Poco a poco, jaja."){c.move.es="¡Ay, tía! Poco a poco, jaja.";c.move.en="Oh, auntie! One step at a time, lol."}
    if(c.move.es==="¡Eche! Voy a llevar chaqueta."){c.move.es="¡Uy, tía! Voy a llevar chaqueta.";c.move.en="Oof, auntie! I'll bring a jacket."}}));
  /* «mijo» = son, everywhere in the course */
  const son=o=>{if(o&&typeof o.es==="string"&&typeof o.en==="string"&&/\bmijo\b/i.test(o.es)&&/\bhoney\b/i.test(o.en))o.en=o.en.replace(/\bHoney\b/g,"Son").replace(/\bhoney\b/g,"son")};
  const walk=o=>{if(Array.isArray(o))return o.forEach(walk);if(o&&typeof o==="object"){son(o);Object.keys(o).forEach(k=>{if(o[k]&&typeof o[k]==="object")walk(o[k])})}};
  walk(d.phrases);walk(d.trees);walk(d.stories);
  (d.ear_drills||[]).forEach(e=>{if(e.id==="e13"&&/honey/.test(e.en||""))e.en="son / daughter (warm)"});
  /* one gloss for «¡Ajá! ¿Y entonces?» (card and Escucha), and one spelling for the aspirated s (« e'tá », as the Doblaje note) */
  if(P.p011&&P.p011.es==="¡Ajá! ¿Y entonces?")P.p011.en="Hey! So, what's up?";
  (d.trees||[]).forEach(t=>(t.questions||[]).forEach(q=>{if(q.es==="¡Ajá! ¿Y entonces? ¿Qué más?")q.en="Hey! So, what's up?"}));
  (d.ear_drills||[]).forEach(e=>{if(e.id==="e01"&&typeof e.hear==="string")e.hear=e.hear.replace("«ehtá», «mihmo», «ehto»","«e'tá», «mi'mo», «e'to»")});
  /* a new object identity busts p122's phrase index cache (PBY.__d) */
  const n=Object.assign({},d);n.__z164b=1;window.HZmi124=n;return true}
try{data164b()}catch(e){window.HZ164berr=String(e&&e.stack||e)}

/* ---------- 10: course data fixes ---------- */
const W164b={
 "m:19C:0":{why:"«Espero que su mamá esté orgullosa de nosotros.» = \"I hope her mom is proud of us.\""},
 "m:19C:5":{q:"Say it in Spanish: \"Yesterday her mom made arepas and they were delicious.\"",a:"Ayer su mamá hizo arepas y estaban deliciosas.",
   why:"\"Yesterday her mom made arepas and they were delicious.\" = «Ayer su mamá hizo arepas y estaban deliciosas.»",
   w:[["Ayer su mamá hizo arepas y estaban deliciosos.","Arepas are feminine: «deliciosas»."],["Ayer su mamá hacía arepas y estaban deliciosas.","«Hacía» is \"used to make\" or \"was making\". Yesterday, once: «hizo»."],["Ayer tu mamá hizo arepas y estaban deliciosas.","«Tu mamá» is your mom. Her mom: «su mamá»."]]},
 "m:19C:6":{q:"How do you say \"Yesterday we had dinner at her mom's.\"?",a:"Ayer cenamos donde su mamá.",why:"«Ayer cenamos donde su mamá.» = \"Yesterday we had dinner at her mom's.\"",
   w:[["Ayer cenábamos donde su mamá.","«Cenábamos» is \"we were having dinner\", background. Yesterday's dinner, done: «cenamos»."],["Ayer cenaremos donde su mamá.","Future. Yesterday is past: «cenamos»."],["Ayer cenamos donde tu mamá.","«Tu mamá» is your mom. Her mom: «su mamá»."]]},
 "m:19C:9":{why:"\"Nice to meet you, ma'am.\" = «Mucho gusto, señora.» With Rina it's always «Mucho gusto, señorita Rina.»"},
 "m:20C:9":{w:[["Hago música para la noche.","«Para la noche» is \"for tonight\". At night: «por la noche» or, more common in Colombia, «en la noche»."],["Hice música por la noche.","Past, \"I made\". What you do: «hago»."],["Hace música por la noche.","«Hace» is he or she. You: «hago»."]]}};
function items164b(){let IT=null,EX=null;try{IT=window.ITEMS||(typeof ITEMS!=="undefined"?ITEMS:null)}catch(_){}try{EX=typeof EXPL!=="undefined"?EXPL:null}catch(_){}if(!IT)return 0;let n=0;
  IT.forEach(it=>{const F=it&&W164b[it.id];if(!F)return;if(F.q)it.q=F.q;if(F.a)it.a=F.a;if(F.why)it.why=F.why;if(F.w)it.wrong=F.w.map(x=>x[0]);n++;
    if(EX&&F.w){const o={};F.w.forEach(x=>{o[x[0]]=x[1]});EX[it.id]={s:(EX[it.id]&&EX[it.id].s)||null,w:o}}});return n}
try{LOG164b.items=items164b()}catch(_){}

/* ---------- 1: flow screens keep the focus ---------- */
function flow164b(){const v=V164b();return !!(v&&inScreen164b()&&v.querySelector(".e108"))}
function sentinel164b(on){let b=document.getElementById("nx164b");
  if(on&&!b){b=document.createElement("button");b.id="nx164b";b.type="button";b.hidden=true;b.tabIndex=-1;b.setAttribute("aria-hidden","true");b.dataset.hzNextFixed="164b";document.body.appendChild(b)}
  if(!on&&b)b.remove()}
let good164b=null;
function primary164b(){const v=V164b();if(!v)return null;const r=v.querySelector("#cpRoot")||v.querySelector(".e108");if(!r)return null;
  return [...r.querySelectorAll("[data-cp=next],[data-cp=reveal],[data-cp=answer],.opt,[data-cp=nogot],.btn.gold,button")].find(b=>vis164b(b)&&!b.disabled&&!b.matches("[data-back],[data-hz-next-fixed]"))||null}
function stray164b(){const v=V164b();if(!v)return;v.querySelectorAll("button[data-hz-next-fixed]").forEach(b=>{if(b.id==="nx164b")return;const had=document.activeElement===b||b.classList.contains("hz-pf");b.remove();LOG164b.dead++;if(had){LOG164b.steal++;focus164b(good164b&&v.contains(good164b)?good164b:primary164b())}})}
document.addEventListener("focusin",e=>{try{if(!flow164b())return;const t=e.target,v=V164b();
  if(t&&v.contains(t)&&!t.matches("[data-hz-next-fixed]")){good164b=t;return}
  if(t&&t.matches&&t.matches("[data-hz-next-fixed],#hudNext,#obj72,#cp124chip")){LOG164b.steal++;const g=good164b&&v.contains(good164b)&&vis164b(good164b)?good164b:primary164b();if(g&&g!==t)setTimeout(()=>focus164b(g),0)}}catch(_){}},true);

/* step resume: a half-done campaign step opens where it was (same session) */
const SNAP164b={};
const STEPF164b=["i","turns","chk","list","more","hearIds","hearSt","moreAsk","escNo","ph","bs","bi","g","sto","tally","nx"];
function prog164b(CP){if(!CP)return 0;if(CP.chk&&CP.ph==="chk")return (CP.bi||0)*100+(CP.chk.i||0)+(CP.chk.got!=null?.5:0);if(CP.step==="frases")return (CP.bi||0)*100+(CP.ph==="chk"?1:0);if(CP.sto&&CP.step==="historia")return (CP.sto.k||0)*100+(CP.sto.i||0);return (CP.i||0)+(CP.got!=null?.5:0)}
function resume164b(){const T=T164b();if(!T)return false;const CP=T.CP;if(!CP||CP.scr!=="step"||!CP.step||CP.step==="escucha")return false;
  let R=null;try{R=T.DR(CP.day)}catch(_){}if(!R||R.st&&R.st[CP.step])return false;const k=CP.day+"|"+CP.step,S=SNAP164b[k],p=prog164b(CP);
  const fresh=S&&S.v.tally!==CP.tally;   /* openStep / openMin make a new tally object on every open */
  if(fresh&&S.p>p&&p<1&&Date.now()-S.t<4*3600e3){STEPF164b.forEach(f=>{CP[f]=S.v[f]});CP.played=false;CP.t0=Date.now();if(CP.chk)CP.chk.t0=Date.now();LOG164b.resume++;T.render();return true}
  if(!fresh||p>=(S?S.p:0)){const v={};STEPF164b.forEach(f=>{v[f]=CP[f]});SNAP164b[k]={v,p,t:Date.now()}}return false}

/* ---------- 2: Escucha plays only what the player can follow (days 1-3) ---------- */
const FREE164b=new Set(["ay","aja","jaja","eche","uy","rina","tachi","baye","emily","fredo","tari","senorita","tia","mijo","mija","primo","prima","camilo","oye","ey"]);
function known164b(n){const T=T164b(),d=window.HZmi124,K=new Set(FREE164b);if(!T||!d)return K;let c=null;try{c=T.S()}catch(_){}
  const add=es=>NRM164b(es).split(" ").forEach(w=>{if(w)K.add(w)});
  d.phrases.forEach(p=>{const met=c&&c.seen&&c.seen[p.id];const today=(function(){try{return T.NP(n).indexOf(p.id)>=0}catch(_){return false}})();if(met||today)add(p.es)});return K}
function cov164b(es,K){const ws=NRM164b(es).split(" ").filter(Boolean);if(!ws.length)return 1;let k=0;ws.forEach(w=>{if(K.has(w)||K.has(w.replace(/s$/,""))||K.has(w+"s"))k++});return k/ws.length}
function escucha164b(){const T=T164b();if(!T)return false;const CP=T.CP;if(!CP||CP.scr!=="step"||CP.step!=="escucha"||!Array.isArray(CP.list)||CP.list.__f164b)return false;
  const n=CP.day;CP.list.__f164b=1;if(n>3)return false;let pt=0;try{pt=T.partOf(n)}catch(_){}if(pt===2)return false;
  const K=known164b(n);const keepPairs=L=>{const out=[];let keep=false;L.forEach(x=>{if(x.who==="you"){if(keep)out.push(x);return}keep=!x.es||cov164b(x.es,K)>=.7;if(keep)out.push(x)});return out};
  const old=CP.list,kept=keepPairs(old);if(kept.filter(x=>x.who!=="you").length<1)return false;
  const curL=old[CP.i];let ni=kept.indexOf(curL);if(ni<0){ni=0;for(let j=0;j<CP.i;j++)if(kept.indexOf(old[j])>=0)ni++;ni=Math.min(ni,kept.length-1)}
  kept.__f164b=1;CP.list=kept;CP.more=keepPairs(CP.more||[]);CP.i=Math.max(0,ni);LOG164b.esc=old.length-kept.length;
  if(old.length!==kept.length||ni!==CP.i){T.render();return true}return false}

/* ---------- 3: Escucha focus + mash ---------- */
let shown164b=0;
function escFocus164b(root){const ng=root.querySelector("[data-cp=nogot]"),got=root.querySelector("[data-cp=got]");if(!ng||!got)return;
  const fix=()=>{if(!ng.isConnected)return;const a=document.activeElement,pf=document.querySelector(".hz-pf");if(a===got||pf===got||!root.contains(a))focus164b(ng)};fix();[140,420,900].forEach(ms=>setTimeout(fix,ms))}
document.addEventListener("click",e=>{try{const b=e.target&&e.target.closest&&e.target.closest("#cpRoot [data-cp=got]");if(!b)return;
  if(now164b()-shown164b<600){e.preventDefault();e.stopImmediatePropagation();LOG164b.mash++;const T=T164b();if(T)T.act("nogot")}}catch(_){}},true);

/* ---------- 3: encounters ---------- */
let opt164b=0;
function enc164b(){const v=V164b();if(!v)return;const root=v.querySelector(".e108");if(!root||root.id==="cpRoot")return;
  const box=[...root.querySelectorAll(".opts")].find(g=>g.querySelector("[data-c108]"));if(!box||box.dataset.s164b)return;box.dataset.s164b="1";
  const bs=[...box.querySelectorAll("[data-c108]")];opt164b=now164b();
  let D=null,e=null;try{D=window.HZd108&&HZd108();e=window.HZs108&&HZs108()}catch(_){}
  const title=((root.querySelector("h1")||{}).textContent||"").trim();const key=D&&Object.keys(D.enc).find(k=>D.enc[k].title===title);
  const m=(root.querySelector(".small.muted")||{}).textContent||"";const mm=m.match(/(\d+)\s*\/\s*(\d+)/);const bi=mm?(+mm[1]-1):0;
  let beat=null;if(key){const L=D.enc[key].beats.filter(b=>!b.has||(e&&e.bag||[]).includes(b.has));beat=L[bi]||null}
  const okOf=b=>{const c=beat&&beat.ch[+b.dataset.c108];return !!(c&&c.ok)};
  const P=perm164b(bs.length,h164b((key||title)+"|"+bi+"|"+day164b()));const order=P.map(i=>bs[i]);
  order.forEach((b,j)=>{box.appendChild(b);const k=b.querySelector(".k");if(k){const was=k.textContent.trim();k.textContent=/^\d$/.test(was)?String(j+1):"ABCD"[j]}if(b.dataset.n126)b.dataset.n126=String(j+1);const kk=b.querySelector("[data-n126]");if(kk)kk.dataset.n126=String(j+1)});
  LOG164b.shuf++;
  const rp=root.querySelector("#rp108");let cands=null;try{cands=window.PD130pad&&PD130pad.cands?PD130pad.cands():null}catch(_){}
  const f=vis164b(rp)&&(!cands||cands.indexOf(rp)>=0)?rp:order.find(b=>!okOf(b))||order[0];
  const fix=()=>{if(!f.isConnected)return;const a=document.activeElement,pf=document.querySelector(".hz-pf"),bad=x=>x&&x.dataset&&x.dataset.c108!=null&&okOf(x);if(bad(a)||bad(pf)||!root.contains(a))focus164b(f)};
  setTimeout(()=>focus164b(f),0);[140,420,900].forEach(ms=>setTimeout(fix,ms))}
document.addEventListener("click",e=>{try{const b=e.target&&e.target.closest&&e.target.closest("[data-c108]");if(!b||!b.closest(".e108"))return;
  if(now164b()-opt164b<600){e.preventDefault();e.stopImmediatePropagation();LOG164b.mash++;tip164b(b.closest(".e108"))}}catch(_){}},true);
function tip164b(root){if(!root||root.querySelector(".mash164b"))return;const d=document.createElement("div");d.className="small mash164b";d.setAttribute("role","status");
  d.innerHTML=`👂 <span lang="es">Escucha primero y luego escoge.</span> <span class="en154">Listen first, then pick.</span>`;const box=root.querySelector(".opts");if(box)box.insertAdjacentElement("beforebegin",d);setTimeout(()=>{try{d.remove()}catch(_){}},2200)}
/* pad: B = Salir, X = 🔊 in an encounter question */
function face164b(down){const v=V164b();if(!v||!inScreen164b())return false;const root=v.querySelector(".e108");if(!root||root.id==="cpRoot")return false;
  const live=[...root.querySelectorAll("[data-c108]")].some(vis164b);if(!live)return false;
  if(down(1)){const s=[...root.querySelectorAll("[data-back],button")].find(b=>vis164b(b)&&(b.hasAttribute("data-back")||/^\W*(salir|volver)/i.test((b.textContent||"").trim())));if(s){s.click();return true}return false}
  if(down(2)){const r=root.querySelector("#rp108");if(r)r.click();return true}
  if(down(3))return true;return false}
function install164b(){const prev=window.HZsc77;if(prev&&prev.__z164b)return;const w=function(down,fe,setFocus){try{if(face164b(down))return true}catch(_){}return prev?prev.apply(this,arguments):false};
  w.__z164b=1;if(prev)Object.keys(prev).forEach(k=>{if(/^__/.test(k)&&k!=="__z164b")w[k]=prev[k]});window.HZsc77=w}
install164b();setTimeout(install164b,1500);setTimeout(install164b,5000);

/* ---------- 7: encounter narration English fades by Parche rank ---------- */
function fade164b(){const v=V164b();if(!v)return;const root=v.querySelector(".e108");if(!root||root.id==="cpRoot")return;let r=0;try{r=(st.p122&&st.p122.rank)||0}catch(_){}if(r<1)return;
  root.querySelectorAll("p.nar108:not([data-f164b])").forEach(p=>{p.dataset.f164b=String(r);LOG164b.fade++;
    if(r>=4){p.classList.add("en154","sub164b");return}
    const h=p.innerHTML,m=h.match(/^([\s\S]*?[.!?])(\s+)([\s\S]+)$/);if(m&&!/<[^>]*$/.test(m[1]))p.innerHTML=m[1]+m[2]+`<span class="en154 sub164b">${m[3]}</span>`})}

/* ---------- 4: the «ajá» ear drill ---------- */
const AJA164b=["¡Hola! (saludo)","¿Y entonces?","Te escucho","¡Así es!"];
function ajaKey164b(t){const s=NRM164b(t);if(!/\baja\b/.test(s))return -1;
  if(/\baja aja\b/.test(s))return 2;
  if(/\baja\b (asi (mismo|es)|claro|exacto|eso es|si señor|si senor|de una)/.test(s))return 3;
  if(/\b(que mas|hola|buenas|como esta|como estas|primo|prima)\b/.test(s)&&/^\W*aja\b/.test(NRM164b(t)))return 0;
  if(/^\W*aja\W*$/.test(s)||s==="aja y entonces")return -1;   /* bare «Ajá... ¿y entonces?» is also the greeting: ambiguous, dropped */
  if(/[¿]\s*aj[aá]\s*\?|aj[aá]\s*\?\s*$/i.test(t))return 1;
  if(/^\W*aja\b/.test(s)&&/[¿?]/.test(t)&&/\by (entonces|ahora|que|como)\b/.test(s))return 1;
  return -1}
function aja164b(){const T=T164b();if(!T)return false;const CP=T.CP,K=CP&&CP.chk;if(!K||CP.step!=="oido"||!Array.isArray(K.q)||K.__a164b)return false;K.__a164b=1;
  const cur=K.q[K.i];let changed=false;const keep=[];
  K.q.forEach((q,idx)=>{if(!q||q.drill!=="e08"){keep.push(q);return}if(idx<K.i){keep.push(q);return}
    const a=ajaKey164b(q.line);if(a<0){changed=true;return}
    const others=AJA164b.filter((x,i)=>i!==a),P=perm164b(3,h164b(q.line)),o=[AJA164b[a],others[P[0]],others[P[1]]],Q=perm164b(3,h164b(q.line+"|o"));
    q.o=Q.map(i=>({es:o[i]}));q.ans=Q.indexOf(0);q.fixed164b=1;LOG164b.aja++;keep.push(q);changed=true});
  if(!changed)return false;K.q=keep;const ni=keep.indexOf(cur);if(ni>=0)K.i=ni;else K.i=Math.min(K.i,Math.max(0,keep.length-1));
  if(K.got==null){T.render();return true}return false}

/* ---------- 5: silent cards ---------- */
function cards164b(root){const cards=[...root.querySelectorAll(".cpCard")];if(!cards.length)return;const any=cards.some(c=>/🔊/.test(c.textContent||""));
  root.querySelectorAll(".win .small").forEach(d=>{if(d.dataset.c164b)return;const h=d.innerHTML;
    if(/Escoge una carta para oírla\./.test(h)){d.dataset.c164b="1";d.innerHTML=h.replace("Escoge una carta para oírla.",any?"Escoge una carta con 🔊 para oírla.":"Léelas con calma: todavía no tienen audio.").replace(/pick a card to hear it/,any?"pick a 🔊 card to hear it":"read them; no recordings yet")}
    else if(/para oírla\.<\/span>/.test(h)&&/Frases que vas a oír/.test(h)&&!any){d.dataset.c164b="1";d.innerHTML=`Frases que vas a oír en la mesa. Todavía no tienen audio: léelas. <span class="muted">Lines you'll hear at the table. No recordings yet, so read them. No need to say them yet.</span>`}})}

/* ---------- 6: a miss says why ---------- */
const FN164b={rescue:["una frase de rescate","a rescue line"],greet:["un saludo","a greeting"],react:["una reacción","a reaction"],respect:["una frase de respeto","a respectful line"],
  "ask-back":["una forma de devolver la pregunta","a way to ask it back"],goodbye:["una despedida","a goodbye"],food:["algo de la comida","a food line"],feelings:["algo de cómo te sientes","a feeling"],
  emily:["algo para Emily","a line for Emily"],past:["algo que ya pasó","something that happened"],plans:["un plan","a plan"],faith:["algo de la fe","a faith line"]};
let PI164b=null,PIk164b=null;
function phr164b(es){const d=window.HZmi124;if(!d)return null;if(PIk164b!==d){PIk164b=d;PI164b={};d.phrases.forEach(p=>{PI164b[NRM164b(p.es)]=p})}return PI164b[NRM164b(es)]||null}
const UST164b=/\b(usted|le|repite|disculpe|senorita|senor|senora|quiere|puede|regala|siente)\b/,TU164b=/\b(tu|te|ti|repites|quieres|puedes|regalas|sientate)\b/;
function wdiff164b(a,b){const A=NRM164b(a).split(" "),B=NRM164b(b).split(" ");if(Math.abs(A.length-B.length)>1)return null;
  if(A.length===B.length){const d=[];A.forEach((w,i)=>{if(w!==B[i])d.push([w,B[i]])});return d.length===1?d[0]:d.length===0?["",""]:null}
  const [L,S]=A.length>B.length?[A,B]:[B,A];for(let i=0;i<L.length;i++){const x=L.slice(0,i).concat(L.slice(i+1));if(x.join(" ")===S.join(" "))return A.length>B.length?[L[i],""]:["",L[i]]}return null}
function why164b(right,picked,who,whoEn){const r=NRM164b(right),p=NRM164b(picked),nm=who||"",ne=whoEn||who||"";
  const ru=UST164b.test(r)&&!TU164b.test(r),pu=UST164b.test(p)&&!TU164b.test(p),rt=TU164b.test(r)&&!UST164b.test(r),pt=TU164b.test(p)&&!UST164b.test(p);
  const wd=wdiff164b(right,picked);
  if(ru&&pt)return {near:true,es:nm?`Con ${nm} se habla de usted.`:"Aquí toca de usted.",en:nm?`With ${ne}, use usted.`:"This one takes usted."};
  if(rt&&pu)return {near:true,es:nm?`Con ${nm} se habla de tú.`:"Aquí toca de tú.",en:nm?`With ${ne}, use tú.`:"This one takes tú."};
  if(wd&&wd[0]&&wd[1])return {near:true,es:`Cambia «${wd[1]}» por «${wd[0]}».`,en:`Swap «${wd[1]}» for «${wd[0]}».`};
  if(wd)return {near:true,es:"Casi la misma frase; fíjate en la palabra que cambia.",en:"Nearly the same line; look at the word that changes."};
  const rp=phr164b(right),pp=phr164b(picked),rf=rp&&FN164b[rp.fn],pf=pp&&FN164b[pp.fn];
  if(rf&&pf&&rp.fn!==pp.fn)return {near:false,es:`«${picked}» es ${pf[0]}; aquí toca ${rf[0]}.`,en:`«${picked}» is ${pf[1]}; this one needs ${rf[1]}.`};
  if(rp&&rp.fn==="rescue")return {near:false,es:"No le entendiste: pide que te lo repita.",en:"You didn't catch it: ask them to say it again."};
  return {near:false,es:nm?`Contesta a lo que ${/^los /.test(nm)?"dijeron":"dijo"} ${nm}.`:"Fíjate en lo que te piden.",en:nm?`Answer what ${ne} said.`:"Look at what they ask for."}}
let pick164b=null;
document.addEventListener("click",e=>{try{const b=e.target&&e.target.closest&&e.target.closest("#cpRoot .opt[data-cp=pick]");if(!b)return;const c=b.querySelector(".c108");
  pick164b={t:Date.now(),es:c?(c.textContent||"").replace(/^«|»$/g,"").trim():""}}catch(_){}},true);
function miss164b(root){const T=T164b();if(!T)return;const CP=T.CP;if(!CP||CP.scr!=="step")return;
  const div=[...root.querySelectorAll(".small")].find(d=>!d.dataset.w164b&&/^\s*Casi\./.test(d.textContent||""));if(!div)return;
  let R=null;try{R=T.DR(CP.day)}catch(_){}const L=(R&&R.log)||[];let right="",who="";
  const K=CP.chk;if(K&&CP.ph==="chk"&&K.got===false){const q=K.q[K.i];if(!q||q.mode==="oid")return;right=q.o[q.ans].es;who=q.cue&&q.cue.who||""}
  else if(CP.got===false){const t=CP.turns&&CP.turns[CP.i];if(!t)return;right=t.right.es;who=t.who||""}else return;
  const e=[...L].reverse().find(x=>x&&x.es===right&&!x.ok);const lp=pick164b&&Date.now()-pick164b.t<8000&&pick164b.es?pick164b.es:"";const picked=lp||(e?e.pk:"");if(!picked)return;
  const NM={rina:["la señorita Rina","Miss Rina"],tachi:["Tía Tachi","Aunt Tachi"],cousins:["los primos","the cousins"],baye:["Baye","Baye"],emily:["Emily","Emily"],tari:["Tari","Tari"],fredo:["Fredo","Fredo"]}[who]||["",""];
  const w=why164b(right,picked,NM[0],NM[1]);div.dataset.w164b="1";LOG164b.why++;
  const turn=CP.got===false&&!(K&&CP.ph==="chk");
  div.innerHTML=`<b>${w.near?"Casi.":"Era esta."}</b> <span lang="es">${E164b(w.es)}</span>${turn?` <span lang="es">La charla sigue.</span>`:""} <span class="en154">${w.near?"Close.":"This was it."} ${E164b(w.en)}</span>`}

/* ---------- 8: after day 30: Semana libre ---------- */
const FW164b=[["t01",1],["t06",4],["t04",5],["t10",8],["t08",11],["t03",12],["t05",13],["t07",15],["t09",17],["t02",19],["t12",21],["t11",23]];
function done30_164b(){const T=T164b();if(!T)return false;try{return !!T.DR(30).done}catch(_){return false}}
function fwToday164b(){const T=T164b(),S=ST164b();let d0=null;try{d0=T.DR(30).done}catch(_){}const t=day164b();
  S.fw=S.fw||{};let k=0;try{k=Math.max(0,Math.round((new Date(t)-new Date(String(d0).slice(0,10)))/864e5))}catch(_){}if(!isFinite(k))k=0;
  const ix=k%FW164b.length,[tid,dn]=FW164b[ix];let tt="";try{const tr=(window.HZmi124.trees||[]).find(x=>x.id===tid);tt=tr?tr.title.replace(/\s*\([^)]*\)/g,""):""}catch(_){}
  return {k,wk:Math.floor(k/7)+1,wd:k%7+1,tid,dn,tt,done:S.fw[t]===tid}}
let FWact164b=null;
function fwOpen164b(){const T=T164b();if(!T)return;const f=fwToday164b();FWact164b={dn:f.dn,tid:f.tid,d:day164b()};
  /* a Semana libre talk led by señorita Rina or Tía Tachi opens the same card as the course: a video call from Florida, or her
     visit for «Comida y mesa» */
  try{const tr=(window.HZmi124.trees||[]).find(x=>x.id===f.tid),c={};(tr?tr.questions:[]).forEach(q=>c[q.who]=(c[q.who]||0)+1);const mw=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];
    if(mw&&CALL164b[mw]){callCard164b(mw,()=>{try{T.openStep(f.dn,"arbol")}catch(_){}},0,visit164b(tr));return}}catch(_){}
  try{T.openStep(f.dn,"arbol")}catch(_){}}
function home30_164b(root){const T=T164b();if(!T||!done30_164b())return;const CP=T.CP;if(!CP||CP.scr!=="home"||CP.day!==30||root.querySelector("#fw164b"))return;
  const h1=root.querySelector("h1");if(h1&&/Día 30/.test(h1.textContent))h1.innerHTML="🗺 La Campaña · 🔁 Semana libre";
  const f=fwToday164b();let due=0;try{due=T.dueIds(6).length}catch(_){}
  const box=document.createElement("div");box.className="win stack hz-nogl";box.id="fw164b";
  box.innerHTML=`<div class="pix" style="font-size:15px">🔁 Semana libre ${f.wk} · día ${f.wd}</div>
   <div class="small" lang="es">Ya hiciste los 30 días. Ahora, cada día: una charla con la familia y un repaso corto. Las Tierras son tu próxima aventura.</div>
   <div class="en154">30 days done. Now one family talk and a short review a day. Next up: Las Tierras.</div>
   <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn gold" id="fwTalk164b">🌳 Charla de hoy: ${E164b(f.tt||"la familia")}${f.done?" ✓":""}</button>
   ${cpS164b().post.length?`<button class="btn" id="fwNew164b">🎯 Frases que faltan (${cpS164b().post.length})</button>`:""}${due?`<button class="btn" id="fwRep164b">🔁 Repaso (${due})</button>`:""}${typeof window.tzOpen==="function"?`<button class="btn" id="fwTz164b">🗺 Las Tierras</button>`:""}</div>`;
  const first=root.querySelector(".win");if(first)first.insertAdjacentElement("beforebegin",box);else root.appendChild(box);
  const g=box.querySelector("#fwTalk164b");g.onclick=fwOpen164b;const r=box.querySelector("#fwRep164b");if(r)r.onclick=()=>{try{T.openStep(30,"repaso")}catch(_){}};
  const nw=box.querySelector("#fwNew164b");if(nw)nw.onclick=post164b;const z=box.querySelector("#fwTz164b");if(z)z.onclick=()=>{try{window.tzOpen()}catch(_){}};setTimeout(()=>focus164b(g),0)}
function fwBetween164b(){const T=T164b();if(!T||!FWact164b)return false;const CP=T.CP;if(!CP)return false;
  if(CP.scr==="step"&&CP.step==="arbol"&&CP.day===FWact164b.dn)return false;
  if((CP.scr==="between"||CP.scr==="recap"||CP.scr==="offer")&&CP.day===FWact164b.dn){const S=ST164b();S.fw=S.fw||{};S.fw[FWact164b.d]=FWact164b.tid;try{save()}catch(_){}FWact164b=null;CP.day=30;CP.scr="home";T.render();return true}
  if(CP.scr==="home")FWact164b=null;return false}
try{const st0=window.HZstep;if(st0&&!st0.__z164b){const w=function(){try{if(done30_164b()){const f=fwToday164b();if(!f.done)return {k:"fw164b",es:"🔁 Semana libre: charla de hoy",en:"Free week: today's family talk"}}}catch(_){}return st0.apply(this,arguments)};w.__z164b=1;window.HZstep=w}
  const nx0=window.HZnext;if(nx0&&!nx0.__z164b){const w=function(){try{if(done30_164b()&&!fwToday164b().done&&window.HZcampana124){HZcampana124(30);return}}catch(_){}return nx0.apply(this,arguments)};w.__z164b=1;window.HZnext=w}}catch(_){}

/* ---------- 12: fewer new Campaña phrases when the review pile is high (HZnewCap164("cp")) ----------
   A day's phrases not yet met are cut to today's budget (cap minus phrases already met today); the rest move to the next day
   (day 30's rest to a pool the Semana libre brings in, a cap at a time). Nothing is skipped and no day is dropped: the course just takes
   more calendar days. Decisions are saved (st.fx164b.cp) and re-applied to the course data on every load. Day 1 is never cut. */
let ORIG164b=null,SAYS164b=null;
function cpS164b(){const S=ST164b();S.cp=S.cp||{};const c=S.cp;c.dec=c.dec||{};c.cut=c.cut||{};c.carry=c.carry||{};c.post=c.post||[];return c}
function orig164b(){const d=window.HZmi124;if(!d||!d.days)return false;if(ORIG164b)return true;ORIG164b=d.days.map(r=>({say:(r.say||[]).slice(),listen:(r.listen||[]).slice()}));
  SAYS164b=new Set();ORIG164b.forEach(o=>o.say.forEach(x=>SAYS164b.add(x)));return true}
function eff164b(n){const o=ORIG164b[n-1],c=cpS164b(),cut=new Set(c.cut[n]||[]),inn=c.carry[n]||[],u=[];
  const say=inn.filter(x=>SAYS164b.has(x)).concat(o.say).filter(x=>!cut.has(x)&&u.indexOf(x)<0&&u.push(x));
  const listen=inn.filter(x=>!SAYS164b.has(x)).concat(o.listen).filter(x=>!cut.has(x)&&u.indexOf(x)<0&&u.push(x));return {say,listen}}
function apply164b(){const d=window.HZmi124;if(!d||!orig164b())return;const c=cpS164b(),P={};d.phrases.forEach(p=>P[p.id]=p);
  for(let n=2;n<=30;n++){const r=d.days[n-1];if(!r)continue;const e=eff164b(n);r.say=e.say;r.listen=e.listen;r.new_phrases=e.say.concat(e.listen);(c.carry[n]||[]).forEach(id=>{if(P[id]&&!(c.cut[n]||[]).includes(id))P[id].day=n})}
  if(c.now&&c.now.ids&&c.now.ids.length){const r=d.days[29];r.say=c.now.ids.filter(x=>SAYS164b.has(x));r.listen=c.now.ids.filter(x=>!SAYS164b.has(x));r.new_phrases=c.now.ids.slice();c.now.ids.forEach(id=>{if(P[id])P[id].day=30})}}
function capCp164b(){try{if(typeof window.HZnewCap164==="function"){const x=window.HZnewCap164("cp");if(x&&isFinite(x.cap))return x}}catch(_){}return null}
function seenToday164b(){const T=T164b();let n=0;try{const s=T.S().seen,t=day164b();for(const k in s)if(s[k]===t)n++}catch(_){}return n}
function decide164b(n){const T=T164b();if(!T||!orig164b()||!(n>=2&&n<=30))return false;const c=cpS164b();if(c.dec[n])return false;
  let R=null;try{R=T.DR(n)}catch(_){}if(!R||R.done)return false;const k=capCp164b();if(!k)return false;
  let seen={};try{seen=T.S().seen||{}}catch(_){}const e=eff164b(n),plan=e.say.concat(e.listen).filter(id=>!seen[id]);
  if(!(k.frac<1))return false;   /* only when the review pile is high; a normal day is never cut */
  const budget=Math.max(0,k.cap-seenToday164b());c.dec[n]=day164b();
  if(plan.length>budget){const cut=plan.slice(budget);c.cut[n]=(c.cut[n]||[]).concat(cut);
    if(n<30)c.carry[n+1]=cut.concat((c.carry[n+1]||[]).filter(x=>cut.indexOf(x)<0));else c.post=c.post.concat(cut.filter(x=>c.post.indexOf(x)<0));LOG164b.cut=(LOG164b.cut||0)+cut.length}
  apply164b();try{save()}catch(_){}return true}
/* pure check of the rule over the whole course: with a fixed cap and one course day per calendar day, how many phrases each day brings */
function sim164b(cap){orig164b();const carry={},out=[];let post=[],total=0;for(let n=2;n<=30;n++){const o=ORIG164b[n-1],plan=(carry[n]||[]).concat(o.say,o.listen);total+=o.say.length+o.listen.length;
  const keep=plan.slice(0,cap),cut=plan.slice(cap);out.push(keep.length);if(n<30)carry[n+1]=cut;else post=cut}
  return {days:out,post:post.length,total,kept:out.reduce((a,b)=>a+b,0)}}
function calm164b(root){const T=T164b();if(!T)return;const CP=T.CP;if(!CP||root.querySelector(".calm164b"))return;const cut=(cpS164b().cut[CP.day]||[]).length;
  if(!cut||!(CP.scr==="home"||(CP.scr==="step"&&CP.step==="frases"&&CP.ph==="cards")))return;
  const d=document.createElement("div");d.className="small calm164b";d.innerHTML=`<span lang="es">Hoy, menos frases nuevas: primero el repaso.</span> <span class="en154">Fewer new phrases today: review first.</span>`;
  const w=root.querySelector(".win");if(w)w.insertAdjacentElement("afterbegin",d)}
function post164b(){const T=T164b(),c=cpS164b();if(!T||!c.post.length)return;const k=capCp164b(),n=Math.max(1,k?k.cap:6),ids=c.post.slice(0,n);
  c.post=c.post.slice(n);c.now={d:day164b(),ids};apply164b();try{save()}catch(_){}try{T.openStep(30,"frases")}catch(_){}}
try{orig164b();apply164b()}catch(e){window.HZ164berr=String(e&&e.stack||e)}

/* ---------- 12: señorita Rina and Tía Tachi live in Florida: their Escucha / Árbol are video calls on Emily's phone ---------- */
const CALL164b={rina:["La señorita Rina","Miss Rina"],tachi:["Tía Tachi","Aunt Tachi"]};
function famWho164b(n,s){if(s!=="escucha"&&s!=="arbol")return null;try{const d=window.HZmi124,r=d&&d.days[n-1];if(!r||r.week===4)return null;const T=T164b(),t=T&&T.treeOf(n);if(!t)return null;
  const c={};t.questions.forEach(q=>c[q.who]=(c[q.who]||0)+1);
  /* the card names who really speaks on the screen it opens. Escucha (Día 1 Parte 2 has only listen-only phrases, no family line)
     counts the speakers of its own lines; with no Rina or Tachi line there is no call card. */
  if(s==="escucha"&&typeof T.escuchaLines==="function"){for(const k in c)delete c[k];T.escuchaLines(n).forEach(l=>{if(l&&l.es&&l.who&&l.who!=="you"&&l.who!=="hear")c[l.who]=(c[l.who]||0)+1});if(!Object.keys(c).length)return null}
  const mw=Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||"rina";return CALL164b[mw]?mw:null}catch(_){return null}}
/* «Comida y mesa» (t06: «¿Quieres más?») puts Rina at the table. She lives in Florida, so that talk is framed as her visit to
   Cartagena (never as living with Baye); every other Rina / Tachi talk stays a video call. */
const visit164b=t=>!!(t&&(t.id==="t06"||/\bmesa\b/i.test(String(t.title||""))));
function call164b(n,s,who){const T=T164b();if(!T)return;let v=false;try{v=visit164b(T.treeOf(n))}catch(_){}callCard164b(who,()=>{try{T.openStep(n,s)}catch(_){}},n,v)}
/* the one family video-call path. La Campaña's Escucha / Árbol (here) and the family talk from the map or Hoy both open this
   card: Emily hands you her phone, «Contestar» opens the talk. Rina and Tachi call from Florida; Baye and Tari are not placed anywhere. */
const CALLW164b={rina:["La señorita Rina","Miss Rina","ella","her",1],tachi:["Tía Tachi","Aunt Tachi","la tía","her",1],baye:["Baye","Baye","él","him",0],tari:["Tari","Tari","él","him",0]};
function callCard164b(who,open,n,visit){const W=CALLW164b[who]||CALLW164b.rina;const [es,en,a1,a2,fl]=W;const vz=!!(visit&&fl);
  const draw=()=>{const v=V164b();v.innerHTML=vz?`<div class="stack e108" id="call164b" data-who="${E164b(who)}" data-visit167="1"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🏠 Visita${n?" · Día "+(+n):""}</h1><button class="btn sm" id="cb164b" data-back aria-label="Volver · Back">◀ Volver</button></div>
   <div class="win stack hz-nogl" style="text-align:center"><div style="font-size:44px" aria-hidden="true">🏠</div><div class="pix" style="font-size:15px" lang="es">${E164b(es)} está de visita en Cartagena.</div>
   <div class="small" lang="es">Hoy almuerza con ustedes en la casa de la familia. Siéntate a la mesa y habla con ${a1}.</div><div class="en154">${E164b(en)} is visiting Cartagena from Florida. Today she has lunch with you at the family house. Sit down and talk with ${a2}.</div>
   <button class="btn gold wide" id="ca164b">🍽 A la mesa</button></div></div>`
   :`<div class="stack e108" id="call164b" data-who="${E164b(who)}"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📱 Videollamada${n?" · Día "+(+n):""}</h1><button class="btn sm" id="cb164b" data-back aria-label="Volver · Back">◀ Volver</button></div>
   <div class="win stack hz-nogl" style="text-align:center"><div style="font-size:44px" aria-hidden="true">📱</div><div class="pix" style="font-size:15px" lang="es">${E164b(es)} te llama${fl?" desde la Florida":""}.</div>
   <div class="small" lang="es">Emily te pasa el celular. Contesta y habla con ${a1}.</div><div class="en154">Emily hands you her phone: ${E164b(en)} is video-calling${fl?" from Florida":""}. Answer and talk with ${a2}.</div>
   <button class="btn gold wide" id="ca164b">📞 Contestar</button></div></div>`;
    const a=document.getElementById("ca164b");a.onclick=()=>{try{open()}catch(_){}};document.getElementById("cb164b").onclick=()=>{try{toWorld()}catch(_){}};setTimeout(()=>focus164b(a),0)};
  try{if(typeof openScreen==="function")openScreen(draw);else draw()}catch(_){draw()}}
document.addEventListener("click",e=>{try{const b=e.target&&e.target.closest&&e.target.closest("#cpRoot [data-cp=go]");if(!b)return;const T=T164b();if(!T)return;const n=T.CP.day,s=b.dataset.v,w=famWho164b(n,s);if(!w)return;
  e.preventDefault();e.stopImmediatePropagation();call164b(n,s,w)}catch(_){}},true);
/* a «Comida y mesa» day reads «🏠 visita» (señorita Rina visits), not «videollamada» */
const vl164b=n=>{let v=false;try{const T=T164b();v=!!(T&&visit164b(T.treeOf(n)))}catch(_){}return v?["🏠 visita","A la mesa","visit"]:["videollamada","Contestar","video call"]};
function callLbl164b(root){const T=T164b();if(!T)return;const CP=T.CP;if(!CP)return;const VL=vl164b(CP.day);
  const fix=(el,rx,to)=>{if(!el)return;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode()))if(rx.test(x.nodeValue))x.nodeValue=x.nodeValue.replace(rx,to)};
  root.querySelectorAll(".cpStep").forEach(row=>{const b=row.querySelector("[data-cp=open]");if(b&&famWho164b(CP.day,b.dataset.v))fix(row.querySelector(".pl"),/📍 .*$/,VL[0])});
  root.querySelectorAll("[data-cp=go]").forEach(g=>{if(!famWho164b(CP.day,g.dataset.v))return;fix(g,/te llevo \(X\)/,VL[0]+" (X)");fix(g,/🧭 Vamos \(X\)/,VL[1]+" (X)")});
  if(CP.scr==="between"&&CP.nx&&famWho164b(CP.day,CP.nx))root.querySelectorAll(".small").forEach(d=>fix(d,/📍 [^·]*$/,VL[0]+" "))}
try{const st1=window.HZstep;if(st1&&!st1.__c164b){const w=function(){const r=st1.apply(this,arguments);try{const T=T164b(),p=T&&T.pending();if(r&&r.k==="cp124"&&p&&famWho164b(p.n,p.s)){const VL=vl164b(p.n);r.es=r.es.replace(/ · [^·]*$/," · "+VL[0]);r.en=String(r.en||"").replace(" · walk there"," · "+VL[2])}}catch(_){}return r};
    Object.keys(st1).forEach(k=>{w[k]=st1[k]});w.__c164b=1;window.HZstep=w}
  const nx1=window.HZnext;if(nx1&&!nx1.__c164b){const w=function(){try{const T=T164b(),p=T&&T.pending();const f=p&&famWho164b(p.n,p.s);if(f&&!done30_164b()){call164b(p.n,p.s,f);return}}catch(_){}return nx1.apply(this,arguments)};
    Object.keys(nx1).forEach(k=>{w[k]=nx1[k]});w.__c164b=1;window.HZnext=w}}catch(_){}

/* ---------- the pass after every render ---------- */
let busy164b=false;
function pass164b(){if(busy164b)return;busy164b=true;try{
  const fl=flow164b();sentinel164b(fl);if(fl)stray164b();
  const v=V164b();const cp=v&&v.querySelector("#cpRoot");
  if(cp&&!cp.dataset.p164b){cp.dataset.p164b="1";shown164b=now164b();
    try{const T=T164b();if(T){decide164b(T.curDay());if(T.CP&&T.CP.scr==="home")decide164b(T.CP.day)}}catch(_){}
    if(resume164b())return;if(escucha164b())return;if(aja164b())return;if(fwBetween164b())return;
    const c=v.querySelector("#cpRoot");if(!c)return;escFocus164b(c);cards164b(c);miss164b(c);home30_164b(c);calm164b(c);callLbl164b(c)}
  if(v&&!cp){enc164b();fade164b()}
}catch(e){window.HZ164berr=String(e&&e.stack||e)}finally{busy164b=false}}
function start164b(){const v=V164b();if(!v)return setTimeout(start164b,300);new MutationObserver(pass164b).observe(v,{childList:true,subtree:true});
  try{new MutationObserver(()=>{if(flow164b())stray164b()}).observe(document.body,{childList:true})}catch(_){}pass164b()}
start164b();setInterval(()=>{try{sentinel164b(flow164b())}catch(_){}try{const T=T164b();if(T)decide164b(T.curDay())}catch(_){}},1000);
window.HZ164b={log:LOG164b,why:why164b,aja:ajaKey164b,cov:cov164b,known:known164b,perm:perm164b,h:h164b,fw:fwToday164b,W:W164b,D1:D1_164b,items:items164b,snap:SNAP164b,decide:decide164b,eff:eff164b,sim:sim164b,cp:cpS164b,apply:apply164b,famWho:famWho164b,call:call164b,callCard:callCard164b,callers:Object.keys(CALLW164b),mute:MUTE164b,muteX:MUTEX164b,muted:MUTED164b};
})();
