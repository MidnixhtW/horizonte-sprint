/* fx134gear runtime (s134): 🔧 «La cacharrería de Don Ruperto», a 5th stall in La Tienda whose items change how the game plays.
   Loaded by tools/fx134gear.js before </body>, after fx133up, so its wrappers are outermost.
   1. Don Ruperto (Bazurto, an old inventor, usted, «joven») joins the fx132shop stall list: picker row, LB / RB tab, greetings, «Charlar»,
      «Cliente fijo», «Nuevo», Catálogo and the same short purchase exchange (his own frames through s132shExt("frames")). Prices come from
      La tabla de Lucho (HZup133.price: $30 × [2,4,7,11,16,22]) with «≈ N peleas» tags on every card (s132shExt("cardExtra")).
   2. 11 one-time items, used from «🧰 Mis cacharros» (a button in Tu rincón through s132shExt("rinconExtra")), every toggle a real button:
      🚲 Bici de domicilios  window.HZrun116 (tryMove's step time): on foot, each step takes 30% less time. Toggle.
      🛵 Pase de mototaxi    arrive98(stop, true): ride to any bus stop you have visited (visits marked through window.HZarr112). Usual fare.
      🌶️ four «Ajíes» (Hades-style heat, all off by default, no timers): Ají bravo (b.atk ×1.5), Ají sin pista (useItem("intel") and
         #bfocus blocked), Ají costeño puro (battle English sub-lines hidden), Ají de jefe (boss HP ×1.25, +1 lock through HZspice132).
         Win a street or boss fight with them on: +% of the pesos and progress that fight paid (pesos and progress only, never Parche FP, never learning
         credit: answers are still graded by answer() exactly as before; a fight with no answers gets nothing).
      📣 Silbato de la pandilla  answer(): at a 3 combo your active Pandilla partner jumps in once per fight (−10 boss HP, or +$5 and +1 racha).
      📻 Parlante de bolsillo     the game's own two loops (HZAUDIO town / battle) everywhere, or «modo picó» (a champeta beat from tone()).
      📷 Cámara desechable        the map canvas (#cv) as a 160 px JPEG into a 12-photo «Álbum» (16 KB each, 200 KB in all), with captions.
      🗺️ Mapa de la Heroica       window.HZmap112: ❔ undiscovered secrets, ❗ who's next in the trade chain, 🚏 stops not visited yet; far ones as edge arrows.
      🧓🏽 Dominó en la plaza       dominoes with Don Eusebio: deterministic deal (hash of the day and game count) and AI, tiles called in Spanish,
                                   $12 a win (5 paid wins a day), no betting, losing costs nothing.
   Rules: no chance and no random rolls, no timers, no typing, tiles, mic or device TTS (recorded clips only, when HZvm88 has them),
   Spanish first with small English sub-lines, Spanish-only replies, usted with Don Ruperto and Don Eusebio, pesos only.
   Wrappers (chained, never replaced): startBattle, endBattle, answer, useItem, renderBattle, arrive98, window.HZrun116, window.HZarr112,
   window.HZmap112. Names start with s134 / S134. State: st.s134. API: window.HZgear134. Test hook: window.HZgear134_test. */
