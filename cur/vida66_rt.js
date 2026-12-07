/* ---------- 66. Vida: un día en Cartagena es el juego (2026-12-01) ----------
   The user: "I want to play like Tomodachi Life, The Sims, Pokémon... not take a test with pixels moving."
   Vida is now the default way to play. You live with Emily's family in Manga, one day at a time:
   - Morning: someone in the family asks you for something (recorded voice). You go to the market, the beach kiosk or
     the church and get exactly what they asked for. Understanding them IS the game. Pick the wrong thing and the
     vendor just says so and you look again. No scores, no XP, no hearts lost.
   - Afternoon: two people invite you out (the beach with Fredo, dominoes with Baye...). Pick one and spend time with
     them: real conversations in their recorded voices. Answer something that doesn't fit and they laugh and ask again.
   - Evening: tell Emily about your day, say good night, see what you lived today, sleep. Next day.
   - Words come back on later days inside new errands and conversations (spaced, never quizzed).
   The HUD is calm: day, time of day, where you're headed, money. No level plaques, XP, streaks, rings or legend.
   Popups only open right after you press something; timers can't throw screens, quizzes or toasts at you.
   Everything else (lessons, drills, battles, stats, settings) is optional in Menú › El Gimnasio. Modo clásico turns
   Vida off. */
if(!st.v66)st.v66={on:true,day:1,ph:0,er:null,inv:null,arr:false,mday:0,tk:{},last:{},today:{did:[],w:[]},diary:[],en:false};
const V66=st.v66;
const vOn66=()=>!!(st.v66&&st.v66.on);
window.HZvida=vOn66;
let gym66=false,own66=0,conf66=0;
const mine66=fn=>{own66++;try{return fn()}finally{own66--}};
const stamp66=()=>{conf66=performance.now()};
addEventListener("pointerdown",stamp66,true);addEventListener("click",stamp66,true);
addEventListener("keydown",e=>{if(/^(Enter| |z|Z|x|X|n|N|m|M|Escape|Backspace)$/.test(e.key))stamp66()},true);
(function gp66(){try{const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];ps.forEach(p=>p.buttons.forEach((b,i)=>{if(b.pressed&&i<12)stamp66()}))}catch(e){}requestAnimationFrame(gp66)})();
const fresh66=()=>own66>0||performance.now()-conf66<2500;
const calm66=()=>vOn66()&&V66.arr&&!gym66;
const voiced66=t=>{try{return !!VMAP[String(t||"").trim()]}catch(e){return false}};

/* ---------- people, places, things ---------- */
const PP66={
 rina:{n:"Rina",em:"👩🏽",thx:"¡Gracias, mijo! Usted es un amor.",no:"¡Jajaja! ¿Cómo así, mijo? Le pregunto otra vez.",inv:"Mijo, ¿me ayuda en la cocina?",go:"casa",out:"🍳 Cocinaste con Rina"},
 tachi:{n:"Tía Tachi",em:"👵🏽",thx:"¡Ay, gracias, mijo! Que Dios me lo bendiga.",no:"¡Ay, mijo! Eso no fue lo que le pregunté.",inv:"Mijo, acompáñeme a la iglesia un ratico.",go:"ct_parroquia",out:"⛪ Acompañaste a Tachi a la iglesia"},
 baye:{n:"Baye",em:"👨🏽",thx:"¡Eso, mijo! Gracias.",no:"Jajaja, no, mijo. Escucha bien.",inv:"Mijo, ¿jugamos dominó en el patio?",go:"casa",out:"🎲 Jugaste dominó con Baye"},
 fredo:{n:"Fredo",em:"🧑🏽",thx:"¡Gracias, cuñao! Eres un duro.",no:"¡Jajaja! ¿Qué dijiste, cuñao? Otra vez.",inv:"¿Vamos a la playa, cuñao? Hace un calor tremendo.",go:"ct_kiosco",out:"🏖️ Fuiste a la playa con Fredo"},
 tari:{n:"Tari",em:"🧔🏽",thx:"¡Gracias, cuñado! Te debo una.",no:"Jajaja, no te entendí, cuñado. Otra vez.",inv:"Cuñado, ¿vamos a ver el atardecer en la Torre del Reloj?",go:"ct_torre",out:"🌅 Viste el atardecer con Tari"},
 emily:{n:"Emily",em:"👩🏻",thx:"¡Gracias, mi amor! Eres el mejor.",no:"Jajaja, amor, ¿qué? Te pregunto otra vez.",inv:"Amor, ¿caminamos por Getsemaní?",go:"ct_trinidad",out:"🎨 Caminaste por Getsemaní con Emily"}};
const NPC66={rina:"rina",lee:"tachi",okafor:"baye",torres:"fredo",tari:"tari",boone:"emily"};
const SPOT66={rina:[9,38],boone:[13,38],okafor:[7,37],torres:[16,38],lee:[5,38],tari:[15,36]};
const PL66={
 market:{b:"ct_bazurto",n:"Mercado de Bazurto",who:"Doña Mechi",em:"🛒",hi:"¡A la orden, mi amor! ¿Qué le provoca?",no:"Ay no, mi vida, eso no fue lo que le pidieron.",ok:"Listo, aquí tiene. ¡Que le vaya bien!",cat:["pan","leche","huevos","queso","arroz","coco","azúcar","pescado","plátanos","tomates","aguacate","mango","piña","cebolla","café"]},
 kiosco:{b:"ct_kiosco",n:"Kiosco de la playa",who:"Santi",em:"🏖️",hi:"¡Qué más, hermano! ¿Qué te doy?",no:"No, hermano, eso no. Piénsalo bien.",ok:"¡Listo! Aquí tienes. ¡Disfruta la playa!",cat:["agua de coco","arepa de huevo","jugo de mango","hielo","gaseosa","cerveza","helado","patacón"]},
 iglesia:{b:"ct_parroquia",n:"La parroquia",who:"Padre Elías",em:"⛪",hi:"Buenas, hijo. ¿En qué le puedo ayudar?",no:"Mmm, no, eso no es. Mire otra vez.",ok:"Aquí tiene. Saludos a la familia.",cat:["llaves","vela","rosario","libro","gorra","sombrilla","flores"]}};
