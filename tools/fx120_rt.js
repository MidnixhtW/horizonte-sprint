/* ===== s120 algorithm core. El Director (fx118_rt.js) reads these models and turns the knobs in HZK120.
   1. FSRS-4.5 memory (difficulty D, stability S, retrievability R; Ye 2022-23, default weights) for every answer source:
      lessons (m:), scenes (e108), Recuerdos (ai118) and 🎙 lines (e117) share one card per item. recallP now returns FSRS R,
      falling back to the old half-life (cards are seeded from it: S = 0.152·h, the time to 90% under the half-life curve).
   2. Per-skill Elo with uncertainty (Pelánek 2016; decreasing K with a floor so it can still track change, Bolsinova et al.):
      escuchar (audio), leer (choices), usar (scenes, talks, fights), decir (speaking from memory). Standard error from the
      Fisher information Σp(1−p).
   3. Knowledge components (PFA-style success/failure counts per grammar or vocabulary tag, Pavlik et al. 2009),
      tagged by rules from the item's Spanish. Weakness = (fails+1)/(tries+2).
   4. Confusion-aware distractors: a wrong option you actually picked before stays in the choices for that item.
   5. HZbus: one event bus. Every answer emits "answer" once, with its kind, skill, tags and FSRS state.
   Nothing here is random, and nothing here ever takes anything away from the player. ===== */