(function(){
"use strict";
if(window.HZgear134)return;

/* ---------- helpers ---------- */
const S134={v:null,back:null,dom:null,del:null,logged:{},want:null,loop:null,buf:{},beatT:null,bar:0,tickT:null,items:[],vendor:false,inst:false,lastXY:null};
const s134Log=(k,e)=>{if(S134.logged[k])return;S134.logged[k]=1;try{console.warn("gear: "+k,e||"")}catch(_){}};
const s134Esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const s134Gl=en=>`<span class="hz-gl" data-l96="1">${s134Esc(en)}</span>`;
const s134Day=()=>{try{if(typeof today==="function"){const d=today();if(d)return String(d)}}catch(_){}const n=new Date();return n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0")};
const s134Hash=str=>{let h=2166136261>>>0;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0};
const s134Save=()=>{try{save()}catch(_){}};
const s134Toast=t=>{try{toast(t)}catch(_){}};
const s134Pop=(t,c)=>{try{popText(t,c)}catch(_){}};
const s134Hud=()=>{try{updHud()}catch(_){}};
const s134View=()=>{try{if(typeof view!=="undefined"&&view)return view}catch(_){}try{return document.getElementById("view")}catch(_){return null}};
const s134Open=fn=>{try{openScreen(fn)}catch(_){try{fn()}catch(e){s134Log("open",e)}}};
const s134OnScr=()=>{try{const v=s134View();return !!(v&&!v.hidden&&v.querySelector&&v.querySelector("#s134Root"))}catch(_){return false}};
const s134Bat=()=>{try{return typeof battle!=="undefined"?battle:null}catch(_){return null}};
const s134Mode=()=>{try{return typeof mode!=="undefined"?mode:null}catch(_){return null}};
const s134Cash=()=>{try{return Math.max(0,Math.floor(+st.cash||0))}catch(_){return 0}};
const s134Cap1=t=>{t=String(t||"");return t.charAt(0).toUpperCase()+t.slice(1)};
const s134Vm=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const s134Play=t=>{try{if(t&&s134Vm()[String(t).trim()]&&window.HZplaySeq)return window.HZplaySeq([String(t).trim()])!==false}catch(_){}return false};   /* recorded clips only */
const S134_G={A:["A","a"],B:["B","b"],X:["X","x"],Y:["Y","y"],DP:["✚",""]};
const s134Chip=k=>{const g=S134_G[k]||[k,""];return `<span class="hz-b ${g[1]} s134pad" aria-hidden="true">${g[0]}</span>`};
const s134Hint=parts=>`<div class="s134hint s134pad" aria-hidden="true">${parts.map(([k,es])=>`<span>${s134Chip(k)} ${s134Esc(es)}</span>`).join("")}</div>`;

/* ---------- prices: La tabla de Lucho (fx133up), same table if HZup133 is missing ---------- */
const S134_T=[2,4,7,11,16,22],S134_FIGHT=30;
function s134Price(n){try{if(window.HZup133&&typeof HZup133.price==="function"){const p=+HZup133.price(n);if(p>0)return p}}catch(_){}return S134_FIGHT*S134_T[Math.max(0,Math.min(S134_T.length-1,n|0))]}
const s134Fights=pr=>Math.max(1,Math.ceil((+pr||0)/S134_FIGHT));
const s134Tag=pr=>{const n=s134Fights(pr);return [`$${pr} · ≈ ${n} ${n===1?"pelea":"peleas"}`,`$${pr} · about ${n} ${n===1?"fight":"fights"}`]};

/* ---------- Don Ruperto ---------- */
const S134_V={ic:"🔧",es:"La cacharrería de Don Ruperto",en:"Don Ruperto's odds-and-ends shop",who:"Don Ruperto",place:"Bazurto",tab:"Don Ruperto",
  sub:["Bazurto · cacharros e inventos que cambian el juego","Bazurto market · gadgets and inventions that change how you play"],
  hi:[["¡Buenas, joven! Pase, pase, pero no toque ese cable.","Hey there, young man! Come in, come in, but don't touch that wire."],
   ["Bienvenido a mi cacharrería. Aquí todo funciona… casi siempre.","Welcome to my odds-and-ends shop. Everything here works… almost always."]],
  of:["Hoy le tengo un invento nuevecito, joven.","I've got a brand-new invention for you today, young man."],
  ok:["¡Eso, joven! Usted habla mejor que mi radio. Tenga.","That's it, young man! You speak better than my radio. Here you go."],
  re:r=>["Tranquilo, joven, se dice: «"+r+"». Tenga.","Easy, young man, that's how you say it. Here you go."],
  talk:[["Yo inventé un ventilador que funciona con la brisa. El problema es que cuando hay brisa, no hace falta.","I invented a fan that runs on the sea breeze. The problem is, when there's a breeze, you don't need it."],
   ["Mi señora dice que tengo más cacharros que años. Y tengo setenta y dos.","My wife says I have more gadgets than years. And I'm seventy-two."],
   ["Ese radio era de mi papá. Todavía coge la emisora de champeta, pero solo los domingos.","That radio was my dad's. It still picks up the champeta station, but only on Sundays."],
   ["Los ajíes no son pa' comer, joven: son pa' ponerle picante a las peleas. Entre más pica, más paga.","The chili bottles aren't for eating, young man: they spice up your fights. The hotter it gets, the more it pays."],
   ["En la plaza juego dominó con Don Eusebio. Canta las fichas más duro que un picó.","I play dominoes in the plaza with Don Eusebio. He calls out the tiles louder than a sound system."],
   ["Esta bici la armé con tres bicis viejas. Por eso tiene tres timbres.","I built this bike out of three old bikes. That's why it has three bells."]],
  talk2:["Usted ya es cliente fijo, joven. Le voy a mostrar mi invento secreto… cuando lo termine.","You're a regular now, young man. I'll show you my secret invention… once I finish it."],
  talk3:["Mijo, usted ya es como mi aprendiz. Eso sí: cuidado con los cables.","Son, you're like my apprentice now. Just be careful with the wires."]};

/* the items: t = price step on La tabla de Lucho; kind: tog (a toggle), mut (a picante mutator, a toggle that starts off), use (an action) */
const S134_ITEMS=[
 {id:"bici",ic:"🚲",es:"Bici de domicilios",en:"Delivery bike",t:3,kind:"tog",ask:"la bici de domicilios",
  d:["A pie, cada paso por el mapa dura 30% menos. Se prende y se apaga en Mis cacharros.","On foot, each step on the map takes 30% less time. Turn it on or off in My gadgets."],
  fan:["La armé con tres bicis viejas.","Built from three old bikes."]},
 {id:"mototaxi",ic:"🛵",es:"Pase de mototaxi",en:"Mototaxi pass",t:4,kind:"use",cl:2,ask:"el pase de mototaxi",
  d:["Desde Mis cacharros vas de una a cualquier parada de buseta que ya visitaste. Pagas el pasaje de siempre ($8, gratis con la tarjeta de la buseta).","From My gadgets, ride straight to any bus stop you've already visited. You pay the usual fare ($8, free with the bus pass)."],
  fan:["El mototaxista es mi sobrino. Maneja bien… casi siempre.","The driver is my nephew. He drives well… almost always."]},
 {id:"aji_bravo",ic:"🌶️",es:"Ají bravo",en:"Fierce chili",t:1,kind:"mut",pct:.2,ask:"una botella de ají",
  d:["Picante: en peleas del potrero y contra jefes, los golpes que recibes pegan 50% más. Si ganas: +20% de pesos y de progreso. Viene apagado.","Spice: in street and boss fights, hits you take do 50% more. If you win: +20% pesos and progress. Starts off."],
  fan:["Pica tanto que el jefe suda por usted.","So hot the boss sweats for you."]},
 {id:"aji_pista",ic:"🌶️",es:"Ají sin pista",en:"No-clue chili",t:1,kind:"mut",pct:.15,ask:"una botella de ají",
  d:["Picante: en peleas del potrero y contra jefes no puedes usar la Pista ni Enfocar. Si ganas: +15% de pesos y de progreso. Viene apagado.","Spice: in street and boss fights you can't use Clue or Focus. If you win: +15% pesos and progress. Starts off."],
  fan:["Pa' los que ya no necesitan ayuda.","For those who don't need help any more."]},
 {id:"aji_puro",ic:"🌶️",es:"Ají costeño puro",en:"Pure costeño chili",t:2,kind:"mut",pct:.15,ask:"una botella de ají",
  d:["Picante: en la pelea se esconden las líneas pequeñas en inglés. Si ganas: +15% de pesos y de progreso. Viene apagado.","Spice: the small English sub-lines are hidden in fights. If you win: +15% pesos and progress. Starts off."],
  fan:["Puro español de la costa, sin traducción.","Pure coastal Spanish, no translation."]},
 {id:"aji_jefe",ic:"🌶️",es:"Ají de jefe",en:"Boss chili",t:2,kind:"mut",pct:.25,boss:true,cl:2,ask:"una botella de ají",
  d:["Picante: los jefes arrancan con 25% más de vida y un candado más (si tienen menos de 3). Si le ganas a un jefe: +25% de pesos y de progreso. Viene apagado.","Spice: bosses start with 25% more HP and one more lock (if they have fewer than 3). Beat a boss: +25% pesos and progress. Starts off."],
  fan:["Ni los jefes de La Heroica lo aguantan.","Not even La Heroica's bosses can take it."]},
 {id:"silbato",ic:"📣",es:"Silbato de la pandilla",en:"Crew whistle",t:2,kind:"tog",ask:"un silbato",
  d:["Con 3 de combo, tu compa activo de La Pandilla entra una vez por pelea: −10 de vida al jefe, o +$5 y +1 de racha en la calle.","At a 3 combo, your active Pandilla partner jumps in once per fight: −10 boss HP, or +$5 and +1 streak in street fights."],
  fan:["Un pitazo y llega la pandilla.","One whistle and the crew shows up."]},
 {id:"parlante",ic:"📻",es:"Parlante de bolsillo",en:"Pocket speaker",t:2,kind:"use",ask:"el parlante",
  d:["Escoges la música: la del juego, la cumbia de pelea en todas partes, la música tranquila del barrio en todas partes o el modo picó (un ritmo de champeta). Solo sonidos que ya están en el juego.","Pick the music: the game's own, the battle cumbia everywhere, the calm barrio tune everywhere, or picó mode (a champeta beat). Only sounds already in the game."],
  fan:["Suena como un picó chiquito.","It sounds like a tiny picó."]},
 {id:"camara",ic:"📷",es:"Cámara desechable",en:"Disposable camera",t:1,kind:"use",ask:"una cámara desechable",
  d:["Tomas fotos del mapa para tu Álbum: 12 fotos pequeñas con el lugar y la fecha. Las que no quieras, las botas.","Take photos of the map for your Album: 12 small photos with the place and date. Throw out the ones you don't want."],
  fan:["Pa' mandarle fotos a la familia.","For sending photos to the family."]},
 {id:"mapa134",ic:"🗺️",es:"Mapa de la Heroica",en:"Map of La Heroica",t:3,kind:"tog",cl:2,ask:"el mapa de la Heroica",
  d:["En el mapa ves marcas: ❔ secretos sin encontrar, ❗ quién sigue en el trueque y 🚏 paradas que no has visitado. Las lejanas, con flecha en el borde.","On the map you see markers: ❔ undiscovered secrets, ❗ who's next in the trade chain and 🚏 stops you haven't visited. Far ones as arrows at the edge."],
  fan:["Lo dibujé yo, con la mano que no tiembla.","I drew it myself, with the hand that doesn't shake."]},
 {id:"domino",ic:"🧓🏽",es:"Dominó en la plaza",en:"Dominoes in the plaza",t:1,kind:"use",ask:"un dominó",
  d:["Juegas dominó con Don Eusebio en la plaza: cada ficha se canta en español. Si ganas, $12 (hasta 5 partidas pagadas al día). Sin apuestas: perder no cuesta nada.","Play dominoes with Don Eusebio in the plaza: every tile is called out in Spanish. Win: $12 (up to 5 paid games a day). No betting: losing costs nothing."],
  fan:["Las fichas son de hueso de verdad. Bueno, de plástico.","Real bone tiles. Well, plastic."]}];
const S134_BY={};S134_ITEMS.forEach(it=>{S134_BY[it.id]=it});
const S134_TOG=S134_ITEMS.filter(it=>it.kind==="tog"||it.kind==="mut").map(it=>it.id);
const S134_AUTO=["bici","silbato","mapa134"];   /* turned on when you buy them; the Ajíes never are */
const S134_PCTMAX=.75,S134_BIKE=.7,S134_TAG=10,S134_TAGCASH=5,S134_BRAVO=1.5,S134_JEFEHP=1.25;
const S134_SHOTW=160,S134_SHOTMAX=16000,S134_ALBUM=12,S134_ALBUMMAX=200000;
const S134_DOMPAY=12,S134_DOMDAY=5;
const S134_MUS={juego:["🎮","La música del juego","The game's own music"],cumbia:["🥁","La cumbia de pelea en todas partes","The battle cumbia everywhere"],
  calma:["🌴","La música tranquila del barrio en todas partes","The calm barrio tune everywhere"],pico:["🔊","Modo picó: ritmo de champeta","Picó mode: a champeta beat"]};
const S134_MUSK={cumbia:"battle",calma:"town"};

/* ---------- state: st.s134 ---------- */
function s134S(){if(typeof st==="undefined"||!st)return null;let s=st.s134;if(s&&S134.sOk===s&&S134.aOk===s.album)return s;   /* checked once per state object (the map calls this every frame) */
  if(!s||typeof s!=="object")s=st.s134={};s.v=1;
  if(!s.on||typeof s.on!=="object")s.on={};S134_TOG.forEach(k=>{s.on[k]=s.on[k]===true});
  if(!S134_MUS[s.mus])s.mus="juego";if(!("musPrev" in s))s.musPrev=null;
  for(const k of ["vis","got","n"])if(!s[k]||typeof s[k]!=="object")s[k]={};
  if(!Array.isArray(s.album))s.album=[];s.album=s.album.filter(p=>p&&typeof p.img==="string"&&/^data:image\//.test(p.img)).slice(0,S134_ALBUM);
  s.shot=Math.max(0,s.shot|0);
  if(!s.dom||typeof s.dom!=="object")s.dom={};["n","w","l","t"].forEach(k=>{s.dom[k]=Math.max(0,s.dom[k]|0)});
  if(!s.dom.paid||typeof s.dom.paid!=="object")s.dom.paid={d:null,n:0};s.dom.paid.n=Math.max(0,s.dom.paid.n|0);
  S134.sOk=s;S134.aOk=s.album;return s}
function s134ShopOwn(id){try{const sh=st.s132shop;return !!(sh&&Array.isArray(sh.own)&&sh.own.includes(id))}catch(_){return false}}
function s134Owned(id){const s=s134S();if(!s||!S134_BY[id])return false;const o=s134ShopOwn(id);
  if(o&&!s.got[id]){s.got[id]=1;if(S134_AUTO.includes(id))s.on[id]=true;s134Save();const g=S134_BY[id];
    s134Toast("🧰 «"+g.es+"» ya está en Tu rincón › Mis cacharros"+(g.kind==="mut"?" (viene apagado)":S134_AUTO.includes(id)?(id==="bici"?" (ya está prendida)":id==="mapa134"?" (ya está prendido)":" (ya está prendido)"):"")+". · Find it in Your corner › My gadgets.")}return o||!!s.got[id]}
const s134On=k=>{const s=s134S();if(!s||!s134Owned(k))return false;return !!s.on[k]};
function s134OwnedList(){return S134.items.filter(it=>s134Owned(it.id))}
function s134Set(k,v){const s=s134S();if(!s||!S134_TOG.includes(k)||!s134Owned(k))return false;s.on[k]=!!v;s134Flags();s134Save();return true}
function s134Flags(){try{const b=document.body;if(!b||!b.setAttribute)return;if(s134On("aji_puro"))b.setAttribute("data-s134puro","1");else if(b.removeAttribute)b.removeAttribute("data-s134puro")}catch(_){}}

/* ---------- 🌶️ Ajíes: heat and its reward ---------- */
const s134Fightable=b=>!!(b&&(b.mode==="wild"||b.mode==="boss")&&!b.ig);
function s134Pct(b){if(!s134Fightable(b))return 0;let p=0;S134_ITEMS.forEach(it=>{if(it.kind==="mut"&&s134On(it.id)&&(!it.boss||b.mode==="boss"))p+=it.pct});return Math.min(S134_PCTMAX,Math.round(p*100)/100)}
function s134PctAll(boss){let p=0;S134_ITEMS.forEach(it=>{if(it.kind==="mut"&&s134On(it.id)&&(!it.boss||boss))p+=it.pct});return Math.min(S134_PCTMAX,Math.round(p*100)/100)}
function s134Start(){const b=s134Bat();if(!b||!b.active||b.s134)return null;let c0=0,x0=0;try{c0=+st.cash||0;x0=+st.xp||0}catch(_){}
  const B=b.s134={c0,x0,pct:0,muts:[]};if(!s134Fightable(b))return B;
  if(s134On("aji_bravo")&&(+b.atk||0)>0){b.atk=Math.max((b.atk|0)+1,Math.round(b.atk*S134_BRAVO));B.muts.push("aji_bravo")}
  if(s134On("aji_pista")){B.nopista=1;B.muts.push("aji_pista")}
  if(s134On("aji_puro"))B.muts.push("aji_puro");
  if(s134On("aji_jefe")&&b.mode==="boss"){B.muts.push("aji_jefe");if(+b.foeHP>0){b.foeHP=Math.round(b.foeHP*S134_JEFEHP);b.foeMax=Math.max(b.foeHP,Math.round((+b.foeMax||b.foeHP)*S134_JEFEHP))}
    B.lock=s134AddLock(b)}
  B.pct=s134Pct(b);
  if(B.muts.length){s134Pop("🌶️ Ajíes: +"+Math.round(B.pct*100)+"% de pesos y de progreso si ganas","var(--gold)");try{renderBattle()}catch(_){}}
  return B}
/* one more boss lock, on a topic the boss's next questions really use (fx132spice), only while it has fewer than 3 */
function s134AddLock(b){try{const H=window.HZspice132,L=b&&b.s132;if(!H||!H.locks||typeof H.locks.pick!=="function"||!L||!Array.isArray(L.locks)||L.locks.length>=3)return null;
  const t=H.locks.pick(b.queue,b.i|0,1,12,L.locks.map(l=>l.t))[0];if(!t)return null;L.locks.push({t,broken:false});return t}catch(e){s134Log("lock",e);return null}}
function s134EndPre(){const b=s134Bat();if(!b||!b.active||!b.s134)return null;let ko=false;try{ko=st.hp<=0}catch(_){}
  const won=!ko&&(b.mode==="boss"?(+b.foeHP||0)<=0:(b.correct|0)>=Math.ceil(((b.queue&&b.queue.length)||0)/2));
  return {b,won,answered:(b.s134.ans|0)>0&&!(b.s132&&b.s132.auto)}}   /* answers really given (pa' fuera sets b.correct without any) */
function s134EndPost(pre){if(!pre)return null;const b=pre.b,B=b.s134;if(!B||B.paid||!pre.won||!pre.answered||!(B.pct>0))return null;B.paid=1;
  let dc=0,dx=0;try{dc=Math.max(0,(+st.cash||0)-B.c0);dx=Math.max(0,(+st.xp||0)-B.x0)}catch(_){}
  const bc=Math.round(dc*B.pct),bxRaw=Math.round(dx*B.pct);if(!bc&&!bxRaw)return null;
  try{st.cash=(+st.cash||0)+bc}catch(_){}let bx=0;if(bxRaw){const x1=+st.xp||0;let m=1;try{m=(1+fx().xp)*hotMult()*(st.boost&&st.boost.xp>0?2:1)*hhMult()}catch(_){}if(!(m>0))m=1;try{gainXP(Math.max(1,Math.round(bxRaw/m)))}catch(_){try{st.xp=x1+bxRaw}catch(_){}}bx=Math.max(0,(+st.xp||0)-x1)}
  const s=s134S();if(s){s.n.bonusC=(s.n.bonusC|0)+bc;s.n.bonusX=(s.n.bonusX|0)+bx}s134Save();s134Hud();
  setTimeout(()=>s134Pop("🌶️ ¡Picante!"+(bc?" +$"+bc:""),"var(--gold)"),700);
  s134Toast("🌶️ Ganaste con ajíes: "+[bc?"+$"+bc:"",(bx||bxRaw)?"más progreso":""].filter(Boolean).join(" y ")+". · You won with chilis: bonus pesos and progress.");return {bc,bx}}
function s134ItemBlock(k){const b=s134Bat();if(k!=="intel"||!b||!b.s134||!b.s134.nopista)return false;
  s134Toast("🌶️ Ají sin pista: en esta pelea no hay Pista. · No-clue chili: no Clue this fight.");return true}
function s134BattleDeco(){const b=s134Bat();if(!b||!b.s134||!b.s134.nopista)return;const v=s134View();if(!v||!v.querySelectorAll)return;
  v.querySelectorAll('#bfocus,[data-it="intel"]').forEach(e=>{e.disabled=true;e.setAttribute("aria-disabled","true");e.title="Ají sin pista · No-clue chili";if(e.classList)e.classList.add("s134off")})}

/* ---------- 📣 Silbato: the partner's tag-team move ---------- */
function s134Partner(){try{return window.HZpandilla129&&HZpandilla129.active?HZpandilla129.active():null}catch(_){return null}}
function s134TagTeam(b){if(!b||b.s134tag||b.lastOk!==true||(b.combo|0)<3||!s134Fightable(b)||!s134On("silbato"))return null;const m=s134Partner();if(!m)return null;
  b.s134tag=1;const nm=String(m.n||"Tu compa");let out;
  if(b.mode==="boss"){const hp=+b.foeHP||0,dmg=Math.max(0,Math.min(S134_TAG,hp-1));b.foeHP=hp-dmg;out={dmg};s134Pop("📣 ¡Combinación con "+nm+"! −"+dmg+" al jefe","var(--gold)")}
  else{try{st.cash=(+st.cash||0)+S134_TAGCASH}catch(_){}b.cash=(b.cash|0)+S134_TAGCASH;let mx=5;try{mx=odMax()}catch(_){}b.od=Math.min(mx,(b.od|0)+1);out={cash:S134_TAGCASH};
    s134Pop("📣 ¡Combinación con "+nm+"! +$"+S134_TAGCASH+" · +1 racha","var(--gold)");s134Hud()}
  const s=s134S();if(s)s.n.tag=(s.n.tag|0)+1;try{tone(523,.06,"square",.04);tone(784,.08,"square",.04,.07)}catch(_){}return out}

/* ---------- 🚲 Bici ---------- */
function s134Walking(){try{return !st.garage||!st.garage.on||st.garage.on==="walk"}catch(_){return true}}
const s134Bike=()=>s134On("bici")&&s134Mode()==="world"&&s134Walking();
function s134Run(d){return typeof d==="number"&&s134Bike()?Math.max(1,Math.round(d*S134_BIKE)):d}

/* ---------- 🛵 Mototaxi: bus stops you have visited ---------- */
function s134Stops(all){try{if(typeof ST98==="undefined"||!Array.isArray(ST98))return [];return ST98.filter(p=>p&&(all||p.k==="bus"))}catch(_){return []}}
const s134Near=(p,r)=>{try{return typeof P!=="undefined"&&P&&Math.max(Math.abs(p.x-P.x),Math.abs(p.y-P.y))<=r}catch(_){return false}};
function s134Visit(){const s=s134S();if(!s)return 0;let n=0;try{if(typeof P!=="undefined"&&P){const k=P.x+","+P.y;if(S134.lastXY===k)return 0;S134.lastXY=k}}catch(_){}
  S134.tgC=null;s134Stops(true).forEach(p=>{if(!s.vis[p.id]&&s134Near(p,3)){s.vis[p.id]=1;n++}});if(n)s134Save();return n}
function s134Taxi(id){const s=s134S(),p=s134Stops(false).find(x=>x.id===id);if(!s||!p||!s134Owned("mototaxi")||!s.vis[id]||s134Near(p,3))return false;
  if(typeof arrive98!=="function"){s134Log("arrive98 missing");return false}S134.v=null;S134.tgC=null;s.n.taxi=(s.n.taxi|0)+1;s134Save();
  try{arrive98(Object.assign({},p,{nofare:1}),true)}catch(e){s134Log("taxi",e);return false}setTimeout(()=>s134Toast("🛵 El mototaxi te dejó en "+p.n+". · The mototaxi dropped you off."),350);return true}

/* ---------- 📻 Parlante ---------- */
function s134Vol(){try{return Math.max(0,Math.min(1,st.musicVol==null?.5:+st.musicVol))}catch(_){return .5}}
function s134Ctx(){try{if(typeof actx!=="undefined"){if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();return actx}}catch(_){}
  try{if(!S134.ac)S134.ac=new (window.AudioContext||window.webkitAudioContext)();return S134.ac}catch(_){return null}}
function s134SetMus(m){const s=s134S();if(!s||!S134_MUS[m])return false;if(m!=="juego"&&!s134Owned("parlante"))return false;if(s.mus===m){s134Audio();return true}
  if(m!=="juego"){if(s.musPrev==null){let was=true;try{was=st.music!==false}catch(_){}s.musPrev=was}try{st.music=false}catch(_){}}
  else{try{st.music=s.musPrev==null?true:!!s.musPrev}catch(_){}s.musPrev=null}
  s.mus=m;s134Save();s134Audio();return true}
function s134LoopStop(){const L=S134.loop;S134.loop=null;if(!L)return;try{L.src.stop()}catch(_){}try{L.g.disconnect()}catch(_){}}
function s134LoopStart(key){if(S134.loop&&S134.loop.key===key)return;s134LoopStop();const url=window.HZAUDIO&&window.HZAUDIO[key];if(!url){s134Log("no track "+key);return}
  const c=s134Ctx();if(!c)return;const go=buf=>{if(S134.want!==key||S134.loop)return;try{const src=c.createBufferSource(),g=c.createGain();src.buffer=buf;src.loop=true;g.gain.value=s134Vol()*.6;
      src.connect(g);g.connect(c.destination);src.start();S134.loop={key,src,g}}catch(e){s134Log("loop",e)}};
  if(S134.buf[key])return go(S134.buf[key]);
  try{fetch(url).then(r=>r.arrayBuffer()).then(a=>c.decodeAudioData(a)).then(buf=>{S134.buf[key]=buf;go(buf)}).catch(e=>s134Log("decode "+key,e))}catch(e){s134Log("fetch "+key,e)}}
/* modo picó: one bar of champeta (kick on the beat, offbeat hats, a soukous-style guitar line), scheduled bar by bar with tone() */
const S134_EIGHTH=.268,S134_BAR=8*S134_EIGHTH;
const S134_GUIT=[[659,784,880,784,659,587,523,587],[523,659,784,659,587,523,494,523],[587,698,784,698,587,523,440,523],[659,784,988,880,784,659,587,659]];
function s134BeatBar(n){if(typeof tone!=="function")return 0;const e=S134_EIGHTH,v=s134Vol(),G=S134_GUIT[n%S134_GUIT.length];let c=0;
  const T=(f,d,ty,vo,w)=>{try{tone(f,d,ty,vo,w);c++}catch(_){}};
  [0,2,4,6].forEach(i=>T(62,.14,"sine",.09*v,i*e));[1,3,5,7].forEach(i=>T(5200,.025,"square",.006*v,i*e));
  T(190,.07,"triangle",.03*v,3*e);T(190,.07,"triangle",.03*v,6*e);[0,3,6].forEach(i=>T(n%2?98:110,.18,"square",.018*v,i*e));
  G.forEach((f,i)=>T(f,.13,"triangle",.022*v,i*e));return c}
function s134Beat(){S134.beatT=null;if(S134.want!=="pico")return;let ok=true;try{ok=!!st.sound&&!document.hidden}catch(_){}
  if(ok)s134BeatBar(S134.bar++);S134.beatT=setTimeout(s134Beat,Math.round(S134_BAR*1000))}
function s134Audio(){const s=s134S();if(!s)return;if(s.mus!=="juego"&&!s134Owned("parlante")){s.mus="juego";if(s.musPrev!=null){try{st.music=!!s.musPrev}catch(_){}s.musPrev=null}}
  /* the player turned the game's music back on in Settings: respect it */
  if(s.mus!=="juego"){let gm=false;try{gm=st.music===true}catch(_){}if(gm){s.mus="juego";s.musPrev=null;s134Save()}}
  let sound=true,hid=false;try{sound=!!st.sound;hid=!!document.hidden}catch(_){}
  const want=s.mus==="juego"?null:s.mus;S134.want=want;
  if(want&&S134_MUSK[want]&&sound&&!hid)s134LoopStart(S134_MUSK[want]);else s134LoopStop();
  if(want==="pico"&&!S134.beatT)S134.beatT=setTimeout(s134Beat,30);
  if(want&&!S134.tickT)S134.tickT=setTimeout(()=>{S134.tickT=null;s134Audio()},1000)}

/* ---------- 📷 Cámara and the Álbum ---------- */
function s134Loc(){let t="";try{const e=document.getElementById("loc");t=e&&e.textContent?String(e.textContent).trim():""}catch(_){}
  if(!t)t="La Heroica";return t.toLowerCase().split(/\s+/).map(w=>/^(el|la|los|las|de|del)$/.test(w)?w:s134Cap1(w)).join(" ").replace(/^./,c=>c.toUpperCase())}
const s134AlbumBytes=s=>(s&&s.album||[]).reduce((a,p)=>a+String(p.img||"").length,0);
function s134Shot(){const s=s134S();if(!s||!s134Owned("camara"))return {ok:false,why:"own"};
  if(s.album.length>=S134_ALBUM)return {ok:false,why:"full"};
  let url=null;try{const c=document.getElementById("cv");if(!c||!c.width||!c.height)return {ok:false,why:"cv"};
    const w=S134_SHOTW,h=Math.max(60,Math.min(120,Math.round(w*c.height/c.width))),t=document.createElement("canvas");t.width=w;t.height=h;
    const x=t.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(c,0,0,w,h);
    for(const q of [.72,.55,.4,.28]){url=t.toDataURL("image/jpeg",q);if(url&&url.length<=S134_SHOTMAX)break}}catch(e){s134Log("shot",e);return {ok:false,why:"cv"}}
  if(!url||!/^data:image\//.test(url)||url.length>S134_SHOTMAX)return {ok:false,why:"big"};
  if(s134AlbumBytes(s)+url.length>S134_ALBUMMAX)return {ok:false,why:"full"};
  s.shot++;const p={img:url,cap:s134Loc(),d:s134Day(),n:s.shot};s.album.push(p);s134Save();try{tone(1800,.03,"square",.03);tone(900,.05,"square",.02,.04)}catch(_){}return {ok:true,p}}
const S134_SHOTWHY={own:["No tienes cámara.","You have no camera."],full:["El Álbum está lleno: bota una foto primero.","The Album is full: throw a photo out first."],
  cv:["No se pudo tomar la foto.","Couldn't take the photo."],big:["No se pudo guardar la foto.","Couldn't save the photo."]};
function s134ShotGo(){S134.v=null;try{toWorld()}catch(_){}const done=()=>{const r=s134Shot();
    if(r.ok)s134Toast("📸 ¡Foto! «"+r.p.cap+"» quedó en tu Álbum ("+s134S().album.length+"/"+S134_ALBUM+"). · Photo saved to your Album.");
    else{const w=S134_SHOTWHY[r.why]||S134_SHOTWHY.cv;s134Toast("📷 "+w[0]+" · "+w[1])}};
  try{requestAnimationFrame(()=>requestAnimationFrame(done))}catch(_){setTimeout(done,80)}}
function s134Del(i){const s=s134S();if(!s||!(i>=0&&i<s.album.length))return false;s.album.splice(i,1);s134Save();return true}

/* ---------- 🗺️ Mapa de la Heroica (drawn after the world, through window.HZmap112) ---------- */
function s134Targets(){const n=Date.now();if(S134.tgC&&n-S134.tgT<250)return S134.tgC;S134.tgT=n;return (S134.tgC=s134Targets0())}
function s134Targets0(){const out=[];
  try{const B=window.HZbarrio129_test;if(B&&Array.isArray(B.SECB)){const b=typeof B.S==="function"?B.S():null;B.SECB.forEach(q=>{if(!(b&&b.sec&&b.sec[q.id]))out.push({x:q.x,y:q.y,ic:"❔",k:"sec"})})}}catch(_){}
  try{const nw=window.HZbarrio129&&HZbarrio129.next?HZbarrio129.next():null,n=nw&&typeof NPCS!=="undefined"?NPCS.find(o=>o.id===nw):null;if(n)out.push({x:n.x,y:n.y,ic:"❗",k:"trader"})}catch(_){}
  try{const s=s134S();s134Stops(true).forEach(p=>{if(!s.vis[p.id])out.push({x:p.x,y:p.y,ic:"🚏",k:"stop"})})}catch(_){}
  try{if(typeof P!=="undefined"&&P)out.forEach(m=>{m.d=Math.max(Math.abs(m.x-P.x),Math.abs(m.y-P.y))})}catch(_){}
  return out}
function s134Marks(cx,camX,camY,sc,t,T){if(!cx||!s134On("mapa134")||s134Mode()!=="world")return 0;const W=cx.canvas?cx.canvas.width:0,H=cx.canvas?cx.canvas.height:0;if(!W||!H)return 0;
  const L=s134Targets();if(!L.length)return 0;sc=+sc||1;T=+T||16;t=+t||0;const off=[];let n=0;
  cx.save();cx.textAlign="center";cx.textBaseline="middle";cx.font=Math.max(10,Math.round(7*sc))+"px sans-serif";
  const badge=(x,y,ic,a)=>{cx.globalAlpha=a;cx.fillStyle="rgba(20,14,8,.78)";cx.beginPath();cx.arc(x,y,6*sc,0,Math.PI*2);cx.fill();cx.strokeStyle="#FFC93C";cx.lineWidth=Math.max(1,sc*.8);cx.stroke();cx.fillStyle="#FFF6C8";cx.fillText(ic,x,y+.5*sc);n++};
  for(const m of L){const x=(m.x*T-camX+8)*sc,y=(m.y*T-camY+8)*sc;
    if(x>=0&&x<=W&&y>=0&&y<=H)badge(x,y-(12+2*Math.sin(t/320+m.x))*sc,m.ic,.92);else off.push(Object.assign({sx:x,sy:y},m))}
  off.sort((a,b)=>(a.d||0)-(b.d||0)).slice(0,4).forEach(m=>{const pad=12*sc,cxm=W/2,cym=H/2,dx=m.sx-cxm,dy=m.sy-cym,k=Math.min((W/2-pad)/Math.max(1e-6,Math.abs(dx)),(H/2-pad)/Math.max(1e-6,Math.abs(dy)));
    const x=cxm+dx*k,y=cym+dy*k,an=Math.atan2(dy,dx);cx.globalAlpha=.9;cx.fillStyle="#FFC93C";cx.beginPath();
    cx.moveTo(x+Math.cos(an)*10*sc,y+Math.sin(an)*10*sc);cx.lineTo(x+Math.cos(an+2.5)*6*sc,y+Math.sin(an+2.5)*6*sc);cx.lineTo(x+Math.cos(an-2.5)*6*sc,y+Math.sin(an-2.5)*6*sc);cx.closePath();cx.fill();
    badge(x-Math.cos(an)*4*sc,y-Math.sin(an)*4*sc,m.ic,.88)});
  cx.restore();return n}

/* ---------- 🧓🏽 Dominó en la plaza (deterministic deal and AI) ---------- */
const S134_DN=["blanca","uno","dos","tres","cuatro","cinco","seis"];
const s134TileEs=t=>t[0]===t[1]?"doble "+S134_DN[t[0]]:S134_DN[Math.max(t[0],t[1])]+" con "+S134_DN[Math.min(t[0],t[1])];
const s134TileTxt=t=>"["+t[0]+"|"+t[1]+"]";
function s134Deal(seed){const all=[];for(let a=0;a<=6;a++)for(let b=0;b<=a;b++)all.push([a,b]);
  all.sort((x,y)=>(s134Hash(seed+":"+x)-s134Hash(seed+":"+y))||(x[0]*7+x[1])-(y[0]*7+y[1]));return {yo:all.slice(0,7),el:all.slice(7,14)}}
const s134Ends=D=>D.line.length?[D.line[0][0],D.line[D.line.length-1][1]]:null;
function s134Fits(D,t){const E=s134Ends(D);if(!E)return ["L"];const o=[];if(t[0]===E[0]||t[1]===E[0])o.push("L");if((t[0]===E[1]||t[1]===E[1])&&!(E[0]===E[1]&&o.length))o.push("R");return o}
function s134Place(D,hand,i,side){const t=hand.splice(i,1)[0];const E=s134Ends(D);
  if(!E)D.line.push([t[0],t[1]]);else if(side==="L")D.line.unshift(t[1]===E[0]?[t[0],t[1]]:[t[1],t[0]]);else D.line.push(t[0]===E[1]?[t[0],t[1]]:[t[1],t[0]]);return t}
const s134Can=(D,hand)=>hand.some(t=>s134Fits(D,t).length>0);
const s134Pips=h=>h.reduce((a,t)=>a+t[0]+t[1],0);
function s134DomNew(){const s=s134S();if(!s)return null;const seed="dom:"+s134Day()+":"+s.dom.n,h=s134Deal(seed),nn=s.dom.n;s.dom.n++;s134Save();
  const D=S134.dom={seed,yo:h.yo,el:h.el,line:[],turn:nn%2===0?"yo":"el",passes:0,over:null,pay:0,log:[["eu","Siéntese, joven. Ya revolví las fichas: siete pa' usted, siete pa' mí.","Sit down, young man. I've shuffled the tiles: seven for you, seven for me."]]};
  if(D.turn==="el")s134DomAI(D);return D}
function s134DomLog(D,L){D.log.push(L);if(D.log.length>6)D.log.shift()}
function s134DomAI(D){if(!D||D.over||D.turn!=="el")return;
  const L=D.el.map((t,i)=>({t,i,sides:s134Fits(D,t)})).filter(x=>x.sides.length).sort((a,b)=>(b.t[0]+b.t[1])-(a.t[0]+a.t[1])||a.i-b.i);
  if(!L.length){D.passes++;s134DomLog(D,["eu","¡Paso! Usted me tiene amarrado, joven.","I pass! You've got me tied up, young man."]);if(D.passes>=2)return s134DomEnd(D,"tranque");D.turn="yo";return}
  const m=L[0],t=s134Place(D,D.el,m.i,m.sides[0]);D.passes=0;const nm=s134TileEs(t);
  s134DomLog(D,["eu","¡Ahí le va el "+nm+"!","Here comes the "+t[0]+"-"+t[1]+"!"]);s134Play("¡Ahí le va el "+nm+"!");
  if(!D.el.length)return s134DomEnd(D,"el");D.turn="yo"}
function s134DomPlay(i,side){const D=S134.dom;if(!D||D.over||D.turn!=="yo")return false;const t=D.yo[i];if(!t||!s134Fits(D,t).includes(side))return false;
  s134Place(D,D.yo,i,side);D.passes=0;s134DomLog(D,["yo","¡"+s134Cap1(s134TileEs(t))+"!",t[0]+"-"+t[1]+"!"]);try{sfx.tap()}catch(_){}
  if(!D.yo.length){s134DomEnd(D,"yo");return true}D.turn="el";s134DomAI(D);return true}
function s134DomPass(){const D=S134.dom;if(!D||D.over||D.turn!=="yo"||s134Can(D,D.yo))return false;D.passes++;s134DomLog(D,["yo","Paso.","I pass."]);
  if(D.passes>=2){s134DomEnd(D,"tranque");return true}D.turn="el";s134DomAI(D);return true}
function s134DomEnd(D,how){const s=s134S();let w=how;
  if(how==="tranque"){const a=s134Pips(D.yo),b=s134Pips(D.el);w=a<b?"yo":b<a?"el":"tablas";D.tranque={yo:a,el:b};
    s134DomLog(D,["eu","¡Tranque! Nadie puede jugar. Contemos los puntos.","Blocked! Nobody can play. Let's count the points."])}
  D.over=w;D.turn=null;if(!s)return;
  if(w==="yo"){s.dom.w++;s134DomLog(D,["eu","¡Ay, me ganó! Usted juega como un viejo de la plaza.","Oh, you beat me! You play like one of the old men in the plaza."]);
    const td=s134Day();if(s.dom.paid.d!==td)s.dom.paid={d:td,n:0};if(s.dom.paid.n<S134_DOMDAY){s.dom.paid.n++;D.pay=S134_DOMPAY;try{st.cash=s134Cash()+S134_DOMPAY}catch(_){D.pay=0}s134Hud()}
    try{sfx.ok(3)}catch(_){}}
  else if(w==="el"){s.dom.l++;s134DomLog(D,["eu","¡Dominó! Otra vez será, joven.","Domino! Better luck next time, young man."])}
  else{s.dom.t++;s134DomLog(D,["eu","Empatamos, joven. Ni pa' usted ni pa' mí.","A tie, young man. Nobody takes this one."])}
  s134Save()}

/* ---------- screens ---------- */
const s134Root=inner=>`<div class="stack s134 hz-nogl" id="s134Root">${inner}</div>`;
const s134Head=(t,en)=>`<div class="row s134top"><h1 class="pix" style="font-size:15px">${t}${en?s134Gl(en):""}</h1><span class="cashpill">$${s134Cash()}</span>`+
  `<button class="btn sm" type="button" data-s134a="back" data-pd130b="1" aria-label="Volver · back">◀ Volver ${s134Chip("B")}${s134Gl("Back")}</button></div>`;
const s134Btn=(a,v,txt,en,o)=>{o=o||{};return `<button class="btn wide s134b${o.on?" on":""}" type="button" data-s134a="${a}" data-s134v="${s134Esc(v)}"${o.dis?" disabled":""}${o.sec?' data-pd130b="1"':""}`+
  `${o.pressed!=null?` aria-pressed="${!!o.pressed}"`:""} aria-label="${s134Esc(o.aria||String(txt).replace(/<[^>]+>/g,""))}">${txt}${s134Gl(en)}</button>`};
function s134Focus(sel){const v=s134View(),keep=S134.keep;S134.keep=null;setTimeout(()=>{try{const e=v&&v.querySelector&&((keep&&v.querySelector(keep))||v.querySelector(sel)||v.querySelector("#s134Root button:not([disabled])"));if(e&&e.focus){e.focus({preventScroll:false});try{window.PD130pad&&PD130pad.setFocus&&PD130pad.setFocus(e)}catch(_){}}}catch(_){}},40)}
function s134Rerender(){try{if(!s134OnScr())return;const a=(window.PD130pad&&PD130pad.focusEl)||document.activeElement,k=a&&a.getAttribute&&a.closest&&a.closest("#s134Root")&&a.getAttribute("data-s134a");
  S134.keep=k?'[data-s134a="'+k+'"][data-s134v="'+String(a.getAttribute("data-s134v")==null?"":a.getAttribute("data-s134v")).replace(/["\\]/g,"")+'"]':null;
  ({gear:s134GearView,taxi:s134TaxiView,album:s134AlbumView,dom:s134DomView})[S134.v]()}catch(e){s134Log("render",e)}}

function s134GearView(){const v=s134View(),s=s134S();if(!v||!s)return;S134.v="gear";const own=s134OwnedList();let h=s134Head("🧰 Mis cacharros","My gadgets");
  if(!own.length)h+=`<div class="win small">Todavía no tienes cacharros. Don Ruperto los vende en su cacharrería de Bazurto.${s134Gl("No gadgets yet. Don Ruperto sells them at his Bazurto shop.")}</div>`;
  const sec=(ic,es,en,body)=>`<section class="win stack s134sec" aria-label="${s134Esc(es)}"><div class="lbl">${ic} ${s134Esc(es)}${s134Gl(en)}</div>${body}</section>`;
  const tog=(id,es,en)=>{const on=s134On(id);return s134Btn("tog",id,`${on?"✅":"⬜"} ${s134Esc(es)}: ${(on?"prendid":"apagad")+(id==="bici"?"a":id==="mapa134"?"as":"o")}`,en+(on?" · on":" · off"),{on,pressed:on})};
  if(s134Owned("bici"))h+=sec("🚲","Bici de domicilios","Delivery bike",tog("bici","Bici","Each step 30% faster on foot")+(s134Walking()?"":`<div class="small">Vas en otro vehículo: la bici solo cuenta a pie.${s134Gl("You're on another vehicle: the bike only counts on foot.")}</div>`));
  if(s134Owned("mototaxi")){const n=s134Stops(false).filter(p=>s.vis[p.id]).length;h+=sec("🛵","Pase de mototaxi","Mototaxi pass",s134Btn("taxi","1",`🛵 Pedir un mototaxi (${n===1?"1 parada":n+" paradas"})`,"Ride to a bus stop you've visited"))}
  const muts=S134_ITEMS.filter(it=>it.kind==="mut"&&s134Owned(it.id));
  if(muts.length){const p=s134PctAll(false),pb=s134PctAll(true);
    h+=sec("🌶️","Ajíes: más picante, más premio","Chilis: more heat, more reward",
      `<div class="small">Todos vienen apagados. Solo cuentan en peleas del potrero y contra jefes.${s134Gl("All start off. They only count in street and boss fights.")}</div>`+
      muts.map(it=>{const on=s134On(it.id);return s134Btn("tog",it.id,`${on?"🌶️":"⬜"} ${s134Esc(it.es)} · +${Math.round(it.pct*100)}%${it.boss?" (jefes)":""}: ${on?"prendido":"apagado"}`,it.d[1],{on,pressed:on})}).join("")+
      `<div class="s134tot">Si ganas: +${Math.round(p*100)}% de pesos y de progreso${pb!==p?` · contra jefes: +${Math.round(pb*100)}%`:""} (máximo +${Math.round(S134_PCTMAX*100)}%).${s134Gl("If you win: +"+Math.round(p*100)+"% pesos and progress"+(pb!==p?" · bosses: +"+Math.round(pb*100)+"%":"")+". Pesos and progress only; learning is graded the same.")}</div>`)}
  if(s134Owned("silbato")){const m=s134Partner();h+=sec("📣","Silbato de la pandilla","Crew whistle",tog("silbato","Silbato","Your partner's tag-team move at a 3 combo")+
    `<div class="small">${m?"Tu compa activo: "+s134Esc(m.n||""):"No tienes compa activo en La Pandilla."}${s134Gl(m?"Your active partner":"No active Pandilla partner")}</div>`)}
  if(s134Owned("parlante"))h+=sec("📻","Parlante de bolsillo","Pocket speaker",Object.keys(S134_MUS).map(k=>{const on=s.mus===k,M=S134_MUS[k];return s134Btn("mus",k,`${M[0]} ${on?"✓ ":""}${s134Esc(M[1])}`,M[2],{on,pressed:on})}).join(""));
  if(s134Owned("camara")){const n=s.album.length;h+=sec("📷","Cámara desechable","Disposable camera",s134Btn("shot","1",`📸 Tomar una foto del mapa (${n}/${S134_ALBUM})`,n>=S134_ALBUM?"Album full: throw one out first":"Back to the map, snap, saved to the Album",{dis:n>=S134_ALBUM})+
    s134Btn("album","1",`🖼️ Ver el Álbum`,"Your photos",{sec:true}))}
  if(s134Owned("mapa134"))h+=sec("🗺️","Mapa de la Heroica","Map of La Heroica",tog("mapa134","Marcas en el mapa","❔ secrets · ❗ next trader · 🚏 stops not visited"));
  if(s134Owned("domino")){const D=s.dom,td=s134Day(),paid=D.paid.d===td?D.paid.n:0;h+=sec("🧓🏽","Dominó en la plaza","Dominoes in the plaza",
    s134Btn("dom","1",S134.dom&&!S134.dom.over?"🧓🏽 Seguir la partida con Don Eusebio":"🧓🏽 Jugar dominó con Don Eusebio",`Won ${D.w} · lost ${D.l} · paid today ${paid}/${S134_DOMDAY}`))}
  h+=s134Hint([["DP","elige"],["A","prender / usar"],["B","volver"]]);
  v.innerHTML=s134Root(h);s134Focus(".s134b:not([disabled])")}

function s134TaxiView(){const v=s134View(),s=s134S();if(!v||!s)return;S134.v="taxi";const L=s134Stops(false);
  let h=s134Head("🛵 Mototaxi","Mototaxi")+`<div class="win"><b>El mototaxista:</b> <span lang="es">«¿Pa' dónde lo llevo, joven?»</span>${s134Gl("Where to, young man?")}</div>`;
  const vis=L.filter(p=>s.vis[p.id]);
  h+=vis.length?vis.map(p=>{const here=s134Near(p,3);return s134Btn("go",p.id,`🛵 Pa' ${s134Esc(p.n)}${here?" · aquí estás":""}`,here?"You're here":"To "+p.n,{dis:here})}).join("")
    :`<div class="win small">Todavía no has visitado ninguna parada de buseta. Camina hasta una y queda marcada.${s134Gl("You haven't visited any bus stop yet. Walk up to one and it's marked.")}</div>`;
  const left=L.length-vis.length;if(left>0)h+=`<div class="small">${left===1?"Te falta 1 parada por visitar.":"Te faltan "+left+" paradas por visitar."}${s134Gl(left===1?"1 stop still to visit":left+" stops still to visit")}</div>`;
  h+=s134Hint([["DP","elige"],["A","ir"],["B","volver"]]);v.innerHTML=s134Root(h);s134Focus(".s134b:not([disabled])")}

function s134AlbumView(){const v=s134View(),s=s134S();if(!v||!s)return;S134.v="album";const kb=Math.round(s134AlbumBytes(s)/1024);
  let h=s134Head("🖼️ El Álbum","Your photo album")+`<div class="small">${s.album.length}/${S134_ALBUM} fotos · ${kb} KB de ${Math.round(S134_ALBUMMAX/1024)} KB${s134Gl(s.album.length+" of "+S134_ALBUM+" photos")}</div>`;
  if(!s.album.length)h+=`<div class="win small">Todavía no hay fotos. Tómalas desde Mis cacharros.${s134Gl("No photos yet. Take them from My gadgets.")}</div>`;
  h+=`<div class="s134alb">`+s.album.map((p,i)=>{const ask=S134.del===i;return `<figure class="s134ph"><img src="${s134Esc(p.img)}" alt="${s134Esc("Foto "+p.n+": "+p.cap)}" width="${S134_SHOTW}">`+
    `<figcaption>📍 ${s134Esc(p.cap)} · ${s134Esc(p.d)}${s134Gl("Photo "+p.n)}</figcaption>`+
    (ask?s134Btn("delok",String(i),`🗑️ Sí, botarla`,"Yes, throw it out")+s134Btn("delno",String(i),"Mejor no","Keep it",{sec:true}):s134Btn("del",String(i),"🗑️ Botar","Throw out",{sec:true}))+`</figure>`}).join("")+`</div>`;
  h+=s134Hint([["DP","elige"],["A","botar"],["B","volver"]]);v.innerHTML=s134Root(h);s134Focus(S134.del!=null?'[data-s134a="delno"]':".s134b")}

function s134DomView(){const v=s134View(),s=s134S();if(!v||!s)return;S134.v="dom";const D=S134.dom||s134DomNew();if(!D)return;const E=s134Ends(D);
  let h=s134Head("🧓🏽 Dominó en la plaza","Dominoes with Don Eusebio");
  h+=`<div class="win stack s134log" aria-live="polite">`+D.log.map(L=>`<div><b>${L[0]==="yo"?"Tú":"Don Eusebio"}:</b> <span lang="es">«${s134Esc(L[1])}»</span>${s134Gl(L[2])}</div>`).join("")+`</div>`;
  h+=`<div class="win s134mesa" role="group" aria-label="La mesa · the table"><div class="lbl">🪑 La mesa${s134Gl("The table")}</div><div class="s134line">${D.line.length?D.line.map(s134TileTxt).join(" "):"(vacía)"}</div>`+
    (E?`<div class="s134ends">Puntas: <b>${S134_DN[E[0]]}</b> y <b>${S134_DN[E[1]]}</b>${s134Gl("Open ends: "+E[0]+" and "+E[1])}</div>`:"")+
    `<div class="small">Don Eusebio tiene ${D.el.length===1?"1 ficha":D.el.length+" fichas"}.${s134Gl("Don Eusebio has "+D.el.length+(D.el.length===1?" tile":" tiles"))}</div></div>`;
  if(D.over){const r=D.over==="yo"?["🏆 ¡Ganaste!"+(D.pay?" +$"+D.pay:" (hoy ya cobraste las "+S134_DOMDAY+" partidas del día)"),"You won"+(D.pay?"":" · today's paid games are used up")]:D.over==="el"?["Ganó Don Eusebio. No pierdes nada.","Don Eusebio won. You lose nothing."]:["Empate.","A tie."];
    h+=`<div class="win s134res"><b>${s134Esc(r[0])}</b>${s134Gl(r[1])}${D.tranque?`<div class="small">Puntos: tú ${D.tranque.yo}, Don Eusebio ${D.tranque.el}.${s134Gl("Points left in hand: lower wins")}</div>`:""}</div>`+
      s134Btn("dnew","1","🧓🏽 Otra partida","Another game")+s134Btn("back","1","◀ Volver a Mis cacharros","Back to My gadgets",{sec:true})}
  else{const can=s134Can(D,D.yo);h+=`<div class="lbl">🖐️ Tus fichas: escoge una${s134Gl("Your tiles: pick one")}</div><div class="s134hand">`;
    D.yo.forEach((t,i)=>{const sides=s134Fits(D,t),nm=s134TileEs(t);
      if(!sides.length)h+=`<button class="btn s134tile" type="button" disabled aria-label="${s134Esc(nm+": no cabe")}">${s134TileTxt(t)} ${s134Esc(nm)}${s134Gl("doesn't fit")}</button>`;
      else sides.forEach(sd=>{const where=!E?"":sd==="L"?" ◀ a la izquierda":" a la derecha ▶";
        h+=`<button class="btn s134tile s134b" type="button" data-s134a="dplay" data-s134v="${i}:${sd}" aria-label="${s134Esc("Jugar el "+nm+where)}">${s134TileTxt(t)} ${s134Esc(nm)}${s134Esc(where)}${s134Gl(!E?"Play it":sd==="L"?"On the left end":"On the right end")}</button>`})});
    h+=`</div>`+(can?"":s134Btn("dpass","1","🙅 Paso","No tile fits: pass"))}
  h+=s134Hint([["DP","elige"],["A","jugar"],["B","volver"]]);v.innerHTML=s134Root(h);s134Focus(D.over?'[data-s134a="dnew"]':".s134b:not([disabled])")}

/* ---------- actions ---------- */
function s134OpenGear(back){S134.back=typeof back==="function"?back:null;S134.del=null;s134Open(s134GearView);return true}
function s134Act(a,val){switch(a){
  case "back":return s134Back();
  case "gear":return s134OpenGear(()=>{try{if(window.HZshop132&&HZshop132.rincon)return HZshop132.rincon()}catch(_){}try{toWorld()}catch(_){}});
  case "tog":{const ok=s134Set(val,!s134On(val));try{ok?sfx.tap():sfx.no()}catch(_){}return s134Rerender()}
  case "mus":s134SetMus(val);return s134Rerender();
  case "taxi":return s134Open(s134TaxiView);
  case "go":return s134Taxi(val);
  case "shot":return s134ShotGo();
  case "album":S134.del=null;return s134Open(s134AlbumView);
  case "del":S134.del=+val;return s134Rerender();
  case "delno":S134.del=null;return s134Rerender();
  case "delok":{s134Del(+val);S134.del=null;return s134Rerender()}
  case "dom":return s134Open(s134DomView);
  case "dplay":{const m=/^(\d+):([LR])$/.exec(String(val||""));if(m)s134DomPlay(+m[1],m[2]);return s134Rerender()}
  case "dpass":s134DomPass();return s134Rerender();
  case "dnew":S134.dom=null;s134DomNew();return s134Rerender()}}
function s134Back(){switch(S134.v){
  case "gear":{S134.v=null;const f=S134.back;S134.back=null;if(f)try{return f()}catch(_){}try{return toWorld()}catch(_){return}}
  case "taxi":case "album":S134.del=null;return s134Open(s134GearView);
  case "dom":if(S134.dom&&S134.dom.over)S134.dom=null;return s134Open(s134GearView)}}
function s134Click(e){try{const t=e.target&&e.target.closest?e.target.closest("[data-s134a]"):null;if(!t||t.disabled||!(t.closest("#s134Root")||t.closest("#s132shRoot")))return;
  e.preventDefault();e.stopPropagation();s134Act(t.getAttribute("data-s134a"),t.getAttribute("data-s134v"))}catch(err){s134Log("click",err)}}
function s134Key(e){try{if(!s134OnScr()||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==="Escape"){s134Back();e.preventDefault();e.stopImmediatePropagation()}}catch(_){}}

/* ---------- the 5th stall inside fx132shop ---------- */
function s134Frames(out,it,pr,deal,W){if(!it||it.st!=="ruperto"||!Array.isArray(out))return out;W=W||String(pr);
  const add=(fid,line,en,right,wrong)=>out.push({fid,line,en,right,opts:[{t:right,ok:true}].concat(wrong.map(t=>({t,ok:false})))});
  if(it.ask)add("r_ask","Buenas, joven. ¿Qué cacharro anda buscando?","Good day, young man. What gadget are you looking for?","Buenas, Don Ruperto. Vengo por "+it.ask+".",["Dame "+it.ask+" y ya.","Vengo por un tinto, mi llave."]);
  add("r_invent","Esto lo inventé yo mismo. ¿Usted qué cree, funciona?","I invented this myself. What do you think, does it work?","¡Claro que sí, Don Ruperto!",["¡Claro que funcionas!"]);
  add("r_price","Eso le sale en "+W+", joven. Precio de inventor.","That's "+pr+" for you, young man. Inventor's price.","Listo, Don Ruperto. Aquí tiene.",["¿"+s134Cap1(W)+" qué?","Toma, mi llave."]);
  add("r_garantia","¿Le doy garantía? Dura hasta que se dañe.","Want a warranty? It lasts until it breaks.","Así está bien, Don Ruperto. Gracias.",["Sí, dame diez años de garantía."]);
  return out}
function s134CardExtra(h,it,c){if(!it||it.st!=="ruperto"||!S134_BY[it.id])return h;const g=S134_BY[it.id],t=s134Tag(it.pr);
  return h+`<span class="s134tag">🏷 ${s134Esc(t[0])}${s134Gl(t[1])}</span><span class="s134eff">${s134Esc(g.d[0])}${s134Gl(g.d[1])}</span>`+
    (s134Owned(it.id)?`<span class="s134eff">🧰 Lo usas en Tu rincón › Mis cacharros${s134Gl("Use it from Your corner › My gadgets")}</span>`:"")}
function s134RinconExtra(h){const n=s134OwnedList().length;if(!n)return h;
  return h+`<div class="win stack"><div class="lbl">🧰 Mis cacharros${s134Gl("My gadgets from Don Ruperto")}</div>`+
    `<button class="btn wide" type="button" data-s134a="gear" data-s134v="1" aria-label="Mis cacharros">🧰 Abrir Mis cacharros (${n})${s134Gl("Toggles: bike, chilis, whistle, map, music; camera, mototaxi, dominoes")}</button></div>`}
function s134Ext(name,o){const H=window[name]&&typeof window[name]==="object"?window[name]:(window[name]={});
  for(const k of Object.keys(o)){const prev=H[k],mine=o[k];H[k]=typeof prev==="function"?function(d,...a){const r=prev.call(this,d,...a);return mine.call(this,r===undefined||r===null?d:r,...a)}:mine}}
/* which items have the hooks they need in this page (an item whose hook is missing is not sold) */
function s134Ready(id){try{switch(id){
  case "bici":return typeof tryMove==="function";
  case "mototaxi":return typeof arrive98==="function"&&typeof ST98!=="undefined"&&Array.isArray(ST98)&&ST98.some(p=>p.k==="bus");
  case "aji_bravo":case "aji_pista":case "aji_puro":case "aji_jefe":return typeof startBattle==="function"&&typeof endBattle==="function";
  case "silbato":return !!(window.HZpandilla129&&typeof HZpandilla129.active==="function")&&typeof answer==="function";
  case "parlante":return typeof tone==="function"||!!window.HZAUDIO;
  case "camara":return !!document.getElementById("cv");
  case "mapa134":return typeof P!=="undefined";
  case "domino":return true}}catch(_){}return false}
function s134Vendor(){if(S134.vendor)return true;const T=window.HZshop132_test;
  if(!T||!T.S132SH_V||!Array.isArray(T.S132SH_STALLS)||!Array.isArray(T.S132SH_ITEMS)||!T.S132SH_BY){s134Log("shop data missing: no Don Ruperto stall");return false}
  S134.items=S134_ITEMS.filter(it=>{const r=s134Ready(it.id);if(!r)s134Log("hook missing, not sold: "+it.id);return r});
  if(!T.S132SH_V.ruperto)T.S132SH_V.ruperto=S134_V;if(!T.S132SH_STALLS.includes("ruperto"))T.S132SH_STALLS.push("ruperto");
  S134.items.forEach(g=>{if(T.S132SH_BY[g.id])return;const it={id:g.id,st:"ruperto",ic:g.ic,es:g.es,en:g.en,d:g.d,pr:s134Price(g.t),stock:"always",one:true,k:"gear134",ask:g.ask,fan:g.fan,nu:1};
    if(g.cl)it.cl=g.cl;it.i=T.S132SH_ITEMS.length;T.S132SH_ITEMS.push(it);T.S132SH_BY[it.id]=it});
  s134Ext("HZshop132_ext",{frames:(out,it,pr,deal,W)=>s134Frames(out,it,pr,deal,W),cardExtra:(h,it,c)=>s134CardExtra(h,it,c),rinconExtra:h=>s134RinconExtra(h)});
  S134.vendor=true;return true}

/* ---------- install: wrappers chained onto whatever is current ---------- */
function s134Install(){if(S134.inst)return;S134.inst=true;s134S();
  try{s134Vendor()}catch(e){s134Log("vendor",e)}
  if(typeof startBattle==="function"&&!startBattle.__s134){const f=startBattle;startBattle=function(){const r=f.apply(this,arguments);try{s134Start()}catch(e){s134Log("start",e)}try{s134Audio()}catch(_){}return r};startBattle.__s134=1}else if(typeof startBattle!=="function")s134Log("startBattle missing");
  if(typeof endBattle==="function"&&!endBattle.__s134){const f=endBattle;endBattle=function(){let pre=null;try{pre=s134EndPre()}catch(_){}const r=f.apply(this,arguments);try{s134EndPost(pre)}catch(e){s134Log("end",e)}return r};endBattle.__s134=1}else if(typeof endBattle!=="function")s134Log("endBattle missing");
  if(typeof answer==="function"&&!answer.__s134){const f=answer;answer=function(){const b=s134Bat(),q0=b&&b.phase==="q";const r=f.apply(this,arguments);try{if(q0&&b&&b.phase!=="q"){if(b.s134)b.s134.ans=(b.s134.ans|0)+1;s134TagTeam(b)}}catch(e){s134Log("answer",e)}return r};answer.__s134=1}else if(typeof answer!=="function")s134Log("answer missing");
  if(typeof useItem==="function"&&!useItem.__s134){const f=useItem;useItem=function(k){try{if(s134ItemBlock(k))return}catch(_){}return f.apply(this,arguments)};useItem.__s134=1}else if(typeof useItem!=="function")s134Log("useItem missing");
  if(typeof renderBattle==="function"&&!renderBattle.__s134){const f=renderBattle;renderBattle=function(){const r=f.apply(this,arguments);try{s134BattleDeco()}catch(e){s134Log("deco",e)}return r};renderBattle.__s134=1}else if(typeof renderBattle!=="function")s134Log("renderBattle missing");
  if(typeof arrive98==="function"&&!arrive98.__s134){const f=arrive98;arrive98=function(to){try{const s=s134S();if(s&&to&&to.id){s.vis[to.id]=1}}catch(_){}return f.apply(this,arguments)};arrive98.__s134=1}
  if(typeof toWorld==="function"&&!toWorld.__s134){const f=toWorld;toWorld=function(){const r=f.apply(this,arguments);try{s134Audio()}catch(_){}return r};toWorld.__s134=1}
  {const prev=window.HZrun116;if(!(prev&&prev.__s134)){const w=function(d){let r=d;if(typeof prev==="function")try{r=prev.apply(this,arguments)}catch(_){r=d}try{return s134Run(r)}catch(_){return r}};w.__s134=1;window.HZrun116=w}}
  {const prev=window.HZarr112;if(!(prev&&prev.__s134)){const w=function(){let r;if(typeof prev==="function")try{r=prev.apply(this,arguments)}catch(_){}try{s134Visit()}catch(_){}return r};w.__s134=1;window.HZarr112=w}}
  {const m0=window.HZmap112;if(!(m0&&m0.__s134)){const w=function(){if(typeof m0==="function")try{m0.apply(this,arguments)}catch(_){}try{s134Marks.apply(this,arguments)}catch(_){}};w.__s134=1;window.HZmap112=w}}
  try{document.addEventListener("click",s134Click,false);addEventListener("keydown",s134Key,true)}catch(_){}
  try{s134Visit()}catch(_){}s134Flags();try{s134Audio()}catch(_){}
  try{["pointerdown","keydown"].forEach(ev=>addEventListener(ev,()=>{try{if(S134.want&&!S134.loop&&S134_MUSK[S134.want])s134Audio()}catch(_){}},{passive:true}))}catch(_){}
  s134Css()}

/* ---------- style: 12 px minimum at 1280x800, 44 px targets, visible focus ---------- */
function s134Css(){try{if(document.getElementById("s134css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="s134css">
.s134 .hz-gl,.s134tag .hz-gl,.s134eff .hz-gl{display:block;font-size:12px!important;opacity:.82;font-weight:400}
.s134{font-size:14px}.s134 .btn{min-height:44px}.s134top{justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}
.s134sec{gap:6px}.s134b{text-align:left}.s134b.on{border-color:#e9b23c;box-shadow:inset 0 0 0 2px rgba(233,178,60,.45)}
.s134tot{font-size:13px;color:#ffe7a8;font-weight:700}
.s134tag{display:block;font-size:13px;color:#ffe7a8;font-weight:700}.s134eff{display:block;font-size:13px;color:#f3e6cc;opacity:.92}
.s134alb{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
.s134ph{margin:0;display:flex;flex-direction:column;gap:4px;padding:6px;border:2px solid #8a6a3c;border-radius:8px;background:rgba(58,42,28,.92)}
.s134ph img{width:100%;height:auto;image-rendering:pixelated;border-radius:4px}.s134ph figcaption{font-size:13px}
.s134log{font-size:14px;gap:3px}.s134mesa{display:flex;flex-direction:column;gap:4px}.s134line{font:700 15px/1.4 ui-monospace,monospace;word-break:break-word}
.s134ends{font-size:15px}.s134ends b{color:#ffe7a8}.s134hand{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px}
.s134tile{text-align:left;font-size:14px}.s134tile[disabled]{opacity:.5}.s134res{border:2px solid #e9b23c}
.s134 button:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
.s134hint{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:13px;opacity:.9;margin-top:4px}.s134hint span{display:inline-flex;gap:4px;align-items:center}
body:not([data-input=pad]) .s134pad{display:none!important}.s134 .hz-b{margin-left:4px}
.s134off{opacity:.45!important;filter:grayscale(1)}
body[data-s134puro="1"] .bt .hz-gl{display:none!important}
</style>`)}catch(_){}}

try{s134Install()}catch(e){s134Log("install",e)}

/* ---------- API and test hook ---------- */
window.HZgear134={open:s134OpenGear,state:()=>s134S(),items:()=>S134.items.map(it=>({id:it.id,es:it.es,en:it.en,pr:s134Price(it.t),own:s134Owned(it.id)})),
  on:k=>s134On(k),set:s134Set,music:s134SetMus,shot:s134ShotGo,album:()=>{S134.del=null;s134Open(s134AlbumView)},domino:()=>s134Open(s134DomView),taxi:()=>s134Open(s134TaxiView)};
window.HZgear134_test={S134,S134_V,S134_ITEMS,S134_BY,S134_TOG,S134_AUTO,S134_MUS,S134_MUSK,S134_DN,S134_GUIT,s134S,s134Owned,s134On,s134Set,s134Flags,s134Price,s134Fights,s134Tag,
  s134Pct,s134PctAll,s134Start,s134AddLock,s134EndPre,s134EndPost,s134ItemBlock,s134BattleDeco,s134TagTeam,s134Partner,s134Run,s134Bike,s134Stops,s134Visit,s134Taxi,
  s134SetMus,s134Audio,s134BeatBar,s134Beat,s134LoopStart,s134LoopStop,s134Shot,s134ShotGo,s134Del,s134Loc,s134AlbumBytes,s134Targets,s134Marks,
  s134TileEs,s134Deal,s134Ends,s134Fits,s134Place,s134Can,s134Pips,s134DomNew,s134DomAI,s134DomPlay,s134DomPass,s134DomEnd,
  s134GearView,s134TaxiView,s134AlbumView,s134DomView,s134OpenGear,s134Act,s134Back,s134Click,s134Key,s134Frames,s134CardExtra,s134RinconExtra,s134Vendor,s134Ready,s134Install,
  consts:{S134_PCTMAX,S134_BIKE,S134_TAG,S134_TAGCASH,S134_BRAVO,S134_JEFEHP,S134_SHOTW,S134_SHOTMAX,S134_ALBUM,S134_ALBUMMAX,S134_DOMPAY,S134_DOMDAY}};
})();