const EM66={pan:"🥖",leche:"🥛",huevos:"🥚",queso:"🧀",arroz:"🍚",coco:"🥥",azúcar:"🍬",pescado:"🐟",plátanos:"🍌",tomates:"🍅",aguacate:"🥑",mango:"🥭",piña:"🍍",cebolla:"🧅",café:"☕",
 "agua de coco":"🥥","arepa de huevo":"🫓","jugo de mango":"🧃",hielo:"🧊",gaseosa:"🥤",cerveza:"🍺",helado:"🍦",patacón:"🍘",llaves:"🔑",vela:"🕯️",rosario:"📿",libro:"📖",gorra:"🧢",sombrilla:"☂️",flores:"💐",cocadas:"🍪"};
const ER66=[
 {id:"pan",g:"rina",t:"Mijo, ¿me hace un favor? Vaya al mercado y tráigame pan y leche.",p:"market",it:["pan","leche"]},
 {id:"cocadas",g:"tachi",t:"Mijo, lléveles estas cocadas a la vecina. Hoy está de cumpleaños.",deliver:"ct_vecina",it:["cocadas"]},
 {id:"coco",g:"baye",t:"Mijo, cómprame un agua de coco bien fría en la playa.",p:"kiosco",it:["agua de coco"]},
 {id:"llaves",g:"fredo",t:"Cuñao, se me quedaron las llaves en la iglesia. ¿Me las traes?",p:"iglesia",it:["llaves"]},
 {id:"arroz",g:"rina",t:"Hoy hacemos arroz con coco. Tráigame arroz, coco y azúcar, por favor.",p:"market",it:["arroz","coco","azúcar"]},
 {id:"arepas",g:"tari",t:"Cuñado, tráeme dos arepas de huevo de la playa. ¡Tengo un hambre!",p:"kiosco",it:["arepa de huevo"]},
 {id:"huevos",g:"rina",t:"Mijo, se acabaron los huevos. ¿Me trae huevos y queso?",p:"market",it:["huevos","queso"]},
 {id:"vela",g:"tachi",t:"Mijo, tráigame una vela de la iglesia, por favor.",p:"iglesia",it:["vela"]},
 {id:"pescado",g:"baye",t:"Mijo, tráeme pescado fresco del mercado para el almuerzo.",p:"market",it:["pescado"]},
 {id:"hielo",g:"fredo",t:"Cuñao, compra hielo y gaseosa en la playa, que viene gente.",p:"kiosco",it:["hielo","gaseosa"]},
 {id:"platanos",g:"rina",t:"Mijo, tráigame plátanos y tomates. Voy a hacer patacones.",p:"market",it:["plátanos","tomates"]},
 {id:"jugo",g:"emily",t:"Amor, ¿me traes un jugo de mango de la playa?",p:"kiosco",it:["jugo de mango"]}];
const ME66={ok:"Gracias, muy amable.",morning:"¡Muy bien, gracias a Dios!",ya:"Sí, claro. ¡Ya voy!",vamos:"¡De una! Vamos.",
 day:["¡Muy bien! Tu familia es muy linda.","Bien, pero estoy cansado. Caminé mucho.","¡Súper! Hoy entendí mucho más.","Me encantó el día. ¡Qué calor!"]};
