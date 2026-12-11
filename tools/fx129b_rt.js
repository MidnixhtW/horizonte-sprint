/* fx129b runtime (s129): «El barrio vivo» · side content worth walking for. Loaded by tools/fx129b.js before </body>, after fx128w.
   1. El trueque de Bazurto: an 8-step trading chain (Zelda style) through 7 street people, each a real map NPC (NPCS, held still like the
      buseta stops). Seño Edelmira's fried mojarra → Don Ever's green mango → Seño Petrona's alegría → Wilfrido's horseshoe → Ramiro's
      champeta record → El Rey's porro record → Don Eliécer's sombrero vueltiao → back to Seño Edelmira. Each hand-off is 3 short Spanish
      lines (small English sub-line), one Spanish-only reply (a miss gets the right line back and no tip, the trade still happens), and a
      clear hint where to go next (plus 🧭 Llévame, the game's own gold trail). Steps can't be skipped. Reward: the game's own
      «Sombrero vueltiao» hat (tanboonie, drawn by every art style; $120 if you already own it) and $100.
   2. 20 micro-secrets (Korok style) on walkable Cartagena tiles: step on one or face it and press Ⓐ. A sparkle twinkles every few seconds
      once you are within 5 tiles. Each pays $5–20 once, plus a joke prize from «Señor Totumo». All 20: +$100.
   3. 6 torn «Guía de Cartagena 1985» pages (3 from traders, 3 from secrets); each points roughly at 3–4 secrets.
   4. 📜 Guía screen: chain progress, pages, secrets n/20, Llévame, wear/remove the vueltiao. From the Status menu and the 🎮 hub
      (HZparcheMods «El barrio vivo»).
   Wrappers (chained onto whatever is current, never replaced): talkTo (our NPC ids only), interact (secrets; swallowed while our card is
   up), tryMove (blocked while our card is up), window.HZmap112 (sparkles, «!» over the next trader, traders drift home), window.HZarr112
   (stepping on a secret), renderMenu (one button). Text only: a line plays a clip only if VMAP/HZvm88 has it. No typing, tiles, mic,
   TTS or timers. State: st.b129. Names start with b129 / end in B. Test hook: window.HZbarrio129_test. */
