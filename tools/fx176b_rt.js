/* fx176b runtime (s176, Dre S9 fix #2): creature-battle questions are input-first and Spanish-first.
   The creature core (tools/cr170a_rt.js) asks HZq176b.gen(m, rng, env) for every Frase / Truco / Firma question before its own builder:
     Nivel 1-2  only «¿Qué le contestas?» (pick the natural Spanish reply to a Spanish line) and «¿Qué dice?» (pick what a Spanish
                line means, as a short Spanish answer) items, built from high-frequency chunks of the game's own cards (each item
                logs to its card id, so the FSRS card and the escalera see it). Lines the player has met come first, then the
                partner's kit theme (Cariño = family, Regateo = market, ...), then the ones shown least in fights.
     Nivel 3+   half of the questions are these, half the old step items (fill-the-gap conjugation is allowed from here), turned
                Spanish-first: a «quoted» Spanish line or the Spanish half leads, the English becomes the small sub-line.
   Never: an English option, a grammar rule as an option or a prompt, a Yes / No pair, a «x» means? card, fewer than 3 or more than 4
   options. English is caught by function words plus the game's own English (LEX176b: words of the English card prompts).
   Logging: cr170a's logQ170a sends HZbr90.ans("m:"+id, L, ok, kind, opts.length); kind is "help" when the English sub-line of
   the line is on screen (Nivel 1 replies), the right answer only echoes words of the line, or the step is unmarked, else "cold"; recognition is never "prod".
   Chance: only the fight's seeded rng (cr170a's mulberry32) picks; nothing unseeded. One shared scope: every name ends in 176b. */