const EMI66={arr:"¡Llegamos, mi amor! Esta es la casa de mi familia.",q:"¿Cómo te fue hoy, mi amor?",ok:"¡Qué bueno, mi amor! Me alegra mucho.",night:"Buenas noches, mi amor. Mañana hay más."};
const RI66={night:"Buenas noches, mijo. Que descanse.",morning:"¡Buenos días, mijo! ¿Cómo amaneció?"};
const VEC66="¡Ay, qué cocadas tan ricas! Dígale a Tachi que muchas gracias.";
const EN66={
 "Mijo, ¿me hace un favor? Vaya al mercado y tráigame pan y leche.":"Son, would you do me a favor? Go to the market and bring me bread and milk.",
 "Hoy hacemos arroz con coco. Tráigame arroz, coco y azúcar, por favor.":"Today we're making coconut rice. Bring me rice, coconut and sugar, please.",
 "Mijo, se acabaron los huevos. ¿Me trae huevos y queso?":"Son, we're out of eggs. Will you bring me eggs and cheese?",
 "Mijo, tráigame plátanos y tomates. Voy a hacer patacones.":"Son, bring me plantains and tomatoes. I'm going to make patacones.",
 "¡Gracias, mijo! Usted es un amor.":"Thank you, son! You're a sweetheart.",
 "¡Jajaja! ¿Cómo así, mijo? Le pregunto otra vez.":"Hahaha! What do you mean, son? I'll ask you again.",
 "Mijo, ¿me ayuda en la cocina?":"Son, will you help me in the kitchen?",
 "Buenas noches, mijo. Que descanse.":"Good night, son. Rest well.",
 "¡Buenos días, mijo! ¿Cómo amaneció?":"Good morning, son! How did you wake up?",
 "Mijo, lléveles estas cocadas a la vecina. Hoy está de cumpleaños.":"Son, take these coconut sweets to the neighbor. It's her birthday today.",
 "Mijo, tráigame una vela de la iglesia, por favor.":"Son, bring me a candle from the church, please.",
 "¡Ay, gracias, mijo! Que Dios me lo bendiga.":"Oh, thank you, son! God bless you.",
 "¡Ay, mijo! Eso no fue lo que le pregunté.":"Oh, son! That's not what I asked you.",
 "Mijo, acompáñeme a la iglesia un ratico.":"Son, come with me to the church for a little while.",
 "Mijo, cómprame un agua de coco bien fría en la playa.":"Son, buy me a nice cold coconut water at the beach.",
 "Mijo, tráeme pescado fresco del mercado para el almuerzo.":"Son, bring me fresh fish from the market for lunch.",
 "¡Eso, mijo! Gracias.":"That's it, son! Thanks.",
 "Jajaja, no, mijo. Escucha bien.":"Hahaha, no, son. Listen closely.",
 "Mijo, ¿jugamos dominó en el patio?":"Son, shall we play dominoes on the patio?",
 "Cuñao, se me quedaron las llaves en la iglesia. ¿Me las traes?":"Bro, I left my keys at the church. Can you bring them to me?",
 "Cuñao, compra hielo y gaseosa en la playa, que viene gente.":"Bro, buy ice and soda at the beach, people are coming over.",
 "¡Gracias, cuñao! Eres un duro.":"Thanks, bro! You're the best.",
 "¡Jajaja! ¿Qué dijiste, cuñao? Otra vez.":"Hahaha! What did you say, bro? Again.",
 "¿Vamos a la playa, cuñao? Hace un calor tremendo.":"Shall we go to the beach, bro? It's crazy hot.",
 "Cuñado, tráeme dos arepas de huevo de la playa. ¡Tengo un hambre!":"Bro, bring me two egg arepas from the beach. I'm starving!",
 "¡Gracias, cuñado! Te debo una.":"Thanks, bro! I owe you one.",
 "Jajaja, no te entendí, cuñado. Otra vez.":"Hahaha, I didn't get you, bro. Again.",
 "Cuñado, ¿vamos a ver el atardecer en la Torre del Reloj?":"Bro, shall we watch the sunset at the Clock Tower?",
 "Amor, ¿me traes un jugo de mango de la playa?":"Love, will you bring me a mango juice from the beach?",
 "¡Gracias, mi amor! Eres el mejor.":"Thank you, my love! You're the best.",
 "Jajaja, amor, ¿qué? Te pregunto otra vez.":"Hahaha, love, what? I'll ask you again.",
 "Amor, ¿caminamos por Getsemaní?":"Love, shall we walk around Getsemaní?",
 "¡Llegamos, mi amor! Esta es la casa de mi familia.":"We're here, my love! This is my family's house.",
 "¿Cómo te fue hoy, mi amor?":"How did today go, my love?",
 "¡Qué bueno, mi amor! Me alegra mucho.":"That's great, my love! I'm so happy.",
 "Buenas noches, mi amor. Mañana hay más.":"Good night, my love. More tomorrow.",
 "¡A la orden, mi amor! ¿Qué le provoca?":"At your service, dear! What would you like?",
 "Ay no, mi vida, eso no fue lo que le pidieron.":"Oh no, dear, that's not what they asked you for.",
 "Listo, aquí tiene. ¡Que le vaya bien!":"All set, here you go. Take care!",
 "¡Qué más, hermano! ¿Qué te doy?":"What's up, brother! What can I get you?",
 "No, hermano, eso no. Piénsalo bien.":"No, brother, not that. Think it over.",
 "¡Listo! Aquí tienes. ¡Disfruta la playa!":"Done! Here you go. Enjoy the beach!",
 "Buenas, hijo. ¿En qué le puedo ayudar?":"Hello, son. How can I help you?",
 "Mmm, no, eso no es. Mire otra vez.":"Hmm, no, that's not it. Look again.",
 "Aquí tiene. Saludos a la familia.":"Here you go. Say hi to the family.",
 "¡Ay, qué cocadas tan ricas! Dígale a Tachi que muchas gracias.":"Oh, what delicious coconut sweets! Tell Tachi thank you so much.",
 "¡Bienvenido, mijo! Siga, siga.":"Welcome, son! Come in, come in.",
 "Mucho gusto. Emily nos ha hablado mucho de usted.":"Nice to meet you. Emily has told us so much about you.",
 "Mucho gusto, señora Rina. Gracias por recibirme.":"Nice to meet you, Mrs. Rina. Thank you for having me.",
 "Gracias, muy amable.":"Thanks, very kind.","¡Muy bien, gracias a Dios!":"Very well, thank God!","Sí, claro. ¡Ya voy!":"Sure. I'm on my way!","¡De una! Vamos.":"Let's do it! Let's go.",
 "¡Muy bien! Tu familia es muy linda.":"Great! Your family is lovely.","Bien, pero estoy cansado. Caminé mucho.":"Good, but I'm tired. I walked a lot.",
 "¡Súper! Hoy entendí mucho más.":"Awesome! I understood a lot more today.","Me encantó el día. ¡Qué calor!":"I loved the day. So hot!"};
const en66=t=>EN66[t]||(()=>{try{return window.HZGL&&HZGL.line?HZGL.line(t)||"":""}catch(e){return""}})();
const showEn66=()=>V66.en||V66.day<=5;
const bn66=id=>{const b=BUILD.find(x=>x.id===id);return b?b.n:id};
const curErr66=()=>V66.er&&ER66.find(x=>x.id===V66.er.id);