(function(){
"use strict";
if(window.HZbarrio129)return;
const B129={ov:null,swallow:0,fr:0,guia:false};
const nowB=()=>(typeof performance!=="undefined"&&performance.now)?performance.now():Date.now();
const escB=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const dayB=()=>{try{if(typeof today==="function")return today()}catch(_){}return new Date().toISOString().slice(0,10)};
const vmB=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const playB=t=>{try{if(t&&vmB()[t]&&window.HZplaySeq)window.HZplaySeq([t])}catch(_){}};   /* recorded clips only, never device TTS */
const sfxB=k=>{try{if(typeof sfx!=="undefined"&&sfx&&typeof sfx[k]==="function")sfx[k](1)}catch(_){}};
const saveB=()=>{try{save()}catch(_){}};
const cashB=n=>{try{gainCash(n)}catch(_){try{st.cash=(st.cash||0)+n}catch(__){}}};
const chebB=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
/* Steam Deck / pad: glyph chips in the pad layer's .hz-b look, only while body[data-input=pad]; the old Ⓐ text stays for keyboard/touch */
const GLB={A:["A","a","✕"],B:["B","b","○"],DP:["✚","","✚"]};
const chipB=k=>{const g=GLB[k]||[k,"",k];return `<span class="hz-b ${g[1]} b129pad" aria-hidden="true">${window.HZPS?g[2]:g[0]}</span>`};
const padA=()=>`<span class="b129kb">${window.HZPS?"✕":"Ⓐ"}</span>${chipB("A")}`;
const hintB=parts=>`<div class="b129hint2 b129pad" aria-hidden="true">${parts.map(([k,es])=>`<span>${chipB(k)} ${escB(es)}</span>`).join("")}</div>`;

/* ---------- the people of the trade chain (map NPCs; tiles checked walkable in tools/fx129b_test.js) ---------- */
const TRB=[
 {id:"b129_t1",n:"Seño Edelmira",en:"Seño Edelmira",role:"la del pescado",ren:"the fish seller",x:47,y:43,c:"#2E86AB",gen:{g:"f",shirt:"#2E86AB",skin:"#6B432C",hair:"#1b1416"},
  bark:["¡Mojarra frita, pargo rojo, bocachico! A la orden, mi amor.","Fried mojarra, red snapper, bocachico! At your service, sweetie."],
  mid:["¿Cómo va el mandado, mi amor?","How's the errand going, sweetie?"],
  done:["¡Ese vueltiao te queda divino, mi amor!","That vueltiao looks lovely on you, sweetie!"]},
 {id:"b129_t2",n:"Don Ever",en:"Don Ever",role:"el del mango",ren:"the mango man",x:56,y:45,c:"#E8A33D",gen:{g:"m",shirt:"#E8A33D",skin:"#8D5524",hair:"#1b1416",hat:"woodboonie"},
  bark:["¡Mango biche, mango maduro! A la orden, mi llave.","Green mango, ripe mango! At your service, buddy."],
  done:["¡Gracias otra vez por el almuerzo, mi llave!","Thanks again for lunch, buddy!"]},
 {id:"b129_t3",n:"Seño Petrona",en:"Seño Petrona",role:"la palenquera",ren:"the palenquera sweet seller",x:76,y:43,c:"#F2C14E",gen:{g:"f",shirt:"#F2C14E",skin:"#4a2f1f",hair:"#141016"},
  bark:["¡Cocadas, alegrías, caballitos! ¿Qué te provoca, cariño?","Cocadas, alegrías, papaya candy! What do you feel like, sweetie?"],
  done:["¿Ya probaste mis cocadas, cariño?","Have you tried my cocadas yet, sweetie?"]},
 {id:"b129_t4",n:"Wilfrido",en:"Wilfrido",role:"el embolador",ren:"the shoeshiner",x:66,y:32,c:"#5B6C8F",gen:{g:"m",shirt:"#5B6C8F",skin:"#6B432C",hair:"#141016",hat:"blackcap"},
  bark:["¡Embolada, embolada! ¿Le embolo los zapatos, mi llave?","Shoeshine, shoeshine! Shall I shine your shoes, buddy?"],
  done:["¡Esa alegría estaba buenísima, hermano!","That alegría was delicious, brother!"]},
 {id:"b129_t5",n:"Ramiro",en:"Ramiro",role:"el cochero",ren:"the carriage driver",x:70,y:24,c:"#3B3B3B",gen:{g:"m",shirt:"#3B3B3B",skin:"#A0703A",hair:"#1b1416",hat:"woodboonie",stache:1},
  bark:["¡Paseo en coche por la ciudad amurallada! Lucero y yo lo llevamos.","Carriage rides around the walled city! Lucero and I will take you."],
  done:["Lucero ya camina como nuevo. ¡Gracias, mi llave!","Lucero walks like new now. Thanks, buddy!"]},
 {id:"b129_t6",n:"El Rey",en:"El Rey",role:"el del picó",ren:"the sound-system man",x:86,y:47,c:"#C0392B",gen:{g:"m",shirt:"#C0392B",skin:"#4a2f1f",hair:"#141016",hat:"blackcap"},
  bark:["¡Esta noche hay verbena, mi gente! El picó está listo.","Tonight there's a street party, folks! The sound system is ready."],
  done:["¡Esa placa suena todas las noches, mi llave!","That record plays every night, buddy!"]},
 {id:"b129_t7",n:"Don Eliécer",en:"Don Eliécer",role:"el artesano de Tuchín",ren:"the craftsman from Tuchín",x:72,y:22,c:"#E9DFC4",gen:{g:"m",shirt:"#E9DFC4",skin:"#8D5524",hair:"#9a9a9a",hat:"tanboonie",stache:1},
  bark:["Sombreros vueltiaos, abanicos y mochilas de caña flecha. Todo hecho a mano.","Vueltiao hats, fans and caña flecha bags. All handmade."],
  done:["¡Ese vueltiao es tuyo, mijo! Cuídalo.","That vueltiao is yours, son! Take care of it."]}];
const TRBY={};TRB.forEach(t=>TRBY[t.id]=t);

/* what you carry after each completed step (index = step-1) */
const ITB=[
 {ic:"🐟",es:"una mojarra frita",en:"a fried mojarra"},
 {ic:"🥭",es:"un mango biche con sal y limón",en:"a green mango with salt and lime"},
 {ic:"🥥",es:"una alegría de coco",en:"an alegría (coconut and millet sweet)"},
 {ic:"🐴",es:"una herradura",en:"a horseshoe"},
 {ic:"💿",es:"una placa de champeta",en:"a champeta record"},
 {ic:"📀",es:"una placa de porro",en:"a porro record"},
 {ic:"👒",es:"un sombrero vueltiao",en:"a sombrero vueltiao"}];

/* the chain: CHB[step] is the trade that moves step → step+1 */
const CHB=[
 {who:"b129_t1",lines:[["¡Ajá, mi amor! ¿Tú eres el novio de Emily? ¡Qué bueno conocerte!","Ajá, sweetie! You're Emily's boyfriend? So good to meet you!"],
   ["¿Me haces un mandado? Llévale esta mojarra frita a Don Ever, el del mango.","Can you run an errand for me? Take this fried mojarra to Don Ever, the mango man."],
   ["Te la envuelvo en esta hoja vieja. Era de una guía de Cartagena del 85.","I'll wrap it in this old page. It's from a 1985 Cartagena guidebook."]],
  ask:{es:"¿Me haces el favor?",en:"Will you do me this favor?",opts:[["¡De una! Ya se la llevo.",1],["Ya me la comí.",0],["¿Cuánto me paga?",0]],
   why:["«¡De una!» es «¡claro, ya mismo!». Así se acepta un mandado.","«¡De una!» means «sure, right away!». That's how you accept an errand."]},
  give:0,page:"p1",tip:5,hint:["Don Ever vende mangos al este del mercado de Bazurto, ahí mismito.","Don Ever sells mangoes on the east side of Bazurto market, right there."]},
 {who:"b129_t2",lines:[["¡Erda, mi almuerzo! Seño Edelmira nunca se olvida de mí.","Wow, my lunch! Seño Edelmira never forgets me."],
   ["Te la cambio por este mango biche con sal y limón.","I'll trade you this green mango with salt and lime for it."],
   ["Llévaselo a Seño Petrona, la palenquera. Le encanta el mango biche.","Take it to Seño Petrona, the palenquera. She loves green mango."]],
  ask:{es:"¿Hacemos el cambio?",en:"Shall we trade?",opts:[["¡Dale, listo!",1],["No, yo no como mango.",0],["¿Y la mojarra dónde está?",0]],
   why:["«¡Dale!» o «¡listo!» es «¡de acuerdo!». Así se cierra un trato en la Costa.","«¡Dale!» or «¡listo!» means «deal!». That's how you close a trade on the Coast."]},
  give:1,tip:5,hint:["Seño Petrona vende dulces en Getsemaní, al sureste de la Plaza de la Trinidad.","Seño Petrona sells sweets in Getsemaní, southeast of the Plaza de la Trinidad."]},
 {who:"b129_t3",lines:[["¡Ay, mango biche! Tú sí sabes lo que es bueno, cariño.","Oh, green mango! You really know what's good, sweetie."],
   ["Te lo cambio por una alegría: millo, coco y panela. ¡Yo misma las hago!","I'll trade you an alegría for it: millet, coconut and panela. I make them myself!"],
   ["Wilfrido, el embolador del Parque del Centenario, se muere por mis alegrías.","Wilfrido, the shoeshiner at Parque del Centenario, is crazy about my alegrías."]],
  ask:{es:"¿Te provoca una para ti también?",en:"Do you feel like one for yourself too?",opts:[["¡Sí, me provoca!",1],["¡Sí, me provocas!",0],["¡Sí, me molesta!",0]],
   why:["«¿Te provoca?» es «¿se te antoja?». Se contesta «sí, me provoca». «Me provocas» es otra cosa, ¡jaja!","«¿Te provoca?» means «do you feel like it?». Answer «sí, me provoca». «Me provocas» means «I fancy you», haha!"]},
  give:2,tip:5,hint:["Wilfrido está en el Parque del Centenario, en Getsemaní, frente a la Torre del Reloj.","Wilfrido is at Parque del Centenario, in Getsemaní, facing the Clock Tower."]},
 {who:"b129_t4",lines:[["¡Una alegría de Seño Petrona! ¡Qué nota, hermano!","An alegría from Seño Petrona! Awesome, brother!"],
   ["Mira lo que encontré: una herradura. Es de Lucero, el caballo de Ramiro el cochero.","Look what I found: a horseshoe. It belongs to Lucero, the horse of Ramiro the carriage driver."],
   ["Y llévate esta hoja vieja que tenía en el cajón. Ramiro está en la Plaza de la Aduana.","And take this old page I had in my shoeshine box. Ramiro is at the Plaza de la Aduana."]],
  ask:{es:"¿Sabes dónde queda la Plaza de la Aduana?",en:"Do you know where the Plaza de la Aduana is?",opts:[["Sí, queda detrás de la Torre del Reloj.",1],["Sí, me quedo en la Torre del Reloj.",0],["Sí, es de la Torre del Reloj.",0]],
   why:["Para un lugar se dice «queda»: «¿Dónde queda…?», «Queda detrás de…».","For a place you say «queda»: «¿Dónde queda…?» (where is…), «Queda detrás de…» (it's behind…)."]},
  give:3,page:"p3",tip:5,hint:["Ramiro está en la Plaza de la Aduana: entra por la Torre del Reloj y busca a la izquierda.","Ramiro is at the Plaza de la Aduana: go in through the Clock Tower and look to the left."]},
 {who:"b129_t5",lines:[["¡La herradura de Lucero! Hombe, gracias. Sin ella no camina.","Lucero's horseshoe! Man, thanks. He can't walk without it."],
   ["Te la cambio por esta placa de champeta. Alguien la dejó en el coche.","I'll trade you this champeta record for it. Someone left it in the carriage."],
   ["Llévasela a El Rey, el del picó. Ah, y toma esta hoja: estaba debajo del asiento.","Take it to El Rey, the sound-system guy. Oh, and take this page: it was under the seat."]],
  ask:{es:"¿Damos una vuelta en coche?",en:"Shall we take a carriage ride?",opts:[["Hoy no, gracias. Otro día.",1],["Hoy no, gracias. Otra día.",0],["Hoy no, gracias. Otro noche.",0]],
   why:["«Día» es masculino aunque termine en -a: «otro día», «buenos días».","«Día» is masculine even though it ends in -a: «otro día», «buenos días»."]},
  give:4,page:"p5",tip:5,hint:["El picó de El Rey suena en el sur de Getsemaní, cerca del músico de champeta.","El Rey's sound system plays in the south of Getsemaní, near the champeta musician."]},
 {who:"b129_t6",lines:[["¡Eche, una placa de champeta vieja! ¡Esto es oro, mi llave!","Whoa, an old champeta record! This is gold, buddy!"],
   ["Te la cambio por esta placa de porro. Aquí nadie me la pide.","I'll trade you this porro record for it. Nobody asks me for it here."],
   ["Don Eliécer, el artesano de Tuchín, sí es porrero. Está en Las Bóvedas.","Don Eliécer, the craftsman from Tuchín, is a real porro fan. He's at Las Bóvedas."]],
  ask:{es:"¿Cómo suena el picó?",en:"How does the sound system sound?",opts:[["¡Suena bacano!",1],["¡Sueno bacano!",0],["¡Suena callado!",0]],
   why:["«Suena» es «it sounds»; «sueno» es «I sound». Y «bacano» es «genial».","«Suena» is «it sounds»; «sueno» is «I sound». And «bacano» means «great»."]},
  give:5,tip:5,hint:["Don Eliécer vende sombreros en Las Bóvedas, en la muralla del norte, al norte de la Torre del Reloj.","Don Eliécer sells hats at Las Bóvedas, in the north wall, north of the Clock Tower."]},
 {who:"b129_t7",lines:[["¿Una placa de porro? ¡Ay, hombe, me acordé de mi tierra!","A porro record? Oh, man, it reminds me of home!"],
   ["Este sombrero vueltiao lo tejí yo, con caña flecha. Tiene veintiuna vueltas.","I wove this vueltiao hat myself, from caña flecha. It has twenty-one vueltas (rows of braid)."],
   ["Te lo regalo. Póntelo con orgullo, mijo.","It's yours. Wear it with pride, son."]],
  ask:{es:"¿Cómo te queda?",en:"How does it fit you?",opts:[["¡Me queda perfecto!",1],["¡Me quedo perfecto!",0],["¡Te queda perfecto!",0]],
   why:["Para la ropa: «me queda bien», «me queda grande». «Me quedo» es «I stay».","For clothes: «me queda bien» (it fits me), «me queda grande» (it's big on me). «Me quedo» means «I stay»."]},
  give:6,tip:5,hat:true,hint:["Muéstraselo a Seño Edelmira en Bazurto. ¡Se va a poner feliz!","Show it to Seño Edelmira at Bazurto. She'll be thrilled!"]},
 {who:"b129_t1",lines:[["¡Erda, mírate! ¡Pareces un costeño de verdad!","Wow, look at you! You look like a real costeño!"],
   ["Todo eso por una mojarra frita. Así es el barrio: una cosa lleva a la otra.","All that for one fried mojarra. That's the barrio: one thing leads to another."],
   ["Toma, pa' la gaseosa. Te lo ganaste.","Here, a little something for a soda. You earned it."]],
  ask:{es:"¿Te gustó el mandado?",en:"Did you enjoy the errand?",opts:[["¡Me encantó, seño!",1],["¡Me encanté, seño!",0],["¡Me cansó, seño!",0]],
   why:["«Me encantó» es «me gustó mucho». «Me encanté» no se dice así, y «me cansó»… ¡mejor no!","«Me encantó» means «I loved it». «Me encanté» isn't said, and «me cansó» (it wore me out)… better not!"]},
  give:null,tip:5,cash:100,hint:["¡Trueque completo! Busca los secretos que faltan con la Guía.","Trade chain complete! Find the remaining secrets with the Guide."]}];
const NSTEP=CHB.length;   /* 8 */

/* ---------- 20 micro-secrets (walkable tiles; never sand or the water's edge) ---------- */
const SECB=[
 {id:"cangrejo",x:52,y:47,ic:"🦀",es:"Un cangrejo que se voló de Bazurto",en:"A crab on the run from Bazurto",cash:10,
  prize:["¡Felicitaciones! Te ganaste un cangrejo que camina de lado, como tú cuando bailas.","Congratulations! You won a crab that walks sideways, like you when you dance."]},
 {id:"kola",x:57,y:42,ic:"🍾",es:"Una tapa de Kola Román",en:"A Kola Román bottle cap",cash:5,
  prize:["¡Premio! Una tapa de Kola Román. No vale ni un peso, pero te la doy con cariño.","Prize! A Kola Román bottle cap. It's not worth a peso, but I give it to you with love."]},
 {id:"chancleta",x:31,y:44,ic:"🩴",es:"Una chancleta perdida",en:"A lost flip-flop",cash:10,
  prize:["¡Ganaste una chancleta! La otra la tiene un perro en Bocagrande.","You won one flip-flop! A dog in Bocagrande has the other one."]},
 {id:"hamaca",x:3,y:45,ic:"🌴",es:"Una hamaca colgada en Manga",en:"A hammock hanging in Manga",cash:10,page:"p2",
  prize:["Premio: diez minutos de hamaca. Úsalos con sabiduría.","Prize: ten minutes in the hammock. Use them wisely."]},
 {id:"totuma",x:39,y:41,ic:"🥣",es:"Una totuma",en:"A totuma (gourd bowl)",cash:20,
  prize:["¡Una totuma! Como yo, pero chiquita. Sírvete un jugo de corozo.","A totuma! Like me, but tiny. Pour yourself some corozo juice."]},
 {id:"mural",x:62,y:39,ic:"🎨",es:"Un mural escondido",en:"A hidden mural",cash:10,
  prize:["Premio: tu nombre en un mural… con letra de pelao de cinco años.","Prize: your name on a mural… in a five-year-old's handwriting."]},
 {id:"perro",x:85,y:41,ic:"🐕",es:"Un perro dormido a la sombra",en:"A dog asleep in the shade",cash:5,
  prize:["Te ganaste el respeto de este perro. No es poca cosa.","You earned this dog's respect. That's no small thing."]},
 {id:"loro",x:94,y:44,ic:"🦜",es:"Un loro que dice «¡Ajá!»",en:"A parrot that says «¡Ajá!»",cash:10,
  prize:["El loro dice: «¡Ajá!». Premio: ya hablas igualito que el loro.","The parrot says: «¡Ajá!». Prize: now you talk just like the parrot."]},
 {id:"raspao",x:67,y:46,ic:"🍧",es:"Un raspao derretido",en:"A melted shaved-ice cup",cash:5,page:"p4",
  prize:["Premio: un raspao derretido. Bébetelo rápido, mijo.","Prize: a melted raspao. Drink it fast, son."]},
 {id:"murcielago",x:97,y:43,ic:"🦇",es:"Un murciélago del Castillo",en:"A bat from the Castillo",cash:15,
  prize:["¡Un murciélago del Castillo! No muerde… casi nunca.","A bat from the Castillo! It doesn't bite… well, hardly ever."]},
 {id:"bandera",x:105,y:45,ic:"🚩",es:"Una bandera de Cartagena",en:"A Cartagena flag",cash:15,
  prize:["Premio: la bandera de Cartagena, roja, amarilla y verde. ¡Agítala!","Prize: Cartagena's flag, red, yellow and green. Wave it!"]},
 {id:"anillo",x:62,y:9,ic:"💍",es:"Un anillo de piedra en la Muralla",en:"A stone ring on the city wall",cash:20,
  prize:["¡Un anillo de piedra! No es de oro, pero pesa como si lo fuera.","A stone ring! It isn't gold, but it weighs as if it were."]},
 {id:"gato",x:91,y:7,ic:"🐈",es:"Un gato encima de un cañón",en:"A cat on top of a cannon",cash:15,
  prize:["Premio: el gato del cañón te deja sentarte a su lado. ¡Todo un honor!","Prize: the cannon cat lets you sit next to it. A real honor!"]},
 {id:"aldaba",x:73,y:5,ic:"🚪",es:"Una aldaba de lagartija",en:"A lizard door knocker",cash:10,
  prize:["La aldaba de lagartija dice que eres de buena familia. ¡Qué nota!","The lizard knocker says you come from a good family. How cool!"]},
 {id:"palomas",x:78,y:16,ic:"🕊️",es:"Las palomas de la plaza",en:"The square's pigeons",cash:5,
  prize:["Premio: cien palomas te siguen. No les des pan, que se acostumbran.","Prize: a hundred pigeons follow you. Don't feed them bread, they'll get used to it."]},
 {id:"iguana",x:87,y:10,ic:"🦎",es:"Una iguana en un palo",en:"An iguana in a tree",cash:10,
  prize:["La iguana te mira y no se mueve. Te ganaste un concurso de miradas.","The iguana stares at you and doesn't move. You won a staring contest."]},
 {id:"domino",x:65,y:25,ic:"🎲",es:"Una ficha de dominó: el doble seis",en:"A domino tile: the double six",cash:10,
  prize:["¡El doble seis! Ahora sí puedes sentarte a jugar con los viejos.","The double six! Now you can sit down and play with the old men."]},
 {id:"balcon",x:90,y:15,ic:"🌺",es:"Una buganvilia bajo un balcón",en:"A bougainvillea under a balcony",cash:10,
  prize:["Premio: una flor de buganvilia. Pa' Emily, obvio.","Prize: a bougainvillea flower. For Emily, obviously."]},
 {id:"loteria",x:81,y:28,ic:"🎟️",es:"Un billete de lotería de 1985",en:"A 1985 lottery ticket",cash:15,page:"p6",
  prize:["Un billete de lotería de 1985. No ganó, pero huele a historia.","A 1985 lottery ticket. It didn't win, but it smells like history."]},
 {id:"chivo",x:103,y:10,ic:"🐐",es:"Un chivito de barro en La Popa",en:"A little clay goat on La Popa",cash:20,
  prize:["¡El chivo de La Popa! Dicen que era de oro. Este es de barro, pero te quiere.","The goat of La Popa! They say it was gold. This one's clay, but it loves you."]}];
const SECBY={};SECB.forEach(s=>SECBY[s.id]=s);
const ALL_BONUS=100;

/* ---------- the torn guide: 6 pages, each pointing roughly at 3–4 secrets ---------- */
const PGB=[
 {id:"p1",t:["Bazurto y Manga","Bazurto and Manga"],src:"b129_t1",hints:[
   ["En Bazurto no todo lo que camina está a la venta: busca debajo del palo, al sur del mercado.","At Bazurto not everything that walks is for sale: look under the tree, south of the market.","cangrejo"],
   ["Una tapa roja brilla en la esquina de Bazurto, donde baja la avenida.","A red bottle cap shines on Bazurto's corner, where the avenue runs down.","kola"],
   ["En Manga, alguien dejó una chancleta junto a un palo grande.","In Manga, someone left a flip-flop next to a big tree.","chancleta"],
   ["Al oeste de la casa de la familia cuelga una hamaca.","West of the family's house hangs a hammock.","hamaca"]]},
 {id:"p2",t:["Getsemaní","Getsemaní"],src:"hamaca",hints:[
   ["En Getsemaní las paredes hablan: mira la pared al lado del palo, al oeste de la Trinidad.","In Getsemaní the walls talk: check the wall by the tree, west of the Trinidad.","mural"],
   ["Un perro duerme a la sombra, al lado de la capilla de San Jorge.","A dog sleeps in the shade, next to the San Jorge chapel.","perro"],
   ["Al este de Getsemaní, antes del Castillo, un loro repite lo único que sabe.","East of Getsemaní, before the Castillo, a parrot repeats the only thing it knows.","loro"],
   ["Cerca de la muralista, el calor derrite todo.","Near the muralist, the heat melts everything.","raspao"]]},
 {id:"p3",t:["La ciudad amurallada: el sur","The walled city: the south"],src:"b129_t4",hints:[
   ["En la Plaza de la Aduana, los viejos juegan dominó al lado del palo.","At the Plaza de la Aduana, the old men play dominoes by the tree.","domino"],
   ["Al este de la Torre del Reloj, alguien botó un billete viejo.","East of the Clock Tower, someone threw away an old ticket.","loteria"],
   ["Las palomas se reúnen frente a San Pedro Claver.","The pigeons gather in front of San Pedro Claver.","palomas"]]},
 {id:"p4",t:["San Felipe y La Popa","San Felipe and La Popa"],src:"raspao",hints:[
   ["En el Castillo de San Felipe, los túneles tienen inquilinos con alas.","At the Castillo de San Felipe, the tunnels have tenants with wings.","murcielago"],
   ["Al sur del Castillo, una bandera espera que alguien la agite.","South of the Castillo, a flag is waiting for someone to wave it.","bandera"],
   ["En lo alto de La Popa adoraban un chivo de oro. Busca al lado de los palos.","Up on La Popa, people once worshipped a golden goat. Look beside the trees.","chivo"]]},
 {id:"p5",t:["La ciudad amurallada: el norte","The walled city: the north"],src:"b129_t5",hints:[
   ["Toca la muralla del oeste: una piedra tiene forma de anillo.","Touch the west wall: one stone is shaped like a ring.","anillo"],
   ["En la esquina del noreste, un gato cuida el cañón.","In the north-east corner, a cat guards the cannon.","gato"],
   ["Junto a la Catedral, una puerta tiene una lagartija de bronce.","Next to the Cathedral, a door has a bronze lizard.","aldaba"]]},
 {id:"p6",t:["Los últimos secretos","The last secrets"],src:"loteria",hints:[
   ["Una iguana descansa en un palo, al este de la ciudad amurallada.","An iguana rests in a tree, in the east of the walled city.","iguana"],
   ["Un balcón con buganvilias, cerca de la muralla del este.","A balcony with bougainvilleas, near the east wall.","balcon"],
   ["En Manga, al lado del caminito que baja al agua, Señor Totumo dejó su firma.","In Manga, beside the little path down to the water, Señor Totumo left his signature.","totuma"]]}];
const PGBY={};PGB.forEach(p=>PGBY[p.id]=p);

/* ---------- state ---------- */
function S(){try{const g=st;if(!g.b129||typeof g.b129!=="object")g.b129={};const b=g.b129;
  if(typeof b.step!=="number")b.step=0;["sec","pg","tip"].forEach(k=>{if(!b[k]||typeof b[k]!=="object")b[k]={}});if(typeof b.cash!=="number")b.cash=0;return b}catch(_){return {step:0,sec:{},pg:{},tip:{},cash:0}}}
const secN=()=>SECB.filter(s=>S().sec[s.id]).length;
const pgN=()=>PGB.filter(p=>S().pg[p.id]).length;
const nextWho=()=>{const k=S().step;return k<NSTEP?CHB[k].who:null};
const holding=()=>{const k=S().step;return k>=1&&k<=ITB.length?ITB[k-1]:null};
const idxOf=id=>{const i=TRB.findIndex(t=>t.id===id);return i};   /* trader order = first step they trade at */

/* give a page once; returns the page or null */
function givePage(id){const p=PGBY[id];if(!p||S().pg[id])return null;S().pg[id]=dayB();return p}
/* the hat: the game's own «Sombrero vueltiao» (tanboonie); if you already own it you get its price */
function giveHat(){try{const L=st.look;if(!L)return {new:false,refund:0};if(!Array.isArray(L.own))L.own=[];
  if(!L.own.includes("tanboonie")){L.own.push("tanboonie");return {new:true,refund:0}}cashB(120);S().cash+=120;return {new:false,refund:120}}catch(_){return {new:false,refund:0}}}
function wearHat(on){try{if(!st.look)return false;if(on){if(!(st.look.own||[]).includes("tanboonie"))return false;st.look.hat="tanboonie"}else if(st.look.hat==="tanboonie")st.look.hat="none";
  saveB();try{updHud()}catch(_){}return true}catch(_){return false}}
const wearing=()=>{try{return st.look&&st.look.hat==="tanboonie"}catch(_){return false}};

/* complete the trade at trader id. Only the next trader in order can trade: steps can't be skipped. */
function completeB(id,ok){const b=S(),k=b.step;if(k>=NSTEP||CHB[k].who!==id)return null;const c=CHB[k];
  b.step=k+1;const r={step:b.step,ok:!!ok,item:c.give!=null?ITB[c.give]:null,tip:0,cash:0,page:null,hat:null,hint:c.hint,right:c.ask?c.ask.opts.find(o=>o[1])[0]:null,why:c.ask?c.ask.why:null};
  if(ok&&c.tip){b.tip[k]=1;cashB(c.tip);b.cash+=c.tip;r.tip=c.tip}
  if(c.cash){cashB(c.cash);b.cash+=c.cash;r.cash=c.cash}
  if(c.page)r.page=givePage(c.page);
  if(c.hat){r.hat=giveHat();b.hat=dayB()}
  if(b.step>=NSTEP)b.done=dayB();
  saveB();return r}
/* find a secret once; pays once, may hold a page; all 20 pay a bonus once */
function findB(id){const s=SECBY[id],b=S();if(!s||b.sec[id])return null;b.sec[id]=dayB();cashB(s.cash);b.cash+=s.cash;
  const r={s,cash:s.cash,page:s.page?givePage(s.page):null,n:secN(),all:0};
  if(r.n>=SECB.length&&!b.all){b.all=dayB();cashB(ALL_BONUS);b.cash+=ALL_BONUS;r.all=ALL_BONUS}
  saveB();return r}
const secAt=(x,y)=>SECB.find(s=>s.x===x&&s.y===y&&!S().sec[s.id])||null;

/* what a trader says right now (no state change): a trade, or an idle line with a hint */
function talkPages(id){const t=TRBY[id];if(!t)return null;const b=S(),k=b.step,L=(who,l)=>({k:"line",who,es:l[0],en:l[1]});
  if(k<NSTEP&&CHB[k].who===id){const c=CHB[k];return {trade:true,pages:c.lines.map(l=>L(t.n,l)).concat([{k:"ask",who:t.n,es:c.ask.es,en:c.ask.en,opts:c.ask.opts.map(o=>({t:o[0],ok:!!o[1]}))}])}}
  const pages=[];const mine=CHB.reduce((a,c,i)=>c.who===id?a.concat(i):a,[]);const doneAll=mine.every(i=>i<k);
  if(k===0)pages.push(L(t.n,t.bark));
  else if(doneAll)pages.push(L(t.n,t.done));
  else pages.push(L(t.n,t.mid||t.bark));
  const h=holding(),nw=nextWho();
  if(h&&nw&&nw!==id){const n=TRBY[nw];pages.push(L(t.n,["Eso no es pa' mí. Eso es pa' "+n.n+".","That's not for me. That's for "+n.en+"."]))}
  return {trade:false,pages}}

/* ---------- the card (modal; pad focus, Ⓐ and Ⓑ come from the game's own controller layer) ---------- */
function ovEl(){return B129.ov&&B129.ov.el}
function openOv(o){closeOv(true);try{held=null}catch(_){}try{window.Q110=null}catch(_){}
  const el=document.createElement("div");el.id="b129ov";el.className="overlay b129ov hz-nogl";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");
  el.setAttribute("aria-label",o.title||"El barrio vivo");
  B129.ov=Object.assign({i:0,el,res:null},o);
  /* a click on the dimmed backdrop closes (mouse only; the card's buttons are wired one by one in renderOv) */
  if(el.addEventListener)el.addEventListener("click",e=>{if(e.target===el)closeOv()});
  try{document.body.appendChild(el)}catch(_){}renderOv();return B129.ov}
function closeOv(quiet){const O=B129.ov;if(!O)return;B129.ov=null;B129.swallow=nowB()+350;try{O.el.remove()}catch(_){}if(!quiet&&O.after)try{O.after()}catch(_){}}
function actB(a){const O=B129.ov;if(!O)return;
  if(a==="next")return ovNext();if(a==="x")return closeOv();
  if(a==="nav"){const id=nextWho();closeOv(true);navB(id);return}
  if(a==="hat"){wearHat(!wearing());renderOv();return}
  if(a==="guia"){closeOv(true);openGuia();return}}
function ovNext(){const O=B129.ov;if(!O)return;const p=O.pages[O.i];if(!p||p.k==="ask")return;if(O.i>=O.pages.length-1)return closeOv();O.i++;renderOv()}
function ovPick(i){const O=B129.ov;if(!O)return null;const p=O.pages[O.i];if(!p||p.k!=="ask"||p.pick!=null)return null;const o=p.opts[i];if(!o)return null;p.pick=i;
  const r=completeB(O.trader,o.ok);sfxB(o.ok?"ok":"tap");if(r)sfxB("cash");
  O.pages.push(resPage(O.trader,r,o.ok));O.i=O.pages.length-1;renderOv();return r}
function btn(a,label,en,primary,extra){return `<button type="button" class="b129b${primary?" b129go":""}" data-b129="${a}"${primary?" data-b129p=\"1\"":""}${extra||""}>${label}${en?`<span class="b129en">${escB(en)}</span>`:""}</button>`}
const closeBtn=()=>`<button type="button" class="b129b b129x" data-b129="x" aria-label="Cerrar · Close">✕${chipB("B")}</button>`;
function renderOv(){const O=B129.ov;if(!O)return;const p=O.pages[O.i],el=O.el;if(!p)return;
  let h=`<div class="win b129card"><div class="b129hd"><span>${escB(O.ic||"💬")} ${escB(O.title||"")}${O.sub?`<span class="b129en">${escB(O.sub)}</span>`:""}</span>${closeBtn()}</div>`;
  if(p.k==="line"){h+=`<div class="b129who">${escB(p.who)}:</div><div class="b129es" lang="es">«${escB(p.es)}»</div><div class="b129en">${escB(p.en)}</div>`+
      `<div class="b129row">${btn("next",padA()+" "+(O.i>=O.pages.length-1?"Listo":"Seguir"),O.i>=O.pages.length-1?"Done":"Continue",true)}</div>`;playB(p.es)}
  else if(p.k==="ask"){h+=`<div class="b129who">${escB(p.who)}:</div><div class="b129es" lang="es">«${escB(p.es)}»</div><div class="b129en">${escB(p.en)}</div>`+
      `<div class="b129q">¿Qué le contestas?<span class="b129en">What do you answer?</span></div><div class="b129opts">`+
      p.opts.map((o,i)=>`<button type="button" class="b129o" data-b129o="${i}"${i===0?" data-b129p=\"1\"":""} lang="es"><span class="k">${i+1}</span>${escB(o.t)}</button>`).join("")+`</div>`+
      hintB([["DP","elige"],["A","contesta"],["B","cerrar"]]);playB(p.es)}
  else h+=p.html+`<div class="b129row">${btn("next",padA()+" Seguir","Continue",true)}${(p.btns||[]).map(b=>b==="hat"?btn("hat",wearing()?"🎩 Quitármelo":"🎩 Ponérmelo",wearing()?"Take it off":"Put it on",false):b==="nav"?btn("nav","🧭 Llévame","Take me there",false):b==="guia"?btn("guia","📜 Ver la Guía","Open the Guide",false):"").join("")}</div>`;
  el.innerHTML=h+`</div>`;
  try{if(el.querySelectorAll)el.querySelectorAll("button[data-b129],button[data-b129o]").forEach(b=>b.onclick=()=>{if(B129.ov!==O)return;
    if(b.hasAttribute("data-b129o"))ovPick(+b.getAttribute("data-b129o"));else actB(b.getAttribute("data-b129"))})}catch(_){}
  setTimeout(()=>{try{const f=el.querySelector("[data-b129p]");if(f&&B129.ov&&B129.ov.el===el)f.focus({preventScroll:true})}catch(_){}},0)}
function resPage(id,r,ok){const t=TRBY[id];let h="";
  if(!r)return {k:"res",html:`<div class="b129es">…</div>`,btns:[]};
  h+=ok?`<div class="b129ok">✅ ¡Eso! +$${r.tip} de propina<span class="b129en">Nice! +$${r.tip} tip</span></div>`
       :`<div class="b129miss"><b>${escB(t.n)}:</b> <span lang="es">«Se dice: ${escB(r.right)}»</span><span class="b129en">It's said: «${escB(r.right)}»</span>`+
        `<div class="b129small" lang="es">${escB(r.why[0])}</div><span class="b129en">${escB(r.why[1])}</span><div class="b129small">Sin propina esta vez.<span class="b129en">No tip this time.</span></div></div>`;
  if(r.item)h+=`<div class="b129got">${r.item.ic} Recibiste <b lang="es">${escB(r.item.es)}</b><span class="b129en">You got ${escB(r.item.en)}</span></div>`;
  if(r.page)h+=`<div class="b129got">📜 ¡Una página de la Guía de Cartagena 1985! (${pgN()}/${PGB.length})<span class="b129en">A page of the 1985 Cartagena Guide! (${pgN()}/${PGB.length})</span></div>`;
  if(r.hat)h+=r.hat.new?`<div class="b129got">🎩 El vueltiao ya está en tu armario.<span class="b129en">The vueltiao is in your wardrobe now. Wear it from here, the Guide or La Tienda.</span></div>`
                       :`<div class="b129got">🎩 Ya tenías un vueltiao: te pagan +$${r.hat.refund}.<span class="b129en">You already had a vueltiao, so you get +$${r.hat.refund}.</span></div>`;
  if(r.cash)h+=`<div class="b129got">💰 +$${r.cash}</div>`;
  if(r.step>=NSTEP)h+=`<div class="b129ok">🏁 ¡Trueque completo!<span class="b129en">Trade chain complete!</span></div>`;
  h+=`<div class="b129hint">🧭 ${escB(r.hint[0])}<span class="b129en">${escB(r.hint[1])}</span></div>`;
  const btns=[];if(r.hat&&r.hat.new)btns.push("hat");if(nextWho())btns.push("nav");else btns.push("guia");
  return {k:"res",html:h,btns}}

/* ---------- opening things ---------- */
function openTrader(id){const t=TRBY[id],tp=talkPages(id);if(!t||!tp)return null;
  return openOv({ic:"💬",title:t.n+", "+t.role,sub:t.en+", "+t.ren,trader:tp.trade?id:null,pages:tp.pages})}
function openSecret(s){const r=findB(s.id);if(!r)return null;sfxB("cash");
  let h=`<div class="b129found">${s.ic}</div><div class="b129es" lang="es"><b>${escB(s.es)}</b></div><div class="b129en">${escB(s.en)}</div>`+
    `<div class="b129who" style="margin-top:8px">Señor Totumo:</div><div class="b129es" lang="es">«${escB(s.prize[0])}»</div><div class="b129en">${escB(s.prize[1])}</div>`+
    `<div class="b129got">💰 +${r.cash} · ✨ ${r.n}/${SECB.length}</div>`;
  if(r.n===1)h+=`<div class="b129small" lang="es">Señor Totumo es el volcán de lodo de El Totumo, cerca de Cartagena. Le encanta dar premios.<span class="b129en">Señor Totumo is the El Totumo mud volcano near Cartagena. He loves handing out prizes.</span></div>`;
  if(r.page)h+=`<div class="b129got">📜 ¡Debajo había una página de la Guía de Cartagena 1985! (${pgN()}/${PGB.length})<span class="b129en">Underneath was a page of the 1985 Cartagena Guide! (${pgN()}/${PGB.length})</span></div>`;
  if(r.all)h+=`<div class="b129ok">🏆 ¡Los encontraste todos! Señor Totumo te da +$${r.all}.<span class="b129en">You found them all! Señor Totumo gives you +$${r.all}.</span></div>`;
  return openOv({ic:"✨",title:"¡Un secreto del barrio!",sub:"A barrio secret!",pages:[{k:"res",html:h,btns:["guia"]}]})}
function navB(id){const n=id&&typeof NPCS!=="undefined"?NPCS.find(x=>x.id===id):null;if(!n)return false;
  const go=()=>{try{setNav({npc:id},n.n);if(st.nav){autoWalk=true;try{updHud()}catch(_){}try{navRefresh()}catch(_){}try{autoStep()}catch(_){}
      try{toast("🧭 Rumbo a "+n.n+" · Heading to "+n.en)}catch(_){}}}catch(e){console.warn("b129 nav",e)}};
  try{if(typeof mode!=="undefined"&&mode!=="world"){toWorld();setTimeout(go,150)}else go()}catch(_){go()}return true}

/* ---------- 📜 Guía screen ---------- */
function guiaB(){const b=S(),k=b.step,h0=holding(),nw=nextWho(),own=(()=>{try{return (st.look.own||[]).includes("tanboonie")}catch(_){return false}})();
  const steps=CHB.map((c,i)=>{const t=TRBY[c.who],it=c.give!=null?ITB[c.give]:null;
    if(i<k)return `<div class="b129st">✅ <b>${escB(t.n)}</b>${it?` → ${it.ic} <span lang="es">${escB(it.es)}</span>`:" → 💰"}</div>`;
    if(i===k)return `<div class="b129st b129now">➡️ <b>${escB(t.n)}</b>, ${escB(t.role)}<span class="b129en">${escB(t.en)}, ${escB(t.ren)}</span></div>`;
    return `<div class="b129st b129muted">⬜ ¿…?</div>`}).join("");
  const cur=k<NSTEP?(k===0?["Empieza en Bazurto: Seño Edelmira, la del pescado, necesita un favor.","Start at Bazurto: Seño Edelmira, the fish seller, needs a favor."]:CHB[k-1].hint):CHB[NSTEP-1].hint;
  const pages=PGB.map(p=>{if(!b.pg[p.id])return `<div class="b129pg b129lost" tabindex="0">🧩 <b>Página perdida</b><span class="b129en">Lost page: a neighbour or a secret has it.</span></div>`;
    return `<div class="b129pg" tabindex="0"><div class="b129pgt">📜 ${escB(p.t[0])}<span class="b129en">${escB(p.t[1])}</span></div>`+
      p.hints.map(x=>`<div class="b129ph">${b.sec[x[2]]?"✅":"•"} <span lang="es">${escB(x[0])}</span><span class="b129en">${escB(x[1])}</span></div>`).join("")+`</div>`}).join("");
  const secs=SECB.map(s=>b.sec[s.id]?`<div class="b129sc" title="${escB(s.en)}">${s.ic} <span lang="es">${escB(s.es)}</span></div>`:`<div class="b129sc b129muted">❔</div>`).join("");
  view.innerHTML=`<div class="stack e108 b129g hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📜 Guía de Cartagena 1985</h1><button class="btn sm" id="b129bk" type="button" aria-label="Volver · Back">◀ Volver ${chipB("B")}</button></div>
   <div class="b129en">El barrio vivo: trades, secrets and a torn guidebook from 1985.</div>
   <div class="win stack"><div class="b129cnt"><span>✨ Secretos <b>${secN()}/${SECB.length}</b></span><span>📜 Páginas <b>${pgN()}/${PGB.length}</b></span><span>🔁 Trueque <b>${Math.min(k,NSTEP)}/${NSTEP}</b></span><span>💰 $${b.cash}</span></div>
    <div class="b129en">Secrets · pages · trade steps · pesos earned here. Secrets sparkle when you're close: step on them or face them and press ${padA()}.</div></div>
   <div class="win stack"><div class="lbl">🔁 El trueque de Bazurto<span class="b129en">The Bazurto trade chain</span></div>${steps}
    ${h0?`<div class="b129got">Llevas: ${h0.ic} <b lang="es">${escB(h0.es)}</b><span class="b129en">You're carrying ${escB(h0.en)}</span></div>`:""}
    <div class="b129hint">🧭 <span lang="es">${escB(cur[0])}</span><span class="b129en">${escB(cur[1])}</span></div>
    <div class="b129row">${nw?`<button class="btn gold" id="b129go" type="button">🧭 Llévame ${chipB("A")}<span class="b129en">Take me there</span></button>`:""}${own?`<button class="btn" id="b129hat" type="button">${wearing()?"🎩 Quitarme el vueltiao":"🎩 Ponerme el vueltiao"}<span class="b129en">${wearing()?"Take off the vueltiao":"Wear the vueltiao"}</span></button>`:""}</div></div>
   <div class="win stack"><div class="lbl">📜 Páginas de la Guía<span class="b129en">Guide pages</span></div>${pages}</div>
   <div class="win stack"><div class="lbl">✨ Secretos encontrados ${secN()}/${SECB.length}<span class="b129en">Secrets found. Señor Totumo hands out a prize for each one.</span></div><div class="b129grid" tabindex="0" aria-label="Secretos ${secN()}/${SECB.length}">${secs}</div></div></div>`;
  const q=x=>view.querySelector(x);
  const bk=q("#b129bk");if(bk)bk.onclick=()=>{try{toWorld()}catch(_){}};
  const go=q("#b129go");if(go)go.onclick=()=>navB(nextWho());
  const ht=q("#b129hat");if(ht)ht.onclick=()=>{wearHat(!wearing());guiaB()};
  setTimeout(()=>{try{const f=q("#b129go")||q("#b129hat")||q(".b129pg")||bk;if(f)f.focus({preventScroll:true})}catch(_){}},30)}
function openGuia(){try{openScreen(guiaB)}catch(e){console.warn("b129 guia",e)}}

/* ---------- map: traders, sparkles, «!» ---------- */
function installNpcsB(){if(typeof NPCS==="undefined")return 0;let n=0;
  TRB.forEach(t=>{try{if(typeof GEN!=="undefined"&&GEN&&!GEN[t.id])GEN[t.id]=t.gen}catch(_){}try{if(typeof GENC!=="undefined"&&GENC&&!GENC[t.c])GENC[t.c]=t.gen}catch(_){}
    try{if(typeof NSTILL!=="undefined"&&!NSTILL.includes(t.id))NSTILL.push(t.id)}catch(_){}
    if(!NPCS.some(o=>o.id===t.id)){NPCS.push({id:t.id,n:t.n,x:t.x,y:t.y,hx:t.x,hy:t.y,c:t.c,dir:"down",lines:[t.bark[0]]});n++}});return n}
/* a trader the player nudged aside (npcYield) drifts home once you're 3+ tiles away */
function homeB(){if(typeof NPCS==="undefined"||typeof P==="undefined")return;TRB.forEach(t=>{const n=NPCS.find(o=>o.id===t.id);if(!n||(n.x===t.x&&n.y===t.y))return;
  if(chebB(P,t)<3||chebB(P,n)<2)return;try{if(npcAt(t.x,t.y))return}catch(_){}n.x=t.x;n.y=t.y;n.mt=null;n.dir="down"})}
function hashB(id){let h=7;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;return h}
function starB(cx,x,y,r,a){cx.save();cx.globalAlpha=a;cx.fillStyle="#FFF6C8";cx.beginPath();cx.moveTo(x,y-r);cx.lineTo(x+r*.28,y-r*.28);cx.lineTo(x+r,y);cx.lineTo(x+r*.28,y+r*.28);
  cx.lineTo(x,y+r);cx.lineTo(x-r*.28,y+r*.28);cx.lineTo(x-r,y);cx.lineTo(x-r*.28,y-r*.28);cx.closePath();cx.fill();cx.restore()}
function frameB(cx,camX,camY,s,t,T){if(!cx||typeof P==="undefined"||typeof mode==="undefined"||mode!=="world")return;const now=nowB(),W=cx.canvas.width,H=cx.canvas.height,b=S();
  if(++B129.fr%90===0)homeB();
  /* sparkles: every ~2.8 s for 0.8 s, only within 5 tiles, never on a secret already found */
  for(const sc of SECB){if(b.sec[sc.id]||chebB(P,sc)>5)continue;const ph=((now/1000)+(hashB(sc.id)%97)*.29)%2.8;if(ph>.8)continue;
    const x=(sc.x*T-camX+8)*s,y=(sc.y*T-camY+6)*s;if(!(x>-20&&x<W+20&&y>-20&&y<H+20))continue;const k=ph/.8,a=Math.sin(Math.PI*k);
    starB(cx,x+Math.cos(hashB(sc.id))*3*s,y,(1.8+2.6*a)*s,.95*a);if(a>.5)starB(cx,x-4*s,y+4*s,1.4*s,.6*a)}
  /* gold «!» over the next trader, like the game's quest marks */
  const nw=b.step<NSTEP?CHB[b.step].who:null,n=nw&&typeof NPCS!=="undefined"?NPCS.find(o=>o.id===nw):null;
  if(n&&Math.abs(n.x-P.x)<=20&&Math.abs(n.y-P.y)<=14){const x=(n.x*T-camX+8)*s,y=(n.y*T-camY-3+Math.sin(now/200)*1.5)*s-(typeof HD==="function"&&HD()?8*s:0);
    if(x>0&&x<W&&y>0&&y<H){cx.save();cx.fillStyle="#FFC93C";cx.strokeStyle="#1A1300";cx.lineWidth=Math.max(1,s/2);cx.font=`${Math.round(8*s)}px "Press Start 2P", monospace`;cx.textAlign="center";
      cx.strokeText("!",x,y);cx.fillText("!",x,y);cx.restore()}}}
function arriveB(){if(B129.ov||typeof P==="undefined")return;try{if(mode!=="world"||dlgOpen)return}catch(_){return}
  try{if(autoWalk)return}catch(_){}if(document.getElementById("w128card"))return;const sc=secAt(P.x,P.y);if(sc)openSecret(sc)}

/* ---------- wrappers ---------- */
function installWrapB(){
  if(typeof talkTo==="function"&&!talkTo.__b129){const f=talkTo;talkTo=function(n){if(n&&TRBY[n.id]){try{
      n.dir={up:"down",down:"up",left:"right",right:"left"}[P.dir]||"down";if(st.nav&&st.nav.npc===n.id)clearNav();openTrader(n.id)}catch(e){console.warn("b129 talk",e)}return}
    return f.apply(this,arguments)};talkTo.__b129=1}
  if(typeof interact==="function"&&!interact.__b129){const f=interact;interact=function(){if(B129.ov||nowB()<B129.swallow)return;
    try{if(mode==="world"&&!dlgOpen&&!document.getElementById("w128card")){const fc=facing();let sc=null;if(!npcAt(fc.x,fc.y))sc=secAt(fc.x,fc.y);if(!sc)sc=secAt(P.x,P.y);
      if(sc){openSecret(sc);return}}}catch(e){console.warn("b129 interact",e)}
    return f.apply(this,arguments)};interact.__b129=1}
  if(typeof tryMove==="function"&&!tryMove.__b129){const f=tryMove;tryMove=function(){if(B129.ov)return;return f.apply(this,arguments)};tryMove.__b129=1}
  {const m0=window.HZmap112;window.HZmap112=function(cx,camX,camY,s,t,T){if(m0)try{m0.apply(this,arguments)}catch(_){}try{frameB(cx,camX,camY,s,t,T)}catch(_){}}}
  {const a0=window.HZarr112;window["HZarr112"]=function(){if(a0)try{a0.apply(this,arguments)}catch(_){}try{arriveB()}catch(e){console.warn("b129 arrive",e)}}}
  if(typeof renderMenu==="function"&&!renderMenu.__b129){const f=renderMenu;renderMenu=function(){const r=f.apply(this,arguments);try{if(!document.getElementById("b129menu")){
      const h=`<button class="btn wide" id="b129menu">📜 Guía de Cartagena 1985 · secrets and trades <span class="chip small">✨ ${secN()}/${SECB.length}</span></button>`;
      const a=document.getElementById("barBtn")||document.getElementById("lifeBtn");if(a)a.insertAdjacentHTML("afterend",h);else{const s=view.querySelector(".stack");if(s)s.insertAdjacentHTML("beforeend",h)}
      const bt=document.getElementById("b129menu");if(bt)bt.onclick=openGuia}}catch(e){console.warn("b129 menu",e)}return r};renderMenu.__b129=1}
  try{addEventListener("keydown",keyB,true)}catch(_){}}
/* keyboard: the card owns the keys while it is up (arrows move focus, 1-3 pick, Enter confirms, Esc closes); Esc leaves the Guía */
function keyB(e){const O=B129.ov,k=e.key;
  if(!O){try{if(k==="Escape"&&mode==="screen"&&view&&view.querySelector&&view.querySelector(".b129g")){e.preventDefault();e.stopImmediatePropagation();toWorld()}}catch(_){}return}
  const el=O.el,p=O.pages[O.i];let used=true;
  const list=()=>{try{return [...el.querySelectorAll("button")]}catch(_){return []}};
  if(k==="Escape"||k==="Backspace")closeOv();
  else if(/^[1-9]$/.test(k)&&p&&p.k==="ask")ovPick(+k-1);
  else if(k==="ArrowUp"||k==="ArrowDown"||k==="ArrowLeft"||k==="ArrowRight"||/^[wasdWASD]$/.test(k)){const L=list();if(L.length){const i=L.indexOf(document.activeElement),d=/ArrowUp|ArrowLeft|^[wWaA]$/.test(k)?-1:1;
      const j=i<0?0:(i+d+L.length)%L.length;try{L[j].focus({preventScroll:true})}catch(_){}}}
  else if(k==="Enter"||k===" "||k==="z"||k==="Z"){const a=document.activeElement;if(a&&el.contains&&el.contains(a)&&a.tagName==="BUTTON")a.click();else{const f=el.querySelector("[data-b129p]");if(f)f.click()}}
  else used=false;
  if(used){e.preventDefault();e.stopImmediatePropagation()}}

/* ---------- style: Deck-size text (12 px minimum), 44 px targets, wood-panel colours ---------- */
function cssB(){if(document.getElementById("b129css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="b129css">
#b129ov{z-index:60;background:rgba(10,8,6,.55)}
#b129ov .b129card{width:min(94vw,460px);max-height:86vh;overflow:auto;background:rgba(42,29,20,.97);color:#f3e6cc;border:2px solid #e9b23c;border-radius:8px;padding:12px 14px;font:15px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.35);isolation:isolate}
.b129hd{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-weight:700;color:#e9b23c;font-size:14px;margin-bottom:6px}
.b129who{font-weight:700;font-size:14px;color:#ffd98a}.b129es{font-size:16px;margin-top:2px}
.b129en{display:block;font-size:12px!important;opacity:.82;font-weight:400;line-height:1.3;margin-top:2px}
.b129q{font-weight:700;font-size:14px;margin-top:10px}
.b129row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.b129b{min-height:44px;min-width:44px;padding:6px 12px;font-size:15px;border-radius:6px;border:2px solid #8a6a3c;background:#3a2a1c;color:#f3e6cc;cursor:pointer;text-align:left}
.b129go{border-color:#e9b23c;background:#e9b23c;color:#2a1700;font-weight:700}.b129go .b129en{opacity:.9}
.b129x{padding:4px 10px;min-height:44px;min-width:44px;font-size:16px;flex:none}
body:not([data-input=pad]) .b129pad{display:none!important}body[data-input=pad] .b129kb{display:none!important}
body[data-input=pad] .b129o .k{display:none}
.b129b .hz-b,.b129g .hz-b{margin-left:4px}.b129go .hz-b{margin:0 4px 0 0}
.b129hint2{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:13px;opacity:.9;margin-top:8px}.b129hint2 span{display:inline-flex;gap:4px;align-items:center}
.b129g .b129grid:focus-visible,.b129g .b129grid.hz-pf{outline:3px solid #FFC93C;outline-offset:2px}
.b129opts{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.b129o{min-height:44px;text-align:left;padding:8px 10px;font-size:16px;border-radius:6px;border:2px solid #8a6a3c;background:#3a2a1c;color:#f3e6cc;cursor:pointer}
.b129o .k{display:inline-block;min-width:1.5em;color:#e9b23c;font-weight:700}
#b129ov button:focus-visible,#b129ov button.hz-pf,#b129ov button:focus{outline:3px solid #fff4d0;outline-offset:2px}
.b129ok{font-weight:700;font-size:15px;margin-top:6px;color:#bfe8a0}.b129miss{margin-top:6px;font-size:15px}.b129small{font-size:13px;margin-top:4px}
.b129got{margin-top:8px;font-size:15px}.b129hint{margin-top:10px;padding:8px;border:1px dashed #e9b23c;border-radius:6px;font-size:14px}
.b129found{font-size:34px;line-height:1.1;text-align:center}
.b129g .b129cnt{display:flex;gap:14px;flex-wrap:wrap;font-size:15px}
.b129g .b129st{font-size:14px;margin-top:2px}.b129g .b129now{font-size:15px}.b129g .b129muted{opacity:.6}
.b129g .b129pg{padding:8px;border:1px solid rgba(233,178,60,.45);border-radius:6px;font-size:14px}.b129g .b129lost{opacity:.75}
.b129g .b129pg:focus-visible,.b129g .b129pg.hz-pf{outline:3px solid #FFC93C;outline-offset:2px}
.b129g .b129pgt{font-weight:700;font-size:15px}.b129g .b129ph{margin-top:4px}
.b129g .b129grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px;font-size:14px}
.b129g .b129row{display:flex;gap:8px;flex-wrap:wrap}.b129g .btn .b129en{font-weight:400}
</style>`)}

/* ---------- hub entry ---------- */
function registerB(){window.HZparcheMods=window.HZparcheMods||[];if(window.HZparcheMods.some(m=>m&&m.id==="b129"))return;
  window.HZparcheMods.push({id:"b129",icon:"📜",es:"El barrio vivo",en:"Street trades, 20 secrets and the 1985 guide",rank:0,available:()=>true,
    badge:()=>"✨ "+secN()+"/"+SECB.length,open:openGuia})}

/* ---------- debug: teleport next to a trader or a secret (window.HZbarrio129.debug.tp("t1") / tp("cangrejo") / tp()) ---------- */
function tpB(target){let tg=null;
  if(target==null){const nw=nextWho();tg=nw?TRBY[nw]:SECB.find(s=>!S().sec[s.id])||null}
  else if(typeof target==="string")tg=TRBY[target]||TRBY["b129_"+target]||SECBY[target]||null;
  else if(typeof target==="object"&&target.x!=null)tg=target;
  if(!tg)return null;const isSec=!!SECBY[tg.id];
  const tries=[[0,1,"up"],[0,-1,"down"],[1,0,"left"],[-1,0,"right"]];let spot=null;
  for(const[dx,dy,dir]of tries){const x=tg.x+dx,y=tg.y+dy;try{if(!blocked(x,y)){spot={x,y,dir};break}}catch(_){spot={x,y,dir};break}}
  if(!spot)return null;closeOv(true);
  try{if(typeof mode!=="undefined"&&mode!=="world")toWorld()}catch(_){}
  try{held=null}catch(_){}try{autoWalk=false}catch(_){}
  P.x=spot.x;P.y=spot.y;P.dir=spot.dir;P.fx=0;P.fy=0;P.moving=false;try{st.pos={x:P.x,y:P.y,dir:P.dir}}catch(_){}
  try{placePet()}catch(_){}try{updLoc()}catch(_){}saveB();return {x:spot.x,y:spot.y,dir:spot.dir,target:tg.id,secret:isSec}}

/* ---------- boot ---------- */
try{cssB()}catch(_){}
try{installNpcsB()}catch(e){console.warn("b129 npcs",e)}
try{installWrapB()}catch(e){console.warn("b129 wrap",e)}
try{registerB()}catch(e){console.warn("b129 hub",e)}
window.HZbarrio129={state:S,open:openGuia,talk:openTrader,next:nextWho,holding,secrets:()=>({found:secN(),total:SECB.length}),pages:()=>({found:pgN(),total:PGB.length}),
  nav:()=>navB(nextWho()),wearHat,
  debug:{tp:tpB,step:n=>{S().step=Math.max(0,Math.min(NSTEP,n|0));saveB();return S().step},reset:()=>{try{st.b129={}}catch(_){}S();saveB();return S()},
    findAll:()=>{SECB.forEach(s=>findB(s.id));return secN()},where:()=>({traders:TRB.map(t=>[t.id,t.n,t.x,t.y]),secrets:SECB.map(s=>[s.id,s.x,s.y])})}};
window.HZbarrio129_test={B129,TRB,TRBY,ITB,CHB,SECB,SECBY,PGB,PGBY,S,completeB,findB,talkPages,openTrader,openSecret,ovNext,ovPick,closeOv,actB,keyB,frameB,arriveB,
  guiaB,tpB,secAt,secN,pgN,nextWho,holding,installNpcsB,giveHat,wearHat,consts:{NSTEP,ALL_BONUS}};
})();
