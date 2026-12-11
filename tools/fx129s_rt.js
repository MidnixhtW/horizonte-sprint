/* fx129s runtime (s129): 🎣 Pesca en el espigón + 🏺 La vitrina de Tía Tachi · fishing and Aunt Tachi's display case.
   Loaded by tools/fx129s.js before </body>, after fx128w, fx129p, fx129f and fx129b, so its wrappers are outermost.
   1. Fishing: stand on any walkable tile, face the sea («~», rows 54+ along the Bocagrande beach) and press Ⓐ. The marked spot is
      El espigón at (66,53), with a little sign drawn on the map. A gentle pad-only minigame:
        wait  - the float bobs; small fish can nibble (a twitch, no sound). Ⓐ too early: nothing lost (rare fish get spooked).
        bite  - the float dips, a plop sounds, «¡Picó!». Ⓐ inside a generous window (1.0-1.8 s by rarity, 2.2 s for your first 3 catches).
        reel  - 1-3 pulls: a needle sweeps a bar with no time limit; Ⓐ when it is in the green. Misses allowed by rarity; then it slips off.
      A fish CAN get away (allowed since 2026-12-11). Ⓑ reels in at any time with no loss. No timers outside the minigame.
   2. 15 catches (fish, a crab, a lobster and three pieces of beach junk) with Spanish names, an English sub-line, a Costeño quip and
      rarity. Róbalo, langosta and sábalo only bite at certain real hours (the game uses the real clock for day and night).
   3. La vitrina de Tía Tachi: the first catch of each kind can be donated (pesos once per kind), Tachi answers with a fast Costeño line,
      gifts at 5 / 10 / 15 (a bamboo rod: wider windows; fine bait: rare fish bite more; your photo in the case). Everything else sells.
   4. Learning: a known catch sometimes pops as a 2-option Spanish-only «¿Qué sacaste?» pick (+$5), reported as
      HZbr90.ans("s129:"+id, L, ok, "cold", 2) and HZbus "p122" {mod:"pesca",pillar:"reflejo"}. A rare bite plays the fish's line if
      VMAP has a recorded clip (pargo, mojarra); the vitrina labels teach the names. Text-only otherwise, never device TTS.
   Reached from the 🎮 Parche hub (HZparcheMods «La vitrina de Tía Tachi») and a 🎣 button in the Menu hub row (#hub126).
   Rules: no typing, no tiles, no mic, no timers outside the bite/reel window, Spanish-only options, pesos only from chance.
   Names start with s129. API: window.HZpesca129 (open, go, bite, state, spot, give). Test hook: window.HZpesca129_test. */