/* ---------- calm HUD ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="vida66">
body.vida66 #hzTop,body.vida66 #lvLegend,body.vida66 #world .hud .hudl,body.vida66 #world .hud #hRing,body.vida66 #world .hud #hHot,body.vida66 #world .hud #hzWH,body.vida66 #world .hud #hIn50,body.vida66 #world .hud #hudOrd,body.vida66 #world .hud #tpBtn{display:none!important}
#v66bar{display:none}
body.vida66 #v66bar{display:flex;flex:1 1 auto;align-items:center;gap:12px;font:600 17px system-ui,sans-serif;color:var(--ink,#f1f5f9);min-width:0;white-space:nowrap;overflow:hidden}
body.vida66 #v66bar .t{color:var(--gold,#ffd166)}
body.vida66 #v66bar .g{overflow:hidden;text-overflow:ellipsis}
.v66{max-width:880px;margin:0 auto}
.v66 .v66card{background:var(--panel2,#1c2747);border:2px solid var(--line,#3d4f7e);border-radius:10px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}
.v66 .v66who{font-weight:700;color:var(--gold,#ffd166);font-size:17px}
.v66 .v66line{font-size:23px;line-height:1.35}
.v66 .v66en{font-size:16px;opacity:.72}
.v66 .v66note{font-size:17px;color:#ffb4c2}
.v66 .v66pics{display:flex;gap:14px;flex-wrap:wrap}
.v66 .v66pic{display:flex;flex-direction:column;align-items:center;font-size:16px}
.v66 .v66pic b{font-size:46px;line-height:1.1}
.v66 .v66opts{display:flex;flex-direction:column;gap:10px}
.v66 .v66opt{font-size:20px;text-transform:none!important;text-align:left;padding:14px 18px;min-height:56px;line-height:1.3}
.v66 .v66opt small{display:block;font-size:15px;opacity:.7;margin-top:2px}
.v66 .v66grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.v66 .v66item{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px;text-transform:none!important;font-size:18px;min-height:100px}
.v66 .v66item b{font-size:44px;line-height:1}
.v66 .v66item.got{border-color:var(--good,#3fb950)!important;opacity:.65}
.v66 .shake{animation:v66sh .35s}
@keyframes v66sh{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.v66 .v66place{font:700 15px "Press Start 2P",monospace;color:var(--gold,#ffd166);line-height:1.5}
.v66 .v66tools{display:flex;gap:8px;flex-wrap:wrap}
.v66 .v66heart{color:#ff6b8a;font-size:19px;letter-spacing:2px}
.v66 .v66big{font:700 30px "Press Start 2P",monospace;text-align:center;color:var(--gold,#ffd166);padding:40px 0}
.v66 .btn.v66opt,.v66 .btn.v66item,.v66 .btn.wide{font-family:system-ui,-apple-system,"Segoe UI",sans-serif!important;font-weight:600!important;letter-spacing:0!important;text-transform:none!important}
.v66 .btn.v66opt{font-size:20px!important}.v66 .btn.wide{font-size:19px!important;min-height:52px}.v66 .btn.v66item{font-size:18px!important}
.v66 .v66chip{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:2px solid var(--line,#3d4f7e);border-radius:8px;font-size:18px;margin:3px}
</style>`);
const PHN66=["☀️ Mañana","🌤️ Tarde","🌇 Atardecer"];
function goal66(){if(!V66.arr)return null;const e=curErr66();
  if(V66.mday!==V66.day||!e)return{txt:"🏠 En casa te esperan",go:{b:"ct_casa"}};
  if(V66.er.st==="ask")return{txt:"🏠 "+PP66[e.g].n+" te necesita",go:{b:"ct_casa"}};
  if(V66.er.st==="go"){if(e.deliver)return{txt:"🍪 Donde la vecina",go:{npc:e.deliver}};const P=PL66[e.p];return{txt:P.em+" "+P.n+" · "+e.it.map(x=>EM66[x]+" "+x).join(", "),go:{b:P.b}}}
  if(V66.er.st==="back")return{txt:"🏠 Vuelve donde "+PP66[e.g].n,go:{b:"ct_casa"}};
  if(V66.ph===1){if(!V66.inv)return{txt:"🏠 Planes para la tarde",go:{b:"ct_casa"}};const I=PP66[V66.inv];return I.go==="casa"?{txt:"🏠 "+I.n+" te espera en casa",go:{b:"ct_casa"}}:{txt:I.em+" "+bn66(I.go)+" con "+I.n,go:{b:I.go}}}
  if(V66.ph===2)return{txt:"🏠 Vuelve a casa · Emily te espera",go:{b:"ct_casa"}};
  return{txt:"🏠 En casa",go:{b:"ct_casa"}}}
function hud66(){try{const on=vOn66()&&V66.arr;document.body.classList.toggle("vida66",on);const hud=document.querySelector("#world .hud");if(!hud)return;
  let bar=document.getElementById("v66bar");if(!bar){bar=document.createElement("div");bar.id="v66bar";bar.className="hz-nogl";hud.insertBefore(bar,hud.firstChild)}
  const nx=document.getElementById("hudNext");
  if(on){const g=goal66();bar.innerHTML=`<span class="t">${PHN66[V66.ph]||PHN66[0]} · Día ${V66.day}</span><span class="g">${esc(g?g.txt:"")}</span>`;
    if(nx){if(nx.dataset.v66!=="1"){nx.dataset.v66="1";nx.textContent="📍 Hoy";nx.title="Where you're headed today (X). Press again to walk there."}nx.onclick=()=>hoy66()}}
  else if(nx&&nx.dataset.v66==="1"){nx.dataset.v66="";nx.textContent="Siguiente paso";nx.onclick=()=>window.HZnext&&HZnext()}}catch(e){}}
setInterval(hud66,1000);
function hoy66(auto){const g=goal66();if(!g)return;try{if(typeof mode!=="undefined"&&mode!=="world")toWorld()}catch(e){}
  try{setNav(g.go,g.txt)}catch(e){}
  if(!auto){try{autoWalk=true;navRefresh();autoStep()}catch(e){}}
  mine66(()=>toast("🌴 "+g.txt+(auto?" · X: caminar":"")));hud66()}
const nx66=window.HZnext;window.HZnext=function(){if(calm66())return hoy66();return nx66&&nx66.apply(this,arguments)};

/* ---------- the family lives in Manga, around the house ---------- */
function place66(){try{const freeT=(x,y)=>MAP[y]&&".,-".includes(MAP[y][x]);
  const add=(id,n,c)=>{let o=NPCS.find(q=>q.id===id);if(!o){o={id,n,c,lines:["¡Qué más!"],dir:"down"};NPCS.push(o)}return o};
  add("rina","Rina","#C0567A");add("tari","Tari","#2B3A55");
  for(const id in SPOT66){const o=NPCS.find(q=>q.id===id);if(!o)continue;let[x,y]=SPOT66[id];
    if(!freeT(x,y)){let best=null;for(let r=1;r<4&&!best;r++)for(let dy=-r;dy<=r&&!best;dy++)for(let dx=-r;dx<=r;dx++)if(freeT(x+dx,y+dy)){best=[x+dx,y+dy];break}if(best)[x,y]=best}
    Object.assign(o,{x,y,hx:x,hy:y,fx:x,fy:y})}}catch(e){console.warn(e)}}
function spawn66(){try{P.x=11;P.y=38;P.dir="down";P.fx=0;P.fy=0;st.pos={x:P.x,y:P.y,dir:P.dir};if(st.nav)clearNav();save()}catch(e){}}

/* ---------- quiet: no surprise screens, dialogs or toasts while you live the day ---------- */
openScreen=(function(prev){return function(fn){try{if(calm66()&&!own66){if(typeof renderBattle!=="undefined"&&fn===renderBattle&&mode==="world")return;if(!fresh66())return}}catch(e){}return prev.apply(this,arguments)}})(openScreen);
dialog=(function(prev){return function(){try{if(calm66()&&!own66&&!fresh66())return}catch(e){}return prev.apply(this,arguments)}})(dialog);
toast=(function(prev){return function(t){try{if(calm66()&&!own66&&!/^🌴/.test(String(t)))return}catch(e){}return prev.apply(this,arguments)}})(toast);
if(typeof popText==="function"){popText=(function(prev){return function(){if(calm66()&&!own66)return;return prev.apply(this,arguments)}})(popText)}
if(typeof cheer55==="function"){cheer55=(function(prev){return function(){if(calm66())return;return prev.apply(this,arguments)}})(cheer55)}
new MutationObserver(()=>{if(!calm66())return;document.querySelectorAll(".nudge").forEach(n=>n.remove())}).observe(document.body,{childList:true,subtree:true});
toWorld=(function(prev){return function(){gym66=false;const r=prev.apply(this,arguments);hud66();return r}})(toWorld);

