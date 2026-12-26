/* Método Parche: 🗺 La Campaña (id "campana", prefix "cp:"). The main story mode: a personal 30-day course in Costeño Spanish
   for real talk with Emily's family, woven into the Cartagena world.
   Data: window.HZmi124 (data/mi_espanol.json, injected by tools/fx124camp.js). Audio: recorded lines only (HZvm88 / VMAP + HZplaySeq).
   The spine: HZstep / HZnext (X, the #obj72 pill) follow today's campaign day. Each step walks you to a real place or person on the map
   (Casa de la familia for Rina, Tía Tachi, Primo Camilo, Emily, Fredo; week 4 «El viaje a Italia» from the Muelle de la Bodeguita).
   Arriving there (talkTo / enterBuilding) opens that step. When today's steps are done, HZnext/HZstep fall back to the original.
   A day: 🔁 Repaso (day 2+, only when something is due) · 🎧 Escucha · 🎯 Frases nuevas (days 1-3: cards before Escucha) · 👂 Oído y yo (week 1)
          · 🌳 Árbol · 📖 Tu historia · 📞 Llamada (day 3+) · 🥂 Italia finale (days 28-30) · 💌 Tarjeta de Emily · 🎯 Misión real (weekly),
          then 📋 Informe del día. From day 21: 🎖 Revista antes del viaje (opt-in readiness check, never forced).
   At most 8 new phrases to SAY a day (days[].say); the rest are listen/recognize-only (days[].listen, shown in Escucha, reviewed in Repaso).
   Checks are Spanish-first (the family's voiced question or a Spanish situation; English only after the pick or with 👆/Y).
   Production (say aloud + self-rate) has its own memory card «cpa:<id>»; «🟡 Más o menos» is a helped success (FSRS Hard), never a lapse.
   Events: HZbus "camp125" {day,step,done} when a step or day is done (the HUD chip updates at once).
   Inside: 🗺 Mapa de Charla, 📖 story bank, 🛟 rescue kit, 📻 Radio Familia.
   🌀 Giro de la semana on days 8-27 (step keys gbarrio / gmesa / gensayo, one kind of fun per week),
   «🔭 Mañana: …» on the day recap (shown before the reward toasts), 🎯 Misión real first among the optional steps with a Spanish-first
   «⏳ Todavía no / ✅ Lo hice» report (✅ = a 🖼 photo in El Director's Álbum), and .recent() / .album() / .tomorrow() for El Director.
   Rules: no typing, no word tiles, no mic, no device TTS, no timers, Spanish-only options. A miss may cost an in-game stake (a ❤ in
   La mesa llena, a prize not won), never learning progress, earned items, rank or FP.
   Globals for other systems: HZcampana124() opens it; HZcampana124.today(), .due(lim) (queued misses first, then FSRS R<0.9, worst first),
   .queue(id) (bring a phrase back in tomorrow's Repaso), .words(), .met(id), .revista() (opens 🎖 Revista).
   Hook: window.HZcampana122 (also window.HZp122_campana_test). */
