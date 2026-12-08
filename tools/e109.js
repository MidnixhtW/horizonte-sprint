const fs=require('fs');const D=JSON.parse(fs.readFileSync('tools/e108.json','utf8'));
Object.assign(D.words,{"vendedora":["vendor",.35],"mangos":["mangos",.6],"mango":["mango",.6],"tres mil":["three thousand",.15],"cinco":["five",.3],"doce mil":["twelve thousand",.15],
"tienda":["shop",.3],"artesana":["craftswoman",.4],"regalo":["gift",.25],"mochila":["woven bag",.2],"ciento veinte mil":["a hundred and twenty thousand",.1],
"policía":["police officer",.7],"plaza":["square",.6],"izquierda":["left",.15],"mesero":["waiter",.25],"limonada de coco":["coconut lemonade",.4],
"islas":["islands",.45],"muelle":["pier",.15],"lancha":["boat",.2],"nueve":["nine",.2],"ochenta mil":["eighty thousand",.1],"reloj":["clock",.2],"pescado":["fish",.2]});
const V="La vendedora",A="La artesana",P="Policía de turismo",M="El mesero",L="El lanchero";
Object.assign(D.enc.kiosco,{scene:"lt_kiosco",xp:30,cash:30});Object.assign(D.enc.casa,{xp:30,use:"Arepas de huevo ×2"});Object.assign(D.enc.bendicion,{xp:20});
D.enc.bazurto={title:"Mangos en Bazurto",theme:"market",scene:"c_bazurto",xp:30,goal:["Mangos para la casa","Buy five mangos for Rina's kitchen"],beats:[
 {who:V,say:"¡A la orden, mi amor! ¿Qué va a llevar?",nar:"Bazurto is loud and hot. The {vendedora} has a pile of yellow {mangos}. She calls everyone mi amor.",w:["mangos","vendedora"],ch:[
  {ic:"🥭",act:"Señalas los mangos",en:"Point at the mangos",ok:1},{say:"¿A cómo están los mangos, seño?",ok:1},
  {ic:"🙅",act:"Dices que no con la cabeza",en:"Shake your head",ok:0,re:{who:V,say:"¿No? Mire estos mangos, mi amor, bien dulcecitos. ¿Le doy?",nar:"She holds up a {mango} and sniffs it, smiling. You nod."}}]},
 {who:V,say:"Tres mil cada uno, mi vida.",nar:"{tres mil} pesos each. Rina asked for {cinco}.",w:["tres mil","cinco"],ch:[
  {say:"¿Cuánto es lo menos si le llevo cinco?",ok:1},{ic:"🖐️",act:"Muestras cinco dedos",en:"Hold up five fingers",ok:1},
  {ic:"💸",act:"Le das cien mil",en:"Hand her a hundred thousand",ok:0,re:{who:V,say:"¡Ay, no, mi amor, eso es mucho! Tres mil cada uno. Guarde eso.",nar:"She pushes the big {billete} back into your hand, laughing, and holds up {cinco} fingers with you."}}]},
 {who:V,say:"Bueno, a usted se los dejo en doce mil los cinco.",nar:"A deal: {doce mil} for all {cinco}. She is already filling a {bolsa}.",w:["doce mil","bolsa"],ch:[
  {say:"¡Listo, trato hecho! Aquí tiene.",ok:1},{ic:"🤝",act:"Le das la mano y pagas",en:"Shake her hand and pay",ok:1},
  {ic:"😕",act:"Le das quince mil",en:"Hand her fifteen thousand",ok:0,re:{who:V,say:"Doce, mi amor, doce mil. Tenga, tres mil de vuelta.",nar:"She counts the change back into your hand: {tres mil}."}}]}],
 bag:"Mangos ×5",end:"You walk out of Bazurto with a heavy {bolsa} of mangos. Rina is going to make juice."};
D.enc.bovedas={title:"Un regalo en Las Bóvedas",theme:"street",scene:"lt_bovedas",xp:30,goal:["Un regalo para la señora Rina","Find a gift for Emily's mom, then ask the way"],beats:[
 {who:A,say:"Estas bóvedas eran depósitos y hoy son tiendas de artesanías. ¿Busca algo?",nar:"Las Bóvedas are old vaults in the city wall. Now each one is a little {tienda}. The {artesana} smiles at you.",w:["tienda","artesana"],ch:[
  {say:"Sí, busco un regalo para la mamá de mi novia.",ok:1},{ic:"🎒",act:"Señalas una mochila de colores",en:"Point at a colorful bag",ok:1},
  {ic:"🤐",act:"Solo dices: no, gracias",en:"Just say no thanks",ok:0,re:{who:A,say:"¿Seguro? Tengo regalos bonitos. ¿Es para la mamá de su novia?",nar:"She sees Emily next to you and winks. A {regalo} for Rina. You nod."}}]},
 {who:A,say:"Esta mochila wayuu está tejida a mano. Cuesta ciento veinte mil.",nar:"Wayuu women from La Guajira wove this {mochila} by hand. It costs {ciento veinte mil}.",w:["mochila","ciento veinte mil"],ch:[
  {say:"Es preciosa. Me la llevo.",ok:1},{ic:"💳",act:"Pagas y sonríes",en:"Pay and smile",ok:1},
  {ic:"😳",act:"Abres los ojos: ¡qué cara!",en:"Your eyes go wide at the price",ok:0,re:{who:A,say:"Es tejida a mano, mi amor. Un mes de trabajo. Pero vale la pena.",nar:"She shows you the tiny stitches. A month of work. You buy the {mochila}."}}]},
 {who:P,say:"Bienvenido a la Ciudad Amurallada. ¿Le puedo ayudar en algo?",nar:"Outside, a {policía} sees you staring at your phone. Emily wants a cold drink in the {plaza}.",w:["policía","plaza"],ch:[
  {say:"Sí, ¿dónde queda la Plaza de Santo Domingo?",ok:1},{ic:"🗺️",act:"Le muestras el mapa",en:"Show him the map",ok:1},
  {ic:"👍",act:"Dices: no, gracias",en:"Say no thanks",ok:0,re:{who:P,say:"¿Seguro? Si busca la plaza, Santo Domingo queda cerquita.",nar:"He points down the street toward the {plaza}. You smile and nod."}}]},
 {who:P,say:"Siga derecho tres cuadras y luego a la izquierda.",nar:"He points straight ahead, holds up three fingers, then turns his hand to the {izquierda}.",w:["izquierda"],ch:[
  {say:"Derecho tres cuadras y a la izquierda. ¡Muchas gracias!",ok:1},{ic:"🚶",act:"Caminas derecho",en:"Walk straight ahead",ok:1},
  {ic:"➡️",act:"Caminas a la derecha",en:"Walk off to the right",ok:0,re:{who:P,say:"¡No, no! Por allá no. A la izquierda, a la izquierda.",nar:"He laughs and points the other way. {izquierda} is left."}}]}],
 bag:"Mochila wayuu",end:"The {mochila} is in your bag for Rina. Three blocks to the {plaza}.",next:"plaza"};