/* ---------- conversation engine ---------- */
let CH66=null,busy66=false;
function chat66(title,steps,done){CH66={title,steps:steps.slice(),done,i:0,played:-1,ord:null,miss:false,note:"",items:null,got:[]};busy66=false;mine66(()=>openScreen(chatR66))}
function say66(t,slow){if(!t)return;if(!slow){playLine(t);return}const r0=window.HZrate;window.HZrate=()=>.72;try{playLine(t)}finally{setTimeout(()=>{window.HZrate=r0},300)}}
function card66(who,em,t,o){o=o||{};const en=en66(t),sh=o.en!=null?o.en:showEn66();
  return `<div class="v66card"><div class="v66who">${em||"💬"} ${esc(who)}</div><div class="v66line">${esc(t)}</div>${en?`<div class="v66en"${sh?"":" hidden"} id="v66en">${esc(en)}</div>`:""}
   ${o.pics?`<div class="v66pics">${o.pics.map(x=>`<div class="v66pic"><b>${EM66[x]||"❔"}</b>${esc(x)}</div>`).join("")}</div>`:""}
   ${o.note?`<div class="v66note">${esc(o.note)}</div>`:""}
   <div class="v66tools">${voiced66(t)?`<button class="btn sm" data-v66="rep">🔊 Otra vez</button><button class="btn sm" data-v66="slow">🐢 Despacio</button>`:""}${en&&!sh?`<button class="btn sm" data-v66="en">EN</button>`:""}</div></div>`}
function tools66(t){view.querySelectorAll("[data-v66]").forEach(b=>b.onclick=()=>{const k=b.dataset.v66;if(k==="rep")say66(t);else if(k==="slow")say66(t,true);else if(k==="en"){const e=document.getElementById("v66en");if(e)e.hidden=false;b.remove()}})}
function frame66(inner){return `<div class="stack v66 hz-nogl"><div class="row" style="justify-content:space-between;align-items:center"><div class="v66place">${esc(CH66?CH66.title:"")}</div><button class="btn sm" data-back>Salir</button></div>${inner}</div>`}
const who66=s=>{const p=PP66[s.p];return[s.who||(p&&p.n)||"",s.em||(p&&p.em)||"💬"]};
function next66(){const c=CH66;if(!c)return;c.i++;c.played=-1;c.ord=null;c.miss=false;c.note="";c.items=null;c.got=[];busy66=false;chatR66()}
function chatR66(){const c=CH66;if(!c){toWorld();return}const s=c.steps[c.i];
  if(!s){const d=c.done;CH66=null;busy66=false;if(d)d();else toWorld();return}
  if(s.fn){c.i++;try{s.fn()}catch(e){console.warn(e)}return chatR66()}
  const first=c.played!==c.i;c.played=c.i;
  if(s.say){const[w,em]=who66(s.say);view.innerHTML=frame66(card66(w,em,s.say.t,{pics:s.say.pics})+`<div class="v66opts"><button class="btn gold v66opt" id="v66next">Seguir ▶</button></div>`);
    wireBack();tools66(s.say.t);document.getElementById("v66next").onclick=()=>{if(!busy66)next66()};focus66("v66next");if(first)setTimeout(()=>say66(s.say.t),250);return}
  if(s.me){const prev=c.steps[c.i-1],q=prev&&(prev.say||prev.ask);const[w,em]=q?who66(q):["",""];
    view.innerHTML=frame66((q?card66(w,em,q.t,{pics:q.pics}):"")+`<div class="v66opts"><button class="btn gold v66opt" id="v66me">🗣️ ${esc(s.me)}${showEn66()&&en66(s.me)?`<small>${esc(en66(s.me))}</small>`:""}</button></div>`);
    wireBack();if(q)tools66(q.t);const b=document.getElementById("v66me");b.onclick=()=>{if(busy66)return;busy66=true;b.disabled=true;HZplaySeq([s.me]);setTimeout(next66,(lineLen(s.me)||1.5)*1000+500)};focus66("v66me");return}
  if(s.ask){const q=s.ask,[w,em]=who66(q);const opts=c.ord||(c.ord=shuffle([s.right,s.wrong].filter(Boolean)));const hint=c.miss||V66.day<=2;
    view.innerHTML=frame66(card66(w,em,q.t,{pics:q.pics,note:c.note})+`<div class="v66opts">${opts.map((t,i)=>`<button class="btn v66opt" data-o="${i}">🗣️ ${esc(t)}${hint&&en66(t)?`<small>${esc(en66(t))}</small>`:""}</button>`).join("")}</div>`);
    wireBack();tools66(q.t);
    view.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{if(busy66)return;busy66=true;const t=opts[+b.dataset.o],ok=t===s.right;if(ok)b.classList.add("gold");HZplaySeq([t]);const L=(lineLen(t)||1.5)*1000+350;
      if(ok){if(s.trust)try{trust(s.trust,4)}catch(e){}setTimeout(next66,L+150);return}
      setTimeout(()=>{say66(s.oops);c.miss=true;c.note=s.oops;c.ord=null;setTimeout(()=>{busy66=false;c.played=-1;chatR66()},(lineLen(s.oops)||2)*1000+400)},L)});
    const f=view.querySelector("[data-o]");if(f)try{f.focus({preventScroll:true})}catch(e){}
    if(first)setTimeout(()=>say66(q.t),250);return}
  if(s.pick){const P=PL66[s.pick];if(!c.items){const pool=shuffle(P.cat.filter(x=>!s.it.includes(x)));c.items=shuffle(s.it.concat(pool.slice(0,Math.max(0,6-s.it.length))))}
    const G=PP66[s.g];
    view.innerHTML=frame66(card66(P.who,P.em,P.hi,{note:c.note})+`<div class="v66card"><div class="v66who">${G.em} ${esc(G.n)} te pidió:</div><div class="v66line" style="font-size:19px">${esc(s.req)}</div>${showEn66()&&en66(s.req)?`<div class="v66en">${esc(en66(s.req))}</div>`:""}<div class="v66tools"><button class="btn sm" id="v66req">🔁 ¿Qué me pidieron?</button></div></div>
      <div class="v66grid">${c.items.map((x,i)=>`<button class="btn v66item${c.got.includes(x)?" got":""}" data-it="${i}"><b>${EM66[x]||"❔"}</b>${esc(x)}${c.got.includes(x)?" ✓":""}</button>`).join("")}</div>`);
    wireBack();tools66(P.hi);document.getElementById("v66req").onclick=()=>say66(s.req);
    view.querySelectorAll("[data-it]").forEach(b=>b.onclick=()=>{if(busy66)return;const x=c.items[+b.dataset.it];if(c.got.includes(x))return;
      if(s.it.includes(x)){c.got.push(x);try{sfx.cash()}catch(e){}c.note="";if(s.it.every(y=>c.got.includes(y))){busy66=true;chatR66();say66(P.ok);setTimeout(()=>{HZplaySeq([ME66.ok]);setTimeout(next66,(lineLen(ME66.ok)||1.5)*1000+500)},(lineLen(P.ok)||2)*1000+300);return}
        c.played=c.i;chatR66();const nb=view.querySelector(`[data-it]:not(.got)`);if(nb)try{nb.focus({preventScroll:true})}catch(e){}return}
      say66(P.no);c.note=P.no;b.classList.add("shake");setTimeout(()=>{c.played=c.i;chatR66();const nb=view.querySelector(`[data-it="${b.dataset.it}"]`);if(nb)try{nb.focus({preventScroll:true})}catch(e){}},420)});
    const f=view.querySelector("[data-it]:not(.got)");if(f)try{f.focus({preventScroll:true})}catch(e){}
    if(first)setTimeout(()=>say66(P.hi),250);return}
  next66()}