(function(){
"use strict";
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
/* ---------- config ---------- */
const RINA={es:"señorita Rina",label:"Señorita Rina",en:"Miss Rina"};   /* Rina is «señorita», never «señora»; Spanish lines that still say «señora Rina» follow it */
const NORM=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[¿?¡!.,;:«»"()]/g," ").replace(/\s+/g," ").trim();
const TD=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const DAYMS=864e5;
const E=t=>{try{return esc(t)}catch(_){return String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}};
const D=()=>window.HZmi124||null;
const VM=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const has=t=>!!(t&&String(t).indexOf("[")<0&&VM()[String(t).trim()]);   /* a line with an open slot is never played */
const play=lines=>{lines=(lines||[]).filter(has);if(!lines.length||!window.HZplaySeq)return false;try{return window.HZplaySeq(lines)!==false}catch(_){return false}};

/* ---------- «Mis datos»: the slots [ciudad] [santo] [número] [nombre]... never reach the screen ---------- */
/* st.p122.me = {city,momName,saint,siblings} (all empty by default). Values come from short lists (no typing). */
const CITIES=[{k:"florida",es:"Florida",en:"Florida",us:1},{k:"georgia",es:"Georgia",en:"Georgia",us:1},{k:"texas",es:"Texas",en:"Texas",us:1},{k:"italia",es:"Italia",en:"Italy",us:0},{k:"otra",es:"otra ciudad",en:"somewhere else",none:1}];
const SAINTS=[{k:"nicolas",es:"San Nicolás",en:"St. Nicholas"},{k:"jorge",es:"San Jorge",en:"St. George"},{k:"miguel",es:"San Miguel Arcángel",en:"Archangel Michael"},{k:"juanb",es:"San Juan Bautista",en:"St. John the Baptist"},
 {k:"pedro",es:"San Pedro",en:"St. Peter"},{k:"pablo",es:"San Pablo",en:"St. Paul"},{k:"elias",es:"San Elías",en:"St. Elijah"},{k:"demetrio",es:"San Demetrio",en:"St. Demetrius"},
 {k:"paraskevi",es:"Santa Paraskevi",en:"St. Paraskevi"},{k:"catalina",es:"Santa Catalina",en:"St. Catherine"},{k:"otro",es:"otro santo",en:"another saint",none:1}];
const SIBS=[{k:"2",es:"dos",en:"two"},{k:"3",es:"tres",en:"three"},{k:"4",es:"cuatro",en:"four"},{k:"5",es:"cinco",en:"five"},{k:"otro",es:"otro número",en:"another number",none:1}];
const ME=()=>{try{st.p122=st.p122||{};const m=st.p122.me=st.p122.me||{};["city","momName","saint","siblings"].forEach(k=>{if(typeof m[k]!=="string")m[k]=""});return m}catch(_){return {city:"",momName:"",saint:"",siblings:""}}};
const ESSLOT={"nombre":1,"ciudad":1,"lugar":1,"tiempo":1,"número":1,"santo":1,"palabra":1,"mes":1,"religión":1,"dónde/cómo":1};
/* neutral versions of a sentence whose slot is empty (key: the exact sentence in the data; value may hold another slot) */
const OV={
 "Vivo en [ciudad].":"Vivo en los Estados Unidos.","I live in [city].":"I live in the United States.",
 "En [ciudad].":"En los Estados Unidos.","In [city].":"In the United States.",
 "Mi familia vive en [ciudad], en Estados Unidos.":"Mi familia vive en Estados Unidos.","My family lives in [city], in the States.":"My family lives in the States.",
 "Tengo [número] hermanos.":"Tengo hermanos.","I have [number] siblings.":"I have siblings.","I have [number] brothers and sisters.":"I have brothers and sisters.",
 "Mi mamá se llama [nombre] y tengo [número] hermanos.":"Tengo [número] hermanos.","My mom's name is [name] and I have [number] siblings.":"I have [number] siblings.",
 "Sí, tengo [número].":"Sí, tengo varios.","Yes, I have [number].":"Yes, I have a few.",
 "Hola, soy [nombre].":"Hola.","Hi, I'm [name].":"Hi.","Mucho gusto, soy [nombre].":"Mucho gusto.","Nice to meet you, I'm [name].":"Nice to meet you.",
 "Hola, señora Rina, habla [nombre].":"Hola, señora Rina.","Hi, Ms. Rina, it's [name].":"Hi, Ms. Rina.",
 "Aló, señora Rina, habla [nombre].":"Aló, señora Rina.","Hello, Ms. Rina, it's [name].":"Hello, Ms. Rina.",
 /* data/mi_espanol.json now says «señorita Rina» itself */
 "Hola, señorita Rina, habla [nombre].":"Hola, señorita Rina.","Aló, señorita Rina, habla [nombre].":"Aló, señorita Rina.",
 "Conocí a Emily en [lugar].":"Conocí a Emily.","I met Emily [where].":"I met Emily.","Conocí a Emily en [lugar], hace [tiempo].":"Conocí a Emily.","I met Emily [where], [time] ago.":"I met Emily.",
 "La conocí en [lugar]...":"La conocí...","I met her [where]...":"I met her...",
 "Llevamos [tiempo].":"Llevamos un buen tiempo.","It's been [time].":"It's been a good while.",
 "Emily y yo llevamos [tiempo] juntos.":"Emily y yo llevamos tiempo juntos.","Emily and I have been together for [time].":"Emily and I have been together a while.",
 "Nos conocimos [dónde/cómo].":"Nos conocimos.","We met [where/how].":"We met.",
 "No, ellos son [religión].":"No, ellos no.","No, they're [religion].":"No, they're not.",
 "De pronto en [mes].":"De pronto más adelante.","Maybe in [month].":"Maybe later on.",
 "Tengo un ícono de [santo].":"Tengo un ícono.","I have an icon of [saint].":"I have an icon.",
 "¿Cómo se dice [palabra]?":"¿Cómo se dice eso?","How do you say [word]?":"How do you say that?",
 "¿Qué significa [palabra]?":"¿Qué significa eso?","What does [word] mean?":"What does that mean?",
 "En inglés es [palabra].":"En inglés es «house».","In English it's [word].":"In English it's “house”."};
const OV1={"Mi santo patrón es [santo].":"Tengo un santo patrón.","My patron saint is [saint].":"I have a patron saint."};   /* only when the text would be empty otherwise */
function slotVal(k,lang,sent){const m=ME(),en=lang==="en";
  if(/^(ciudad|city)$/.test(k)){const c=CITIES.find(x=>x.es===m.city);return c&&!c.none?(en?c.en:c.es):null}
  if(/^(santo|saint)$/.test(k)){const c=SAINTS.find(x=>x.es===m.saint);return c&&!c.none?(en?c.en:c.es):null}
  if(/^(número|number)$/.test(k)){const c=SIBS.find(x=>x.es===m.siblings);return c&&!c.none?(en?c.en:c.es):null}
  if(/^(nombre|name)$/.test(k))return /mamá|mom/i.test(sent)&&m.momName?m.momName:null;
  return null}
function resolveSlots(s,lang){let r=s.replace(/\[([^\]]+)\]/g,(all,k)=>{const v=slotVal(k.toLowerCase(),lang,s);return v==null?all:v});
  const c=CITIES.find(x=>x.es===ME().city);if(c&&c.us===0&&r!==s)r=r.replace(/,\s*en Estados Unidos/,"").replace(/,\s*in the States/,"");return r}
function fillSent(s,lang,d){s=s.trim();if(!s||s.indexOf("[")<0)return s;const r=resolveSlots(s,lang);if(r.indexOf("[")<0)return r;
  if((d||0)>3)return "";const o=OV[s];return o!=null?fillSent(o,lang,(d||0)+1):""}
function fillText(t){t=String(t||"");if(t.indexOf("[")<0)return t;
  const k=(t.match(/\[([^\]]+)\]/)||[])[1]||"",lang=ESSLOT[k.toLowerCase()]?"es":"en";
  const S=t.replace(/Ms\./g,"Ms\u0001").split(/(?<=[.!?])\s+/).map(x=>x.replace(/\u0001/g,"."));
  let parts=S.map(x=>fillSent(x,lang)).filter(Boolean);
  if(!parts.length)parts=S.map(x=>OV1[x.trim()]!=null?fillSent(OV1[x.trim()],lang):"").filter(Boolean);
  return parts.join(" ")}
const disp=t=>fillText(t).replace(/señora Rina/g,RINA.es).replace(/Ms\. Rina/g,RINA.en);
const blank=t=>!disp(t).trim();
let RS154=(Date.now()^0x9e3779b9)>>>0;const rnd154=()=>{RS154^=RS154<<13;RS154>>>=0;RS154^=RS154>>>17;RS154^=RS154<<5;RS154>>>=0;return RS154/4294967296};   /* own tiny PRNG */
const sh=a=>a.map(x=>[rnd154(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const uniq=a=>a.filter((x,i)=>a.indexOf(x)===i);
const clean=es=>String(es||"").replace(/\s*\([^)]*\)\s*/g," ").replace(/\s+/g," ").trim();
const stage=es=>(String(es||"").match(/\(([^)]*)\)/g)||[]).map(x=>x.slice(1,-1)).join(" · ");
const isNar=es=>/^\s*\(/.test(es||"");

/* ---------- people: existing map characters and portraits ---------- */
const WHO={
 rina:{es:RINA.label,npc:null,b:"ct_casa",pic:null,emo:"👩🏽"},
 tachi:{es:"Tía Tachi",npc:"lee",pic:null,emo:"👩🏽‍🦱",bg:"#7a3b5e"},          /* own painted portraits: the map NPCs' faces belong to other characters */
 cousins:{es:"Los primos",npc:"vega",pic:null,emo:"🧑🏽",emo2:"👧🏽",bg:"#2f6b73"},
 baye:{es:"Baye",npc:"okafor",pic:"p_okafor",emo:"👨🏽"},
 emily:{es:"Emily",npc:"boone",pic:"p_boone",emo:"👩🏽"},
 fredo:{es:"Fredo",npc:"torres",pic:"p_torres",emo:"🧑🏽"},
 tari:{es:"Tari",npc:null,pic:null,emo:"🎖"},
 you:{es:"Tú",npc:null,pic:null,emo:"🙂"}};
const usted=w=>w==="rina"||w==="baye"||w==="tachi";
function face(w,s){s=s||44;const p=WHO[w]||(w&&w!=="you"?{emo:"🧑🏽",bg:"#5a4632"}:WHO.you);let src=null;   /* a barrio speaker (vendor, waiter) gets a neutral face, not the player's */try{src=p.pic&&window.PIXART&&window.PIXART[p.pic]}catch(_){}
  if(src)return `<img class="cpFace" alt="" src="${src}" width="${s}" height="${s}" style="width:${s}px;height:${s}px">`;
  const bg=p.bg?`background:${p.bg};`:"";
  if(p.emo2)return `<span class="cpFace cpEmo cpDuo" style="${bg}width:${s}px;height:${s}px"><span style="font-size:${Math.round(s*.46)}px">${p.emo}</span><span style="font-size:${Math.round(s*.46)}px;margin-left:-${Math.round(s*.12)}px">${p.emo2}</span></span>`;
  return `<span class="cpFace cpEmo" style="${bg}width:${s}px;height:${s}px;font-size:${Math.round(s*.6)}px">${p.emo}</span>`}
const whoName=w=>(WHO[w]||{es:w}).es;
const pl=w=>w==="cousins";   /* «Los primos» take a plural verb */

/* ---------- weeks: name, setting, art ---------- */
const WK={
 1:{es:"Oído y yo",en:"Ear and me",set:"La señora Rina vino de Florida a la Casa de la familia",sen:"Rina is visiting from Florida, at the family house",art:"casa"},
 2:{es:"Devuelve la pregunta",en:"Ask it back",set:"Tía Tachi y los primos llegan de Florida; Rina llama desde allá",sen:"Tachi and the cousins visit from Florida; Rina calls from there",art:"florida"},
 3:{es:"Ayer y mañana",en:"Yesterday and tomorrow",set:"Planes y llamadas: Baye llama desde el Líbano",sen:"Plans and calls: Baye calls from Lebanon",art:"llamada"},
 4:{es:"Italia",en:"Italy",set:"El viaje a Italia: Florencia con Tari y Emily; Baye, por videollamada",sen:"The trip to Italy: Florence with Tari and Emily; Baye on video calls",art:"italia"}};
function artOf(n){const w=weekOf(n);if(w<4)return WK[w].art;if(n===22)return "aero";if(n<=25)return "florencia";if(n===28)return "llamada";return "mesa"}
const ART_LBL={casa:"🏠 Casa de la familia",florida:"🌴 Florida",llamada:"📞 Llamada en familia",aero:"✈ Aeropuerto",florencia:"⛪ Florencia",mesa:"📱 Videollamada desde Florencia"};

/* ---------- data access ---------- */
let PBY=null,PNORM=null;
function idx(){const d=D();if(!d)return;if(PBY&&PBY.__d===d)return;PBY={__d:d};PNORM={};d.phrases.forEach(p=>{PBY[p.id]=p;PNORM[NORM(p.es)]=p.id;if(p.who==="baye"&&!SITPH[p.es])SITPH[p.es]=BSIT[p.es]||BSIT[p.fn]||BSIT._})}   /* a line said to Baye gets a video-call moment */
const ph=id=>{idx();return PBY&&PBY[id]||null};
const pidOf=es=>{idx();return PNORM&&PNORM[NORM(clean(es))]||null};
const dayRec=n=>{const d=D();return d&&d.days[n-1]||null};
const weekOf=n=>{const r=dayRec(n);return r?r.week:Math.min(4,Math.ceil(n/7))};
const treeBy=id=>(D()&&D().trees||[]).find(t=>t.id===id)||null;
/* a day's phrases without the ones that have nothing neutral to say while their slot is empty («Mi mamá se llama …»).
   NP = the day's phrases to SAY (days[].say, at most 8); LP = the rest, listen/recognize-only (Escucha + Repaso, never production). */
const okP=id=>ph(id)&&!blank(ph(id).es);
/* a wrong option may not be the answer with a few words more or less («¿Todo bien?» / «¿Todo bien, mi amor?», «Nos vemos.» / «¡Nos vemos en la Florida!»): both would be right */
const nearP=(a,b)=>{const x=" "+NORM(disp(a))+" ",y=" "+NORM(disp(b))+" ";return x===y||(x.trim()!==""&&y.trim()!==""&&(x.includes(y)||y.includes(x)))};
/* Day 1 is two sittings. Parte 1 = 11 new phrases (the «repeat / slower» family + hello), Parte 2 = the other 10. Nothing is dropped.
   Parte 2 opens only in a LATER session (SESS152 changes with every page load), first thing, before Day 2; Day 2 stays locked behind it.
   partOf(1): 1 = Parte 1 · 2 = Parte 2 open · 3 = Parte 2 waits for the next launch · 0 = both done (whole day) · and 0 for every other day. */
const D1P1=["p001","p002","p003","p004","p005","p006","p008","p009","p010","p011","p012"];
let SESS152=String(Date.now());
function partOf(n){if(n!==1)return 0;const R=DR(1);if(R.done)return 0;if(!R.p1)return 1;return R.p1s===SESS152?3:2}
const inPart=(n,id)=>{const p=partOf(n);return p===0||(p===1?D1P1.indexOf(id)>=0:D1P1.indexOf(id)<0)};
const dayTag=n=>{const p=partOf(n);return p?" · Parte "+(p===1?1:2):""};
const dayTagEn=n=>{const p=partOf(n);return p?" · Part "+(p===1?1:2):""};
const NP=n=>{const r=dayRec(n);return r?(r.say||r.new_phrases||[]).filter(okP).filter(id=>inPart(n,id)):[]};
const LP=n=>{const r=dayRec(n);if(!r)return [];const s=r.say||r.new_phrases||[];return (r.listen||(r.new_phrases||[]).filter(id=>s.indexOf(id)<0)).filter(okP).filter(id=>inPart(n,id))};
const isSay=id=>{const p=ph(id),r=p&&dayRec(p.day);return !!(r&&(r.say||r.new_phrases||[]).indexOf(id)>=0)};
/* teach in batches of 5-6, each with its own short check; the day's total stays the same */
function batches(n){const a=NP(n),k=Math.max(1,Math.ceil(a.length/6)),base=Math.floor(a.length/k),extra=a.length%k,out=[];let p=0;
  for(let i=0;i<k;i++){const m=base+(i<extra?1:0);out.push(a.slice(p,p+m));p+=m}return out.filter(b=>b.length)}
const batchIds=()=>(CP.bs&&CP.bs[CP.bi])||[];
const Lph=p=>p?({1:1,2:1,3:2,4:3,5:4})[p.stage]||2:2;

/* ---------- state ---------- */
function S(){st.p122=st.p122||{};const c=st.p122.campana=st.p122.campana||{};
  c.d0=c.d0||"";c.days=c.days||{};c.seen=c.seen||{};c.own=c.own||{};c.ok=c.ok||{};c.tr=c.tr||{};c.sto=c.sto||{};c.res=c.res||0;c.kit=c.kit||{};c.mis=c.mis||{};
  c.queue=c.queue||{};c.tq=c.tq||[];return c}
const DR=n=>{const c=S();const R=c.days[n]=c.days[n]||{st:{},sown:[]};R.log=R.log||[];R.res=R.res||0;return R};
const startCourse=()=>{const c=S();if(!c.d0){c.d0=TD();try{save()}catch(_){}}};   /* day 1 = the day you first open a step, not the day the game loaded */
const calDay=()=>{const c=S();if(!c.d0)return 1;return Math.max(1,Math.floor((Date.parse(TD())-Date.parse(c.d0))/DAYMS)+1)};
const maxDone=()=>{const c=S();let m=0;for(const k in c.days)if(c.days[k].done)m=Math.max(m,+k);return m};
const playMax=()=>Math.min(30,maxDone()+1);
const curDay=()=>Math.max(1,Math.min(30,calDay(),playMax()));
const silent=n=>n<=3;            /* days 1-3: listen-only (silent period) */
const sayAloud=n=>n>=4;

/* ---------- stories ---------- */
/* days[].story is a schedule like "s01:7, s06:7" or "s04:25" (short or full version). Each story runs three times:
   intro (short), retell (short) and the full version. A day with no story has no 📖 step (no silent fallback any more). */
const verOf=n=>n>=25?"day25":"day7";
function storySched(n){const r=dayRec(n),d=D();if(!r||!d||!r.story)return [];
  if(r.story==="any"){const R=DR(n);if(!R.anyStory){R.anyStory=d.stories.map(s=>[storyProg(s.id).ok,s.id]).sort((a,b)=>a[0]-b[0])[0][1];try{save()}catch(_){}}return [{id:R.anyStory,ver:"day25"}]}
  return String(r.story).split(",").map(s=>s.trim()).filter(Boolean).map(x=>{const m=x.split(":");return {id:m[0],ver:m[1]==="25"?"day25":m[1]==="7"?"day7":verOf(n)}}).filter(x=>d.stories.some(s=>s.id===x.id))}
const storiesOf=n=>storySched(n).map(x=>x.id);
function storyProg(sid){const c=S(),s=c.sto[sid]||{},d=D(),so=d&&d.stories.find(x=>x.id===sid);let ok=0,tot=0;
  ["day7","day25"].forEach(v=>{const L=so?so[v].es.length:5;const m=s[v]||{};for(let i=0;i<L;i++){if(so&&blank(so[v].es[i]))continue;tot++;if(m[i]===2)ok++}});return {ok,tot}}
const nextVis=(es,i)=>{while(i<es.length&&blank(es[i]))i++;return i};

/* ---------- trees ---------- */
const DINNER=["t01","t06","t05","t04","t03","t08","t09","t07","t02","t10"];
function treeOf(n){const r=dayRec(n);if(!r)return null;
  if(r.tree==="all"){const qs=[];DINNER.forEach((id,k)=>{const t=treeBy(id);if(!t)return;const i=k%t.questions.length;qs.push(Object.assign({},t.questions[i],{_t:id,_i:i}))});
    const t1=treeBy("t10")||treeBy("t01");return {id:"t00",title:"La charla completa (the whole family talk)",questions:qs,ask_back:(treeBy("t01")||{}).ask_back||[],curveballs:(t1?t1.curveballs:[]).map(c=>Object.assign({},c,{_t:t1.id})),rescue:[],all:true}}
  const t=treeBy(r.tree);if(!t)return null;
  return Object.assign({},t,{questions:t.questions.map((q,i)=>Object.assign({},q,{_t:t.id,_i:i})),curveballs:t.curveballs.map(c=>Object.assign({},c,{_t:t.id}))})}
function mainWho(t){const c={};(t?t.questions:[]).forEach(q=>c[q.who]=(c[q.who]||0)+1);return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||"rina"}
let ALLANS=null;
function allAns(){if(ALLANS)return ALLANS;ALLANS=[];(D()?D().trees:[]).forEach(t=>t.questions.forEach(q=>q.answers.forEach(a=>{const es=clean(a.es);if(es)ALLANS.push({t:t.id,es,en:a.en})})));return ALLANS}
/* honest distractors: wrong options come from the SAME tree first (its other questions' answers and its curveball moves),
   so a right pick means he understood this question, not that he spotted the off-topic option. Other trees only fill the gap. */
function distract(right,tid,n,qi){n=n||2;const bad=new Set(right.map(NORM)),t=tid&&treeBy(tid),same=[];
  if(t){t.questions.forEach((q,i)=>{if(i===qi)return;q.answers.forEach(a=>{const es=clean(a.es);if(es)same.push({es,en:a.en})})});
    t.curveballs.forEach(c=>{const es=clean(c.move.es);if(es)same.push({es,en:c.move.en})})}
  const uq=a=>a.filter(x=>!bad.has(NORM(x.es))).filter((x,i,arr)=>arr.findIndex(y=>NORM(y.es)===NORM(x.es))===i);
  const a1=uq(sh(same)).slice(0,n);if(a1.length>=n)return a1;
  a1.forEach(x=>bad.add(NORM(x.es)));return a1.concat(uq(sh(allAns().filter(a=>a.t!==tid))).slice(0,n-a1.length))}
/* a reply whose phrase is taught on a later day is input only: pick it, but no «Dilo en voz alta» yet */
const laterDay152=(es,n)=>{const id=pidOf(es),p=id&&ph(id);return !!(p&&p.day>n)};
/* HZcampana124.words() is an ARRAY of the Spanish texts of the phrases met so far (not a word map), so the known words are built from it.
   A reply with under 80% known words is input only: no «Dilo en voz alta» gate. */
let KW152=null,KWN152=-1;
const WORDRE152=/[a-záéíóúüñ]+/g;
function knownWords152(){const c=S(),k=Object.keys(c.seen),sig=k.length;if(KW152&&KWN152===sig)return KW152;
  const w=window.HZcampana124&&window.HZcampana124.words&&window.HZcampana124.words();if(!w)return null;
  KW152=new Set();w.forEach(t=>((disp(t)||"").toLowerCase().match(WORDRE152)||[]).forEach(x=>KW152.add(x)));KWN152=sig;return KW152}
const later=(es,n)=>{if(laterDay152(es,n))return true;const W=knownWords152();if(!W)return false;
  const w=(clean(es).toLowerCase().match(WORDRE152)||[]);return w.length>0&&w.filter(x=>W.has(x)).length/w.length<0.8};
function mkOpts(ok,wrong){return sh([Object.assign({ok:true},ok),...wrong.map(w=>Object.assign({ok:false},w))])}

function qTurn(q,n,tag){const a=q.answers[(n+(q._i||0))%q.answers.length];const right={es:clean(a.es),en:a.en,st:stage(a.es)};
  const id=pidOf(a.es)||(q._t+"."+(q._i||0));
  return {kind:"q",who:q.who,es:isNar(q.es)?"":q.es,en:q.en,nar:isNar(q.es)?stage(q.es):"",right,opts:mkOpts(right,distract(q.answers.map(x=>clean(x.es)),q._t,2,q._i)),
    id,t:q._t,qi:q._i,L:Math.min(5,weekOf(n)+(tag==="call"?0:0)),story:a.story||null,noSay:later(a.es,n),q:q.note||null}}
function cbTurn(cb,n,k){const right={es:clean(cb.move.es),en:cb.move.en,st:stage(cb.move.es)};
  return {kind:"cb",who:cb.who,es:isNar(cb.es)?"":cb.es,en:cb.en,nar:isNar(cb.es)?stage(cb.es):"",right,opts:mkOpts(right,distract([right.es],cb._t)),
    id:pidOf(cb.move.es)||(cb._t+".cb"+k),t:cb._t,L:Math.min(5,weekOf(n)+1),noSay:later(cb.move.es,n),q:cb.note||null}}
function abTurn(t,n,who){const ab=t.ask_back||[];if(!ab.length)return null;const k=n%ab.length,a=ab[k];const right={es:clean(a.es),en:a.en,st:""};
  const others=[];(D()?D().trees:[]).forEach(x=>{if(x.id!==t.id)x.ask_back.forEach(b=>others.push({es:clean(b.es),en:b.en}))});
  const wrong=sh(others.filter(o=>NORM(o.es)!==NORM(right.es))).slice(0,2);
  return {kind:"ab",who,es:"",en:"",nar:"",ask:true,right,opts:mkOpts(right,wrong),id:pidOf(a.es)||(t.id+".ab"+k),t:t.all?null:t.id,L:weekOf(n)}}
function treeTurns(n){const t=treeOf(n);if(!t)return [];const out=t.questions.map(q=>qTurn(q,n));
  if(n>=4&&t.curveballs.length){const k=n%t.curveballs.length;out.splice(Math.min(2,out.length),0,cbTurn(t.curveballs[k],n,k))}
  if(weekOf(n)>=2){const lw=t.questions.length?t.questions[t.questions.length-1].who:"rina";const ab=abTurn(t,n,lw);if(ab)out.push(ab)}
  return bayeCall(out)}
/* Baye is only ever on a call: the first Baye turn of a talk says so */
function bayeCall(out){let k=0;out.forEach(o=>{if(!k&&o&&o.who==="baye"&&!o.call){k=1;if(!o.nar){o.nar="Baye está contigo por videollamada.";o.nen="Baye is with you on a video call."}}});return out}

/* ---------- calls ---------- */
function caller(n){const w=weekOf(n);if(w===1)return "rina";if(w===2)return n%3===0?"rina":(n%2?"cousins":"tachi");return "baye"}
const callLen=n=>({1:3,2:4,3:5,4:6})[weekOf(n)]||3;
/* from week 3 the phone goes round the family: any speaker of a tree already met, least-answered line first, and the «¡Por fin!» hello only until it was answered once */
function passTurns(n){const d=D();if(!d)return [];const FAM={rina:1,baye:1,tachi:1,cousins:1},c=S(),cand=[];
  d.trees.forEach(t=>{if(t.day>n)return;t.questions.forEach((q,i)=>{if(!FAM[q.who]||isNar(q.es))return;const tu=qTurn(Object.assign({},q,{_t:t.id,_i:i}),n,"call");const seen=c.ok[tu.id]||0;
    if(t.id==="t11"&&i===0&&seen>0)return;cand.push({tu,seen,v:has(q.es)?0:1,h:(i*7+t.day*13+n*5)%11})})});
  cand.sort((a,b)=>a.seen-b.seen||a.h-b.h||a.v-b.v);const out=[],spk={};
  for(const k of cand){if(out.length>=callLen(n))break;if(out.some(o=>o.t===k.tu.t&&o.qi===k.tu.qi))continue;if((spk[k.tu.who]||0)>=2&&Object.keys(spk).length<2)continue;spk[k.tu.who]=(spk[k.tu.who]||0)+1;out.push(k.tu)}
  return out.map(o=>Object.assign(o,{call:true}))}
function callTurns(n){const who=caller(n),d=D();if(!d)return [];if(weekOf(n)>=3){const p=passTurns(n);if(p.length>=callLen(n))return p}const pool=[];
  d.trees.forEach(t=>t.questions.forEach((q,i)=>{if(t.id==="t11"&&(i>=3||(i===2&&weekOf(n)<4)||(i===1&&n<t.day)))return;   /* «¿Cómo estuvo el viaje?» only once the trip has started */if(q.who===who&&!isNar(q.es))pool.push(Object.assign({},q,{_t:t.id,_i:i}))}));
  const t12=treeBy("t12");if(t12)t12.questions.forEach((q,i)=>{if(!pool.some(p=>p.es===q.es))pool.push(Object.assign({},q,{_t:"t12",_i:i}))});
  const met=pool.filter(q=>{const t=treeBy(q._t);return t&&t.day<=n});const src=met.length>=callLen(n)?met:pool;
  const off=(n*3)%src.length,L=Math.min(callLen(n),src.length),out=[];for(let k=0;k<L;k++)out.push(qTurn(src[(off+k)%src.length],n,"call"));
  /* the goodbye that every family call ends with */
  if(t12){const bye=Object.assign({},t12.questions[3],{_t:"t12",_i:3});if(!out.some(o=>o.t==="t12"&&o.qi===3)&&who==="rina"){out.pop();out.push(qTurn(bye,n,"call"))}}
  return out.map(o=>Object.assign(o,{call:true}))}

/* ---------- Italy finale (days 28-30): the toast and the goodbye with Baye, on a video call from Florence ---------- */
function finaleTurns(n){const t11=treeBy("t11");if(!t11)return [];const out=[];
  const q=i=>Object.assign({},t11.questions[i],{_t:"t11",_i:i});
  /* the toast is the finale's heart (days 28 and 30); day 29 opens with another question, and one unseen t09 / t12 question joins each day */
  out.push(qTurn(q(n===29?1:3),n));                                 /* ¡Salud! ¿Quieres decir algo? */
  {const c=S(),cand=[];["t09","t12"].forEach(id=>{const t=treeBy(id);if(t)t.questions.forEach((x,i)=>{if(isNar(x.es))return;const tu=qTurn(Object.assign({},x,{_t:id,_i:i}),n);cand.push({tu,seen:c.ok[tu.id]||0,h:(i*5+n*3)%7})})});
   cand.sort((a,b)=>a.seen-b.seen||a.h-b.h);if(cand[0])out.push(cand[0].tu)}
  const cbk=n>=30?[0,1]:n===29?[0]:[2];                             /* 28: Baye talks fast with Tari (the rescue case) · 29: Trátame de tú · 30: both hard ones */
  cbk.forEach(k=>{if(t11.curveballs[k])out.push(cbTurn(Object.assign({},t11.curveballs[k],{_t:"t11"}),n,k))});
  out.push(qTurn(q(4),n));                                          /* Bueno, mijo, cuídamela */
  const byeR=ph("p465")||{es:"Baye, gracias por todo. Espero verlo pronto.",en:"Baye, thanks for everything. I hope to see you soon."};
  const wrong=["p461","p012"].map(ph).filter(Boolean).map(p=>({es:p.es,en:p.en}));
  while(wrong.length<2)wrong.push({es:"¡Buenos días!",en:"Good morning!"});
  out.push({kind:"bye",who:"baye",es:"",en:"",nar:"Se acaba la videollamada y Baye te manda un abrazo. Es hora de despedirse.",nen:"The video call is ending and Baye sends you a hug. Time to say goodbye.",
    right:{es:byeR.es,en:byeR.en,st:""},opts:mkOpts({es:byeR.es,en:byeR.en,st:""},wrong),id:byeR.id||"t11.bye",t:"t11",L:4});
  return bayeCall(out)}

/* ---------- s162 🌀 Giro de la semana (days 8-27): one step a day whose KIND of fun changes each week, then retires ----------
   week 2 «De vuelta en el barrio»: you take Tía Tachi and the cousins to a barrio place (a finished e108 place first, with its
     «¡Volviste!» opener); its vendor lines come audio first, and the cousins cut in with a question (the complication).
   week 3 «La mesa llena»: a conversation boss. Five family turns from trees you've met, one curveball, audio first, three ❤.
     A «casi» spends a ❤ (an in-game stake only: the miss is logged and queued for Repaso exactly like anywhere else); reach the end
     with a ❤ left and you win the table (🏆, +15 coins once a day). Lose and you may play another round or move on: the step counts.
   week 4 «Ensayo para Italia»: one 🎖 Revista station a day (saludo, brindis, rescate, oído de mesa), GO / TODAVÍA.
   No new voice lines: family questions, e108 beats and Revista items are all recorded already. No chance. */
const GST={gbarrio:"barrio",gmesa:"mesa",gensayo:"ensayo"};   /* the step key names the week's kind, so the day list reads differently each week */
const GIRO={barrio:{es:"De vuelta en el barrio",en:"Back in the barrio"},mesa:{es:"La mesa llena",en:"The full table"},ensayo:{es:"Ensayo para Italia",en:"Rehearsal for Italy"}};
function giroKind(n){if(n<8||n>27)return null;const w=weekOf(n);return w===2?"barrio":w===3?"mesa":w===4?"ensayo":null}
const PLACE162=[["kiosco","ct_kiosco"],["bazurto","ct_bazurto"],["bovedas","ct_bovedas"],["plaza","ct_sdomingo"],["lancha","ct_muelle"]];
/* short place names (the e108 titles are scene titles such as «Mangos en Bazurto»): [name, «a/al …», English] */
const PLN162={kiosco:["El kiosco de arepas","al kiosco de arepas","to the arepa stand"],bazurto:["Bazurto","a Bazurto","to Bazurto"],bovedas:["Las Bóvedas","a Las Bóvedas","to Las Bóvedas"],plaza:["La plaza de Santo Domingo","a la plaza de Santo Domingo","to Santo Domingo square"],lancha:["El muelle","al muelle","to the pier"]};
const d108g=()=>{try{return window.HZd108?window.HZd108():null}catch(_){return null}};
const done108g=()=>{try{return (window.HZs108&&window.HZs108().done)||{}}catch(_){return {}}};
const okBeat162=b=>!!(b&&b.say&&!b.has&&(b.ch||[]).some(c=>c.ok&&c.say));
/* the place for a week-2 day: finished places first (a real revisit), rotating by day */
function giroPlace(n){const D0=d108g();if(!D0||!D0.enc)return null;const dn=done108g();
  const L=PLACE162.filter(([k])=>D0.enc[k]&&(D0.enc[k].beats||[]).filter(okBeat162).length>=2);if(!L.length)return null;
  const fin=L.filter(([k])=>dn[k]),pool=fin.length?fin:L,x=pool[Math.max(0,n-8)%pool.length];
  const nm=PLN162[x[0]]||[D0.enc[x[0]].title||x[0],"a "+(D0.enc[x[0]].title||x[0]),"there"];return {k:x[0],b:x[1],title:nm[0],to:nm[1],en:nm[2],rep:!!dn[x[0]]}}
function beatTurn162(k,i,b,D0){const oks=b.ch.filter(c=>c.ok&&c.say),right={es:clean(oks[0].say),en:"",st:""},same=x=>oks.some(o=>NORM(clean(o.say))===NORM(x));
  let wrong=b.ch.filter(c=>!c.ok&&c.say).map(c=>({es:clean(c.say),en:""})).filter(x=>!same(x.es));
  if(wrong.length<2){const more=[];Object.keys(D0.enc).forEach(k2=>{if(k2!==k)(D0.enc[k2].beats||[]).forEach(b2=>(b2.ch||[]).forEach(c=>{if(c.ok&&c.say)more.push({es:clean(c.say),en:""})}))});
    sh(more).forEach(x=>{if(wrong.length<2&&!same(x.es)&&!wrong.some(w=>NORM(w.es)===NORM(x.es)))wrong.push(x)})}
  return {kind:"g",who:b.who||"",es:b.say,en:"",nar:"",right,opts:mkOpts(right,wrong.slice(0,2)),id:"g162:"+k+":"+i,t:null,L:2,g162:1}}
/* family questions from trees already met, least answered first, one per speaker first */
function famTurns162(n,whos,max,salt){const d=D(),c=S(),cand=[];if(!d)return [];
  d.trees.forEach(t=>{if(t.day>n)return;t.questions.forEach((q,i)=>{if(isNar(q.es)||!WHO[q.who]||q.who==="you"||(whos&&whos.indexOf(q.who)<0))return;
    const tu=qTurn(Object.assign({},q,{_t:t.id,_i:i}),n);cand.push({tu,seen:c.ok[tu.id]||0,v:has(q.es)?0:1,h:(i*7+t.day*13+n*11+(salt||0)*5)%17})})});
  cand.sort((a,b)=>a.seen-b.seen||a.v-b.v||a.h-b.h);const out=[],spk={};
  for(const k of cand){if(out.length>=max)break;if(spk[k.tu.who]||out.some(o=>o.id===k.tu.id))continue;spk[k.tu.who]=1;out.push(k.tu)}
  for(const k of cand){if(out.length>=max)break;if(!out.some(o=>o.id===k.tu.id))out.push(k.tu)}
  return out}
function giroBuild(n,salt){const k=giroKind(n),G0={k,hp:3,max:3,ok:0,n:0,place:null,st:null,op:null,turns:[]};let T=[];
  if(k==="barrio"){const D0=d108g(),plc=giroPlace(n);G0.place=plc;
    if(plc){const E0=D0.enc[plc.k];E0.beats.forEach((b,i)=>{if(okBeat162(b)&&T.length<3)T.push(beatTurn162(plc.k,i,b,D0))});
      try{if(plc.rep&&typeof MEM112!=="undefined"&&MEM112[plc.k]){const m=MEM112[plc.k](window.HZs108());if(m&&m.say)G0.op={who:m.who,say:m.say,en:m.en||""}}}catch(_){}}
    const fam=famTurns162(n,["cousins","tachi"],T.length?1:3,salt);
    fam.forEach(x=>{x.nar=`De repente, ${whoName(x.who).replace(/^Los /,"los ")} ${pl(x.who)?"te preguntan":"te pregunta"} algo.`;x.nen="Suddenly, they ask you something."});
    T.splice(Math.min(2,T.length),0,...fam)}
  else if(k==="mesa"){T=famTurns162(n,null,4,salt);const met=(D()?D().trees:[]).filter(t=>t.day<=n&&t.curveballs.length);
    if(met.length){const t=met[(n+(salt||0))%met.length],j=(n+(salt||0))%t.curveballs.length;T.splice(Math.min(2,T.length),0,cbTurn(Object.assign({},t.curveballs[j],{_t:t.id}),n,j))}}
  else if(k==="ensayo"){const V=revistaBuild();if(V&&V.st.length){const s0=V.st[Math.max(0,n-22)%V.st.length];G0.st={k:s0.k,es:s0.es,en:s0.en};T=s0.items.slice(0,5)}}
  G0.turns=bayeCall(T.slice(0,5).map(x=>Object.assign(x,{g162:1,aud:has(x.es)})));return G0}
const hearts162=G0=>"❤".repeat(Math.max(0,G0.hp))+"🤍".repeat(Math.max(0,G0.max-G0.hp));
function giroIntro162(G0){const pl=G0.place;
  if(G0.k==="barrio")return [`Tía Tachi y los primos quieren conocer el barrio, y hoy los llevas tú ${pl?E(pl.to):"a dar una vuelta"}. Ellos no saben qué decir: te toca a ti.`,
    `Aunt Tachi and the cousins want to see the barrio, and today you take them ${pl?E(pl.en):"around"}. They don't know what to say, so it's on you.`];
  if(G0.k==="mesa")return ["Hoy está toda la familia en la mesa y todos te hablan. Tienes tres ❤: cada «casi» te cuesta uno. Si llegas al final con uno, ganas la mesa.",
    "The whole family is at the table and everyone talks to you. You have three ❤; each miss costs one. Reach the end with one left and you win the table."];
  return [`Una estación de la Revista: «${E(G0.st?G0.st.es:"")}». Sin reloj y sin nota: solo para ver cómo vas antes del viaje.`,`One Revista station: “${E(G0.st?G0.st.en:"")}”. No timer, no grade: a quick check before the trip.`]}
function renderGiroIntro(){const n=CP.day,G0=CP.g,M=GIRO[G0.k],it=giroIntro162(G0);
  let h=head(`🌀 ${E(M.es)} · Día ${n}`)+`<div class="win stack hz-nogl">${G0.k==="ensayo"?art(n):""}<div class="lbl">🌀 Giro de la semana <span class="small muted">· this week's twist: ${E(M.en)}</span></div>
   <div lang="es">${it[0]}</div><div class="small muted">${it[1]}</div>`;
  if(G0.op)h+=`<div class="small muted">${G0.place?E(G0.place.title):""} · te reconocen · they remember you</div>`+sayLine(G0.op.who,G0.op.say,G0.op.en,{gloss:true});
  if(G0.k==="mesa")h+=`<div class="pix" style="font-size:18px" aria-label="tres corazones">${hearts162(G0)}</div>`;
  h+=`<div class="small muted">Escucha primero: el texto sale con 👁. · Listen first; 👁 shows the text.</div><button class="btn gold wide" data-cp="gstart">▶ ¡Vamos! <span class="small">· let's go</span></button></div></div>`;
  view.innerHTML=h;wire();if(G0.op&&!G0.opP){G0.opP=1;play([G0.op.say])}}
function giroEnd162(){CP.ph="gend";const n=CP.day,G0=CP.g,c=S(),R=DR(n);
  if(G0.k==="mesa"&&G0.hp>0&&!G0.paid){G0.paid=1;c.trof162=(c.trof162||0)+1;if(!R.g162w){R.g162w=TD();G0.coins=15;st.cash=(st.cash||0)+15;try{updHud()}catch(_){}}try{save()}catch(_){}try{sfx.rank&&sfx.rank()}catch(_){}}
  return render()}
function renderGiroEnd(){const n=CP.day,G0=CP.g,M=GIRO[G0.k],c=S();
  let h=head(`🌀 ${E(M.es)} · ✅`)+`<div class="win stack hz-nogl" style="text-align:center">`;
  const tally=`<div class="small">${G0.ok} de ${G0.n} bien a la primera. <span class="muted">${G0.ok} of ${G0.n} right first time.</span></div>`;
  if(G0.k==="mesa"){if(G0.hp>0)h+=`<div class="cpBig pix">🏆</div><div class="pix" style="font-size:16px">¡Ganaste la mesa!</div><div class="small">La familia aplaude. ${hearts162(G0)} <span class="muted">· The family applauds.</span></div>${tally}<div class="small muted">🏆 ×${c.trof162||1}${G0.coins?` · 🪙 +${G0.coins}`:""}</div>`;
    else h+=`<div class="cpBig pix">🍽</div><div class="pix" style="font-size:16px">Esta vez ganó la mesa</div>${tally}<div class="small">Lo que se te escapó vuelve mañana en Repaso. ¿Otra ronda? <span class="muted">· What slipped by comes back tomorrow in Repaso. Another round?</span></div><button class="btn wide" data-cp="gagain">🔁 Otra ronda <span class="small">· another round</span></button>`}
  else if(G0.k==="ensayo"){const go=G0.n>0&&G0.ok/G0.n>=.8;h+=`<div class="cpBig pix">${go?"✅":"⏳"}</div><div class="pix" style="font-size:16px">«${E(G0.st?G0.st.es:"")}»: ${go?"¡listo!":"todavía no"}</div>${tally}
    <div class="small">${go?"Esta parte ya la tienes para Italia. <span class=\"muted\">· This part is ready for Italy.</span>":"Esas frases vuelven en Repaso. Mañana te toca otra estación. <span class=\"muted\">· Those lines come back in Repaso; tomorrow brings another station.</span>"}</div>`}
  else h+=`<div class="cpBig pix">🏘</div><div class="pix" style="font-size:16px">¡Tía Tachi y los primos quedaron encantados!</div>${tally}<div class="small muted">${G0.place?E(G0.place.title)+" · ":""}Aunt Tachi and the cousins loved it.</div>`;
  view.innerHTML=h+`<button class="btn gold wide" data-cp="gdone">Seguir ▶</button></div></div>`;wire()}

/* ---------- s162 «Mañana: …»: tomorrow seeded on the day recap, before the reward lands ---------- */
const ttlEs=t=>String(t||"").replace(/\s*\([^)]*\)\s*/g," ").trim(),ttlEn=t=>((String(t||"").match(/\(([^)]*)\)/)||[])[1]||ttlEs(t));
function callLine162(m){const w=caller(m),wk=weekOf(m);
  if(w==="baye")return wk>=4?["📞 Baye te hace una videollamada a Florencia.","Baye video-calls you in Florence."]:["📞 Baye te llama desde el Líbano.","Baye calls you from Lebanon."];
  if(w==="rina")return wk>=2?[`📞 La ${RINA.es} te llama desde la Florida.`,`${RINA.en} calls you from Florida.`]:[`📞 La ${RINA.es} te llama.`,`${RINA.en} calls you.`];
  if(w==="tachi")return ["📞 Tía Tachi te llama desde la Florida.","Aunt Tachi calls from Florida."];
  return ["📞 Los primos te llaman desde la Florida.","The cousins call from Florida."]}
function tomorrow162(n){const m=n+1,r=dayRec(m);if(n>=30||!r)return null;const w=weekOf(m),out=[];
  if(w!==weekOf(n))out.push([`📅 Empieza la semana ${w}: «${WK[w].es}».`,`Week ${w} starts: “${WK[w].en}”.`]);
  if(m===28)out.push(["🥂 El brindis con Baye, por videollamada.","The toast with Baye, on a video call."]);
  const g=giroKind(m);if(g&&g!==giroKind(n))out.push([`🌀 Giro nuevo: «${GIRO[g].es}».`,`New twist: “${GIRO[g].en}”.`]);
  const tn=r.tree!=="all"&&treeBy(r.tree);if(tn&&tn.day===m)out.push([`🌳 Charla nueva: «${ttlEs(tn.title)}».`,`New talk: “${ttlEn(tn.title)}”.`]);
  if(m>=3&&(m===3||caller(m)!==caller(n)))out.push(callLine162(m));
  if(!out.length){if(m>=3)out.push(callLine162(m));else{const t=treeOf(m);out.push([`🌳 Sigue la charla: «${ttlEs(t&&t.title)}».`,`The talk goes on: “${ttlEn(t&&t.title)}”.`])}}
  let story=null;for(const id of storiesOf(m)){let before=false;for(let k=1;k<m&&!before;k++)before=storiesOf(k).indexOf(id)>=0;const so=storyObj(id);if(!before&&so){story={es:ttlEs(so.title),en:ttlEn(so.title)};break}}
  return {m,lines:out.slice(0,2),set:[WK[w].set,WK[w].sen],story}}
function teaser162(n){const R=DR(n);if(!R.done)return "";
  if(n>=30)return `<div class="cpTease no76"><div class="small" lang="es"><b>🔭 Mañana:</b> el barrio sigue, sin reloj: tus rangos, los jefes Sin red y las casas que se abren después del brindis. <span class="muted">· Tomorrow the barrio keeps going, no clock: your ranks, the Sin red bosses and the houses that open after the toast.</span></div></div>`;
  const T=tomorrow162(n);if(!T)return "";
  return `<div class="cpTease no76"><div class="lbl">🔭 Mañana: Día ${T.m} <span class="small muted">· ${E(T.set[0])}</span></div>${T.lines.map(l=>`<div class="small" lang="es">${E(l[0])} <span class="muted">· ${E(l[1])}</span></div>`).join("")}
   ${T.story?`<div class="cpSil"><span class="ic" aria-hidden="true"><span>📖</span></span><span class="small">Historia nueva: <b>«${E(T.story.es)}»</b> <span class="muted">· new story</span></span></div>`:""}</div>`}

/* ---------- steps ---------- */
const STEP={
 repaso:{ic:"🔁",es:"Repaso",en:"Review: what's due today"},oido:{ic:"👂",es:"Oído y yo",en:"Ear training"},
 escucha:{ic:"🎧",es:"Escucha",en:"Listen"},frases:{ic:"🎯",es:"Frases nuevas",en:"New phrases"},arbol:{ic:"🌳",es:"Árbol",en:"Conversation tree"},
 historia:{ic:"📖",es:"Tu historia",en:"Your story"},llamada:{ic:"📞",es:"Llamada",en:"Phone call"},finale:{ic:"🥂",es:"El brindis y la despedida",en:"The toast and the goodbye"},
 gbarrio:{ic:"🌀",es:"De vuelta en el barrio",en:"Twist: back in the barrio"},gmesa:{ic:"🌀",es:"La mesa llena",en:"Twist: the full table"},gensayo:{ic:"🌀",es:"Ensayo para Italia",en:"Twist: rehearsal for Italy"},
 tarjeta:{ic:"💌",es:"Tarjeta de Emily",en:"Emily's practice card",opt:true},minimo:{ic:"⚡",es:"Día mínimo",en:"Busy-day version",opt:true},mision:{ic:"🎯",es:"Misión real",en:"Real-world mission",opt:true}};
/* order: 🔁 Repaso first (from day 2, only when something is due); days 1-3 teach the cards BEFORE Escucha so the listening is
   understood (still no production on those days); 👂 Oído y yo right after Escucha in week 1. */
function stepsFor(n){const r=dayRec(n);if(!r)return [];const a=[],pt=partOf(n);if(pt===3)return [];   /* Parte 2 waits for the next launch: nothing to do yet */
  if((n>=2||pt===2)&&(stepDone(n,"repaso")||repasoPlan(n).length))a.push("repaso");
  if(n<=3)a.push("frases","escucha");else a.push("escucha","frases");
  if(weekOf(n)===1&&pt!==2&&oidoItems(n).length)a.splice(a.indexOf("escucha")+1,0,"oido");
  a.push("arbol");if(giroKind(n))a.push("g"+giroKind(n));if(storiesOf(n).length)a.push("historia");if(n>=3)a.push("llamada");if(n>=28)a.push("finale");
  if(r.mission_due)a.push("mision");a.push("tarjeta");return a}   /* 🌀 Giro right after the Árbol (days 8-27); 🎯 Misión real is the first optional step on its day */
const core=n=>stepsFor(n).filter(s=>!STEP[s].opt);
const stepDone=(n,s)=>!!DR(n).st[s];
const nextStep=n=>stepsFor(n).find(s=>!stepDone(n,s)&&!STEP[s].opt)||null;
/* Week 4 is a trip chapter: its steps open as «✈️ Viaje a Italia» screens right where you stand (no walking to a pier). */
const TRIP="✈️ Viaje a Italia";
const tripOf=n=>weekOf(n)===4?TRIP:"";
function locOf(n,s){const w=weekOf(n),t=treeOf(n),mw=mainWho(t);
  if(w===4)return null;
  const who=x=>{if(x==="rina")return {b:"ct_casa",place:"🏠 Casa de la familia"};const p=WHO[x];return p&&p.npc&&x!=="baye"?{npc:p.npc,place:p.es}:null};
  if(s==="escucha"||s==="arbol")return who(mw);
  if(GST[s]){const g=GST[s];if(g==="mesa")return who("rina");if(g==="barrio"){const pl=giroPlace(n);return pl&&pl.b?{b:pl.b,place:pl.title}:null}return null}
  if(s==="frases"||s==="tarjeta")return {npc:"boone",place:"Emily"};if(s==="historia")return {npc:"torres",place:"Fredo"};return null}
function locOK(l){if(!l)return null;try{if(typeof navTarget==="function"&&!navTarget(l))return null}catch(_){}return l}

/* ---------- reporting ---------- */
/* ids are reported as "cp:<id>"; production (said aloud, self-rated) as "cpa:<id>", its own memory card (fx120 keyOf keeps both) */
function report(id,L,ok,kind,nOpt,pillar,chunk,ms,said){
  try{if(window.HZbr90)HZbr90.ans(/^cpa:/.test(id)?id:"cp:"+id,L,ok,kind,nOpt)}catch(_){}
  try{if(window.HZbus)HZbus.emit("p122",{mod:"campana",pillar,ok,ms:ms==null?null:ms,chunk:chunk||null,dialect:"costeno",said:!!said,kind})}catch(_){}}
/* a right answer is "cold" (FSRS Good) only when the phrase was already answered right once AND was first seen on an earlier day.
   The first right pick (same day or not) is "recent" = Hard (S about 1.4 d, not 3.7 d). c.ok[id] is keyed by the same id the callers pass (q.pid / t.id). */
const kindOf=id=>{const c=S(),s=c.seen[id];return s&&s<TD()&&c.ok[id]>0?"cold":"recent"};
function seen(id,n){const c=S();if(!c.seen[id]){c.seen[id]=TD();if(ph(id)&&n){const R=DR(n);if(R.sown.indexOf(id)<0)R.sown.push(id)}}}
function own(id){const c=S();if(ph(id)&&!c.own[id])c.own[id]=TD()}
/* the day's log feeds 📋 Informe del día; a miss is queued so it comes back in tomorrow's 🔁 Repaso */
function logPick(n,e){const R=DR(n);if(!R.log.some(x=>x.s===e.s&&x.id===e.id))R.log.push(e);if(!e.ok)queueMiss(e)}
function queueMiss(e){const c=S();if(e.pid&&ph(e.pid)){if(!c.queue[e.pid])c.queue[e.pid]=TD();return}
  if(e.t&&e.qi!=null&&!c.tq.some(x=>x.t===e.t&&x.qi===e.qi))c.tq.push({t:e.t,qi:e.qi,d:TD()})}
/* due: queued misses first (queued before today), then answered phrases with FSRS R<0.9 (worst first), then never-answered ones fill in */
function dueIds(lim){const c=S(),t=TD(),F=window.HZfsrs120;
  const r=id=>{try{const v=F&&F.Rnow("cp:"+id);return v==null?null:v}catch(_){return null}};   /* null = never answered (no FSRS card) */
  const q=Object.keys(c.queue).filter(id=>ph(id)&&c.queue[id]<t).sort((a,b)=>c.queue[a]<c.queue[b]?-1:1);
  const ids=Object.keys(c.seen).filter(id=>ph(id)&&c.seen[id]<t&&q.indexOf(id)<0);
  const rs=ids.map(id=>[r(id),id]),old=rs.filter(x=>x[0]!=null&&x[0]<.9).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),nw=rs.filter(x=>x[0]==null).map(x=>x[1]);
  return q.concat(old,nw).slice(0,lim||20)}   /* answered-and-due first, never-answered only fill what is left */