D.enc.plaza={title:"Limonada en Santo Domingo",theme:"cafe",scene:"lt_santodomingo",xp:30,goal:["Una limonada con Emily","Sit down for a cold drink with Emily"],beats:[
 {who:M,say:"Buenas, ¿mesa para cuántos?",nar:"A {mesero} in a white shirt waves you to the tables. Botero's bronze lady lies in the middle of the {plaza}.",w:["mesero","mesa"],ch:[
  {ic:"✌️",act:"Levantas dos dedos",en:"Hold up two fingers",ok:1},{say:"Para dos, por favor.",ok:1},
  {ic:"🤔",act:"Le dices: sí",en:"Just say yes",ok:0,re:{who:M,say:"¿Sí? ¿Para cuántos? ¿Dos? Listo, por aquí, mesa para dos.",nar:"He counts you and Emily, one, {dos}, and pulls out two chairs."}}]},
 {who:M,say:"¿Y qué les provoca?",nar:"It's hot. Emily whispers {limonada de coco} and smiles. The {mesero} waits.",w:["limonada de coco"],ch:[
  {say:"Dos limonadas de coco, por favor.",ok:1},{ic:"👉",act:"Señalas la limonada en la carta",en:"Point at the lemonade on the menu",ok:1},
  {ic:"🧊",act:"Pides dos vasos de hielo",en:"Ask for two glasses of ice",ok:0,re:{who:M,say:"¿Solo hielo? ¿Mejor dos limonadas de coco? Bien frías.",nar:"Emily laughs. He writes down two {limonada de coco}."}}]}],
 end:"Two cold {limonada de coco} arrive. Emily clinks her glass on yours. Best afternoon in the {plaza}."};
D.enc.lancha={title:"La lancha a las islas",theme:"street",scene:"c_lancha",xp:30,goal:["Dos puestos en la lancha","Book a boat to the Rosario Islands for two"],beats:[
 {who:L,say:"¡Islas, islas! ¿Pa' las Islas del Rosario, mi llave?",nar:"At the {muelle}, a man shouts at everyone who walks by. Emily wants a beach day on the {islas}.",w:["islas","muelle"],ch:[
  {say:"Sí, ¿a qué hora sale la lancha?",ok:1},{ic:"👍",act:"Dices que sí con la cabeza",en:"Nod yes",ok:1},
  {ic:"🏃",act:"Sigues caminando",en:"Keep walking",ok:0,re:{who:L,say:"¡Ey, mi llave! Islas del Rosario, playa bonita. ¿Sí o no?",nar:"He jogs after you, smiling. Emily nods yes for you."}}]},
 {who:L,say:"Sale a las nueve del Muelle de la Bodeguita. Son ochenta mil, ida y vuelta.",nar:"The {lancha} leaves at {nueve} in the morning. {ochenta mil} pesos, there and back.",w:["nueve","ochenta mil","lancha"],ch:[
  {say:"¿El almuerzo está incluido?",ok:1},{ic:"🍽️",act:"Haces como que comes",en:"Mime eating",ok:1},
  {ic:"🕗",act:"Señalas las ocho en el reloj",en:"Point at eight on the clock",ok:0,re:{who:L,say:"No, a las ocho no, a las nueve. Nueve en punto, mi llave.",nar:"He taps the {reloj}: {nueve}."}}]},
 {who:L,say:"Sí, almuerzo típico: pescado frito, arroz con coco y patacón.",nar:"Lunch on the island is fried {pescado}, coconut rice and patacón. Emily squeezes your arm.",w:["pescado"],ch:[
  {say:"¡Qué rico! Entonces quiero dos puestos, por favor.",ok:1},{ic:"✌️",act:"Levantas dos dedos y pagas",en:"Hold up two fingers and pay",ok:1}]}],
 bag:"Tiquetes de lancha ×2",end:"Two seats for tomorrow at {nueve}. Emily is already planning the beach."};
fs.writeFileSync('tools/e108.json',JSON.stringify(D,null,1));
const toks=new Set();JSON.stringify(D.enc).replace(/\{([^}{"]+)\}/g,(m,k)=>toks.add(k));console.log('missing words:',[...toks].filter(k=>!D.words[k]));