function focus66(id){setTimeout(()=>{try{const e=document.getElementById(id);e&&e.focus({preventScroll:true})}catch(x){}},30)}

/* ---------- the day ---------- */
function pickErr66(){const fixed=["pan","cocadas","coco","llaves","arroz"];if(V66.day<=fixed.length)return ER66.find(e=>e.id===fixed[V66.day-1]);
  const L=V66.last||{};const sc=ER66.map(e=>{const d=L[e.id]?V66.day-L[e.id]:99;return{e,s:(d===1?-5:d>=99?3:Math.min(d,6)/2)+Math.random()}}).sort((a,b)=>b.s-a.s);return sc[0].e}
function talk66(p,n){const T=(typeof TALK!=="undefined"&&TALK[p])||[];const ok=T.map((x,i)=>({i,lv:x[0],q:x[1],r:x[2]&&x[2][0]})).filter(x=>x.r&&voiced66(x.q)&&voiced66(x.r));
  if(!V66.tk[p])V66.tk[p]=[];let pool=ok.filter(x=>!V66.tk[p].includes(x.i)).sort((a,b)=>a.lv-b.lv);if(pool.length<n){V66.tk[p]=[];pool=ok.slice().sort((a,b)=>a.lv-b.lv)}
  const pick=pool.slice(0,n);pick.forEach(x=>V66.tk[p].push(x.i));
  return pick.map(x=>{const o=ok.filter(y=>y.i!==x.i&&y.r!==x.r);return{q:x.q,r:x.r,w:o.length?o[Math.floor(Math.random()*o.length)].r:ME66.vamos}})}
function asks66(p,n){const I=PP66[p];return talk66(p,n).map(a=>({ask:{p,t:a.q},right:a.r,wrong:a.w,oops:I.no,trust:p}))}
function morning66(skipGreet){if(V66.mday!==V66.day||!V66.er){const e=pickErr66();V66.er={id:e.id,st:"ask"};V66.mday=V66.day;V66.ph=0;V66.inv=null;V66.today={did:[],w:[]};save()}
  const e=curErr66(),steps=[];
  if(!skipGreet&&!V66.er.greeted)steps.push({ask:{p:"rina",t:RI66.morning},right:ME66.morning,wrong:ME66.vamos,oops:PP66.rina.no,trust:"rina"},{fn:()=>{V66.er.greeted=1;save()}});
  steps.push({say:{p:e.g,t:e.t,pics:V66.day<=4?e.it:null}},{me:ME66.ya},{fn:()=>{V66.er.st="go";save()}});
  chat66("☀️ Día "+V66.day+" · En casa",steps,()=>{toWorld();setTimeout(()=>hoy66(true),300)})}
function done66(e){V66.er.st="back";V66.last[e.id]=V66.day;const G=PP66[e.g];
  V66.today.did.push(e.deliver?"🍪 Le llevaste cocadas a la vecina":PL66[e.p].em+" Compraste "+e.it.join(" y ")+" para "+G.n);e.it.forEach(x=>{if(!V66.today.w.includes(x))V66.today.w.push(x)});save()}
function vendor66(e){const P=PL66[e.p];chat66(P.em+" "+P.n,[{pick:e.p,it:e.it,req:e.t,g:e.g},{fn:()=>done66(e)}],()=>{toWorld();setTimeout(()=>hoy66(true),300)})}
function deliver66(e){chat66("🍪 Donde la vecina",[{say:{who:"La vecina",em:"👵🏾",t:VEC66}},{me:ME66.ok},{fn:()=>done66(e)}],()=>{toWorld();setTimeout(()=>hoy66(true),300)})}
function thanks66(){const e=curErr66();chat66("🏠 En casa",[{say:{p:e.g,t:PP66[e.g].thx}},{fn:()=>{try{trust(e.g,8)}catch(x){}V66.er.st="done";V66.ph=1;save()}}],()=>invites66())}
function invites66(){const e=curErr66();const pool=["fredo","baye","tachi","tari","rina"].filter(p=>!e||p!==e.g);const k=V66.day%pool.length;const two=[pool[k],pool[(k+2)%pool.length]];
  CH66={title:"🌤️ Planes para la tarde",steps:[],i:0};busy66=false;
  mine66(()=>openScreen(()=>{view.innerHTML=frame66(two.map((p,i)=>{const I=PP66[p];return `${card66(I.n,I.em,I.inv)}<button class="btn ${i?"":"gold "}v66opt" data-inv="${p}">${I.em} Ir con ${esc(I.n)}</button>`}).join(""));
    wireBack();view.querySelectorAll("[data-v66]").forEach((b,i)=>{});
    view.querySelectorAll(".v66card").forEach((cd,i)=>{const t=PP66[two[i]].inv;cd.querySelectorAll("[data-v66]").forEach(b=>b.onclick=()=>{const k=b.dataset.v66;if(k==="rep")say66(t);else if(k==="slow")say66(t,true);else if(k==="en"){const en=cd.querySelector(".v66en");if(en)en.hidden=false;b.remove()}})});
    view.querySelectorAll("[data-inv]").forEach(b=>b.onclick=()=>{if(busy66)return;busy66=true;const p=b.dataset.inv;V66.inv=p;save();HZplaySeq([ME66.vamos]);
      setTimeout(()=>{busy66=false;if(PP66[p].go==="casa")outing66();else{toWorld();setTimeout(()=>hoy66(true),300)}},(lineLen(ME66.vamos)||1.2)*1000+400)});
    focus66("v66x");const f=view.querySelector("[data-inv]");if(f)try{f.focus({preventScroll:true})}catch(x){}
    setTimeout(()=>HZplaySeq(two.map(p=>PP66[p].inv)),300)}))}
