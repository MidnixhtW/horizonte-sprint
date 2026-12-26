/* fx159c runtime (s145, Dre agent C: the shop and stalls, pets, upgrades, Ruperto's gadgets, gift scenes, Relicario, Casillero, Dex).
   1. Chance is never sold. Mods bought in «Equipo y estilo › Mejoras» that paid out by luck now pay on fixed turns (a counter, no rolls):
      Four-Leaf Clover (a free supply every Nth right answer, the supply rotates), Net Saver (every Nth failed net comes back) and
      Auto Aim Mk II (3 of every 10 quick strikes crit). Mods that only sold odds or do nothing (Treasure Sense: golden gremlins are
      earned by a perfect fight now; Lucky Streak: «does nothing now, skip it»; Miscelánea: jackpot-chest odds) leave the shelf unless
      you already own them (made non-enumerable, never deleted). «capture chance» texts say what really happens: the net needs fewer
      first-try right answers (capture is decided by accuracy, HZcapNeed, not by a roll).
   2. Spanish first, English as a small sub-line (class en154, so the Inglés setting can hide it): Relicario, Casillero, Dex de gremlins,
      the ☰ quest list and Mochila lines, the old shelves («Equipo y estilo»: tabs, loadout, gear, looks, mods chrome) and the
      battle «Remember it» labels. Exact text -> [Spanish, English or null]; its own table so it never fights fx154d / fx158c.
   3. Small fixes: stall item cards show their pictures again (fx147's «emoji as chrome» rule hid half of them), the inner pad chips in
      stall / taller buttons and tab rows are hidden (the floating chips already mark them), a stall card no longer prints its price
      three times ($330, «$330 · ≈ 11 peleas», «$330 · about 11 fights»).
   One MutationObserver on #view, debounced; one toast wrapper; HZprd wrapped for two keys. Unique names end in 159c. No random calls at all. */