/* Repaso plan: up to 2 queued tree turns (family question, audio first) + due phrases, 6 in all */
function repasoPlan(n){const c=S(),t=TD();if(n!==curDay())return [];
  const tq=c.tq.filter(x=>x.d<t&&treeBy(x.t)&&treeBy(x.t).questions[x.qi]).slice(0,2).map(x=>({tree:x}));
  return tq.concat(dueIds(6-tq.length).map(id=>({id})))}

/* ---------- Spanish-first questions (🎯 checks, 🔁 Repaso) ---------- */
/* a phrase's cue: the family question it answers (trees are 100% voiced), else a Spanish situation by function */
const FNSIT={greet:["Llegas a la casa. ¿Cómo saludas?","You walk in. How do you say hello?"],respect:["Estás con alguien mayor de la familia. ¿Qué dices?","You're with an elder. What do you say?"],
 "about-me":["Te preguntan quién eres. ¿Qué cuentas?","They ask who you are."],"ask-back":["Ya contestaste. Ahora pregunta tú.","You answered; now ask back."],
 react:["Tu primo te cuenta algo. ¿Cómo reaccionas?","Your cousin tells you something. React."],opinion:["Te piden tu opinión.","They ask your opinion."],
 faith:["En la mesa hablan de la fe.","At the table they talk about faith."],music:["Hablan de música.","They talk about music."],food:["Están comiendo en la mesa.","You're eating at the table."],
 plans:["Hablan de planes.","They talk about plans."],past:["Te preguntan qué hiciste.","They ask what you did."],feelings:["Te preguntan cómo te sientes.","They ask how you feel."],
 jokes:["Te están mamando gallo.","They're teasing you."],rescue:["No entendiste lo que te dijeron.","You didn't understand what they said."],
 goodbye:["Ya te vas. Despídete.","You're leaving. Say goodbye."],emily:["Estás con Emily.","You're with Emily."]};
/* rescue lines each get their own moment, so a check never repeats one prompt */
const SITPH={"¿Me repite, por favor?":["Rina te dice algo y no lo oíste bien.","Rina says something and you didn't hear it well."],
 "¿Me repites?":["Tu primo te dice algo y no lo oíste bien.","Your cousin says something and you didn't hear it well."],
 "Más despacio, por favor.":["Tía Tachi habla rapidísimo.","Aunt Tachi is talking super fast."],
 "Perdón, no le entendí.":["Baye te pregunta algo y no le entendiste.","Baye asks you something and you didn't get it."],
 "¿Cómo así?":["Fredo te dice algo raro y quieres que te explique.","Fredo says something odd and you want him to explain."],
 "Todavía estoy aprendiendo.":["Te dicen: «¡Ya hablas español!»","They tell you: «You already speak Spanish!»"],
 "Entiendo más de lo que hablo.":["Te preguntan si entiendes, porque casi no hablas.","They ask if you understand, since you barely talk."],
 "Espérate, no te entendí.":["Emily te está contando algo y no le entendiste.","Emily is telling you something and you didn't understand her."]};
/* a line said to Baye gets a video-call moment: he is never at the table or the house */
const BSIT={_:["Estás en una videollamada con Baye. ¿Qué le dices?","You're on a video call with Baye. What do you say?"],
 alt:["Baye te llama por video. ¿Qué le dices?","Baye video-calls you. What do you say?"],
 greet:["Baye te hace una videollamada. ¿Cómo lo saludas?","Baye video-calls you. How do you greet him?"],
 faith:["Por videollamada, Baye te habla de la fe.","On a video call, Baye talks about faith."],
 food:["Por videollamada, Baye te cuenta qué cocinó hoy.","On a video call, Baye tells you what he cooked today."],
 goodbye:["Se acaba la videollamada con Baye. Despídete.","The video call with Baye is ending. Say goodbye."],
 "abuna":["Por videollamada, Baye te cuenta de su iglesia. ¿Cómo le dice él al sacerdote?","On a video call, Baye tells you about his church. What does he call the priest?"]};
const sitFor=p=>SITPH[p.es]||FNSIT[p.fn]||FNSIT.react;
let CUE=null;
function cueFor(id){const d=D();if(!d)return null;if(!CUE||CUE.__d!==d){CUE={__d:d};d.trees.forEach(t=>{
    t.questions.forEach(q=>{if(isNar(q.es))return;q.answers.forEach(a=>{const p=a.phrase||pidOf(a.es);if(p&&(!CUE[p]||(!has(CUE[p].es)&&has(q.es))))CUE[p]={who:q.who,es:q.es,en:q.en}})});
    t.curveballs.forEach(c=>{if(isNar(c.es))return;const p=pidOf(c.move.es);if(p&&!CUE[p])CUE[p]={who:c.who,es:c.es,en:c.en}})})}
  return CUE[id]||null}
const picOf=x=>{try{return window.HZpicFor?window.HZpicFor(ph(x).es)||null:null}catch(_){return null}};
/* o.audio: Repaso (audio first where a clip exists); o.pic: allow the picture mode (🎯 checks) */
function mkQ(id,pool,o){o=o||{};const p=ph(id);if(!p)return null;
  pool=sh(uniq(pool)).filter(x=>x!==id&&okP(x)&&!nearP(ph(x).es,p.es));
  const base={id,L:Lph(p),say:!!o.say&&isSay(id),pid:id};
  if(o.pic&&picOf(id)){const pics=pool.filter(x=>picOf(x)&&picOf(x)!==picOf(id)).slice(0,2);
    if(pics.length===2){const ord=sh([id,...pics]);return Object.assign(base,{mode:"pic",o:ord.map(x=>({es:ph(x).es,en:ph(x).en})),ans:ord.indexOf(id)})}}
  const av=o.avoid||null,fresh=L=>av?L.filter(x=>!av.has(x)).concat(L.filter(x=>av.has(x))):L;   /* wrong options rotate within a check */
  const diff=fresh(pool.filter(x=>ph(x).fn!==p.fn)),dd=(diff.length>=2?diff:fresh(pool)).slice(0,2),ord=sh([id,...dd]);if(av)dd.forEach(x=>av.add(x));
  const cue=cueFor(id);let mode=cue?"cue":o.audio&&has(p.es)?"heard":"sit";
  return Object.assign(base,{mode,cue,hide:!!o.audio&&(mode==="heard"||(mode==="cue"&&has(cue.es))),sit:sitFor(p),
    o:ord.map(x=>({es:ph(x).es,en:ph(x).en})),ans:ord.indexOf(id)})}
/* 🔁 Otra oportunidad: a missed item comes back 2-4 items later in the SAME check, asked another way, with fresh distractors.
   Reported as "recent" (never from memory), no XP of its own (a miss and a hit earn the same), the miss still goes to tomorrow's Repaso.
   At most one per phrase and two per check. */
const RV_MAX=2,RV_GAP=3;
/* a second moment per function, for a phrase that was asked by situation and has no clip or picture */
const SIT2={greet:["Llega alguien de la familia a la casa. ¿Qué le dices?","Someone from the family arrives. What do you say?"],
 respect:["Te presentan a un tío mayor. ¿Qué le dices?","You meet an older uncle. What do you say?"],
 "about-me":["Un primo que no conocías quiere saber de ti.","A cousin you hadn't met wants to know about you."],
 "ask-back":["Te contaron de su vida. Ahora te toca preguntar a ti.","They told you about their life; now it's your turn to ask."],
 react:["Emily te cuenta una noticia. ¿Cómo reaccionas?","Emily tells you some news. How do you react?"],
 opinion:["Están hablando de un tema y te preguntan qué piensas.","They're discussing something and ask what you think."],
 faith:["Después de misa hablan de los santos.","After Mass they talk about the saints."],
 music:["Suena una canción en la casa.","A song is playing in the house."],
 food:["Te sirven un plato en la mesa.","They serve you a plate at the table."],
 plans:["Emily te pregunta qué van a hacer el fin de semana.","Emily asks what you're doing this weekend."],
 past:["Fredo te pregunta cómo te fue ayer.","Fredo asks how yesterday went."],
 feelings:["Tía Tachi quiere saber cómo te sientes hoy.","Aunt Tachi wants to know how you feel today."],
 jokes:["Los primos te molestan, con cariño.","The cousins tease you, with love."],
 rescue:["Alguien te habla muy rápido y no le entiendes nada.","Someone talks really fast and you don't understand a thing."],
 goodbye:["Se acaba la visita. ¿Qué dices al despedirte?","The visit is over. What do you say as you leave?"],
 emily:["Emily te mira con cariño y espera que le digas algo bonito.","Emily looks at you sweetly, waiting for something sweet."]};
function sitAlt(p,was){const w=was&&was[0];if(p.who==="baye")return [BSIT[p.fn],BSIT._,BSIT.alt].find(x=>x&&x[0]!==w)||BSIT._;return [SIT2[p.fn],SITPH[p.es],FNSIT[p.fn],SIT2.react,FNSIT.react].find(x=>x&&x[0]!==w)||FNSIT.react}
function revengePh(q,K,n){const id=q.pid,p=ph(id),m=q.mode,used=new Set(q.o.map(o=>NORM(o.es)));used.add(NORM(p.es));
  const all=uniq((K.pool||[]).concat(Object.keys(S().seen),NP(n),LP(n))).filter(x=>x!==id&&okP(x)&&!nearP(ph(x).es,p.es));
  const one=L=>L.filter((x,i)=>L.findIndex(y=>NORM(ph(y).es)===NORM(ph(x).es))===i);
  const fresh=one(sh(all.filter(x=>!used.has(NORM(ph(x).es))))),stale=one(sh(all.filter(x=>used.has(NORM(ph(x).es)))));
  const two=L=>{const a=L.filter(x=>ph(x).fn!==p.fn);return (a.length>=2?a:L).slice(0,2)};
  let dd=two(fresh);if(dd.length<2)dd=dd.concat(stale.filter(x=>dd.indexOf(x)<0&&dd.every(y=>NORM(ph(y).es)!==NORM(ph(x).es)))).slice(0,2);
  if(dd.length<2)return null;
  const base={id:q.id,pid:id,L:q.L||Lph(p),say:false,t:q.t,qi:q.qi,tq:q.tq||null};
  const mk=(mode,ids,extra)=>{const ord=sh([id].concat(ids));return Object.assign(base,{mode,o:ord.map(x=>({es:ph(x).es,en:ph(x).en})),ans:ord.indexOf(id)},extra||{})};
  if(m!=="heard"&&has(p.es))return mk("heard",dd,{hide:true,cue:null,sit:sitFor(p)});
  if(m!=="pic"&&picOf(id)){const pics=fresh.concat(stale).filter(x=>picOf(x)&&picOf(x)!==picOf(id)).filter((x,i,a)=>a.findIndex(y=>picOf(y)===picOf(x))===i).slice(0,2);
    if(pics.length===2)return mk("pic",pics,{hide:false,cue:null})}
  if(m!=="cue"&&m!=="sit"&&cueFor(id))return mk("cue",dd,{cue:cueFor(id),hide:false,sit:sitFor(p)});
  return mk("sit",dd,{cue:null,hide:false,sit:m==="sit"?sitAlt(p,q.sit):sitFor(p)})}
function revengeQ(q,K,n){if(!q||q.rv)return null;K.rvn=K.rvn||0;K.rvd=K.rvd||{};const key=q.pid||q.id;if(K.rvn>=RV_MAX||K.rvd[key])return null;
  let r=null;
  if(q.mode==="oid"){const ord=sh(q.o.map((x,i)=>({es:x.es,ok:i===q.ans})));r=Object.assign({},q,{o:ord.map(x=>({es:x.es})),ans:ord.findIndex(x=>x.ok)})}   /* ear item: same drill, options shuffled */
  else if(q.pid&&ph(q.pid))r=revengePh(q,K,n);
  else if(q.tq){const ord=sh(q.o.map((x,i)=>Object.assign({ok:i===q.ans},x)));r=Object.assign({},q,{hide:false,o:ord.map(x=>({es:x.es,en:x.en})),ans:ord.findIndex(x=>x.ok)})}   /* a tree turn with no phrase: text shown this time */
  if(!r)return null;Object.assign(r,{rv:true,from:q.mode,say:false});
  K.rvn++;K.rvd[key]=1;K.q.splice(Math.min(K.q.length,K.i+RV_GAP),0,r);return r}
/* a queued tree turn in Repaso: the family's voiced question, audio first */
function mkTreeQ(x,n){const t=treeBy(x.t),q=Object.assign({},t.questions[x.qi],{_t:x.t,_i:x.qi}),tt=qTurn(q,n);
  return {id:tt.id,pid:pidOf(tt.right.es),mode:"cue",tq:x,cue:{who:tt.who,es:tt.es,en:tt.en},hide:has(tt.es),sit:null,o:tt.opts.map(o=>({es:o.es,en:o.en})),ans:tt.opts.findIndex(o=>o.ok),L:tt.L,say:false,t:tt.t,qi:tt.qi}}