function outing66(){const p=V66.inv,I=PP66[p];const where=I.go==="casa"?"En casa":bn66(I.go);
  chat66(I.em+" "+where+" con "+I.n,[{say:{p,t:I.inv}}].concat(asks66(p,3)).concat([{fn:()=>{V66.ph=2;V66.today.did.push(I.out);save()}}]),()=>{toWorld();setTimeout(()=>hoy66(true),300)})}
function evening66(){const T=(typeof TALK!=="undefined"?Object.values(TALK).flat():[]).map(x=>x[2]&&x[2][0]).filter(t=>t&&voiced66(t)&&!ME66.day.includes(t));const w=T.length?T[Math.floor(Math.random()*T.length)]:ME66.ya;
  chat66("🌙 Noche en casa",[{ask:{p:"emily",t:EMI66.q},right:ME66.day[(V66.day-1)%ME66.day.length],wrong:w,oops:PP66.emily.no,trust:"rina"},
    {say:{p:"emily",t:EMI66.ok}},{say:{p:"emily",t:EMI66.night}},{say:{p:"rina",t:RI66.night}},{fn:()=>{V66.today.did.push("💬 Le contaste tu día a Emily");save()}}],()=>mine66(()=>openScreen(summary66)))}
function summary66(){const T=V66.today||{did:[],w:[]};CH66=null;
  view.innerHTML=`<div class="stack v66 hz-nogl"><div class="v66place">🌙 Día ${V66.day} · Lo que viviste hoy</div>
   <div class="v66card">${(T.did.length?T.did:["Un día tranquilo en Manga."]).map(d=>`<div style="font-size:19px">${esc(d)}</div>`).join("")}</div>
   ${T.w.length?`<div class="v66card"><div class="v66who">Cosas que usaste hoy</div><div>${T.w.map(x=>`<span class="v66chip">${EM66[x]||""} ${esc(x)}</span>`).join("")}</div></div>`:""}
   <button class="btn gold wide" id="v66sleep">😴 Dormir</button></div>`;
  const b=document.getElementById("v66sleep");b.onclick=sleep66;focus66("v66sleep")}
function sleep66(){V66.diary.push({d:V66.day,did:(V66.today&&V66.today.did)||[],w:(V66.today&&V66.today.w)||[]});if(V66.diary.length>60)V66.diary.shift();
  V66.day++;V66.ph=0;V66.er=null;V66.inv=null;V66.mday=0;save();spawn66();
  view.innerHTML=`<div class="stack v66"><div class="v66big">☀️ Día ${V66.day}</div></div>`;setTimeout(()=>morning66(false),1600)}
function idle66(){const g=goal66();CH66={title:"🏠 Casa de la familia",steps:[],i:0};
  mine66(()=>openScreen(()=>{view.innerHTML=frame66(`<div class="v66card"><div class="v66line" style="font-size:20px">${esc(g?g.txt:"")}</div></div>
    <div class="v66opts"><button class="btn gold v66opt" id="v66i1">💬 Hablar con Rina</button><button class="btn v66opt" id="v66i2">💬 Hablar con Baye</button><button class="btn v66opt" id="v66i3">📍 Seguir el día</button></div>`);
    wireBack();document.getElementById("v66i1").onclick=()=>casual66("rina");document.getElementById("v66i2").onclick=()=>casual66("baye");document.getElementById("v66i3").onclick=()=>hoy66();focus66("v66i1")}))}
function casual66(p){if(p==="emily"){if(V66.ph===2&&V66.er&&V66.er.st==="done")return evening66();
    return chat66("💬 Con Emily",[{ask:{p:"emily",t:EMI66.q},right:ME66.day[V66.day%ME66.day.length],wrong:ME66.ya,oops:PP66.emily.no},{say:{p:"emily",t:EMI66.ok}}],()=>toWorld())}
  chat66("💬 Con "+PP66[p].n,asks66(p,1),()=>toWorld())}
function home66(){if(!V66.arr)return arrival66();
  if(V66.mday!==V66.day||!V66.er)return morning66(false);
  const e=curErr66(),s=V66.er.st;
  if(s==="ask")return morning66(true);
  if(s==="back")return thanks66();
  if(s==="go")return idle66();
  if(V66.ph===1){if(!V66.inv)return invites66();if(PP66[V66.inv].go==="casa")return outing66();return idle66()}
  if(V66.ph===2)return evening66();
  return idle66()}
function arrival66(){spawn66();const s05="¡Bienvenido, mijo! Siga, siga.",s06="Mucho gusto. Emily nos ha hablado mucho de usted.",my="Mucho gusto, señora Rina. Gracias por recibirme.";
  const steps=[{say:{p:"emily",t:EMI66.arr}},{say:{p:"rina",t:s05}}];
  steps.push(voiced66(my)?{ask:{p:"rina",t:s06},right:my,wrong:ME66.vamos,oops:PP66.rina.no,trust:"rina"}:{say:{p:"rina",t:s06}});
  steps.push({fn:()=>{V66.arr=true;try{st.prog.asked=1;st.prog.placed=Math.max(st.prog.placed||0,1)}catch(e){}save();document.body.classList.add("vida66")}});
  chat66("🏠 Casa de la familia · Manga",steps,()=>morning66(true))}