(function(){
const DAY=864e5,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sg=x=>1/(1+Math.exp(-x));
/* ---------- 5. event bus ---------- */
const LS={};window.HZbus=window.HZbus||{on:(e,f)=>{(LS[e]=LS[e]||[]).push(f)},emit:(e,p)=>{(LS[e]||[]).forEach(f=>{try{f(p)}catch(_){}})}};
/* ---------- knobs the Director turns (defaults equal the old hard-coded values) ---------- */
const K=window.HZK120=window.HZK120||{ret:.9,due:.8,dirMax:.75,zpd:.55,enc:12};
/* ---------- 1. FSRS-4.5 ---------- */
const W=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
const FA=19/81,DE=-0.5;
const Rof=(t,S)=>S>0?Math.pow(1+FA*Math.max(0,t)/S,DE):0;
const ivl=(S,r)=>S/FA*(Math.pow(r,1/DE)-1);           /* days until retrievability falls to r */
function review(c,g,now){g=clamp(g|0,1,4);
  if(!c||!c.S)return{D:+clamp(W[4]-(g-3)*W[5],1,10).toFixed(3),S:W[g-1],t:now,n:1,l:g===1?1:0};
  const R=Rof((now-c.t)/DAY,c.S);let D=c.D-W[6]*(g-3);D=clamp(W[7]*W[4]+(1-W[7])*D,1,10);let S;
  if(g===1){S=W[11]*Math.pow(D,-W[12])*(Math.pow(c.S+1,W[13])-1)*Math.exp(W[14]*(1-R));S=clamp(S,.1,c.S)}
  else{const hp=g===2?W[15]:1,eb=g===4?W[16]:1;S=c.S*(1+Math.exp(W[8])*(11-D)*Math.pow(c.S,-W[9])*(Math.exp(W[10]*(1-R))-1)*hp*eb)}
  return{D:+D.toFixed(3),S:+Math.min(36500,S).toFixed(4),t:now,n:(c.n||0)+1,l:(c.l||0)+(g===1?1:0)}}
const FS=()=>st.fs120=st.fs120||{};
/* s121 seeding fix: the old half-life model updates st.mem before the answer reaches FSRS, so seeding at answer time read a
   record that had just been reset to "now". All existing records are seeded once at load (a true snapshot); an item first met
   after that starts from FSRS's own first interval. */
function cardOf(k){return FS()[k]||null}
(function seed121(){try{const C=FS(),mem=st.mem||{};for(const k in mem){const m=mem[k];if(C[k]||!m||!m.h||!m.t)continue;C[k]={D:5,S:Math.max(.05,.152*m.h),t:m.t,n:1,l:0,seed:1}}}catch(_){}})();
/* recognizing a line and saying it are different memories: 🎙 answers get their own production card */
const keyOf=id=>{id=String(id);if(id.startsWith("m:"))return id.slice(2);if(id.startsWith("p:"))return "p|"+id.slice(2);if(id.startsWith("l:"))return "l|"+id.slice(2,120);
  let m=id.match(/^e117:([a-z]+):(\d+)/);if(m)return "pb:"+m[1]+":"+m[2];m=id.match(/^(?:e108|ai118):([a-z]+):(\d+)/);if(m)return "b:"+m[1]+":"+m[2];m=id.match(/^dj:([a-z]+):(\d+)/);if(m)return "pb:"+m[1]+":"+m[2];return /^(hk|dt|bc|sr|cp|cpa):/.test(id)?id.slice(0,120):null};   /* cpa: = La Campaña production (said aloud), its own card */
window.HZfsrs120={R:Rof,review,ivl,card:k=>cardOf(k),Rnow:k=>{const c=cardOf(k);return c?Rof((Date.now()-c.t)/DAY,c.S):null},W,
  grade:(k,g)=>{FS()[k]=review(cardOf(k),g,Date.now());try{save()}catch(_){}return FS()[k]}};
const hl=window.recallP;
window.recallP=function(id){const c=cardOf(id);if(c)return Rof((Date.now()-c.t)/DAY,c.S);return hl?hl(id):null};
/* ---------- 2. per-skill ability ---------- */
const SK=["escuchar","leer","usar","decir"];
const skillOf=(id,kind)=>{const p=String(id).slice(0,2);if(kind==="prod"||String(id).startsWith("cpa:")||id.startsWith("e117:")||p==="p:")return "decir";if(kind==="audio"||p==="t:")return "escuchar";
  if(p==="s:"||p==="n:"||p==="f:"||id.startsWith("e108:")||id.startsWith("ai118:")||p==="c:")return "usar";return "leer"};
const AB=()=>{const a=st.ab120=st.ab120||{};SK.forEach(k=>a[k]=a[k]||{th:-1,n:0,I:0});return a};
function abUpd(sk,b,ok,w,g){const a=AB()[sk],p=g+(1-g)*sg(a.th-b),pk=sg(a.th-b),Kk=(.15+1.2/(1+.08*a.n))*w;a.th=clamp(a.th+Kk*((ok?1:0)-p),-3,6);a.n++;a.I+=pk*(1-pk)*w;return a}
window.HZskills120=()=>{const a=AB();return SK.map(k=>({k,th:+a[k].th.toFixed(2),se:+(1/Math.sqrt(a[k].I+1)).toFixed(2),n:a[k].n}))};
/* ---------- 3. knowledge components ---------- */
/* s121 tagger fix: JavaScript \b treats accented letters as non-letters, so «está», «comí», «ají» never matched and «vamos» was
   tagged past tense. Word edges now count á é í ó ú ü ñ as letters, and the past tense uses a word list plus endings with a stop list. */
const LT="a-záéíóúüñ",WB=w=>new RegExp("(?:^|[^"+LT+"])(?:"+w+")(?![" +LT+"])","i");
const NOTPAST=new Set(["qué","está","café","ají","aquí","allí","así","sí","mí","tú","él","más","papá","mamá","menú","bebé","también","ahí","quién","cuándo","dónde","cómo","cuánto","jamás","además","sofá","bambú","perú","josé","maní","colibrí","ojalá","olé","cayó"]);
const PAST_IRR="fui|fue|fuiste|fuimos|fueron|tuve|tuvo|tuviste|hice|hizo|hiciste|dije|dijo|dijiste|estuve|estuvo|pude|pudo|vine|vino|traje|trajo|trajiste|di|dio|vi|vio|quise|quiso|supe|supo|puse|puso|anduve|hubo";
const pastRe=t=>{if(WB(PAST_IRR).test(t))return true;return (t.match(new RegExp("["+LT+"]{3,}(?:é|aste|ó|aron|í|iste|ió|ieron)(?![" +LT+"])","gi"))||[]).some(w=>!NOTPAST.has(w.toLowerCase()))};
const KC=[["numeros",WB("uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|veinte|cien|ciento|mil")],
 ["usted",WB("usted|ustedes|le regala|me regala|señor|señora")],["ser",WB("soy|eres|es|somos|son|era|fue")],["estar",WB("estoy|estás|está|estamos|están|esta[sn]?")],
 ["tener",WB("tengo|tienes|tiene|tenemos|tienen")],["por_para",WB("por|para")],["preguntas",/¿|(?:^|[^a-záéíóúüñ])(?:qué|dónde|cuánto|cuánta|cuántos|cuántas|cómo|cuándo|quién)(?![a-záéíóúüñ])/i],
 ["pasado",{test:pastRe}],["gustar",WB("gusta|gustan|gustó|encanta|encantan")],["costeno",WB("eche|ajá|mi llave|pelao|pelaos|vaina|qué nota|bacano|cachaco")],
 ["comida",WB("arepas?|tinto|mangos?|limonadas?|ají|pescado|arroz|coco|jugo|agua|comida|almuerzo")],["direcciones",WB("derecho|derecha|izquierda|cuadras?|queda|cerca|lejos")],
 ["dinero",WB("pesos|cuánto|vale|cuesta|mil|billete|vuelta|precio")],["saludos",WB("hola|buenas|buenos días|buenas tardes|gracias|mucho gusto|qué más|a la orden|chao")]];
const tagsOfText=t=>{t=String(t||"").toLowerCase();return KC.filter(([,re])=>re.test(t)).map(([k])=>k)};
if(!st.kc121){st.kc121=1;st.kc120={}}   /* counts made with the broken tagger are dropped once */
const TC={};
function textOf(id){id=String(id);try{if(id.startsWith("m:")||id.startsWith("c:")){const it=IBY[id.slice(2)]||IBY[id];if(it)return (it.q||"")+" "+(it.a||"")}
  const m=id.match(/^(?:e108|ai118|e117):([a-z]+):(\d+)/);if(m&&window.HZd108){const b=HZd108().enc[m[1]].beats[+m[2]];return [b.say].concat(b.ch.filter(c=>c.ok).map(c=>c.say||c.act)).join(" ")}
  if(id.startsWith("s:")||id.startsWith("t:"))return id.slice(2)}catch(_){}return ""}
const tagsOf=id=>TC[id]||(TC[id]=tagsOfText(textOf(id)));
const KS=()=>st.kc120=st.kc120||{};
function kcUpd(tags,ok){const S=KS();tags.forEach(k=>{const o=S[k]||(S[k]={s:0,f:0});ok?o.s++:o.f++})}
window.HZkc120=()=>{const S=KS();return Object.keys(S).map(k=>({k,s:S[k].s,f:S[k].f,weak:+((S[k].f+1)/(S[k].s+S[k].f+2)).toFixed(2)})).sort((a,b)=>b.weak-a.weak)};
window.HZtags120=tagsOf;
/* ---------- the single answer hook: FSRS + skills + KCs + bus ---------- */
{const a0=HZbr90.ans;HZbr90.ans=function(id,L,ok,kind,opts){const r=a0.apply(this,arguments);try{
  kind=kind||"cold";const now=Date.now(),k=keyOf(id);let fs=null;
  /* s121 honest grades: a miss is Again; a right answer with help or the gloss on screen is Hard; a right answer from memory
     (cold, audio or said aloud) is Good. Easy is never given: a self-rated "I said it" used to be Easy, the biggest jump. */
  if(k){const g=!ok?1:(kind==="help"||kind==="recent")?2:3;const c0=cardOf(k);FS()[k]=fs=review(c0,g,now)}
  /* chance tied to real recall: a right answer from memory can roll a few coins (bad-luck protected). s125: coins only, never items or looks */
  if(ok&&(kind==="cold"||kind==="prod"||kind==="audio")&&window.HZprd&&HZprd("recall121",.15)){
    setTimeout(()=>{try{const n=5;st.cash=(st.cash||0)+n;try{updHud()}catch(_){}save();toast("🪙 ¡Lo sacaste de memoria! +"+n+" monedas")}catch(_){}},600)}
  let b=0;try{const it=HZbr90.state().it[id];if(it)b=it.b}catch(_){}
  const w={cold:1,audio:1.1,prod:1.2,recent:.5,help:.35}[kind]??1,g=kind==="prod"?.05:1/Math.max(2,opts||3),sk=skillOf(String(id),kind);
  abUpd(sk,b,ok,w,g);const tags=tagsOf(String(id));kcUpd(tags,ok);
  HZbus.emit("answer",{id:String(id),ok:!!ok,kind,skill:sk,tags,key:k,fs,t:now})}catch(e){}return r}}
/* ---------- 4. confusion-aware distractors ---------- */
const strip=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim();
try{const mq=makeQ;makeQ=function(it){const q=mq.apply(this,arguments);try{const conf=(st.lm&&st.lm.conf)||{};if(!q||!q.opts||!it)return q;
  const mine=Object.values(conf).filter(o=>o.id===it.id&&o.n>=1).sort((a,b)=>b.n-a.n);if(!mine.length)return q;
  const want=mine[0].p,have=q.opts.some(o=>strip(o.t)===want);if(have)return q;
  const src=[].concat(it.wrong||[]).find(w=>strip(w)===want);if(!src)return q;
  const wi=q.opts.findIndex(o=>!o.ok);if(wi>=0){q.opts[wi]=Object.assign({},q.opts[wi],{t:src,ok:false});q.conf120=1}}catch(_){}return q}}catch(e){}
window.HZ120ok=true;
})();