(function(){
if(window.HZfx159c)return;
var D=document;
function V159c(){return D.getElementById("view")}
function S159c(){try{if(typeof st==="undefined")return null;return st.c159=st.c159||{}}catch(e){return null}}
function sv159c(){try{save()}catch(e){}}

/* ---------- 1. chance never sold ---------- */
/* exact rate p with no randomness: the k-th call hits when floor(k*p) steps up (p=.1: every 10th; p=.3: 3 of every 10) */
function every159c(key,p){var s=S159c();if(!s)return false;s.n=s.n||{};var n=s.n[key]||0,e=1e-9;var hit=Math.floor((n+1)*p+e)>Math.floor(n*p+e);s.n[key]=n+1;sv159c();return hit}
window.HZevery159c=every159c;
window.HZrot159c=function(key,arr){var s=S159c();if(!s||!arr||!arr.length)return arr&&arr[0];s.r=s.r||{};var i=(s.r[key]||0)%arr.length;s.r[key]=i+1;sv159c();return arr[i]};
var FIX159c={clover:1,netsaver:1};
try{var _prd159c=window.HZprd;window.HZprd=function(key,p){if(FIX159c[key])return every159c(key,p);return _prd159c?_prd159c.apply(this,arguments):false}}catch(e){}

var MODTXT159c={
 clover:["Cada 10 aciertos en la pelea te regalan un suministro (fijo, no depende de la suerte; va rotando: tinto, pista, truco, Xolo, red).","Every 10th right answer in a fight drops a free supply (fixed turns, no luck; it rotates)."],
 netsaver:["1 de cada 2 redes que fallan vuelve a tu mochila (fijo, no depende de la suerte).","After a failed capture, every 2nd failed net comes back (fixed turns, no luck)."],
 hunter:["Los gremlins del potrero pagan el triple de pesos, y la red te pide 10% menos de aciertos a la primera.","Range gremlins pay 3x pesos, and nets need 10% fewer first-try right answers."]};
var TIER159c={
 clover:[["3 de cada 20 aciertos","3 in every 20 right answers"],["1 de cada 5 aciertos","1 in every 5 right answers"],["1 de cada 4 aciertos","1 in every 4 right answers"],["3 de cada 10 aciertos","3 in every 10 right answers"]],
 netsaver:[["3 de cada 4 redes que fallan vuelven","3 in every 4 failed nets come back"],["toda red que falla vuelve","every failed net comes back"]],
 autoaim:[["3 de cada 10 golpes rápidos salen críticos (fijo, no depende de la suerte)","3 in every 10 quick strikes crit (fixed turns, no luck)"],["todos los golpes rápidos salen críticos","quick strikes always crit"]],
 hunter:[["4x pesos, la red pide 15% menos","4x range pesos, nets need 15% less"],["5x pesos, la red pide 20% menos","5x range pesos, nets need 20% less"],["6x pesos, la red pide 25% menos","6x range pesos, nets need 25% less"],["7x pesos, la red pide 30% menos","7x range pesos, nets need 30% less"]]};
var OFFSHELF159c=["treasure","luckystreak","chestluck"];
function mods159c(){
  if(typeof MODS==="undefined")return;
  Object.keys(MODTXT159c).forEach(function(k){if(MODS[k])MODS[k].d=MODTXT159c[k][0]+" · "+MODTXT159c[k][1]});
  Object.keys(TIER159c).forEach(function(k){var t=TIER159c[k];t.forEach(function(x,i){var mk=MODS[k+(i+2)];if(mk)mk.d="Mejora: "+x[0]+" · Upgrade: "+x[1]+".";
    try{if(typeof MODTIER!=="undefined"&&MODTIER[k]&&MODTIER[k][i]!=null)MODTIER[k][i]=x[0]+" · "+x[1]}catch(e){}})});
  var own=[];try{own=(st.mods&&st.mods.own)||[]}catch(e){}
  Object.keys(MODS).forEach(function(k){var base=k.replace(/\d+$/,"");if(OFFSHELF159c.indexOf(base)<0||own.indexOf(k)>=0)return;
    try{Object.defineProperty(MODS,k,{value:MODS[k],enumerable:false,configurable:true,writable:true})}catch(e){}})}
function honest159c(){
  try{if(typeof PETS!=="undefined"&&PETS.raven)PETS.raven.d="Con ella, la red te pide 10% menos de aciertos a la primera. · Nets need 10% fewer first-try right answers."}catch(e){}
}
try{mods159c();honest159c()}catch(e){window.HZ159cerr=String(e)}

/* ---------- 2. Spanish first ---------- */
var CTR159c=" Contra rivales de ";
var M159c={
/* Relicario */
"Wear up to two. Each one changes a rule of the game while you wear it.":["Puedes llevar dos. Cada una cambia una regla del juego mientras la llevas puesta.","Wear up to two. Each one changes a rule of the game while you wear it."],
"Every 3 right answers in a row restore 5 HP.":["Cada 3 aciertos seguidos te devuelven 5 de vida.","Every 3 right answers in a row restore 5 HP."],
"Every 10 right answers give you a free Pista.":["Cada 10 aciertos te regalan una Pista.","Every 10 right answers give you a free Pista."],
"+15% XP from everything you learn.":["+15% de progreso en todo lo que aprendes.","+15% more progress from everything you learn."],
"Once per battle, your first wrong answer costs no HP.":["Una vez por pelea, tu primer error no te quita vida.","Once per battle, your first wrong answer costs no HP."],
"+$2 for every right answer.":["+$2 por cada acierto.","+$2 for every right answer."],
"+20% strike damage and a wider critical zone.":["+20% de daño en tus golpes y una zona de crítico más ancha.","+20% strike damage and a wider critical zone."],
"+3 seconds on every boss timer.":["+3 segundos en el reloj de cada jefe.","+3 seconds on every boss timer."],
"After a miss, your next right answer pays +10 XP. Mistakes turn into progress.":["Después de un error, tu próximo acierto te suma progreso extra. Equivocarse también es avanzar.","After a miss, your next right answer adds extra progress."],
"Take off":["Quitar","Take off"],
"Yours":["Tuya",null],
"Relics from Cartagena's churches. Each one changes a rule of the game.":["Reliquias de las iglesias de Cartagena. Cada una cambia una regla del juego.","Relics from Cartagena's churches. Each one changes a rule of the game."],
/* Casillero */
"Title":["Título",null],"Skin tone":["Tono de piel",null],"Outfits and hats":["Ropa y sombreros",null],"Gear":["Equipo",null],"Pets":["Mascotas",null],
"Gremlin squad: your partner fights beside you":["Tus gremlins: tu compañero pelea a tu lado",null],
"Wear":["Usar","Wear"],"Wearing":["En uso",null],"Equip":["Equipar","Equip"],"Unequip":["Quitar","Unequip"],"Send home":["Mándalo pa' la casa","Send home"],"Bring along":["Llévatelo","Bring along"],
"Field it":["Ponlo a pelear","Field it"],"Partner":["Compañero",null],"Make partner":["Que sea tu compañero","Make partner"],
"Nothing yet. La Tienda sells weapons, armor, and charms.":["Nada todavía. En La Tienda venden armas, protecciones y amuletos.","Nothing yet. La Tienda sells weapons, armor, and charms."],
"No gremlins yet. Win a range battle in the tall grass, then throw a capture net.":["Todavía no tienes gremlins. Gana una pelea en el monte y tírale la red.","No gremlins yet. Win a range battle in the tall grass, then throw a capture net."],
"No pets yet. Check the pet aisle at La Tienda.":["Todavía no tienes mascotas. Míralas en La Tienda.","No pets yet. Check the pet aisle at La Tienda."],
"No bonuses yet. La Tienda sells gear and pets.":["Todavía no tienes bonos. En La Tienda venden equipo y mascotas.","No bonuses yet. La Tienda sells gear and pets."],
/* titles */
"Everyone starts here":["Todos empiezan aquí","Everyone starts here"],"Heal 10 echoes":["Cura 10 ecos","Heal 10 echoes"],"On Fire":["En racha","On Fire"],
"Get 25 right in a row":["Acierta 25 seguidas","Get 25 right in a row"],"Bank $300 or more in one Bodega 13 run":["Guarda $300 o más en una partida de Bodega 13","Bank $300 or more in one Bodega 13 run"],
"Gremlin Wrangler":["Domador de gremlins","Gremlin Wrangler"],"Catch 5 gremlins":["Atrapa 5 gremlins","Catch 5 gremlins"],"Lightning Rod":["Pararrayos","Lightning Rod"],
"Score 300 in a Lightning round":["Haz 300 puntos en una ronda Relámpago","Score 300 in a Lightning round"],"Bounty Hunter":["Cazarrecompensas","Bounty Hunter"],
"Finish all 3 bounties in one day":["Cobra las 3 recompensas en un mismo día","Finish all 3 bounties in one day"],"Elite Slayer":["Tumbajefes","Elite Slayer"],
"Beat 3 Elite bosses":["Gánales a 3 jefes de élite","Beat 3 Elite bosses"],"Dex Master":["Maestro del Dex","Dex Master"],"Fill all 13 Dex entries":["Llena las 13 casillas del Dex","Fill all 13 Dex entries"],
"Score 90+ on an honest Examen":["Saca 90 o más en un Examen honesto","Score 90+ on an honest Examen"],
/* gremlin skills */
"Cross out one wrong answer (two at Lv 5+).":["Tacha una opción mala (dos desde el nivel 5).","Cross out one wrong answer (two at Lv 5+)."],
"Your next wrong answer does no damage.":["Tu próximo error no te hace daño.","Your next wrong answer does no damage."],
"Stop the question timer and heal 5 HP.":["Para el reloj de la pregunta y te cura 5 de vida.","Stop the question timer and heal 5 HP."],
"Heal 10 HP, +2 per level.":["Te cura 10 de vida, +2 por nivel.","Heal 10 HP, +2 per level."],
"Show the memory hook and cross out one wrong answer.":["Te muestra el truco pa' recordar y tacha una opción mala.","Show the memory hook and cross out one wrong answer."],
"Find $10 (+$3 per level) and a random supply.":["Encuentra $10 (+$3 por nivel) y un suministro al azar.","Find $10 (+$3 per level) and a random supply."],
"Skip this question with no damage. It comes back later.":["Salta esta pregunta sin daño. Vuelve más tarde.","Skip this question with no damage. It comes back later."],
"Cross out two wrong answers.":["Tacha dos opciones malas.","Cross out two wrong answers."],
"Fill your Overdrive meter instantly.":["Te llena la barra de tumbao de una.","Fill your Overdrive meter instantly."],
"Your next right answer pays triple XP and pesos.":["Tu próximo acierto paga el triple de progreso y de pesos.","Your next right answer pays triple progress and pesos."],
"Your next right answer is a guaranteed x3 strike.":["Tu próximo acierto es un golpe x3 seguro.","Your next right answer is a guaranteed x3 strike."],
"Gain $30 (+$10 per level) and 2x pesos for 5 answers.":["Ganas $30 (+$10 por nivel) y el doble de pesos por 5 respuestas.","Gain $30 (+$10 per level) and 2x pesos for 5 answers."],
"Epic":["Épico",null],"Legendary":["Legendario",null],"Exclusive":["Exclusivo",null],"Owned":["Tuyo",null],"Equipped":["Puesto",null],"With you":["Contigo",null],
"Max":["Al tope",null],"Active":["Activo",null],"Apply":["Aplicar","Apply"],"Earned":["Se gana jugando",null],
"Switch on":["Prender","Switch on"],"Switch off":["Apagar","Switch off"],
/* ☰ quests and Mochila */
"Beat El Eco at La Escuelita.":["Gánale a El Eco en La Escuelita.","Beat El Eco at La Escuelita."],
"Win 5 battles in the tall grass of the potrero.":["Gana 5 peleas en el monte del potrero.","Win 5 battles in the tall grass of the potrero."],
"Earn 4 medals by beating building bosses.":["Gana 4 medallas venciendo a los jefes de los edificios.","Earn 4 medals by beating building bosses."],
"Score 400 or more in one shift at La Cafetería.":["Haz 400 puntos o más en un turno en La Cafetería.","Score 400 or more in one shift at La Cafetería."],
"Clear 10 echoes at El Café (lifetime).":["Limpia 10 ecos en El Café (en total).","Clear 10 echoes at El Café (lifetime)."],
"Get 8 of 10 picks right in one Sobremesa round.":["Acierta 8 de 10 en una ronda de Sobremesa.","Get 8 of 10 picks right in one Sobremesa round."],
"Get 5 sequences in perfect order.":["Ordena 5 secuencias sin un error.","Get 5 sequences in perfect order."],
"Earn 8 medals.":["Gana 8 medallas.","Earn 8 medals."],"Earn all 16 medals.":["Gana las 16 medallas.","Earn all 16 medals."],
"Score 90 or higher on El Examen.":["Saca 90 o más en El Examen.","Score 90 or higher on El Examen."],
"Adopt a pet from the pet aisle at La Tienda.":["Adopta una mascota en La Tienda.","Adopt a pet at La Tienda."],
"Capture 5 gremlins in the potrero.":["Atrapa 5 gremlins en el potrero.","Capture 5 gremlins in the potrero."],
"Fill 8 entries in the Gremlin Dex.":["Llena 8 casillas del Dex de gremlins.","Fill 8 entries in the Gremlin Dex."],
"Equip a weapon, armor, and a charm at the same time.":["Ponte un arma, una protección y un amuleto al mismo tiempo.","Equip a weapon, armor, and a charm at the same time."],
"Done":["Hecha",null],"Use":["Usar","Use"],
"Restores 15 HP":["Te devuelve 15 de vida","Restores 15 HP"],"Restores all HP":["Te devuelve toda la vida","Restores all HP"],
"Removes two wrong answers":["Quita dos respuestas malas","Removes two wrong answers"],"Shows the lesson's memory trick":["Te muestra el truco de la lección","Shows the lesson's memory trick"],
"Xolo takes the question with no damage. It comes back later":["Xolo se encarga de la pregunta sin daño. Vuelve más tarde","Xolo takes the question with no damage. It comes back later"],
"Capture net":["Red de captura","Capture net"],"Master net":["Red maestra","Master net"],
"Throw it after you beat a range gremlin to catch it for your Dex":["Tírala cuando le ganes a un gremlin del potrero: si acertaste a la primera lo suficiente, entra a tu Dex","Throw it after you beat a range gremlin; enough first-try right answers and it joins your Dex"],
"A capture that never misses. Save it for Epics and Legendaries":["Atrapa siempre. Guárdala pa' los épicos y legendarios","A capture that never misses. Save it for Epics and Legendaries"],
/* battle «Remember it» box */
"Remember it":["Pa' que no se te olvide",null],"Picture it:":["Imagínatelo:",null],"Swap it:":["Cámbialo:",null],"Lesson hook:":["Truco de la lección:",null],
/* Equipo y estilo (the old shelves) */
"Mods":["Mejoras",null],"Outfits":["Ropa",null],"Hats":["Sombreros",null],"Style":["Estilo",null],"Exit":["Salir",null],
"Damage":["Daño",null],"Armour":["Protección",null],"Crit zone":["Zona de crítico",null],"No charm element yet":["Todavía no tienes amuleto de elemento",null],
"Next upgrade:":["Próxima mejora:",null],"you can afford it":["te alcanza",null],"Every piece owned. Push them to Mk III.":["Ya tienes todo. Súbelos a Mk III.","Every piece owned. Push them to Mk III."],
"Weapon":["Armas",null],"Armor":["Protecciones",null],"Charm":["Amuletos",null],
"Battle mods":["Mejoras de pelea",null],"Economy and progress mods":["Mejoras de plata y progreso",null],"Upgrades: Mk II to Mk V":["Subidas: Mk II a Mk V",null],
"Battle arenas":["Arenas de pelea",null],"Answer orbs":["Bolas de respuesta",null],"Map themes":["Temas del mapa",null],"Menu colors":["Colores del menú",null],
"Recolors the A, B, C, D orbs in battle.":["Cambia el color de las bolas A, B, C y D en la pelea.","Recolors the A, B, C, D orbs in battle."],
"Recolors every menu and screen.":["Cambia el color de todos los menús y pantallas.","Recolors every menu and screen."],
"Mods change how battles play. Every one pays off for answering right or answering fast, and you can switch any of them off. El Examen ignores them. Installed:":["Las mejoras cambian cómo se juegan las peleas. Todas premian acertar o contestar rápido, y puedes apagar cualquiera. El Examen no las tiene en cuenta. Instaladas:",null],
/* looks: English names */
"Black tee and jeans":["Camiseta negra y jean","Black tee and jeans"],"Blue tee and jeans":["Camiseta azul y jean","Blue tee and jeans"],"Ugly holiday sweater":["Suéter navideño feo","Ugly holiday sweater"],
"Gold crown":["Corona dorada","Gold crown"],"Horizonte Pass jacket":["Chaqueta del Horizonte Pass","Horizonte Pass jacket"],"Dragon scale armor":["Armadura de escamas de dragón","Dragon scale armor"],
"Astronaut suit":["Traje de astronauta","Astronaut suit"],"Santa hat":["Gorro de Papá Noel","Santa hat"],"Viking helm":["Casco vikingo","Viking helm"],"Chef whites":["Chaqueta de chef","Chef whites"],
"Tuxedo":["Esmoquin","Tuxedo"],"Knight's plate armor":["Armadura de caballero","Knight's plate armor"],"Ninja garb":["Traje ninja","Ninja garb"],"Superhero suit":["Traje de superhéroe","Superhero suit"],
"Pirate coat":["Casaca de pirata","Pirate coat"],"Red ball cap":["Gorra roja","Red ball cap"],"Black ball cap":["Gorra negra","Black ball cap"],"Top hat":["Sombrero de copa","Top hat"],
"Chef hat":["Gorro de chef","Chef hat"],"Red bandana":["Pañoleta roja","Red bandana"],"Gamer headset":["Audífonos gamer","Gamer headset"],"Red mohawk":["Cresta roja","Red mohawk"],
"Party hat":["Gorrito de fiesta","Party hat"],"Halo":["Aureola","Halo"],"Devil horns":["Cachos de diablo","Devil horns"],"Wizard hat":["Sombrero de mago","Wizard hat"],
"Reindeer antlers":["Cachos de reno","Reindeer antlers"],"Pumpkin head":["Cabeza de ahuyama","Pumpkin head"],"Platinum crown":["Corona de platino","Platinum crown"],
"Pirate hat":["Sombrero de pirata","Pirate hat"],"Fur ushanka":["Gorro ruso de piel","Fur ushanka"]
};
/* looks: descriptions («Earned look.» -> «Lo ganaste jugando.») */
var ENFIX159c={"Straight from the Llanos. ¡Ajá!":"Straight from the Llanos.","Red and blue, like Independiente Cartagena.":"Red and blue."};
var LK159c={
"A plain khaki work shirt.":"Una camisa caqui sencilla, de trabajo.","Comes with the reflective belt look.":"Viene con el cinturón reflectivo.","Ready for El Examen.":"Listo pa'l Examen.",
"Wool poncho for chilly mountain mornings.":"Ruana de lana pa' las mañanas frías de la montaña.","Cool linen for weddings on the coast.":"Lino fresquito pa' los matrimonios en la costa.",
"Your everyday cap.":"Tu gorra de todos los días.","Indoors look.":"Pa' estar bajo techo.","Barrio pride.":"Orgullo de barrio.","Old-school paisa grandpa style.":"Estilo de abuelo paisa, a la antigua.",
"A Barranquilla Carnival classic.":"Un clásico del Carnaval de Barranquilla.","Approved for the Christmas novena.":"Aprobado pa' la novena de Navidad.","Blinding.":"Encandila.",
"Carnival queen energy.":"Pura reina del Carnaval.","Horizonte Pass tier 9 reward.":"Premio del nivel 9 del Horizonte Pass.","Horizonte Pass tier 20 reward. The final flex.":"Premio del nivel 20 del Horizonte Pass. Pa' pantallear al final.",
"San Andresito exclusive.":"Solo en San Andresito.","The yellow jersey. ¡Vamos Colombia!":"La camiseta amarilla. ¡Vamos Colombia!","Breezy linen for the coast.":"Lino fresco pa' la costa.",
"Motor oil not included.":"El aceite de motor no viene incluido.","For your Clinic shifts.":"Pa' tus turnos en la Clínica.","For Bogotá drizzle.":"Pa' la llovizna de Bogotá.",
"Every Colombian building has one. Vest included.":"Todo edificio en Colombia tiene uno. Con chaleco.","Volunteer bomberos. First in, last out.":"Bomberos voluntarios: los primeros en entrar y los últimos en salir.",
"Classic leather. Very Bogotá.":"Cuero clásico. Muy cachaco.","White linen and a red pañoleta. Carnival-ready.":"Lino blanco y pañoleta roja. Listo pa'l Carnaval.",
"Barranquilla's red and white stripes.":"Las rayas rojiblancas de Barranquilla.","The boss gremlins fear this.":"Los gremlins jefes le tienen miedo.","One small step for a costeño.":"Un pequeño paso pa' un costeño.",
"San Andresito exclusive. Urban gray, very quiet.":"Solo en San Andresito. Gris de ciudad, bien calladito.","Captain of a Magdalena riverboat.":"Capitán de un barco del río Magdalena.",
"The paper cap of the paleta vendor.":"El gorrito de papel del paletero.","Sun's out on the beach.":"Pa'l sol de la playa.","Black wool for cold Bogotá mornings.":"Lana negra pa' las mañanas frías de Bogotá.",
"Champeta sound check, one two.":"Prueba de sonido de champeta: uno, dos.","Goes with the bombero suit.":"Va con el traje de bombero.","Feliz Navidad, mi llave.":"Feliz Navidad, mi llave.",
"For conquering the Lecturas.":"Por conquistar las Lecturas.","Green and white, the verdolaga colors.":"Verde y blanco, los colores del Verdolaga.","Red and blue, like Independiente Cartagena.":"Rojo y azul.",
"Bogotá blue. Wear it in the capital.":"Azul bogotano. Pa' ponértela en la capital.","Tan linen for hot afternoons on the coast.":"Lino caqui pa' las tardes calientes de la costa.",
"Cali nights. The dance floor is yours.":"Noches de Cali. La pista es tuya.","Yellow, blue, and red. ¡Vamos Colombia!":"Amarillo, azul y rojo. ¡Vamos Colombia!",
"Climb like the escarabajos, Colombia’s cycling legends.":"Sube como los escarabajos, las leyendas del ciclismo colombiano.","Walking tours of the Walled City.":"Recorridos a pie por la Ciudad Amurallada.",
"Required on the moto. Seen from a mile away.":"Obligatorio en la moto. Se ve desde lejísimos.","Press vest for the radio host's street reports.":"Chaleco de prensa pa' los reportes en la calle.",
"Coffee farms need bees. Bees need respect.":"Las fincas cafeteras necesitan abejas, y las abejas, respeto.","Yellow, sealed, and sweaty. Mosquito season.":"Amarillo, sellado y caluroso. Temporada de zancudos.",
"La Cafetería's finest.":"Lo mejor de La Cafetería.","Colombians call a hoodie a buzo. Gray for early runs.":"En Colombia a esto le dicen buzo. Gris pa' trotar temprano.",
"Colombians call a tracksuit a sudadera. Two stripes, all swagger.":"En Colombia a esto le dicen sudadera. Dos rayas y mucha pinta.","Accordion-ready, straight from Valledupar.":"Lista pa'l acordeón, directo de Valledupar.",
"Paisa muleteer style. Carriel not included.":"Estilo de arriero paisa. El carriel no viene.","Fix the network. Tinto in hand.":"Arregla la red con el tinto en la mano.",
"For when the aguacero surprises you.":"Pa' cuando te coja el aguacero.","Dawn on the boats in Taganga.":"Madrugada en las lanchas de Taganga.",
"The white suit García Márquez wore to accept the Nobel.":"El traje blanco que usó García Márquez pa' recibir el Nobel.","San Andresito exclusive. For weddings and quinceañeras.":"Solo en San Andresito. Pa' matrimonios y fiestas de quince.",
"San Andresito exclusive. Beach mode in Santa Marta.":"Solo en San Andresito. Modo playa en Santa Marta.","Straight out of the heritage museum.":"Sacada del museo.","Silent. Studying.":"En silencio, estudiando.",
"Cape included.":"Con capa.","Arr, Cartagena 1586.":"Cartagena, 1586.","Bright and loud.":"Llamativa.","Low key.":"Discreta.","Yellow, blue, and red.":"Amarillo, azul y rojo.",
"Maroon, like a costeño grandpa's.":"Vinotinto, como la de un abuelo costeño.","Bohemian Bogotá black.":"Negro bohemio de Bogotá.","Calm Caribbean blue.":"Azul Caribe, tranquilo.",
"Red like a Carnival drum.":"Roja como un tambor de Carnaval.","Rainy-day Bogotá gray.":"Gris de día lluvioso en Bogotá.","Captain of a Cartagena lancha.":"Capitán de una lancha de Cartagena.",
"Gold braid. The boat is yours.":"Trenza dorada. La lancha es tuya.","Required on the moto. Old reliable.":"Obligatorio en la moto. El de siempre.","Construction-site yellow.":"Amarillo de obra.",
"Visor down for the Alto de Letras climb.":"Visera abajo pa' subir el Alto de Letras.","Yellow-jersey energy.":"Energía de camiseta amarilla.","Pom pom included.":"Con pompón.",
"Cold Bogotá mornings.":"Pa' las mañanas frías de Bogotá.","The costeño classic, woven in Tuchín.":"El clásico costeño, tejido en Tuchín.","The paisa classic from Aguadas.":"El clásico paisa de Aguadas.",
"Straight from the Llanos. ¡Ajá!":"Directo de los Llanos.","Very formal.":"Muy elegante.","Toque blanche.":"El gorro blanco de chef.","Sweat management.":"Pa'l sudor.",
"Snorkeling at the Rosario Islands.":"Pa' bucear en las Islas del Rosario.","RGB enabled.":"Con luces RGB.","Out of the ordinary. In the game, allowed.":"Fuera de lo común. En el juego, sí se puede.",
"Quinceañera mode.":"Modo fiesta de quince.","Perfect Clinic record.":"Récord perfecto en la Clínica.","For the boss fights.":"Pa' las peleas de jefe.","Subjunctive sorcery.":"Brujería del subjuntivo.",
"Holiday spirit.":"Espíritu navideño.","Spooky.":"Da miedo.","San Andresito exclusive. Above the Carnival queen.":"Solo en San Andresito. Más que la reina del Carnaval.",
"San Andresito exclusive. Own the night.":"Solo en San Andresito. La noche es tuya.","San Andresito exclusive. Yo ho.":"Solo en San Andresito. ¡Al abordaje!","San Andresito exclusive. For the páramo.":"Solo en San Andresito. Pa'l páramo.",
"Plain black T-shirt and blue jeans. Your everyday look.":"Camiseta negra y jean azul. Tu pinta de todos los días.","Plain blue T-shirt and blue jeans.":"Camiseta azul y jean azul.",
"You: short curls, mustache, black polo with white tipping.":"Tú: crespos cortos, bigote, polo negro con ribete blanco.",
"Paper bag with eye holes, red tee with navy sleeves, prayer rope in hand.":"Bolsa de papel con huecos pa' los ojos, camiseta roja con mangas azul oscuro y cuerda de oración en la mano.",
"White linen with candle gold. Noche de Velitas gift.":"Lino blanco con dorado de vela. Regalo de la Noche de Velitas.","Red and green for the nine nights. Novena gift.":"Rojo y verde pa' las nueve noches. Regalo de la novena.",
"Crisp white for the feast. Semana Santa gift.":"Blanco impecable pa'l Domingo de Resurrección. Regalo de Semana Santa."};
/* gear: English names and descriptions (the «Counters …» tail is handled by a rule) */
var GN159c={"Red Pen":"Lapicero rojo","Laser Pointer":"Puntero láser","Reflective Belt":"Cinturón reflectivo","Gold Study Star":"Estrella dorada de estudio","Torque Wrench":"Llave de torque",
"Golden Diccionario":"Diccionario dorado","Aviator Shades":"Gafas de aviador","Heavy Duty Stapler":"Cosedora industrial","Multitool":"Navaja multiusos","Smart Board Stylus":"Lápiz de tablero digital",
"Plasma Cutter":"Cortadora de plasma","Excalibur Pen":"Lapicero Excalibur","Prototype Railgun":"Cañón de riel prototipo","Knee Pads":"Rodilleras","Gore-Tex Parka":"Parka Gore-Tex","Aegis Plate":"Placa Égida",
"Lucky Rabbit's Foot":"Pata de conejo","Gremlin Whistle":"Pito pa' gremlins","Pocket Hourglass":"Reloj de arena de bolsillo","Coin Collection":"Colección de monedas"};
var GD159c={
"+15% strike damage. Every student's first weapon.":"+15% de daño en tus golpes. La primera arma de todo estudiante.","+30% strike damage. Heavy, and always right.":"+30% de daño en tus golpes. Pesada, y siempre tiene la razón.",
"+40% damage and a wider critical zone.":"+40% de daño y zona de crítico más ancha.","Take 1 less damage per hit. Mandatory after dark. Elemental guard -6%.":"Recibes 1 menos de daño por golpe. Obligatorio de noche. Guardia elemental -6%.",
"Take 3 less damage per hit. Elemental guard -10%.":"Recibes 3 menos de daño por golpe. Guardia elemental -10%.","Take 5 less damage per hit (never below 1). Elemental guard -16%.":"Recibes 5 menos de daño por golpe (nunca menos de 1). Guardia elemental -16%.",
"+50% XP gain and double currency drops.":"+50% de progreso y el doble de pesos.","7 less damage, +10% damage.":"7 menos de daño recibido, +10% de daño.",
"+30% critical strike chance and instant recovery.":"+30 puntos de zona de crítico: la franja dorada es mucho más ancha.","+25% pesos from everything.":"+25% de pesos en todo.","+20% XP from everything.":"+20% de progreso en todo.",
"Boss questions get 5 extra seconds.":"Las preguntas de jefe tienen 5 segundos más.","+20% damage and a slightly wider critical zone. Torqued to spec.":"+20% de daño y zona de crítico un poquito más ancha. Bien apretada.",
"+30% damage and take 1 less damage per hit. Elemental guard -5%.":"+30% de daño y recibes 1 menos por golpe. Guardia elemental -5%.","+55% damage and a much wider critical zone. Every word, gold-edged.":"+55% de daño y zona de crítico mucho más ancha. Cada palabra, con borde de oro.",
"Take 2 less damage per hit, +5% XP. Elemental guard -8%.":"Recibes 2 menos de daño por golpe, +5% de progreso. Guardia elemental -8%.","Take 7 less damage per hit (never below 1). Elemental guard -22%.":"Recibes 7 menos de daño por golpe (nunca menos de 1). Guardia elemental -22%.",
"A wider critical zone.":"Zona de crítico más ancha.","+15% gremlin capture chance.":"La red te pide 15% menos de aciertos a la primera.","+12% XP and +12% pesos.":"+12% de progreso y +12% de pesos.",
"+45% damage and a wider critical zone. Sharp as a costeño joke.":"+45% de daño y zona de crítico más ancha. Más filudo que un chiste costeño.","Take 6 less damage per hit, and it blocks one hit every fight.":"Recibes 6 menos de daño por golpe y ataja un golpe en cada pelea.",
"+20% XP and +20% pesos. Straight from the legend of El Dorado.":"+20% de progreso y +20% de pesos. Sacada de la leyenda de El Dorado.","+18% damage. Staples every page shut.":"+18% de daño. Cose todas las hojas.",
"+22% damage, wider crits.":"+22% de daño, zona de crítico más ancha.","+25% damage, +2s boss timers. Calls in backup.":"+25% de daño, +2 s en el reloj de los jefes. Pide refuerzos.","+28% damage, wider crits.":"+28% de daño, zona de crítico más ancha.",
"+35% damage.":"+35% de daño.","+35% damage, 1 less damage taken.":"+35% de daño, recibes 1 menos de daño.","+38% damage, +5% XP.":"+38% de daño, +5% de progreso.","+42% damage, wider crits.":"+42% de daño, zona de crítico más ancha.",
"+60% damage, much wider crits.":"+60% de daño, zona de crítico mucho más ancha.","+75% damage. Classified.":"+75% de daño. Secreto.","1 less damage per hit.":"Recibes 1 menos de daño por golpe.",
"1 less damage, slightly wider crits.":"1 menos de daño recibido, zona de crítico un poco más ancha.","1 less damage, +3% XP.":"1 menos de daño recibido, +3% de progreso.","2 less damage, +3% pesos.":"2 menos de daño recibido, +3% de pesos.",
"2 less damage, +2s boss timers.":"2 menos de daño recibido, +2 s en el reloj de los jefes.","2 less damage, +10% capture.":"2 menos de daño recibido; la red te pide 10% menos de aciertos.","5 less damage, +3% XP.":"5 menos de daño recibido, +3% de progreso.",
"8 less damage per hit.":"Recibes 8 menos de daño por golpe.","9 less damage and blocks a hit every fight.":"9 menos de daño recibido y ataja un golpe en cada pelea.","Wider crits, $1 per right answer.":"Zona de crítico más ancha, $1 por acierto.",
"+3s boss timers.":"+3 s en el reloj de los jefes.","+10% XP, 1 less damage.":"+10% de progreso, 1 menos de daño recibido.","+8% damage, +5% XP.":"+8% de daño, +5% de progreso.","+12% XP.":"+12% de progreso.",
"+20% capture chance.":"La red te pide 20% menos de aciertos a la primera.","+18% pesos.":"+18% de pesos.","+5s boss timers.":"+5 s en el reloj de los jefes.","+20% pesos, +10% XP.":"+20% de pesos, +10% de progreso.",
"+25% XP and pesos, wider crits.":"+25% de progreso y de pesos, zona de crítico más ancha."};
var SLOT159c={Weapon:"Arma",Armor:"Protección",Charm:"Amuleto"};
function gearD159c(t){var m=t.match(/^(.*?)( Upgrade: \+50% more\.)?$/),body=m[1],up=m[2]?" Mejora: +50% más.":"";var c=body.match(/^(.*) Counters (\S+) (\S+) foes: 45% less damage taken, \+18% damage dealt\.$/),tail="";
  if(c){body=c[1];tail=CTR159c+c[2]+" "+c[3]+": recibes 45% menos de daño y les pegas 18% más."}
  var es=GD159c[body];return es?es+tail+up:null}
var FX159c=[[/^\+(\d+)% damage$/,"+$1% de daño"],[/^wider crits$/,"zona de crítico más ancha"],[/^-(\d+) damage taken$/,"-$1 de daño recibido"],[/^pet blocks 1 hit per fight$/,"tu mascota ataja 1 golpe por pelea"],[/^pet blocks (\d+) hits per fight$/,"tu mascota ataja $1 golpes por pelea"],
  [/^\+(\d+)% pesos$/,"+$1% de pesos"],[/^\+(\d+)% XP$/,"+$1% de progreso"],[/^\+\$(\d+) per right answer$/,"+$$$1 por acierto"],[/^\+(\d+)s on boss timers$/,"+$1 s en el reloj de los jefes"],[/^\+-(\d+)s on boss timers$/,"-$1 s en el reloj de los jefes"],
  [/^\+(\d+)% capture chance$/,"la red pide $1% menos de aciertos"],[/^-(\d+)% elemental damage$/,"-$1% de daño elemental"]];
function fx159c(t){var parts=t.split(" · "),out=[];for(var i=0;i<parts.length;i++){var p=parts[i],ok=false;for(var j=0;j<FX159c.length;j++){if(FX159c[j][0].test(p)){out.push(p.replace(FX159c[j][0],FX159c[j][1]));ok=true;break}}if(!ok)return null}return out.join(" · ")}
function place159c(p){return (/^(Catedral|Iglesia|Capilla|Parroquia)/.test(p)?"la ":"")+p}
var R159c=[
[/^A gift from (Padre|Abuna) (.+?) at (?:the )?(.+)\.$/,function(m){return [(m[1]==="Padre"?"Regalo del padre ":"Regalo de Abuna ")+m[2]+", en "+place159c(m[3])+".",m[0]]}],
[/^Sold at (.+), \$(\d+)\.$/,function(m){return ["Lo venden en la tiendita de "+(m[1]==="a church"?"una iglesia":place159c(m[1]))+": $"+m[2]+".",m[0]]}],
[/^Relicario: nothing worn$/,function(){return ["Relicario: nada puesto",null]}],
[/^Caught$/,function(){return ["Atrapados:",null]}],
[/^(Common|Uncommon|Rare|Epic|Legendary|Común|Poco común|Raro) · featured$/,function(m){var r={Common:"Común",Uncommon:"Poco común",Rare:"Raro",Epic:"Épico",Legendary:"Legendario"}[m[1]]||m[1];return [r+" · el del día",null]}],
[/^Lv (\d+) · caught (\d+)x · \+(\d+) dmg · (?:(\d+) wins? to next Lv|max)$/,function(m){return ["Nivel "+m[1]+" · atrapado "+m[2]+(m[2]==="1"?" vez":" veces")+" · +"+m[3]+" de daño · "+(m[4]?(m[4]==="1"?"falta 1 victoria":"faltan "+m[4]+" victorias")+" pa'l próximo nivel":"al tope"),m[0]]}],
[/^(.+) x(\d+) per battle$/,function(m){return [m[1]+" x"+m[2]+" por pelea",null]}],
[/^(.*) Strikes \+(\d+) dmg\.$/,function(m){var a=M159c[m[1]];return a?[a[0]+" Tus golpes: +"+m[2]+" de daño.",m[0]]:null}],
[/^(Weapon|Armor|Charm): (.+)$/,function(m){return [SLOT159c[m[1]]+": "+(m[2]==="none"?"nada":(GN159c[m[2].replace(/ Mk I+$/,"")]?GN159c[m[2].replace(/ Mk I+$/,"")]+(m[2].match(/ Mk I+$/)||[""])[0]:m[2])),null]}],
[/^Pet: (.+)$/,function(m){return ["Mascota: "+m[1],null]}],
[/^(Weapon|Armor|Charm)\. (.+)$/,function(m){var d=gearD159c(m[2]);return d?[SLOT159c[m[1]]+". "+d,m[0]]:null}],
[/^Why “(.+)” is wrong:$/,function(m){return ["Por qué «"+m[1]+"» no va:",null]}],
[/^Why “(.+)” is right:$/,function(m){return ["Por qué «"+m[1]+"» sí va:",null]}],
[/^(\S+) counters (.+)$/,function(m){return [m[1]+" le gana a "+m[2],null]}],
[/^\$(\d+) · \$(\d+) to go$/,function(m){return ["$"+m[1]+" · te faltan $"+m[2],null]}],
[/^(\d+) chests? left in the barrio · each drops coins on top of its loot · gremlins pay for right answers\.$/,function(m){return [(m[1]==="1"?"Queda 1 cofre":"Quedan "+m[1]+" cofres")+" en el barrio · cada uno trae monedas además de lo suyo · los gremlins pagan por cada acierto.",m[0]]}],
[/^Sell \$(\d+)$/,function(m){return ["Vender $"+m[1],null]}],
[/^Needs (.+)$/,function(m){return ["Necesita "+m[1],null]}],
[/^Have (\d+)$/,function(m){return ["Tienes "+m[1],null]}]
];
var SKIP159c=".opt,.opts,.q,#dlg,.hz-gl,.en154,.hz-nogl,script,style,textarea,input,[lang]:not(html),.hz157bar,#qtxt,.slab";
var NOSUB159c=".pf,.chip,.lbl,.s132shpr,.ptag,.pown,.hz-gstat,.sh,.seg,[role=tab],h1,h2";
/* tags and buttons that only mean this inside a shop card (Ajustes uses On / Off too, fx158c turns those into Sí / No) */
var PROD159c={On:"Prendida",Off:"Apagada",Installed:"Instalada"};
function look159c(t){
  if(Object.prototype.hasOwnProperty.call(M159c,t))return M159c[t];
  if(Object.prototype.hasOwnProperty.call(LK159c,t))return [LK159c[t],ENFIX159c[t]||t];
  var e=t.match(/^Earned look\. (.+)$/);if(e&&LK159c[e[1]])return ["Te lo ganaste jugando. "+LK159c[e[1]],t];
  var g=t.match(/^(.+?)( Mk I+)?$/);if(g&&GN159c[g[1]])return [GN159c[g[1]]+(g[2]||""),t];
  var gd=gearD159c(t);if(gd)return [gd,t];
  var f=fx159c(t);if(f&&f!==t)return [f,t];
  for(var i=0;i<R159c.length;i++){var m=t.match(R159c[i][0]);if(m){var r=R159c[i][1](m,t);if(r)return r}}
  return null}
function tr159c(root){
  var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,todo=[];
  while((n=w.nextNode())){var t=n.nodeValue.replace(/\s+/g," ").trim();if(!t||t.length>400)continue;var p=n.parentElement;if(!p||p.closest(SKIP159c))continue;todo.push([n,t,p])}
  todo.forEach(function(x){
    var r=look159c(x[1]);if(!r&&PROD159c[x[1]]&&x[2].closest(".prod"))r=[PROD159c[x[1]],null];if(!r||r[0]===x[1])return;var n=x[0],p=x[2];
    n.nodeValue=n.nodeValue.replace(x[1],r[0]);
    if(!r[1])return;r=[r[0],String(r[1]).replace(/\bXP gain\b/g,"progress").replace(/\bXP\b/g,"progress")];
    var nx=n.nextSibling;if(nx&&nx.nodeType===1&&/(^| )(hz-gl|en154)( |$)/.test(nx.className))return;
    if(p.closest(NOSUB159c))return;
    var s=D.createElement("span");s.className="en154";s.setAttribute("data-l96","1");s.textContent=r[1];
    n.parentNode.insertBefore(s,n.nextSibling)})}

/* Dex header: the four lines are one Spanish block each (the base text is split by <b> tags) */
function dex159c(v){
  if(!D.getElementById("dxb"))return;var box=v.querySelector(".win.stack.small");if(!box||box.__z159c)return;box.__z159c=1;
  var caught=0,total=13,fn="",fe="";try{caught=Object.keys(st.dex).length;total=SPECIES.length;var f=featuredSp();fn=SPECIES[f].n}catch(e){}
  var on=function(n){return caught>=n?" (activo)":""};
  var E=function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})};
  var keep=[].slice.call(box.children).slice(3);
  box.innerHTML='<div>Atrapados: <b style="color:var(--gold)">'+caught+"/"+total+'</b> especies. Gánale a un gremlin en el potrero y tírale la red.<span class="en154" data-l96="1">Caught '+caught+"/"+total+" species. Beat a gremlin in the field, then throw a net.</span></div>"
   +'<div class="muted">Premios de colección: 4 especies, +5% de progreso'+on(4)+". 8 especies, +10% de pesos"+on(8)+". Las 13: zona de crítico más ancha"+on(13)+'.<span class="en154" data-l96="1">Collection bonuses: 4 species +5% progress, 8 species +10% pesos, all 13 wider crits.</span></div>'
   +(fn?'<div>El del día: <b class="hz-nogl" style="color:var(--gold)">'+E(fn)+'</b>. Sale 3 veces más seguido, y la red lo atrapa con 15% menos de aciertos.<span class="en154" data-l96="1">Featured today: shows up 3x as often, and the net needs 15% fewer right answers.</span></div>':"");
  keep.forEach(function(k){box.appendChild(k)})}