function welcome66(){spawn66();CH66=null;mine66(()=>openScreen(()=>{view.innerHTML=`<div class="stack v66 hz-nogl"><div class="v66place">🌴 Una vida en Cartagena</div>
   <div class="v66card"><div style="font-size:20px">No more lessons in your way. Each day you live with Emily's family in Manga: help them out, go places, talk and listen. You learn Spanish by using it.</div>
   <div class="v66en">Nothing is graded. If someone doesn't understand you, they laugh and ask again. The old lessons, drills and battles are still there, all optional, in Menú › El Gimnasio.</div></div>
   <button class="btn gold wide" id="v66go">☀️ Empezar el día</button></div>`;
  document.getElementById("v66go").onclick=()=>{V66.arr=true;save();document.body.classList.add("vida66");morning66(false)};focus66("v66go")}))}

/* ---------- hooks: the house, the shops, the family ---------- */
enterBuilding=(function(prev){return function(b){try{if(vOn66()&&!gym66&&b){
  if(b.id==="ct_casa")return home66();
  const e=curErr66();if(e&&V66.er.st==="go"&&!e.deliver&&PL66[e.p].b===b.id)return vendor66(e);
  if(V66.ph===1&&V66.inv&&PP66[V66.inv].go===b.id)return outing66()}}catch(x){console.warn(x)}return prev.apply(this,arguments)}})(enterBuilding);
talkTo=(function(prev){return function(n){try{if(vOn66()&&V66.arr&&!gym66&&n){const e=curErr66();
  if(e&&e.deliver===n.id&&V66.er.st==="go")return deliver66(e);
  const p=NPC66[n.id];if(p){
    if(V66.mday!==V66.day||!V66.er||V66.er.st==="ask")return home66();
    if(e&&V66.er.st==="back"&&e.g===p)return thanks66();
    if(V66.ph===1&&!V66.inv)return invites66();
    if(V66.ph===1&&V66.inv===p)return outing66();
    if(p==="emily"&&V66.ph===2)return evening66();
    return casual66(p)}}}catch(x){console.warn(x)}return prev.apply(this,arguments)}})(talkTo);
placementIntro=(function(prev){return function(){if(vOn66()&&!V66.arr)return mine66(()=>arrival66());return prev.apply(this,arguments)}})(placementIntro);

/* ---------- menu: Vida first, El Gimnasio for everything else ---------- */
renderMenu=(function(prev){return function(){if(!vOn66()||gym66||!V66.arr){const r=prev.apply(this,arguments);try{if(!vOn66()&&!document.getElementById("m66back")){const h=view.querySelector("h1");const btn=document.createElement("button");btn.id="m66back";btn.className="btn gold wide";btn.textContent="🌴 Volver a Vida · back to the day-by-day game";btn.onclick=()=>{V66.on=true;save();location.reload()};(h&&h.parentElement&&h.parentElement.parentElement||view).insertBefore(btn,(h&&h.parentElement&&h.parentElement.nextSibling)||null)}}catch(e){}return r}return menu66()}})(renderMenu);
function menu66(){const g=goal66();CH66={title:"",steps:[],i:0};
  const fam=["rina","baye","fredo","tari","tachi"].map(id=>{const v=(st.fam&&st.fam[id])||0;const h=Math.max(0,Math.min(5,Math.round(v/20)));return `<div class="row" style="justify-content:space-between;font-size:18px"><span>${PP66[id].em} ${esc(PP66[id].n)}</span><span class="v66heart">${"♥".repeat(h)}${"♡".repeat(5-h)}</span></div>`}).join("");
  const di=(V66.diary||[]).slice(-4).reverse().map(d=>`<div style="font-size:16px"><b>Día ${d.d}:</b> ${esc((d.did||[]).join(" · "))}</div>`).join("")||`<div class="small muted">Your days show up here.</div>`;
  view.innerHTML=`<div class="stack v66 hz-nogl"><div class="row" style="justify-content:space-between;align-items:center"><div class="v66place">Menú</div><button class="btn sm" data-back>Volver</button></div>
   <button class="btn gold wide" id="m66go">▶ Seguir · ${esc(g?g.txt:"")}</button>
   <div class="v66card"><div class="v66who">La familia</div>${fam}</div>
   <div class="v66card"><div class="v66who">📔 Diario</div>${di}</div>
   <div class="v66card"><div class="row" style="justify-content:space-between;align-items:center"><span>🔤 English under lines</span><button class="btn sm" id="m66en">${V66.en?"Always":"First days"}</button></div>
    <div class="row" style="justify-content:space-between;align-items:center"><span>🗣️ Voices</span><button class="btn sm" id="m66vo">${st.prog.voice===false?"Off":"On"}</button></div></div>
   <button class="btn wide" id="m66gym" style="text-transform:none">🏋️ El Gimnasio<br><span class="small">Optional: the old lessons, drills, battles, stats and all settings</span></button>
   <button class="btn sm" id="m66classic" style="align-self:flex-start;opacity:.75;text-transform:none">Modo clásico (turn Vida off)</button></div>`;
  wireBack();
  document.getElementById("m66go").onclick=()=>hoy66(true);
  document.getElementById("m66en").onclick=()=>{V66.en=!V66.en;save();menu66()};
  document.getElementById("m66vo").onclick=()=>{st.prog.voice=st.prog.voice===false?true:false;save();menu66()};
  document.getElementById("m66gym").onclick=()=>{gym66=true;openScreen(renderMenu)};
  document.getElementById("m66classic").onclick=()=>{V66.on=false;save();location.reload()};
  focus66("m66go")}

/* ---------- start ---------- */
function boot66(){if(!vOn66())return;place66();hud66();
  if(!V66.arr&&st.prog&&st.prog.asked){let n=0;const t=setInterval(()=>{n++;if(typeof mode!=="undefined"&&mode==="world"&&!dlgOpen){clearInterval(t);welcome66()}else if(n>30)clearInterval(t)},1000)}}
setTimeout(boot66,900);
window.HZvida66={st:()=>V66,home:()=>home66(),hoy:()=>hoy66(true),goal:goal66,menu:()=>menu66()};
window.HZ66ok=true;