function buildRepaso(n){const plan=repasoPlan(n),c=S(),pool=Object.keys(c.seen).filter(okP);
  const q=plan.map(x=>x.tree?mkTreeQ(x.tree,n):mkQ(x.id,pool.concat(NP(n)),{audio:true,say:n>=4})).filter(Boolean);
  return {q,i:0,got:null,t0:Date.now(),pool:pool.concat(NP(n))}}
/* ⚡ Día mínimo: up to 4 due items (audio first, like Repaso); none due → 4 of the day's say phrases (cue/sit, no audio-first).
   Then one Árbol turn. The day's new phrases are NOT marked seen: they wait for the full day. */
function buildMin(n){const c=S(),pool=Object.keys(c.seen).filter(okP).concat(NP(n)),due=dueIds(4),avoid=new Set();
  const ids=due.length?due:sh(NP(n)).slice(0,4);
  const q=ids.map(id=>mkQ(id,pool,due.length?{audio:true,avoid}:{avoid})).filter(Boolean);
  return {q,i:0,got:null,t0:Date.now(),pool,due:!!due.length}}
const minNew=id=>CP.step==="minimo"&&!!id&&!S().seen[id];   /* an untaught phrase met in Día mínimo: not seen, not owned, not queued */

/* ---------- 👂 Oído y yo: the 16 ear drills as identification rounds (week 1), from existing clips only ---------- */
/* a drill with matching clips becomes audio items (the clip plays, text hidden, pick what you heard);
   a drill with no clip becomes a picked written contrast («ehtá» → está) with a voiced example when one exists */
const ODAY={1:["e13","e08","e01"],2:["e09","e02","e03"],3:["e10","e04","e15"],4:["e11","e14","e07"],5:["e12","e05","e06"],6:["e16","e02","e09"],7:["e13","e08","e10","e03"]};
const DIM=["momentico","ahorita","poquito","poquitico","calientico","despacito","tintico","ratico","cafecito","chiquito","chiquita","solito","cerquita","todito","mijito"];
const DQ=t=>(String(t).match(/«([^»]+)»/g)||[]).map(x=>x.slice(1,-1));
const vlines=()=>Object.keys(VM()).filter(has);
const lineWho=t=>{let w=null;(D()?D().trees:[]).forEach(x=>{x.questions.forEach(q=>{if(q.es===t)w=q.who});x.curveballs.forEach(c=>{if(c.es===t)w=c.who})});return w};
function oidoDrill(dr,lim){const L=vlines(),it=[],k=dr.id,pick=(re)=>sh(L.filter(t=>re.test(t))).slice(0,lim);
  const mk=(line,prompt,o,ans,extra)=>{if(o.length<2||ans<0)return null;const ord=sh(o.map((x,i)=>({es:x,ok:i===ans})));
    return Object.assign({mode:"oid",drill:k,line,id:"o:"+k+"."+NORM(line||prompt[0]).slice(0,40),prompt,o:ord.map(x=>({es:x.es})),ans:ord.findIndex(x=>x.ok),fb:dr.listen_for,feat:dr.feature,L:1,hide:!!line},extra||{})};
  try{
  if(k==="e13")pick(/\bmij[oa]\b/i).forEach(t=>it.push(mk(t,["¿Qué palabra de cariño oíste?","Which pet name did you hear?"],["mijo","mija","mi amor"],/\bmija\b/i.test(t)?1:0)));
  if(k==="e08"){const M=[["¡Hola! (saludo)",/¡Ajá!/],["¿Y entonces?",/¿Ajá\?|Ajá\?/i],["Te escucho",/Ajá, ajá/i]];
    pick(/aj[aá]/i).forEach(t=>{const a=M.findIndex(m=>m[1].test(t));if(a>=0)it.push(mk(t,["¿Qué quiere decir este «ajá»?","What does this «ajá» mean?"],M.map(m=>m[0]),a))})}
  if(k==="e09"){const TG=["¿cierto?","¿oíste?","¿ah?","¿no?","¿verdad?"];pick(/¿(cierto|oíste|ah|no|verdad)\?\s*$/i).forEach(t=>{const g=TG.find(x=>t.toLowerCase().endsWith(x));if(!g)return;
    const o=[g].concat(sh(TG.filter(x=>x!==g)).slice(0,2));it.push(mk(t,["¿Qué palabrita oíste al final?","Which little tag did you hear at the end?"],o,0))})}
  if(k==="e02")pick(/(^|[^a-záéíóúñ])(los|las|el|la) [a-záéíóúñ]{4,}/i).forEach(t=>{const m=t.match(/(?:^|[^a-záéíóúñ])(los|las|el|la) ([a-záéíóúñ]{4,})/i);if(!m)return;
    const pl=/s$/i.test(m[1]),stem=m[2].replace(/s$/,"");it.push(mk(t,["¿Uno o varios? Fíjate en «"+(pl?m[1].slice(0,-1):m[1]).toLowerCase()+"» antes de «"+stem+"».","One or many? Listen to the article: in Cartagena the final s often drops."],["uno","varios"],pl?1:0))});
  if(k==="e03")pick(/[a-záéíóúñ]{2,}(ado|ada|ido|ida)\b|\b(todo|nada)\b/i).forEach(t=>{const w=(t.match(/[a-záéíóúñ]{2,}(?:ado|ada|ido|ida)\b|\b(?:todo|nada)\b/i)||[])[0];if(!w)return;
    const sh0=w.toLowerCase()==="todo"?"to'":w.toLowerCase()==="nada"?"na'":w.replace(/d([oa])$/,"$1");const oth=sh(["cansado","pescado","pelado","nada","todo","sentado","mojado"].filter(x=>x!==w.toLowerCase())).slice(0,2);
    it.push(mk(t,["En la Costa suena «"+sh0+"». ¿Qué palabra es?","On the coast it sounds like «"+sh0+"». Which word is it?"],[w.toLowerCase()].concat(oth),0))});
  if(k==="e04"){const y=pick(/(^|[^a-záéíóúñ])(para|pa')(?![a-záéíóúñ])/i).slice(0,1),n0=sh(L.filter(t=>!/(^|[^a-záéíóúñ])(para|pa')(?![a-záéíóúñ])/i.test(t))).slice(0,1);
    y.concat(n0).forEach((t,i)=>it.push(mk(t,["¿Oíste «pa'» (para)?","Did you hear «pa'» (para)?"],["Sí","No"],i===0&&y.length?0:1)))}
  if(k==="e10")pick(new RegExp("(^|[^a-záéíóúñ])("+DIM.join("|")+")(?![a-záéíóúñ])","i")).forEach(t=>{const w=DIM.find(x=>new RegExp("(^|[^a-záéíóúñ])"+x+"(?![a-záéíóúñ])","i").test(t));
    it.push(mk(t,["¿Qué palabra cariñosa (-ico, -ito) oíste?","Which warm -ico/-ito word did you hear?"],[w].concat(sh(DIM.filter(x=>x!==w)).slice(0,2)),0))});
  if(k==="e11"){const X=["¡Eche!","¡Ombe!","¡Ay, Dios mío!","¡Uy!"];pick(/¡(Eche|Ombe|Ay, Dios mío|Uy)/).forEach(t=>{const g=X.find(x=>t.indexOf(x.replace(/!$/,""))>=0);if(!g)return;
    it.push(mk(t,["¿Qué exclamación oíste?","Which exclamation did you hear?"],[g].concat(sh(X.filter(x=>x!==g)).slice(0,2)),0))})}
  if(k==="e14")pick(/\bahorita\b/i).forEach(t=>it.push(mk(t,["¿Qué palabra de tiempo oíste?","Which time word did you hear?"],["ahorita","mañana","ayer"],0)));
  if(k==="e15"){const t12=treeBy("t12");if(t12)sh(t12.questions.filter(q=>has(q.es))).slice(0,lim).forEach(q=>{const nm=whoName(q.who),o=[nm].concat(sh(["rina","tachi","cousins","baye","emily"].filter(x=>x!==q.who).map(whoName)).slice(0,2));
    it.push(mk(q.es,["📞 Es una llamada, sin caras. ¿Quién habla?","A phone call, no faces. Who's talking?"],o,0))})}
  if(k==="e16")sh(L.filter(t=>{const w=lineWho(t);return w&&w!=="you"&&WHO[w]})).slice(0,lim).forEach(t=>{const w=lineWho(t),o=[whoName(w)].concat(sh(["rina","tachi","cousins","baye"].filter(x=>x!==w).map(whoName)).slice(0,2));
    it.push(mk(t,["Varias voces en la mesa. ¿Quién habló?","Many voices at the table. Who spoke?"],o,0))});
  }catch(_){}
  let out=it.filter(Boolean).slice(0,lim);
  if(!out.length){const H=DQ(dr.hear),Sd=String(dr.standard||"").split(/,\s*/).filter(x=>x&&x!=="-"),m=Math.min(H.length,Sd.length);
    for(let i=0;i<m&&out.length<lim;i++){let o=[Sd[i]].concat(Sd.filter((x,j)=>j!==i)).slice(0,3);
      if(o.length<3)o=o.concat(sh(((D()||{}).ear_drills||[]).filter(e=>e.id!==k).map(e=>String(e.standard||"").split(/,\s*/)[0]).filter(x=>x&&x!=="-"&&o.indexOf(x)<0)).slice(0,3-o.length));
      const ex=L.find(t=>new RegExp("(^|[^a-záéíóúñ])"+Sd[i].replace(/[.*+?^${}()|[\]\\¿?]/g,"")+"(?![a-záéíóúñ])","i").test(t))||null;
      const exShow=ex?ex.replace(new RegExp("(^|[^a-záéíóúñ])("+Sd[i].replace(/[.*+?^${}()|[\]\\¿?]/g,"")+")(?![a-záéíóúñ])","i"),(m,a)=>a+H[i]):null;   /* the example shows the coastal form, not the answer */
      const q=mk(null,["En la Costa oyes «"+H[i]+"». ¿Qué es?","On the coast you hear «"+H[i]+"». What is it?"],o,0,{ex,exShow,id:"o:"+k+"."+NORM(H[i]).slice(0,30)});if(q)out.push(q)}}
  return out}
function oidoItems(n){if(n<1||n>7)return [];const d=D();if(!d||!d.ear_drills)return [];const R=DR(n);
  if(R.oidoQ&&R.oidoQ.length)return R.oidoQ;
  const ds=(ODAY[n]||[]).map(id=>d.ear_drills.find(e=>e.id===id)).filter(Boolean);let q=[];ds.forEach(dr=>{q=q.concat(oidoDrill(dr,2))});
  R.oidoQ=q.slice(0,6);return R.oidoQ}

const pillarOf=(t,p)=>{if(t&&t.call)return "oido";if((t&&usted(t.who))||(p&&(p.reg==="usted"||p.fn==="respect")))return "calle";return "reflejo"};

/* ---------- screen state ---------- */
const CP={scr:"home",day:1,step:null,i:0,ph:null,turns:[],got:null,rev:false,eye:false,res:null,t0:0,list:[],chk:null,sto:null,rate:null,radio:null,tally:null,rkit:0,back:"home",showEn:false,rv:null,mq:null};
let RT=null;   /* radio timers */
function stopRadio(){if(RT){clearTimeout(RT);RT=null}if(CP.radio)CP.radio.on=false}

/* ---------- CSS ---------- */
function css(){try{if(typeof document==="undefined"||!document.head||document.getElementById("cp124css"))return;
  const s=document.createElement("style");s.id="cp124css";s.textContent=`
.cp124 .cpFace{border-radius:8px;image-rendering:pixelated;flex:none;display:inline-grid;place-items:center;background:#2a221c;border:1px solid rgba(255,255,255,.15)}
.cp124 .cpSay{display:flex;gap:10px;align-items:flex-start}.cp124 .cpSay .q108{font-size:17px}
.cp124 .cpStep{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.04)}
.cp124 .cpStep.done{opacity:.7}.cp124 .cpStep .nm{font-size:15px}.cp124 .cpStep .pl{font-size:12px;opacity:.75}
.cp124 .cpCards{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
.cp124 .cpCard{text-align:left;padding:8px;border-radius:8px;border:1px solid rgba(244,197,66,.35);background:rgba(244,197,66,.06);min-height:72px}
.cp124 .cpCard img{width:40px;height:40px;image-rendering:pixelated;float:right;border-radius:4px;margin-left:6px}
.cp124 .cpCard .es{font-size:15px;font-weight:600}.cp124 .cpCard .en{font-size:12px;opacity:.75}
.cp124 .picOpt img{width:96px;height:96px;image-rendering:pixelated;border-radius:6px}
.cp124 .cpSoft{opacity:.82;border-left:3px dashed rgba(255,255,255,.3);padding-left:10px;background:rgba(255,255,255,.03);border-radius:6px}
.cp124 .cpHide{letter-spacing:.2em;opacity:.6}
.cp124 .cpArt{position:relative;height:96px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,.15);background:#5b8fb9}
.cp124 .cpArt .lb{position:absolute;left:8px;bottom:6px;font:600 13px/1.2 system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:2px 8px;border-radius:6px}
.cp124 .cpArt.casa{background:linear-gradient(#f7d6b0 0 62%,#c9a46a 62%)}.cp124 .cpArt.casa::before{content:"🏠";position:absolute;right:12%;bottom:8%;font-size:56px}
.cp124 .cpArt.hasbg::before,.cp124 .cpArt.hasbg::after{display:none!important}   /* a painted panel stands alone: no flat box on top of it */
.cp124 .cpArt.florida{background:linear-gradient(#7fc8f8 0 55%,#2a9d8f 55% 72%,#f4d58d 72%)}.cp124 .cpArt.florida::before{content:"🌴";position:absolute;right:14%;bottom:12%;font-size:56px}
.cp124 .cpArt.florida::after{content:"";position:absolute;left:12%;top:12%;width:34px;height:34px;border-radius:50%;background:#ffd166}
.cp124 .cpArt.llamada{background:#3d405b}.cp124 .cpArt.llamada::before{content:"📞";position:absolute;right:12%;top:14%;font-size:52px}
.cp124 .cpArt.llamada::after{content:"";position:absolute;left:8%;top:18%;width:46%;height:46%;border:2px dashed rgba(255,255,255,.5);border-radius:50%}
.cp124 .cpArt.aero{background:#9cc5e6}.cp124 .cpArt.aero::before{content:"✈";position:absolute;left:40%;top:10%;font-size:54px;color:#fff}
.cp124 .cpArt.aero::after{content:"";position:absolute;left:0;right:0;bottom:0;height:22%;background:#6b7280}
.cp124 .cpArt.florencia{background:linear-gradient(#f6bd60 0 62%,#84a59d 62%)}.cp124 .cpArt.florencia::before{content:"";position:absolute;left:38%;bottom:30%;width:78px;height:60px;background:#c8553d;border-radius:40px 40px 0 0;box-shadow:0 22px 0 -4px #f2e9e4}
.cp124 .cpArt.florencia::after{content:"";position:absolute;left:14%;bottom:30%;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:52px solid #31572c;box-shadow:300px 0 0 #31572c}
.cp124 .cpArt.mesa{background:linear-gradient(#5e3023 0 45%,#fff 45%)}.cp124 .cpArt.mesa::before{content:"";position:absolute;left:0;right:0;bottom:0;height:55%;background:repeating-conic-gradient(#c0392b 0 25%,#fff 0 50%) 0 0/24px 24px}
.cp124 .cpArt.mesa::after{content:"🥂 🍝 🍷";position:absolute;left:34%;top:22%;font-size:30px}
.cp124 .cpMap{width:100%;max-width:560px;height:auto;background:#1f1a16;border-radius:10px}
.cp124 .rate{display:flex;gap:6px}.cp124 .rate .btn{flex:1}
#cp124chip{font-weight:700}
.cp124 .cpBig{font-size:34px;line-height:1.1}.cp124 .cpMiss{text-align:left;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.04)}.cp124 .cpMiss s{opacity:.6}
.cp124 .cpGo{color:#7bd389;font-weight:700}.cp124 .cpNot{color:#f4c542;font-weight:700}.cp124 .cpPromise{border-left:3px solid #f4c542;padding-left:10px}
body.cp124on #hudNext,body.cp124on #obj72{display:none!important}
.cp124 .cpTease{text-align:left;border-left:3px solid #f4c542;padding:4px 10px;background:rgba(244,197,66,.07);border-radius:6px;display:flex;flex-direction:column;gap:2px}
.cp124 .cpSil{display:flex;gap:8px;align-items:center;padding:4px 8px;border-radius:8px;background:rgba(0,0,0,.25);border:1px dashed rgba(244,197,66,.45);align-self:flex-start}
.cp124 .cpSil .ic{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:6px;background:#c9a46a;font-size:20px}.cp124 .cpSil .ic>span{filter:brightness(0)}`;document.head.appendChild(s)}catch(_){}}

/* ---------- render helpers ---------- */
const enOn=()=>{if(CP.showEn)return true;try{return !!(document.body&&document.body.classList&&document.body.classList.contains("hz-showen"))}catch(_){return false}};
const enBtn=()=>`<button class="btn sm" data-cp="en" data-pady="1" aria-label="English">👆 ${CP.showEn?"Ocultar inglés":"English (Y)"}</button>`;
const promise=()=>{const p=D()&&D().promise;return p?`<div class="small cpPromise">🎯 ${E(p.es)} <div class="small muted hz-nogl">${E(p.en)}</div></div>`:""};
const back=(lbl)=>`<button class="btn sm" id="cpBack" data-back data-cp="back" aria-label="${E(lbl||"Volver")} · Back">◀ ${lbl||"Volver"}</button>`;
const head=(t)=>`<div class="stack e108 cp124" id="cpRoot"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${t}</h1>${back()}</div>${tripOf(CP.day)&&["step","between","offer","recap"].indexOf(CP.scr)>=0?`<div class="lbl hz-nogl">${TRIP}</div>`:""}`;
const pic=(t,s)=>{let u=null;try{u=window.HZpicFor&&window.HZpicFor(t)}catch(_){}return u?`<img alt="" src="${u}" width="${s||56}" height="${s||56}" style="width:${s||56}px;height:${s||56}px;image-rendering:pixelated;border-radius:6px;flex:none">`:""};
const spk=(t)=>has(t)?`<button class="btn sm" data-cp="say" data-v="${E(t)}" aria-label="Escuchar">🔊</button>`:"";
function art(n){const a=artOf(n);let bg="";try{const P=window.PIXART||{};const k=a==="casa"?"bg_family":a==="aero"?"bg_airport":null;if(k&&P[k])bg=` style="background:url(${P[k]}) center/cover"`}catch(_){}
  return `<div class="cpArt ${a}${bg?" hasbg":""}"${bg}><span class="lb">${ART_LBL[a]}</span></div>`}
function opts(list,cls){return `<div class="opts">${list.map((o,i)=>`<button class="opt ${cls||""}" data-cp="pick" data-v="${i}"><span class="k">${"ABC"[i]}</span><span class="c108" lang="es">${E(disp(o.es))}</span></button>`).join("")}</div>`}
function rateRow(){return `<div class="lbl">¿Cómo te salió en voz alta? <span class="small muted hz-nogl">How did it come out, aloud?</span></div>
  <div class="rate"><button class="btn" data-cp="rate" data-v="2">✅ Lo dije</button><button class="btn" data-cp="rate" data-v="1">🟡 Más o menos</button><button class="btn" data-cp="rate" data-v="0">💭 No me salió</button></div>`}
function sayLine(who,es,en,opt){opt=opt||{};const hide=opt.hide;
  return `<div class="cpSay">${face(who)}<div class="stack" style="gap:4px;flex:1"><div class="lbl">${E(whoName(who))}</div>
   ${es?`<div class="row" style="gap:8px;align-items:center">${hide?`<span class="q108 cpHide">• • • • •</span>`:`<span class="q108" lang="es">«${E(disp(es))}»</span>`}${spk(es)}${hide?"":pic(es,40)}</div>`:""}
   ${opt.gloss&&en?`<div class="small muted hz-nogl">${E(disp(en))}</div>`:""}</div></div>`}

/* ---------- home: the day screen ---------- */
function renderHome(){stopRadio();const n=CP.day,r=dayRec(n),w=weekOf(n),W=WK[w];
  if(!r){view.innerHTML=head("🗺 La Campaña")+`<div class="win stack hz-nogl"><p>Falta el curso (window.HZmi124). <span class="muted">Course data missing.</span></p></div></div>`;return wire()}
  const t=treeOf(n),nx=nextStep(n),pm=playMax(),R=DR(n),pt=partOf(n);
  const tools=`<div class="win stack"><div class="lbl">Tu campaña</div><div class="row" style="flex-wrap:wrap;gap:6px">
    <button class="btn" data-cp="map">🗺 Mapa de Charla</button><button class="btn" data-cp="bank">📖 Historias</button><button class="btn" data-cp="kit">🛟 Kit de rescate</button><button class="btn" data-cp="radio">📻 Radio Familia</button><button class="btn" data-cp="datos">✏️ Mis datos</button></div></div>`;
  if(pt===3){const n2=NP(1).length+LP(1).length;
    view.innerHTML=head(`🗺 La Campaña · Día 1 · Parte 1 ✓`)+`<div class="win stack hz-nogl">${art(n)}<div class="pix" style="font-size:15px">✅ Parte 1 lista <span class="small">· Part 1 done</span></div>
     <div class="small" lang="es">La Parte 2 son ${n2} frases más y se abre la próxima vez que abras el juego, antes del Día 2. Sin afán: por hoy ya hiciste lo tuyo.</div>
     <div class="small muted">Día 1 · Parte 2 <span>· Day 1 · Part 2</span>: ${n2} more phrases. It opens the next time you launch the game, before Day 2. No rush; you've done your part for now.</div></div>${tools}</div>`;return wire()}
  let h=head(`🗺 La Campaña · Día ${n} <span class="small">de 30</span>${dayTag(n)}`)+`<div class="win stack hz-nogl">${art(n)}${pt?`<div class="small" lang="es">Día 1 · Parte ${pt===1?1:2} · ${NP(1).length+LP(1).length} frases nuevas. ${pt===1?"La Parte 2 sigue la próxima vez que abras el juego.":"Esta es la segunda y última parte del Día 1."} <span class="muted">· Day 1 · Part ${pt===1?1:2}${pt===1?": Part 2 comes the next time you open the game.":": the second and last part of Day 1."}</span></div>`:""}
   <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><div><div class="pix" style="font-size:14px">Semana ${w}: «${E(W.es)}»</div><div class="small muted">${E(W.en)} · ${E(W.set)} <span>· ${E(W.sen)}</span></div></div>
    <div class="row" style="gap:6px">${n>1?`<button class="btn sm" data-cp="day" data-v="${n-1}" data-padlb="1">◀ Día ${n-1}<span class="p130g hz-b sh" aria-hidden="true">LB</span></button>`:""}${n<30?`<button class="btn sm" data-cp="day" data-v="${n+1}" data-padrb="1" ${n>=pm?"disabled":""}>Día ${n+1} ▶<span class="p130g hz-b sh" aria-hidden="true">RB</span></button>`:""}</div></div>
   <div class="small">${E(ttlEs(t&&t.title))}${t&&/\(/.test(t.title)?` <span class="muted hz-nogl">· ${E(ttlEn(t.title))}</span>`:""} ${R.done?(R.min?`<span class="muted">· ⚡ Día mínimo ✓ · el día completo sigue abierto <span class="hz-nogl">(full day still open)</span></span>`:`<span class="muted">· ✅ completado</span>`):""}${n>calDay()?` <span class="muted">· ${n-calDay()===1?"vas un día adelantado · one day ahead":"vas "+(n-calDay())+" días adelantado · "+(n-calDay())+" days ahead"}</span>`:""}</div></div>
   <div class="win stack hz-nogl">${stepsFor(n).map(s=>{const S0=STEP[s],dn=stepDone(n,s),l=locOK(locOf(n,s));
     return `<div class="cpStep ${dn?"done":""}"><div><div class="nm">${dn?"✅":S0.ic} ${E(S0.es)} ${S0.opt?`<span class="small muted">(opcional)</span>`:""}</div><div class="pl">${E(S0.en)}${l?" · 📍 "+E(l.place):tripOf(n)?" · "+tripOf(n):""}</div></div>
      <button class="btn sm" data-cp="open" data-v="${s}">${dn?"↻ Repetir":"▶ Aquí"}</button></div>`}).join("")}
   ${nx?`<button class="btn gold wide" data-cp="go" data-nopadx="1" data-v="${nx}">🧭 ${STEP[nx].ic} ${E(STEP[nx].es)}${locOK(locOf(n,nx))?" · te llevo (X)":""}</button>`:`<button class="btn gold wide" data-cp="recap">🏁 Resumen del día · Day recap</button>`}
   ${!R.done?`<button class="btn wide" data-cp="min">⚡ Día mínimo (3 min) <span class="small">· busy-day version</span></button>`:""}</div>
   ${n===1?`<div class="win stack hz-nogl">${promise()}</div>`:""}
   <div class="win stack"><div class="lbl">Tu campaña</div><div class="row" style="flex-wrap:wrap;gap:6px">
    <button class="btn" data-cp="map">🗺 Mapa de Charla</button><button class="btn" data-cp="bank">📖 Historias</button><button class="btn" data-cp="kit">🛟 Kit de rescate</button><button class="btn" data-cp="radio">📻 Radio Familia</button><button class="btn" data-cp="datos">✏️ Mis datos</button>${Math.max(n,curDay())>=21?`<button class="btn" data-cp="revista">🎖 Revista antes del viaje <span class="small muted">(opcional)</span></button>`:""}
    ${w===4?`<button class="btn" data-cp="italia">${TRIP}</button>`:""}</div></div></div>`;
  view.innerHTML=h;wire()}