/* Casillero summary: «Look, Hat» is one text node */
function locker159c(v){
  if(!D.getElementById("lkcv"))return;var b=v.querySelector("#lkcv+div>b");if(!b||b.__z159c)return;b.__z159c=1;
  var t=b.textContent,parts=t.split(", ");if(parts.length!==2)return;
  var tr=function(x){var r=M159c[x];return r?r[0]:x};var es=tr(parts[0])+", "+tr(parts[1]);if(es!==t)b.textContent=es}
/* stall cards: the price is already on the card, so the «La tabla de Lucho» tag keeps only «≈ N peleas» */
function price159c(v){
  v.querySelectorAll(".s132shcard").forEach(function(c){
    var w=D.createTreeWalker(c,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){var t=n.nodeValue.trim(),m=t.match(/^\$\d+ · ((?:≈ \d+ peleas?)|(?:about \d+ fights?))$/);if(m)n.nodeValue=n.nodeValue.replace(t,m[1])}})}

/* toasts in this area */
var TT159c=[
[/^You can wear two\. Take one off first\.$/,function(m){return "Puedes llevar dos. Quítate una primero. · "+m[0]}],
[/^(.+) is your partner now\.$/,function(m){return m[1]+" ya es tu compañero. · "+m[0]}],
[/^(.+) is yours\. It's on\.$/,function(m){return m[1]+" ya es tuya y la llevas puesta. · "+m[0]}],
[/^(.+) is yours\. Wear it in the Relicario\.$/,function(m){return m[1]+" ya es tuya. Póntela en el Relicario. · "+m[0]}],
[/^Escapulario del Carmen: that miss cost no HP\.$/,function(){return "Escapulario del Carmen: ese error no te quitó vida. · That miss cost no HP."}],
[/^Quest complete: (.+?)\. \+\$(\d+)(?: and (.+))?$/,function(m){return "Misión cumplida: "+m[1]+". +$"+m[2]+(m[3]?" y "+m[3]:"")+" · Quest complete."}],
[/^Rosario: ten right answers\. \+1 Pista\.$/,function(){return "Rosario: diez aciertos. +1 Pista. · Ten right answers."}]];
function tt159c(m){if(typeof m!=="string")return m;for(var i=0;i<TT159c.length;i++){var x=m.match(TT159c[i][0]);if(x)return TT159c[i][1](x)}return m}
try{if(typeof toast==="function"){var _t159c=toast;toast=function(m){var a=[].slice.call(arguments);a[0]=tt159c(m);return _t159c.apply(this,a)}}}catch(e){}

var T159c=0;
function pass159c(){var v=V159c();if(!v)return;try{dex159c(v);locker159c(v);price159c(v);tr159c(v)}catch(e){window.HZ159cerr=String(e&&e.stack||e)}}
function soon159c(){if(T159c)return;T159c=setTimeout(function(){T159c=0;pass159c()},40)}
try{new MutationObserver(soon159c).observe(V159c()||D.body,{childList:true,subtree:true})}catch(e){}
window.HZfx159c={pass:pass159c,look:look159c,every:every159c,M:M159c,off:OFFSHELF159c};
})();
