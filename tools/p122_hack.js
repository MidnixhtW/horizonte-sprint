/* p122_hack: 🔓 Hackeo de cognados (Método Parche, s122). Cognate "exploits" that let an English speaker decode Spanish on sight.
   12 exploits unlock one at a time (6 uses of the newest one unlock the next; a miss counts the same as a hit: no worse outcome).
   Round types: Hackea la palabra (English prompt -> pick the Spanish form), Oído hacker (voiced line, text hidden -> pick the cognate),
   Falsos amigos (after exploit 4 is cleared: English meaning -> pick the right Spanish, plus a 💡 note).
   Reports every answer to HZbr90.ans("hk:"+id, ...) and emits HZbus "p122" pillar "reflejo" (and "oido" on audio rounds). */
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
const MOD="hack",NEED=6,SET=6;
const E=t=>{try{return esc(t)}catch(_){return String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const td=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const low=s=>String(s||"").toLowerCase();

/* ---------- exploits: [en, es] word pairs; gen(es) makes plausible wrong Spanish-looking forms ---------- */
const at=(es,i,x)=>es.slice(0,i)+x+es.slice(i+1);
const capx=(es,i,x)=>es[i]===es[i].toUpperCase()?x[0].toUpperCase()+x.slice(1):x;
const RULES=[
 {id:"cion",en:"-tion",es:"-ción",reach:1200,why:"-tion → -ción, y la ó lleva tilde.",whyEn:"-tion becomes -ción (accent on the ó).",
  gen:es=>{const b=es.replace(/ción$/,"");return[b+"tión",b+"sión",b+"cio",b+"ciún"]},
  w:[["information","información"],["conversation","conversación"],["attention","atención"],["celebration","celebración"],["nation","nación"],["situation","situación"],["tradition","tradición"],["selection","selección"],["recommendation","recomendación"],["reservation","reservación"],["direction","dirección"],["certification","certificación"],["education","educación"],["emotion","emoción"]]},
 {id:"dad",en:"-ty",es:"-dad",reach:500,why:"-ty → -dad: university → universidad.",whyEn:"-ty becomes -dad.",
  gen:es=>{const b=es.replace(/dad$/,"");return[b+"tad",b+"edad",b+"dat",b+"tidad"]},
  w:[["city","ciudad"],["university","universidad"],["security","seguridad"],["cybersecurity","ciberseguridad"],["trinity","trinidad"],["reality","realidad"],["quality","calidad"],["opportunity","oportunidad"],["community","comunidad"],["variety","variedad"],["activity","actividad"],["curiosity","curiosidad"],["electricity","electricidad"],["identity","identidad"]]},
 {id:"oso",en:"-ous",es:"-oso",reach:250,why:"-ous → -oso (o -osa para ella): famous → famoso.",whyEn:"-ous becomes -oso (-osa for feminine).",
  gen:es=>{const b=es.replace(/oso$/,"");return[b+"uoso",b+"ozo",b+"osio",b+"ouso"]},
  w:[["delicious","delicioso"],["nervous","nervioso"],["precious","precioso"],["famous","famoso"],["curious","curioso"],["generous","generoso"],["religious","religioso"],["glorious","glorioso"],["mysterious","misterioso"],["furious","furioso"],["ambitious","ambicioso"],["marvelous","maravilloso"],["fabulous","fabuloso"],["numerous","numeroso"]]},
 {id:"mente",en:"-ly",es:"-mente",reach:600,why:"-ly → -mente, pegado a la forma femenina: exacta + mente.",whyEn:"-ly becomes -mente, added to the feminine form.",
  gen:es=>{const b=es.replace(/mente$/,"");const d=[b+"menta",b+"ment",b+"miente"];if(/a$/.test(b))d.unshift(b.slice(0,-1)+"omente");return d},
  w:[["exactly","exactamente"],["equally","igualmente"],["punctually","puntualmente"],["surely","seguramente"],["rapidly","rápidamente"],["finally","finalmente"],["totally","totalmente"],["really","realmente"],["normally","normalmente"],["perfectly","perfectamente"],["naturally","naturalmente"],["generally","generalmente"],["possibly","posiblemente"],["immediately","inmediatamente"]]},
 {id:"ico",en:"-ic / -ical",es:"-ico",reach:600,why:"-ic y -ical → -ico (o -ica): typical → típico.",whyEn:"-ic and -ical both become -ico (-ica).",
  gen:es=>{const m=es.match(/^(.*)ic([oa])$/)||[es,es.slice(0,-3),"o"];const b=m[1],v=m[2];return[b+"ical",b+"ik"+v,b+"ique",b+"icio"]},
  w:[["music","música"],["typical","típico"],["technical","técnico"],["magic","mágico"],["fantastic","fantástico"],["romantic","romántico"],["electric","eléctrico"],["historic","histórico"],["classic","clásico"],["public","público"],["logical","lógico"],["practical","práctico"],["economic","económico"],["comic","cómico"]]},
 {id:"ble",en:"-ble",es:"-ble",reach:300,why:"-ble se queda -ble; solo cambia la ortografía (ss → s, tildes).",whyEn:"-ble stays -ble; only spelling shifts (ss → s, accents).",
  gen:es=>{const b=es.replace(/ble$/,"");return[b+"bel",b+"blo",b+"bil",b+"bal"]},
  w:[["possible","posible"],["amiable","amable"],["incredible","increíble"],["terrible","terrible"],["horrible","horrible"],["impossible","imposible"],["responsible","responsable"],["visible","visible"],["flexible","flexible"],["probable","probable"],["admirable","admirable"],["inevitable","inevitable"],["adorable","adorable"],["irresistible","irresistible"]]},
 {id:"es",en:"s + consonant",es:"es-",reach:200,why:"Ninguna palabra española empieza con s + consonante: se le pone es- delante.",whyEn:"No Spanish word starts with s + consonant: add es- in front.",
  gen:es=>[es.slice(1),"i"+es.slice(1),"ex"+es.slice(2),"a"+es.slice(1)],
  w:[["student","estudiante"],["Spanish","español"],["special","especial"],["station","estación"],["school","escuela"],["stomach","estómago"],["space","espacio"],["style","estilo"],["to study","estudiar"],["state","estado"],["scale","escala"],["spirit","espíritu"],["stress","estrés"],["statue","estatua"],["structure","estructura"]]},
 {id:"izar",en:"-ize",es:"-izar",reach:250,why:"-ize → -izar: organize → organizar.",whyEn:"-ize becomes -izar.",
  gen:es=>{const b=es.replace(/izar$/,"");return[b+"isar",b+"izear",b+"izir",b+"aizar"]},
  w:[["to organize","organizar"],["to memorize","memorizar"],["to normalize","normalizar"],["to modernize","modernizar"],["to authorize","autorizar"],["to characterize","caracterizar"],["to symbolize","simbolizar"],["to finalize","finalizar"],["to utilize","utilizar"],["to synchronize","sincronizar"],["to legalize","legalizar"],["to sympathize","simpatizar"],["to optimize","optimizar"],["to personalize","personalizar"],["to minimize","minimizar"]]},
 {id:"ph",en:"ph",es:"f",reach:150,why:"ph → f: el español escribe la f como suena.",whyEn:"ph becomes f: Spanish spells it the way it sounds.",
  gen:es=>{const i=low(es).indexOf("f");return["ph","pf","ff","v"].map(x=>at(es,i,capx(es,i,x)))},
  w:[["photo","foto"],["telephone","teléfono"],["pharmacy","farmacia"],["philosophy","filosofía"],["physics","física"],["phrase","frase"],["photography","fotografía"],["elephant","elefante"],["alphabet","alfabeto"],["phenomenon","fenómeno"],["phase","fase"],["graphic","gráfico"],["symphony","sinfonía"],["Philip","Felipe"],["acetaminophen","acetaminofén"]]},
 {id:"th",en:"th",es:"t",reach:100,why:"th → t: el español no tiene th escrita.",whyEn:"th becomes t: Spanish has no written th.",
  gen:es=>{const i=low(es).indexOf("t");return["th","z","d","tt"].map(x=>at(es,i,capx(es,i,x)))},
  w:[["theater","teatro"],["theme","tema"],["theory","teoría"],["method","método"],["rhythm","ritmo"],["athlete","atleta"],["catholic","católico"],["therapy","terapia"],["thesis","tesis"],["throne","trono"],["authentic","auténtico"],["mathematics","matemáticas"],["sympathy","simpatía"],["Thomas","Tomás"],["cathedral","catedral"],["thermometer","termómetro"]]},
 {id:"ista",en:"-ist",es:"-ista",reach:200,why:"-ist → -ista, igual para él y para ella: el turista, la turista.",whyEn:"-ist becomes -ista, same for men and women.",
  gen:es=>{const b=es.replace(/ista$/,"");return[b+"isto",b+"iste",b+"esta",b+"ist"]},
  w:[["tourist","turista"],["artist","artista"],["dentist","dentista"],["pianist","pianista"],["guitarist","guitarrista"],["optimist","optimista"],["pessimist","pesimista"],["specialist","especialista"],["florist","florista"],["cyclist","ciclista"],["novelist","novelista"],["finalist","finalista"],["realist","realista"],["receptionist","recepcionista"],["economist","economista"]]},
 {id:"ario",en:"-ary",es:"-ario",reach:200,why:"-ary → -ario: dictionary → diccionario.",whyEn:"-ary becomes -ario.",
  gen:es=>{const b=es.replace(/ario$/,"");return[b+"erio",b+"airo",b+"ari",b+"ario".replace("ario","arío")]},
  w:[["dictionary","diccionario"],["necessary","necesario"],["voluntary","voluntario"],["rosary","rosario"],["salary","salario"],["anniversary","aniversario"],["primary","primario"],["ordinary","ordinario"],["extraordinary","extraordinario"],["contrary","contrario"],["vocabulary","vocabulario"],["secretary","secretario"],["itinerary","itinerario"],["imaginary","imaginario"],["diary","diario"]]}
];
const RBY={};RULES.forEach((r,i)=>{r.i=i;RBY[r.id]=r});
const WBY={};RULES.forEach(r=>r.w.forEach(p=>{const id=r.id+":"+low(p[1]);WBY[id]={id,rule:r.id,en:p[0],es:p[1]}}));

/* ---------- falsos amigos (unlock when exploit 4 is cleared, i.e. 5 exploits open) ---------- */
const FA=[
 {id:"embarazada",en:"pregnant",ok:"embarazada",d:["avergonzada"],n:"Embarazada = pregnant. «Avergonzada» = embarrassed. ¡No lo confundas en una fiesta!"},
 {id:"avergonzada",en:"embarrassed",ok:"avergonzada",d:["embarazada"],n:"Avergonzada = embarrassed. Si dices «embarazada», la tía Tachi pregunta por el bebé."},
 {id:"exito",en:"success",ok:"éxito",d:["salida","suceso"],n:"Éxito = success, no exit. La salida es exit; un suceso es un evento."},
 {id:"salida",en:"exit (the way out)",ok:"salida",d:["éxito"],n:"Busca el letrero SALIDA. «Éxito» es lo que le deseas a alguien."},
 {id:"carpeta",en:"folder",ok:"carpeta",d:["alfombra"],n:"Carpeta = folder (en Colombia también dicen «fólder»). Carpet es «alfombra»."},
 {id:"alfombra",en:"carpet / rug",ok:"alfombra",d:["carpeta"],n:"Alfombra = carpet. La carpeta guarda papeles."},
 {id:"libreria",en:"bookstore",ok:"librería",d:["biblioteca"],n:"Librería = bookstore (pagas). Biblioteca = library (prestan)."},
 {id:"biblioteca",en:"library",ok:"biblioteca",d:["librería"],n:"Biblioteca = library. En la librería tienes que comprar."},
 {id:"molestar",en:"to bother",ok:"molestar",d:["aburrir"],n:"Molestar = to bother, nada más. «¿Le molesta?» = Does it bother you? Aburrir = to bore."},
 {id:"actual",en:"current, present-day",ok:"actual",d:["real"],n:"Actual = current. «Actualmente» = these days, NOT actually."},
 {id:"enrealidad",en:"actually, in fact",ok:"en realidad",d:["actualmente"],n:"Actually = «en realidad». «Actualmente» quiere decir nowadays."},
 {id:"realizar",en:"to carry out (a plan, an event)",ok:"realizar",d:["darse cuenta"],n:"Realizar = to carry out. Para to realize se dice «darse cuenta»."},
 {id:"darsecuenta",en:"to realize (notice)",ok:"darse cuenta",d:["realizar"],n:"«Me di cuenta» = I realized. «Realizar» es hacer, ejecutar."},
 {id:"asistir",en:"to attend (a class, a Mass)",ok:"asistir",d:["atender"],n:"Asistir a misa = to attend Mass. Atender = to serve, wait on (la señora atiende el kiosco)."},
 {id:"sensato",en:"sensible (reasonable)",ok:"sensato",d:["sensible"],n:"Sensato = sensible. «Sensible» en español = sensitive."},
 {id:"estrenido",en:"constipated",ok:"estreñido",d:["constipado"],n:"Estreñido = constipated. «Constipado» = with a stuffy cold. ¡Ojo en la farmacia!"},
 {id:"grabar",en:"to record",ok:"grabar",d:["recordar"],n:"Grabar = to record (audio, video). Recordar = to remember."},
 {id:"padres",en:"parents",ok:"padres",d:["parientes"],n:"Padres = parents. Parientes = relatives (toda la familia de Emily)."},
 {id:"fabrica",en:"factory",ok:"fábrica",d:["tela"],n:"Fábrica = factory. Fabric (la tela) es «tela»."},
 {id:"tela",en:"fabric, cloth",ok:"tela",d:["fábrica"],n:"Tela = fabric. La fábrica es donde la hacen."}
];
const FBY={};FA.forEach(f=>FBY[f.id]=f);

/* ---------- state ---------- */
function S(){try{st.p122=st.p122||{};const h=st.p122.hack=st.p122.hack||{};h.u=Math.max(1,Math.min(RULES.length,h.u|0||1));h.r=h.r||{};h.seen=h.seen||{};h.bc=h.bc|0;h.sets=h.sets|0;return h}catch(_){return{u:1,r:{},seen:{},bc:0,sets:0}}}
const sv=()=>{try{save()}catch(_){}};
const unlocked=()=>RULES.slice(0,S().u);
const faOpen=()=>S().u>=5;
function decodedN(){const h=S();return Object.keys(h.seen).filter(k=>!/^fa:/.test(k)).length}
/* s128: honest reach. Only finished exploits (NEED uses) count, never answers given: each finished trick adds its rule's word count. */
const doneRules=()=>{const h=S();return unlocked().filter(r=>(h.r[r.id]||0)>=NEED)};
function reachN(){let n=0;doneRules().forEach(r=>{n+=r.reach});return Math.round(n/50)*50}
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".");
const fmtEn=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");

/* ---------- voiced lines (VMAP) and lesson items ---------- */
const VM=()=>{try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return window.HZvm88||{}};
let IDX=null,IDXn=-1;
function vIndex(){const m=VM(),ks=Object.keys(m);if(IDX&&IDXn===ks.length)return IDX;IDX={};IDXn=ks.length;
  ks.forEach(k=>{if(k.length<8||k.length>120)return;(low(k).match(/[a-záéíóúñü]+/g)||[]).forEach(t=>{const o=IDX[t];if(!o||Math.abs(k.length-50)<Math.abs(o.length-50))IDX[t]=k})});return IDX}
function variants(es){es=low(es);const v=[es,es+"s",es+"es"];if(/o$/.test(es))v.push(es.slice(0,-1)+"a",es.slice(0,-1)+"as",es.slice(0,-1)+"os");if(/ción$/.test(es))v.push(es.replace(/ción$/,"ciones"));if(/ar$/.test(es))v.push(es.slice(0,-2)+"ado",es.slice(0,-2)+"ados",es.slice(0,-2)+"o",es.slice(0,-2)+"a");return v}
function lineFor(es){const ix=vIndex();for(const v of variants(es)){if(ix[v])return{line:ix[v],tok:v}}return null}
let IIX=null;
function itemFor(es){try{if(!IIX){IIX={};const L=(typeof ITEMS!=="undefined"&&ITEMS)||[];L.forEach(it=>{[it.q,it.a].forEach(s=>{s=String(s||"");if(s.length>90)return;(low(s).match(/[a-záéíóúñü]+/g)||[]).forEach(t=>{if(!IIX[t])IIX[t]=s})})})}for(const v of variants(es))if(IIX[v])return IIX[v]}catch(_){}return null}
const ALLV=(()=>{const s=new Set();Object.values(WBY).forEach(w=>variants(w.es).forEach(v=>s.add(v)));return s})();
/* other look-alike words that must not be wrong options in Oído hacker */
const COGX=new Set("familia familias ortodoxa ortodoxo perfecto perfecta favor curso colores color nota notas unidos castillo construir servicio incluir desea islas isla ocupado ocupada primera fuerza emily momento problema importante parque persona personas plan aérea aéreo".split(" "));
const COGP=/ci[oó]n(es)?$|dad(es)?$|mente$|os[oa]s?$|ic[oa]s?$|bles?$|izar$|istas?$|ari[oa]s?$/;
function oidoOpts(w,L){const cor=(L.line.match(/[A-Za-záéíóúñüÁÉÍÓÚÑÜ]+/g)||[]).find(t=>low(t)===L.tok)||L.tok;
  const seen=new Set([low(cor)]),ds=[];(L.line.match(/[A-Za-záéíóúñüÁÉÍÓÚÑÜ]+/g)||[]).filter(t=>t.length>=4).sort((a,b)=>b.length-a.length).forEach(t=>{const l=low(t);if(seen.has(l)||ALLV.has(l)||COGX.has(l)||COGP.test(l))return;seen.add(l);if(ds.length<3)ds.push(t)});
  return ds.length>=2?{cor,ds}:null}

/* ---------- picking rounds ---------- */
const R=id=>{try{const r=window.HZfsrs120&&HZfsrs120.Rnow("hk:"+id);return typeof r==="number"?r:null}catch(_){return null}};
function pickWords(n,avoid,need){const h=S(),U=unlocked(),newest=U[U.length-1].id;
  const c=[];U.forEach(r=>r.w.forEach(p=>{const id=r.id+":"+low(p[1]);if(avoid.has(id))return;if(need&&!need(WBY[id]))return;const sd=h.seen[id],rv=R(id);/* new words of the newest exploit first, then words due for review (seen on an earlier day, low recall), then other new words */
    c.push({id,s:(!sd?(r.id===newest?.1:.6):sd<td()?.1+(rv==null?.4:rv):.9)+Math.random()*.35})}));
  return c.sort((a,b)=>a.s-b.s).slice(0,n).map(x=>WBY[x.id])}
function buildSet(){const h=S(),avoid=new Set(),out=[];
  const audioOK=w=>{const L=lineFor(w.es);return!!(L&&oidoOpts(w,L))};
  const nO=Math.min(h.u>=3?2:1,pickWords(9,avoid,audioOK).length);const types=[];
  for(let i=0;i<SET;i++)types.push("hack");
  if(nO>=1)types[2]="oido";if(nO>=2)types[5]="oido";
  if(faOpen())types[4]="fa";types[1]="rev";types[3]="rev";/* two review slots: words first met on an earlier day */
  const due=w=>{const sd=S().seen[w.id];return!!sd&&sd<td()};
  types.forEach(t=>{if(t==="fa"){const h2=S(),fs=FA.filter(f=>!avoid.has("fa:"+f.id)).map(f=>({f,s:(h2.seen["fa:"+f.id]?((R("fa:"+f.id)==null?.5:R("fa:"+f.id))):.2)+Math.random()*.4})).sort((a,b)=>a.s-b.s);const f=fs[0].f;avoid.add("fa:"+f.id);out.push(mkFa(f));return}
    const w=(t==="rev"&&pickWords(1,avoid,due)[0])||pickWords(1,avoid,t==="oido"?audioOK:null)[0]||pickWords(1,avoid,null)[0]||pickWords(1,new Set(),null)[0];avoid.add(w.id);out.push(t==="oido"?mkOido(w):mkHack(w))});
  return out}
function mkHack(w){const r=RBY[w.rule],seen=new Set([low(w.es),low(w.en)]),ds=[];r.gen(w.es).forEach(d=>{const l=low(d);if(!d||seen.has(l)||ALLV.has(l)&&l!==low(w.es))return;seen.add(l);if(ds.length<3)ds.push(d)});
  const opts=shuf([{t:w.es,ok:true}].concat(ds.map(t=>({t,ok:false}))));return{type:"hack",w,opts,id:w.id,L:1+Math.floor(r.i/3)}}
function mkOido(w){const L=lineFor(w.es),o=L&&oidoOpts(w,L);if(!o)return mkHack(w);const r=RBY[w.rule];
  return{type:"oido",w,line:L.line,opts:shuf([{t:o.cor,ok:true}].concat(o.ds.map(t=>({t,ok:false})))),id:w.id,L:Math.min(5,2+Math.floor(r.i/3))}}
function mkFa(f){return{type:"fa",f,opts:shuf([{t:f.ok,ok:true}].concat(f.d.map(t=>({t,ok:false})))),id:"fa:"+f.id,L:3}}

/* ---------- reporting and progress ---------- */
let G=null;/* {set,i,picked,okN,combo,t0,unl,news} */
function grade(rd,ok,ms){const h=S(),key=rd.id,earlier=!!(h.seen[key]&&h.seen[key]<td()),kind=rd.type==="oido"?"audio":earlier?"cold":"recent";
  try{HZbr90.ans("hk:"+key,rd.L,!!ok,kind,rd.opts.length)}catch(_){}
  const chunk=rd.type==="fa"?rd.f.ok:rd.w.es;
  try{HZbus.emit("p122",{mod:MOD,pillar:"reflejo",ok:!!ok,ms:ms,chunk,dialect:null,said:false})}catch(_){}
  if(rd.type==="oido")try{HZbus.emit("p122",{mod:MOD,pillar:"oido",ok:!!ok,ms:ms,chunk:rd.line,dialect:null,said:false})}catch(_){}
  if(!h.seen[key])h.seen[key]=td();
  let unl=null;if(rd.type!=="fa"){const rid=rd.w.rule;h.r[rid]=(h.r[rid]||0)+1;/* a miss counts the same as a hit: no worse outcome */
    const newest=RULES[h.u-1];if(rid===newest.id&&h.r[rid]>=NEED&&h.u<RULES.length){h.u++;unl=RULES[h.u-1]}}
  sv();return unl}

/* ---------- UI ---------- */
function css(){if(document.getElementById("hk122css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="hk122css">
#hk-root .hk-big{font-size:26px;font-weight:700;margin:4px 0}#hk-root .hk-pop{font-family:inherit;font-weight:800;letter-spacing:2px;color:var(--gold,#f5c542);font-size:20px;animation:hkpop .45s ease-out}
#hk-root .hk-soft{font-weight:700;font-size:17px}#hk-root .hk-rule{display:flex;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:6px;font-size:15px}
#hk-root .hk-rule.lk{opacity:.45}#hk-root .hk-rule.nw{border-left:3px solid var(--gold,#f5c542)}#hk-root .hk-ln{line-height:1.5;font-size:16px}#hk-root .hk-ln b{color:var(--gold,#f5c542)}
#hk-root .opt.hk-ok{outline:2px solid #5fcf7a}#hk-root .opt.hk-no{opacity:.6}#hk-root .hk-note{font-size:15px;line-height:1.45}
@keyframes hkpop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){#hk-root .hk-pop{animation:none}}</style>`)}
const hdr=(t)=>`<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${t}</h1><button class="btn sm" id="hk-back" data-back="1" aria-label="Volver · Back">◀ Volver</button></div>`;
function focusFirst(){setTimeout(()=>{try{const v=document.getElementById("hk-root");if(!v)return;const b=v.querySelector(".opts .opt:not([disabled])")||v.querySelector("#hk-next")||v.querySelector("#hk-go")||v.querySelector("button");b&&b.focus({preventScroll:true})}catch(_){}},120)}   /* s126: after the screen settles, so the panel never keeps focus */
function stats(){const h=S(),cur=RULES[h.u-1],curN=h.r[cur.id]||0,dn=doneRules().length,nx=h.u<RULES.length||curN<NEED?`<div class="small muted hz-nogl">Siguiente exploit: ${Math.min(NEED,curN)}/${NEED} usos de ${E(cur.en)} → ${E(cur.es)} · este truco abre ~${fmt(cur.reach)} palabras<div class="small muted">Next exploit · this trick opens about ${fmtEn(cur.reach)} words</div></div>`:`<div class="small muted">Todos los exploits completos · all exploits finished</div>`;
  return`<div class="small hz-nogl">🔓 ${h.u}/${RULES.length} exploits · Descifradas: <b>${decodedN()}</b>${dn?` · ${dn} ${dn>1?"trucos completos abren":"truco completo abre"} ~<b>${fmt(reachN())}</b> palabras`:""}<div class="small muted">Words decoded${dn?" · finished tricks open about "+fmtEn(reachN())+" words (estimate)":""}</div></div>${nx}`}
function back(){try{if(G){G=null;openScreen(menu);return}if(typeof window.HZparcheHub==="function"){window.HZparcheHub();return}toWorld()}catch(_){try{toWorld()}catch(__){}}}
const onId=(i,f)=>{const b=document.getElementById(i);if(b)b.onclick=f};
function wire(){const b=document.getElementById("hk-back");if(b)b.onclick=()=>{try{sfx.tap()}catch(_){}back()}}

function menu(){css();G=null;const h=S();
  const rows=RULES.map((r,i)=>{const open=i<h.u,ex=r.w[0];return`<div class="hk-rule ${open?"":"lk"} ${open&&i===h.u-1?"nw":""}"><span>${open?"🔓":"🔒"} <b>${E(r.en)} → ${E(r.es)}</b></span><span class="small muted hz-nogl">${open?E(ex[0])+" → "+E(ex[1]):"…"}</span></div>`}).join("");
  view.innerHTML=`<div class="stack e108" id="hk-root">${hdr("🔓 Hackeo de cognados")}
  <div class="win stack"><div class="small muted hz-nogl">Miles de palabras en inglés ya son español con un truco. Cada exploit abre cientos.<br>Thousands of English words are already Spanish with one trick.</div>${stats()}
  ${faOpen()?`<div class="small hz-nogl">🪤 Falsos amigos activos · trap words unlocked</div>`:`<div class="small muted hz-nogl">🪤 Falsos amigos: se abren con el exploit 5 · trap rounds open at exploit 5</div>`}
  ${h.bc?`<div class="small">🔥 Mejor set: x${h.bc} aciertos</div>`:""}
  <button class="btn gold wide" id="hk-go">▶ Hackear · ${SET} rondas</button></div>
  <div class="win stack">${rows}</div></div>`;
  wire();onId("hk-go",start);focusFirst()}

function start(){try{sfx.tap()}catch(_){}G={set:buildSet(),i:0,picked:null,okN:0,combo:0,best:0,t0:0,unl:[],news:0};openScreen(round)}
function round(){css();const rd=G.set[G.i],h=S();const n=`Ronda ${G.i+1}/${SET}${G.combo>0?` · 🔥 Aciertos x${G.combo}`:""}`;let body="";
  if(rd.type==="hack")body=`<div class="lbl">🔓 Hackea la palabra <span class="small muted hz-nogl">· Hack the word</span></div><div class="hk-big hz-nogl">${E(rd.w.en)}</div><div class="small muted">¿Cómo queda en español? · Pick the Spanish form</div>`;
  else if(rd.type==="oido")body=`<div class="lbl">🎧 Oído hacker <span class="small muted hz-nogl">· Hacker ear</span></div><div class="small muted hz-nogl">¿Cuál palabra de la frase es un cognado hackeado? · Which word is the cognate?</div>${G.picked==null?`<div class="hk-ln">🔊 · · · · ·</div>`:""}<div><button class="btn sm" id="hk-play" data-padx="1">▶ Otra vez<span class="p130g hz-b x" aria-hidden="true">X</span></button></div>`;
  else body=`<div class="lbl">🪤 Falsos amigos <span class="small muted hz-nogl">· False friends</span></div><div class="hk-big hz-nogl">${E(rd.f.en)}</div><div class="small muted">¿Cuál es? Cuidado con la trampa · Watch for the trap</div>`;
  const P=G.picked;
  const opts=`<div class="opts">${rd.opts.map((o,j)=>`<button class="opt ${P!=null?(o.ok?"hk-ok":j===P?"hk-no":""):""}" data-hk="${j}" ${P!=null?"disabled":""}><span class="k">${"ABCD"[j]}</span><span class="c108">${E(o.t)}</span></button>`).join("")}</div>`;
  view.innerHTML=`<div class="stack e108" id="hk-root">${hdr("🔓 Hackeo de cognados")}<div class="win stack"><div class="small muted">${n}</div>${body}${opts}${P!=null?feedback(rd):""}</div></div>`;
  wire();
  view.querySelectorAll("[data-hk]").forEach(b=>b.onclick=()=>pick(+b.dataset.hk));
  const pl=document.getElementById("hk-play");if(pl)pl.onclick=()=>playL(rd.line);
  view.querySelectorAll("[data-hkplay]").forEach(b=>b.onclick=()=>playL(b.dataset.hkplay));
  const nx=document.getElementById("hk-next");if(nx)nx.onclick=next;
  if(P==null){G.t0=Date.now();if(rd.type==="oido")playL(rd.line)}
  focusFirst()}
function playL(t){try{if(t&&VM()[t])window.HZplaySeq([t])}catch(_){}}
function feedback(rd){const ok=rd.opts[G.picked]&&rd.opts[G.picked].ok,cor=rd.opts.find(o=>o.ok).t;let why="",ex="";
  if(rd.type==="fa")why=`<div class="hk-note hz-nogl">💡 ${E(rd.f.n)}</div>`;
  else{const r=RBY[rd.w.rule];why=`<div class="hk-note">🔧 ${E(r.why)}<div class="small muted hz-nogl">${E(rd.w.en)} → ${E(rd.w.es)} · ${E(r.whyEn)}</div>${rd.w.es==="reservación"?'<div class="small">💡 En Colombia se dice más «la reserva». <span class="muted hz-nogl">In Colombia people mostly say «la reserva».</span></div>':""}</div>`;
    const L=rd.type==="oido"?{line:rd.line,tok:low(cor)}:lineFor(rd.w.es);
    if(L){const hl=E(L.line).replace(new RegExp("(^|[^A-Za-záéíóúñüÁÉÍÓÚÑÜ])("+L.tok.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![A-Za-záéíóúñüÁÉÍÓÚÑÜ])","i"),"$1<b>$2</b>");
      ex=`<div class="row" style="gap:8px;align-items:flex-start">${VM()[L.line]?`<button class="btn sm" data-hkplay="${E(L.line)}" data-padx="1" aria-label="Play">▶<span class="p130g hz-b x" aria-hidden="true">X</span></button>`:""}<div class="hk-ln hz-nogl">En el juego: «${hl}»</div></div>`}
    else{const it=itemFor(rd.w.es);if(it)ex=`<div class="small muted">📘 «${E(it)}»</div>`}}
  const top=ok?`<div class="hk-pop">HACK EXITOSO${G.combo>1?` · 🔥 Aciertos x${G.combo}`:""}</div>`:`<div class="hk-soft">Casi · era «${E(cor)}»</div>`;
  const un=G.lastUnl?`<div class="hk-note">🔓 <b>¡Nuevo exploit!</b> ${E(G.lastUnl.en)} → ${E(G.lastUnl.es)} <span class="small muted hz-nogl">(${E(G.lastUnl.w[0][0])} → ${E(G.lastUnl.w[0][1])})</span>${G.lastUnl.i===4?`<div class="small">🪤 Falsos amigos activados</div>`:""}</div>`:"";
  return`<div class="stack" style="gap:6px">${top}${why}${ex}${un}${stats()}<button class="btn gold wide" id="hk-next">${G.i+1<SET?"Siguiente ▶":"Ver resultado ▶"}</button></div>`}
function pick(j){if(!G||G.picked!=null)return;const rd=G.set[G.i],o=rd.opts[j];if(!o)return;const ms=G.t0?Date.now()-G.t0:null;G.picked=j;
  const isNew=!S().seen[rd.id];if(isNew&&rd.type!=="fa")G.news++;
  if(o.ok){G.okN++;G.combo++;G.best=Math.max(G.best,G.combo);try{sfx.ok(G.combo)}catch(_){}}else{try{sfx.tap()}catch(_){}}   /* s122 fix 9: hits count up and never reset on a miss */
  const h=S();if(G.best>h.bc)h.bc=G.best;
  const unl=grade(rd,o.ok,ms);G.lastUnl=unl;try{gainXP(3)}catch(_){}
  if(unl){G.unl.push(unl);try{sfx.rank()}catch(_){}try{confetti()}catch(_){}try{toast("🔓 Nuevo exploit: "+unl.en+" → "+unl.es)}catch(_){}}
  round()}
function next(){try{sfx.tap()}catch(_){}G.lastUnl=null;G.picked=null;G.i++;if(G.i>=SET){end();return}round()}
function end(){const h=S();h.sets++;sv();try{gainXP(5)}catch(_){}const g=G;
  view.innerHTML=`<div class="stack e108" id="hk-root">${hdr("🔓 Hackeo de cognados")}<div class="win stack">
  <div class="hk-pop">SET COMPLETO</div><div class="hk-note">Hackeaste ${g.okN}/${SET} · ${g.news} palabras nuevas · 🔥 Aciertos x${g.best}<div class="small muted hz-nogl">Hacked ${g.okN}/${SET} · ${g.news} new words · hits</div></div>
  ${g.unl.map(u=>`<div class="hk-note">🔓 Desbloqueado: <b>${E(u.en)} → ${E(u.es)}</b></div>`).join("")}${stats()}
  <button class="btn gold wide" id="hk-go">▶ Otra ronda</button></div></div>`;
  G=null;wire();onId("hk-go",start);focusFirst()}

/* keys: a/b/c/d pick (the game's global handler usually does this first), Escape goes back */
document.addEventListener("keydown",e=>{try{if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;if(!document.getElementById("hk-root"))return;
  const t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
  if(e.key==="Escape"){e.preventDefault();back();return}
  const i="abcd".indexOf(low(e.key));if(i>=0&&e.key.length===1&&G&&G.picked==null){const b=view.querySelectorAll(".opts .opt")[i];if(b){e.preventDefault();b.click()}}}catch(_){}});

/* ---------- register ---------- */
window.HZparcheMods=window.HZparcheMods||[];
window.HZparcheMods.push({id:MOD,icon:"🔓",es:"Hackeo de cognados",en:"Cognate hacks: read Spanish on sight",rank:0,available:()=>true,badge:()=>S().u+"/"+RULES.length,open:()=>openScreen(menu)});

window.HZp122_hack_test={RULES,FA,WBY,S,buildSet,mkHack,mkOido,mkFa,grade,lineFor,oidoOpts,decodedN,reachN,doneRules,stats,unlocked,faOpen,menu,start,pick,next,get G(){return G}};
})();