/* ---------- opening a step ---------- */
function openStep(n,s){stopRadio();startCourse();CP.day=n;CP.step=s;CP.i=0;CP.got=null;CP.rev=false;CP.eye=false;CP.res=null;CP.rate=null;CP.played=false;CP.chk=null;CP.t0=Date.now();CP.tally={ok:0,n:0};
  CP.showEn=false;CP.mq=null;
  if(s==="escucha"){const all=escuchaLines(n),conv=all.filter(x=>x.who!=="hear"),cut=escCap(conv,8);CP.list=conv.slice(0,cut);CP.more=conv.slice(cut);CP.hearIds=all.filter(x=>x.who==="hear").map(x=>x.pid);CP.hearSt=0;CP.moreAsk=0;CP.escNo=0;CP.ph="line";CP.gloss=false;
    try{const R0=DR(n);if(!R0.st[s]&&R0.escI>0&&R0.escI<CP.list.length)CP.i=R0.escI}catch(_){}}   /* leave halfway, come back to the same line */
  if(s==="repaso"){CP.ph="chk";CP.chk=buildRepaso(n)}
  if(s==="oido"){CP.ph="chk";CP.chk={q:oidoItems(n).slice(),i:0,got:null,t0:Date.now()}}
  if(s==="frases"){CP.ph="cards";CP.bs=batches(n);CP.bi=0;if(!CP.bs.length)CP.bs=[[]]}
  if(s==="arbol"){CP.turns=treeTurns(n);CP.ph="turn"}
  if(s==="llamada"){CP.turns=callTurns(n);CP.ph="ring"}
  if(s==="finale"){CP.turns=finaleTurns(n);CP.ph="turn"}
  if(GST[s]){CP.g=giroBuild(n);CP.turns=CP.g.turns;CP.ph="gintro"}
  if(s==="historia"){const sc=storySched(n);CP.sto={ids:sc.map(x=>x.id),vers:sc.map(x=>x.ver),k:0,ph:"read",i:0,ver:sc.length?sc[0].ver:verOf(n)}}
  CP.scr="step";render()}
/* every finished step emits HZbus "camp125" and refreshes the HUD Día chip at once */
function emit125(day,step,done){try{if(window.HZbus)HZbus.emit("camp125",{day,step,done:!!done})}catch(_){}try{chipUpd()}catch(_){}}
function finishStep(){const n=CP.day,s=CP.step,R=DR(n);if(!R.st[s])R.st[s]=TD();if(s==="escucha")delete R.escI;try{save()}catch(_){}try{sfx.ok(1)}catch(_){}
  emit125(n,s,core(n).every(x=>R.st[x]));
  if((!R.done||R.min)&&core(n).every(x=>R.st[x])){
    if(!R.st.tarjeta&&!R.offered&&s!=="tarjeta"){R.offered=TD();try{save()}catch(_){}CP.scr="offer";return render()}   /* the Tarjeta is offered before the recap */
    return dayDone(n)}
  const nx=nextStep(n);CP.scr="between";CP.nx=nx;render()}
function renderBetween(){const n=CP.day,nx=CP.nx,l=nx&&locOK(locOf(n,nx));
  view.innerHTML=head(`${STEP[CP.step].ic} ¡Listo! · Día ${n}${dayTag(n)}`)+`<div class="win stack hz-nogl" style="text-align:center"><div class="pix" style="font-size:15px">✅ ${E(STEP[CP.step].es)}</div>
   ${nx?`<div class="small">Siguiente: ${STEP[nx].ic} ${E(STEP[nx].es)}${l?" · 📍 "+E(l.place):""} <span class="muted">· Next: ${E(STEP[nx].en)}</span></div>
    <button class="btn gold wide" data-cp="go" data-nopadx="1" data-v="${nx}">${l?"🧭 Vamos (X)":"▶ Seguir"}</button><button class="btn wide" data-cp="open" data-v="${nx}">▶ Hacerlo aquí mismo · do it right here</button>`:`<button class="btn gold wide" data-cp="home">🗺 Volver al día</button>`}</div></div>`;wire()}