(function(){
"use strict";
if(window.HZpesca129)return;
const nowS=()=>(typeof performance!=="undefined"&&performance.now)?performance.now():Date.now();
const escS=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const vmS=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const hasS=t=>!!(t&&vmS()[String(t).trim()]);
const playS=t=>{if(!hasS(t)||!window.HZplaySeq)return false;try{return window.HZplaySeq([t])!==false}catch(_){return false}};
const glyphS=i=>window.HZPS?(i?"○":"✕"):(i?"Ⓑ":"Ⓐ");   /* plain text (the map's canvas hint) */
/* HTML: the pad layer's .hz-b chip while body[data-input=pad], the plain Ⓐ / Ⓑ otherwise */
const GLS={0:["A","a","✕"],1:["B","b","○"],DP:["✚","","✚"]};
const chipS=k=>{const g=GLS[k]||[k,"",k];return `<span class="hz-b ${g[1]} s129pad" aria-hidden="true">${window.HZPS?g[2]:g[0]}</span>`};
const gS=i=>`<span class="s129kb">${glyphS(i)}</span>${chipS(i)}`;
const hintS=parts=>`<div class="s129hint s129pad" aria-hidden="true">${parts.map(([k,es])=>`<span>${chipS(k)} ${escS(es)}</span>`).join("")}</div>`;
const todayS=()=>{try{if(typeof today==="function")return today()}catch(_){}return new Date().toISOString().slice(0,10)};
const hourS=()=>{try{if(typeof hourNow==="function")return hourNow()}catch(_){}const d=new Date();return d.getHours()+d.getMinutes()/60};
const saveS=()=>{try{save()}catch(_){}};
const toastS=t=>{try{toast(t)}catch(_){}};
const sndS=k=>{try{if(k==="plop"){if(typeof tone==="function"){tone(520,.05,"sine",.06);tone(300,.12,"sine",.05,.05)}return}
  if(k==="nib"){if(typeof tone==="function")tone(700,.03,"sine",.02);return}
  if(k==="cast"){if(typeof tone==="function"){tone(900,.04,"triangle",.03);tone(400,.08,"sine",.03,.08)}return}
  if(k==="miss"){if(typeof tone==="function")tone(200,.1,"triangle",.04);return}
  if(sfx&&typeof sfx[k]==="function")k==="ok"?sfx.ok(1):sfx[k]()}catch(_){}};

/* ---------- when things bite (real clock, as the map's own day/night) ---------- */
const WHEN={any:{test:()=>true,es:"A cualquier hora",en:"Any time"},
  late:{test:h=>h>=17||h<6,es:"De tarde y de noche",en:"Late afternoon and night"},
  night:{test:h=>h>=19||h<5,es:"De noche",en:"At night"},
  edge:{test:h=>(h>=5&&h<9)||(h>=17&&h<20),es:"Al amanecer y al atardecer",en:"At dawn and dusk"}};
/* rarity tiers: weight per cast, pesos for the first donation, bite window (ms), reel pulls, green zone (share of the bar),
   needle sweep (ms per pass), misses allowed while reeling, whether pressing before the bite spooks it */
const TIER={1:{es:"Común",en:"Common",wt:10,don:15,win:1800,pulls:1,zone:.42,per:1900,slack:99,spook:false,L:1},
  2:{es:"Poco común",en:"Uncommon",wt:6,don:25,win:1500,pulls:2,zone:.34,per:1600,slack:2,spook:false,L:1},
  3:{es:"Raro",en:"Rare",wt:2.5,don:45,win:1200,pulls:3,zone:.26,per:1350,slack:1,spook:true,L:2},
  4:{es:"Legendario",en:"Legendary",wt:2,don:100,win:1000,pulls:3,zone:.2,per:1150,slack:1,spook:true,L:3}};
const SAY_ROLE={es:"Un pescador del espigón",en:"A fisherman on the jetty"};
/* the 15 catches: id, Spanish name (with article), English, tier, kind, icon, when, sell price, quip [es,en], Tachi [es,en], clip */
const FISH=[
 {id:"mojarra",es:"la mojarra",en:"mojarra (small silver fish)",t:1,k:"pez",ic:"🐟",w:"any",p:8,
  q:["Ajá, con patacón y arroz con coco, eso es almuerzo.","With patacón and coconut rice, that's lunch."],
  ta:["¡Ay, una mojarrita! Esa la frito ya mismo con su limoncito y su patacón, ¿oíste? ¡No te me vayas!","Oh, a little mojarra! I'm frying it right now with lime and patacón, hear? Don't you go anywhere!"],
  hear:"Si vas a Bazurto, pide una mojarra frita con patacón. No te vas a arrepentir."},
 {id:"lebranche",es:"el lebranche",en:"mullet",t:1,k:"pez",ic:"🐟",w:"any",p:8,
  q:["En la Ciénaga de la Virgen saltan como locos.","In the Ciénaga de la Virgen they jump like crazy."],
  ta:["¡Lebranche! Antes la ciénaga estaba llenita de esos. Fritos, con bollo limpio… ¡qué tiempos, mijo!","Mullet! The lagoon used to be full of them. Fried, with bollo limpio… those were the days, honey!"]},
 {id:"chivo",es:"el chivo",en:"sea catfish",t:1,k:"pez",ic:"🐟",w:"any",p:7,
  q:["Cuidado con las espinas, que pican.","Careful with the spines, they sting."],
  ta:["¿Un chivo? ¡Ay, qué feo tan lindo! Ponlo ahí en la vitrina, que con esos bigotes se parece al señor de la tienda de la esquina.","A catfish? Oh, so ugly it's cute! Put it in the case, with those whiskers it looks like the guy from the corner shop."]},
 {id:"cangrejo",es:"el cangrejo",en:"crab",t:1,k:"pez",ic:"🦀",w:"any",p:9,
  q:["Se agarró del anzuelo y no lo quiere soltar.","It grabbed the hook and won't let go."],
  ta:["¡Un cangrejo! Eso es pa' arroz con cangrejo, ¿oíste? Pero está flaquito… ponlo en la vitrina mientras engorda.","A crab! That's for crab rice, hear? But it's skinny… put it in the case while it fattens up."]},
 {id:"chancleta",es:"una chancleta",en:"a flip-flop",t:1,k:"cosa",ic:"🩴",w:"any",p:1,
  q:["Alguien en Bocagrande anda cojeando ahorita.","Someone in Bocagrande is limping around right now."],
  ta:["¿Una chancleta? ¡Jajaja! ¿Y la otra? Tráeme la otra y te la cambio por un bollo de yuca.","A flip-flop? Hahaha! And the other one? Bring me the other one and I'll trade you a yuca bollo."]},
 {id:"coco",es:"un coco",en:"a coconut",t:1,k:"cosa",ic:"🥥",w:"any",p:4,
  q:["Alguien en la playa se quedó sin su coco frío.","Someone on the beach lost their cold coconut."],
  ta:["¡Un coco del mar! Eso no se bota: agua de coco pa' ti y arroz con coco pa' toda la familia.","A coconut from the sea! You don't waste that: coconut water for you and coconut rice for the whole family."]},
 {id:"jurel",es:"el jurel",en:"jack (fish)",t:2,k:"pez",ic:"🐟",w:"any",p:18,
  q:["¡Eche! Jala como si fuera un caballo.","Wow! It pulls like a horse."],
  ta:["¡Jurel! Ese pelea más que la vecina cuando le apagan el picó. ¡Te felicito, mijo!","A jack! That one fights harder than the neighbour when someone turns off the sound system. Congrats!"]},
 {id:"cojinua",es:"la cojinúa",en:"blue runner (fish)",t:2,k:"pez",ic:"🐟",w:"any",p:18,
  q:["Frita queda crocantica, crocantica.","Fried, it comes out super crispy."],
  ta:["¡Una cojinúa! Frita se te derrite en la boca, y con un juguito de corozo… ¡ay, no, qué rico!","A blue runner! Fried, it melts in your mouth, and with a little corozo juice… oh, so good!"]},
 {id:"sierra",es:"la sierra",en:"Spanish mackerel",t:2,k:"pez",ic:"🐟",w:"any",p:20,
  q:["Con esos dientes, mejor ni le metas la mano.","With those teeth, better keep your hand away."],
  ta:["¡Sierra! Pa' un sancocho… no, no, mejor un salpicón de sierra, como el de toda la vida. ¡Mira qué belleza!","Mackerel! For a sancocho… no, no, better a mackerel salpicón the classic kind. Look at that beauty!"]},
 {id:"robalo",es:"el róbalo",en:"snook",t:2,k:"pez",ic:"🐟",w:"late",p:22,
  q:["Sale cuando baja el sol. Paciencia, mi llave.","It comes out when the sun goes down. Patience, my friend."],
  ta:["¡Un róbalo! ¡Tú sí eres un duro! Eso no lo saca cualquier cachaco.","A snook! You're a real pro! Not just any cachaco (an inlander from the interior) pulls that out."]},
 {id:"pargo",es:"el pargo rojo",en:"red snapper",t:3,k:"pez",ic:"🐠",w:"any",p:35,
  q:["¡Eso es un pargo rojo, mi llave! Frito entero, con patacón y ensalada.","That's a red snapper, my friend! Fried whole, with patacón and salad."],
  ta:["¡Ave María purísima, un pargo rojo! Ya mismo le mando la foto a Rina, a Baye, a la vecina, a todo el mundo. ¡Esta noche hay fiesta!","Holy Mary, a red snapper! I'm sending the photo to Rina, Baye, the neighbour, everybody right now. Tonight there's a party!"],
  hear:"Hoy salió buena la pesca: pargo y mojarra."},
 {id:"barracuda",es:"la barracuda",en:"barracuda",t:3,k:"pez",ic:"🐟",w:"any",p:32,
  q:["Esa no se come, se respeta.","You don't eat that one, you respect it."],
  ta:["¿¡Una barracuda!? ¡Ay, no, no, no, con esos dientes! Ponla tú en la vitrina, que yo no la toco ni con un palo.","A barracuda?! Oh no, no, no, those teeth! You put it in the case, I won't touch it with a stick."]},
 {id:"langosta",es:"la langosta",en:"spiny lobster",t:3,k:"pez",ic:"🦞",w:"night",p:40,
  q:["De noche salen a caminar. ¡Qué suerte la tuya!","At night they come out walking. Lucky you!"],
  ta:["¡Langosta! Ajá, ¿y tú quién eres, el chef de un hotel de Bocagrande? ¡Qué lujo, mijo, qué lujo!","Lobster! So who are you, the chef at a Bocagrande hotel? What luxury, what luxury!"]},
 {id:"botella",es:"una botella con una postal",en:"a bottle with a postcard",t:3,k:"cosa",ic:"🍾",w:"any",p:30,
  q:["La postal dice: «Saludos desde Barú. Te extraño». ¿Quién la mandaría?","The postcard says: 'Greetings from Barú. I miss you.' Who could have sent it?"],
  ta:["¡Una postal en una botella! Ay, qué romántico. Déjamela aquí, que yo averiguo quién la mandó. ¡Yo me entero de todo!","A postcard in a bottle! How romantic. Leave it with me, I'll find out who sent it. I find out everything!"]},
 {id:"sabalo",es:"el sábalo",en:"tarpon",t:4,k:"pez",ic:"🐋",w:"edge",p:90,
  q:["El rey de la bahía. ¡Saltó como un cohete!","The king of the bay. It jumped like a rocket!"],
  ta:["¡No te creo! ¡Un sábalo! Mijo, en toda mi vida nadie me ha traído un sábalo. ¡Tú ya eres de aquí, de La Heroica!","I don't believe it! A tarpon! In my whole life nobody has ever brought me a tarpon. You're one of us now, from La Heroica!"]}
];
const BY={};FISH.forEach(f=>BY[f.id]=f);
const GIFT={
 5:{pay:100,ic:"🎋",es:"Caña de bambú",en:"Bamboo rod",fx:"La zona verde es más ancha y tienes más tiempo cuando pica.",fxen:"Wider green zone and more time when a fish bites.",
   ta:["¡Cinco ya! Toma, mijo, esta caña de bambú de las de antes, de las buenas. Con una así sacaban sábalos en la bahía. ¡Cuídamela!","Five already! Here, honey, an old-style bamboo rod, one of the good ones. With one like this they pulled tarpon out of the bay. Look after it for me!"]},
 10:{pay:200,ic:"🦐",es:"Carnada fina",en:"Fine bait",fx:"Los raros pican más.",fxen:"Rare catches bite more often.",
   ta:["¡Diez! Ajá, ya te ganaste mi secreto: carnada fina de camarón de Bazurto. No se lo digas a nadie, ¿oíste?","Ten! You've earned my secret: fine shrimp bait from Bazurto. Don't tell anyone, hear?"]},
 15:{pay:500,ic:"🖼️",es:"Tu foto en la vitrina",en:"Your photo in the case",fx:"Todo el barrio sabe quién pesca en esta familia.",fxen:"The whole barrio knows who fishes in this family.",
   ta:["¡Quince! ¡La vitrina está llenita! Te voy a poner en una foto al lado del sábalo, pa' que todo el barrio sepa quién es el pescador de esta familia.","Fifteen! The case is completely full! I'm putting your photo next to the tarpon so the whole barrio knows who this family's fisherman is."]}};
const MS=[5,10,15];
const TA_IDLE=["¡Ajá, mijo! Tráeme lo que saques del mar, que esta vitrina está muy solita.","Bring me whatever you pull out of the sea, this case is very lonely."];
const TA_DONE=["Todo lo que traes ya está en la vitrina. ¡Ve y pesca más, que el mar no se acaba!","Everything you've brought is already in the case. Go fish some more, the sea doesn't run out!"];

/* ---------- state: st.s129 ---------- */
function S(){if(typeof st==="undefined"||!st)return null;if(!st.s129||typeof st.s129!=="object")st.s129={};const s=st.s129;s.v=1;
  for(const k of ["got","don","bag","gift"])if(!s[k]||typeof s[k]!=="object")s[k]={};
  s.n=s.n|0;s.earn=s.earn|0;if(!s.quiz||typeof s.quiz!=="object")s.quiz={n:0,ok:0};return s}
const nDon=()=>{const s=S();return s?FISH.filter(f=>s.don[f.id]).length:0};
function cashS(n){n=Math.max(0,Math.round(n||0));if(!n)return 0;let c0=0;try{c0=st.cash||0}catch(_){}
  try{if(typeof gainCash==="function"){gainCash(n);const d=(st.cash||0)-c0;return d>0?d:n}}catch(_){}
  try{st.cash=(st.cash||0)+n;if(typeof updHud==="function")updHud()}catch(_){}return n}
const priceS=id=>{const f=BY[id];return f?Math.max(0,Math.round(f.p||0)):0};
const sellableS=id=>{const s=S();if(!s||!BY[id])return 0;return Math.max(0,(s.bag[id]|0)-(s.don[id]?0:1))};   /* the last one of an undonated kind stays for Tachi */
function sellS(id,n){const s=S();const k=Math.min(Math.max(0,n|0),sellableS(id));if(!s||k<=0)return 0;s.bag[id]=(s.bag[id]|0)-k;const paid=cashS(k*priceS(id));saveS();return paid}
function sellDupesS(){let t=0;FISH.forEach(f=>{const k=sellableS(f.id);if(k>0)t+=sellS(f.id,k)});return t}
function dupesValueS(){return FISH.reduce((a,f)=>a+sellableS(f.id)*priceS(f.id),0)}
function milestonesS(){const s=S(),n=nDon(),out=[];for(const m of MS)if(n>=m&&!s.gift[m]){s.gift[m]=todayS();const g=GIFT[m];out.push({m,g,pay:cashS(g.pay)})}return out}
function donateS(id){const s=S(),f=BY[id];if(!s||!f||s.don[id]||!((s.bag[id]|0)>0))return null;
  s.bag[id]=(s.bag[id]|0)-1;s.don[id]=todayS();const pay=cashS(TIER[f.t].don);s.earn+=pay;const ms=milestonesS();saveS();return {id,pay,ms}}
function landS(id){const s=S();if(!s||!BY[id])return false;s.n++;s.got[id]=(s.got[id]|0)+1;s.bag[id]=(s.bag[id]|0)+1;saveS();return s.got[id]===1}

/* ---------- catch table and minigame rules (pure) ---------- */
function weightS(f,h,s){if(!WHEN[f.w].test(h))return 0;s=s||S()||{got:{},gift:{}};let w=TIER[f.t].wt;
  if(!(s.got&&s.got[f.id]))w*=1.5;   /* a kind you have never caught bites a bit more: the collection keeps moving */
  if(s.gift&&s.gift[10]&&f.t>=3)w*=1.6;return w}
function poolS(h,s){return FISH.map(f=>({f,w:weightS(f,h,s)})).filter(x=>x.w>0)}
function pickS(h,r,s){const P=poolS(h,s),sum=P.reduce((a,x)=>a+x.w,0);let x=(r==null?Math.random():r)*sum;for(const p of P){x-=p.w;if(x<0)return p.f}return P[P.length-1].f}
function paramsS(f,s){s=s||S()||{n:0,gift:{}};const T=TIER[f.t],beg=(s.n|0)<3,rod=!!(s.gift&&s.gift[5]);
  return {beg,win:Math.max(beg?2200:0,Math.round(T.win*(rod?1.2:1))),pulls:beg?1:T.pulls,zone:Math.min(.6,T.zone+(rod?.06:0)+(beg?.1:0)),
    per:Math.round(T.per*(beg?1.15:1)),slack:beg?Infinity:T.slack,spook:!beg&&T.spook}}
const escapesS=(miss,par)=>miss>par.slack;
const ppS=x=>{x=((x%2)+2)%2;return x<1?x:2-x};   /* the needle sweeps 0 → 1 → 0 … */

/* ---------- the spot: El espigón in Bocagrande (verified against MAP at load, else the nearest beach tile over the sea) ---------- */
const SP={x:66,y:53,dir:"down",name:"El espigón"};
const isSea=(x,y)=>{try{return !!(MAP[y]&&MAP[y][x]==="~")}catch(_){return false}};
function walk(x,y){try{const t=MAP[y]&&MAP[y][x];return t!=null&&!(typeof solid==="function"?solid(t):"#BSCTFW~".includes(t))}catch(_){return false}}
function checkSpot(){try{if(typeof MAP==="undefined"||!MAP.length)return false;if(walk(SP.x,SP.y)&&isSea(SP.x,SP.y+1))return true;
  let best=null;for(let y=1;y<MAP.length-1;y++)for(let x=1;x<MAP[y].length-1;x++)if(walk(x,y)&&isSea(x,y+1)){const d=Math.abs(x-66)+Math.abs(y-53);if(!best||d<best.d)best={x,y,d}}
  if(best){SP.x=best.x;SP.y=best.y}return !!best}catch(_){return false}}
const DS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function waterAhead(){try{if(typeof P==="undefined"||!P)return null;const d=DS[P.dir];if(!d)return null;const fx=P.x+d[0],fy=P.y+d[1];
  if(!isSea(fx,fy))return null;try{if(typeof npcAt==="function"&&npcAt(fx,fy))return null}catch(_){}
  const bx=fx+d[0],by=fy+d[1];return {x:fx,y:fy,bob:isSea(bx,by)?{x:bx,y:by}:{x:fx,y:fy}}}catch(_){return null}}
function calmS(){try{if(typeof mode!=="undefined"&&mode!=="world")return false;if(typeof dlgOpen!=="undefined"&&dlgOpen)return false;return true}catch(_){return false}}
function w128busy(){try{const w=window.HZw128_test;return !!(w&&w.W128&&w.W128.inv)}catch(_){return false}}
function quietW128(){try{const w=window.HZw128_test;if(w&&w.W128)w.W128.nextTry=Math.max(w.W128.nextTry||0,nowS()+8000)}catch(_){}}

/* ---------- the minigame ---------- */
const F={ph:null,f:null,par:null,t0:0,biteAt:0,end:0,nib:[],tw:0,dip:0,pull:0,miss:0,zA:0,zB:1,tR:0,needle:0,hi:0,opts:null,res:null,msg:null,why:null,first:false,
  bob:null,el:null,quiz:null,qT:0,mv:{d:null,t:0},padPrev:[],bT:-1e9};
function cast(){if(F.ph)return false;const w=waterAhead();if(!w||!calmS()||w128busy())return false;const s=S();if(!s)return false;
  const f=pickS(hourS(),Math.random(),s),par=paramsS(f,s),t=nowS();
  Object.assign(F,{ph:"wait",f,par,t0:t,biteAt:t+1200+Math.random()*2800,nib:[],tw:0,dip:0,pull:0,miss:0,hi:0,opts:null,res:null,msg:null,why:null,first:false,bob:w.bob,quiz:null});
  if(f.t>=2){const k=f.t>=3?2:1;for(let i=0;i<k;i++)F.nib.push(t+500+Math.random()*Math.max(200,F.biteAt-t-800));F.nib.sort((a,b)=>a-b)}
  try{P.moving=false}catch(_){}quietW128();sndS("cast");cardS();return true}
function biteS(t){F.ph="bite";F.end=t+F.par.win;F.dip=t;F.msg=null;sndS("plop");try{navigator.vibrate&&navigator.vibrate(60)}catch(_){}
  if(F.f.t>=3&&F.f.hear)playS(F.f.hear);cardS()}
function zoneS(){const w=F.par.zone,a=.12+Math.random()*Math.max(0,.86-w-.12);F.zA=a;F.zB=a+w}
function reelS(t){F.ph="reel";F.pull=0;F.miss=0;F.tR=t;F.needle=0;zoneS();F.msg=null;cardS()}
function goneS(why){F.ph="gone";F.why=why;F.msg=null;sndS("miss");cardS()}
function landedS(){const s=S(),f=F.f,known=(s.got[f.id]|0)>0;F.first=landS(f.id);sndS("ok");
  if(known&&Math.random()<.5){quizS();return}showS()}
function quizS(){const s=S(),f=F.f;const pool=FISH.filter(x=>x.id!==f.id&&x.k===f.k);const met=pool.filter(x=>(s.got[x.id]|0)>0);
  const src=met.length?met:pool;const d=src[Math.floor(Math.random()*src.length)];if(!d){showS();return}
  F.quiz={opts:Math.random()<.5?[{t:f.es,ok:true},{t:d.es,ok:false}]:[{t:d.es,ok:false},{t:f.es,ok:true}],pick:null};F.ph="quiz";F.hi=0;F.qT=nowS();cardS()}
function quizPick(i){const Q=F.quiz;if(!Q||Q.pick!=null)return;const o=Q.opts[i];if(!o)return;Q.pick=i;const ok=!!o.ok,f=F.f,s=S(),ms=Math.round(nowS()-F.qT);
  s.quiz.n++;if(ok)s.quiz.ok++;
  try{if(window.HZbr90)HZbr90.ans("s129:"+f.id,TIER[f.t].L,ok,"cold",2)}catch(_){}
  try{if(window.HZbus)HZbus.emit("p122",{mod:"pesca",pillar:"reflejo",ok,ms,chunk:f.es,dialect:"costeno",said:false,kind:"cold"})}catch(_){}
  F.res={quiz:ok,bonus:ok?cashS(5):0};sndS(ok?"ok":"miss");saveS();showS()}
function optsS(){const s=S(),f=F.f,o=[];if(!s.don[f.id])o.push({a:"don",es:"🏺 Donar a la vitrina",en:"Donate to the display case"});
  if(sellableS(f.id)>0)o.push({a:"sell",es:"💰 Vender · $"+priceS(f.id),en:"Sell"});o.push({a:"bag",es:"🧺 A la cesta",en:"Keep in the basket"});return o}
function showS(){F.ph="show";F.opts=optsS();F.hi=0;cardS();if(F.first&&F.f.hear)setTimeout(()=>{if(F.ph==="show")playS(F.f.hear)},300)}
function actS(o){if(!o)return;const f=F.f;
  if(o.a==="don"){const r=donateS(f.id);if(!r){closeS();return}F.ph="tachi";F.res=Object.assign(F.res||{},{don:r});sndS("cash");cardS();return}
  if(o.a==="sell"){const p=sellS(f.id,1);closeS();toastS("💰 Vendiste "+f.es+": +$"+p+" · Sold");sndS("cash");return}
  closeS();toastS("🧺 "+f.es[0].toUpperCase()+f.es.slice(1)+" va a la cesta · Kept in your basket")}
function pressA(){const t=nowS();
  switch(F.ph){
    case "wait":if(F.par.spook){goneS("spook");return}
      F.msg=F.tw&&t-F.tw<1500?["Todavía no… solo está mordisqueando.","Not yet… it's only nibbling."]:["Todavía no ha picado. Paciencia.","Nothing has bitten yet. Patience."];cardS();return;
    case "bite":if(t<=F.end)reelS(t);else goneS("late");return;
    case "reel":{const x=ppS((t-F.tR)/F.par.per);F.needle=x;
      if(x>=F.zA&&x<=F.zB){F.pull++;sndS("hit");if(F.pull>=F.par.pulls){landedS();return}zoneS();F.tR=t;F.msg=["¡Bien! Otro jalón.","Nice! One more pull."];cardS();return}
      F.miss++;if(escapesS(F.miss,F.par)){goneS("slip");return}F.msg=["¡Uy, casi! Aguanta, aguanta.","Whoa, close! Hold on, hold on."];sndS("miss");cardS();return}
    case "quiz":quizPick(F.hi);return;
    case "show":actS(F.opts[F.hi]);return;
    case "tachi":closeS();return;
    case "gone":closeS();cast();return}}
function pressB(){switch(F.ph){
    case "wait":case "bite":case "reel":closeS();toastS("🎣 Recogiste la línea · You reeled in");return;
    case "quiz":F.quiz=null;showS();return;
    case "show":actS({a:"bag"});return;
    case "tachi":case "gone":closeS();return}}
function moveS(d){const t=nowS();if(F.mv.d===d&&t-F.mv.t<220)return;F.mv={d,t};
  const n=F.ph==="quiz"?2:F.ph==="show"?(F.opts||[]).length:0;if(!n)return;const step=d==="up"||d==="left"?-1:1;F.hi=(F.hi+step+n)%n;cardS()}
function closeS(){F.ph=null;F.quiz=null;F.opts=null;F.res=null;F.msg=null;try{if(F.el)F.el.remove()}catch(_){}F.el=null}
/* runs every map frame and every poll: timers of the bite and the reel needle; leaves quietly when the world stops being calm */
function stepS(t){if(!F.ph)return;if(!calmS()){closeS();return}quietW128();
  if(F.ph==="wait"){while(F.nib.length&&t>=F.nib[0]){F.nib.shift();F.tw=t;sndS("nib")}if(t>=F.biteAt)biteS(t);return}
  if(F.ph==="bite"){if(t>F.end)goneS("late");return}
  if(F.ph==="reel"){F.needle=ppS((t-F.tR)/F.par.per);needleS()}}

/* ---------- the card ---------- */
const GONE={late:["Se fue… ¡Otra vez será!","It got away… Next time!"],spook:["¡Muy pronto! Se espantó.","Too soon! It got scared off."],
  slip:["¡Se zafó! Ese era fuerte.","It slipped off! That one was strong."]};
const gl=t=>`<span class="s129en">${escS(t)}</span>`;
function cardS(){if(!F.ph)return;let el=F.el;if(!el||!el.isConnected&&el.isConnected!==undefined){el=document.createElement("div");el.id="s129card";el.className="s129card hz-nogl";
    F.el=el;document.body.appendChild(el)}
  const A=gS(0),B=gS(1),f=F.f,hd=`<div class="s129hd">🎣 Pescando${gl("Fishing")}</div>`;
  const msg=F.msg?`<div class="s129msg">${escS(F.msg[0])}${gl(F.msg[1])}</div>`:"";
  const btn=(a,es,en,on,lbl)=>`<button type="button" class="s129b${on?" on":""}" data-s129="${a}"${lbl?` aria-label="${escS(lbl)}"`:""}>${es}${en?gl(en):""}</button>`;
  let h="";el.setAttribute("role","group");el.setAttribute("aria-label","Pesca");el.setAttribute("aria-live","polite");
  if(F.ph==="wait")h=hd+`<div class="s129big">Espera la picada…${gl("Wait for the bite…")}</div>`+msg+
    `<div class="s129row">${btn("a",A+" cuando se hunda el corcho","when the float sinks")}${btn("b",B+" Recoger","Reel in",false,"Recoger · Close")}</div>`;
  else if(F.ph==="bite")h=hd+`<div class="s129big s129bite">${f.t>=3?"¡Picó algo grande! ¡Ahora!":"¡Picó! ¡Ahora!"}${gl(f.t>=3?"Something big bit! Now!":"A bite! Now!")}</div>`+
    `<div class="s129row">${btn("a",A+" ¡Jala!","Pull!",true)}</div>`;
  else if(F.ph==="reel")h=hd+`<div class="s129big">¡Jala! · Jalón ${F.pull+1} de ${F.par.pulls}${gl("Pull! · Pull "+(F.pull+1)+" of "+F.par.pulls)}</div>`+
    `<div class="s129track" aria-hidden="true"><i class="s129zone" style="left:${(F.zA*100).toFixed(1)}%;width:${((F.zB-F.zA)*100).toFixed(1)}%"></i><i class="s129needle" style="left:${(F.needle*100).toFixed(1)}%"></i></div>`+
    msg+`<div class="s129row">${btn("a",A+" cuando la aguja esté en lo verde","when the needle is in the green")}${btn("b",B+" Soltar","Let go",false,"Soltar · Close")}</div>`+
    (F.par.slack<99&&!F.par.beg?`<div class="s129small">${"🧵".repeat(Math.max(0,F.par.slack+1-F.miss))} línea${gl("line strength")}</div>`:"");
  else if(F.ph==="quiz")h=hd+`<div class="s129ic">${f.ic}</div><div class="s129big">¿Qué sacaste?${gl("What did you catch?")}</div>`+
    `<div class="s129opts">${F.quiz.opts.map((o,i)=>`<button type="button" class="s129o${i===F.hi?" on":""}" data-s129="o${i}" lang="es"><span class="k">${i+1}</span>${escS(o.t)}</button>`).join("")}</div>`+
    `<div class="s129small"><span class="s129pad">${chipS("DP")} · </span>${A} escoger · ${B} saltar${gl("pick · skip")}</div>`;
  else if(F.ph==="show"){const T=TIER[f.t],r=F.res||{};
    h=hd+(F.first?`<div class="s129new">¡Nuevo!${gl("New!")}</div>`:"")+
      (r.quiz!=null?`<div class="s129small">${r.quiz?"✅ ¡Eso es! +$"+r.bonus:"Casi. Es "+escS(f.es)+"."}${gl(r.quiz?"That's it!":"Close. It's "+f.en+".")}</div>`:"")+
      `<div class="s129ic">${f.ic}</div><div class="s129name" lang="es">${escS(f.es)}${hasS(f.hear)?` <button type="button" class="s129b s129sm" data-s129="play" aria-label="Escuchar · Listen">🔊</button>`:""}</div>`+
      `<span class="s129en">${escS(f.en)}</span><div class="s129chip">${T.es}${gl(T.en)}</div>`+
      `<div class="s129quip"><b>${SAY_ROLE.es}:</b> <span lang="es">«${escS(f.q[0])}»</span>${gl(f.q[1])}</div>`+
      `<div class="s129row">${F.opts.map((o,i)=>btn("o"+i,(i===F.hi?A+" ":"")+o.es,o.en,i===F.hi)).join("")}</div>`+
      `<div class="s129small"><span class="s129pad">${chipS("DP")} elegir · </span>${B} a la cesta${gl("keep in the basket")}</div>`}
  else if(F.ph==="tachi"){const d=(F.res&&F.res.don)||{pay:0,ms:[]};
    h=`<div class="s129hd">🏺 La vitrina de Tía Tachi${gl("Aunt Tachi's display case")}</div>`+
      `<div class="s129msg">🗣 Tía Tachi, rapidísimo:${gl("Aunt Tachi, a mile a minute:")}</div>`+
      `<div class="s129say" lang="es">«${escS(f.ta[0])}»${gl(f.ta[1])}</div><div class="s129pay">+$${d.pay}</div>`+
      d.ms.map(m=>`<div class="s129gift"><b>🎁 ${m.g.ic} ${escS(m.g.es)}</b> · +$${m.pay}${gl(m.g.en)}<div class="s129say" lang="es">«${escS(m.g.ta[0])}»${gl(m.g.ta[1])}</div>`+
        `<div class="s129small">${escS(m.g.fx)}${gl(m.g.fxen)}</div></div>`).join("")+
      `<div class="s129small">Vitrina: ${nDon()}/${FISH.length}</div><div class="s129row">${btn("a",A+" Seguir","Continue",true)}</div>`}
  else if(F.ph==="gone"){const g=GONE[F.why]||GONE.late;
    h=hd+`<div class="s129big">${escS(g[0])}${gl(g[1])}</div><div class="s129small">No pasa nada: lanza otra vez cuando quieras.${gl("No harm done: cast again whenever you like.")}</div>`+
      `<div class="s129row">${btn("a",A+" Lanzar otra vez","Cast again",true)}${btn("b",B+" Ya","Done",false,"Ya · Close")}</div>`}
  el.innerHTML=h;
  /* every action is its own <button> (no click target on the card itself); Ⓑ from the pad layer's ✕/Close search and from padS land once */
  try{if(el.querySelectorAll)el.querySelectorAll("button[data-s129]").forEach(b=>b.onclick=()=>{try{b.blur()}catch(_){}const a=b.getAttribute("data-s129");
    if(a==="a")pressA();else if(a==="b"){if(nowS()-F.bT>200)pressB()}else if(a==="play")playS(F.f&&F.f.hear);else if(/^o\d$/.test(a)){F.hi=+a.slice(1);pressA()}})}catch(_){}}
function needleS(){try{const n=F.el&&F.el.querySelector?F.el.querySelector(".s129needle"):null;if(n)n.style.left=(F.needle*100).toFixed(1)+"%"}catch(_){}}

/* ---------- map drawing (the HZmap112 frame hook): spot sign, line and float, 🎣 hint when you face the sea ---------- */
function drawS(cx,camX,camY,s,t,T){if(!cx)return;const W=cx.canvas?cx.canvas.width:1e9,H=cx.canvas?cx.canvas.height:1e9;
  {const px=((SP.x-1)*T-camX)*s,py=(SP.y*T-camY)*s;if(px>-T*s&&px<W&&py>-T*s&&py<H){const r=(a,b,c,d,col)=>{cx.fillStyle=col;cx.fillRect(px+a*s,py+b*s,c*s,d*s)};
    r(7,7,2,9,"#6B4A2B");r(2,1,12,7,"#8D6E63");r(2,1,12,1,"#A1887F");r(2,7,12,1,"#5D4037");r(4,4,6,2,"#4FC3F7");r(10,3,2,4,"#4FC3F7");r(5,4,1,1,"#1A1300")}}
  if(typeof P==="undefined"||!P)return;const vx=((P.x+(P.fx||0))*T-camX)*s,vy=((P.y+(P.fy||0))*T-camY)*s;
  if(F.ph&&F.bob&&F.ph!=="gone"&&F.ph!=="tachi"){const d=DS[P.dir]||[0,1];const tip=[vx+(8+d[0]*9)*s,vy+(7+d[1]*7)*s];
    let bx=(F.bob.x*T-camX+8)*s,by=(F.bob.y*T-camY+8)*s;
    if(F.ph==="reel"||F.ph==="show"||F.ph==="quiz"){const k=F.ph==="reel"?Math.min(.85,(F.pull+.5)/(F.par.pulls+1)):.95;bx+=(tip[0]-bx)*k;by+=(tip[1]-by)*k}
    else{by+=Math.sin(t/420)*1.2*s;if(F.tw&&t-F.tw<260)by+=1.5*s;if(F.ph==="bite")by+=3*s}
    cx.save();cx.strokeStyle="rgba(255,255,255,.85)";cx.lineWidth=Math.max(1,s/2);cx.beginPath();cx.moveTo(tip[0],tip[1]);
    cx.quadraticCurveTo((tip[0]+bx)/2,Math.max(tip[1],by)+4*s,bx,by);cx.stroke();
    if(F.ph==="wait"||F.ph==="bite"){cx.fillStyle="#E53935";cx.beginPath();cx.arc(bx,by-1*s,2.6*s,Math.PI,0);cx.fill();cx.fillStyle="#FAFAFA";cx.beginPath();cx.arc(bx,by-1*s,2.6*s,0,Math.PI);cx.fill()}
    if(F.ph==="bite"){const k=((t-F.dip)%600)/600;cx.strokeStyle=`rgba(255,255,255,${(1-k).toFixed(2)})`;cx.beginPath();cx.ellipse(bx,by+1*s,(3+k*7)*s,(1.2+k*2.5)*s,0,0,7);cx.stroke();
      cx.fillStyle="#FFC93C";cx.font=`bold ${Math.max(14,Math.round(9*s))}px sans-serif`;cx.textAlign="center";cx.fillText("!",bx,by-8*s+Math.sin(t/90)*s)}
    if(F.ph==="show"||F.ph==="quiz"){cx.font=`${Math.max(14,Math.round(9*s))}px sans-serif`;cx.textAlign="center";cx.fillText(F.f.ic,bx,by+3*s)}
    cx.restore();return}
  if(!F.ph&&!P.moving&&calmS()&&waterAhead()){const txt="🎣 "+glyphS(0);cx.save();cx.font=`${Math.max(12,Math.round(7*s))}px sans-serif`;cx.textAlign="center";
    const w=cx.measureText?cx.measureText(txt).width+8*s:30*s,x=vx+8*s,y=vy-6*s+Math.sin(t/300)*s;cx.fillStyle="rgba(42,29,20,.88)";cx.fillRect(x-w/2,y-9*s,w,11*s);
    cx.fillStyle="#f3e6cc";cx.fillText(txt,x,y);cx.restore()}}

/* ---------- 🏺 La vitrina screen ---------- */
const VS={sel:null,say:null};
function viewS(){try{if(typeof view!=="undefined"&&view)return view}catch(_){}return document.getElementById("view")}
function whenS(f){return WHEN[f.w]}
function renderV(){const s=S(),v=viewS();if(!s||!v)return;const n=nDon();if(!VS.sel||!BY[VS.sel])VS.sel=FISH[0].id;const f=BY[VS.sel];
  const anyDon=FISH.some(x=>!s.don[x.id]&&(s.bag[x.id]|0)>0);
  const say=VS.say||(n>=FISH.length?GIFT[15].ta:anyDon||!n?TA_IDLE:TA_DONE);
  /* «s129goldf» on the chosen cell steers the pad layer's first focus (it prefers a class containing «gold») */
  const cell=x=>{const k=(s.got[x.id]|0)>0,d=!!s.don[x.id],b=s.bag[x.id]|0;const st_=d?"🏺":k?"🧺":"❔";
    return `<button type="button" class="s129cell${x.id===VS.sel?" on s129goldf":""}${k?"":" unk"}" data-s129c="${x.id}" aria-label="${escS(k?x.es:"¿?")} · ${d?"en la vitrina":k?"en tu cesta: "+b:"sin descubrir"}">`+
      `<span class="ic">${x.ic}</span><span class="nm" lang="es">${escS(k?x.es:"¿?")}</span><span class="stt">${st_}${!d&&k&&b>0?" ¡Dónalo!":""}</span></button>`};
  const det=detV(f,s);
  const dv=dupesValueS();
  v.innerHTML=`<div class="stack e108 s129v hz-nogl" id="s129v">
   <div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🏺 La vitrina de Tía Tachi${gl("Aunt Tachi's display case")}</h1><button class="btn sm" id="s129back" type="button" aria-label="Volver · Back">Volver ${chipS(1)}</button></div>
   <div class="win stack">
    <div class="s129say"><b>Tía Tachi:</b> <span lang="es">«${escS(say[0])}»</span>${gl(say[1])}</div>
    <div class="s129prog"><b>Donados: ${n}/${FISH.length}</b>${gl("Donated")}<span class="s129ms">${MS.map(m=>`<span class="s129chip${s.gift[m]?" got":""}">🎁 ${m}${s.gift[m]?" "+GIFT[m].ic:""}</span>`).join(" ")}</span>
      <span class="s129small">💰 La vitrina te ha dado $${s.earn}${gl("The case has paid you")}</span></div>
    <div class="s129grid">${FISH.map(cell).join("")}</div>
    ${hintS([["DP","elige"],[0,"ver"],[1,"volver"]])}
    <div class="s129det">${det}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-s129a="go">📍 Ir al espigón${gl("Go to the jetty")}</button>
      ${dv>0?`<button type="button" class="btn" data-s129a="dupes">💰 Vender los repetidos · $${dv}${gl("Sell duplicates")}</button>`:""}</div>
    <div class="s129small">🏺 en la vitrina · 🧺 en tu cesta · ❔ sin descubrir${gl("in the case · in your basket · not found yet")}</div>
    ${MS.filter(m=>s.gift[m]).map(m=>`<div class="s129small">🎁 ${GIFT[m].ic} ${escS(GIFT[m].es)}: ${escS(GIFT[m].fx)}${gl(GIFT[m].en+": "+GIFT[m].fxen)}</div>`).join("")}
   </div></div>`;
  const bk=v.querySelector("#s129back");if(bk)bk.onclick=()=>{VS.say=null;try{toWorld()}catch(_){}};
  wireV(v)}
/* the detail panel of the chosen kind */
function detV(f,s){const known=(s.got[f.id]|0)>0,T=TIER[f.t],wn=whenS(f);
  return known?
    `<div class="s129dic">${f.ic}</div><div class="stack" style="gap:4px;min-width:0"><div class="s129name" lang="es">${escS(f.es)}${hasS(f.hear)?` <button type="button" class="btn sm" data-s129a="play" aria-label="Escuchar · Listen">🔊</button>`:""}</div>${gl(f.en)}
      <div class="s129meta"><span class="s129chip">${T.es}${gl(T.en)}</span> <span class="s129chip">🕒 ${wn.es}${gl(wn.en)}</span> <span class="s129chip">🧺 ${s.bag[f.id]|0} en la cesta${gl("in your basket")}</span></div>
      <div class="s129quip"><b>${SAY_ROLE.es}:</b> <span lang="es">«${escS(f.q[0])}»</span>${gl(f.q[1])}</div>
      <div class="row" style="gap:8px;flex-wrap:wrap">${s.don[f.id]?`<span class="s129small">🏺 Ya está en la vitrina${gl("Already in the case")}</span>`:(s.bag[f.id]|0)>0?`<button type="button" class="btn gold" data-s129a="don">🏺 Donar a la vitrina · +$${TIER[f.t].don}${gl("Donate to the display case")}</button>`:`<span class="s129small">Pesca otro para la vitrina.${gl("Catch another one for the case.")}</span>`}
      ${sellableS(f.id)>0?`<button type="button" class="btn" data-s129a="sell">💰 Vender uno · $${priceS(f.id)}${gl("Sell one")}</button>`:""}</div></div>`:
    `<div class="s129dic unk">${f.ic}</div><div class="stack" style="gap:4px"><div class="s129name">¿?</div><div>Todavía no lo has sacado del mar.${gl("You haven't pulled it out of the sea yet.")}</div>
      <div class="s129meta"><span class="s129chip">${T.es}${gl(T.en)}</span> <span class="s129chip">🕒 ${wn.es}${gl(wn.en)}</span></div></div>`}
function wireV(v){v.querySelectorAll("[data-s129c]").forEach(b=>b.onclick=()=>pickV(b.getAttribute("data-s129c")));
  v.querySelectorAll("[data-s129a]").forEach(b=>b.onclick=()=>actV(b.getAttribute("data-s129a")))}
/* choosing a cell redraws only the detail panel, so the pad's focus ring stays on the grid while you browse */
function pickV(id){if(!BY[id])return;VS.sel=id;const v=viewS(),s=S(),det=v&&v.querySelector?v.querySelector(".s129det"):null;
  if(!det||!s||!v.querySelectorAll){renderV();focusV('[data-s129c="'+id+'"]');return}
  det.innerHTML=detV(BY[id],s);v.querySelectorAll("[data-s129c]").forEach(c=>{const on=c.getAttribute("data-s129c")===id;c.classList.toggle("on",on);c.classList.toggle("s129goldf",on)});wireV(v)}
function focusV(sel){try{setTimeout(()=>{const v=viewS(),e=v&&v.querySelector(sel);if(e&&e.focus)e.focus()},0)}catch(_){}}
function actV(a){const s=S(),f=BY[VS.sel];if(!s||!f)return;
  if(a==="play"){playS(f.hear);return}
  if(a==="don"){const r=donateS(f.id);if(r){VS.say=r.ms.length?r.ms[r.ms.length-1].g.ta:f.ta;sndS("cash");toastS("🏺 +$"+r.pay+(r.ms.length?" · 🎁 "+r.ms.map(m=>m.g.es).join(", "):""))}renderV();focusV('[data-s129c="'+f.id+'"]');return}
  if(a==="sell"){const p=sellS(f.id,1);if(p)toastS("💰 +$"+p+" · Sold");sndS("cash");renderV();focusV('[data-s129c="'+f.id+'"]');return}
  if(a==="dupes"){const p=sellDupesS();if(p)toastS("💰 Vendiste lo repetido: +$"+p+" · Sold duplicates");sndS("cash");renderV();focusV("[data-s129a]");return}
  if(a==="go"){VS.say=null;try{st.nav={s129:1};if(typeof navRefresh==="function")navRefresh()}catch(_){}try{toWorld()}catch(_){}toastS("📍 El espigón, en la playa de Bocagrande · The jetty on Bocagrande beach");return}}
function openV(id){if(F.ph)closeS();if(id&&BY[id])VS.sel=id;VS.say=null;try{openScreen(renderV)}catch(_){return}
  focusV(VS.sel?'[data-s129c="'+VS.sel+'"]':"[data-s129c]")}

/* ---------- debug helpers ---------- */
function goS(){try{checkSpot();P.x=SP.x;P.y=SP.y;P.dir=SP.dir;P.fx=0;P.fy=0;P.moving=false;st.pos={x:SP.x,y:SP.y,dir:SP.dir};
  try{if(typeof placePet==="function")placePet()}catch(_){}saveS();if(typeof mode!=="undefined"&&mode!=="world")toWorld();return {x:SP.x,y:SP.y}}catch(e){return null}}
function forceBite(){if(!F.ph){if(!waterAhead())goS();if(!cast())return false}if(F.ph!=="wait")return false;F.nib=[];biteS(nowS());return true}
function giveS(id,n){const s=S();if(!s||!BY[id])return false;n=Math.max(1,n|0);for(let i=0;i<n;i++)landS(id);return true}

/* ---------- wiring ---------- */
function padS(){try{requestAnimationFrame(padS)}catch(_){return}
  try{const t=nowS();stepS(t);const p=window.HZpadM;const pr=i=>!!(p&&p.buttons&&p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5));
    const b=pr(1),was=!!F.padPrev[1];F.padPrev[1]=b;if(b&&!was&&F.ph){F.bT=t;pressB()}}catch(_){}}
function keyS(e){const k=e.key;
  if(F.ph){if(k==="Escape"||k==="Backspace"){if(e.isTrusted===false&&nowS()-F.bT<200){}else pressB();e.preventDefault();e.stopImmediatePropagation();return}
    if(F.ph==="quiz"&&/^[12]$/.test(k)){quizPick(+k-1);e.preventDefault();e.stopImmediatePropagation();return}return}
  try{if(k==="Escape"&&typeof mode!=="undefined"&&mode==="screen"&&document.getElementById("s129v")){e.preventDefault();e.stopImmediatePropagation();VS.say=null;toWorld()}}catch(_){}}
function hubS(){try{const h=document.getElementById("hub126");if(!h||document.getElementById("s129hub"))return;const b=document.createElement("button");
  b.type="button";b.className="btn";b.id="s129hub";b.innerHTML=`🎣 La vitrina<span class="hz-gl">Fishing and display case</span>`;
  b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();openV()});h.appendChild(b)}catch(_){}}
