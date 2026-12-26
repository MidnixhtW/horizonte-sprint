/* fx132pets runtime (s132): 🐾 every pet does its own thing, «Cariño» pet levels 1-5, and 🔧 «El taller de Maestro Lucho» (item upgrades).
   Loaded by tools/fx132pets.js before </body>, after fx130pad, fx132spice and fx132shop, so its wrappers are outermost.
   1. Unique pets: a curated roster of 24 pets, each with its own ability key (no two share one). Rex, Don Bigotes, the goose, the hawk,
      the condor, the guacamaya, the robot and the loro keep their keys; 16 Cartagena / Colombia pets are added (iguana, burro, pelícano,
      perezoso, tití, tortuga, gallo, chigüiro «Ponche», Canela, ñeque, mariamulata, colibrí, babilla, cangrejo, lechuza, tucán).
      Legacy pets (NEWPET, p2*, p3*) still load for old saves: each maps to one curated pet (same ability, its own look and name).
      Legacy pets you don't own leave the pet aisle (made non-enumerable, never deleted), so only the curated roster is sold.
   2. «Cariño» 1-5 per pet: +1 per fight it joins, +3 per «Galleta de cariño» ($30) in El taller; old aisle treats count 2 each.
      Thresholds 4 / 10 / 18 / 30. Each level raises that pet's own ability by a stated amount; Cariño 5 adds a ✨ to its name.
      No chance, no timers, no decay.
   3. El taller (Getsemaní, Maestro Lucho, usted): 3 deterministic tiers for Tinto, Pista, Truco and Xolo (exact effects shown before
      buying, pesos, plus one spare fish for two of the top tiers). Gear already upgrades to Mk II / Mk III in «Equipo y estilo»:
      the ⚔ Equipo tab shows it and links there. Every purchase is a short Spanish exchange (Lucho's line, 2-3 Spanish-only replies);
      a miss gets a gentle recast and still completes. Ⓑ before answering cancels and costs nothing.
   4. Hooks (all chained, never replaced): fx (the active pet is taken out of the core sum and its curated ability is added),
      answer, useItem, renderBattle, startBattle, endBattle, toWorld, renderShop (pet aisle), renderLocker (Cariño label),
      HZpesca129_test.F «par» setter (pelícano), HZbus "f129" (Ponche), a view MutationObserver (Canela; the #hub126 button),
      HZspice132.shop.breakOne / setWin / winMs (iguana, mariamulata), HZbarrio129_test.SECB / S (ñeque).
   Rules: no random rolls, no typing, no tiles, no mic, no device TTS (the loro only plays recorded clips), no timers, pesos only.
   s133: s132ptExt() lets fx133up change the active value, Cariño points, the cut room, the cards, the fish rule, the gear price and add a tab.
   Names start with s132pt / S132PT. State: st.s132pets. API: window.HZpets132. Test hook: window.HZpets132_test. */