function renderOffer(){const n=CP.day;
  view.innerHTML=head(`💌 Día ${n}${dayTag(n)} · casi listo`)+`<div class="win stack hz-nogl" style="text-align:center"><div class="cpSay" style="justify-content:center">${face("emily",64)}</div>
   <div class="pix" style="font-size:15px">💌 ¿Practicas con Emily?</div>
   <div class="small muted">Diez minutos con la Emily de verdad, con la tarjeta de hoy. Es opcional. · Ten minutes with the real Emily and today's card. Optional.</div>
   <div class="row" style="gap:6px;justify-content:center"><button class="btn gold" data-cp="offeryes">Sí</button><button class="btn" data-cp="offerno">Más tarde<span class="p130g hz-b b" aria-hidden="true">B</span></button></div>
   ${stepsFor(n).indexOf("mision")>=0&&!stepDone(n,"mision")&&!((S().mis[weekOf(n)]||{}).r==="done")?`<button class="btn wide" data-cp="open" data-v="mision">🎯 Misión real de la semana <span class="small">· this week's real-world mission</span></button>`:""}</div></div>`;wire()}

/* ---------- ✏️ Mis datos: pick, never type ---------- */
function renderDatos(){const m=ME();
  const grp=(lbl,en,key,list,cur)=>`<div class="lbl">${lbl} <span class="small muted">${en}</span></div><div class="opts">${list.map((o,i)=>`<button class="opt" data-cp="me" data-v="${key}|${i}"><span class="k">${i<26?"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[i]:""}</span><span class="c108" lang="es">${cur===o.es?"✔ ":""}${E(o.es)}</span></button>`).join("")}</div>`;
  view.innerHTML=head("✏️ Mis datos")+`<div class="win stack hz-nogl"><div class="small">Escoge de la lista: tus frases se llenan solas. Lo que no escojas, se salta. <span class="muted">Pick from the lists; your phrases fill themselves in. Anything you leave empty is skipped.</span></div>
   ${grp("¿Dónde viven tus papás?","Where your family lives","city",CITIES,m.city)}${grp("Tu santo patrón","Your patron saint","saint",SAINTS,m.saint)}${grp("¿Cuántos hermanos tienes?","How many siblings","siblings",SIBS,m.siblings)}
   <div class="small muted">«Mi mamá se llama…» no se escoge de una lista: esa frase se salta hasta que la digas tú en persona. <span class="hz-nogl">· Your mom's name isn't a list pick, so that line is left out.</span></div>
   <button class="btn gold wide" data-cp="datosok">✔ Listo</button></div></div>`;wire()}

/* go: walk there through the world (the spine) or open directly */
function go(n,s){const l=locOK(locOf(n,s));
  if(!l||typeof setNav!=="function"){return openScreenSafe(()=>openStep(n,s))}
  try{if(typeof mode!=="undefined"&&mode!=="world"&&typeof toWorld==="function")toWorld()}catch(_){}
  try{setNav(Object.assign({},l.b?{b:l.b}:{npc:l.npc},{cp124:s,cpd:n}),l.place)}catch(_){return openScreenSafe(()=>openStep(n,s))}
  try{toast("🗺 Día "+n+dayTag(n)+": "+STEP[s].ic+" "+STEP[s].es+" · 📍 "+l.place)}catch(_){}
  return true}
function openScreenSafe(f){try{if(typeof openScreen==="function")return openScreen(f)}catch(_){}return f()}

/* arrival: a short greeting in the game's own dialog box, then the step */
const HELLO={rina:["¡Ay, mijo, llegaste! Siéntate, que hoy hablamos.","Oh honey, you made it! Sit down, today we talk."],tachi:["¡Ajá, mijo! Ven acá y cuéntame.","Hey, honey! Come here and tell me."],
 cousins:["¡Ey, primo! ¿Qué más? Ven, ven.","Hey, cousin! What's up? Come, come."],emily:["¡Mi amor! Ven, que tengo algo para ti.","Love! Come, I've got something for you."],
 fredo:["¡Ey! Cuéntame algo de ti, que casi no te conozco.","Hey! Tell me something about you, I barely know you."],italia:["¡Mi amor, nos vamos para Italia! ✈","Love, we're off to Italy! ✈"]};
function arrive(s,n){n=n||curDay();const l=locOf(n,s);let k=l&&l.b==="ct_casa"?"rina":null;
  if(!k&&l&&l.npc)k=Object.keys(WHO).find(w=>WHO[w].npc===l.npc)||null;const g=k&&HELLO[k];
  const who=k?whoName(k):"";
  const openIt=()=>openScreenSafe(()=>openStep(n,s));
  try{if(g&&typeof dialog==="function"){play([g[0]]);return dialog([{who,t:g[0]}],openIt)}}catch(_){}
  return openIt()}

/* ---------- 🎧 Escucha ---------- */
/* the day's talk, then the day's listen-only phrases: recognize them, no production */
function escuchaLines(n){const t=treeOf(n);if(!t)return [];const out=[];
  if(partOf(n)!==2)t.questions.forEach(q=>{if(isNar(q.es))out.push({who:q.who,nar:stage(q.es)});else out.push({who:q.who,es:q.es,en:q.en});
    const a=q.answers[0];if(a)out.push({who:"you",es:clean(a.es),en:a.en})});
  if(partOf(n)!==2)t.curveballs.forEach(c=>{if(!isNar(c.es))out.push({who:c.who,es:c.es,en:c.en})});
  const b=out.findIndex(x=>x.who==="baye");if(b>=0&&!out[b].nar)out.splice(b,0,{who:"baye",nar:"Baye está contigo por videollamada.",nen:"Baye is with you on a video call."});   /* Baye is only ever on a call */
  LP(n).forEach(id=>{const p=ph(id);out.push({who:"hear",es:p.es,en:p.en,pid:id,note:p.stage===1})});return out}
/* Escucha plays 8 family lines (plus your replies); the rest is an optional second round. Each line gets a verb: 👍 Lo cogí / 🤔 No lo cogí. */
function escCap(L,max){let f=0;for(let i=0;i<L.length;i++){if(L[i].who!=="you"){if(f===max)return i;f++}}return L.length}
function renderEscucha(){const n=CP.day,L=CP.list,i=CP.i,l=L[i];
  if(!l&&CP.hearIds&&CP.hearIds.length&&CP.hearSt!==2){if(CP.hearSt===1)CP.hearSt=2;else{CP.hearSt=1;CP.hearIds.forEach(id=>seen(id,n));try{save()}catch(_){}
      view.innerHTML=head(`🎧 Para reconocer · <span class="small">${CP.hearIds.length}</span>`)+`<div class="win stack hz-nogl"><div class="small">Frases que vas a oír en la mesa. <span class="p130kb">Toca una para oírla.</span><span class="p130pd">Presiona A en una para oírla.</span> <span class="muted">Lines you'll hear at the table; <span class="p130kb">tap</span><span class="p130pd">press A on</span> one to hear it. No need to say them yet.</span></div>
       <div class="cpCards">${CP.hearIds.map(id=>{const p=ph(id);return p?`<button class="cpCard" data-cp="card" data-v="${id}">${pic(p.es,40)}<div class="es" lang="es">${E(disp(p.es))} ${has(p.es)?"🔊":""}</div><div class="en">${E(disp(p.en))}</div></button>`:""}).join("")}</div>
       <button class="btn gold wide" data-cp="next">▶ Seguir <span class="small">· continue</span></button></div></div>`;return wire()}}
  if(!l){if(CP.more&&CP.more.length&&!CP.moreAsk){CP.moreAsk=1;const m=CP.more.filter(x=>x.who!=="you").length;
      view.innerHTML=head(`🎧 Escucha · ✅`)+`<div class="win stack hz-nogl"><div class="lbl">¡Listo! ${CP.escNo?`${CP.escNo} ${CP.escNo===1?"frase vuelve":"frases vuelven"} mañana en 🔁 Repaso.`:"Lo cogiste todo."}</div>
       <div class="small muted">Done. ${CP.escNo?"The ones you didn't catch come back tomorrow.":"You caught everything."} ¿Oyes ${m} más? Es opcional. · ${m} more lines, optional.</div>
       <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn gold" data-cp="done">✅ Terminar</button><button class="btn" data-cp="escmore">🎧 ${m} más</button></div></div></div>`;return wire()}
    return finishStep()}
  const you=l.who==="you",hear=l.who==="hear",fam=L.filter(x=>x.who!=="you"),pos=Math.max(1,L.slice(0,i+1).filter(x=>x.who!=="you").length);   /* the counter counts the family's lines only */
  if(hear){seen(l.pid,n);try{save()}catch(_){}}
  const youRow=`<div class="cpSay cpSoft">${face("you",36)}<div class="stack" style="gap:4px;flex:1"><div class="lbl">Tú dirías:</div><span class="q108" lang="es">«${E(disp(l.es))}»</span>
    ${CP.gloss?`<div class="small muted hz-nogl">${E(disp(l.en))}</div>`:""}<div class="small muted">(pronto lo dirás tú) <span class="hz-nogl">· soon you'll say it</span></div></div></div>`;
  const hearRow=()=>`<div class="cpSay cpSoft"><div class="stack" style="gap:4px;flex:1"><div class="lbl">🎧 ${l.note?(has(l.es)?"Lo vas a oír en la mesa":"Léela"):"Para reconocer, todavía no para decir"}</div>
    <div class="row" style="gap:8px;align-items:center"><span class="q108" lang="es">«${E(disp(l.es))}»</span>${spk(l.es)}${pic(l.es,40)}</div>
    ${CP.gloss?`<div class="small muted hz-nogl">${E(disp(l.en))}</div>`:""}<div class="small muted hz-nogl">${l.note?(has(l.es)?"You'll hear this at the table.":"Read this one; no recording yet."):"Recognize it for now; no need to say it yet."}</div></div></div>`;
  view.innerHTML=head(`🎧 Escucha · <span class="small">${pos}/${fam.length}</span>`)+`<div class="win stack hz-nogl">
   <div class="small muted">${silent(n)?"Solo escucha. Todavía no hablas: tu oído primero. · Just listen; your ear comes first.":"Escucha la conversación de hoy. <span class='p130kb'>Toca</span><span class='p130pd'>Presiona A en</span> 👆 si no entiendes. · Listen to today's talk; tap 👆 for a gloss."}</div>
   ${you?youRow:hear?hearRow():l.nar?`<div class="nar108 small">(${E(l.nar)})${l.nen?` <span class="muted">${E(l.nen)}</span>`:""}</div>`:sayLine(l.who,l.es,l.en,{gloss:CP.gloss})}
   ${!you&&!hear&&l.es&&!has(l.es)?`<div class="small muted">🔇 Sin audio todavía · no recording yet</div>`:""}
   <div class="row" style="gap:6px;flex-wrap:wrap">${!you&&l.es?`<button class="btn gold" data-cp="got">👍 Lo cogí <span class="small">· got it</span></button><button class="btn" data-cp="nogot">${CP.gloss?"▶ Siguiente":"🤔 No lo cogí"} <span class="small">${CP.gloss?"· next":"· show me"}</span></button>`:`<button class="btn gold" data-cp="next">▶ Siguiente</button>${l.es?`<button class="btn" data-cp="gloss">👆 ¿Qué diría?</button>`:""}`}${!you&&!hear&&l.es&&has(l.es)?`<button class="btn" data-cp="say" data-v="${E(l.es)}">🔁 Otra vez</button>`:""}</div></div></div>`;
  wire();if(!you&&l.es&&!CP.played){CP.played=true;play([l.es])}}   /* autoplay skips the player's own (silent) lines */

/* ---------- 🎯 Frases nuevas ---------- */
/* only the day's SAY phrases are carded (≤8). English fades: from week 2, or once a phrase is ⭐ owned, it hides behind 👆 / Y. */
function renderFrases(){const n=CP.day,c=S();if(!CP.bs){CP.bs=batches(n);CP.bi=0}const ids=batchIds(),nb=CP.bs.length;
  if(CP.ph==="cards"){ids.forEach(id=>seen(id,n));try{save()}catch(_){}
    const fade=id=>!enOn()&&(weekOf(n)>=2||!!c.own[id]);
    view.innerHTML=head(`🎯 Frases nuevas · Día ${n}${dayTag(n)}${nb>1?` · <span class="small">tanda ${CP.bi+1} de ${nb}</span>`:""}`)+`<div class="win stack hz-nogl"><div class="small">Tus movimientos nuevos${nb>1?" ("+ids.length+", y luego un repaso corto)":""}. Elige una carta para oírla. <span class="muted">Your new moves; pick a card to hear it.</span></div>
     <div class="cpCards">${ids.map(id=>{const p=ph(id);if(!p)return "";return `<button class="cpCard" data-cp="card" data-v="${id}">${pic(p.es,40)}<div class="es" lang="es">${E(disp(p.es))} ${has(p.es)?"🔊":""}</div><div class="en">${fade(id)?"👆":E(disp(p.en))}${c.own[id]?" · ⭐":""}</div></button>`}).join("")}</div>
     <div class="row" style="gap:6px;flex-wrap:wrap">${ids.some(fade)||CP.showEn?enBtn():""}</div>
     <button class="btn gold wide" data-cp="chk">¿Lo reconoces? ▶ <span class="small">· quick check</span></button></div></div>`;return wire()}
  if(!CP.chk)CP.chk=buildCheck(n,ids,CP.bi===0);return renderChk()}
/* one renderer for 🎯 checks, 🔁 Repaso and 👂 Oído: Spanish prompt or the family's voiced question; English only after the pick or with 👆 / Y */
function renderChk(){const n=CP.day,s=CP.step,K=CP.chk,q=K&&K.q[K.i];
  if(!q){if(s==="frases"&&CP.bi+1<(CP.bs||[]).length){CP.bi++;CP.ph="cards";CP.chk=null;return render()}if(s==="minimo")return minTree();return finishStep()}
  const T=s==="repaso"?"🔁 Repaso":s==="oido"?"👂 Oído y yo":s==="minimo"?"⚡ Día mínimo":q.mode==="pic"?"🎯 ¿Qué significa?":"🎯 ¿Qué dirías?";
  const hidden=q.hide&&!K.eye&&K.got==null;
  let h=head(`${T} · <span class="small">${K.i+1}/${K.q.length}</span>`)+`<div class="win stack hz-nogl">`;
  if(s==="repaso"&&K.i===0)h+=`<div class="small muted">Lo que toca repasar hoy, lo más olvidado primero. · What's due today, weakest first.</div>`;
  if(s==="minimo"&&K.i===0)h+=`<div class="small muted">Versión corta: unas preguntas y una charla. El día cuenta igual. · Busy-day version: a few questions and one short talk; the day still counts.</div>`;
  if(q.rv)h+=`<div class="lbl cpRv">🔁 Otra oportunidad <span class="small muted">· another shot</span></div>`;
  if(q.mode==="oid"){h+=`<div class="lbl" lang="es">${E(q.prompt[0])}</div>${enOn()||K.got!=null?`<div class="small muted">${E(q.prompt[1])}</div>`:""}`;
    if(q.line)h+=`<div class="row" style="gap:8px;align-items:center">${hidden?`<span class="q108 cpHide">• • • • •</span>`:`<span class="q108" lang="es">«${E(disp(q.line))}»</span>`}${spk(q.line)}</div>`;
    else if(q.ex)h+=`<div class="small">Ejemplo: <span lang="es">«${E(disp(K.got!=null?q.ex:(q.exShow||q.ex)))}»</span> ${spk(q.ex)}</div>`}
  else if(q.mode==="pic")h+=`<div class="row" style="gap:8px;align-items:center"><span class="q108" lang="es">«${E(disp(q.o[q.ans].es))}»</span>${spk(q.o[q.ans].es)}</div>`;
  else if(q.mode==="cue")h+=`<div class="lbl">${E(whoName(q.cue.who))} te habla. ¿Qué le contestas?</div>`+sayLine(q.cue.who,q.cue.es,q.cue.en,{hide:hidden,gloss:K.got!=null||enOn()});
  else if(q.mode==="heard")h+=`<div class="lbl">🎧 Escucha. ¿Qué oíste?</div><div class="row" style="gap:8px;align-items:center">${hidden?`<span class="q108 cpHide">• • • • •</span>`:""}${spk(q.o[q.ans].es)}</div>`;
  else h+=`<div class="lbl" lang="es">${E(q.sit[0])}</div>${enOn()||K.got!=null?`<div class="small muted">${E(q.sit[1])}</div>`:""}`;
  if(K.got==null){
    if(q.mode==="pic")h+=`<div class="opts">${q.o.map((x,i)=>`<button class="opt picOpt" data-cp="pick" data-v="${i}" aria-label="Opción ${"ABC"[i]}"><span class="k">${"ABC"[i]}</span>${pic(x.es,96)}</button>`).join("")}</div>`;
    else if(q.mode==="oid")h+=`<div class="opts">${q.o.map((o,i)=>`<button class="opt" data-cp="pick" data-v="${i}"><span class="k">${"ABC"[i]}</span><span class="c108 oid" lang="es">${E(o.es)}</span></button>`).join("")}</div>`;
    else h+=opts(q.o);
    h+=`<div class="row" style="gap:6px;flex-wrap:wrap">${hidden?`<button class="btn sm" data-cp="eye">👁 Ver texto</button>`:""}${q.mode==="sit"||q.mode==="cue"||q.mode==="oid"?enBtn():""}</div>`}
  else{const r=q.o[q.ans];
    if(q.mode==="oid")h+=`<div class="pix" style="font-size:15px" lang="es">${K.got?"✔ ":"👉 "}${E(r.es)}</div>${q.line?`<div class="small" lang="es">«${E(disp(q.line))}» ${spk(q.line)}</div>`:""}<div class="small muted">${E(q.fb||"")}</div>`;
    else h+=`<div class="pix" style="font-size:15px" lang="es">${K.got?"✔ ":"👉 "}${E(disp(r.es))} ${spk(r.es)}</div><div class="small muted">${E(disp(r.en||""))}</div>${pic(r.es,72)}`;
    if(!K.got)h+=`<div class="small">Casi. Esta es, y seguimos igual. <span class="muted">Close; this is it, same progress.</span></div>`;
    if(q.say&&sayAloud(n)&&K.rate==null)h+=`<div class="pix" style="font-size:14px">💭 Ahora dila en voz alta</div>`+rateRow();else h+=`<button class="btn gold wide" data-cp="next">Seguir ▶</button>`}
  view.innerHTML=h+`</div></div>`;wire();
  if(K.got==null&&!K.played){K.played=true;const a=q.mode==="oid"?q.line:q.mode==="pic"?q.o[q.ans].es:q.mode==="cue"?q.cue.es:q.mode==="heard"?q.o[q.ans].es:null;if(a)play([a])}}
/* the check: 2-3 of the batch, plus (first batch) the most-due old phrase instead of a random one */
function buildCheck(n,bids,withOld){const day=NP(n),ids=bids||(batches(n)[0]||[]),c=S();if(withOld==null)withOld=true;
  const old=Object.keys(c.seen).filter(id=>okP(id)&&c.seen[id]<TD()&&day.indexOf(id)<0);
  let pickN=sh(ids).slice(0,3);const due=withOld?dueIds(4).filter(x=>day.indexOf(x)<0):[];
  if(due.length&&pickN.length>=3)pickN=pickN.slice(0,2).concat(due[0]);
  const pool=ids.concat(old,day,LP(n)),avoid=new Set(),q=pickN.map(id=>mkQ(id,pool,{pic:true,say:true,avoid})).filter(Boolean);
  return {q,i:0,got:null,t0:Date.now(),pool}}
function pickCheck(i){const K=CP.chk,q=K.q[K.i];if(!q||K.got!=null)return;const ok=i===q.ans,c=S(),n=CP.day,s=CP.step;
  /* the same XP right or wrong (a miss shows the line and «same progress», so it gets it); an 🔁 Otra oportunidad item earns none of its own,
     so a check pays the same whether you missed or not. A revenge item is always reported as "recent", never from memory. */
  if(q.mode==="oid"){const kind=q.rv?"recent":K.eye||enOn()?"help":q.line||q.ex?"audio":"cold";   /* 👁 Ver texto or English = helped, never "from memory" */report(q.id,1,ok,kind,q.o.length,"oido",q.line||q.prompt[0],Date.now()-K.t0,false);
    logPick(n,{s,id:q.id,es:q.o[q.ans].es,pk:(q.o[i]||{}).es||"",ok,fam:q.line||null,who:null,oid:1});
    if(!ok)revengeQ(q,K,n);
    K.got=ok;try{ok?sfx.ok(1):sfx.tap()}catch(_){}if(!q.rv)try{gainXP(1)}catch(_){}try{save()}catch(_){}return render()}
  const p=ph(q.pid)||null,nw=minNew(q.pid),kind=q.rv?"recent":K.eye||enOn()?"help":q.hide?"audio":kindOf(q.pid||q.id);if(q.pid&&!nw)seen(q.pid,n);
  if(q.pid){c.ok[q.pid]=(c.ok[q.pid]||0)+(ok?1:0);if(ok&&kind!=="recent"&&kind!=="help"&&!nw)own(q.pid)}
  if(ok&&!q.rv&&(s==="repaso"||s==="minimo")){if(q.pid)delete c.queue[q.pid];if(q.tq)c.tq=c.tq.filter(x=>!(x.t===q.tq.t&&x.qi===q.tq.qi))}
  report(q.id,q.L||Lph(p),ok,kind,q.o.length,q.cue||kind==="audio"||q.mode==="heard"?"oido":pillarOf(null,p),q.o[q.ans].es,Date.now()-K.t0,false);
  logPick(n,{s,id:q.id,pid:nw?null:q.pid,es:q.o[q.ans].es,en:q.o[q.ans].en||"",pk:(q.o[i]||{}).es||"",ok,fam:q.cue?q.cue.es:null,who:q.cue?q.cue.who:null,t:nw?null:q.t,qi:nw?null:q.qi});
  if(!ok)revengeQ(q,K,n);
  K.got=ok;try{ok?sfx.ok(1):sfx.tap()}catch(_){}if(!q.rv)try{gainXP(2)}catch(_){}try{save()}catch(_){}render()}
/* ⚡ Día mínimo: after the check, one Árbol turn from the day, then the day is done (tagged min) */
function minTree(){const n=CP.day,t=treeTurns(n).find(x=>x.kind==="q");if(!t)return minDone(n);
  CP.turns=[t];CP.ph="turn";CP.i=0;CP.got=null;CP.rev=false;CP.eye=false;CP.res=null;CP.rate=null;CP.played=false;CP.t0=Date.now();return render()}
function minDone(n){const R=DR(n);R.st.minimo=TD();R.min=true;try{save()}catch(_){}
  emit125(n,"minimo",true);if(!R.done)return dayDone(n);CP.scr="recap";return render()}
function openMin(n){stopRadio();startCourse();CP.day=n;CP.step="minimo";CP.i=0;CP.got=null;CP.rev=false;CP.eye=false;CP.res=null;CP.rate=null;CP.played=false;
  CP.t0=Date.now();CP.tally={ok:0,n:0};CP.showEn=false;CP.mq=null;CP.turns=[];CP.ph="chk";CP.chk=buildMin(n);CP.scr="step";
  if(!CP.chk.q.length)return minTree();return render()}
/* say it aloud after the pick: its own production card (cpa:); 🟡 Más o menos = helped success (Hard), never a lapse */
function rateChk(v){const K=CP.chk,q=K&&K.q[K.i];if(!q||K.got==null||K.rate!=null)return;v=+v;K.rate=v;
  report("cpa:"+(q.pid||q.id),q.L||2,v>=1,v===1?"help":"prod",1,"flujo",q.o[q.ans].es,null,true);if(v===2&&q.pid)own(q.pid);try{save()}catch(_){}
  K.i++;K.got=null;K.rate=null;K.played=false;K.eye=false;CP.showEn=false;K.t0=Date.now();render()}

/* ---------- 🌳 Árbol / 📞 Llamada / 🥂 finale: turns ---------- */
function renderTurns(){const n=CP.day,s=CP.step,T=CP.turns,t=T[CP.i];if(!t)return s==="minimo"?minDone(n):GST[s]?giroEnd162():finishStep();
  const call=s==="llamada",fin=s==="finale",cw=call?caller(n):null,gi=!!GST[s]&&CP.g;
  if(call&&CP.ph==="ring"){view.innerHTML=head(`📞 Llamada · Día ${n}${dayTag(n)}`)+`<div class="win stack hz-nogl" style="text-align:center">${art(n)}<div class="cpSay" style="justify-content:center">${face(cw,64)}</div>
    <div class="pix" style="font-size:16px">📞 ¡${E(whoName(cw))} te está llamando!</div><div class="small muted">${cw==="baye"?(weekOf(n)>=4?"Baye video-calls you in Florence.":"Baye calls from Lebanon; the family joins the call."):weekOf(n)>=2&&cw==="rina"?"Rina calls from Florida.":"A family call."} Audio first: the words stay hidden until 👁. Answer aloud, then pick.</div>
    <button class="btn gold wide" data-cp="answer">📞 Contestar</button></div></div>`;return wire()}
  const title=call?`📞 ${E(whoName(t.who&&t.who!=="you"&&WHO[t.who]?t.who:cw))} · <span class="small">${CP.i+1}/${T.length}</span>`:fin?`🥂 📱 Videollamada con Baye · <span class="small">${CP.i+1}/${T.length}</span>`:gi?`🌀 ${E(GIRO[gi.k].es)} · <span class="small">${CP.i+1}/${T.length}</span>${gi.k==="mesa"?` · <span aria-label="corazones">${hearts162(gi)}</span>`:""}`:`🌳 Árbol · <span class="small">${CP.i+1}/${T.length}</span>`;
  const hide=(call||(gi&&t.aud))&&!CP.eye&&has(t.es)&&CP.got==null;
  let h=head(title)+`<div class="win stack hz-nogl">${fin&&CP.i===0?art(n):""}`;
  if(t.nar)h+=`<div class="nar108 small">(${E(t.nar)})${t.nen?` <span class="muted">${E(t.nen)}</span>`:""}</div>`;
  if(t.ask)h+=`<div class="lbl">↩ Ahora te toca: pregúntale algo a ${E(whoName(t.who))}. <span class="small muted">Your turn: ask something back.</span></div>`;
  if(t.es)h+=sayLine(t.who,t.es,t.en,{hide,gloss:CP.got!=null||CP.res});
  if(t.es&&call&&!has(t.es))h+=`<div class="small muted">🔇 Sin audio todavía: aquí va el texto · no recording yet, so the text shows</div>`;
  if(CP.res)h+=`<div class="win stack" style="background:rgba(80,160,255,.08)"><div class="small">🛟 Tú: «${E(disp(CP.res.es))}»</div><div class="small">${E(whoName(t.who))} ${pl(t.who)?"lo repiten":"lo repite"} más despacio${CP.res.pic?(pl(t.who)?" y te lo muestran":" y te lo muestra"):""}. ¡Así se hace: pedir ayuda también es hablar! <span class="muted">They repeat it slower. Asking for help is speaking too.</span></div></div>`;
  if(CP.got==null){
    const needSay=sayAloud(n)&&!t.noSay&&!t.g162&&!CP.rev;   /* the Giro is a listening round: no say gate */
    if(needSay)h+=`<div class="pix" style="font-size:15px">💭 Dilo en voz alta</div><div class="small muted">Say your answer out loud first; then see the options.</div><button class="btn gold wide" data-cp="reveal">👁 Ya lo dije · ver opciones</button>`;
    else h+=(silent(n)?`<div class="small muted">Escoge la respuesta que encaja. · Pick the reply that fits.</div>`:"")+opts(t.opts);
    h+=`<div class="row" style="gap:6px;flex-wrap:wrap">${t.es&&has(t.es)?`<button class="btn sm" data-cp="say" data-v="${E(t.es)}">🔁 Otra vez</button>`:""}${hide?`<button class="btn sm" data-cp="eye">👁 Ver texto</button>`:""}<button class="btn sm" data-cp="rescue">🛟 Rescate</button></div>`}
  else{const r=t.right;
    h+=`<div class="you108"><div class="row" style="gap:8px;align-items:center">${face("you",32)}<span class="q108" lang="es">«${E(disp(r.es))}»</span>${spk(r.es)}</div>${r.st?`<div class="small muted">(${E(r.st)})</div>`:""}<div class="small muted">${E(disp(r.en))}</div></div>`;
    h+=CP.got?`<div class="small">✔ ¡Eso! ${E(whoName(t.who))} ${pl(t.who)?"sonríen":"sonríe"}.</div>`:`<div class="small">Casi. ${E(whoName(t.who))} ${pl(t.who)?"te ayudan":"te ayuda"} con la frase y la charla sigue igual. <span class="muted">Close: they help you with the line; the talk goes on the same.</span></div>`;
    if(gi&&gi.k==="mesa"&&!CP.got)h+=`<div class="small">💔 −1 ❤ · ${hearts162(gi)}${gi.hp<=0?` · Se acabaron los ❤: esta ronda la gana la mesa. <span class="muted">Out of ❤: the table takes this round.</span>`:""}</div>`;
    if(t.q)h+=`<div class="small muted hz-nogl">ℹ ${E(t.q)}</div>`;
    if(t.noSay&&sayAloud(n))h+=`<div class="small muted">Esta frase llega más adelante: por ahora solo reconócela. <span class="hz-nogl">· This line comes later; recognize it for now.</span></div>`;
    if(t.story&&storyObj(t.story))h+=`<div class="small muted">📖 Aquí cabe tu historia: «${E(storyObj(t.story).title.replace(/\s*\([^)]*\)/g,""))}». · Your story fits here.</div>`;
    if(sayAloud(n)&&!t.noSay&&!t.g162&&CP.rate==null)h+=rateRow();else h+=`<button class="btn gold wide" data-cp="next">Seguir ▶</button>`}
  view.innerHTML=h+`</div></div>`;wire();
  if(CP.got==null&&!CP.res&&t.es&&!CP.played){CP.played=true;play([t.es])}}
function pickTurn(i){const t=CP.turns[CP.i];if(!t||CP.got!=null)return;const o=t.opts[i];if(!o)return;const ok=!!o.ok,n=CP.day,p=ph(t.id);
  /* a pick after 🛟 Rescate is a helped answer (Hard), so the line comes back sooner */
  const kind=CP.res?"help":CP.step==="llamada"&&!CP.eye&&has(t.es)?"audio":kindOf(t.id),nw=minNew(ph(t.id)?t.id:null)||minNew(pidOf(t.right.es));if(!nw)seen(t.id,n);
  logPick(n,{s:CP.step,id:t.id,pid:nw?null:pidOf(t.right.es),es:t.right.es,en:t.right.en,pk:o.es,ok,fam:t.es||null,who:t.who,t:t.kind==="q"&&!nw?t.t:null,qi:t.kind==="q"&&!nw?t.qi:null});
  report(t.id,t.L||weekOf(n),ok,kind,3,pillarOf(t,p),t.right.es,Date.now()-CP.t0,false);
  if(ok&&kind!=="recent"&&!nw)own(t.id);const c=S();c.ok[t.id]=(c.ok[t.id]||0)+(ok?1:0);
  if(t.t){const tr=c.tr[t.t]=c.tr[t.t]||{q:{},said:0,n:0};tr.n++;if(ok&&t.kind==="q")tr.q[t.qi]=1;if(ok&&t.kind==="ab")tr.ab=1}
  if(GST[CP.step]&&CP.g){const G0=CP.g;G0.n++;if(ok)G0.ok++;else if(G0.k==="mesa")G0.hp=Math.max(0,G0.hp-1)}   /* a ❤ is an in-game stake only; the miss is logged and queued as usual */
  CP.got=ok;CP.tally.n++;if(ok)CP.tally.ok++;try{ok?sfx.ok(1):sfx.tap()}catch(_){}try{gainXP(2)}catch(_){}   /* same XP on a miss */try{save()}catch(_){}render()}
function rateTurn(v){const t=CP.turns[CP.i];if(!t||CP.got==null||CP.rate!=null)return;v=+v;CP.rate=v;const c=S();
  report("cpa:"+t.id,t.L||weekOf(CP.day),v>=1,v===1?"help":"prod",1,"flujo",t.right.es,null,true);   /* its own production card; 🟡 = Hard */
  if(v===2){if(!minNew(ph(t.id)?t.id:null))own(t.id);if(t.t){const tr=c.tr[t.t]=c.tr[t.t]||{q:{},said:0,n:0};tr.said++}}try{save()}catch(_){}nextTurn()}
function nextTurn(){CP.i++;if(GST[CP.step]&&CP.g&&CP.g.k==="mesa"&&CP.g.hp<=0)CP.i=CP.turns.length;CP.got=null;CP.rev=false;CP.eye=false;CP.res=null;CP.rate=null;CP.played=false;CP.t0=Date.now();render()}
function rescue(){const t=CP.turns[CP.i];const kit=(D()&&D().rescue_kit)||[];if(!kit.length)return;
  const reg=usted(t&&t.who)?"usted":"tú";const fit=kit.filter(r=>r.reg===reg||r.reg==="tú/usted");const r=fit[CP.rkit++%fit.length]||kit[0];
  const c=S();c.res++;DR(CP.day).res++;c.kit[r.id]=(c.kit[r.id]||0)+1;CP.res={es:r.es,id:r.id,pic:!!(t&&t.es&&pic(t.es))};CP.eye=true;CP.rev=CP.rev||false;
  try{save()}catch(_){}try{sfx.tap()}catch(_){}render();play([r.es].concat(t&&t.es?[t.es]:[]))}

/* ---------- 📖 Tu historia ---------- */
function storyObj(sid){return (D()?D().stories:[]).find(s=>s.id===sid)||null}
function renderHistoria(){const n=CP.day,H=CP.sto,sid=H.ids[H.k],so=sid&&storyObj(sid);if(!so)return finishStep();const v=so[H.ver],es=v.es,en=v.en;
  const fill=x=>E(disp(x)).replace(/\[([a-zñáéíóú]+)\]/gi,'<b style="color:#f4c542">[$1]</b>');
  const fadeEn=weekOf(n)>=2&&!enOn();   /* from week 2 the English lines hide behind 👆 / Y */
  let h=head(`📖 Tu historia · <span class="small">${E(so.title)}</span>`)+`<div class="win stack hz-nogl">`;
  if(H.ph==="read"){h+=`<div class="small muted">${H.ver==="day25"?"versión completa":"versión corta"}. ${es.some(has)?"Lee y escucha":"Lee"}. ${(so.fill_in||[]).length?"Tus datos reales van en ✏️ Mis datos.":""} · ${H.ver==="day25"?"Full version. ":"Short version. "}${es.some(has)?"Read and listen":"Read"}${(so.fill_in||[]).length?"; add your real details under My details":""}.</div>`+
    es.map((x,i)=>blank(x)?"":`<div class="row" style="gap:8px;align-items:center"><span class="q108" lang="es">${fill(x)}</span>${spk(x)}</div>${fadeEn?"":`<div class="small muted" style="margin-top:-4px">${E(disp(en[i]))}</div>`}`).join("")+
    (so.note?`<div class="small muted">ℹ ${E(so.note)}</div>`:"")+
    `<div class="row" style="gap:6px;flex-wrap:wrap">${weekOf(n)>=2?enBtn():""}${es.some(has)?`<button class="btn" data-cp="sayall">▶ Escuchar todo</button>`:""}${(so.fill_in||[]).length?`<button class="btn" data-cp="datos">✏️ Mis datos</button>`:""}${silent(n)?`<button class="btn gold wide" data-cp="snext">${es.some(has)?"✔ Escuchada · done listening":"✔ Leída · done reading"}</button>`:`<button class="btn gold wide" data-cp="mem">💭 Ahora de memoria ▶</button>`}</div>`}
  else{const i=nextVis(es,H.i);H.i=i;if(i>=es.length){h+=`<div class="pix" style="font-size:15px">✔ Historia ensayada</div><div class="small muted">${E(storyLine(sid,H.ver))}</div><button class="btn gold wide" data-cp="snext">Seguir ▶</button>`}
   else{const vis=es.map((x,k)=>k).filter(k=>!blank(es[k]));h+=`<div class="lbl">Línea ${vis.indexOf(i)+1} de ${vis.length}</div>`;
    /* the cue is the line before it, in Spanish (or the title for the first line); English only on request */
    const pv=vis.indexOf(i)>0?es[vis[vis.indexOf(i)-1]]:null,tt=so.title.replace(/\s*\([^)]*\)/g,"");
    if(!H.show)h+=`<div class="q108 cpHide">• • • • •</div><div class="small" lang="es">${pv?`Después de: «${E(disp(pv))}»`:`Empieza tu historia: «${E(tt)}»`}</div>${enOn()?`<div class="small muted">Hint: ${E(disp(en[i]))}</div>`:""}<div class="row" style="gap:6px">${enBtn()}</div><div class="pix" style="font-size:14px">💭 Dila en voz alta, de memoria</div><button class="btn gold wide" data-cp="show">👁 Ya la dije · mostrar</button>`;
    else h+=`<div class="row" style="gap:8px;align-items:center"><span class="q108" lang="es">${fill(es[i])}</span>${spk(es[i])}</div>${rateRow()}`}}
  view.innerHTML=h+`</div></div>`;wire()}
function storyLine(sid,ver){const s=S().sto[sid]||{},m=s[ver]||{};const E0=(storyObj(sid)||{day7:{es:[]}})[ver].es,L=E0.filter(x=>!blank(x)).length;let o=0,y=0;for(let i=0;i<E0.length;i++){if(blank(E0[i]))continue;if(m[i]===2)o++;else if(m[i]===1)y++}return `✅ ${o} · 🟡 ${y} · de ${L} líneas`}
function rateStory(v){const H=CP.sto,sid=H.ids[H.k],so=storyObj(sid);if(!so||!H.show)return;v=+v;const c=S(),s=c.sto[sid]=c.sto[sid]||{},m=s[H.ver]=s[H.ver]||{};
  m[H.i]=Math.max(m[H.i]==null?-1:m[H.i],v);const id=sid+"."+H.ver+"."+H.i;seen(id,CP.day);
  report(id,H.ver==="day25"?3:2,v>=1,v===1?"help":"prod",1,"flujo",so[H.ver].es[H.i],null,true);   /* 🟡 = helped success */H.i=nextVis(so[H.ver].es,H.i+1);H.show=false;try{save()}catch(_){}render()}
function nextStory(){const H=CP.sto;if(H.k+1<H.ids.length){H.k++;if(H.vers&&H.vers[H.k])H.ver=H.vers[H.k];H.ph="read";H.i=0;H.show=false;return render()}if(CP.scr==="step")return finishStep();CP.scr="bank";render()}

/* ---------- 💌 Tarjeta de Emily ---------- */
/* the card names stories by title, never by id; versions by length */
const cardTxt=x=>disp(x).replace(/\bs(0[1-9]|10)\b/g,id=>{const so=storyObj(id);return so?"«"+so.title.replace(/\s*\([^)]*\)/g,"")+"»":"tu historia"}).replace(/\(day-7( versions?)?\)/g,"(versión corta)").replace(/day-25 versions?/g,"full versions").replace(/day-7 versions?/g,"short versions");
function renderTarjeta(){const n=CP.day,r=dayRec(n),t=treeOf(n),ids=NP(n).slice(0,5);
  /* nothing is pre-focused on «Hecho»: the neutral «Luego» gets the focus ring */
  view.innerHTML=head(`💌 Tarjeta de Emily · Día ${n}${dayTag(n)}`)+`<div class="win stack hz-nogl"><div class="cpSay">${face("emily",56)}<div class="stack" style="gap:4px"><div class="lbl">10 minutos con la Emily de verdad</div><div class="small muted">Ten minutes with Emily in real life. Show her this card.</div></div></div>
   <div><div class="lbl">🌳 Árbol</div><div>${E(ttlEs(t&&t.title))}${t&&/\(/.test(t.title)?` <span class="small muted hz-nogl">· ${E(ttlEn(t.title))}</span>`:""}</div></div>
   <div><div class="lbl">🎯 Cinco frases</div>${ids.map(id=>{const p=ph(id);return p?`<div><b lang="es">${E(disp(p.es))}</b> <span class="small muted">${E(disp(p.en))}</span></div>`:""}).join("")}</div>
   <div><div class="lbl">🎭 Su papel · her role</div><div class="small">${E(cardTxt(r.emily_card||""))}</div></div>
   ${DR(n).st.tarjeta?`<div class="small">✅ Hecha el ${E(DR(n).st.tarjeta)}</div>`:""}
   <button class="btn wide" data-cp="home" data-focus>Luego · later</button><button class="btn gold wide" data-cp="done">💌 Hecho con Emily · done</button></div></div>`;wire()}