function install(){
  {const m0=window.HZmap112;window.HZmap112=function(cx,camX,camY,s,t,T){if(m0)try{m0.apply(this,arguments)}catch(_){}try{stepS(nowS());drawS(cx,camX,camY,s,t,T)}catch(_){}}}
  /* Ⓐ (pad, Enter, Space, Z, tap on the map centre) all call interact(): facing the sea it casts; while fishing it is the minigame's button */
  if(typeof interact==="function"&&!interact.__s129){const f=interact;interact=function(){
      if(F.ph){if(!calmS()){closeS();return f.apply(this,arguments)}pressA();return}
      try{if(!w128busy()&&calmS()&&waterAhead()&&cast())return}catch(e){console.warn("s129",e)}
      return f.apply(this,arguments)};interact.__s129=1}
  /* while fishing the d-pad / stick / arrows never walk: they move the highlight on the catch card */
  if(typeof tryMove==="function"&&!tryMove.__s129){const f=tryMove;tryMove=function(d){if(F.ph){moveS(d);return}return f.apply(this,arguments)};tryMove.__s129=1}
  /* the nav arrow (📍 Ir al espigón) */
  if(typeof navTarget==="function"&&!navTarget.__s129){const f=navTarget;navTarget=function(go){if(go&&go.s129)return{x:SP.x,y:SP.y,name:SP.name};return f.apply(this,arguments)};navTarget.__s129=1}
  try{addEventListener("keydown",keyS,true)}catch(_){}
  try{requestAnimationFrame(padS)}catch(_){}
  try{const v=viewS();if(v&&typeof MutationObserver!=="undefined")new MutationObserver(hubS).observe(v,{childList:true,subtree:true})}catch(_){}
  checkSpot()}
