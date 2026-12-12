/* fx132spice runtime (s132): 🌶 battle spice. Loaded by tools/fx132spice.js before </body>, after every other runtime section
   (after fx130pad and the fx131rina text pass), so its wrappers are outermost.
   1. 🔒 Boss locks (Sea of Stars style): a mode:"boss" battle shows up to 3 topic locks above the boss (🍲 comida, 🙏 fe,
      👨‍👩‍👧 familia, 🎵 música, ⚽ fútbol, 🌊 mar), picked by keyword match on the boss's upcoming questions, so every lock can break.
      A right answer on a question of that topic breaks it (crack + short tone). While any lock stands, a boss hit on a miss is
      +50% (b.atk is raised for that one answer() call, then put back). When the boss gets furious, it locks up once more.
   2. 💭 Inner voices (Disco Elysium style): Corazón, Labia and Tumbao chip in with a small bubble at the start of a boss fight
      and after a miss, at most once every 3 answers, never with a line that could give the answer away. Settings toggle, plus
      «✕ Callar» on the bubble mutes them for the rest of the fight.
   3. ✨ Stylish moves (Paper Mario style): when a right answer's hit lands (strike()), a ring shows for 400 ms; Ⓐ / Space / Enter /
      a click inside it gives «¡Con tumbao!»: +20% of that hit's boss damage and +$3. Missing it costs nothing. The press is swallowed
      (it never reaches «Siguiente»). Settings toggle «Movidas con estilo», default on. Reduced motion: a static ring.
   4. 🏃 Pa' fuera (EarthBound style): a street (wild) foe you have beaten 5+ times, when you clearly outclass it, offers
      «Ⓐ ¡Pa' fuera!» (instant win: the pesos its hits would pay, no learning credit: no answer(), no HZbr90.ans, no p122) or
      «Ⓑ Pelear igual». Never for bosses, family, practice, golden, Campaña-review or still-recruitable (Pandilla) foes.
   5. Conversation bosses (startScene("boss_"+ch), where players meet bosses): the same locks (from the rounds' es, en and right
      reply) under the scene header, broken by a right reply on that topic; a miss while one stands adds one more round (max 2);
      the same voices at the start and after a miss (one per 3 rounds), with the boss's tag (rina, baye, tachi…) as context.
   State: st.s132 = {v:1, voices, style, w:{species:wins}, seen:{lineId:n}, vn, n:{flour, auto, locks, boosted}}. Per fight: battle.s132.
   Rules: no typing, no tiles, no mic, no device TTS, no default timers, Spanish first with small English sub-lines.
   Test hook: window.HZspice132 = {state, locks, voice, style, auto, scene, debug}. */