/* ---------- 🎯 Misión real ---------- */
/* after ✅ or 🟡, three tap questions (an after-action review). The phrase he says he lacked goes into tomorrow's Repaso. No score changes. */
function misPool(n){const w=weekOf(n),c=S(),out=[];for(let k=1;k<=Math.max(n,1);k++){if(weekOf(k)!==w)continue;NP(k).forEach(id=>{if(out.indexOf(id)<0)out.push(id)})}
  const notOwn=out.filter(id=>!c.own[id]);return sh(notOwn.length>=3?notOwn:out).slice(0,3)}
function renderMision(){const n=CP.day,w=weekOf(n),m=(D().missions||{})[w]||"",c=S(),rec=c.mis[w],Q=CP.mq;
  if(Q){const qs=[["🛟 ¿Usaste el kit de rescate?","Did you use the rescue kit?",[["kit0","No"],["kit1","1 o 2 veces"],["kit3","3 o más"]]],
      ["🤔 ¿Qué te faltó?","What did you lack? It comes back tomorrow in Repaso.",Q.pool.map(id=>["p:"+id,disp(ph(id).es)]).concat([["otra","Otra cosa"],["nada","Nada: me salió"]])],
      ["👂 ¿Entendiste lo que te contestaron?","Did you understand their answer?",[["und2","Sí"],["und1","Más o menos"],["und0","No mucho"]]]];
    const q=qs[Q.k];if(!q)return finishStep();
    view.innerHTML=head(`🎯 Misión real · ${Q.k+1}/3`)+`<div class="win stack hz-nogl"><div class="lbl">${q[0]}</div><div class="small muted">${q[1]}</div>
     <div class="opts">${q[2].map((o,i)=>`<button class="opt" data-cp="mq" data-v="${E(o[0])}"><span class="k">${"ABCDE"[i]}</span><span class="c108 mq" lang="es">${E(o[1])}</span></button>`).join("")}</div></div></div>`;return wire()}
  /* Spanish first; two pad-only answers. «Lo hice» puts a 🖼 photo in the Álbum; «Todavía no» earns nothing and costs nothing. The focus starts on «Todavía no» so a stray A never claims it */
  view.innerHTML=head(`🎯 Misión real · Semana ${w}`)+`<div class="win stack hz-nogl"><div lang="es">${E(MIS162[w]||"")}</div><div class="small muted">${E(cardTxt(m))}</div>
   <div class="small" lang="es">Sé honesto: esto es para ti, no para el juego. «Todavía no» no te quita nada. <span class="muted">· Be honest; this is for you, not the game. «Not yet» costs nothing.</span></div>
   ${rec?`<div class="small">Último reporte: ${rec.r==="done"?"✅ Lo hice":rec.r==="half"?"🟡 A medias":"⏳ Todavía no"} (${E(rec.d)})</div>`:""}
   <div class="rate"><button class="btn" data-cp="mis" data-v="not" data-focus>⏳ Todavía no</button><button class="btn" data-cp="mis" data-v="done">✅ Lo hice</button></div>
   <div class="small muted" lang="es">✅ Lo hice = una foto nueva en tu Álbum de recuerdos y tres preguntas rápidas. <span>· A new photo in your memory album, then three quick questions.</span></div></div></div>`;wire()}
const MIS162={1:"Saluda de verdad, en español, a la señorita Rina o a Tía Tachi (en persona, por llamada o por mensaje): un saludo, una pregunta tratándola de usted y una pregunta de vuelta. Fíjate en lo que te contesta.",
 2:"Ten una charla de 3 minutos en español con alguien de la familia (por llamada o de visita). Devuelve la pregunta por lo menos tres veces. Cuenta tus rescates.",
 3:"En una llamada, cuéntale a Tía Tachi o a un primo una de tus historias («Cómo conocí a Emily» o «Por qué aprendo español») y contéstale una pregunta que te haga.",
 4:"Por videollamada: háblale a Baye en español (un saludo, las gracias y un brindis), y después aguanta 10 minutos de charla en familia sin inglés. Emily lleva la cuenta."};
function setMision(v){const w=weekOf(CP.day),c=S(),was=c.mis[w];c.mis[w]=Object.assign({},was&&was.aar?{aar:was.aar}:{},{r:v,d:TD()});
  if(v==="done"){c.alb=c.alb||[];if(!c.alb.some(a=>a.w===w)){c.alb.push({w,d:TD()});try{toast("🖼 Foto nueva en tu Álbum de recuerdos · a new photo in your album")}catch(_){}}
    if(!(was&&was.r==="done")){try{gainXP(25)}catch(_){}try{confetti()}catch(_){}}}
  try{save()}catch(_){}
  if(v==="not"){try{toast("⏳ Sin afán: la misión sigue aquí toda la semana · no rush, it stays open all week")}catch(_){}CP.scr="home";return render()}CP.mq={k:0,pool:misPool(CP.day)};render()}
function misAnswer(v){const Q=CP.mq,c=S(),w=weekOf(CP.day);if(!Q)return;const a=c.mis[w].aar=c.mis[w].aar||{};v=String(v);
  if(Q.k===0)a.kit=v;if(Q.k===1){a.miss=v;if(v.indexOf("p:")===0){const id=v.slice(2);if(ph(id))c.queue[id]=TD()}}if(Q.k===2)a.und=v;
  Q.k++;try{save()}catch(_){}if(Q.k>=3){CP.mq=null;return finishStep()}render()}

/* ---------- 📋 Informe del día (the day's after-action review) ---------- */
function dayDone(n){const R=DR(n),pt=partOf(n);if(pt===3){CP.scr="recap";return render()}   /* Parte 2 not open yet: nothing to finish, just the report */
  const p1=pt===1,first=!R.done;if(!p1)R.done=TD();const c=S();
  if(!p1&&R.min&&core(n).every(x=>R.st[x])){R.min=false;R.full=TD()}   /* the full day played after a ⚡ Día mínimo upgrades it */
  const xp=p1?20:first?(n===1?20:40):10,coins=p1?10:first?(n===1?10:20):0;   /* Day 1 pays half in each part */
  R.rec={met:R.min?0:NP(n).length+LP(n).length,min:!!R.min,owned:Object.keys(c.own).length,xp,coins,sown:R.sown.length,first:first&&!p1};
  if(p1){R.p1=TD();R.p1s=SESS152;R.st1=R.st;R.st={};R.offered=0}   /* Parte 1 done: Parte 2 starts with a clean step list in the next session */
  try{save()}catch(_){}
  /* the recap (with «Mañana: …») is on screen before the reward toasts and confetti land */
  CP.scr="recap";render();
  if(first||p1){try{gainXP(xp)}catch(_){}if(coins){st.cash=(st.cash||0)+coins;try{updHud()}catch(_){}}if(!p1){try{window.HZsuerte123&&HZsuerte123.freeTicket()}catch(_){}try{confetti()}catch(_){}try{sfx.rank&&sfx.rank()}catch(_){}}try{save()}catch(_){}}
  if(!p1)try{window.HZbus&&HZbus.emit("cp124day",{day:n,first})}catch(_){}emit125(n,p1?"part1":"day",!p1)}
function renderRecap(){const n=CP.day,R=DR(n),pt=partOf(n),r=R.rec||{met:NP(n).length+LP(n).length,owned:Object.keys(S().own).length,xp:0,coins:0,sown:R.sown.length};
  const fin=n===30,wk=((D()&&D().weeks)||[])[weekOf(n)-1]||{},log=R.log||[],ok=log.filter(x=>x.ok).length,miss=log.filter(x=>!x.ok).slice(0,8),res=R.res||0;
  view.innerHTML=head(`📋 Informe del día ${n}${R.p1&&!R.done?" · Parte 1":R.p1&&n===1?" · Parte 2":""} · ${fin?"¡Lo lograste!":"¡Listo!"}`)+`<div class="win stack hz-nogl" style="text-align:center">${teaser162(n)||art(n)}
   ${fin?`<div class="pix" style="font-size:16px">🥂 ¡Por la familia!</div><div class="small">Treinta días. Hablaste con Rina, Tachi, los primos y Baye. Ahora, a hablar de verdad. <span class="muted">Thirty days; now for the real talks.</span></div>`:""}
   ${R.min?`<div class="pix cpMin" style="font-size:15px">⚡ Día mínimo ✓</div><div class="small" lang="es">El día completo sigue abierto cuando quieras. <span class="muted">The full day is still open whenever you want.</span></div>`:""}
   <div class="row" style="justify-content:center;align-items:center;gap:10px;flex-wrap:wrap"><div class="cpBig pix">🌱 ${r.sown}</div><div class="small" style="text-align:left">sembradas hoy · planted today<br><span class="muted">⭐ ${r.owned} tuyas · owned${r.coins?` · 🪙 +${r.coins}`:""}${r.first?" · 🎟 boleto gratis":""}</span></div></div></div>
   <div class="win stack hz-nogl">
    ${wk.goal_es?`<div class="no76"><div class="lbl">🎯 Objetivo</div><div class="small" lang="es">${E(wk.goal_es)}</div><div class="small muted">${E(wk.goal||"")}</div></div>`:""}
    <div><div class="lbl">✅ Resultado</div><div class="small">${log.length?`${ok} de ${log.length} bien a la primera. <span class="muted">${ok} of ${log.length} right on the first try.</span>`:"Hoy fue de oír. · Today was for listening."}</div>
     <div class="small">${res?`🛟 Pediste ayuda ${res} ${res===1?"vez":"veces"}: ¡bien hecho! Pedir ayuda también es hablar. <span class="muted">Asking for help is a skill, not a miss.</span>`:"🛟 Hoy no usaste el kit. Úsalo sin miedo: también es hablar. <span class=\"muted\">The rescue kit is a skill; use it freely.</span>"}</div></div>
    ${miss.length?`<div><div class="lbl">🔊 Para oír otra vez</div>${miss.map(x=>`<div class="cpMiss small"><div lang="es">${x.pk?`<s>${E(disp(x.pk))}</s> → `:""}<b>«${E(disp(x.es))}»</b> ${spk(x.es)}</div>${x.fam?`<div class="muted" lang="es">${x.who?E(whoName(x.who))+": ":""}«${E(disp(x.fam))}» ${spk(x.fam)}</div>`:""}</div>`).join("")}</div>`:""}
    ${pt===3?`<div class="small" lang="es">🗺 La Parte 2 se abre la próxima vez que abras el juego, antes del Día 2. Sin afán. <span class="muted">· Part 2 opens the next time you launch the game, before Day 2. No rush.</span></div>`:""}
    <div class="small">🔁 ${miss.length?"Vuelven mañana en Repaso.":"Lo de hoy vuelve en Repaso cuando toque."} <span class="muted">${miss.length?"They come back tomorrow in Repaso.":"Today's lines come back in Repaso when they're due."}</span></div>
    ${n<30&&pt!==3?`<button class="btn gold wide" data-cp="day" data-v="${n+1}">🗺 Día ${n+1} ▶</button>`:""}${R.min?`<button class="btn wide" data-cp="home">🗺 Día completo <span class="small">· full day</span></button>`:""}<button class="btn wide" data-cp="world">🌴 Al barrio · back to the map</button></div></div>`;wire()}

/* ---------- 🎖 Revista antes del viaje: an opt-in readiness check from day 21. Never forced, gates nothing. ---------- */
/* Four stations, audio first, Spanish-only options, no timer. A station reads GO when ≥80% is right on the first try AND every line's
   memory (FSRS R, read before the check) is ≥ 0.85; otherwise TODAVÍA, and those lines are queued for 🔁 Repaso. Nothing is lost. */
const TROUBLE=[["Rina habla muy rápido.","Rina is talking very fast.","r03","rina"],["No oíste bien lo que dijo Baye.","You didn't catch what Baye said.","r01","baye"],
 ["Todos hablan al mismo tiempo en la mesa.","Everyone talks at once.","r18","tachi"],["Entendiste las palabras, pero no la idea.","You got the words, not the point.","r05","rina"],["La señal del teléfono está mala.","The phone signal is bad.","r20","baye"]];
const Rof0=id=>{try{const v=window.HZfsrs120&&HZfsrs120.Rnow("cp:"+id);return v==null?0:v}catch(_){return 0}};
function revistaBuild(){const d=D();if(!d)return null;const n=Math.max(21,CP.day),t11=treeBy("t11"),kit=d.rescue_kit||[],st0=[];
  const q=(t,i)=>t&&t.questions[i]?qTurn(Object.assign({},t.questions[i],{_t:t.id,_i:i}),n):null;
  if(t11){st0.push({k:"saludo",es:"Saludo y respeto",en:"Greeting and respect",items:[0,1,2].map(i=>q(t11,i))});
    st0.push({k:"brindis",es:"El brindis",en:"The toast",items:[q(t11,3)].concat([0,1].map(k=>t11.curveballs[k]?cbTurn(Object.assign({},t11.curveballs[k],{_t:"t11"}),n,k):null))})}
  const nonRes=d.phrases.filter(p=>p.fn!=="rescue"&&!p.rescue_kit&&p.stage>1&&okP(p.id));
  st0.push({k:"rescate",es:"Rescate",en:"Rescue",items:TROUBLE.map(([es,en,rid,who])=>{const r=kit.find(x=>x.id===rid);if(!r)return null;
    const fam=(d.trees.map(t=>t.questions.find(q=>q.who===who&&has(q.es))).find(Boolean)||{}).es||"";const right={es:r.es,en:r.en,st:""};
    return {kind:"rs",who,es:fam,en:"",nar:es,nen:en,right,opts:mkOpts(right,sh(nonRes).slice(0,2).map(p=>({es:p.es,en:p.en}))),id:r.phrase,L:2}})});
  const mesa=[];["t06","t10"].forEach(id=>{const t=treeBy(id);if(t)t.questions.forEach((x,i)=>{if(!isNar(x.es))mesa.push(q(t,i))})});
  st0.push({k:"oido",es:"Oído de mesa",en:"Ear for the table",items:sh(mesa).slice(0,6)});
  st0.forEach(s=>{s.items=bayeCall(s.items.filter(Boolean));s.items.forEach(it=>{it.R0=Rof0(it.id)});s.first=[]});
  return {st:st0.filter(s=>s.items.length),si:0,i:0,got:null,eye:false,t0:Date.now(),done:false}}
function renderRevista(){const V=CP.rv;if(!V){CP.scr="home";return render()}
  if(V.done){const c=S(),out=V.st.map(s=>{const ok=s.first.filter(Boolean).length,go=s.first.length>0&&ok/s.first.length>=.8&&s.items.every(it=>it.R0>=.85);
      const todo=s.items.filter((it,i)=>!s.first[i]||it.R0<.85).slice(0,3);return {s,go,ok,todo}});
    view.innerHTML=head("🎖 Revista antes del viaje")+`<div class="win stack hz-nogl"><div class="small muted">Nada se pierde: TODAVÍA solo dice qué repasar. · Nothing is lost; TODAVÍA just says what to drill.</div>
     ${out.map(o=>`<div class="cpStep"><div><div class="nm">${o.go?`<span class="cpGo">GO</span>`:`<span class="cpNot">TODAVÍA</span>`} · ${E(o.s.es)}</div><div class="pl">${E(o.s.en)} · ${o.ok}/${o.s.first.length} a la primera</div>
       ${o.go?"":o.todo.map(it=>`<div class="small" lang="es">🔁 «${E(disp(it.right.es))}» ${spk(it.right.es)}</div>`).join("")}</div></div>`).join("")}
     <div class="small">🔁 Lo de TODAVÍA vuelve en tu Repaso. <span class="muted">TODAVÍA lines come back in your Repaso.</span></div>
     <button class="btn gold wide" data-cp="home">🗺 Volver al día</button></div></div>`;return wire()}
  const S0=V.st[V.si],t=S0&&S0.items[V.i];if(!t){V.done=true;return renderRevista()}
  const hide=has(t.es)&&!V.eye&&V.got==null;
  let h=head(`🎖 Revista · ${E(S0.es)} · <span class="small">${V.i+1}/${S0.items.length}</span>`)+`<div class="win stack hz-nogl"><div class="small muted">Estación ${V.si+1} de ${V.st.length} · ${E(S0.en)}. Opcional, sin reloj. · Optional, no timer.</div>`;
  if(t.nar)h+=`<div class="nar108 small" lang="es">(${E(t.nar)})${t.nen&&(enOn()||V.got!=null)?` <span class="muted">${E(t.nen)}</span>`:""}</div>`;
  if(t.es)h+=sayLine(t.who,t.es,t.en,{hide,gloss:V.got!=null});
  if(V.got==null)h+=opts(t.opts).replace(/data-cp="pick"/g,'data-cp="rvpick"')+`<div class="row" style="gap:6px">${t.es&&has(t.es)?`<button class="btn sm" data-cp="say" data-v="${E(t.es)}">🔁 Otra vez</button>`:""}${hide?`<button class="btn sm" data-cp="rveye">👁 Ver texto</button>`:""}</div>`;
  else h+=`<div class="you108"><div class="row" style="gap:8px;align-items:center">${face("you",32)}<span class="q108" lang="es">«${E(disp(t.right.es))}»</span>${spk(t.right.es)}</div><div class="small muted">${E(disp(t.right.en))}</div></div>
    <div class="small">${V.got?"✔ ¡Eso!":"Casi: esta es. Sigue igual, sin perder nada. <span class=\"muted\">Close; nothing lost.</span>"}</div><button class="btn gold wide" data-cp="rvnext">Seguir ▶</button>`;
  view.innerHTML=h+`</div></div>`;wire();if(V.got==null&&!V.played&&t.es){V.played=true;play([t.es])}}
function rvPick(i){const V=CP.rv,S0=V&&V.st[V.si],t=S0&&S0.items[V.i];if(!t||V.got!=null)return;const o=t.opts[+i];if(!o)return;const ok=!!o.ok;
  report(t.id,t.L||4,ok,has(t.es)&&!V.eye?"audio":"cold",t.opts.length,S0.k==="oido"?"oido":"calle",t.right.es,Date.now()-V.t0,false);
  S0.first[V.i]=ok;V.got=ok;try{ok?sfx.ok(1):sfx.tap()}catch(_){}try{save()}catch(_){}renderRevista()}
function rvNext(){const V=CP.rv;if(!V)return;V.i++;V.got=null;V.eye=false;V.played=false;V.t0=Date.now();
  if(V.i>=V.st[V.si].items.length){V.si++;V.i=0}
  if(V.si>=V.st.length){V.done=true;const c=S();V.st.forEach(s=>{const ok=s.first.filter(Boolean).length,go=s.first.length&&ok/s.first.length>=.8&&s.items.every(it=>it.R0>=.85);
      if(!go)s.items.forEach((it,i)=>{if(!s.first[i]||it.R0<.85){const pid=pidOf(it.right.es)||(ph(it.id)?it.id:null);if(pid)c.queue[pid]=c.queue[pid]||TD();else if(it.t&&it.qi!=null&&!c.tq.some(x=>x.t===it.t&&x.qi===it.qi))c.tq.push({t:it.t,qi:it.qi,d:TD()})}})});
    c.rv={d:TD(),res:V.st.map(s=>({k:s.k,go:!!(s.first.length&&s.first.filter(Boolean).length/s.first.length>=.8&&s.items.every(it=>it.R0>=.85))}))};try{save()}catch(_){}
    try{window.HZbus&&HZbus.emit("camp125",{day:CP.day,step:"revista",done:true})}catch(_){}}
  renderRevista()}
function openRevista(){startCourse();CP.rv=revistaBuild();CP.scr="revista";CP.step=null;return render()}

/* ---------- 🗺 Mapa de Charla ---------- */
const ZC={A:[25,25],B:[75,25],C:[25,75],D:[75,75]};
function zoneOf(s){const m=String(s||"A").match(/[ABCD]/);return m?m[0]:"A"}
function mastery(tid){const t=treeBy(tid),c=S(),tr=c.tr[tid];if(!t||!tr)return 0;const q=t.questions.length||1,ok=Object.keys(tr.q||{}).length;
  return Math.min(1,ok/q*.6+Math.min(1,(tr.said||0)/q)*.3+(tr.ab?.1:0))}
function mapPins(){return (D()?D().trees:[]).map((t,k)=>{const a=ZC[zoneOf(t.zone_start)],b=ZC[zoneOf(t.zone_day30)].slice();if(/edge of D/.test(t.zone_day30))b[0]+=14;
  const m=mastery(t.id),j=[(k%4-1.5)*5,(Math.floor(k/4)-1)*5];return {id:t.id,title:t.title,m,x:a[0]+(b[0]-a[0])*m+j[0],y:a[1]+(b[1]-a[1])*m+j[1],tx:b[0]+j[0],ty:b[1]+j[1]}})}
function renderMap(){stopRadio();const P=mapPins(),Y=y=>100-y;
  const svg=`<svg class="cpMap" viewBox="-12 -8 124 124" role="img" aria-label="Mapa de Charla">
   <rect x="0" y="0" width="50" height="50" fill="#3a2e26"/><rect x="50" y="0" width="50" height="50" fill="#47352a"/><rect x="0" y="50" width="50" height="50" fill="#2e2a24"/><rect x="50" y="50" width="50" height="50" fill="#3a3027"/>
   <g font-size="5" fill="#f4e3b5" font-family="sans-serif"><text x="3" y="7">C · Ritual rápido</text><text x="53" y="7">D · Mesa abierta</text><text x="3" y="97">A · Guion</text><text x="53" y="97">B · Charla paciente</text></g>
   <g font-size="4.2" fill="#bba" font-family="sans-serif"><text x="0" y="107">predecible →</text><text x="80" y="107">→ abierta</text><text x="-11" y="60" transform="rotate(-90 -8 60)">lenta, una voz → rápida, muchas</text></g>
   ${P.map(p=>`<circle cx="${p.tx}" cy="${Y(p.ty)}" r="3.4" fill="none" stroke="#f4c542" stroke-width=".7" stroke-dasharray="1.4 1.2"/><line x1="${p.x}" y1="${Y(p.y)}" x2="${p.tx}" y2="${Y(p.ty)}" stroke="#f4c542" stroke-width=".3" stroke-dasharray="1 1.5" opacity=".6"/>
     <circle cx="${p.x}" cy="${Y(p.y)}" r="2.6" fill="${p.m>=.8?"#7bd389":p.m>=.3?"#f4c542":"#e07a5f"}"/><text x="${p.x+3}" y="${Y(p.y)+1.5}" font-size="3.6" fill="#fff" font-family="sans-serif">${p.id}</text>`).join("")}</svg>`;
  view.innerHTML=head("🗺 Mapa de Charla")+`<div class="win stack hz-nogl"><div class="small">Cada árbol es un pin. Se mueve hacia su meta (círculo punteado) mientras lo dominas. <span class="muted">Each tree moves toward its dashed day-30 target as you master it. Calls count one step up.</span></div>${svg}
   <div class="small">${P.map(p=>`<div>${p.m>=.8?"🟢":p.m>=.3?"🟡":"🟠"} <b>${p.id}</b> ${E(p.title)} · ${Math.round(p.m*100)}%</div>`).join("")}</div></div></div>`;wire()}