(function(){
"use strict";
if(window.HZpets132)return;
const S132PT={v:"tab",tab:"pets",back:null,ex:null,focus:null,obs:null,talkT:null,seen:{},inst:false};
const s132ptLogged={};
const s132ptLog=(k,e)=>{if(s132ptLogged[k])return;s132ptLogged[k]=1;try{console.warn("fx132pets: "+k,e||"")}catch(_){}};
/* s133: extension points for later modules (fx133up): window.HZpets132_ext[name](default, ...args) may return a new value */
const s132ptExt=(n,d,...a)=>{try{const H=window.HZpets132_ext;if(H&&typeof H[n]==="function"){const r=H[n](d,...a);if(r!==undefined)return r}}catch(e){s132ptLog("ext:"+n,e)}return d};

/* ---------- helpers ---------- */
const s132ptEsc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const s132ptGl=en=>`<span class="hz-gl" data-l96="1">${s132ptEsc(en)}</span>`;
const s132ptDay=()=>{try{if(typeof today==="function"){const d=today();if(d)return String(d)}}catch(_){}const n=new Date();return n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0")};
const s132ptHash=str=>{let h=2166136261>>>0;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0};
const s132ptSave=()=>{try{save()}catch(_){}};
const s132ptToast=t=>{try{toast(t)}catch(_){}};
const s132ptPop=(t,c)=>{try{popText(t,c)}catch(_){}};
const s132ptHud=()=>{try{updHud()}catch(_){}};
const s132ptView=()=>{try{if(typeof view!=="undefined"&&view)return view}catch(_){}try{return document.getElementById("view")}catch(_){return null}};
const s132ptBat=()=>{try{return typeof battle!=="undefined"?battle:null}catch(_){return null}};
const s132ptSt=()=>{try{return typeof st!=="undefined"?st:null}catch(_){return null}};
const s132ptPets=()=>{try{return typeof PETS!=="undefined"?PETS:null}catch(_){return null}};
const s132ptCash=()=>{try{return Math.max(0,Math.floor(+st.cash||0))}catch(_){return 0}};
const s132ptMax=()=>{try{return maxHP()}catch(_){try{return Math.max(1,st.hp|0)}catch(__){return 1}}};
const s132ptOdMax=()=>{try{return odMax()}catch(_){return 5}};
const s132ptOpen=fn=>{try{openScreen(fn)}catch(_){try{fn()}catch(e){s132ptLog("open",e)}}};
const s132ptOnScr=()=>{try{const v=s132ptView();return !!(v&&!v.hidden&&v.querySelector&&v.querySelector("#s132ptRoot"))}catch(_){return false}};
const s132ptXP=n=>{try{gainXP(n)}catch(_){try{st.xp+=n}catch(__){}}};
const s132ptPay=(n,b)=>{n=Math.max(0,Math.round(n||0));if(!n)return 0;try{st.cash=(+st.cash||0)+n}catch(_){return 0}if(b)b.cash=(b.cash||0)+n;s132ptHud();return n};
/* Steam Deck glyph chips: the pad layer's .hz-b look, only while body[data-input=pad] */
const S132PT_G={A:["A","a","✕"],B:["B","b","○"],X:["X","x","□"],Y:["Y","y","△"],LB:["LB","sh","L1"],RB:["RB","sh","R1"],DP:["✚","","✚"]};
const s132ptChip=k=>{const g=S132PT_G[k]||[k,"",k],alt=window.HZPS;return `<span class="hz-b ${g[1]} s132ptpad" aria-hidden="true">${alt?g[2]:g[0]}</span>`};
const s132ptHint=parts=>`<div class="s132pthint s132ptpad" aria-hidden="true">${parts.map(([k,es])=>`<span>${k.split("/").map(s132ptChip).join("")} ${s132ptEsc(es)}</span>`).join("")}</div>`;
/* Spanish number words (0-9999), for Lucho's prices */
const S132PT_U=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve",
  "veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
const S132PT_T=["","","","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"];
const S132PT_C=["","ciento","doscientos","trescientos","cuatrocientos","quinientos","seiscientos","setecientos","ochocientos","novecientos"];
function s132ptNum(n){n=Math.max(0,Math.floor(+n||0));if(n<30)return S132PT_U[n];if(n<100){const u=n%10;return S132PT_T[Math.floor(n/10)]+(u?" y "+S132PT_U[u]:"")}
  if(n===100)return "cien";if(n<1000){const r=n%100;return S132PT_C[Math.floor(n/100)]+(r?" "+s132ptNum(r):"")}
  const th=Math.floor(n/1000),r=n%1000;return (th===1?"mil":s132ptNum(th)+" mil")+(r?" "+s132ptNum(r):"")}

/* ================= 1. the curated roster ================= */
/* ab: the ability key (unique) · V: the value at Cariño 1..5 · every: «and another every N right answers» (0 = start only)
   nom: what Lucho hears when he asks its name · tag: short label on the battle card · hook: how fully the ability is wired */
const S132PT_ROSTER=[
 {id:"rex",es:"Rex, perro rescatista",en:"Rex, rescue dog",nom:"Rex",ab:"escudo",V:[1,2,3,4,5],tag:"Ataja",ic:"🐕"},
 {id:"whiskers",es:"Don Bigotes",en:"Don Bigotes, the barrio cat",nom:"Don Bigotes",ab:"pesos",V:[2,3,4,5,6],tag:"+$ por acierto",ic:"🐈"},
 {id:"goose",es:"El ganso del parque",en:"The park goose",nom:"Honorio",ab:"xp",V:[10,13,16,20,25],tag:"+progreso",ic:"🪿"},
 {id:"falcon",es:"El halcón de La Popa",en:"The La Popa hawk",nom:"Rayo",ab:"golpe",V:[10,13,16,20,25],tag:"+daño",ic:"🦅"},
 {id:"eagle",es:"El cóndor",en:"The Andean condor",nom:"Andino",ab:"plata",V:[8,10,12,15,18],tag:"+pesos",ic:"🦅"},
 {id:"raven",es:"La guacamaya",en:"The macaw",nom:"Lucero",ab:"red",V:[10,13,16,20,25],tag:"+red",ic:"🦜"},
 {id:"bot",es:"Robot rescatista",en:"Rescue robot",nom:"Tornillo",ab:"truco",V:[1,2,3,4,5],tag:"Truco",ic:"🤖"},
 {id:"parrot",es:"Loro chismoso",en:"Gossipy parrot",nom:"Pacho",ab:"eco",V:[2,3,4,5,6],tag:"Repite",ic:"🦜"},
 {id:"gallo",es:"El gallo del patio",en:"The backyard rooster",nom:"Colorao",ab:"tino",V:[2,3,4,5,6],tag:"Crítico",ic:"🐓",nw:1,price:420,tpl:"bird",c:["#C0392B","#7F1D1D","#FACC15"]},
 {id:"iguana",es:"La iguana del Centenario",en:"The Parque del Centenario iguana",nom:"Lola",ab:"candado",V:[0,12,10,8,6],every:1,tag:"Candados",ic:"🦎",nw:1,price:600,tpl:"dragon",c:["#4D9A3A","#2F5E22","#E8C547"]},
 {id:"tortuga",es:"La tortuga de las Islas del Rosario",en:"The Rosario Islands turtle",nom:"Manuelita",ab:"calma",V:[3,4,5,6,8],tag:"Sin afán",ic:"🐢",nw:1,price:380,tpl:"turtle",c:["#5EAA8A","#2E6B52","#8B5A2B"]},
 {id:"perezoso",es:"El perezoso del Centenario",en:"The Parque del Centenario sloth",nom:"Calmao",ab:"siesta",V:[10,15,20,25,30],tag:"Siesta",ic:"🦥",nw:1,price:350,tpl:"bear",c:["#9C7A54","#5E4630","#E8D8B8"]},
 {id:"titi",es:"El tití cabeciblanco",en:"The cotton-top tamarin",nom:"Pipo",ab:"pista",V:[1,2,3,4,5],tag:"Quita una",ic:"🐒",nw:1,price:520,tpl:"cat",c:["#3A2E24","#1A1A1A","#F2F2F2"]},
 {id:"burro",es:"El burro de Palenque",en:"The Palenque donkey",nom:"Moncho",ab:"mandado",V:[1,2,3,4,5],tag:"Mandado",ic:"🐴",nw:1,price:400,tpl:"dog",c:["#8E8A86","#4B4845","#F2F2F2"]},
 {id:"pelicano",es:"El pelícano del muelle",en:"The pier pelican",nom:"Pancho",ab:"pesca",V:[3,4,5,6,8],tag:"Pesca",ic:"🐦",nw:1,price:360,tpl:"bird",c:["#D9D4C7","#8C877A","#F2A93B"]},
 {id:"ponche",es:"Ponche, el chigüiro",en:"Ponche the capybara",nom:"Ponche",ab:"regalo",V:[1,2,3,4,5],tag:"Regalos",ic:"🐹",nw:1,price:330,tpl:"hamster",c:["#9A6B3F","#5E3E22","#D9B98C"]},
 {id:"canela",es:"Canela, perrita criolla",en:"Canela, a street pup",nom:"Canela",ab:"charla",V:[1,2,3,4,5],tag:"Charla",ic:"🐕",nw:1,price:300,tpl:"dog",c:["#C47A3A","#7A4520","#F5E6C8"]},
 {id:"neque",es:"El ñeque del monte",en:"The agouti",nom:"Ñeco",ab:"olfato",V:[6,8,10,12,15],tag:"Olfato",ic:"🐿️",nw:1,price:280,tpl:"bunny",c:["#8B5E34","#4F3420","#D9A066"]},
 {id:"mariamulata",es:"La mariamulata",en:"The great-tailed grackle",nom:"María",ab:"tumbao",V:[150,200,250,300,350],tag:"Tumbao",ic:"🐦‍⬛",nw:1,price:450,tpl:"bird",c:["#1C1A2E","#0B0A14","#5B3FA8"]},
 {id:"colibri",es:"El colibrí",en:"The hummingbird",nom:"Chispa",ab:"racha",V:[4,6,8,10,12],tag:"Racha",ic:"🐦",nw:1,price:380,tpl:"bird",c:["#2FA36B","#1B5E3F","#D93A7B"]},
 {id:"babilla",es:"La babilla de la ciénaga",en:"The swamp caiman",nom:"Bocona",ab:"mordida",V:[0,12,10,8,6],every:1,tag:"Mordida",ic:"🐊",nw:1,price:650,tpl:"snake",c:["#6B7A3A","#3E4720","#E8C547"]},
 {id:"cangrejo",es:"El cangrejo azul de La Boquilla",en:"The La Boquilla blue crab",nom:"Tenazas",ab:"jefe",V:[20,30,40,50,60],tag:"Jefes",ic:"🦀",nw:1,price:550,tpl:"frog",c:["#2E6FB5","#183E6B","#F2F2F2"]},
 {id:"lechuza",es:"La lechuza del campanario",en:"The bell-tower owl",nom:"Ruperta",ab:"repaso",V:[3,4,5,6,8],tag:"Repaso",ic:"🦉",nw:1,price:340,tpl:"owl",c:["#E8D8B8","#8B6A44","#FFFFFF"]},
 {id:"tucan",es:"El tucán",en:"The toucan",nom:"Pico",ab:"memoria",V:[3,4,5,6,8],tag:"Memoria",ic:"🐦",nw:1,price:420,tpl:"bird",c:["#141414","#000000","#F28C28"]}
];
const S132PT_BY={};S132PT_ROSTER.forEach(p=>{S132PT_BY[p.id]=p});
const S132PT_TH=[0,4,10,18,30];        /* Cariño points for levels 1..5 */
const S132PT_FIGHT=1,S132PT_TREAT=3,S132PT_TREATPR=30,S132PT_OLD=2,S132PT_OLDMAX=6,S132PT_CAP=9,S132PT_SLOW=5000;
const S132PT_MAND=[[["coffee",1]],[["coffee",2]],[["coffee",2],["intel",1]],[["coffee",3],["intel",1]],[["coffee",3],["intel",1],["hook",1]]];
const S132PT_IN={coffee:["Tinto","Tintos","Tinto","Tintos"],intel:["Pista","Pistas","Pista","Pistas"],hook:["Truco","Trucos","Truco","Trucos"],wingman:["Xolo","Xolo","Xolo","Xolo"]};
const s132ptList=(arr,en)=>{const p=arr.map(([k,n])=>n+" "+S132PT_IN[k][en?(n>1?3:2):(n>1?1:0)]);return p.length<2?p.join(""):p.slice(0,-1).join(", ")+(en?" and ":" y ")+p[p.length-1]};
/* the ability, in Spanish and English, at value v (and level lv) */
const S132PT_AB={
 escudo:v=>[(v===1?"Ataja el primer golpe":"Ataja los primeros "+v+" golpes")+" de cada pelea, y cada golpe atajado te da +1 carga de tumbao.",
   "Blocks the first "+(v===1?"hit":v+" hits")+" of each fight; each block gives +1 overdrive charge."],
 pesos:v=>["+$"+v+" por cada respuesta buena.","+$"+v+" per right answer."],
 xp:v=>["+"+v+"% de progreso.","+"+v+"% progress."],
 golpe:v=>["+"+v+"% de daño en tus golpes.","+"+v+"% damage on your hits."],
 plata:v=>["+"+v+"% de pesos en todo lo que ganas.","+"+v+"% pesos on everything you earn."],
 red:v=>["+"+v+"% de probabilidad al tirar la red.","+"+v+"% capture chance with nets."],
 truco:v=>["Te muestra el Truco solito en "+(v===1?"la primera pregunta":"las primeras "+v+" preguntas")+" de cada pelea.","Shows the memory trick by itself on the first "+(v===1?"question":v+" questions")+" of each fight."],
 eco:v=>["Después de una respuesta buena, repite la frase grabada (si hay audio) y te da +"+v+" de progreso.","After a right answer it repeats the recorded line (when there is audio): +"+v+" progress."],
 tino:v=>["La zona de crítico es "+v+" puntos más ancha.","The critical zone is "+v+" points wider."],
 candado:v=>["Rompe un candado al empezar cada pelea de jefe"+(v?", y otro cada "+v+" respuestas buenas.":"."),"Breaks one lock at the start of each boss fight"+(v?", and another every "+v+" right answers.":".")],
 calma:v=>["Si piensas con calma (5 segundos o más) y aciertas: +"+v+" de progreso. Sin afán.","Take your time (5+ seconds) and get it right: +"+v+" progress. No rush."],
 siesta:v=>["La primera pelea de cada día te da +$"+v+" al final.","Your first fight each day pays +$"+v+" at the end."],
 pista:v=>["Quita una opción mala en "+(v===1?"la primera pregunta":"las primeras "+v+" preguntas")+" de cada pelea.","Removes one wrong option on the first "+(v===1?"question":v+" questions")+" of each fight."],
 mandado:(v,lv)=>["Una vez al día te trae el mandado: "+s132ptList(S132PT_MAND[lv-1],false)+".","Once a day it runs an errand for you: "+s132ptList(S132PT_MAND[lv-1],true)+"."],
 pesca:v=>["En la pesca, la zona verde del carrete es "+v+" puntos más ancha.","When fishing, the reel's green zone is "+v+" points wider."],
 regalo:v=>["Cuando le das un regalo a la familia: +"+v+" de confianza extra.","When you give the family a gift: +"+v+" extra trust."],
 charla:v=>["En ¿Hablamos?, "+(v===1?"tu primera charla del día empieza":"tus primeras "+v+" charlas del día empiezan")+" con +1 de confianza.","In ¿Hablamos?, your first "+(v===1?"talk":v+" talks")+" each day start"+(v===1?"s":"")+" with +1 trust."],
 olfato:v=>["Al salir al mapa, te avisa si hay un secreto del barrio a "+v+" pasos o menos, y pa' dónde queda.","When you step onto the map, it tells you if a barrio secret is within "+v+" steps, and which way."],
 tumbao:v=>["El anillo de «¡Con tumbao!» dura "+v+" milisegundos más.","The «¡Con tumbao!» ring stays open "+v+" ms longer."],
 racha:v=>["Cada 5 de racha (5, 10, 15…): +$"+v+".","Every 5 in a row (5, 10, 15…): +$"+v+"."],
 mordida:v=>["Tu primer golpe de cada pelea es una triple mordida (×3)"+(v?", y otra cada "+v+" respuestas buenas.":"."),"Your first hit each fight is a triple bite (×3)"+(v?", and another every "+v+" right answers.":".")],
 jefe:v=>["Cuando le ganas a un jefe: +$"+v+".","When you beat a boss: +$"+v+"."],
 repaso:v=>["En El Café, cada respuesta buena: +"+v+" de progreso.","In El Café, each right answer: +"+v+" progress."],
 memoria:v=>["En las preguntas de memoria (Dilo de memoria y las que vuelven cambiadas): +$"+v+".","On memory questions (recall and reshaped ones): +$"+v+"."]
};
/* how fully each ability is wired to the game (for the report and the test) */
const S132PT_HOOK={escudo:"full",pesos:"full",xp:"full",golpe:"full",plata:"full",red:"full",truco:"full",eco:"simplified",tino:"full",candado:"full",calma:"full",siesta:"full",
 pista:"full",mandado:"full",pesca:"full",regalo:"full",charla:"full",olfato:"simplified",tumbao:"full",racha:"full",mordida:"full",jefe:"full",repaso:"full",memoria:"full"};
/* talking to your pet on the map (petLine reads PETQ): one line each for the new pets */
const S132PT_Q={
 gallo:["*canta* ¡Quiquiriquí! Al centro, al centro. · *crows* Cock-a-doodle-doo! Aim for the middle."],
 iguana:["*se asolea encima de tu mochila* Tranquilo, que ningún jefe te va a encerrar. · *suns itself on your backpack* Relax, no boss is locking you in."],
 tortuga:["*saca la cabecita despacio* Sin afán, que el que piensa acierta. · *pokes its head out slowly* No rush: whoever thinks it through gets it right."],
 perezoso:["*bosteza* Primero la siesta, después la pelea. · *yawns* Nap first, fight later."],
 titi:["*te jala la manga* ¡Esa no es, esa no es! · *tugs your sleeve* Not that one, not that one!"],
 burro:["*mueve las orejas* Ya traje el mandado, ¿oíste? · *flicks its ears* I'm back from the errand, hear?"],
 pelicano:["*abre el pico* ¿Y el pescaito pa' mí? · *opens its beak* And the little fish for me?"],
 ponche:["*mastica pasto, feliz* A la familia hay que llevarle detallitos. · *chews grass happily* You have to bring the family little gifts."],
 canela:["*mueve la cola* Yo conozco a todo el barrio. Vamos a charlar. · *wags her tail* I know the whole barrio. Let's go chat."],
 neque:["*olfatea el piso* Aquí cerquita hay algo escondido… · *sniffs the ground* Something is hidden close by…"],
 mariamulata:["*silba y camina con tumbao* Así se camina en Cartagena. · *whistles and struts* That's how you walk in Cartagena."],
 colibri:["*zumba alrededor tuyo* ¡Una tras otra, sin parar! · *buzzes around you* One after another, nonstop!"],
 babilla:["*abre la boca y se queda quieta* El primer mordisco es el que cuenta. · *opens its mouth and keeps still* The first bite is the one that counts."],
 cangrejo:["*levanta las tenazas* ¿Dónde está ese jefe? · *raises its claws* Where's that boss?"],
 lechuza:["*gira la cabeza* Repasar también es pelear. · *turns its head* Reviewing is fighting too."],
 tucan:["*toc toc con el pico* Lo que se dice de memoria, se queda. · *taps with its beak* What you say from memory stays."]
};

/* ---------- legacy pets → one curated pet each ---------- */
/* named NEWPET pets first, then the body template (p2*, p3*, NEWPET), then the strongest old bonus */
const S132PT_OVR={maverick:"rex",sarge:"rex",husky:"goose",choclab:"whiskers",corgi:"eagle",shadow:"gallo",tabby:"whiskers",snowball:"goose",calico:"eagle",
 hawk:"falcon",osprey:"pelicano",kestrel:"gallo",hoot:"lechuza",snowyowl:"lechuza",thumper:"neque",jackrabbit:"neque",shelly:"tortuga",tankturtle:"tortuga",
 swift:"canela",arcticfox:"raven",mxbot:"bot",sentry:"bot",quad:"raven",minireaper:"mariamulata",scout:"mariamulata",ember:"iguana",frost:"iguana",wyrm:"iguana",
 goo:"titi",hydro:"titi",boo:"lechuza",spectre:"lechuza",nugget:"ponche",biscuit:"ponche",waddles:"pelicano",emperor:"pelicano",croaker:"colibri",dartfrog:"colibri",
 noodle:"babilla",viper:"babilla",smokey:"perezoso",polar:"perezoso"};
const S132PT_TPL={dog:"rex",cat:"whiskers",bird:"falcon",owl:"lechuza",bunny:"neque",turtle:"tortuga",fox:"canela",bot:"bot",drone:"mariamulata",dragon:"iguana",
 slime:"titi",ghost:"lechuza",hamster:"ponche",penguin:"pelicano",frog:"colibri",snake:"babilla",bear:"perezoso"};
const S132PT_FX=[["block","rex"],["find","whiskers"],["xp","goose"],["atk","falcon"],["cash","eagle"],["cap","raven"],["crit","gallo"],["def","tortuga"],["time","mariamulata"],["res","rex"]];
const S132PT_NORM={block:1,find:.05,xp:1,atk:1,cash:1,cap:1,crit:5,def:.05,time:.05,res:1};
function s132ptBaseOf(k){if(S132PT_BY[k])return k;if(S132PT_OVR[k])return S132PT_OVR[k];const P=s132ptPets(),p=P&&P[k];if(!p)return null;
  if(p.tpl&&S132PT_TPL[p.tpl])return S132PT_TPL[p.tpl];
  const f=p.fx||{};if(f.block)return "rex";let best=null,bv=0;for(const [a,cur] of S132PT_FX){const v=(+f[a]||0)*S132PT_NORM[a];if(v>bv){bv=v;best=cur}}return best||"rex"}

/* ---------- saved state ---------- */
function s132ptS(){const T=s132ptSt();let s;if(T){if(!T.s132pets||typeof T.s132pets!=="object")T.s132pets={};s=T.s132pets}else s=s132ptS._mem||(s132ptS._mem={});
  s.v=1;if(!s.car||typeof s.car!=="object")s.car={};if(!s.it||typeof s.it!=="object")s.it={};["coffee","intel","hook","wingman"].forEach(k=>{s.it[k]=Math.max(0,Math.min(3,s.it[k]|0))});
  if(!s.day||typeof s.day!=="object")s.day={};if(!s.neq||typeof s.neq!=="object")s.neq={};
  if(!s.fr||typeof s.fr!=="object")s.fr={};if(!s.fr.last||typeof s.fr.last!=="object")s.fr.last={};if(!s.fr.miss||typeof s.fr.miss!=="object")s.fr.miss={};if(!s.fr.rot||typeof s.fr.rot!=="object")s.fr.rot={};
  s.n=s.n|0;s.visits=s.visits|0;s.treats=s.treats|0;s.ups=s.ups|0;return s}
const s132ptPetsSt=()=>{const T=s132ptSt();if(!T)return null;if(!T.pets||typeof T.pets!=="object")return null;if(!Array.isArray(T.pets.own))T.pets.own=[];if(!T.pets.xp||typeof T.pets.xp!=="object")T.pets.xp={};return T.pets};
const s132ptOwned=k=>{const p=s132ptPetsSt();return !!(p&&p.own.indexOf(k)>=0)};
const s132ptActive=()=>{const p=s132ptPetsSt(),P=s132ptPets();if(!p||!P||!p.on||!P[p.on])return null;return p.on};

/* ---------- Cariño ---------- */
function s132ptPts(k){const s=s132ptS(),p=s132ptPetsSt();const old=p?Math.min(S132PT_OLDMAX,Math.max(0,p.xp[k]|0)):0;return Math.max(0,s.car[k]|0)+S132PT_OLD*old}
function s132ptLvOf(pts){let l=1;for(let i=1;i<S132PT_TH.length;i++)if(pts>=S132PT_TH[i])l=i+1;return l}
const s132ptLv=k=>s132ptLvOf(s132ptPts(k));
function s132ptNext(k){const pts=s132ptPts(k),lv=s132ptLvOf(pts);if(lv>=5)return null;return {lv:lv+1,need:S132PT_TH[lv]-pts,at:S132PT_TH[lv],from:S132PT_TH[lv-1],pts}}
/* the curated pet behind any pet id, and its value at that pet's own Cariño level */
const s132ptCur=k=>{const b=s132ptBaseOf(k);return b?S132PT_BY[b]:null};
const s132ptVal=(k,lv)=>{const c=s132ptCur(k);if(!c)return 0;lv=lv||s132ptLv(k);return c.V[Math.max(1,Math.min(5,lv))-1]};
function s132ptText(k,lv){const c=s132ptCur(k);if(!c)return ["",""];lv=lv||s132ptLv(k);return S132PT_AB[c.ab](c.V[lv-1],lv)}
/* the active pet's ability, or null */
function s132ptAct(){const k=s132ptActive();if(!k)return null;const c=s132ptCur(k);if(!c)return null;const lv=s132ptLv(k);return {k,c,ab:c.ab,lv,v:s132ptExt("val",c.V[lv-1],k,c.ab,lv)}}
const s132ptIs=ab=>{const a=s132ptAct();return a&&a.ab===ab?a:null};
/* add Cariño points; toasts on a level up; returns the new level */
function s132ptAdd(k,n,why){if(!k||!(n>0))return s132ptLv(k);n=s132ptExt("pts",n,k,why);const s=s132ptS(),l0=s132ptLv(k);s.car[k]=(s.car[k]|0)+n;const l1=s132ptLv(k);
  if(l1>l0){s132ptSync();const P=s132ptPets(),nm=S132PT_BY[k]?S132PT_BY[k].es:(P&&P[k]?String(P[k].n).replace(/ ✨$/,""):k),t=s132ptText(k,l1);
    if(l1>=5)s132ptToast("✨ "+nm+" llegó a Cariño 5. ¡Ese animalito ya es de la familia! "+t[0]+" · "+nm+" reached Cariño 5. That little guy is family now! "+t[1]);
    else s132ptToast("❤ "+nm+" sube a Cariño "+l1+"/5. "+t[0]+" · Cariño "+l1+"/5: "+t[1]);try{sfx.rank()}catch(_){}s132ptExt("lvup",null,k,l0,l1)}
  s132ptSave();return l1}

/* ---------- PETS: add the new pets, Spanish names, the aisle order, legacy pets out of the aisle ---------- */
function s132ptCon(p,n){n=String(n);if(/^El /.test(n))return (p==="de"?"del":p==="a"?"al":"pa'l")+" "+n.slice(3);return (p==="pa"?"pa'":p)+" "+n}
function s132ptBaseName(k){const c=S132PT_BY[k];if(c)return c.es;const P=s132ptPets();return P&&P[k]?String(P[k].__s132ptN||P[k].n).replace(/ ✨$/,""):k}
function s132ptSync(){const P=s132ptPets();if(!P)return;for(const k of Object.getOwnPropertyNames(P)){const p=P[k];if(!p||typeof p!=="object")continue;
  if(p.__s132ptN==null)try{Object.defineProperty(p,"__s132ptN",{value:S132PT_BY[k]?S132PT_BY[k].es:String(p.n||k),enumerable:false,writable:true})}catch(_){p.__s132ptN=S132PT_BY[k]?S132PT_BY[k].es:String(p.n||k)}
  const lv=s132ptLv(k),t=s132ptText(k,lv),c=s132ptCur(k);p.n=p.__s132ptN+(lv>=5?" ✨":"");
  p.d=(S132PT_BY[k]?"":"Aspecto "+s132ptCon("de",c?c.es:"Rex")+". ")+t[0]+" · "+(S132PT_BY[k]?"":"A look of "+(c?c.en:"Rex")+". ")+t[1]}}
function s132ptEnum(){const P=s132ptPets();if(!P)return;const ks=Object.getOwnPropertyNames(P);
  for(const k of ks){const show=!!S132PT_BY[k]||s132ptOwned(k)||s132ptActive()===k;const d=Object.getOwnPropertyDescriptor(P,k);
    if(d&&d.enumerable!==show&&d.configurable)try{Object.defineProperty(P,k,{enumerable:show})}catch(_){}}}
function s132ptInstallPets(){const P=s132ptPets();if(!P){s132ptLog("PETS missing");return false}
  for(const c of S132PT_ROSTER){if(c.nw&&!P[c.id])P[c.id]={n:c.es,price:c.price,d:"",fx:{},tpl:c.tpl,c:c.c.slice()};
    else if(P[c.id]){P[c.id].n=c.es;if(P[c.id].__s132ptN!=null)P[c.id].__s132ptN=c.es}}
  /* the aisle order: the curated roster first, in roster order; everything else keeps its relative order after it */
  const ks=Object.getOwnPropertyNames(P),cur=S132PT_ROSTER.map(c=>c.id).filter(k=>ks.indexOf(k)>=0),rest=ks.filter(k=>!S132PT_BY[k]);
  const keep={};for(const k of ks)keep[k]=P[k];
  for(const k of ks)try{delete P[k]}catch(_){}
  for(const k of cur.concat(rest))P[k]=keep[k];
  try{if(typeof PETQ!=="undefined"&&PETQ)Object.keys(S132PT_Q).forEach(k=>{if(!PETQ[k])PETQ[k]=S132PT_Q[k].slice()})}catch(_){}
  s132ptSync();s132ptEnum();return true}

/* ================= 2. the ability hooks ================= */
/* fx(): take the active pet out of the core sum (its old bonus and the old 3-level treats scaling), then add its curated ability */
function s132ptFxAdd(o){const a=s132ptAct();if(!a||!o)return o;const v=a.v;
  if(a.ab==="escudo")o.block=(o.block||0)+v;else if(a.ab==="pesos")o.find=(o.find||0)+v;else if(a.ab==="xp")o.xp=(o.xp||0)+v/100;
  else if(a.ab==="golpe")o.atk=(o.atk||0)+v/100;else if(a.ab==="plata")o.cash=(o.cash||0)+v/100;else if(a.ab==="red")o.cap=(o.cap||0)+v/100;
  else if(a.ab==="tino")o.crit=(o.crit||0)+v/100;return o}
/* per-fight state */
function s132ptB(b){if(!b)return null;if(!b.s132pt||typeof b.s132pt!=="object")b.s132pt={ok:0,done:{},pista:null,truco:null,eco:{},titi:-1,bites:0,locks:0};return b.s132pt}
/* wrong options, in a fixed (hashed) order, never already removed */
function s132ptWrong(q,b){if(!q||!Array.isArray(q.opts))return [];const rm=(b&&Array.isArray(b.removed))?b.removed:[];
  return q.opts.map((o,i)=>({o,i})).filter(x=>!x.o.ok&&rm.indexOf(x.i)<0).sort((a,c)=>s132ptHash(String(q.q)+"|"+a.o.t)-s132ptHash(String(q.q)+"|"+c.o.t)).map(x=>x.i)}
/* remove up to n wrong options, always leaving at least one wrong option to choose against */
function s132ptCut(b,q,n){const w=s132ptWrong(q,b);const k=Math.min(n,w.length-1,s132ptExt("cutRoom",n,b,q));if(k<=0)return 0;if(!Array.isArray(b.removed))b.removed=[];for(let i=0;i<k;i++)b.removed.push(w[i]);return k}
function s132ptHook(b,q){try{if(typeof LBY!=="undefined"&&q&&q.it&&LBY[q.it.lid]&&LBY[q.it.lid].mn){b.hook=true;return true}}catch(_){}return false}
/* before the battle screen draws a new question: Xolo's comeback, the tití, carried Pista / Truco tiers, the robot's Truco */
function s132ptPre(b){if(!b||b.phase!=="q"||b.mode==="medic"||!Array.isArray(b.queue))return;const q=b.queue[b.i];if(!q||q.recall)return;const B=s132ptB(b);if(B.done[b.i])return;B.done[b.i]=1;
  if(!Array.isArray(b.removed))b.removed=[];
  if(q.s132ptX){const t=q.s132ptX;s132ptCut(b,q,t>=3?2:1);if(t>=2)s132ptHook(b,q)}
  const a=s132ptAct();
  if(a&&a.ab==="pista"&&b.i<a.v&&!b.removed.length&&q.opts&&q.opts.length>2){if(s132ptCut(b,q,1))B.titi=b.i}
  if(B.pista&&B.pista.left>0&&b.i>B.pista.from){B.pista.left--;s132ptCut(b,q,2)}
  if(B.truco&&B.truco.left>0&&b.i>B.truco.from){B.truco.left--;s132ptHook(b,q);if(B.truco.cut)s132ptCut(b,q,1)}
  if(a&&a.ab==="truco"&&b.i<a.v)s132ptHook(b,q)}
/* after it draws: the pet card label, the item tier names, Tinto usable at full HP once upgraded */
function s132ptPost(b){const v=s132ptView();if(!b||!v||!v.querySelector)return;
  try{const c=v.querySelector("#hcPet"),a=s132ptAct();if(c&&a){const card=c.closest?c.closest(".hcard"):c.parentElement;const g=card&&card.querySelector(".hn.gold");if(g)g.textContent="❤"+a.lv+" · "+a.c.tag}}catch(_){}
  try{const s=s132ptS();["coffee","intel","hook","wingman"].forEach(k=>{const e=v.querySelector('[data-it="'+k+'"]');if(!e)return;const t=s.it[k];
    if(t>0&&!e.__s132pt){e.__s132pt=1;e.textContent=S132PT_ITEMS[k].tiers[t-1].es+" x"+((st.items&&st.items[k])|0)}
    if(k==="coffee"&&t>0&&st.items&&st.items.coffee>0&&b.phase==="q")e.disabled=false;
    if(k==="intel"){const B=b.s132pt,q=b.queue&&b.queue[b.i];if(B&&B.titi===b.i&&st.items&&st.items.intel>0&&q&&q.opts&&b.removed&&b.removed.length===1&&q.opts.length>=4)e.disabled=false}})}catch(_){}}
/* a fight starts: mariamulata (ring window), iguana (one lock), babilla (first bite) */
function s132ptStart(){const b=s132ptBat();if(!b||!b.active)return;const B=s132ptB(b),a=s132ptAct();if(!a||b.mode==="medic")return;B.pet=a.k;
  const sp=window.HZspice132&&window.HZspice132.shop;
  if(a.ab==="tumbao"&&sp&&typeof sp.setWin==="function"){let w0=400;try{if(typeof sp.winMs==="function")w0=sp.winMs(b)|0||400}catch(_){}try{sp.setWin(b,w0+a.v)}catch(e){s132ptLog("setWin",e)}}
  if(a.ab==="candado"&&b.mode==="boss"&&sp&&typeof sp.breakOne==="function"){let t=null;try{t=sp.breakOne(b)}catch(e){s132ptLog("breakOne",e)}if(t){B.locks++;s132ptPop("🦎 ¡"+a.c.nom+" rompió un candado!","var(--gold)")}}
  if(a.ab==="mordida"){b.autocrit=true;B.bites++}}
/* after answer(): the pets that react to a right answer, and Rex's block */
function s132ptAnswer(b,pre){if(!b||!pre)return;const B=s132ptB(b),a=s132ptAct();if(!a)return;
  if(a.ab==="escudo"&&(b.blocked|0)>pre.blocked){const g=(b.blocked|0)-pre.blocked;b.od=Math.min(s132ptOdMax(),(b.od||0)+g);s132ptPop("🐕 "+a.c.nom+" atajó el golpe: +"+g+" carga","var(--sky)")}
  if(b.lastOk!==true)return;B.ok++;const q=pre.q;
  if(a.ab==="eco"&&q&&!B.eco[pre.i]){const t=s132ptEcoLine(q);if(t){B.eco[pre.i]=1;setTimeout(()=>{try{window.HZplaySeq([t])}catch(_){}},700);s132ptXP(a.v);b.xp=(b.xp||0)+a.v;s132ptPop("🦜 ¡Repite!","var(--sky)")}}
  if(a.ab==="calma"&&b.mode!=="medic"&&(+b.ansMs||0)>=S132PT_SLOW&&(+b.ansMs||0)<99999){s132ptXP(a.v);b.xp=(b.xp||0)+a.v;s132ptPop("🐢 Sin afán: bien pensado","var(--good)")}
  if(a.ab==="racha"&&b.mode!=="medic"&&(b.combo|0)>0&&(b.combo|0)%5===0&&(b.combo|0)!==pre.combo){s132ptPay(a.v,b);s132ptPop("🐦 ¡Racha de "+b.combo+"! +$"+a.v,"var(--gold)")}
  if(a.ab==="memoria"&&q&&(q.recall||q.mirror)){s132ptPay(a.v,b);s132ptPop("🐦 De memoria: +$"+a.v,"var(--gold)")}
  if(a.ab==="repaso"&&b.mode==="medic"){s132ptXP(a.v);b.xp=(b.xp||0)+a.v;s132ptPop("🦉 Repaso: más progreso","var(--good)")}
  if(a.ab==="candado"&&a.v>0&&b.mode==="boss"&&B.ok%a.v===0){const sp=window.HZspice132&&window.HZspice132.shop;let t=null;try{t=sp&&sp.breakOne?sp.breakOne(b):null}catch(_){}if(t){B.locks++;s132ptPop("🦎 ¡Otro candado roto!","var(--gold)")}}
  if(a.ab==="mordida"&&a.v>0&&b.mode!=="medic"&&B.ok%a.v===0&&!b.autocrit){b.autocrit=true;B.bites++}}
/* the loro only ever plays a line that already has a recorded clip */
function s132ptVm(){try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}}
function s132ptEcoLine(q){if(!window.HZplaySeq)return null;const vm=s132ptVm(),c=[];try{const r=(q.opts||[]).find(o=>o.ok);if(r)c.push(r.t)}catch(_){}
  try{if(q.it){c.push(q.it.a,q.it.es,q.it.say)}}catch(_){}c.push(q.q);for(const t of c){const k=t==null?"":String(t).trim();if(k&&vm[k])return k}return null}
/* a fight ends: +1 Cariño for the pet that came along, the sloth's first fight of the day, the crab's boss bonus */
function s132ptEnd(pre){if(!pre||!pre.b)return;const b=pre.b;if(b.active)return;const s=s132ptS(),a=s132ptAct(),td=s132ptDay();
  if(a&&!(b.s132&&b.s132.auto)){s132ptAdd(a.k,S132PT_FIGHT,"fight")}   /* s135: Pa' fuera (no answers given) earns no Cariño */
  if(a&&a.ab==="siesta"&&s.day.siesta!==td){s.day.siesta=td;s132ptPay(a.v,b);s132ptToast("🦥 "+a.c.nom+" se despertó pa' la primera pelea del día: +$"+a.v+". · First fight of the day: +$"+a.v+".")}
  if(a&&a.ab==="jefe"&&pre.mode==="boss"&&(+b.foeHP||0)<=0){s132ptPay(a.v,b);s132ptToast("🦀 "+a.c.nom+" celebra: ¡le ganaste al jefe! +$"+a.v+". · You beat the boss: +$"+a.v+".")}
  s132ptSave()}
/* back on the map: the burro's daily errands, the ñeque's nose */
function s132ptWorld(){const a=s132ptAct();if(!a)return;const s=s132ptS(),td=s132ptDay();
  if(a.ab==="mandado"&&s.day.burro!==td){s.day.burro=td;const got=[];try{for(const [k,n] of S132PT_MAND[a.lv-1]){const have=(st.items[k]|0),add=Math.max(0,Math.min(n,S132PT_CAP-have));if(add>0){st.items[k]=have+add;got.push([k,add])}}}catch(_){}
    if(got.length)s132ptToast("🐴 "+a.c.nom+" llegó con el mandado: "+s132ptList(got,false)+". · The donkey is back from the errand: "+s132ptList(got,true)+".");
    else s132ptToast("🐴 "+a.c.nom+" vino, pero tu mochila ya está llena. · Your bag is already full.");s132ptSave();s132ptHud()}
  if(a.ab==="olfato")s132ptSniff(a)}
const S132PT_DIR={n:["pa'l norte","to the north"],s:["pa'l sur","to the south"],e:["pa'l este","to the east"],o:["pa'l oeste","to the west"],
 ne:["pa'l noreste","to the northeast"],no:["pa'l noroeste","to the northwest"],se:["pa'l sureste","to the southeast"],so:["pa'l suroeste","to the southwest"]};
function s132ptDir(dx,dy){const ax=Math.abs(dx),ay=Math.abs(dy),v=dy<0?"n":"s",h=dx>0?"e":"o";if(ay>=2*ax)return v;if(ax>=2*ay)return h;return v+h}
function s132ptSniff(a){const T=window.HZbarrio129_test;if(!T||!Array.isArray(T.SECB)||typeof T.S!=="function")return null;let found={};try{const S=T.S();found=(S&&S.sec)||{}}catch(_){}
  let px=0,py=0;try{px=P.x|0;py=P.y|0}catch(_){return null}const s=s132ptS(),td=s132ptDay();let best=null;
  for(const sc of T.SECB){if(!sc||found[sc.id]||s.neq[sc.id]===td)continue;const d=Math.max(Math.abs(sc.x-px),Math.abs(sc.y-py));if(d>0&&d<=a.v&&(!best||d<best.d))best={sc,d}}
  if(!best)return null;s.neq[best.sc.id]=td;const D=S132PT_DIR[s132ptDir(best.sc.x-px,best.sc.y-py)];s132ptSave();
  s132ptToast("🐾 "+a.c.nom+" olfatea algo: hay un secreto "+D[0]+", "+(best.d===1?"a un paso":"a unos "+best.d+" pasos")+". · It smells something: a secret "+D[1]+", "+(best.d===1?"about 1 step away.":"about "+best.d+" steps away."));return best.sc.id}
/* pelícano: the cast's parameters pass through F.par (fx129s sets it per cast); a wider green zone, never the odds of what bites */
function s132ptFishPar(p){const a=s132ptIs("pesca");if(!a||!p||typeof p!=="object"||!isFinite(p.zone))return p;return Object.assign({},p,{zone:Math.min(.6,+(p.zone+a.v/100).toFixed(3))})}
/* Canela: a ¿Hablamos? talk that starts now gets +1 trust (never the full bar: one right answer is still needed) */
function s132ptTalkTick(){const H=window.HZpandilla129_test;if(!H||!H.P129)return;const T=H.P129.talk;if(!T||T===S132PT.talkT)return;S132PT.talkT=T;
  const a=s132ptIs("charla");if(!a||T.started||T.phase!=="ask")return;const cap=((H.consts&&H.consts.P129_CONF)|0||3)-1;if((T.conf|0)>=cap)return;
  const s=s132ptS(),td=s132ptDay();if(!s.day.canela||s.day.canela.d!==td)s.day.canela={d:td,n:0};if(s.day.canela.n>=a.v)return;
  s.day.canela.n++;T.conf=(T.conf|0)+1;s132ptSave();s132ptToast("🐕 Canela conoce a todo el barrio: la charla arranca con +1 de confianza. · Canela knows everyone: the talk starts with +1 trust.");
  try{if(typeof H.p129talkView==="function")H.p129talkView()}catch(_){}}
/* Ponche: after a family gift (fx129f emits f129 with why "gift:…"), a little more trust */
function s132ptGift(e){if(!e||!e.who||typeof e.why!=="string"||!/^gift:/.test(e.why))return;const a=s132ptIs("regalo");if(!a)return;const C=window.HZconfianza129;if(!C||typeof C.gain!=="function")return;
  setTimeout(()=>{try{const r=C.gain(e.who,a.v,"s132pt:ponche");if(r)s132ptToast("🐹 "+a.c.nom+" acompañó el regalo: +"+a.v+" de confianza. · Ponche came along: +"+a.v+" trust.")}catch(_){}},0)}

/* ================= 3. El taller: item upgrades ================= */
/* each tier: es / en name, exact effect, price, and a spare fish for some top tiers */
const S132PT_ITEMS={
 coffee:{ic:"☕",base:["Tinto","Tinto: +15 HP.","+15 HP."],key:"LT",say:"tinto",tiers:[
   {es:"Tinto doble",pr:60,fish:0,d:["+25 HP y +1 carga de tumbao. Se puede tomar con la vida llena.","+25 HP and +1 overdrive charge. Usable at full HP."]},
   {es:"Tinto con panela",pr:150,fish:0,d:["+35 HP y +2 cargas de tumbao. Se puede tomar con la vida llena.","+35 HP and +2 overdrive charges. Usable at full HP."]},
   {es:"Tinto de greca",pr:300,fish:1,d:["Toda la vida y +3 cargas de tumbao. Se puede tomar con la vida llena.","Full HP and +3 overdrive charges. Usable at full HP."]}]},
 intel:{ic:"🔎",base:["Pista","Pista: quita dos opciones malas.","Removes two wrong options."],key:"LB",say:"pista",tiers:[
   {es:"Pista doble",pr:50,fish:0,d:["Quita dos opciones malas en esta pregunta y en la siguiente.","Removes two wrong options on this question and the next."]},
   {es:"Pista larga",pr:120,fish:0,d:["Quita dos opciones malas en esta pregunta y en las 2 siguientes.","Removes two wrong options on this question and the next 2."]},
   {es:"Pista completa",pr:250,fish:0,d:["Quita dos opciones malas en esta pregunta y en las 3 siguientes.","Removes two wrong options on this question and the next 3."]}]},
 hook:{ic:"💡",base:["Truco","Truco: muestra el truco de memoria.","Shows the memory trick."],key:"RB",say:"truco",tiers:[
   {es:"Truco fino",pr:40,fish:0,d:["El truco se queda en esta pregunta y en la siguiente.","The trick stays for this question and the next."]},
   {es:"Truco maestro",pr:100,fish:0,d:["El truco se queda en esta pregunta y en las 2 siguientes.","The trick stays for this question and the next 2."]},
   {es:"Truco de la casa",pr:220,fish:0,d:["El truco se queda 3 preguntas y en cada una quita una opción mala.","The trick stays 3 questions and removes one wrong option on each."]}]},
 wingman:{ic:"🐕",base:["Xolo","Xolo: se lleva la pregunta y después vuelve.","Takes the question; it comes back later."],key:"RT",say:"Xolo",tiers:[
   {es:"Xolo juicioso",pr:60,fish:0,d:["Cuando la pregunta vuelve, trae una opción mala menos.","When the question comes back, it has one wrong option fewer."]},
   {es:"Xolo pilo",pr:140,fish:0,d:["Cuando la pregunta vuelve, trae una opción mala menos y el truco a la vista.","When it comes back: one wrong option fewer and the trick showing."]},
   {es:"Xolo campeón",pr:280,fish:1,d:["Cuando la pregunta vuelve, trae dos opciones malas menos y el truco a la vista.","When it comes back: two wrong options fewer and the trick showing."]}]}
};
const S132PT_IKEYS=["coffee","intel","hook","wingman"];
const s132ptTier=k=>s132ptS().it[k]|0;
const s132ptTierName=k=>{const t=s132ptTier(k);return t?S132PT_ITEMS[k].tiers[t-1].es:S132PT_ITEMS[k].base[0]};
/* a spare fish: one you have two or more of (fx129s never sells the last of a kind Tachi's vitrina still needs) */
function s132ptFish(minT){const F=window.HZpesca129_test;if(!F||!Array.isArray(F.FISH)||typeof F.sellableS!=="function")return null;
  for(const f of F.FISH){if((f.t|0)<(minT|0))continue;let n=0;try{n=F.sellableS(f.id)|0}catch(_){}if(n>0)return f}return null}
function s132ptTakeFish(f){const F=window.HZpesca129_test;if(!F||!f||typeof F.S!=="function")return false;try{const s=F.S();if(!s||!s.bag||!((s.bag[f.id]|0)>1&&(F.sellableS(f.id)|0)>0))return false;s.bag[f.id]=(s.bag[f.id]|0)-1;s132ptSave();return true}catch(_){return false}}
/* can this be bought right now? */
function s132ptCheckUp(k){const I=S132PT_ITEMS[k];if(!I)return {ok:false,why:["No existe.","Not an item."]};const t=s132ptTier(k);if(t>=3)return {ok:false,max:true,why:["Ya está al máximo.","Already maxed."]};
  const T=I.tiers[t];if(s132ptCash()<T.pr)return {ok:false,why:["Te faltan $"+(T.pr-s132ptCash())+".","You need $"+(T.pr-s132ptCash())+" more."],T};
  if(T.fish){const f=s132ptFish(T.fishT|0);if(!f)return {ok:false,why:s132ptExt("fishWhy",["Falta un pescado repetido (pesca en el espigón).","Needs a spare fish (go fishing at the pier)."],T),T};return {ok:true,T,fish:f}}
  return {ok:true,T}}
function s132ptDoUp(k){const c=s132ptCheckUp(k);if(!c.ok)return null;if(c.fish&&!s132ptTakeFish(c.fish))return null;
  try{st.cash=Math.max(0,s132ptCash()-c.T.pr)}catch(_){return null}const s=s132ptS();s.it[k]=(s.it[k]|0)+1;s.ups++;s132ptSave();s132ptHud();return {k,tier:s.it[k],pr:c.T.pr,fish:c.fish?c.fish.id:null}}
function s132ptCheckTreat(k){if(!s132ptOwned(k))return {ok:false,why:["Esa mascota no es tuya.","Not your pet."]};if(s132ptLv(k)>=5)return {ok:false,max:true,why:["Ya tiene Cariño 5.","Already at Cariño 5."]};
  if(s132ptCash()<S132PT_TREATPR)return {ok:false,why:["Te faltan $"+(S132PT_TREATPR-s132ptCash())+".","You need $"+(S132PT_TREATPR-s132ptCash())+" more."]};return {ok:true}}
function s132ptDoTreat(k){const c=s132ptCheckTreat(k);if(!c.ok)return null;try{st.cash=Math.max(0,s132ptCash()-S132PT_TREATPR)}catch(_){return null}const s=s132ptS();s.treats++;const l0=s132ptLv(k),l1=s132ptAdd(k,S132PT_TREAT,"treat");s132ptHud();return {k,pr:S132PT_TREATPR,lv0:l0,lv1:l1}}
/* useItem(): the base effect runs first, then the tier on top */
function s132ptItemFx(k,b,pre){const t=s132ptTier(k);if(!t||!b)return;const B=s132ptB(b);
  if(k==="coffee"){const add=t>=3?s132ptMax():[0,10,20][t];try{st.hp=Math.min(s132ptMax(),(+st.hp||0)+add)}catch(_){}b.od=Math.min(s132ptOdMax(),(b.od||0)+t);s132ptPop("☕ "+s132ptTierName(k)+": +"+t+" carga"+(t>1?"s":""),"var(--good)")}
  if(k==="intel"){B.pista={left:t,from:b.i}}
  if(k==="hook"){B.truco={left:t>=3?2:t,cut:t>=3,from:b.i};if(t>=3){const q=b.queue&&b.queue[b.i];if(q)s132ptCut(b,q,1)}}
  if(k==="wingman"){const q=b.queue&&b.queue[pre.qlen];if(q&&b.queue.length>pre.qlen)q.s132ptX=t}
  try{renderBattle()}catch(_){}}

/* ================= 4. El taller: the screen and the Spanish exchange ================= */
const S132PT_LU={
 hi:[["¡Buenas, mijo! Pase, pase, que aquí se arregla todo.","Hello, son! Come in, come in, everything gets fixed here."],
  ["Ajá, ¿y ahora qué se le dañó? Tranquilo, que Lucho se lo deja como nuevo.","So, what broke on you now? Relax, Lucho will leave it like new."],
  ["¡Eche, qué calor! Siéntese ahí, que el abanico sí sirve.","Man, this heat! Sit over there, the fan does work."],
  ["Treinta años arreglando vainas en Getsemaní, mijo. Esto es pan comido.","Thirty years fixing things in Getsemaní, son. This is a piece of cake."]],
 pets:["A los animalitos también hay que consentirlos, mijo.","Little animals need spoiling too, son."],
 nopet:["Usted todavía no tiene mascota. Vaya al pasillo de mascotas de La Tienda.","You don't have a pet yet. Go to the pet aisle at La Tienda."],
 items:["Aquí le mejoro sus cosas pa' la pelea. Se mejora una vez y queda pa' siempre.","Here I upgrade your fight gear. Upgrade once and it stays forever."],
 gear:["Las armas, las chaquetas y los amuletos se mejoran en «Equipo y estilo»: Mk II y Mk III. Allá tiene todo.","Weapons, armor and charms upgrade in «Equipo y estilo»: Mk II and Mk III. It's all there."],
 ok:[["¡Eso, mijo! Usted habla bien bonito.","That's it, son! You speak really nicely."],["¡Ajá, así mismo! Ya se lo hago.","Right, exactly! I'll do it now."],["¡Ombe, qué bien! Hasta parece de aquí.","Man, well done! You almost sound like you're from here."]],
 re:r=>["Tranquilo, mijo, se dice: «"+r+"». Ya se lo arreglo.","Easy, son, you say: «"+r+"». I'll fix it for you now."],
 doneI:["Listo, quedó como nuevo.","Done, good as new."],
 doneP:["Mire cómo se pone de contento el animalito.","Look how happy the little animal gets."]
};
const S132PT_DONE_RX=/^(?:Mi |Es pa'|Se llama|Listo, maestro|Sí, maestro)/;
function s132ptFrames(kind,ctx){const out=[],add=(fid,line,en,right,wrong)=>out.push({fid,line,en,right,opts:[{t:right,ok:true}].concat(wrong.map(t=>({t,ok:false})))});
  if(kind==="pet"){const nom=ctx.nom||"mi mascota";
    add("pt_name","¡Ay, qué animalito tan bonito! ¿Cómo se llama?","Wow, what a lovely little animal! What's its name?","Se llama "+nom+".",["Me llamo "+nom+".","Es un animal muy bueno."]);
    add("pt_treat","¿Y esta galleta es pa' usted o pa'l animalito?","And is this cookie for you or for the little animal?","Es pa' "+nom+", maestro.",["Es pa' mí, maestro, que tengo hambre.","Es pa' la vecina, maestro."]);
    add("pt_price","Son "+s132ptNum(ctx.pr)+" pesitos, mijo.","That's "+ctx.pr+" pesos, son.","Listo, maestro, aquí tiene.",["Listo, maestro, ¿y eso por qué tan caro?","Listo, maestro, mañana le pago."])}
  else{const I=S132PT_ITEMS[ctx.k];
    add("it_what","¿Y qué es lo que le vamos a mejorar?","And what are we upgrading for you?","Mi "+I.say+", por favor.",["Mi cuaderno, por favor.","Mi paraguas, por favor."]);
    add("it_ready","Déjemelo aquí y en un ratico se lo tengo listo.","Leave it here and I'll have it ready in a little while.","Listo, maestro, aquí lo espero.",["Listo, maestro, ya me voy pa' la casa.","Listo, maestro, ¿y me lo lleva usted?"]);
    add("it_price","Eso le sale en "+s132ptNum(ctx.pr)+". Barato, ¿oyó?","That comes to "+ctx.pr+". A bargain, hear?","Sí, maestro, aquí tiene.",["Sí, maestro, pero eso es mucha plata.","Sí, maestro, mañana le pago."]);
    if(ctx.fish)add("it_fish","Y el pescaito pa'l almuerzo, ¿me lo trajo?","And the little fish for lunch, did you bring it?","Sí, maestro, aquí está "+ctx.fish.es+".",["Sí, maestro, ya me lo comí.","No, maestro, el pescado se me escapó."])}
  return out}
function s132ptPerm(fid,arr){const n=s132ptS().n;return arr.map(o=>[s132ptHash(fid+":"+o.t+":"+n),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
/* never the same frame twice in a row per kind; frames you missed come back first; then a fixed rotation */
function s132ptFrame(kind,ctx){const s=s132ptS(),F=s132ptFrames(kind,ctx);if(!F.length)return null;const last=s.fr.last[kind],pool=F.length>1?F.filter(f=>f.fid!==last):F,rot=s.fr.rot[kind]|0;
  const sc=pool.map((f,j)=>({f,k:((s.fr.miss[f.fid]|0)>0?100:0)-((j-rot%pool.length+pool.length)%pool.length)})).sort((a,b)=>b.k-a.k);
  s.fr.rot[kind]=rot+1;const f=sc[0].f;return Object.assign({},f,{opts:s132ptPerm(f.fid,f.opts)})}
function s132ptStartEx(kind,k){let ctx;if(kind==="pet"){const c=s132ptCheckTreat(k);if(!c.ok)return false;const cur=S132PT_BY[k];ctx={k,nom:cur?cur.nom:s132ptBaseName(k),pr:S132PT_TREATPR}}
  else{const c=s132ptCheckUp(k);if(!c.ok)return false;ctx={k,pr:c.T.pr,fish:c.fish||null,T:c.T}}
  const fr=s132ptFrame(kind,ctx);if(!fr)return false;S132PT.ex={kind,k,fr,pick:null,res:null,t0:Date.now(),ctx};S132PT.v="ex";s132ptOpen(s132ptRender);return true}
function s132ptReport(fr,ok,ms){try{if(window.HZbr90&&HZbr90.ans)HZbr90.ans("s132pt:"+fr.fid,2,ok,"recent",fr.opts.length)}catch(_){}
  try{if(window.HZbus&&HZbus.emit)HZbus.emit("p122",{mod:"taller",pillar:"calle",ok,ms:ms==null?null:ms,chunk:fr.right,dialect:"costeno",said:false,kind:"recent"})}catch(_){}}
/* a pick: right or wrong, the purchase completes; a miss shows the recast */
function s132ptPick(i){const E=S132PT.ex;if(!E||E.pick!=null||!E.fr.opts[i])return null;const s=s132ptS(),ok=!!E.fr.opts[i].ok;E.pick=i;
  s132ptReport(E.fr,ok,E.t0?Date.now()-E.t0:null);s.fr.last[E.kind]=E.fr.fid;if(!ok)s.fr.miss[E.fr.fid]=(s.fr.miss[E.fr.fid]|0)+1;else if(s.fr.miss[E.fr.fid])s.fr.miss[E.fr.fid]--;
  E.res=E.kind==="pet"?s132ptDoTreat(E.k):s132ptDoUp(E.k);E.ok=ok;s.n++;try{ok?sfx.ok(1):sfx.tap()}catch(_){}try{if(E.res)sfx.cash()}catch(_){}
  s132ptSave();s132ptRerender();return ok}
function s132ptCancel(){const E=S132PT.ex;S132PT.ex=null;S132PT.v="tab";if(E){S132PT.tab=E.kind==="pet"?"pets":"items";S132PT.focus=E.k}s132ptOpen(s132ptRender)}

/* ---------- screens ---------- */
const s132ptHead=()=>`<div class="row s132pttop"><h1 class="pix" style="font-size:15px">🔧 El taller de Maestro Lucho${s132ptGl("Maestro Lucho's workshop, Getsemaní")}</h1><span class="cashpill">$${s132ptCash()}</span>`+
  `<button class="btn sm" type="button" data-s132pt="back" aria-label="Volver · back">◀ Volver ${s132ptChip("B")}${s132ptGl("Back")}</button></div>`;
const s132ptSay=(l,who)=>`<div class="win s132ptsay" role="note"><b>${s132ptEsc(who||"Maestro Lucho")}:</b> «${s132ptEsc(l[0])}»${s132ptGl(l[1])}</div>`;
const S132PT_TABS=[["pets","🐾 Mascotas","Pets"],["items","🧰 Objetos","Items"],["gear","⚔ Equipo","Gear"]];
function s132ptTabs(cur){return `<div class="s132pttabs" role="tablist" aria-label="El taller">${s132ptChip("LB")}`+S132PT_TABS.map(([k,es,en])=>
  `<button class="s132pttab${k===cur?" on":""}" type="button" role="tab" aria-selected="${k===cur}" aria-label="${s132ptEsc(es+" · "+en)}" data-s132pt="tab" data-s132v="${k}" data-pd130b="1">${es}</button>`).join("")+`${s132ptChip("RB")}</div>`}
const s132ptRoot=inner=>`<div class="stack s132pt hz-nogl" id="s132ptRoot">${inner}</div>`;
const s132ptBar=(a,b)=>`<span class="s132ptbar" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,Math.round(a/Math.max(1,b)*100)))}%"></i></span>`;
function s132ptPetCard(k){return s132ptExt("petCard",s132ptPetCard0(k),k)}
function s132ptPetCard0(k){const P=s132ptPets(),c=s132ptCur(k),lv=s132ptLv(k),nx=s132ptNext(k),now=s132ptText(k,lv),on=s132ptActive()===k,ck=s132ptCheckTreat(k),pts=s132ptPts(k);
  const nm=s132ptBaseName(k)+(lv>=5?" ✨":""),skin=!S132PT_BY[k]&&c;
  const nxt=nx?s132ptText(k,nx.lv):null;
  return `<div class="s132ptcard${on?" on":""}" data-s132k="${s132ptEsc(k)}"><div class="s132ptic" aria-hidden="true">${c?c.ic:"🐾"}</div><div class="s132ptct">`+
   `<b>${s132ptEsc(nm)}</b>${on?`<span class="s132ptchipon">Te acompaña${s132ptGl("With you")}</span>`:""}`+
   (skin?`<div class="s132ptsm">Aspecto ${s132ptEsc(s132ptCon("de",c.es))}${s132ptGl("A look of "+c.en)}</div>`:"")+
   `<div class="s132ptlv">❤ Cariño ${lv}/5 ${nx?s132ptBar(pts-nx.from,nx.at-nx.from)+` <span class="s132ptsm">${pts} / ${nx.at}</span>`:"· máximo"}</div>`+
   `<div><span class="s132ptk">Ahora:</span> ${s132ptEsc(now[0])}${s132ptGl("Now: "+now[1])}</div>`+
   (nxt?`<div class="s132ptnx"><span class="s132ptk">Cariño ${nx.lv}:</span> ${s132ptEsc(nxt[0])}${s132ptGl("Cariño "+nx.lv+": "+nxt[1])}</div>`:`<div class="s132ptnx">✨ Cariño máximo: lleva el ✨ en el nombre.${s132ptGl("Max Cariño: a ✨ next to its name.")}</div>`)+
   `<div class="s132ptbtns">`+(ck.max?"":`<button class="btn gold" type="button" data-s132pt="treat" data-s132v="${s132ptEsc(k)}" aria-label="Galleta de cariño para ${s132ptEsc(nm)}, $${S132PT_TREATPR}" ${ck.ok?"":"disabled"}>🍪 Galleta de cariño · $${S132PT_TREATPR} · +${s132ptExt("pts",S132PT_TREAT,k,"label")} ${s132ptChip("A")}${s132ptGl("Cookie: +"+s132ptExt("pts",S132PT_TREAT,k,"label")+" Cariño")}</button>`)+
   (on?"":`<button class="btn sm" type="button" data-s132pt="equip" data-s132v="${s132ptEsc(k)}" data-pd130b="1" aria-label="Llevar ${s132ptEsc(s132ptCon("a",nm))}">🐾 Llevar${s132ptGl("Bring along")}</button>`)+`</div>`+
   (!ck.ok&&!ck.max?`<div class="s132ptwhy">${s132ptEsc(ck.why[0])}${s132ptGl(ck.why[1])}</div>`:"")+`</div></div>`}
function s132ptPetsTab(){const p=s132ptPetsSt(),P=s132ptPets(),own=p&&P?p.own.filter((k,i,a)=>P[k]&&a.indexOf(k)===i):[];const on=s132ptActive();
  own.sort((a,b)=>(a===on?-1:0)-(b===on?-1:0));
  let h=s132ptSay(S132PT_LU.pets)+`<div class="win small s132ptrule">Cariño 1–5: cada pelea juntos +${S132PT_FIGHT}, cada galleta +${S132PT_TREAT}. Nunca baja.${s132ptGl("Cariño 1-5: each fight together +1, each cookie +3. It never goes down.")}</div>`;
  if(!own.length)return h+s132ptSay(S132PT_LU.nopet)+`<button class="btn wide" type="button" data-s132pt="aisle" aria-label="Ir al pasillo de mascotas">🐾 Ir al pasillo de mascotas ${s132ptChip("A")}${s132ptGl("Go to the pet aisle")}</button>`;
  return h+`<div class="s132ptgrid">${own.map(s132ptPetCard).join("")}</div>`+`<button class="btn sm" type="button" data-s132pt="aisle" data-pd130b="1" aria-label="Ir al pasillo de mascotas">🐾 Pasillo de mascotas${s132ptGl("Pet aisle: buy a new pet")}</button>`}
function s132ptItemCard(k){return s132ptExt("itemCard",s132ptItemCard0(k),k)}
function s132ptItemCard0(k){const I=S132PT_ITEMS[k],t=s132ptTier(k),c=s132ptCheckUp(k),T=t<3?I.tiers[t]:null,cur=t?I.tiers[t-1]:null,n=(st&&st.items?st.items[k]|0:0);
  return `<div class="s132ptcard" data-s132k="${k}"><div class="s132ptic" aria-hidden="true">${I.ic}</div><div class="s132ptct">`+
   `<b>${s132ptEsc(cur?cur.es:I.base[0])}</b> <span class="s132ptsm">x${n} · ${I.key} · nivel ${t}/3</span>`+
   `<div><span class="s132ptk">Ahora:</span> ${s132ptEsc(cur?cur.d[0]:I.base[1])}${s132ptGl("Now: "+(cur?cur.d[1]:I.base[2]))}</div>`+
   (T?`<div class="s132ptnx"><span class="s132ptk">${s132ptEsc(T.es)}:</span> ${s132ptEsc(T.d[0])}${s132ptGl(T.es+": "+T.d[1])}</div>`+
     `<div class="s132ptbtns"><button class="btn gold" type="button" data-s132pt="up" data-s132v="${k}" aria-label="Mejorar a ${s132ptEsc(T.es)}, $${T.pr}${T.fish?" y un pescado":""}" ${c.ok?"":"disabled"}>🔧 Mejorar · $${T.pr}${T.fish?" + 🐟":""} ${s132ptChip("A")}${s132ptGl("Upgrade: $"+T.pr+(T.fish?" + 1 spare fish":""))}</button></div>`+
     (c.ok?(T.fish&&c.fish?`<div class="s132ptsm">🐟 Se lleva uno repetido: ${s132ptEsc(c.fish.es)}.${s132ptGl("Takes a spare one: "+c.fish.en+".")}</div>`:""):`<div class="s132ptwhy">${s132ptEsc(c.why[0])}${s132ptGl(c.why[1])}</div>`)
    :`<div class="s132ptnx">✨ Al máximo.${s132ptGl("Fully upgraded.")}</div>`)+`</div></div>`}
function s132ptItemsTab(){return s132ptSay(S132PT_LU.items)+`<div class="s132ptgrid">${S132PT_IKEYS.map(s132ptItemCard).join("")}</div>`}
function s132ptGearTab(){let rows="";try{const eq=(st.gear&&st.gear.eq)||{},SL={weapon:["Arma","Weapon"],armor:["Chaqueta","Armor"],charm:["Amuleto","Charm"]};
  rows=Object.keys(SL).map(sl=>{const k=eq[sl];if(!k||typeof GEAR==="undefined"||!GEAR[k])return `<div class="s132ptrow">${SL[sl][0]}: —${s132ptGl(SL[sl][1]+": none")}</div>`;
    const lv=typeof gLv==="function"?gLv(k):1,nm=typeof gname==="function"?gname(k):GEAR[k].n,cost=lv<3&&typeof upCost==="function"?s132ptExt("upCost",upCost(k),k):0;
    return `<div class="s132ptrow">${SL[sl][0]}: <b>${s132ptEsc(nm)}</b> · Mk ${["I","II","III"][lv-1]||"I"}${lv<3?` · Mk ${["II","III"][lv-1]}: $${cost}`:" · máximo"}${s132ptGl(SL[sl][1]+(lv<3?": next upgrade $"+cost:": maxed"))}</div>`}).join("")}catch(_){}
  return s132ptSay(S132PT_LU.gear)+`<div class="win small">${rows}</div><button class="btn wide" type="button" data-s132pt="gear" aria-label="Ir a Equipo y estilo">🧰 Ir a Equipo y estilo ${s132ptChip("A")}${s132ptGl("Open Gear and style: Mk II and Mk III upgrades")}</button>`}
function s132ptExView(){const E=S132PT.ex;if(!E)return "";const fr=E.fr,done=E.pick!=null;const what=E.kind==="pet"?"🍪 Galleta de cariño "+s132ptCon("pa",s132ptBaseName(E.k)):"🔧 "+(E.ctx.T?E.ctx.T.es:"");
  let h=`<div class="win small s132ptwhat">${s132ptEsc(what)}${s132ptGl(E.kind==="pet"?"A Cariño cookie":"Upgrade")}</div>`+s132ptSay([fr.line,fr.en]);
  if(!done)return h+`<div class="s132ptk">Tú respondes:${s132ptGl("You answer:")}</div><div class="s132ptopts" role="group" aria-label="Respuestas">`+
    fr.opts.map((o,i)=>`<button class="btn wide s132ptopt" type="button" data-s132pt="opt" data-s132v="${i}" aria-label="${s132ptEsc(o.t)}">${s132ptEsc(o.t)}</button>`).join("")+`</div>`+
    s132ptHint([["DP","elige"],["A","responde"],["B","volver sin pagar"]]);
  const L=S132PT_LU,re=E.ok?L.ok[s132ptS().n%L.ok.length]:L.re(fr.right),dn=E.kind==="pet"?L.doneP:L.doneI;
  h+=`<div class="win s132ptres ${E.ok?"ok":"re"}">${E.ok?"✔":"↺"} «${s132ptEsc(fr.opts[E.pick].t)}»</div>`+s132ptSay(re)+s132ptSay(dn);
  if(E.res){if(E.kind==="pet"){const r=E.res;h+=`<div class="win small">❤ Cariño ${r.lv1}/5${r.lv1>r.lv0?" · ¡subió!":""}${s132ptGl(r.lv1>r.lv0?"Cariño up!":"Cariño +"+S132PT_TREAT)}</div>`}
    else h+=`<div class="win small">✔ ${s132ptEsc(S132PT_ITEMS[E.k].tiers[E.res.tier-1].es)}: ${s132ptEsc(S132PT_ITEMS[E.k].tiers[E.res.tier-1].d[0])}${s132ptGl(S132PT_ITEMS[E.k].tiers[E.res.tier-1].d[1])}</div>`}
  return h+`<button class="btn wide gold" type="button" data-s132pt="done" aria-label="Listo">Listo ${s132ptChip("A")}${s132ptGl("Done")}</button>`}
function s132ptRender(){const v=s132ptView();if(!v)return;let inner=s132ptExt("head",s132ptHead());
  if(S132PT.v==="ex"&&S132PT.ex)inner+=s132ptExView();
  else{S132PT.v="tab";const s=s132ptS(),hi=S132PT_LU.hi[s.visits%S132PT_LU.hi.length];inner+=s132ptSay(hi)+s132ptTabs(S132PT.tab)+
    (S132PT.tab==="items"?s132ptItemsTab():S132PT.tab==="gear"?s132ptGearTab():S132PT.tab==="pets"?s132ptPetsTab():(s132ptExt("tab",null,S132PT.tab)||s132ptPetsTab()))+
    s132ptHint([["DP","elige"],["A","compra"],["LB/RB","pestañas"],["B","volver"]])}
  v.innerHTML=s132ptRoot(inner);s132ptFocus()}
function s132ptRerender(){try{if(s132ptOnScr())s132ptRender()}catch(e){s132ptLog("render",e)}}
function s132ptFocus(){const v=s132ptView();setTimeout(()=>{try{if(!v||!v.querySelector)return;let e=null;
  if(S132PT.focus){e=v.querySelector('[data-s132k="'+S132PT.focus+'"] button:not([disabled])');S132PT.focus=null}
  e=e||v.querySelector(".s132ptopt,[data-s132pt=done],.s132ptcard button.gold:not([disabled]),[data-s132pt=aisle],[data-s132pt=gear]")||v.querySelector("[data-s132pt]");if(e&&e.focus)e.focus({preventScroll:false})}catch(_){}},40)}
/* open El taller; back = what Ⓑ / «Volver» returns to */
function s132ptOpenTaller(back,tab,focus){const s=s132ptS();s.visits++;s132ptSave();S132PT.back=typeof back==="function"?back:null;S132PT.tab=tab||S132PT.tab||"pets";S132PT.v="tab";S132PT.ex=null;S132PT.focus=focus||null;s132ptOpen(s132ptRender);return true}
function s132ptBack(){if(S132PT.v==="ex"&&S132PT.ex)return s132ptCancel();   /* before a reply: nothing paid; after it: back to the tab */
  const f=S132PT.back;S132PT.back=null;S132PT.v="tab";
  if(f){try{f();return}catch(_){}}try{openScreen(renderMenu)}catch(_){try{toWorld()}catch(__){}}}
/* the legacy shelves (pets or gear), through La Tienda when fx132shop is there */
function s132ptLegacy(tab){try{shopTab=tab}catch(_){}try{if(window.HZshop132&&typeof HZshop132.open==="function"){HZshop132.open(()=>s132ptOpenTaller(null,tab==="gear"?"gear":"pets"));
    const v=s132ptView(),b=v&&v.querySelector?v.querySelector('[data-s132a="legacy"]'):null;if(b&&b.click){b.click();return true}return true}}catch(_){}
  try{openScreen(renderShop)}catch(_){}return true}
function s132ptClick(e){const t=e&&e.target&&e.target.closest?e.target.closest("[data-s132pt]"):null;if(!t)return;const a=t.getAttribute("data-s132pt"),val=t.getAttribute("data-s132v");
  const inRoot=!!(t.closest&&t.closest("#s132ptRoot"));if(!inRoot&&a!=="aislet")return;if(t.disabled)return;e.preventDefault&&e.preventDefault();
  if(a==="back")return s132ptBack();
  if(a==="tab"){S132PT.tab=val;S132PT.v="tab";s132ptRender();const v=s132ptView();setTimeout(()=>{try{const x=v.querySelector('[data-s132pt=tab][data-s132v="'+val+'"]');if(x&&x.focus)x.focus()}catch(_){}},45);return}
  if(a==="treat")return s132ptStartEx("pet",val);
  if(a==="up")return s132ptStartEx("item",val);
  if(a==="equip"){try{if(typeof toggleEquip==="function"){if(s132ptActive()!==val)toggleEquip("p:"+val)}else{st.pets.on=val;s132ptSave()}}catch(_){}s132ptRender();return}
  if(a==="opt")return s132ptPick(+val);
  if(a==="done")return s132ptCancel();
  if(a==="aisle")return s132ptLegacy("pet");
  if(a==="gear")return s132ptLegacy("gear");
  if(a==="aislet"){S132PT.focus=val||null;return s132ptOpenTaller(()=>{try{openScreen(renderShop)}catch(_){}},"pets",val||null)}}
function s132ptKey(e){try{if(!s132ptOnScr()||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key;let used=false;
  if(k==="Escape"){s132ptBack();used=true}
  else if(S132PT.v==="ex"&&S132PT.ex&&S132PT.ex.pick==null&&k&&k.length===1){const j="abc123".indexOf(k.toLowerCase());if(j>=0&&S132PT.ex.fr.opts[j%3]){s132ptPick(j%3);used=true}}
  if(used){e.preventDefault&&e.preventDefault();e.stopImmediatePropagation&&e.stopImmediatePropagation()}}catch(_){}}

/* ---------- the pet aisle (legacy shelves), the locker, the hub button ---------- */
function s132ptAisle(){let tab=null;try{tab=shopTab}catch(_){}const v=s132ptView();if(tab!=="pet"||!v||!v.querySelectorAll)return;
  v.querySelectorAll("canvas[data-petp]").forEach(cv=>{const k=cv.getAttribute("data-petp"),card=cv.closest?cv.closest(".prod"):null;if(!card||card.__s132pt)return;card.__s132pt=1;
    const c=s132ptCur(k),own=s132ptOwned(k),lv=s132ptLv(k),t=s132ptText(k,lv),n=card.querySelector(".pn"),d=card.querySelector(".pd");
    if(n)n.textContent=s132ptBaseName(k)+(lv>=5?" ✨":"")+(own?" · ❤ "+lv+"/5":"");
    if(d)d.innerHTML=(S132PT_BY[k]?"":"Aspecto "+s132ptEsc(s132ptCon("de",c?c.es:""))+". ")+s132ptEsc(t[0])+s132ptGl(t[1]);
    card.querySelectorAll('[data-buy^="t:"]').forEach(x=>x.remove());
    if(own){const f=card.querySelector(".pf");if(f)f.insertAdjacentHTML("beforeend",`<button class="btn sm" type="button" data-s132pt="aislet" data-s132v="${s132ptEsc(k)}" data-pd130b="1" aria-label="Cariño en El taller">❤ Cariño${s132ptGl("In El taller")}</button>`)}});
  if(!v.querySelector("#s132ptAisle")){const g=v.querySelector(".shopgrid");const html=`<button class="btn wide hz-nogl" id="s132ptAisle" type="button" data-s132pt="aislet" data-s132v="" aria-label="El taller de Maestro Lucho: cariño y mejoras">🔧 El taller: Cariño y mejoras${s132ptGl("Maestro Lucho: pet Cariño and item upgrades")}</button>`;
    if(g&&g.insertAdjacentHTML)g.insertAdjacentHTML("beforebegin",html)}}
function s132ptLocker(){const v=s132ptView(),P=s132ptPets(),p=s132ptPetsSt();if(!v||!v.querySelectorAll||!P||!p)return;const names={};
  p.own.forEach(k=>{if(!P[k])return;let lv0=1;try{lv0=pLv(k)}catch(_){}names[String(P[k].n)+" Lv "+lv0]=k});
  v.querySelectorAll("b,div,span").forEach(e=>{if(e.children&&e.children.length)return;const k=names[(e.textContent||"").trim()];if(k)e.textContent=s132ptBaseName(k)+(s132ptLv(k)>=5?" ✨":"")+" · ❤ Cariño "+s132ptLv(k)+"/5"})}
function s132ptHub(){try{const h=document.getElementById("hub126");if(!h||document.getElementById("s132pthub"))return;const b=document.createElement("button");
  b.type="button";b.className="btn";b.id="s132pthub";b.setAttribute("aria-label","El taller: mejoras de mascotas y objetos");b.innerHTML=`🔧 El taller<span class="hz-gl">Upgrades: pets and items</span>`;
  b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();s132ptOpenTaller(()=>{try{openScreen(renderMenu)}catch(_){try{toWorld()}catch(__){}}},"pets")});h.appendChild(b)}catch(_){}}

/* ---------- style: 12 px minimum at 1280x800, 44 px targets, visible focus ---------- */
function s132ptCss(){try{if(document.getElementById("s132ptcss"))return;document.head.insertAdjacentHTML("beforeend",`<style id="s132ptcss">
.s132pt{font-size:14px}.s132pt .hz-gl,#s132pthub .hz-gl,#s132ptAisle .hz-gl,[data-s132pt=aislet] .hz-gl{display:block;font-size:12px!important;opacity:.82;font-weight:400}
.s132pt .btn,.s132pttab,.s132ptopt{min-height:44px}
.s132pttop{justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}
.s132pttabs{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.s132pttab{min-height:44px;padding:6px 12px;border-radius:8px;border:2px solid #8a6a3c;background:rgba(58,42,28,.92);color:#f3e6cc;font-size:14px;font-weight:700;cursor:pointer}
.s132pttab.on{border-color:#e9b23c;background:#e9b23c;color:#2a1700}
.s132ptgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px}
.s132ptcard{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border-radius:8px;border:2px solid #8a6a3c;background:rgba(58,42,28,.92);color:#f3e6cc;font-size:14px}
.s132ptcard.on{border-color:#e9b23c}.s132ptic{font-size:26px;width:34px;text-align:center;flex:none}.s132ptct{display:flex;flex-direction:column;gap:4px;min-width:0}
.s132ptk{font-weight:700;color:#e9b23c}.s132ptsm{font-size:13px;opacity:.9}.s132ptwhy{font-size:13px;color:#f3c98b}.s132ptnx{font-size:13px}
.s132ptlv{font-size:13px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.s132ptchipon{font-size:12px;color:#9fe3a0;margin-left:6px}
.s132ptbar{display:inline-block;width:90px;height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden}.s132ptbar i{display:block;height:100%;background:#ff7aa2}
.s132ptbtns{display:flex;gap:6px;flex-wrap:wrap;margin-top:2px}.s132ptsay{display:flex;flex-direction:column;gap:3px}.s132ptrow{padding:4px 0;font-size:14px}
.s132ptopts{display:flex;flex-direction:column;gap:6px}.s132ptopt{text-align:left;font-size:15px}
.s132ptres.ok{border:2px solid #6fcf73}.s132ptres.re{border:2px dashed #e9b23c}.s132ptwhat{font-weight:700}
.s132pt button:focus-visible,#s132pthub:focus-visible,[data-s132pt]:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.s132pthint{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;opacity:.9}
body:not([data-input=pad]) .s132ptpad{display:none!important}
</style>`)}catch(_){}}

/* ================= install: wrappers chained onto whatever is current ================= */
function s132ptInstall(){if(S132PT.inst)return;S132PT.inst=true;
  s132ptInstallPets();
  if(typeof fx==="function"&&!fx.__s132pt){const f=fx;fx=function(){const p=s132ptPetsSt();let o;const on=p?p.on:null;
      if(p&&on){p.on="";try{o=f.apply(this,arguments)}finally{p.on=on}}else o=f.apply(this,arguments);try{s132ptFxAdd(o)}catch(e){s132ptLog("fx",e)}return o};fx.__s132pt=1}else if(typeof fx!=="function")s132ptLog("fx missing");
  if(typeof answer==="function"&&!answer.__s132pt){const f=answer;answer=function(k){const b=s132ptBat();let pre=null;
      try{if(b&&b.phase==="q"&&Array.isArray(b.queue))pre={b,i:b.i,q:b.queue[b.i],blocked:b.blocked|0,combo:b.combo|0}}catch(_){}
      const r=f.apply(this,arguments);try{if(pre&&b.phase!=="q")s132ptAnswer(b,pre)}catch(e){s132ptLog("answer",e)}return r};answer.__s132pt=1}else if(typeof answer!=="function")s132ptLog("answer missing");
  if(typeof useItem==="function"&&!useItem.__s132pt){const f=useItem;useItem=function(k){const b=s132ptBat();let pre=null;
      try{pre={n:(st.items&&st.items[k])|0,qlen:b&&Array.isArray(b.queue)?b.queue.length:0}}catch(_){}
      const r=f.apply(this,arguments);try{if(pre&&b&&((st.items[k]|0)<pre.n))s132ptItemFx(k,b,pre)}catch(e){s132ptLog("useItem",e)}return r};useItem.__s132pt=1}else if(typeof useItem!=="function")s132ptLog("useItem missing");
  if(typeof renderBattle==="function"&&!renderBattle.__s132pt){const f=renderBattle;renderBattle=function(){const b=s132ptBat();try{s132ptPre(b)}catch(e){s132ptLog("pre",e)}
      const r=f.apply(this,arguments);try{s132ptPost(b)}catch(e){s132ptLog("post",e)}return r};renderBattle.__s132pt=1}
  if(typeof startBattle==="function"&&!startBattle.__s132pt){const f=startBattle;startBattle=function(){const r=f.apply(this,arguments);try{s132ptStart()}catch(e){s132ptLog("start",e)}return r};startBattle.__s132pt=1}
  if(typeof endBattle==="function"&&!endBattle.__s132pt){const f=endBattle;endBattle=function(){const b=s132ptBat();let pre=null;try{if(b&&b.active)pre={b,mode:b.mode}}catch(_){}
      const r=f.apply(this,arguments);try{s132ptEnd(pre)}catch(e){s132ptLog("end",e)}return r};endBattle.__s132pt=1}
  if(typeof toWorld==="function"&&!toWorld.__s132pt){const f=toWorld;toWorld=function(){S132PT.v="tab";S132PT.ex=null;const r=f.apply(this,arguments);try{s132ptWorld()}catch(e){s132ptLog("world",e)}return r};toWorld.__s132pt=1}
  if(typeof renderShop==="function"&&!renderShop.__s132pt){const f=renderShop;renderShop=function(){try{s132ptEnum();s132ptSync()}catch(_){}const r=f.apply(this,arguments);try{s132ptAisle()}catch(e){s132ptLog("aisle",e)}return r};renderShop.__s132pt=1}
  if(typeof renderLocker==="function"&&!renderLocker.__s132pt){const f=renderLocker;renderLocker=function(){try{s132ptSync()}catch(_){}const r=f.apply(this,arguments);try{s132ptLocker()}catch(e){s132ptLog("locker",e)}return r};renderLocker.__s132pt=1}
  /* pelícano: chain onto the F.par setter (fx132shop installs one; ours runs first, then theirs) */
  try{const F=window.HZpesca129_test;if(F&&F.F&&!F.F.__s132pt){const d=Object.getOwnPropertyDescriptor(F.F,"par");
      if(d&&d.set){Object.defineProperty(F.F,"par",{configurable:true,enumerable:true,get(){return d.get?d.get.call(this):undefined},set(p){let q=p;try{q=s132ptFishPar(p)}catch(_){}d.set.call(this,q)}})}
      else{let cur=d?d.value:undefined;Object.defineProperty(F.F,"par",{configurable:true,enumerable:true,get(){return cur},set(p){try{cur=s132ptFishPar(p)}catch(_){cur=p}}})}
      Object.defineProperty(F.F,"__s132pt",{value:1,enumerable:false})}else if(!F)s132ptLog("HZpesca129_test missing")}catch(e){s132ptLog("fish",e)}
  try{if(window.HZbus&&typeof HZbus.on==="function")HZbus.on("f129",s132ptGift);else s132ptLog("HZbus.on missing")}catch(_){}
  try{document.addEventListener("click",s132ptClick,false);addEventListener("keydown",s132ptKey,true)}catch(_){}
  try{const v=s132ptView();if(v&&typeof MutationObserver!=="undefined"){S132PT.obs=new MutationObserver(()=>{try{s132ptHub()}catch(_){}try{s132ptTalkTick()}catch(_){}});S132PT.obs.observe(v,{childList:true,subtree:true})}}catch(_){}
  s132ptCss();s132ptS()}
try{s132ptInstall()}catch(e){s132ptLog("install",e)}

/* ---------- API and test hook ---------- */
window.HZpets132={open:(tab,back)=>s132ptOpenTaller(back||null,tab||"pets"),state:()=>s132ptS(),roster:()=>S132PT_ROSTER.map(c=>({id:c.id,es:c.es,en:c.en,ab:c.ab,V:c.V.slice(),hook:S132PT_HOOK[c.ab]})),
  ability:k=>{const c=s132ptCur(k);return c?{id:c.id,ab:c.ab,lv:s132ptLv(k),v:s132ptVal(k),text:s132ptText(k)}:null},level:s132ptLv,points:s132ptPts,base:s132ptBaseOf,tier:s132ptTier,tierName:s132ptTierName};
window.HZpets132_test={S132PT,S132PT_TABS,S132PT_ROSTER,S132PT_BY,S132PT_AB,S132PT_HOOK,S132PT_Q,S132PT_OVR,S132PT_TPL,S132PT_TH,S132PT_ITEMS,S132PT_MAND,S132PT_LU,S132PT_DIR,
  consts:{S132PT_FIGHT,S132PT_TREAT,S132PT_TREATPR,S132PT_OLD,S132PT_OLDMAX,S132PT_CAP,S132PT_SLOW},
  s132ptS,s132ptPts,s132ptLv,s132ptLvOf,s132ptNext,s132ptAdd,s132ptCur,s132ptVal,s132ptText,s132ptAct,s132ptBaseOf,s132ptSync,s132ptEnum,s132ptInstallPets,s132ptFxAdd,
  s132ptB,s132ptWrong,s132ptCut,s132ptPre,s132ptPost,s132ptStart,s132ptAnswer,s132ptEnd,s132ptWorld,s132ptSniff,s132ptDir,s132ptFishPar,s132ptTalkTick,s132ptGift,s132ptEcoLine,
  s132ptFish,s132ptCheckUp,s132ptDoUp,s132ptCheckTreat,s132ptDoTreat,s132ptItemFx,s132ptFrames,s132ptFrame,s132ptStartEx,s132ptPick,s132ptCancel,s132ptBack,
  s132ptRender,s132ptRerender,s132ptExt,s132ptOpenTaller,s132ptPetsTab,s132ptItemsTab,s132ptGearTab,s132ptExView,s132ptAisle,s132ptLocker,s132ptHub,s132ptClick,s132ptNum,s132ptList,s132ptTierName,s132ptLegacy};
})();