(function(){
"use strict";
const W176b=typeof window!=="undefined"?window:globalThis;
if(W176b.HZq176b)return;

/* [key, format, type, lv, who, line, line_en, ask_es, ask_en, answer, [3 wrong], card id]
   format r = «¿Qué le contestas?» (the answer is a reply), d = «¿Qué dice?» (the answer is what the line means).
   lv: the lowest Nivel band that sees it (1, 2, 3). type: the kit theme (casa, mercado, calle, respeto, millave, fe). */
const ASK_R176b=["¿Qué le contestas?","What do you answer?"];
const POOL176b=[
 ["vecina","r","respeto",1,"Doña Rosa","Buenas. Yo soy Rosa, la vecina.","Hi. I'm Rosa, the neighbor.",0,0,"Mucho gusto, señora.",["Para llevar, por favor.","Hace calor. Mucho calor.","¿Cuánto vale?"],"c:19C:7"],
 ["provoca","r","mercado",1,"El de la tienda","¡A la orden! ¿Qué le provoca?","At your service. What would you like?",0,0,"¿Me regala un tinto, por favor?",["Mucho gusto, señora.","Estoy listo.","Bendición, abuela."],"c:0:8"],
 ["llevar","r","mercado",1,"La señora del café","¿Para tomar aquí o para llevar?","For here or to go?",0,0,"Para llevar, por favor.",["Mucho gusto.","Tengo sueño.","¡Qué calor!"],"c:0:11"],
 ["azucar","r","mercado",1,"La señora del café","¿Con azúcar o sin azúcar?","With sugar or without?",0,0,"Sin azúcar, gracias.",["Hola.","Tengo miedo.","¡Dale!"],"c:0:12"],
 ["frutas","r","mercado",1,"El vendedor","¡A la orden! Mangos, aguacates, bananos…","At your service. Mangoes, avocados, bananas…",0,0,"¿Cuánto vale?",["Tengo sueño.","Bendición, abuela.","Estoy aburrido."],"c:0:17"],
 ["ey","r","calle",1,"Fredo","¡Eeey! ¡Llegaste!","Hey, you made it.",0,0,"¡Hola! ¿Qué más?",["Sin azúcar, gracias.","¿Cuánto vale?","Para llevar, por favor."],"c:12B:10"],
 ["playa","r","casa",1,"Tari","¿Vamos a la playa?","Shall we go to the beach?",0,0,"¡Claro que sí!",["Sin azúcar, gracias.","¿Cuánto vale?","Mucho gusto, señora."],"c:0:9"],
 ["hambre","r","casa",1,"Emily","¿Tienes hambre?","Are you hungry?",0,0,"Sí, tengo hambre.",["Para llevar, por favor.","Mucho gusto.","¿Dónde está el baño?"],"c:1B:0"],
 ["despacio","r","respeto",1,"Un señor","Siga derecho dos cuadras y ahí voltee a la derecha.","Go straight two blocks and turn right there.",0,0,"Más despacio, por favor.",["¡Qué nota!","Sin azúcar, gracias.","Tengo sed."],"c:12K:1"],
 ["abuela","r","fe",1,"Emily","Ahí viene la abuela. Salúdala.","Here comes Grandma. Say hello to her.","¿Qué le dices a la abuela?","What do you say to Grandma?","Bendición, abuela.",["¿Qué es la que hay?","Para llevar, por favor.","¡Qué jartera!"],"c:19F:5"],
 ["pie","r","respeto",1,"Una señora","¡Ay, mi pie!","Ow, my foot.",0,0,"¡Qué pena con usted!",["¡Qué nota!","¡Dale!","Sin azúcar, gracias."],"c:12B:3"],
 ["sombrero","r","millave",1,"Tari","Mira, me compré un sombrero vueltiao.","Look, I bought myself a sombrero vueltiao.",0,0,"¡Qué bacano!",["¡Qué pena con usted!","Tengo miedo.","¿Dónde está el baño?"],"c:20B:12"],
 ["dedonde","r","respeto",1,"Doña Rosa","¿Y usted de dónde es?","And where are you from?",0,0,"Soy de Georgia.",["Tengo hambre.","A la izquierda.","¡Qué nota!"],"c:1A:0"],
 ["sed","d","casa",1,"Emily","Uf, quiero agua. Mucha agua.",0,"¿Qué le pasa a Emily?","What's going on with Emily?","Emily tiene sed.",["Emily tiene sueño.","Emily tiene miedo.","Emily tiene afán."],"c:0:16"],
 ["roja","d","mercado",1,"Tari","Quiero la camisa roja.",0,"¿Qué camisa quiere Tari?","Which shirt does Tari want?","la roja",["la verde","la blanca","la negra"],"c:5E:4"],
 ["banano","d","mercado",1,"Tari","El banano todavía está verde.",0,"¿De qué color está el banano?","What color is the banana?","verde",["rojo","blanco","negro"],"c:1D:7"],
 ["veinte","d","mercado",1,"El vendedor","Son veinte mil pesos.",0,"¿Cuánto vale?","How much is it?","veinte mil pesos",["diez mil pesos","dos mil pesos","cincuenta mil pesos"],"c:19D:4"],
 ["zapatos","d","casa",1,"Emily","Mis zapatos negros están en la puerta.",0,"¿De qué color son los zapatos?","What color are the shoes?","negros",["blancos","rojos","verdes"],"c:5E:7"],
 ["bano","d","calle",1,"El mesero","El baño queda a la derecha.",0,"¿Dónde queda el baño?","Where's the bathroom?","a la derecha",["a la izquierda","en la playa","en la casa"],"c:12E:8"],
 ["sueno","d","casa",1,"Emily","Ay, tengo sueño.",0,"¿Qué quiere Emily?","What does Emily want?","dormir",["comer","bailar","ir a la playa"],"c:1B:2"],
 ["caliente","d","casa",1,"Emily","Cuidado, que el tinto está caliente.",0,"¿Cómo está el tinto?","How is the coffee?","caliente",["frío","dulce","verde"],"c:0:14"],
 ["media","d","calle",2,"Tari","¿Nos vemos a las tres y media?",0,"¿A qué hora?","At what time?","a las tres y media",["a las dos","a las diez","a la una"],"c:19D:2"],
 ["junior","r","millave",2,"Fredo","¡El Junior ganó cinco a cero!","Junior won five to nothing.",0,0,"¡Erda, qué nota!",["¡Qué pena con usted!","Sin azúcar, gracias.","Tengo sueño."],"c:12G:4"],
 ["chao","r","respeto",2,"Doña Rosa","Bueno, me voy. Hasta luego.","Well, I'm off. See you later.",0,0,"Que le vaya bien.",["¡Hola! ¿Qué más?","¿Qué le provoca?","Tengo hambre."],"c:12B:4"],
 ["familia","r","fe",2,"Doña Rosa","¿Y cómo está la familia?","And how's the family?",0,0,"Bien, gracias a Dios.",["Para llevar, por favor.","¡Qué jartera!","A la derecha."],"c:22E:7"],
 ["taxi","r","mercado",2,"El taxista","¿Pa' dónde va?","Where are you headed?",0,0,"A la playa. ¿Cuánto me cobra?",["Sin azúcar, gracias.","¡Qué pena con usted!","Tengo sueño."],"c:12E:12"],
 ["quehay","d","calle",2,"Fredo","¿Qué es la que hay?",0,"¿Qué quiere saber Fredo?","What does Fredo want to know?","cómo estás",["qué hora es","dónde vives","cuánto vale"],"c:12G:0"],
 ["comer","r","casa",2,"Emily","Quédate a comer. Hay arroz con coco.","Stay and eat. There's coconut rice.",0,0,"¡Dale! Gracias.",["¿Cuánto es lo menos?","¡Qué pena con usted!","A la izquierda."],"c:18F:9"],
 ["tarea","r","millave",2,"Un pelao","Hoy hay que hacer tarea toda la tarde.","Today we have to do homework all afternoon.",0,0,"¡Qué jartera!",["Bendición, abuela.","Para llevar, por favor.","Mucho gusto, señora."],"c:12G:9"],
 ["bendiga","d","fe",2,"La abuela","Dios me lo bendiga, mijo.",0,"¿Qué hace la abuela?","What is Grandma doing?","te bendice",["te regaña","te cobra","te llama"],"c:22E:5"],
 ["ahorita","d","calle",2,"Fredo","Ahorita voy.",0,"¿Cuándo viene Fredo?","When is Fredo coming?","en un rato",["ayer","el año pasado","nunca"],"c:12D:9"],
 ["corozo","r","millave",2,"Tari","Este jugo de corozo está buenísimo, ¿sí o qué?","This corozo juice is so good, right?",0,0,"¡Sí, está buenísimo!",["Sin azúcar, gracias.","A la izquierda.","¡Qué pena con usted!"],"c:24E:5"],
 ["afan","d","calle",2,"El taxista","Rápido, que tengo afán.",0,"¿Cómo está el taxista?","How is the taxi driver?","apurado",["cansado","triste","aburrido"],"c:1E:0"],
 ["cayo","r","casa",2,"Tari","¡Uy, perdón! Se me cayó tu tinto.","Oops, sorry. I dropped your coffee.",0,0,"Tranquilo, no pasa nada.",["¡Qué bacano!","¿Cuánto vale?","Para llevar, por favor."],"c:12B:9"],
 ["tachi","r","casa",3,"Emily","Mi tía Tachi viene de Florida la otra semana.","My aunt Tachi is coming from Florida next week.",0,0,"¡Qué bien! Quiero conocer a tu tía.",["¡Qué pena con usted!","Sin azúcar, gracias.","A la izquierda."],"c:9F:9"],
 ["pelaos","d","calle",3,"Fredo","Lo' pelao' 'tán en la playa.",0,"¿Dónde están los niños?","Where are the kids?","en la playa",["en la casa","en el colegio","en la iglesia"],"c:12H:2"],
 ["nueve","d","calle",3,"Tari","Son diez para las nueve.",0,"¿Qué hora es?","What time is it?","las ocho y cincuenta",["las nueve y diez","las diez","las nueve en punto"],"c:19G:4"],
 ["iglesia","r","fe",3,"Doña Rosa","¿Usted va a misa?","Do you go to Mass?",0,0,"Sí, voy a misa los domingos.",["Pasado mañana.","¡Qué jartera!","Sin azúcar, gracias."],"c:22C:1"],
 ["siga","d","respeto",3,"Doña Rosa","Siga, siga, está en su casa.",0,"¿Qué te dice Doña Rosa?","What is Doña Rosa telling you?","que entres",["que te vayas","que pagues","que esperes afuera"],"c:17E:6"],
];
/* what the right answer means: cr170b's result panel shows «the right answer» with this as its English sub-line */
const AEN176b={vecina:"Nice to meet you, ma'am.",provoca:"Can I get a coffee, please?",llevar:"To go, please.",azucar:"No sugar, thanks.",frutas:"How much is it?",
 ey:"Hi. How's it going?",playa:"Of course.",hambre:"Yes, I'm hungry.",despacio:"Slower, please.",abuela:"Your blessing, Grandma.",pie:"I'm so sorry.",sombrero:"That's cool.",
 dedonde:"I'm from Georgia.",sed:"Emily is thirsty.",roja:"the red one",banano:"green",veinte:"twenty thousand pesos",zapatos:"black",bano:"on the right",
 sueno:"to sleep",caliente:"hot",media:"at half past three",junior:"Wow, nice.",chao:"Take care.",familia:"Fine, thank God.",taxi:"To the beach. How much will you charge me?",
 quehay:"how you're doing",comer:"Sure. Thanks.",tarea:"What a drag.",bendiga:"she's blessing you",ahorita:"in a little while",corozo:"Yes, it's really good.",afan:"in a hurry",
 cayo:"Don't worry, it's fine.",tachi:"Nice. I want to meet your aunt.",pelaos:"at the beach",nueve:"eight fifty",iglesia:"Yes, I go to Mass on Sundays.",siga:"that you come in"};
const ITEMS176b=POOL176b.map(r=>({key:r[0],f:r[1],t:r[2],lv:r[3],who:r[4],line:r[5],en:r[6]||"",ask:r[7]?[r[7],r[8]]:ASK_R176b,a:r[9],aen:AEN176b[r[0]]||"",w:r[10],id:r[11]}));

/* ---------- lint: what may stand as a battle option or prompt ---------- */
const ENW176b=new Set("the and you your is are what what's it it's i'm my of to for with this that yes she they we means in at on was were do does how past rule form action often joined clear limit something".split(" "));
/* the game's own English: words of the English card prompts (outside «quotes») that never appear on a Spanish side.
   Built once from ITEMS; it catches English options like «table» / «please» and English prompts like «Hello» that carry no function word. */
let LEX176b=null;
const wds176b=t=>String(t==null?"":t).toLowerCase().normalize("NFC").match(/[a-záéíóúñü']+/g)||[];
function lex176b(){if(LEX176b)return LEX176b;const en=new Set(),es=new Set();
  try{if(typeof ITEMS!=="undefined"&&Array.isArray(ITEMS))for(const it of ITEMS){if(!it||it.kind!=="c")continue;const q=String(it.q||""),a=String(it.a||"");
    const mean=/means\??\s*$/i.test(q);(q.match(/«[^»]*»/g)||[]).forEach(x=>wds176b(x).forEach(w=>es.add(w)));
    /* grammar prompts mix in Spanish («ir (to go) → you», «Origin: ...»): only a plain English prompt teaches English words */
    const plain=!/[«»→()\[\]:=\/]|[áéíóúñ¿¡]/.test(q);if(plain)wds176b(q).forEach(w=>en.add(w));
    wds176b(a).forEach(w=>(mean?en:es).add(w))}}catch(_){}
  /* a Spanish side may also hold an English word by mistake; a few short words live in both languages */
  ["a","me","no","son","sin","fin","van","pan","mar","dale","listo","bien","tan","solo","ser","base","ir","la","el","lo","de","en","y","o","que","con","mi","tu","su","un","una"].forEach(w=>es.add(w));
  const o=new Set();en.forEach(w=>{if(!es.has(w))o.add(w)});ENW176b.forEach(w=>o.add(w));LEX176b=o;return o}
const enHits176b=t=>{const L=lex176b();return wds176b(String(t||"").replace(/«[^»]*»|"[^"]*"/g," ")).filter(w=>L.has(w)).length};
function esOpt176b(t){t=String(t==null?"":t).trim();if(!t||t.length>90)return false;if(/^[A-Za-z]+\s*:/.test(t)||/[()]/.test(t))return false;if(/^(yes|no)\.?$/i.test(t))return false;
  return !enHits176b(t)}
const RULE176b=/\b(imperfect|preterite|subjunctive|conditional|tense|rule|irregular|conjugat\w*|plural|singular|memoriz\w*|grammar|verb|noun|adjective)\b|which word|which 'you'|formal 'you'|use:|form is/i;
const isEn176b=t=>enHits176b(t)>=1&&!/[áéíóúñ¿¡]/i.test(String(t).replace(/«[^»]*»|"[^"]*"/g,""));
const blank176b=q=>/_{2,}/.test(String(q&&q.q||q||""));

/* ---------- helpers: Nivel, seen, the fight's rng ---------- */
function nivel176b(){try{const v=W176b.HZnivel&&W176b.HZnivel();const n=v&&+v.n;return n>=1?Math.min(10,Math.floor(n)):1}catch(_){return 1}}
const band176b=n=>n<=1?1:n===2?2:3;
function sv176b(){try{st.cr176b=st.cr176b&&typeof st.cr176b==="object"?st.cr176b:{n:{}};st.cr176b.n=st.cr176b.n||{};return st.cr176b}catch(_){return{n:{}}}}
function met176b(id){try{const r=st.seen&&st.seen[id];if(r&&((r.r|0)+(r.w|0)>0))return true;const f=st.fs120&&st.fs120[id];return !!(f&&(f.n|0)>0)}catch(_){return false}}
function hasId176b(id){try{return typeof IBY!=="undefined"&&!!IBY[id]}catch(_){return false}}
function shuf176b(a,rng){const o=a.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const x=o[i];o[i]=o[j];o[j]=x}return o}
let last176b="";
/* an «echo» item: every content word of the right answer is in the line and no wrong option's are (e.g. «Mis zapatos negros...» ->
   «negros»). It can be solved by matching the words on screen, so it logs as "help", never as cold recognition of the card. */
const STOP176b=new Set("a al la las el lo los en de del y o que un una con por para es".split(" "));
const nw176b=t=>wds176b(t).map(w=>w.normalize("NFD").replace(/[\u0300-\u036f']/g,"")).filter(Boolean);
const cw176b=t=>nw176b(t).filter(w=>!STOP176b.has(w));
function echo176b(line,a,w){const L=new Set(nw176b(line)),inL=t=>{const c=cw176b(t);return c.length>0&&c.every(x=>L.has(x))};return inL(a)&&!(w||[]).some(inL)}

/* ---------- the Spanish-first item ---------- */
function mine176b(m,rng,n,env){const B=band176b(n),S=sv176b(),ty=m&&m.type;
  const C=ITEMS176b.filter(it=>it.lv<=B&&hasId176b(it.id)&&esOpt176b(it.a)&&it.w.every(esOpt176b));if(!C.length)return null;
  const sc=it=>(met176b(it.id)?2:0)+(it.t===ty?1.5:0)+(it.lv===B?.5:0)-1.2*(S.n[it.key]|0);
  const R=C.map((it,i)=>({it,s:sc(it),i})).sort((a,b)=>b.s-a.s||a.i-b.i);let top=R.slice(0,Math.min(6,R.length));
  if(top.length>1)top=top.filter(x=>x.it.key!==last176b);const it=top[Math.floor(rng()*top.length)].it;
  last176b=it.key;S.n[it.key]=(S.n[it.key]|0)+1;
  const opts=shuf176b([{t:it.a,ok:true}].concat(it.w.map(t=>({t,ok:false}))),rng);
  const gloss=it.f==="r"&&n<=1&&it.en?it.en:"";let mk=1;try{mk=env&&env.mark?env.mark(env.qStep?env.qStep(m.step):1):1}catch(_){mk=1}
  const echo=echo176b(it.line,it.a,it.w);const kind=gloss||mk===0||echo?"help":"cold";
  const q={q:it.line,opts,id:it.id,kind,why:it.aen,v176b:1,echo176b:echo?1:0,fmt176b:it.f,k176b:it.key,who176b:it.who,en176b:gloss,ask176b:it.ask,ty176b:it.t};
  try{if(typeof W176b.HZvoiced==="function"&&W176b.HZvoiced(it.line)&&typeof W176b.HZplaySeq==="function")W176b.HZplaySeq([it.line])}catch(_){}
  return q}

/* ---------- the old step item, turned Spanish-first (Nivel 3+ only) ---------- */
function clean176b(en){return String(en||"").replace(/^\s*(How do you say|Say it in Spanish:?)\s*/i,"").replace(/\s*in Colombian Spanish\??\s*$/i,"").replace(/^["“](.*)["”]\??$/,"$1").replace(/\?$/,"").trim()}
function turn176b(q0,rng){if(!q0||!Array.isArray(q0.opts)||q0.opts.length<3||q0.opts.length>4||q0.opts.filter(o=>o.ok).length!==1)return null;
  if(!q0.opts.every(o=>esOpt176b(o.t)))return null;const s=String(q0.q||"").trim();if(!s||RULE176b.test(s)||/\bmeans\??\s*$/i.test(s))return null;
  /* the option order comes from the fight's seeded rng (the old builder shuffles with its own) */
  const op=q0.opts.map(o=>({t:String(o.t),ok:!!o.ok}));
  const q=Object.assign({},q0,{opts:typeof rng==="function"?shuf176b(op,rng):op,v176b:1,fmt176b:"o",k176b:"o:"+q0.id,who176b:"",en176b:"",ask176b:null});
  /* a card (c:) prompt is its English side unless it quotes Spanish: «¿Cómo se dice?» leads, the English is the sub-line (decided by
     the card's shape, not by words: «red» is a Spanish word too) */
  if(/^c:/.test(String(q0.id||""))&&!/«/.test(s)&&!/[áéíóúñ¿¡]/.test(s)){const e=clean176b(s);if(!e||e.length>80)return null;q.q="¿Cómo se dice?";q.noq176b=1;q.en176b=e;q.why=q0.why||e;return q}
  const quo=/«([^»]{2,})»/.exec(s);
  if(quo&&isEn176b(s.replace(quo[0]," "))){q.q=quo[1];q.en176b=s.replace(quo[0]," ").replace(/\s+/g," ").replace(/\s*:\s*$/,"").trim();q.ask176b=blank176b(q)?["Completa la frase.","Fill the gap."]:["¿Qué le contestas?","Pick what fits."];return q}
  const c=s.indexOf(":");
  if(c>0&&isEn176b(s.slice(0,c))&&s.slice(c+1).trim()&&!isEn176b(s.slice(c+1))){q.q=s.slice(c+1).trim();q.en176b=s.slice(0,c).trim();q.ask176b=blank176b(q)?["Completa la frase.","Fill the gap."]:["¿Cuál va?","Which one fits?"];return q}
  if(!isEn176b(s)){q.q=s;q.ask176b=blank176b(q)?["Completa la frase.","Fill the gap."]:["¿Cuál va?","Which one fits?"];return q}
  const e=clean176b(s);if(!e||e.length>80)return null;q.q="¿Cómo se dice?";q.noq176b=1;q.en176b=e;q.ask176b=null;q.why=q0.why||e;return q}
function old176b(m,rng,env){if(!env||typeof env.orig!=="function")return null;for(let k=0;k<4;k++){let q0=null;try{q0=env.orig(m,rng)}catch(_){q0=null}const q=turn176b(q0,rng);if(q)return q}return null}

/* gen: the hook cr170a's qFor170a calls first. null = let cr170a build it (never at Nivel 1-2: the pool always has lv-1 items) */
function gen176b(m,rng,env){rng=typeof rng==="function"?rng:(()=>0);const n=nivel176b();
  if(n>2&&rng()<.5){const q=old176b(m,rng,env);if(q)return q}
  return mine176b(m,rng,n,env)||(n>2?old176b(m,rng,env):null)}

/* the ask slab: who says it, the Spanish line big, the small English sub-line, then the question */
function slab176b(q,E,gl){E=E||(s=>String(s));gl=gl||(s=>"");const ask=q.ask176b;
  /* compact (3 short rows): a tall slab shrinks the arena and cr170b's sprite fit carries the smaller size into the next screens */
  return `<div class="crslab crq176b" lang="es"><span class="crrow176b">${q.who176b?`<span class="crwho176b">${E(q.who176b)} ${q.fmt176b==="r"?"te dice":"dice"}:</span>`:""}<span class="crline176b">${q.noq176b?E(q.q):"«"+E(q.q)+"»"}</span></span>${q.en176b?gl(q.en176b):""}${ask?`<span class="crask176b">${E(ask[0])}${gl(ask[1])}</span>`:""}</div>`}

/* refit the fight stage when a layout class on <body> changes between renders (ui96 reveals the top HUD after an answer; ts1 / ts2) */
const lay176b=()=>{try{return String(document.body.className).split(/\s+/).filter(c=>/^(ob96-\d|top\d+|ts\d)$/.test(c)).sort().join(" ")}catch(_){return ""}};
function hudObs176b(){try{if(typeof document==="undefined"||!document.body||typeof MutationObserver==="undefined")return;let sig=lay176b();
  new MutationObserver(()=>{const s=lay176b();if(s===sig)return;sig=s;if(document.getElementById("cr170root")&&typeof W176b.HZrefit176b==="function")requestAnimationFrame(()=>{try{W176b.HZrefit176b()}catch(_){}})}).observe(document.body,{attributes:true,attributeFilter:["class"]})}catch(_){}}
if(typeof document!=="undefined"){if(document.body)hudObs176b();else document.addEventListener("DOMContentLoaded",hudObs176b)}
W176b.HZq176b={gen:gen176b,slab:slab176b,_t:{POOL:ITEMS176b,esOpt:esOpt176b,turn:turn176b,nivel:nivel176b,isEn:isEn176b,RULE:RULE176b,blank:blank176b,mine:mine176b,echo:echo176b}};
W176b.HZ176bok=1;
})();