/* ---------- 📖 story bank ---------- */
function renderBank(){stopRadio();const d=D(),n=CP.day;
  view.innerHTML=head("📖 Tus historias")+`<div class="win stack hz-nogl"><div class="small">Diez historias tuyas para la mesa. <span class="muted">Ten stories of yours for the table; day 7 and day 25 versions.</span></div>
   ${d.stories.map(s=>{const p=storyProg(s.id);return `<div class="cpStep"><div><div class="nm">${p.ok>=p.tot?"⭐":"📖"} ${E(s.title)}</div><div class="pl">✅ ${p.ok}/${p.tot} líneas</div></div><button class="btn sm" data-cp="story" data-v="${s.id}">▶ Ensayar</button></div>`}).join("")}</div></div>`;wire()}

/* ---------- 🛟 rescue kit ---------- */
function renderKit(){stopRadio();const kit=D().rescue_kit||[],c=S();
  view.innerHTML=head("🛟 Kit de rescate")+`<div class="win stack hz-nogl"><div class="small">Tus 20 poderes. Usarlos nunca es fallar: es hablar. <span class="muted">Your 20 power-ups; using one is never a miss. Used ${c.res} times.</span></div>
   <div class="cpCards">${kit.map(r=>`<button class="cpCard" data-cp="say" data-v="${E(r.es)}"><div class="es" lang="es">🛟 ${E(disp(r.es))} ${has(r.es)?"🔊":""}</div><div class="en">${E(disp(r.en))} · ${E(disp(r.when))}${c.kit[r.id]?` · ×${c.kit[r.id]}`:""}</div></button>`).join("")}</div></div></div>`;wire()}

/* ---------- 📻 Radio Familia ---------- */
function radioLines(){const d=D(),c=S(),out=[];const top=Math.max(curDay(),maxDone());
  for(let n=1;n<=top;n++){const r=dayRec(n);if(!r)continue;NP(n).forEach(id=>{const p=ph(id);if(p&&c.seen[id])out.push({who:p.who==="any"?"emily":p.who,es:p.es})});
    const t=treeOf(n);if(t&&DR(n).st.escucha)t.questions.forEach(q=>{if(!isNar(q.es))out.push({who:q.who,es:q.es})})}
  /* the weakest lines first (FSRS R of the phrase card; family questions with no card go after) */
  const R=x=>{const id=pidOf(x.es);if(!id)return 2;try{const v=window.HZfsrs120&&HZfsrs120.Rnow("cp:"+id);return v==null?1.5:v}catch(_){return 1.5}};
  return out.filter((x,i,a)=>has(x.es)&&a.findIndex(y=>y.es===x.es)===i).map((x,i)=>[R(x),i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}
const lenOf=t=>{try{if(typeof lineLen==="function"){const v=lineLen(t);if(v>0)return v}}catch(_){}return .8+String(t).split(/\s+/).length*.4};
function radioTick(){const R=CP.radio;if(!R||!R.on||CP.scr!=="radio")return;if(!R.L.length)return;const l=R.L[R.i%R.L.length];
  if(R.k===0){play([l.es]);R.k=1;RT=setTimeout(radioTick,(lenOf(l.es)+Math.max(3,lenOf(l.es)*1.6)+.5)*1000)}        /* line, then room to answer aloud */
  else{play([l.es]);R.k=0;R.i=(R.i+1)%R.L.length;RT=setTimeout(radioTick,(lenOf(l.es)+1.8)*1000);try{renderRadio()}catch(_){}}}
function renderRadio(){const R=CP.radio,L=R.L,l=L.length?L[R.i%L.length]:null;
  view.innerHTML=head("📻 Radio Familia")+`<div class="win stack hz-nogl" style="text-align:center">
   ${L.length?`<div class="cpSay" style="justify-content:center">${face(l.who,64)}</div><div class="pix" style="font-size:15px">${R.on?"📻 Sonando":"⏸ En pausa"} · ${R.i%L.length+1}/${L.length}</div>
   <div class="small muted">Solo audio. Escucha, contesta en voz alta en la pausa, y oye la frase otra vez. · Audio only: listen, answer aloud in the gap, hear it again.</div>
   <div class="row" style="gap:6px;justify-content:center"><button class="btn gold" data-cp="rplay">${R.on?"⏸ Pausa":"▶ Play"}</button><button class="btn" data-cp="rskip">⏭ Siguiente</button></div>`
   :`<div class="small">Todavía no hay líneas grabadas de tus días. Vuelve cuando lleguen. <span class="muted">No recorded lines from your days yet.</span></div>`}</div></div>`;wire()}

/* ---------- master render + actions ---------- */
function render(){css();if(CP.scr!=="radio")stopRadio();
  if(CP.scr==="home")return renderHome();if(CP.scr==="between")return renderBetween();if(CP.scr==="offer")return renderOffer();if(CP.scr==="datos")return renderDatos();if(CP.scr==="recap")return renderRecap();
  if(CP.scr==="map")return renderMap();if(CP.scr==="bank")return renderBank();if(CP.scr==="kit")return renderKit();if(CP.scr==="radio")return renderRadio();
  if(CP.scr==="story")return renderHistoria();if(CP.scr==="revista")return renderRevista();
  const s=CP.step;if(s==="escucha")return renderEscucha();if(s==="frases")return renderFrases();if(s==="repaso"||s==="oido")return renderChk();if(s==="minimo")return CP.ph==="chk"?renderChk():renderTurns();if(s==="historia")return renderHistoria();
  if(GST[s])return CP.ph==="gintro"?renderGiroIntro():CP.ph==="gend"?renderGiroEnd():renderTurns();
  if(s==="tarjeta")return renderTarjeta();if(s==="mision")return renderMision();return renderTurns()}
function toWorldSafe(){stopRadio();try{toWorld()}catch(_){}}
function act(a,v){try{sfx.tap()}catch(_){}
  switch(a){
  case "back":if(CP.scr==="home")return toWorldSafe();if(CP.scr==="offer")return dayDone(CP.day);if(CP.scr==="datos"){CP.scr=CP.datosBack||"home";return render()}if(CP.scr==="story"){CP.scr="bank";return render()}CP.scr="home";return render();
  case "home":CP.scr="home";return render();
  case "world":return toWorldSafe();
  case "day":{const n=Math.max(1,Math.min(playMax(),+v||1));CP.day=n;CP.scr="home";return render()}
  case "open":if(partOf(CP.day)===3)return;return openStep(CP.day,v);
  case "min":if(partOf(CP.day)===3)return;return openMin(CP.day);
  case "go":return go(CP.day,v);
  case "recap":{const R=DR(CP.day);if((!R.done||R.min)&&core(CP.day).every(x=>R.st[x]))return dayDone(CP.day);CP.scr="recap";return render()}
  case "offeryes":return openStep(CP.day,"tarjeta");
  case "offerno":return dayDone(CP.day);
  case "datos":CP.datosBack=CP.scr;CP.scr="datos";return render();
  case "datosok":CP.scr=CP.datosBack||"home";return render();
  case "me":{const [k,i]=String(v).split("|"),L=k==="city"?CITIES:k==="saint"?SAINTS:SIBS,o=L[+i];if(o){const m=ME();m[k]=m[k]===o.es?"":o.es;try{save()}catch(_){}}return render()}
  case "say":return play([v]);
  case "sayall":{const so=storyObj(CP.sto.ids[CP.sto.k]);return so&&play(so[CP.sto.ver].es)}
  case "next":if(CP.step==="escucha"){CP.i++;CP.played=false;CP.gloss=false;try{DR(CP.day).escI=CP.i;save()}catch(_){}return render()}if((CP.step==="frases"||CP.step==="repaso"||CP.step==="oido"||(CP.step==="minimo"&&CP.ph==="chk"))){const K=CP.chk;K.i++;K.got=null;K.rate=null;K.played=false;K.eye=false;CP.showEn=false;K.t0=Date.now();return render()}return nextTurn();
  case "gloss":CP.gloss=!CP.gloss;return render();
  case "got":return act("next");
  case "nogot":{if(CP.step!=="escucha")return;const l=CP.list[CP.i];if(CP.gloss)return act("next");CP.gloss=true;if(l){CP.escNo=(CP.escNo||0)+1;if(l.pid){const c=S();if(!c.queue[l.pid])c.queue[l.pid]=TD();try{save()}catch(_){}}}return render()}
  case "escmore":{CP.list=CP.list.concat(CP.more||[]);CP.more=[];return render()}
  case "card":{const p=ph(v);if(p)play([p.es]);return}
  case "chk":CP.ph="chk";CP.chk=buildCheck(CP.day,batchIds(),CP.bi===0);return render();
  case "pick":return (CP.step==="frases"||CP.step==="repaso"||CP.step==="oido"||(CP.step==="minimo"&&CP.ph==="chk"))?pickCheck(+v):pickTurn(+v);
  case "reveal":CP.rev=true;return render();
  case "eye":if(CP.chk&&(CP.step==="repaso"||CP.step==="oido"||CP.step==="frases"||CP.step==="minimo")&&CP.ph==="chk")CP.chk.eye=true;else CP.eye=true;return render();
  case "en":CP.showEn=!CP.showEn;return render();
  case "mq":return misAnswer(v);
  case "revista":return openRevista();case "rvpick":return rvPick(v);case "rvnext":return rvNext();case "rveye":if(CP.rv)CP.rv.eye=true;return render();
  case "answer":CP.ph="turn";CP.played=false;return render();
  case "rescue":return rescue();
  case "rate":return (CP.scr==="story"||CP.step==="historia")?rateStory(v):(CP.step==="frases"||CP.step==="repaso"||CP.step==="oido"||CP.step==="minimo")&&CP.ph==="chk"?rateChk(v):rateTurn(v);
  case "mem":CP.sto.ph="mem";CP.sto.i=0;CP.sto.show=false;return render();
  case "show":CP.sto.show=true;{const so=storyObj(CP.sto.ids[CP.sto.k]);if(so)play([so[CP.sto.ver].es[CP.sto.i]])}return render();
  case "snext":return nextStory();
  case "done":return finishStep();
  case "mis":return setMision(v);
  case "map":CP.scr="map";return render();case "bank":CP.scr="bank";return render();case "kit":CP.scr="kit";return render();
  case "radio":CP.scr="radio";CP.radio={L:radioLines(),i:0,k:0,on:false};return render();
  case "rplay":{const R=CP.radio;R.on=!R.on;if(RT){clearTimeout(RT);RT=null}if(R.on){R.k=0;radioTick()}return renderRadio()}
  case "rskip":{const R=CP.radio;if(RT){clearTimeout(RT);RT=null}R.i=(R.i+1)%Math.max(1,R.L.length);R.k=0;if(R.on)radioTick();return renderRadio()}
  case "story":CP.scr="story";CP.step=null;CP.sto={ids:[v],vers:[verOf(curDay())],k:0,ph:"read",i:0,ver:verOf(curDay())};return render();
  case "italia":return openStep(CP.day,nextStep(CP.day)||"arbol");
  case "gstart":if(!CP.g||!CP.turns.length)return finishStep();CP.ph="turn";CP.i=0;CP.got=null;CP.played=false;CP.t0=Date.now();return render();
  case "gagain":{const G1=giroBuild(CP.day,(CP.g&&CP.g.salt||0)+1);G1.salt=(CP.g&&CP.g.salt||0)+1;CP.g=G1;CP.turns=G1.turns;CP.ph="turn";CP.i=0;CP.got=null;CP.rev=false;CP.eye=false;CP.res=null;CP.rate=null;CP.played=false;CP.t0=Date.now();return render()}
  case "gdone":return finishStep();
  }}
function hudSync(){try{if(typeof document==="undefined"||!document.body||!document.body.classList)return;
  document.body.classList.toggle("cp124on",typeof mode!=="undefined"&&mode==="screen"&&!!(view&&view.querySelector&&view.querySelector("#cpRoot")))}catch(_){}}   /* no stray «Siguiente paso» while a campaign screen is open */
function wire(){try{view.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>act(b.dataset.cp,b.dataset.v));
  const f=view.querySelector("[data-focus]")||view.querySelector(".opt,[data-cp=answer],[data-cp=reveal],[data-cp=next],[data-cp=rate],[data-cp=show],[data-cp=mem],[data-cp=snext],[data-cp=go],[data-cp=chk],[data-cp=rvnext],[data-cp=offeryes],[data-cp=datosok],[data-cp=rplay],.btn.gold,[data-cp]:not([data-back])");
  if(f&&f.focus)f.focus()}catch(_){}hudSync();chipUpd()}
try{document.addEventListener("keydown",e=>{try{if(typeof mode!=="undefined"&&mode!=="screen")return;if(!view||!view.querySelector||!view.querySelector("#cpRoot"))return;
  const k=(e.key||"").toLowerCase();if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(k==="escape"){e.preventDefault();e.stopPropagation();return act("back")}
  if(k==="enter"){const a=document.activeElement;if(a&&a.tagName==="BUTTON"&&view.contains&&view.contains(a))return;   /* keep Enter on this screen's primary button */
    const p=view.querySelector("[data-cp=answer],[data-cp=reveal],[data-cp=next],[data-cp=show],[data-cp=mem],[data-cp=snext],[data-cp=rvnext],[data-cp=chk],[data-cp=offeryes],[data-cp=datosok],[data-cp=go],[data-cp=rplay]");
    if(p){e.preventDefault();e.stopPropagation();p.focus();p.click()}return}
  if(k==="y"){e.preventDefault();e.stopPropagation();return act("en")}   /* Y: English on/off */
  if(k.length===1&&"abcde".includes(k)){const bs=view.querySelectorAll(".opt[data-cp=pick],.opt[data-cp=rvpick],.opt[data-cp=mq]");const i="abcde".indexOf(k);
    if(bs.length&&bs[i]){e.preventDefault();e.stopPropagation();return bs[i].click()}
    const rs=view.querySelectorAll("[data-cp=rate],[data-cp=mis]");if(rs.length&&rs[i]){e.preventDefault();e.stopPropagation();return rs[i].click()}}}catch(_){}},true)}catch(_){}
/* X = «🧭 Vamos (X)» / «· te llevo (X)». Only while a Campaña screen shows a go button; on the map X stays «next step» (HZnext). */
function goBtn(){try{if(typeof mode!=="undefined"&&mode!=="screen")return null;if(!view||!view.querySelector||!view.querySelector("#cpRoot"))return null;
  const b=view.querySelector('[data-cp="go"]');if(!b||b.disabled)return null;if(b.getClientRects&&!b.getClientRects().length)return null;return b}catch(_){return null}}
function goX(){const b=goBtn();if(!b)return false;try{if(b.click)b.click();else act("go",b.dataset&&b.dataset.v)}catch(_){}
  setTimeout(()=>{try{if(typeof mode!=="undefined"&&mode==="world"&&typeof st!=="undefined"&&st&&st.nav){const k=t=>document.dispatchEvent(new KeyboardEvent(t,{key:"x",code:"KeyX",bubbles:true}));k("keydown");setTimeout(()=>k("keyup"),60)}}catch(_){}},250);return true}   /* X on «Vamos (X)» sets the route and starts the walk, like X on the map */
try{window.addEventListener("keydown",e=>{try{if((e.key||"").toLowerCase()!=="x"||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName||""))return;
  if(!goBtn())return;e.preventDefault();e.stopImmediatePropagation();goX()}catch(_){}},true)}catch(_){}   /* window capture: before any document listener */
/* pad X: the menu branch of the pad loop calls window.HZx(); stay the outermost wrapper (other layers wrap HZx too) */
function hookX(){try{const x0=window.HZx;if(x0&&x0.__cpx)return;const w=function(){if(goX())return;return x0&&x0.apply(this,arguments)};w.__cpx=1;window.HZx=w}catch(_){}}
hookX();try{setTimeout(hookX,0);setTimeout(hookX,1500)}catch(_){}

/* ---------- open + chip ---------- */
function open(n){startCourse();CP.day=n||curDay();CP.scr="home";openScreenSafe(render)}
function chipUpd(){hudSync();hookX();try{if(typeof document==="undefined"||!document.getElementById)return;const h=document.getElementById("hCash");let c=document.getElementById("cp124chip");
  if(!c&&h&&document.createElement){css();c=document.createElement("button");c.id="cp124chip";c.type="button";c.className="chip gold pri125";c.title="La Campaña · tus 30 días";c.onclick=()=>open();h.insertAdjacentElement("beforebegin",c)}
  if(c&&D()){const n=curDay(),R=DR(n),T=core(n),k=Math.min(T.length,T.filter(s=>stepDone(n,s)).length+1);c.textContent="🗺 Día "+n+dayTag(n)+(R.done?" ✓":partOf(n)===3?" · lista ✓":" · paso "+k+"/"+T.length)}}catch(_){}}
try{if(typeof setInterval==="function")setInterval(chipUpd,3000)}catch(_){}

/* ---------- the spine: HZstep / HZnext follow today's day ---------- */
function pending(){if(!D())return null;const n=curDay();if(DR(n).done||partOf(n)===3)return null;const s=nextStep(n);return s?{n,s}:null}
try{const st0=window.HZstep;window.HZstep=function(){try{const p=pending();if(p){const l=locOK(locOf(p.n,p.s)),S0=STEP[p.s];
    return {k:"cp124",es:`🗺 Día ${p.n}${dayTag(p.n)}: ${S0.ic} ${S0.es}${l?" · "+l.place:tripOf(p.n)?" · "+tripOf(p.n):""}`,en:S0.en+(l?" · walk there":"")}}}catch(_){}
  return st0?st0.apply(this,arguments):{k:"?",es:"Siguiente paso",en:"Next step"}};
  const nx0=window.HZnext;window.HZnext=function(){try{const p=pending();if(p){go(p.n,p.s);return}}catch(_){}return nx0&&nx0.apply(this,arguments)}}catch(_){}
/* arrival: talking to the person or entering the place you were sent to opens the step */
function hookArrivals(){try{if(typeof toWorld==="function"&&!toWorld.__cp){const w0=toWorld;const w=function(){try{document.body.classList.remove("cp124on")}catch(_){}return w0.apply(this,arguments)};w.__cp=1;toWorld=w}}catch(_){}
  try{if(typeof talkTo==="function"&&!talkTo.__cp){const t0=talkTo;const w=function(n){try{const nv=st.nav;if(nv&&nv.cp124&&n&&nv.npc===n.id){const s=nv.cp124,d=nv.cpd;clearNav();return arrive(s,d)}}catch(_){}return t0.apply(this,arguments)};w.__cp=1;talkTo=w}}catch(_){}
  try{if(typeof enterBuilding==="function"&&!enterBuilding.__cp){const e0=enterBuilding;const w=function(b){try{const nv=st.nav;if(nv&&nv.cp124&&b&&nv.b===b.id){const s=nv.cp124,d=nv.cpd;clearNav();return arrive(s,d)}}catch(_){}return e0.apply(this,arguments)};w.__cp=1;enterBuilding=w}}catch(_){}}
try{setTimeout(hookArrivals,0);setTimeout(hookArrivals,1500)}catch(_){}

/* ---------- for other systems: Director, gente, Boceto, pictures ---------- */
window.HZcampana124=function(n){return open(n)};
window.HZcampana124.today=function(){const n=curDay(),r=dayRec(n),t=treeOf(n);if(!r)return null;
  const T=core(n),dn=T.filter(s=>stepDone(n,s)).length;
  return {day:n,done:!!DR(n).done,part:partOf(n),k:Math.min(T.length,dn+1),total:T.length,week:weekOf(n),name:WK[weekOf(n)].es,setting:WK[weekOf(n)].set,tree:t?{id:t.id,title:t.title}:null,
    step:(()=>{const x=nextStep(n);return x?{k:x,ic:STEP[x].ic,es:STEP[x].es,en:STEP[x].en}:null})(),
    phrases:NP(n).map(ph).filter(Boolean).map(p=>({id:p.id,es:disp(p.es),en:disp(p.en),reg:p.reg,who:p.who})),
    listen:LP(n).map(ph).filter(Boolean).map(p=>({id:p.id,es:disp(p.es),en:disp(p.en)})),due:dueIds(6).length,next:nextStep(n)}};
/* due: queued misses first, then FSRS-due phrases (R<0.9), worst first (phrase ids). */
window.HZcampana124.due=function(lim){return dueIds(lim||20)};
window.HZcampana124.queue=function(id){const c=S();if(!ph(id))return false;c.queue[id]=c.queue[id]||TD();try{save()}catch(_){}return true};
window.HZcampana124.revista=function(){startCourse();CP.day=curDay();openScreenSafe(openRevista)};
window.HZcampana124.words=function(){const c=S();return Object.keys(c.seen).filter(ph).map(id=>ph(id).es)};
window.HZcampana124.met=id=>!!S().seen[id];
window.HZcampana124.open=open;
/* for El Director's «La última vez…» card: the phrases met most recently (before today), voiced and say-phrases first */
window.HZcampana124.recent=function(k){const c=S(),t=TD();
  const L=Object.keys(c.seen).filter(id=>okP(id)&&c.seen[id]<t).map(id=>({id,d:c.seen[id],v:has(ph(id).es)?1:0,s:isSay(id)?1:0}))
    .sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(b.v-a.v)||(b.s-a.s)||(a.id<b.id?-1:1));
  return L.slice(0,k||3).map(x=>{const p=ph(x.id);return {id:x.id,es:disp(p.es),en:disp(p.en),raw:p.es,voiced:!!x.v,d:x.d}})};
/* 🖼 Álbum: one photo per week whose Misión real was done for real */
window.HZcampana124.album=function(){return (S().alb||[]).map(a=>({w:a.w,d:a.d,es:"Misión real · semana "+a.w,en:"Real-world mission · week "+a.w}))};
window.HZcampana124.tomorrow=n=>tomorrow162(n||curDay());

/* ---------- register: first in the El Parche list ---------- */
window.HZparcheMods=window.HZparcheMods||[];
window.HZparcheMods.unshift({id:"campana",icon:"🗺",es:"La Campaña",en:"Your 30 days",rank:0,available:()=>!!D(),
  badge:()=>{if(!D())return "";const n=curDay();return "Día "+n+dayTag(n)+(DR(n).done?" ✅":partOf(n)===3?" ✓":"")},open:()=>open()});
window.HZp122_campana_test={CP,S,act,open,openStep,render,stepsFor,core,treeTurns,callTurns,finaleTurns,escuchaLines,buildCheck,storiesOf,treeOf,curDay,playMax,calDay,
  pending,go,arrive,mapPins,mastery,radioLines,radioTick,stopRadio,locOf,caller,WHO,RINA,hookArrivals,chipUpd,
  partOf,kindOf,later,laterDay:laterDay152,D1P1,newSession(){SESS152+="n";return SESS152},
  tripOf,batches,NP,fillText,disp,blank,ME,calDay,hudSync,renderOffer,
  LP,isSay,dueIds,repasoPlan,buildRepaso,oidoItems,mkQ,cueFor,distract,storySched,revistaBuild,openRevista,emit125,rateChk,DR,goBtn,goX,hookX,
  giroKind,giroBuild,giroPlace,tomorrow162,teaser162,MIS162,GIRO};
window.HZcampana122=window.HZp122_campana_test;
})();