(function(){
"use strict";
if(window.HZspice132)return;

/* ---------- helpers ---------- */
const s132seenLog={};
const s132log=(k,e)=>{if(s132seenLog[k])return;s132seenLog[k]=1;try{console.warn("fx132spice: "+k,e||"")}catch(_){}};
const s132esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const s132nrm=t=>" "+String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim()+" ";
const s132now=()=>{try{if(typeof performance!=="undefined"&&performance.now)return performance.now()}catch(_){}return Date.now()};
const s132save=()=>{try{save()}catch(_){}};
const s132pop=(t,c)=>{try{popText(t,c)}catch(_){}};
const s132toast=t=>{try{toast(t)}catch(_){}};
const s132bat=()=>{try{return typeof battle!=="undefined"?battle:null}catch(_){return null}};
const s132view=()=>{try{if(typeof view!=="undefined"&&view)return view}catch(_){}try{return document.getElementById("view")}catch(_){return null}};
const s132inBattle=()=>{try{return typeof mode!=="undefined"&&mode==="battle"}catch(_){return false}};
const s132rm=()=>{try{return !!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(_){return false}};
const s132tone=(f,d,ty,v,w)=>{try{if(typeof tone==="function")tone(f,d,ty,v,w)}catch(_){}};
const s132GL={A:["A","a","✕"],B:["B","b","○"],X:["X","x","□"],Y:["Y","y","△"]};
const s132chip=k=>{const g=s132GL[k]||[k,"",k];return `<span class="hz-b ${g[1]} s132pad" aria-hidden="true">${window.HZPS?g[2]:g[0]}</span>`};

/* ---------- saved state ---------- */
function s132S(){let s;try{if(!st.s132||typeof st.s132!=="object")st.s132={};s=st.s132}catch(_){s=s132S._mem||(s132S._mem={})}
  s.v=1;if(typeof s.voices!=="boolean")s.voices=true;if(typeof s.style!=="boolean")s.style=true;
  if(!s.w||typeof s.w!=="object")s.w={};if(!s.seen||typeof s.seen!=="object")s.seen={};s.vn=s.vn|0;
  if(!s.n||typeof s.n!=="object")s.n={};["flour","auto","locks","boosted"].forEach(k=>{s.n[k]=s.n[k]|0});return s}
/* per-fight state on the battle object */
function s132B(b){if(!b)return null;if(!b.s132||typeof b.s132!=="object")b.s132={locks:[],crackT:0,cracked:[],voice:null,lastV:-99,n:0,mute:false,offer:false,styledI:-1,relock:false};return b.s132}

/* ================= 1. boss locks ================= */
const S132_TOP={
 comida:{ic:"🍲",es:"comida",en:"food",kw:"comida comidas comer comemos almuerzo almorzar desayuno desayunar cena cenar sancocho arepa arepas arroz pescado frito patacon patacones jugo jugos tinto cafe mango mangos fruta frutas coco cocada cocadas bocadillo queso hambre plato platos cocina cocinar sopa carne pollo empanada empanadas kibbeh butifarra mote bollo limonada agua cerveza restaurante mesero menu delicioso sabroso corrientazo postre dulce dulces mercado bazurto food eat eating lunch breakfast dinner hungry cook cooking coffee juice rice fish soup meal"},
 fe:{ic:"🙏",es:"fe",en:"faith",kw:"dios misa misas iglesia iglesias santo santos santa virgen rezar reza rezo oracion bendicion bendiga bendito bendita rosario cristo jesus cura curas maronita claver amen navidad capilla catedral god church mass pray prayer blessing saint faith"},
 familia:{ic:"👨‍👩‍👧",es:"familia",en:"family",kw:"familia familias mama mami papa papi hermano hermanos hermana hermanas tia tias tio tios abuela abuelo abuelos primo prima primos hijo hija hijos novia novio suegra suegro cunado cunada esposo esposa mijo mija rina baye tachi tari fredo emily family mom dad mother father brother sister aunt uncle grandma grandmother cousin girlfriend boyfriend"},
 musica:{ic:"🎵",es:"música",en:"music",kw:"musica cancion canciones cantar canta canto bailar baila bailamos baile champeta vallenato cumbia salsa tambor tambores acordeon guitarra radio concierto parranda ritmo music song songs sing dance dancing drum drums"},
 futbol:{ic:"⚽",es:"fútbol",en:"football",kw:"futbol partido partidos gol goles junior seleccion balon cancha equipo guayos camiseta estadio hincha mundial soccer football goal stadium"},
 mar:{ic:"🌊",es:"mar",en:"sea",kw:"mar playa playas ola olas pescador pescadores pesca pescar barco barcos lancha bote isla islas muelle arena nadar banarse brisa bahia malecon puerto pez peces beach wave waves boat island swim fisherman fishing"}};
const S132_ORDER=["comida","fe","familia","musica","futbol","mar"];
const S132_RX={};S132_ORDER.forEach(k=>{S132_RX[k]=new RegExp(" (?:"+S132_TOP[k].kw.trim().split(/\s+/).join("|")+") ")});
/* topics of a text: keyword match on normalized words (the spaces around every word make the match whole-word) */
function s132topics(text){const n=s132nrm(text).replace(/ /g,"  ");return S132_ORDER.filter(k=>S132_RX[k].test(n))}
const s132qText=q=>{if(!q)return "";let t=String(q.q||"");try{const ok=(q.opts||[]).find(o=>o&&o.ok);if(ok)t+=" "+ok.t}catch(_){}try{if(q.it&&q.it.a)t+=" "+q.it.a}catch(_){}return t};
/* pick up to n locks among the topics of the next `look` questions, most frequent first (ties: S132_ORDER), skipping `avoid` */
function s132pickLocks(queue,from,n,look,avoid){const cnt={};const qs=(queue||[]).slice(from||0,(from||0)+(look||12));
  qs.forEach(q=>s132topics(s132qText(q)).forEach(t=>{cnt[t]=(cnt[t]||0)+1}));
  return S132_ORDER.filter(t=>cnt[t]&&!(avoid||[]).includes(t)).sort((a,b)=>cnt[b]-cnt[a]||S132_ORDER.indexOf(a)-S132_ORDER.indexOf(b)).slice(0,n||3)}
/* crack pop + sound for freshly broken locks; «¡Sin candados!» when none is left */
function s132crackFx(b,br){const B=b&&b.s132;if(!B||!br||!br.length)return;B.cracked=br;B.crackT=s132now();s132tone(1320,.05,"square",.04);s132tone(1760,.08,"square",.03,.05);
  s132pop("🔓 ¡Candado roto! "+br.map(t=>S132_TOP[t].ic).join(" "),"var(--good)");
  if(!s132unbroken(b))setTimeout(()=>s132pop("✨ ¡Sin candados! · All locks broken","var(--gold)"),450)}
const s132unbroken=b=>{const B=b&&b.s132;return B&&B.locks?B.locks.filter(l=>!l.broken).length:0};
const S132_BOOST=1.5;
const s132boostAtk=a=>Math.max((a|0)+1,Math.round((+a||0)*S132_BOOST));
/* breaks every unbroken lock whose topic the question touches; returns the broken topic keys */
function s132break(b,q){const B=s132B(b);if(!B||!B.locks.length)return [];const tp=s132topics(s132qText(q));const out=[];
  B.locks.forEach(l=>{if(!l.broken&&tp.includes(l.t)){l.broken=true;out.push(l.t)}});return out}
function s132arm(b,relock){const B=s132B(b);if(!B||b.mode!=="boss")return [];const avoid=relock?B.locks.filter(l=>!l.broken).map(l=>l.t):[];
  let picks=s132pickLocks(b.queue,relock?(b.i||0)+1:(b.i||0),3,12,avoid);
  if(relock&&!picks.length)return [];
  B.locks=(relock?B.locks.filter(l=>!l.broken):[]).concat(picks.map(t=>({t,broken:false}))).slice(0,3);B.cracked=[];return picks}

/* ================= 2. inner voices ================= */
const S132_SPK={corazon:{es:"Corazón",en:"Heart",col:"#e07a8a"},labia:{es:"Labia",en:"Silver tongue",col:"#7fb2ff"},tumbao:{es:"Tumbao",en:"Swagger",col:"#e3b341"}};
/* tags: any = fits everywhere; boss / street = fight kind; miss = after a miss; start = start of a boss; topics; people */
const S132_LINES=[
 {id:"c1",sp:"corazon",es:"Baye lleva el Líbano en el corazón.",en:"Baye carries Lebanon in his heart.",tags:["baye","familia","comida"]},
 {id:"c2",sp:"corazon",es:"La Señorita Rina cocina con cariño. Fíjate en cada palabra.",en:"Miss Rina cooks with love. Notice every word.",tags:["rina","comida"]},
 {id:"c3",sp:"corazon",es:"Respira. Fallar aquí no le duele a nadie.",en:"Breathe. Missing here hurts no one.",tags:["miss","any"]},
 {id:"c4",sp:"corazon",es:"Emily sonríe cuando lo intentas. Eso es lo que cuenta.",en:"Emily smiles when you try. That's what counts.",tags:["emily","familia","miss"]},
 {id:"c5",sp:"corazon",es:"En esa mesa, comer es querer.",en:"At that table, eating is loving.",tags:["comida","familia"]},
 {id:"c6",sp:"corazon",es:"Para Tía Tachi, la fe es de todos los días.",en:"For Aunt Tachi, faith is an everyday thing.",tags:["fe","tachi"]},
 {id:"c7",sp:"corazon",es:"El mar le da de comer a medio barrio.",en:"The sea feeds half the neighbourhood.",tags:["mar"]},
 {id:"c8",sp:"corazon",es:"Este jefe no es tan grande. Tú sí creciste.",en:"This boss isn't that big. You're the one who's grown.",tags:["boss","start"]},
 {id:"c9",sp:"corazon",es:"Fredo te mira para ver si eres buena gente.",en:"Fredo watches you to see if you're a good guy.",tags:["fredo","futbol"]},
 {id:"c10",sp:"corazon",es:"Una canción vieja abre una casa entera.",en:"An old song opens up a whole house.",tags:["musica","familia"]},
 {id:"l1",sp:"labia",es:"Con la Señorita Rina, usted.",en:"With Miss Rina, use usted.",tags:["rina","familia"]},
 {id:"l2",sp:"labia",es:"A Baye, de usted y con respeto.",en:"Baye gets usted, and respect.",tags:["baye"]},
 {id:"l3",sp:"labia",es:"Con Emily, Tari y Fredo, de tú y tranquilo.",en:"With Emily, Tari and Fredo, tú and relaxed.",tags:["emily","tari","fredo"]},
 {id:"l4",sp:"labia",es:"A los mayores se les saluda primero.",en:"Greet the elders first.",tags:["familia","start"]},
 {id:"l5",sp:"labia",es:"Un «con mucho gusto» abre más puertas que un «sí».",en:"A 'con mucho gusto' (gladly / you're welcome) beats a plain 'sí'.",tags:["any"]},
 {id:"l6",sp:"labia",es:"En la mesa, primero se dan las gracias.",en:"At the table, you give thanks first.",tags:["comida","fe"]},
 {id:"l7",sp:"labia",es:"A la de la tienda, «seño»; en la calle, «señor». Siempre amable.",en:"The corner-shop owner is 'seño'; in the street, 'señor'. Always kind.",tags:["street","comida"]},
 {id:"l8",sp:"labia",es:"Lee el tono antes que las palabras.",en:"Read the tone before the words.",tags:["miss","any"]},
 {id:"l9",sp:"labia",es:"Tía Tachi habla rapidito. Tú, con calma y de usted.",en:"Aunt Tachi talks fast. You: calm, and usted.",tags:["tachi"]},
 {id:"l10",sp:"labia",es:"Si no entiendes, pide: «¿Me repite, por favor?».",en:"If you don't get it, ask: 'Could you repeat that, please?'",tags:["miss"]},
 {id:"t1",sp:"tumbao",es:"«Ajá» es sí, pero también «¿y qué?» y hasta saludo.",en:"'Ajá' means yes, but also 'so what?', even 'hey'.",tags:["street","any"]},
 {id:"t2",sp:"tumbao",es:"Aquí la ese del final casi no suena. ¡Pilas con el oído!",en:"Here the final s barely sounds. Keep your ears sharp!",tags:["miss","street"]},
 {id:"t3",sp:"tumbao",es:"«¡Erda!» es asombro. Con los mayores, mejor no.",en:"'¡Erda!' is amazement. Not in front of elders.",tags:["street"]},
 {id:"t4",sp:"tumbao",es:"«Bacano» es lo bueno. Úsalo sin miedo.",en:"'Bacano' means great. Use it freely.",tags:["street","any"]},
 {id:"t5",sp:"tumbao",es:"Con calma, mi llave. Aquí hablan rápido, pero con cariño.",en:"Easy, buddy. They talk fast here, but warmly.",tags:["miss","any"]},
 {id:"t6",sp:"tumbao",es:"En la cancha y en la calle, un «¡Dale!» lo arregla todo.",en:"On the pitch and in the street, a '¡Dale!' fixes everything.",tags:["futbol","street"]},
 {id:"t7",sp:"tumbao",es:"Champeta en el picó, y el barrio entero baila.",en:"Champeta on the sound system, and the whole barrio dances.",tags:["musica"]},
 {id:"t8",sp:"tumbao",es:"El pescador no corre. Escucha el mar y después habla.",en:"The fisherman doesn't rush. He listens to the sea, then talks.",tags:["mar"]},
 {id:"t9",sp:"tumbao",es:"Ese bicho hace bulla, pero es puro cuento. ¡Dale!",en:"That critter makes noise, but it's all talk. Go!",tags:["street"]},
 {id:"t10",sp:"tumbao",es:"Sonríe y saluda a todo el mundo. En la costa eso cuenta mucho.",en:"Smile and greet everyone. On the coast that matters.",tags:["street","familia"]},
 {id:"t11",sp:"tumbao",es:"El tinto de la esquina se toma de pie y conversando.",en:"Street tinto (black coffee) is drunk standing, chatting.",tags:["comida","street"]},
 {id:"t12",sp:"tumbao",es:"El jefe grita duro, pero tú tienes más tumbao.",en:"The boss yells loud, but you've got more swagger.",tags:["boss","start"]}];
const S132_PPL=[["rina",/ (?:rina|senorita) /],["baye",/ baye /],["tachi",/ tachi /],["tari",/ tari /],["fredo",/ fredo /],["emily",/ emily /]];
function s132ctx(b,q,kind){const t=s132qText(q),n=s132nrm(t).replace(/ /g,"  ");const out=[kind,b&&b.mode==="boss"?"boss":"street"].concat(s132topics(t));
  S132_PPL.forEach(([k,rx])=>{if(rx.test(n))out.push(k)});return out}
/* true when the line could hint the answer: it holds the right option's text, or one of its «quoted» words is in the question or an option */
function s132spoils(line,q){if(!q)return false;const L=s132nrm(line.es);
  try{const ok=(q.opts||[]).find(o=>o&&o.ok);const a=ok?s132nrm(ok.t).trim():"";if(a.length>=3&&L.includes(" "+a+" "))return true}catch(_){}
  const quoted=(String(line.es).match(/«([^»]+)»/g)||[]).map(x=>s132nrm(x.slice(1,-1)).trim()).filter(Boolean);if(!quoted.length)return false;
  const pool=[q.q].concat((q.opts||[]).map(o=>o&&o.t)).map(x=>s132nrm(x));return quoted.some(w=>pool.some(p=>p.includes(" "+w+" ")))}
/* pick a line for a context; seen = {id:n} spreads lines out; null when nothing fits */
function s132pickLine(ctx,q,seen,rot){seen=seen||{};let best=null,bs=-1e9;const n=S132_LINES.length;
  for(let j=0;j<n;j++){const l=S132_LINES[(j+(rot|0))%n];const hit=l.tags.filter(t=>t!=="any"&&ctx.includes(t)).length;
    if(!hit&&!l.tags.includes("any"))continue;if(l.tags.includes("start")&&!ctx.includes("start")&&!hit)continue;
    if(l.tags.includes("boss")&&!ctx.includes("boss"))continue;if(l.tags.includes("street")&&!ctx.includes("street")&&!l.tags.includes("any")&&hit<=0)continue;
    if(s132spoils(l,q))continue;const sc=hit*2+(l.tags.includes("any")?.5:0)-3*(seen[l.id]||0);if(sc>bs){bs=sc;best=l}}
  return best}
const S132_GAP=3; /* at most one voice per 3 answers */
function s132voice(b,q,kind){const S=s132S(),B=s132B(b);if(!B||!S.voices||B.mute||b.mode==="medic")return null;
  if(kind!=="start"&&B.n-B.lastV<S132_GAP)return null;
  const l=s132pickLine(s132ctx(b,q,kind),q,S.seen,S.vn);if(!l)return null;
  S.seen[l.id]=(S.seen[l.id]||0)+1;S.vn++;B.lastV=B.n;B.voice={id:l.id,qi:b.i|0};s132save();return l}

/* ================= 3. stylish moves ================= */
const S132_LEAD=60,S132_WIN=400,S132_WINMAX=1000,S132_STYLE=.2,S132_COIN=3;
let s132W=null; /* {b,i,t0,t1,dealt} */
/* the ring window for this fight: 400 ms, or longer when the shop's «Tinto cargado» set battle.s132.winMs (fx132shop, s132b) */
const s132winMs=b=>{const w=b&&b.s132?b.s132.winMs|0:0;return w>S132_WIN?Math.min(S132_WINMAX,w):S132_WIN};
function s132styleOpen(b,dealt){const S=s132S(),B=s132B(b);if(!B||!S.style||b.mode==="medic"||B.styledI===b.i)return false;
  B.styledI=b.i;const t=s132now(),ms=s132winMs(b);s132W={b,i:b.i,t0:t+S132_LEAD,t1:t+S132_LEAD+ms,dealt:dealt==null?null:Math.max(0,dealt)};
  try{setTimeout(()=>s132deco(),S132_LEAD+5);setTimeout(()=>{if(s132W&&s132now()>s132W.t1){s132W=null;s132deco()}},S132_LEAD+ms+30)}catch(_){}
  return true}
function s132styleLive(t){const w=s132W;if(!w)return false;const b=s132bat();t=t==null?s132now():t;
  return !!(b&&b===w.b&&b.i===w.i&&b.phase==="result"&&t>=w.t0&&t<=w.t1)}
const s132styleDmg=d=>d>0?Math.max(1,Math.round(d*S132_STYLE)):0;
function s132styleHit(){if(!s132styleLive())return false;const w=s132W,b=w.b;s132W=null;const S=s132S();
  const extra=b.mode==="boss"?s132styleDmg(w.dealt):0;
  if(extra){b.foeHP-=extra;b.over=b.foeHP<=0}
  try{st.cash+=S132_COIN}catch(_){}b.cash=(b.cash||0)+S132_COIN;try{updHud()}catch(_){}
  S.n.flour++;b.s132.flour=(b.s132.flour||0)+1;
  b.strikeMsg="¡Con tumbao! "+(extra?"+"+extra+" de daño · ":"")+"+$"+S132_COIN+" · "+(b.strikeMsg||"");
  s132pop("✨ ¡Con tumbao! +$"+S132_COIN,"var(--gold)");s132tone(784,.05,"square",.04);s132tone(1175,.08,"square",.04,.05);s132save();
  try{renderBattle()}catch(e){s132log("renderBattle after style",e)}return true}

/* shop hooks (fx132shop, s132b): «Llave de candado» breaks one standing lock (battle or boss scene); «Tinto cargado» widens the ring */
function s132breakOne(b){const B=b&&b.s132;if(!B||!Array.isArray(B.locks))return null;const l=B.locks.find(x=>!x.broken);if(!l)return null;l.broken=true;B.keyed=(B.keyed|0)+1;
  s132crackFx(b,[l.t]);try{if(B.sc)s132scDeco(b);else s132deco()}catch(e){s132log("key deco",e)}s132save();return l.t}
function s132setWin(b,ms){const B=s132B(b);if(!B)return 0;B.winMs=Math.max(S132_WIN,Math.min(S132_WINMAX,ms|0));return B.winMs}

/* ================= 4. pa' fuera (auto-win on weak street foes) ================= */
const S132_WINS=5;
const S132_RLV={C:3,U:5,R:8,E:12};
const S132_FAM=/rina|baye|tachi|tari|fredo|emily|familia|suegr|mam[aá]|pap[aá]/i;
function s132recruited(sp){try{if(!window.HZpandilla129||typeof HZpandilla129.state!=="function")return true;const s=HZpandilla129.state();return !!(s&&Array.isArray(s.crew)&&s.crew.some(m=>m&&m.sp===sp))}catch(_){return true}}
function s132autoWhy(b){if(!b||b.mode!=="wild")return "not wild";if(b.ig||b.golden||b.hoyR||b.A98||b.qtime)return "special fight";
  if((b.w128|0)>0)return "campana review";if(S132_FAM.test(String(b.title||"")))return "family";
  const sp=b.foe?b.foe.sp:null;let sps=null;try{sps=SPECIES}catch(_){}
  if(sp==null||!sps||!sps[sp]||(typeof GOLD_SP!=="undefined"&&sp===GOLD_SP))return "no species";
  const need=S132_RLV[sps[sp].r];if(!need)return "rarity";
  if((s132S().w[sp]|0)<S132_WINS)return "few wins";if(!s132recruited(sp))return "recruitable";
  let lv=0,mh=1;try{lv=level(st.xp);mh=maxHP()}catch(_){return "no level"}
  if(lv<need)return "level";if(st.hp<mh*.5)return "low hp";return ""}
function s132perHit(b){let m=1;try{if(typeof modOn==="function"&&modOn("hunter"))m=2+modLv("hunter")}catch(_){}return 4*(b.golden?3:1)*m}
function s132take(){const b=s132bat(),B=s132B(b);if(!b||!B||!B.offer)return false;B.offer=false;B.auto=true;
  const n=(b.queue||[]).length||1,c=s132perHit(b)*n;try{gainCash(c)}catch(_){try{st.cash+=c}catch(_){}}b.cash=(b.cash||0)+c;
  b.correct=Math.max(b.correct|0,Math.ceil(n/2));b.i=Math.max(0,n-1);b.phase="result";b.over=true;
  const S=s132S();S.n.auto++;s132save();s132pop("🏃 ¡Pa' fuera!","var(--gold)");
  try{endBattle()}catch(e){s132log("endBattle on auto-win",e)}return true}
function s132fight(){const b=s132bat(),B=s132B(b);if(!b||!B||!B.offer)return false;B.offer=false;b.phase="q";b.typedFor=null;
  try{renderBattle()}catch(e){s132log("renderBattle on fight",e)}return true}

/* ================= 5. conversation bosses (startScene("boss_"+ch)) =================
   The scene engine keeps its state in sc = {key,S,rounds,i,right,phase:"q"|"a"|"end",pick}; every render ends in
   window.HZscnPost(sc, renderScene). A boss miss already means «🔁 Otra vez» (free retry) and only first-try lines count
   for stars and rewards. Locks and voices live in sc.s132 (same shape as battle.s132), set up on the first render of a boss scene.
   Lock consequence: a miss while a lock stands makes the boss add one more round (a fresh copy of the missed line, at the
   end), at most S132_SCX per scene. Retries stay free, so the scene can always be won; the extra round only adds work and
   is one more first-try line in the count. */
const S132_SCX=2;
const S132_SCRX=/^boss_(\d+)$/;
/* a scene round as a question for the topic matcher and the no-spoiler filter */
function s132scQ(r){if(!r)return null;const opts=Array.isArray(r.opts)?r.opts:[{t:r.ok,ok:true}].concat((r.wrong||[]).map(w=>({t:Array.isArray(w)?w[0]:w,ok:false})));
  return {q:String(r.say||"")+" "+String(r.en||""),opts}}
function s132scCV(s){const m=S132_SCRX.exec(String(s&&s.key||""));if(!m)return null;let cv=null;try{cv=window.HZbossCV||(typeof BOSSCV!=="undefined"?BOSSCV:null)}catch(_){}
  return (cv&&cv[m[1]])||{}}
function s132scVoice(s,r,kind){const S=s132S(),B=s.s132;if(!B||!S.voices||B.mute)return null;
  if(kind!=="start"&&((s.i|0)-B.lastVi)<S132_GAP)return null;
  const q=s132scQ(r),ctx=s132ctx({mode:"boss"},q,kind);if(B.tag&&!ctx.includes(B.tag))ctx.push(B.tag);
  const l=s132pickLine(ctx,q,S.seen,S.vn);if(!l)return null;
  S.seen[l.id]=(S.seen[l.id]||0)+1;S.vn++;B.lastVi=s.i|0;B.voice={id:l.id,qi:s.i|0};s132save();return l}
function s132scInit(s){const cv=s132scCV(s);if(!cv)return null;const B=s132B(s);B.sc=1;B.extra=0;B.lastVi=-99;B.tag=String(cv.tag||"").toLowerCase();
  const picks=s132pickLocks((s.rounds||[]).map(s132scQ),0,3,12);B.locks=picks.map(t=>({t,broken:false}));B.cracked=[];
  s132S().n.locks+=picks.length;
  if(picks.length)s132toast("🔒 Rompe los candados: responde bien sobre "+picks.map(t=>S132_TOP[t].ic+" "+S132_TOP[t].es).join(", ")+". · Break the locks: answer those topics right.");
  s132scVoice(s,s.rounds&&s.rounds[s.i],"start");s132save();return B}
/* one call per render of any scene; only boss_* scenes are touched */
function s132scPost(s){if(!s||!S132_SCRX.test(String(s.key||""))||!Array.isArray(s.rounds))return;
  const B=s.s132&&s.s132.sc?s.s132:s132scInit(s);if(!B)return;const r=s.rounds[s.i];
  if(s.phase==="q"&&r)r._s132a=0;
  if(s.phase==="a"&&r&&r.opts&&s.pick!=null&&!r._s132a){r._s132a=1;B.n++;const ok=!!(r.opts[s.pick]&&r.opts[s.pick].ok),q=s132scQ(r);
    if(ok)s132crackFx(s,s132break(s,q));
    else{if(s132unbroken(s)>0&&B.extra<S132_SCX){B.extra++;s.rounds.push({who:r.who,say:r.say,en:r.en,ok:r.ok,wrong:r.wrong,why:r.why,s132x:1});s132S().n.boosted++;
        setTimeout(()=>s132pop("🔒 ¡Candado! Una ronda más · One more round","var(--bad)"),260)}
      s132scVoice(s,r,"miss")}
    s132save()}
  if(s.phase!=="end")s132scDeco(s)}
function s132scDeco(s){const v=s132view(),B=s&&s.s132;if(!v||typeof v.querySelector!=="function"||!B)return;
  try{const old=v.querySelectorAll(".s132n");if(old&&old.forEach)old.forEach(e=>{try{e.remove()}catch(_){}})}catch(_){}
  try{if(B.locks.length){const h=v.querySelector(".stack > .row");if(h)h.insertAdjacentHTML("afterend",s132locksHTML(s,true));else s132log("no scene header for locks")}
    const vh=s132voiceHTML(s);if(vh){const why=v.querySelector(".win .why"),op=v.querySelector(".win .opts");
      if(why)why.insertAdjacentHTML("afterend",vh);else if(op)op.insertAdjacentHTML("beforebegin",vh);else s132log("no scene slot for the voice");
      const x=v.querySelector("#s132vx");if(x)x.onclick=()=>{B.mute=true;B.voice=null;s132pop("💭 Voces calladas · voices muted","var(--sky)");s132scDeco(s)}}
  }catch(e){s132log("scene deco",e)}}

/* ================= HTML (pure: b → string) ================= */
function s132locksHTML(b,scene){const B=b&&b.s132;if(!B||!B.locks.length)return "";const now=s132now();
  const used=B.locks.map(l=>S132_TOP[l.t]);
  return `<div class="s132n s132lockbox${scene?" s132sc":""}" role="group" aria-label="Candados del jefe · Boss locks">
   <div class="s132leg"><b>🔒 Rompe los candados</b><span class="hz-gl" data-l96="1">Break the locks: answer these topics right</span></div>
   <div class="s132locks">${B.locks.map(l=>{const T=S132_TOP[l.t],ck=B.cracked.includes(l.t)&&now-B.crackT<900;
     return `<span class="s132lk${l.broken?" broken":""}${ck?" crack":""}" title="${s132esc(T.es+" · "+T.en)}" aria-label="${s132esc((l.broken?"Candado roto: ":"Candado: ")+T.es+" · "+T.en)}"><span aria-hidden="true">${T.ic}</span><span class="s132lw">${s132esc(T.es)}</span><i aria-hidden="true">${l.broken?"🔓":"🔒"}</i></span>`}).join("")}</div>
   <div class="s132leg"><span>${scene?"Si queda alguno, un fallo trae una ronda más (hasta "+S132_SCX+").":"Si queda alguno, el jefe pega 50% más duro."}</span><span class="hz-gl" data-l96="1">${s132esc(used.map(T=>T.en).join(" · "))}. ${scene?"Any lock left: a miss adds one more round (up to "+S132_SCX+").":"Any lock left: boss hits 50% harder."}</span></div></div>`}
function s132voiceHTML(b){const B=b&&b.s132;if(!B||!B.voice||B.voice.qi!==(b.i|0)||B.mute||!s132S().voices)return "";
  const l=S132_LINES.find(x=>x.id===B.voice.id);if(!l)return "";const P=S132_SPK[l.sp];
  return `<div class="s132n s132v" role="note" style="border-left-color:${P.col}"><div class="s132vt"><b style="color:${P.col}">💭 ${s132esc(P.es)}:</b> ${s132esc(l.es)}<span class="hz-gl" data-l96="1">${s132esc(P.en)}: ${s132esc(l.en)}</span></div><button class="btn sm s132vx" id="s132vx" data-pd130b="1" aria-label="Callar las voces en esta pelea · Mute inner voices this fight">✕ Callar<span class="hz-gl" data-l96="1">Mute</span></button></div>`}
function s132ringHTML(){const ms=s132W?Math.round(s132W.t1-s132W.t0):S132_WIN;return `<button class="s132n s132ring${s132rm()?" still":""}" id="s132ring"${ms!==S132_WIN?` style="animation-duration:${ms}ms"`:""} aria-label="Movida con estilo: presiona A ya · Stylish move: press A now">${s132chip("A")}<span class="s132kb" aria-hidden="true">Espacio</span><b>¡Ya!</b></button>`}
function s132offerHTML(b){const B=b&&b.s132;if(!B||!B.offer)return "";const sp=b.foe?b.foe.sp:null,w=sp!=null?(s132S().w[sp]|0):0,nm=s132esc(b.foe?b.foe.n:"");
  return `<div class="s132n s132offer win stack" role="group" aria-label="Ganar de una · Instant win">
   <div class="lbl">🏃 Ya le ganaste a ${nm} ${w} veces</div><span class="hz-gl" data-l96="1">You've beaten ${nm} ${w} times</span>
   <button class="btn gold wide" id="s132take" aria-label="Pa' fuera: ganar de una · Win instantly">${s132chip("A")} ¡Pa' fuera! (ganar de una)<span class="hz-gl" data-l96="1">Win instantly</span></button>
   <button class="btn wide" id="s132fight" aria-label="Pelear igual · Fight anyway">${s132chip("B")} Pelear igual<span class="hz-gl" data-l96="1">Fight anyway</span></button>
   <div class="small muted">Ganar de una no cuenta como práctica.<span class="hz-gl" data-l96="1">An instant win gives pesos, not practice.</span></div></div>`}
function s132menuHTML(){const S=s132S();const row=(id,es,en,dEs,dEn,on)=>`<div class="item s132n"><div><span>${es}</span><span class="hz-gl" data-l96="1">${en}</span><div class="small muted">${dEs}<span class="hz-gl" data-l96="1">${dEn}</span></div></div><button class="btn sm" id="${id}" aria-label="${s132esc(es+": "+(on?"sí":"no")+" · "+en)}" aria-pressed="${on}">${on?"Sí":"No"}</button></div>`;
  return row("s132style","Movidas con estilo","Stylish moves","Ⓐ justo cuando cae el golpe: «¡Con tumbao!», +$3.","Press A as your hit lands for a bonus.",S.style)
   +row("s132voices","Voces internas","Inner voices","Corazón, Labia y Tumbao opinan de vez en cuando.","Three inner voices chip in now and then.",S.voices)}

/* ================= DOM decoration (degrades to nothing) ================= */
function s132deco(){const b=s132bat(),v=s132view();if(!b||!v||typeof v.querySelector!=="function"||!s132inBattle())return;const B=s132B(b);
  try{const old=v.querySelectorAll(".s132n");if(old&&old.forEach)old.forEach(e=>{try{e.remove()}catch(_){}})}catch(_){}
  try{
    if(B.offer){const deck=v.querySelector(".deck");if(deck){let n=deck.nextElementSibling;while(n){const x=n.nextElementSibling;try{n.remove()}catch(_){}n=x}deck.insertAdjacentHTML("afterend",s132offerHTML(b))}
      else{const r=v.querySelector(".bt")||v;r.insertAdjacentHTML("beforeend",s132offerHTML(b))}
      const t=v.querySelector("#s132take"),f=v.querySelector("#s132fight");if(t)t.onclick=s132take;if(f)f.onclick=s132fight;return}
    const fs=v.querySelector(".foe-spot");
    if(B.locks.length){if(fs)fs.insertAdjacentHTML("afterbegin",s132locksHTML(b));else s132log("no .foe-spot for locks")}
    const vh=s132voiceHTML(b);if(vh){const a=v.querySelector("#qtxt")||v.querySelector(".why");if(a)a.insertAdjacentHTML("afterend",vh);
      const x=v.querySelector("#s132vx");if(x)x.onclick=()=>{B.mute=true;B.voice=null;s132pop("💭 Voces calladas · voices muted","var(--sky)");s132deco()}}
    if(s132styleLive()&&fs){fs.insertAdjacentHTML("beforeend",s132ringHTML());const r=v.querySelector("#s132ring");
      if(r){r.onclick=e=>{try{e.preventDefault();e.stopPropagation()}catch(_){}s132styleHit()};r.onpointerdown=e=>{try{e.stopPropagation()}catch(_){}}}}
  }catch(e){s132log("deco",e)}}

/* ================= hooks ================= */
function s132onStart(){const b=s132bat();if(!b||!b.active)return;const B=s132B(b);
  if(b.mode==="boss"){const picks=s132arm(b,false);s132S().n.locks+=picks.length;
    if(picks.length)s132toast("🔒 Rompe los candados: acierta preguntas de "+picks.map(t=>S132_TOP[t].ic+" "+S132_TOP[t].es).join(", ")+". · Break the locks: get those topics right.");
    s132voice(b,b.queue&&b.queue[b.i],"start")}
  else if(!s132autoWhy(b)){B.offer=true;b.phase="s132offer";try{renderBattle()}catch(e){s132log("renderBattle on offer",e)}return}
  s132deco()}
function s132preAnswer(b,k){if(!b||!b.active||b.phase!=="q"||!b.queue)return null;const q=b.queue[b.i];if(!q)return null;
  const ok=k>=0&&!!(q.opts&&q.opts[k]&&q.opts[k].ok);let hp=0;try{hp=st.hp}catch(_){}
  const pre={q,ok,i:b.i,atk:b.atk,boost:false,hp};
  if(!ok&&b.mode==="boss"&&b.atk&&s132unbroken(b)>0){b.atk=s132boostAtk(b.atk);pre.boost=true}return pre}
function s132postAnswer(b,pre){if(!pre||!b||b.phase==="q")return;const B=s132B(b);B.n++;
  if(pre.ok){if(b.mode==="boss")s132crackFx(b,s132break(b,pre.q))}
  else{let hp=0;try{hp=st.hp}catch(_){}if(pre.boost&&hp<pre.hp){s132S().n.boosted++;setTimeout(()=>s132pop("🔒 ¡Candado! +50%","var(--bad)"),260)}
    s132voice(b,pre.q,"miss")}
  s132save();s132deco()}
function s132onStrike(b,pre){if(!b||b.phase!=="result")return;
  const B=s132B(b);if(b.mode==="boss"&&!pre.enr&&b.enraged&&!B.relock&&b.foeHP>0){B.relock=true;const p=s132arm(b,true);if(p.length)setTimeout(()=>s132pop("🔒 ¡Se volvió a cerrar! · Locked again","var(--bad)"),700)}
  s132styleOpen(b,b.mode==="boss"?pre.hp-b.foeHP:null);s132deco()}
function s132preEnd(b){if(!b||!b.active)return null;let won=false;try{won=b.mode==="wild"&&!b.ig&&st.hp>0&&(b.correct|0)>=Math.ceil((b.queue||[]).length/2)}catch(_){}
  return {won,sp:b.foe?b.foe.sp:null}}
function s132postEnd(pre){s132W=null;if(!pre||!pre.won||pre.sp==null)return;const S=s132S();S.w[pre.sp]=(S.w[pre.sp]|0)+1;s132save()}

function s132install(){
  if(typeof startBattle==="function"){if(!startBattle.__s132){const f=startBattle;startBattle=function(){const r=f.apply(this,arguments);try{s132onStart()}catch(e){s132log("start",e)}return r};startBattle.__s132=1}}else s132log("startBattle missing");
  if(typeof renderBattle==="function"){if(!renderBattle.__s132){const f=renderBattle;renderBattle=function(){const r=f.apply(this,arguments);try{s132deco()}catch(e){s132log("render",e)}return r};renderBattle.__s132=1}}else s132log("renderBattle missing");
  if(typeof answer==="function"){if(!answer.__s132){const f=answer;answer=function(k){const b=s132bat();let pre=null;try{pre=s132preAnswer(b,k)}catch(e){s132log("pre answer",e)}
      let r;try{r=f.apply(this,arguments)}finally{if(pre&&pre.boost&&b)b.atk=pre.atk}
      try{s132postAnswer(b,pre)}catch(e){s132log("post answer",e)}return r};answer.__s132=1}}else s132log("answer missing");
  if(typeof strike==="function"){if(!strike.__s132){const f=strike;strike=function(){const b=s132bat();let pre=null;try{if(b&&b.active)pre={hp:+b.foeHP||0,enr:!!b.enraged}}catch(_){}
      const r=f.apply(this,arguments);try{if(pre)s132onStrike(b,pre)}catch(e){s132log("strike",e)}return r};strike.__s132=1}}else s132log("strike missing");
  if(typeof endBattle==="function"){if(!endBattle.__s132){const f=endBattle;endBattle=function(){const b=s132bat();let pre=null;try{pre=s132preEnd(b)}catch(_){}
      const r=f.apply(this,arguments);try{s132postEnd(pre)}catch(e){s132log("end",e)}return r};endBattle.__s132=1}}else s132log("endBattle missing");
  if(typeof renderMenu==="function"){if(!renderMenu.__s132){const f=renderMenu;renderMenu=function(){const r=f.apply(this,arguments);try{s132menu()}catch(e){s132log("menu",e)}return r};renderMenu.__s132=1}}else s132log("renderMenu missing");
  /* conversation bosses: the scene engine's after-render hook; installed even when missing (renderScene checks for it) */
  {const f0=window.HZscnPost;if(typeof f0!=="function")s132log("HZscnPost missing");
    if(!(f0&&f0.__s132)){const w=function(s){const r=typeof f0==="function"?f0.apply(this,arguments):undefined;try{s132scPost(s)}catch(e){s132log("scene",e)}return r};w.__s132=1;window.HZscnPost=w}}
  /* pad: padrt calls window.HZtz77(down, focusEl, setFocus) first in menu/battle mode; true = the press is handled */
  {const f0=window.HZtz77;if(!(f0&&f0.__s132)){const w=function(down){try{if(typeof down==="function"&&s132inBattle()){const b=s132bat(),B=b&&b.s132;
        if(B&&B.offer){if(down(0)){s132take();return true}if(down(1)){s132fight();return true}}
        if(down(0)&&s132styleLive()){s132styleHit();return true}}}catch(e){s132log("pad",e)}
      return typeof f0==="function"?f0.apply(this,arguments):false};w.__s132=1;window.HZtz77=w}}
  /* keyboard: window capture runs before the document's battleKey */
  let upEat=null;
  const onKey=e=>{try{if(!s132inBattle()||e.ctrlKey||e.altKey||e.metaKey)return;const b=s132bat(),B=b&&b.s132;const k=e.key;
      const eat=()=>{e.preventDefault();e.stopImmediatePropagation();if(k===" "||k==="Enter")upEat=k};
      if(B&&B.offer){if(e.repeat){e.preventDefault();e.stopImmediatePropagation();return}
        if(k==="Enter"||k===" "||k==="a"||k==="A"){eat();s132take();return}if(k==="Escape"||k==="b"||k==="B"||k==="Backspace"){eat();s132fight();return}
        if(/^[1-4]$/.test(k)){e.preventDefault();e.stopImmediatePropagation()}return}
      if((k===" "||k==="Enter")&&!e.repeat&&s132styleLive()){eat();s132styleHit()}}catch(err){s132log("key",err)}};
  const onUp=e=>{if(upEat&&e.key===upEat){upEat=null;try{e.preventDefault();e.stopImmediatePropagation()}catch(_){}}};
  try{window.addEventListener("keydown",onKey,true);window.addEventListener("keyup",onUp,true)}catch(_){}
}
function s132menu(){const v=s132view();if(!v||typeof v.querySelector!=="function")return;const qk=v.querySelector("#qk");const row=qk&&qk.closest?qk.closest(".item"):null;
  if(!row){s132log("no #qk row in settings");return}if(v.querySelector("#s132style"))return;row.insertAdjacentHTML("afterend",s132menuHTML());
  const S=s132S();const a=v.querySelector("#s132style"),c=v.querySelector("#s132voices");
  if(a)a.onclick=()=>{S.style=!S.style;s132save();try{renderMenu()}catch(_){}};if(c)c.onclick=()=>{S.voices=!S.voices;s132save();try{renderMenu()}catch(_){}}}

/* ---------- styles: 12 px minimum, reduced motion = static ---------- */
try{document.head.insertAdjacentHTML("beforeend",`<style id="s132css">
.s132lockbox{display:flex;flex-direction:column;align-items:center;gap:3px;max-width:230px;text-align:center}
.s132lockbox.s132sc{align-self:center;max-width:none}
.s132leg{font-size:12px;line-height:1.25;color:var(--ink,#f2f2f2);background:rgba(16,14,28,.82);padding:2px 8px;border-radius:8px}
.s132leg .hz-gl{display:block;font-size:12px;opacity:.85}
.s132locks{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}
.s132lk{display:inline-flex;align-items:center;gap:3px;padding:2px 6px;border-radius:8px;border:2px solid #c9a227;background:#1d1830;font-size:15px;line-height:1.2;color:#fff}
.s132lk .s132lw{font-size:12px}.s132lk i{font-style:normal;font-size:12px}
.s132lk.broken{border-style:dashed;border-color:#7d8590;color:#b8bec9}
.s132lk.crack{animation:s132crack .6s ease-out}
@keyframes s132crack{0%{transform:scale(1.3) rotate(-10deg)}35%{transform:scale(.88) rotate(7deg)}70%{transform:scale(1.06) rotate(-3deg)}100%{transform:none}}
.s132v{display:flex;gap:8px;align-items:flex-start;justify-content:space-between;border:2px solid var(--line,#33406a);border-left-width:5px;border-radius:10px;padding:6px 10px;background:rgba(255,255,255,.04);font-size:13px;line-height:1.35}
.s132v .hz-gl{display:block;font-size:12px;opacity:.8}.s132vx{flex:none;font-size:12px}
.s132ring{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:86px;height:86px;border-radius:50%;border:4px solid #ffd166;background:rgba(10,8,20,.55);color:#fff;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:700 14px/1.1 system-ui,sans-serif;z-index:6;cursor:pointer;animation:s132ring .4s linear forwards}
.s132ring b{font-size:14px}.s132ring .s132kb{font-size:12px;font-weight:600}
@keyframes s132ring{from{transform:translate(-50%,-50%) scale(1.45)}to{transform:translate(-50%,-50%) scale(.85)}}
.s132ring.still{animation:none}
.s132offer{text-align:center}.s132offer .btn{font-size:15px}.s132offer .hz-gl{display:block;font-size:12px}
body:not([data-input=pad]) .s132pad{display:none!important}body[data-input=pad] .s132kb{display:none!important}
@media (prefers-reduced-motion: reduce){.s132ring,.s132lk.crack{animation:none!important}}
</style>`)}catch(_){}

try{s132install()}catch(e){s132log("install",e)}

/* ---------- test hook ---------- */
window.HZspice132={
  state:()=>s132S(),
  locks:{TOP:S132_TOP,ORDER:S132_ORDER,topics:s132topics,pick:s132pickLocks,arm:s132arm,break:s132break,unbroken:s132unbroken,boostAtk:s132boostAtk,html:s132locksHTML},
  voice:{LINES:S132_LINES,SPK:S132_SPK,ctx:s132ctx,pick:s132pickLine,spoils:s132spoils,fire:s132voice,GAP:S132_GAP,html:s132voiceHTML},
  style:{open:s132styleOpen,live:s132styleLive,hit:s132styleHit,dmg:s132styleDmg,LEAD:S132_LEAD,WIN:S132_WIN,COIN:S132_COIN,html:s132ringHTML,get win(){return s132W}},
  auto:{why:s132autoWhy,take:s132take,fight:s132fight,perHit:s132perHit,WINS:S132_WINS,RLV:S132_RLV,html:s132offerHTML},
  scene:{q:s132scQ,init:s132scInit,post:s132scPost,voice:s132scVoice,deco:s132scDeco,EXTRA:S132_SCX},
  shop:{breakOne:s132breakOne,setWin:s132setWin,winMs:s132winMs,WINMAX:S132_WINMAX},
  debug:{deco:s132deco,menuHTML:s132menuHTML,B:s132B,reset:()=>{s132W=null}}};
})();