function cssS(){if(document.getElementById("s129css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="s129css">
#s129card{position:fixed;left:50%;bottom:calc(76px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(92vw,440px);z-index:46;isolation:isolate;
 background:rgba(42,29,20,.96);color:#f3e6cc;border:2px solid #4FC3F7;border-radius:8px;padding:10px 12px;font:14px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.35)}
.s129en{display:block;font-size:12px!important;opacity:.82;font-weight:400}
.s129hd{font-weight:700;color:#4FC3F7;font-size:13px;margin-bottom:4px}.s129hd .s129en{display:inline;margin-left:6px}
.s129big{font-size:18px;font-weight:700;margin:4px 0}.s129bite{color:#FFC93C;font-size:22px}
.s129msg{font-size:14px;margin-top:4px}.s129small{font-size:13px;margin-top:6px}
.s129row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.s129b{min-height:44px;min-width:44px;padding:6px 12px;font-size:14px;border-radius:6px;border:2px solid #8a6a3c;background:#3a2a1c;color:#f3e6cc;cursor:pointer;text-align:left}
.s129b.s129sm{min-height:44px;padding:2px 8px;vertical-align:middle}
body:not([data-input=pad]) .s129pad{display:none!important}body[data-input=pad] .s129kb{display:none!important}
body[data-input=pad] .s129o .k{display:none}
.s129hint{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:13px;opacity:.9;margin-top:6px}.s129hint span{display:inline-flex;gap:4px;align-items:center}
.s129v .hz-b{margin-left:4px}
.s129b.on,.s129o.on{border-color:#FFC93C;outline:3px solid #FFC93C;outline-offset:1px}
.s129b:focus-visible,.s129o:focus-visible,.s129cell:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
.s129opts{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.s129o{min-height:44px;text-align:left;padding:8px 10px;font-size:16px;border-radius:6px;border:2px solid #8a6a3c;background:#3a2a1c;color:#f3e6cc;cursor:pointer}
.s129o .k{display:inline-block;min-width:1.4em;color:#FFC93C;font-weight:700}
.s129track{position:relative;height:22px;margin:8px 0 4px;border:2px solid #8a6a3c;border-radius:4px;background:#1f160f;overflow:hidden}
.s129zone{position:absolute;top:0;bottom:0;background:#43A047}.s129needle{position:absolute;top:-2px;bottom:-2px;width:4px;margin-left:-2px;background:#FFC93C;box-shadow:0 0 0 1px #1A1300}
.s129ic{font-size:44px;line-height:1.1;text-align:center}.s129name{font-size:26px;font-weight:700;line-height:1.15}
.s129new{display:inline-block;font-size:13px;font-weight:700;color:#1A1300;background:#FFC93C;border-radius:10px;padding:1px 8px}.s129new .s129en{display:inline;margin-left:4px}
.s129chip{display:inline-block;font-size:12px;border:1px solid currentColor;border-radius:10px;padding:1px 8px;margin-top:4px}.s129chip .s129en{display:inline;margin-left:4px}
.s129chip.got{background:#FFC93C;color:#1A1300}
.s129quip{font-size:14px;margin-top:6px}.s129say{font-size:15px;margin-top:4px}.s129pay{font-size:18px;font-weight:700;color:#FFC93C;margin-top:4px}
.s129gift{margin-top:8px;padding-top:6px;border-top:1px dashed currentColor;font-size:14px}
.s129v .s129grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.s129cell{min-height:72px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;border-radius:6px;border:2px solid #8a6a3c;background:rgba(58,42,28,.55);color:inherit;cursor:pointer}
.s129cell .ic{font-size:26px;line-height:1}.s129cell .nm{font-size:12px;text-align:center;line-height:1.15}.s129cell .stt{font-size:12px}
.s129cell.unk .ic,.s129dic.unk{filter:brightness(0) opacity(.45)}
.s129cell.on{border-color:#FFC93C;box-shadow:0 0 0 2px #FFC93C inset}
.s129v .s129det{display:flex;gap:12px;align-items:flex-start;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:8px}
.s129dic{font-size:52px;line-height:1}.s129meta{display:flex;gap:6px;flex-wrap:wrap}
.s129prog{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:14px}.s129prog>.s129en{display:inline}
.s129v .s129en{font-size:12px!important}
@media (max-width:520px){.s129v .s129grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
</style>`)}

try{cssS()}catch(_){}
try{install()}catch(e){console.warn("s129",e)}
window.HZparcheMods=window.HZparcheMods||[];
window.HZparcheMods.push({id:"s129pesca",icon:"🎣",es:"La vitrina de Tía Tachi",en:"Fishing at El espigón and Aunt Tachi's display case",rank:0,available:()=>true,
  badge:()=>{try{const s=S(),n=nDon(),k=s?FISH.filter(f=>!s.don[f.id]&&(s.bag[f.id]|0)>0).length:0;return n+"/"+FISH.length+(k?" · 🏺 "+k+" pa' donar":"")}catch(_){return ""}},
  open:()=>openV()});
window.HZpesca129={open:openV,go:goS,bite:forceBite,state:()=>S(),spot:()=>({x:SP.x,y:SP.y,dir:SP.dir}),give:giveS,fish:()=>FISH.map(f=>({id:f.id,es:f.es,en:f.en,tier:f.t}))};
window.HZpesca129_test={F,FISH,BY,TIER,WHEN,GIFT,MS,SP,VS,S,nDon,cashS,priceS,sellableS,sellS,sellDupesS,dupesValueS,donateS,landS,milestonesS,weightS,poolS,pickS,paramsS,escapesS,ppS,
  waterAhead,checkSpot,cast,biteS,reelS,pressA,pressB,moveS,stepS,quizS,quizPick,closeS,renderV,actV,openV,drawS,goS,forceBite,giveS,keyS,hubS};
})();
