/* fx160b runtime (s146, Dre agent B): the English-only text left in the mods shelf, the drills and their toasts.
   1. «Equipo y estilo › Mejoras»: every mod gets a Spanish name (English name as a small sub-line) and a Spanish description,
      and every «Mk» upgrade line reads «Mejora: … · Upgrade: …». Data tables MN160b (names + base text) and MT160b (one regex per
      mod family for the Mk lines) rewrite MODS / MODTIER once; the card pass splits «es · en» into Spanish + en154 sub-line.
      Lines fx159c already wrote (Trébol, Salvarredes, Cazarrecompensas, Puntería Mk II/III) are left as they are.
   2. Drill / Power Drill prompts (ITEMS): the slab shows a Spanish-first situation (where, with whom) over the original target:
      flash cards «Quieres decirle: «Thank you»», «How do you say…» stems the same, Spanish fill-in stems «hablando con Emily»,
      conjugation cards become a sentence with a blank («Ayer, nosotros ___.» (cocinar)), and 230 English school stems get a
      hand-written situation (REST160b, written and checked by the costeño advisor). English stays as a small en154 sub-line.
      Answer options are Spanish only: English distractors on flash cards are swapped for Spanish answers from the same lesson,
      the six «conocí / supe…» cards ask the meaning and offer Spanish, and four grammar-rule cards with English-only options sit out
      of drills. Choice is deterministic (a hash of the item id), never random.
   3. Drill feedback lines, the drill-end night note and «Días de Drill», and toasts: «No misses today…», «Power Drills use…»,
      «❤ Vida máx. 30 ▶ 33» (the ▶ glyph doesn't render in the toast font: now «30 → 33»), care-package and Pass rewards
      («Capture nets», «Master net», «An arepa and a Xolo call»), and «¡Nuevo en el barrio! …» building names (Drill Hall, The Spire…).
   Unique names end in 160b. No random calls. One MutationObserver on #view, debounced. */
(function(){
if(window.HZfx160b)return;
var D=document;
function h160b(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function E160b(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}
function own160b(o,k){return Object.prototype.hasOwnProperty.call(o,k)}

/* ---------- 1. mods ---------- */
/* key: [Spanish name, Spanish description of the base mod or null when the base text is already «es · en»] */
var MN160b={
 secondwind:["Segundo aire",null],
 medkit:["Botiquín","Cada acierto en la pelea te cura 2 de vida."],
 overcharge:["Núcleo de supercarga","La supercarga (Overdrive) sale con 4 aciertos seguidos y no con 5."],
 quickdraw:["Mano rápida","Si aciertas en los primeros 6 segundos: +50% de daño y +4 XP."],
 comeback:["La remontada","Con menos de 30% de vida, tus golpes pegan 60% más duro."],
 combo:["Amplificador de combo","El XP del combo sigue subiendo hasta 10 aciertos seguidos, no se queda en 5."],
 scholar:["Lupa del estudioso","Cada pregunta Espejo que aciertas paga $5."],
 clover:["Trébol de cuatro hojas",null],
 freeze:["Racha congelada","Una vez al día, un error no te rompe la racha."],
 raider:["Lectura doble","Los huecos de Lectura pagan el doble, y cada texto perfecto paga $15."],
 hunter:["Cazarrecompensas",null],
 dice:["Buena puntería","Después de una pelea, si aciertas 80% o más a la primera, los pesos de esa pelea se duplican. Fallar no cuesta nada."],
 siphon:["Golpe que cura","Los golpes críticos te curan 5 de vida."],
 steady:["Pulso firme","La barra del golpe va 40% más lenta: los críticos salen más fácil."],
 autoaim:["Puntería automática","Con los golpes rápidos prendidos, cada golpe sale como Gran golpe, no como uno normal."],
 recon:["Dron vigía","La primera pregunta de cada pelea empieza con una respuesta mala tachada."],
 hype:["El animador","Cada combo de 10 respuestas paga $15 extra."],
 bossbreaker:["Rompejefes","+25% de daño contra jefes y élites."],
 treasure:["Olfato de tesoro","Los gremlins dorados (pesos triples) salen el doble de veces."],
 netsaver:["Salvarredes",null],
 clinicpass:["Pase de la Clínica","Curar una herida pa' siempre paga el doble de XP y de pesos."],
 passboost:["Impulso del Pass","+25% de avance en el Horizonte Pass por cada XP que ganas."],
 coffeemaker:["Greca","Un tinto gratis cada día en tu primera visita."],
 rested:["Bien descansado","Tus primeras 20 respuestas del día dan +50% de XP en los golpes."],
 bigbounty:["Cazador de presas grandes","Ganarle a un jefe élite paga premios dobles."],
 luckystreak:["Racha de suerte","Las rachas ya no dan XP extra, así que esta mejora no hace nada. Sáltala."],
 drillpay:["Pago por práctica","$3 por cada acierto en la Práctica rápida."],
 lockbonus:["Cerrajero","$10 cada vez que una pregunta queda fija."],
 comboking:["Rey del combo","+1 XP por cada paso del combo en la Práctica rápida."],
 quizhost:["Horario estelar","+25% de pago en la Noche de concurso."],
 quizdd:["Pista gorda","El Doble del día paga $100 más."],
 nightowl:["Búho","$20 por cada Buenas Noches."],
 earlybird:["Madrugador","+50% de XP en la Madrugada."],
 assessor:["Evaluador","+3 XP por acierto en los chequeos y en los puntos flojos."],
 briefer:["Tertuliano","+30% de XP en La Tertulia."],
 survivor:["Corazones de vuelta","En Supervivencia, los corazones vuelven cada 7 aciertos seguidos."],
 extraheart:["Corazón de repuesto","+1 corazón en Supervivencia."],
 timebank:["Guardatiempo","+2 segundos por pregunta en Supervivencia."],
 survpay:["Pago por riesgo","+30% de pago en Supervivencia."],
 shockpay:["Lecciones duras","$25 cuando arreglas un error en el que estabas seguro."],
 tutor:["Buen alumno","$10 cada vez que alguien del barrio te enseña algo."],
 scoutluck:["Olfato de explorador",null],
 chestluck:["Miscelánea","+3% de chance de cofre gordo después de practicar."],
 reportin:["Reportarse","$10 por tu primera Práctica rápida de cada día."],
 momentum:["Constancia","$45 después de cada práctica."],
 mxbonus:["Meta cumplida","+$40 cuando cumples la meta diaria de fijas."]};
/* Mk lines: [regex on the English upgrade text, Spanish replacement] per family */
var MT160b={
 medkit:[[/^heals (\d+) HP per right answer$/,"cura $1 de vida por cada acierto"]],
 overcharge:[[/^Overdrive after 3 in a row$/,"supercarga con 3 seguidas"],[/^Overdrive after 3, and it hits 4x instead of 3x$/,"supercarga con 3, y pega 4x en vez de 3x"],[/^Overdrive after 3, and it hits (\d+)x$/,"supercarga con 3, y pega $1x"],[/^Overdrive after just 2, and it hits (\d+)x$/,"supercarga con solo 2, y pega $1x"]],
 quickdraw:[[/^(\d+) second window$/,"tienes $1 segundos"]],
 comeback:[[/^kicks in below (\d+)% HP$/,"se activa con menos de $1% de vida"]],
 combo:[[/^combo XP climbs to (\d+)$/,"el XP del combo sube hasta $1"]],
 scholar:[[/^(\d+)x recall XP, \$(\d+) per Mirror win$/,"$1x XP de memoria y $$$2 por cada Espejo"]],
 freeze:[[/^(\d+) saves a day$/,"te salva $1 veces al día"]],
 raider:[[/^(\d+)x reading pay, \$(\d+) perfect passages$/,"la Lectura paga $1x y $$$2 por texto perfecto"]],
 dice:[[/^doubles at (\d+)%\+$/,"duplica desde $1%"]],
 siphon:[[/^crits heal (\d+) HP$/,"los críticos curan $1 de vida"]],
 steady:[[/^timing bar (\d+)% slower$/,"la barra va $1% más lenta"]],
 recon:[[/^the first (\d+) questions get (?:a wrong answer|one) crossed out$/,"las primeras $1 preguntas traen una respuesta mala tachada"]],
 hype:[[/^\$(\d+) per 10 answer combo$/,"$$$1 por cada combo de 10"]],
 bossbreaker:[[/^\+(\d+)% damage against bosses$/,"+$1% de daño contra jefes"]],
 treasure:[[/^Golden Gremlins (\d+)x as often$/,"los gremlins dorados salen $1 veces más seguido"]],
 clinicpass:[[/^triple wound-heal rewards$/,"premios triples por curar heridas"],[/^quadruple wound-heal rewards$/,"premios cuádruples por curar heridas"]],
 passboost:[[/^\+(\d+)% Horizonte Pass progress$/,"+$1% de avance en el Horizonte Pass"]],
 coffeemaker:[[/^(\d+) free Tintos a day$/,"$1 tintos gratis al día"]],
 rested:[[/^bonus on your first (\d+) answers a day$/,"bono en tus primeras $1 respuestas del día"]],
 bigbounty:[[/^triple Elite rewards$/,"premios triples contra élites"],[/^quadruple Elite rewards$/,"premios cuádruples contra élites"]],
 luckystreak:[[/^hot streak bonuses at 3, 7, and 15$/,"bonos de racha en 3, 7 y 15"]],
 drillpay:[[/^\$(\d+) per right answer in Power Drills$/,"$$$1 por acierto en la Práctica rápida"]],
 lockbonus:[[/^\$(\d+) every time a question locks in$/,"$$$1 cada vez que una pregunta queda fija"]],
 comboking:[[/^\+(\d+) XP per combo step in Power Drills$/,"+$1 XP por paso del combo en la Práctica rápida"]],
 quizhost:[[/^\+(\d+)% Quiz Night payout$/,"+$1% de pago en la Noche de concurso"]],
 quizdd:[[/^Daily Double pays \$(\d+) more$/,"el Doble del día paga $$$1 más"]],
 nightowl:[[/^\$(\d+) for every Buenas Noches$/,"$$$1 por cada Buenas Noches"]],
 earlybird:[[/^\+(\d+)% Madrugada XP$/,"+$1% de XP en la Madrugada"]],
 assessor:[[/^\+(\d+) XP per right answer in assessments and weak-spot drills$/,"+$1 XP por acierto en chequeos y puntos flojos"]],
 briefer:[[/^\+(\d+)% La Tertulia XP$/,"+$1% de XP en La Tertulia"]],
 survivor:[[/^Survival hearts come back every (\d+) right in a row$/,"los corazones vuelven cada $1 aciertos seguidos"]],
 extraheart:[[/^\+(\d+) Survival hearts?$/,function(m,a){return "+"+a+(+a===1?" corazón":" corazones")+" en Supervivencia"}]],
 timebank:[[/^\+(\d+) seconds per Survival question$/,"+$1 segundos por pregunta en Supervivencia"]],
 survpay:[[/^\+(\d+)% Survival payout$/,"+$1% de pago en Supervivencia"]],
 shockpay:[[/^\$(\d+) when you fix a sure-and-wrong miss$/,"$$$1 cuando arreglas un error en el que estabas seguro"]],
 tutor:[[/^\$(\d+) every time someone in the barrio teaches you$/,"$$$1 cada vez que alguien del barrio te enseña algo"]],
 chestluck:[[/^\+(\d+)% jackpot chest chance after drills$/,"+$1% de chance de cofre gordo"]],
 reportin:[[/^\$(\d+) on your first Power Drill each day$/,"$$$1 por tu primera Práctica rápida del día"]],
 mxbonus:[[/^\+\$(\d+) when you finish the daily lock-in goal$/,"+$$$1 cuando cumples la meta diaria de fijas"]]};
var ROM160b=["","","II","III","IV","V"];
var MEN160b={};      /* Spanish name -> English name, for the card sub-line */
function tier160b(base,en){
  var t=MT160b[base];if(!t)return null;
  for(var i=0;i<t.length;i++){if(t[i][0].test(en))return en.replace(t[i][0],t[i][1])}return null}
function mods160b(){
  if(typeof MODS==="undefined")return 0;var n=0;
  Object.getOwnPropertyNames(MODS).forEach(function(k){
    var m=MODS[k];if(!m||m.__z160b)return;var base=k.replace(/\d+$/,""),tn=+(k.match(/\d+$/)||[0])[0],row=MN160b[base];if(!row)return;
    var en=String(m.n||"");
    var es=row[0]+(tn>=2?" Mk "+ROM160b[tn]:"");
    MEN160b[es]=en;if(es!==en)m.n=es;
    var d=String(m.d||"");
    if(tn>=2){
      var u=d.match(/^Upgrade: (.+?)\.?$/);
      if(u){var body=u[1],bb=body.match(/^(.*?) · (.*)$/);
        if(bb){var es2=bb[1].replace(/ después de cada Drill$/," después de cada práctica"),en2=bb[2];if(base==="momentum")en2=body.replace(/^\$(\d+) después de cada Drill · after each drill$/,"$$$1 after each drill");m.d="Mejora: "+es2+" · Upgrade: "+en2+"."}
        else{var t=tier160b(base,body);if(t)m.d="Mejora: "+t+" · Upgrade: "+body+"."}}
    }else if(row[1]){
      var enD=d.indexOf(" · ")>=0?d.split(" · ").slice(1).join(" · "):d;
      if(base==="momentum")enD="$45 after each drill.";
      m.d=row[1]+" · "+enD}
    try{Object.defineProperty(m,"__z160b",{value:1,enumerable:false})}catch(e){}n++});
  try{if(typeof MODTIER!=="undefined")Object.keys(MODTIER).forEach(function(b){var a=MODTIER[b];if(!a||!a.forEach)return;a.forEach(function(x,i){if(typeof x!=="string"||x.indexOf(" · ")>=0)return;var t=tier160b(b,x);if(t)a[i]=t+" · "+x})})}catch(e){}
  return n}
try{mods160b()}catch(e){window.HZ160berr=String(e)}

/* ---------- 2. drill prompts ---------- */
var PL160b=[["En el Centro","In the old town"],["En Getsemaní","In Getsemaní"],["En la playa de Bocagrande","On Bocagrande beach"],["En las murallas","On the city walls"],
 ["En la Torre del Reloj","At the Clock Tower"],["En la terraza","On the terrace"],["En la cocina","In the kitchen"],["En Playa Blanca","At Playa Blanca"],
 ["En el kiosco de Yeison","At Yeison's kiosk"],["En el Mercado de Bazurto","At Bazurto market"],["En la Plaza de Santo Domingo","In Santo Domingo square"]];
var TU160b=["Emily","Fredo","Tari"],UD160b=["Baye","la señorita Rina"];
var UDRE160b=/\(usted\)|\bformal\b|\bsir\b|ma'am|\bseñor|her parents|\bher dad\b|\bher mom\b|\belders?\b/i;
function who160b(id,txt){var L=UDRE160b.test(txt||"")?UD160b:TU160b;return L[h160b(id+"w")%L.length]}
function place160b(id){return PL160b[h160b(id+"p")%PL160b.length]}
function cap160b(s){return s.charAt(0).toUpperCase()+s.slice(1)}
var T1_160b=/^How do you say ["“](.+?)["”]\??$/,T2_160b=/^Say it in Spanish:\s*(.+)$/;
var SPW160b=/[áéíóúñ¿¡]|\b(el|la|los|las|que|de|del|un|una|es|está|están|por|para|con|mi|tu|su|me|te|se|no|sí|y|en|lo|le|yo|usted|qué|cómo|nosotros|ellos|ella|él)\b/i;
var ENW160b=/\b(the|you|your|is|are|what|which|how|do|does|to|of|and|a|an|it|in|for|with|my|I|say|means?|word|he|she|her|him|his|I|we|they|I'm|it's|let's)\b/i;
function strip160b(s){return String(s).replace(/«[^»]*»|"[^"]*"|“[^”]*”|\((?:[^()]|\([^)]*\))*\)/g,"")}
function enT160b(q){var t=strip160b(q);return ENO160b.test(t)||!SPW160b.test(t)}
var PERS160b={"he / she / you (formal)":["la tía Tachi","Aunt Tachi"],"they / you all":["los vecinos","the neighbors"],"we":["nosotros","we"],"you (friend)":["tú","you"],"I":["yo","I"]};
var TENSE160b={"now or usually":["Todos los días,","Every day,"],"done, in the past":["Ayer,","Yesterday,"],"used to / was ...ing":["Antes,","Back then,"],"will":["Mañana,","Tomorrow,"],"would":["Con más tiempo,","With more time,"],"that... (wish or doubt)":["Ojalá que","I hope that"]};
var AR160b=/^(\S+)(?: \((.+)\))? → (.+?), (now or usually|done, in the past|used to \/ was \.\.\.ing|will|would|that\.\.\. \(wish or doubt\))$/;
/* flash cards whose answer is an English meaning: ask the meaning, offer Spanish */
var FLIP160b={"c:14C:0":1,"c:14C:1":1,"c:14C:2":1,"c:14C:3":1,"c:14C:4":1,"c:14C:5":1};
/* grammar-rule cards whose options are English rule texts: they sit out of drills */
var SKIP160b={"c:8B:1":1,"c:8B:3":1,"c:8B:4":1,"c:14A:2":1,"c:12H:4":1,"m:24C:22":1};
/* «what does X mean?» questions with English options: they ask for the Spanish now. id: [Spanish frame, English sub-line, English target, right, wrong, wrong, wrong] */
var FLIPM160b={
 "m:12G:0":["En Getsemaní, un amigo de Fredo te saluda. Salúdalo a lo costeño:","In Getsemaní, a friend of Fredo's greets you. Greet him the costeño way:","what's up?","¿Qué es la que hay?","¡Qué nota!","¡Erda!","Ahorita."],
 "m:12G:2":["En el kiosco de Yeison llega tu amigo. Lo saludas con cariño:","At Yeison's kiosk your friend shows up. You greet him warmly:","my buddy","mi llave","el cachaco","la pelá","¡qué nota!"],
 "m:12G:12":["En la Torre del Reloj, Tari señala a un turista de Bogotá. Aquí le dicen:","At the Clock Tower, Tari points at a tourist from Bogotá. Here they call him:","someone from the interior (Bogotá)","el cachaco","el costeño","mi llave","el pelao"],
 "m:19C:23":["En la casa de la tía Tachi ya comieron, y todos siguen hablando en la mesa. Eso es:","At Aunt Tachi's the meal is over, and everyone keeps talking at the table. That's:","staying at the table talking after the meal","la sobremesa","el postre","lavar los platos","una segunda cena"],
 "m:19G:6":["Emily te cuenta cuándo es el viaje: no es mañana, es el día después. Confírmale:","Emily tells you when the trip is: not tomorrow, the day after. Confirm it:","the day after tomorrow","pasado mañana","antier","mañana por la mañana","la próxima semana"],
 "m:12B:3":["En el kiosco de Yeison quieres un café negro, como se toma aquí. Pídele:","At Yeison's kiosk you want a black coffee, the way it's drunk here. Ask for:","black coffee","un tinto","un vino tinto","un chocolate","un jugo"]};
function flipM160b(it){var r=FLIPM160b[it.id],k=h160b(it.id),opts=[{t:r[3],ok:true},{t:r[4],ok:false},{t:r[5],ok:false},{t:r[6],ok:false}],s=k%4;opts=opts.slice(s).concat(opts.slice(0,s));
  return {it:it,q:r[0],opts:opts,why:"",f160b:{es:r[0],en:r[1],t:"«"+r[2]+"»",tq:true}}}
/* 230 English school stems -> a Spanish situation (who, where) + English sub-line; written and checked by the costeño advisor (s146) */
var REST160b={
"m:0:0":["Baye te saluda en la puerta. ¿Cómo le hablas al papá de Emily?","Baye greets you at the door. Which \"you\" for Emily's dad?"],
"m:0:1":["Emily busca su celular. Dile: «Tu celular ___ en la mesa.»","Emily is looking for her phone. Tell her: \"Your phone is on the table.\""],
"m:0:2":["En la terraza, Fredo y Tari esperan. Les quieres hablar a los dos a la vez:","On the terrace, Fredo and Tari wait. You want to talk to both of them at once:"],
"m:0:4":["En el kiosco de Yeison, en la Torre del Reloj. Pídele un tinto con buena educación:","At Yeison's kiosk by the Clock Tower. Ask him for a coffee, politely:"],
"m:0:5":["Yeison te pregunta: «¿Para tomar aquí o para llevar?» Vas de afán y sigues caminando:","Yeison asks: \"For here or to go?\" You're in a rush and keep walking:"],
"m:0:6":["Yeison te pregunta: «¿Con azúcar o sin azúcar?» A ti no te gusta dulce:","Yeison asks: \"With or without sugar?\" You don't want it sweet:"],
"m:0:8":["Yeison te da el tinto y el vaso te quema los dedos. Dile:","Yeison hands you the coffee and the cup burns your fingers. Tell him it's hot:"],
"m:0:9":["En Playa Blanca, Emily mira el agua de coco de un vendedor. Dile a Tari cómo está ella:","At Playa Blanca, Emily eyes a vendor's coconut water. Tell Tari she's thirsty:"],
"m:0:10":["Mediodía en el Centro y el sol pega duro. Emily te pregunta qué tal el día:","Noon in the old city, the sun beating down. Emily asks how the day is. It's hot:"],
"m:9A:10":["La señorita Rina te cuenta qué hace la familia: «Los domingos ___ a la Liturgia.» (ir, nosotros)","Señorita Rina tells you what the family does: \"On Sundays we go to Liturgy.\""],
"m:9C:0":["Yeison te habla de su kiosco: «Todos los días, nosotros ___ a gente nueva.» (conocer)","Yeison talks about his kiosk: \"Every day we meet new people.\""],
"m:9C:2":["Tari te pregunta si sales mucho. Le cuentas: «Yo normalmente ___ a gente nueva.» (conocer)","Tari asks if you go out a lot. You say: \"I usually meet new people.\""],
"m:9C:3":["Emily te pregunta qué haces los sábados. Dile: «Yo normalmente ___ ir a la playa.» (querer)","Emily asks what you do on Saturdays. Tell her: \"I usually want to go to the beach.\""],
"m:9C:6":["Hay fiesta en la terraza de Tía Tachi. Tari te dice: «Los fines de semana, nosotros ___ a la fiesta.» (venir)","There's a party on Tía Tachi's terrace. Tari says: \"On weekends we come to the party.\""],
"m:9D:0":["Emily te pregunta cómo es tu mañana. Dile: «Yo ___ a las cinco para el turno.» (levantarse)","Emily asks about your mornings. Tell her: \"I get up at five for my shift.\""],
"m:9D:6":["Llegas de la playa lleno de arena. Le dices a Emily: «Voy a ___.»","You get back from the beach covered in sand. Tell Emily: \"I'm going to shower.\""],
"m:9E:7":["Tari te habla de Emily: «Los fines de semana, ella ___ a casa tarde.» (volver)","Tari tells you about Emily: \"On weekends she comes home late.\""],
"m:9E:8":["Emily te pregunta cómo te va lejos de tu casa. Le dices: «Normalmente, yo ___ a la familia.» (extrañar)","Emily asks how it is being far from home. You say: \"Usually I miss the family.\""],
"m:9F:0":["Ya viste a Tari muchas veces. Le dices a Emily: «Yo ___ a Tari.»","You've met Tari many times. You tell Emily: \"I know Tari.\""],
"m:9F:1":["En la fiesta, Emily te pregunta si bailas champeta. Tú sí bailas. Dile: «Sí, ___ bailar champeta.»","At the party, Emily asks if you dance champeta. You can. Tell her: \"Yes, I know how to dance champeta.\""],
"m:9F:2":["Terminaste de comer en un restaurante de Getsemaní. Tú le ___ la cuenta al mesero.","You finished eating at a restaurant in Getsemaní. You ask the waiter for the check."],
"m:9F:3":["En la Plaza de Santo Domingo quieres saber la hora. A la palenquera le ___ la hora.","In Santo Domingo square you want to know the time. You ask the palenquera what time it is."],
"m:9F:4":["Emily te cuenta que la señorita Rina quería saber cómo estabas: «Ella ___ por ti.»","Emily says Señorita Rina wanted to know how you were: \"She asked about you.\""],
"m:9F:7":["Fredo se golpeó la pierna. Él sabe jugar fútbol, pero Tari te dice: «Hoy no ___ jugar.»","Fredo hurt his leg. He knows how to play, but today he can't play."],
"m:9G:0":["Tari tiene carro y tu vuelo sale temprano. Él te dice: «Yo te ___ al aeropuerto.»","Tari has a car and your flight is early. He says: \"I'll take you to the airport.\""],
"m:9G:2":["Tu celular se quedó donde la señorita Rina. Dile a Emily: «___ el celular en su casa.»","Your phone stayed at Señorita Rina's. Tell Emily: \"I left my phone at her house.\""],
"m:9G:4":["Fredo tiene tu cargador desde ayer. Te dice: «Mañana te lo ___.»","Fredo has had your charger since yesterday. He says: \"I'll give it back tomorrow.\""],
"m:9G:5":["En una fiesta en Getsemaní suena la música. Le preguntas a Fredo: «¿Quién ___ la batería?»","At a party in Getsemaní the music is going. You ask Fredo: \"Who's playing the drums?\""],
"m:9G:6":["Emily y tú volvieron de Playa Blanca. Cuéntale a Tari: «___ todo el día en la playa.»","You and Emily got back from Playa Blanca. Tell Tari: \"We spent all day at the beach.\""],
"m:9G:7":["En la terraza, Emily te mira y dice que te ves cansado. Ella te aconseja:","On the terrace, Emily says you look tired. Her advice: \"You should rest.\""],
"m:1A:2":["En la terraza, Tari te mira con curiosidad: «¿Cuántos años ___ tú?»","On the terrace, Tari looks at you, curious: \"How old are you?\""],
"m:1B:0":["En la mesa, Baye te pregunta la edad. Tienes 29. Dile: «Tengo ___ años.»","At the table, Baye asks your age. You're 29. Tell him: \"I'm twenty-nine.\""],
"m:1B:1":["En la playa sopla la brisa y te da frío. Dile a Emily: ___","On the beach the breeze makes you cold. Tell Emily: \"I'm cold.\""],
"m:1B:2":["Al mediodía en Bocagrande, Fredo te pregunta qué tal el día. Dile: «___ mucho calor hoy.»","Noon in Bocagrande, Fredo asks how the day is. Tell him: \"It's really hot today.\""],
"m:1B:3":["Estás con Fredo en Bazurto y ya es tarde. Dile: «___ llamar a Emily.»","You're with Fredo at Bazurto and it's getting late. Tell him: \"I have to call Emily.\""],
"m:1B:4":["Fredo no cree que seas mayor que él. Te pregunta: «¿Cuántos años ___ tú?»","Fredo doesn't believe you're older than him. He asks: \"How old are you?\""],
"m:1C:2":["Emily te escribe: «¿Ya llegaste?» Contesta: «Acabo ___ llegar a la base.»","Emily texts: \"Did you get there yet?\" Answer: \"I just got to the base.\""],
"m:1D:0":["Tari sale del colegio con cara larga. Te dice: «La clase ___ aburrida.»","Tari comes out of school with a long face. He says: \"The class is boring.\""],
"m:1D:1":["Llueve y no hay nada que hacer en la casa. Le dices a Emily: «___ aburrido.»","It's raining and there's nothing to do at home. You tell Emily: \"I'm bored.\""],
"m:1D:6":["Fredo te invita, pero tienes gripa. Contesta: «No voy a la fiesta. ___ malo desde ayer.»","Fredo invites you, but you have the flu. Answer: \"I'm not going. I've been sick since yesterday.\""],
"m:1D:8":["En la tienda de Seño Nelly tocas un aguacate duro. Ella te dice: «El aguacate todavía ___ verde.»","At Seño Nelly's shop you touch a hard avocado. She says: \"It's still unripe. You can't eat it.\""],
"m:1E:0":["Llegas sin almorzar. Tía Tachi te ofrece arroz con coco. Dile: «Tengo ___ hambre.»","You come in with no lunch. Tía Tachi offers coconut rice. Tell her: \"I'm very hungry.\""],
"m:1E:1":["El aire acondicionado del bus está a todo. Dile a Emily: «Tengo ___ frío.»","The bus air conditioning is blasting. Tell Emily: \"I'm very cold.\""],
"m:1E:2":["Es sábado y hace sol. Dile a Fredo: «Tengo ___ ir a la playa.»","It's Saturday and sunny. Tell Fredo: \"I feel like going to the beach.\""],
"m:1E:3":["Emily dice que el tinto de Yeison es el mejor del Centro. Estás de acuerdo. Dile: «___ razón.»","Emily says Yeison's coffee is the best in the old city. You agree. Tell her: \"You're right.\""],
"m:1E:4":["Emily mira el reloj y sale corriendo. Fredo te explica: «Ella tiene ___. Va a llegar tarde al turno.»","Emily checks the time and runs out. Fredo explains: \"She's in a hurry. She'll be late for her shift.\""],
"m:1E:8":["Vas al banco por la tarde. Baye te avisa: «Ten ___ que el banco cierra temprano.»","You're heading to the bank in the afternoon. Baye warns you: \"Keep in mind the bank closes early.\""],
"m:1E:9":["Un vecino nuevo de Getsemaní te saluda y te cuenta: «Hace dos años que ___ aquí.»","A new neighbor in Getsemaní says hi and tells you: \"I've lived here for two years.\""],
"m:1F:0":["Tari te llama: «¿Qué estás haciendo?» Tienes un plato de arroz con coco en la mano. Contesta:","Tari calls: \"What are you doing?\" You've got a plate of coconut rice in hand. Answer: \"I'm eating.\""],
"m:1F:4":["Tari pregunta por el ponqué del cumpleaños. Emily está en la cocina con el ponqué. Dile a Tari:","Tari asks about the birthday cake. Emily is in the kitchen making it right now. Tell Tari: \"She's making it.\""],
"m:1F:5":["Baye pregunta: «¿Y cuándo es el vuelo, mijo?» El vuelo sale mañana. Dile:","Baye asks: \"So when's the flight, son?\" It's tomorrow. Tell him: \"I'm leaving tomorrow.\""],
"m:1F:7":["Tari te cuenta de Fredo. Él todavía va al colegio: «Fredo ___ en el colegio.»","Tari tells you about Fredo. He's still in school: \"Fredo is still studying at school.\""],
"m:5A:4":["Emily te da agua de la nevera. Dile cómo está: «___ agua está fría.»","Emily hands you water from the fridge. Tell her: \"The water is cold.\""],
"m:5B:3":["Tía Tachi te sirve arepas de huevo. Dile: «Las arepas están ___.»","Tía Tachi serves you egg arepas. Tell her: \"The arepas are super tasty.\""],
"m:5C:0":["En la fiesta, Emily no para de bailar champeta. Le cuentas a Baye: «A Emily ___ gusta bailar.»","At the party, Emily won't stop dancing champeta. You tell Baye: \"Emily likes to dance.\""],
"m:5C:2":["Seño Nelly ve a Emily y a ti comiendo de todo. Le dicen: «A nosotros ___ gusta la comida colombiana.»","Seño Nelly sees you and Emily eating everything. You tell her: \"We like Colombian food.\""],
"m:5C:3":["Caminaste toda la muralla con Emily. Dile: «Me ___ los pies.»","You walked the whole city wall with Emily. Tell her: \"My feet hurt.\""],
"m:5D:1":["Le cuentas la noticia a Tía Tachi: «Emily y yo vamos a ___ casa nueva.»","You tell Tía Tachi the news: \"Emily and I are going to our new house.\""],
"m:5D:3":["Fredo te cuenta qué hizo Emily anoche: «Ella llamó a ___ papás.»","Fredo tells you what Emily did last night: \"She called her parents.\""],
"m:5D:7":["Hablas con Fredo de la casa de Tía Tachi. Quieres dejar claro que es de la tía, no de Fredo:","You're talking with Fredo about Tía Tachi's house. Make clear it's HER house: la casa ___."],
"m:7A:9":["Emily te da las gracias en la terraza: «Ayer, tú ___ a los vecinos.» (ayudar)","Emily thanks you on the terrace: \"Yesterday you helped the neighbors.\""],
"m:7B:7":["Tari te muestra fotos de la fiesta en la terraza: «La semana pasada, ellos ___ a la fiesta.» (venir)","Tari shows you photos of the terrace party, pointing at his friends: \"Last week they came to the party.\""],
"m:7B:11":["Llovió toda la semana. Emily le cuenta a Tía Tachi: «La semana pasada, nosotros ___ ir a la playa.» (querer)","It rained all week. Emily tells Tía Tachi: \"Last week we wanted to go to the beach.\""],
"m:7C:2":["Fredo te cuenta del partido del barrio: «La semana pasada, nosotros ___ a las ocho.» (empezar)","Fredo tells you about the neighborhood soccer game: \"Last week we started at eight.\""],
"m:7C:9":["Tari te cuenta de los músicos de la fiesta: «La semana pasada, ellos ___ a las ocho.» (empezar)","Tari tells you about the party band: \"Last week they started at eight.\""],
"m:7D:7":["Tía Tachi te cuenta de Emily: «La semana pasada, ella ___ a casa tarde.» (volver)","Tía Tachi tells you about Emily: \"Last week she came home late.\""],
"m:7D:8":["Volviste de un viaje. Le cuentas a Baye: «Ayer, yo ___ a la familia.» (extrañar)","You're back from a trip. You tell Baye: \"Yesterday I missed the family.\""],
"m:7E:0":["Tía Tachi te pregunta cuándo conociste a Emily. Dile: «Conocí a Emily ___ tres años.»","Tía Tachi asks when you met Emily. Tell her: \"I met Emily three years ago.\""],
"m:7E:2":["En la mesa, Baye te pregunta: «¿Cuánto tiempo hace que ___ en la Fuerza Aérea?»","At the table, Baye asks about your work: \"How long have you been in the Air Force?\""],
"m:7E:3":["Emily te escribe: «¿Dónde estás?» Contesta: «Llegué a la base ___.»","Emily texts: \"Where are you?\" Answer: \"I got to the base a little while ago.\""],
"m:7E:5":["Emily te ve en la terraza y no sabía que estabas. Te pregunta: «¿Cuánto tiempo ___ que llegaste?»","Emily spots you on the terrace; she didn't know you were here. She asks: \"How long ago did you arrive?\""],
"m:8A:0":["Le cuentas a Fredo de tu vida de antes: «Hace años, nosotros a menudo ___ en la base.» (trabajar)","You tell Fredo about your old life: \"Years ago, we often worked at the base.\""],
"m:8A:1":["Tía Tachi te habla de los abuelos: «En esa época, ellos normalmente ___ a la Divina Liturgia.» (ir)","Tía Tachi tells you about Emily's grandparents: \"Back then, they usually went to the Divine Liturgy.\""],
"m:8A:4":["Fredo te muestra fotos viejas y se ríe: «Hace años, tú a menudo ___.» (compartir)","Fredo shows you old photos and laughs: \"Years ago, you often shared.\""],
"m:8A:5":["Tía Tachi te habla de los vecinos de antes: «Hace años, ellos a menudo ___ buenas noticias.» (recibir)","Tía Tachi tells you about the old neighbors: \"Years ago, they often got good news.\""],
"m:8A:9":["Tari te habla de Emily de niña: «Hace años, ella a menudo ___.» (decidir)","Tari tells you about Emily as a kid: \"Years ago, she often made the decisions.\""],
"m:8A:10":["Tía Tachi recuerda su casa vieja: «Hace años, nosotros a menudo ___ la ventana.» (abrir)","Tía Tachi's old house was hot. She says: \"Years ago, we often opened the window.\""],
"m:8B:4":["En la terraza, Baye recuerda la casa donde creció: La casa ___ grande y tenía un jardín bonito. (ser)","On the terrace, Baye remembers the house he grew up in: The house ___ big and had a nice garden."],
"m:8B:7":["Fredo te muestra una foto vieja de una prima: Ella ___ veinte años cuando se mudó a Atlanta. (tener)","Fredo shows you an old photo of a cousin: She ___ twenty when she moved to Atlanta."],
"m:8B:8":["En el kiosco, Emily te presenta a Yeison. Él mira a Fredo y dice: Yo ya ___ a su hermano; éramos amigos de la escuela. (conocer)","At the kiosk, Emily introduces you to Yeison. He looks at Fredo: I already ___ her brother; we were school friends."],
"m:8B:9":["Fredo recuerda su niñez: Todos los veranos, nosotros ___ a la casa de mis tíos. (ir)","Fredo remembers being a kid: Every summer we ___ to my aunt and uncle’s house."],
"m:8B:12":["Baye te pregunta por tu vida de antes. Le cuentas: Cuando yo ___ en la base, siempre comía en el comedor. (vivir)","Baye asks about your old life. You tell him: When I ___ on the base, I always ate in the dining hall."],
"m:8B:13":["Seño Nelly te cuenta lo que vio desde la tienda: Los niños ___ en el parque cuando empezó a llover. (jugar)","Seño Nelly tells you what she saw from her shop: The kids ___ in the park when it started to rain."],
"m:8C:1":["Tía Tachi te muestra una foto de Fredo y Tari chiquitos: De niños, ellos ___ a la Divina Liturgia. (ir)","Tía Tachi shows you a photo of Fredo and Tari as little boys: As kids, they ___ to the Divine Liturgy."],
"m:8C:4":["Tía Tachi recuerda los domingos de su juventud: Antes, nosotros ___ a la Divina Liturgia. (ir)","Tía Tachi remembers the Sundays of her youth: Back then, we ___ to the Divine Liturgy."],
"m:8C:11":["Emily te habla de sus primos que la visitaban: Cada verano, ellos ___ a la Divina Liturgia. (ir)","Emily tells you about the cousins who used to visit: Every summer, they ___ to the Divine Liturgy."],
"m:8D:4":["Tari te pregunta dónde creciste. Le cuentas: Cuando ___ diez años, me mudé a Georgia.","Tari asks where you grew up. You tell him: When I ___ ten, I moved to Georgia."],
"m:8D:5":["Baye recuerda las vacaciones de niño donde su abuela: La casa de mi abuela ___ pequeña pero bonita.","Baye remembers childhood holidays at his grandmother’s: My grandma’s house ___ small but pretty."],
"m:8D:6":["Emily te pregunta por qué no saliste anoche. Le explicas: Yo ___ muy cansado y no quería salir.","Emily asks why you didn’t go out last night. You explain: I ___ really tired and didn’t want to go out."],
"m:8E:4":["Seño Nelly te pregunta si ya conoces el Castillo de San Felipe. Le cuentas: ___ fuimos al Castillo.","Seño Nelly asks if you’ve seen the San Felipe fortress yet. You tell her: ___ we went to the fortress."],
"m:8E:5":["Fredo recuerda su niñez en Bocagrande: ___ íbamos a la playa.","Fredo remembers his childhood in Bocagrande: ___ we used to go to the beach."],
"m:14A:5":["Emily te cuenta del paseo de Fredo y Tari: El sábado pasado ellos ___ a la playa. (ir)","Emily tells you about Fredo and Tari’s trip: Last Saturday they ___ to the beach."],
"m:14A:7":["En el kiosco, Yeison te pregunta dónde has vivido. Le cuentas: Nosotros ___ en Alemania por dos años. (vivir)","At the kiosk, Yeison asks where you’ve lived. You tell him: We ___ in Germany for two years."],
"m:14A:8":["Tari recuerda sus vacaciones de niño: Todos los veranos, nosotros ___ a la casa de mis tíos. (ir)","Tari remembers his childhood holidays: Every summer we ___ to my aunt and uncle’s house."],
"m:14A:9":["Emily quiere ver una película vieja. Tú la conoces muy bien: Yo ___ esa película tres veces el año pasado. (ver)","Emily wants to watch an old movie. You know it well: I ___ that movie three times last year."],
"m:14A:10":["Baye te pregunta por tu papá. Le dices con orgullo: Mi papá ___ en la Fuerza Aérea durante veinte años. (trabajar)","Baye asks about your dad. You say proudly: My dad ___ in the Air Force for twenty years."],
"m:14A:11":["Tari te pregunta qué comías antes. Le cuentas: Cuando yo ___ en la base, siempre comía en el comedor. (vivir)","Tari asks what you used to eat. You tell him: When I ___ on the base, I always ate in the dining hall."],
"m:14A:15":["En Bazurto, Don Chepe te pregunta si conoces otros países. Le dices: En 2019, yo ___ a México por primera vez. (viajar)","At Bazurto, Don Chepe asks if you know other countries. You say: In 2019 I ___ to Mexico for the first time."],
"m:14B:2":["Tía Tachi recuerda su casa de niña: La casa ___ grande y tenía un jardín bonito. (ser)","Tía Tachi remembers her childhood home: The house ___ big and had a nice garden."],
"m:14B:5":["La señorita Rina mira una foto de una amiga y te cuenta: Ella ___ veinte años cuando se mudó a Atlanta. (tener)","Señorita Rina looks at a photo of a friend and tells you: She ___ twenty when she moved to Atlanta."],
"m:14B:6":["Emily te cuenta qué pasó anoche en la terraza: De repente, el perro ___ a ladrar. (empezar)","Emily tells you what happened on the terrace last night: Suddenly the dog ___ to bark."],
"m:14B:9":["En la Torre del Reloj, Yeison te cuenta lo de ayer: Los niños ___ en el parque cuando empezó a llover. (jugar)","At the Clock Tower, Yeison tells you about yesterday: The kids ___ in the park when it started to rain."],
"m:14B:11":["Tari te cuenta del concierto de champeta en Getsemaní: El concierto ___ a las ocho y terminó a las once. (empezar)","Tari tells you about the champeta concert in Getsemaní: The concert ___ at eight and ended at eleven."],
"m:14B:13":["La señorita Rina te pregunta por tu último viaje. Le cuentas: El hotel ___ cerca de la playa y tenía piscina. (estar)","Señorita Rina asks about your last trip. You tell her: The hotel ___ near the beach and had a pool."],
"m:14B:14":["Tía Tachi recuerda una mañana bonita en el patio: Hacía sol y los pájaros ___. (cantar)","Tía Tachi remembers a lovely morning in the patio: It was sunny and the birds ___."],
"m:14C:0":["En el kiosco, Yeison te pregunta: «¿Qué más?» Le cuentas: Ayer por fin yo ___ a la familia de mi novia. (conocer)","At the kiosk, Yeison asks what’s new. You tell him: Yesterday I finally ___ my girlfriend’s family."],
"m:14C:1":["En Getsemaní, un amigo de Yeison ve a Emily y te dice: Yo ya ___ a su hermano; éramos amigos de la escuela. (conocer)","In Getsemaní, a friend of Yeison’s sees Emily and tells you: I already ___ her brother; we were school friends."],
"m:14C:5":["En la tienda, Seño Nelly te pregunta por qué estás tan contento. Le dices: Ayer yo ___ a los papás de Emily por primera vez. (conocer)","At the shop, Seño Nelly asks why you’re so happy. You say: Yesterday I ___ Emily’s parents for the first time."],
"m:14C:6":["Fredo tenía un secreto, pero Emily te lo contó. Le dices a Tari: Anoche ___ la verdad.","Fredo had a secret, but Emily told you. You tell Tari: Last night I found out the truth."],
"m:14C:7":["Invitaste a Tía Tachi a Playa Blanca y dijo que no. Le cuentas a Emily: Ella no ___ venir.","You invited Tía Tachi to Playa Blanca and she said no. You tell Emily: She refused to come."],
"m:14D:1":["Tía Tachi te pregunta quién hizo la cena anoche. Le cuentas: ___ yo cocinaba, Emily ponía la mesa.","Tía Tachi asks who made dinner last night. You tell her: ___ I cooked, Emily set the table."],
"m:14D:2":["Emily te pregunta qué hiciste en la fiesta de Tía Tachi. Le cuentas: Al ___ a la casa, saludé a todos.","Emily asks what you did at Tía Tachi’s party. You tell her: On ___ at the house, I greeted everyone."],
"m:14D:3":["Fredo te pregunta por tu salida con Emily en Getsemaní. Le cuentas: Primero comimos, ___ fuimos a bailar.","Fredo asks about your night out with Emily in Getsemaní. You tell him: First we ate, ___ we went dancing."],
"m:14D:5":["Tari te explica por qué Emily no contestó anoche: Ella dormía cuando el teléfono ___. (sonar)","Tari explains why Emily didn’t answer last night: She was asleep when the phone ___."],
"m:14E:1":["Fredo te pregunta por la noche de la fiesta del barrio. Le cuentas: Esa noche no ___ nada porque había mucho ruido. (dormir, nosotros)","Fredo asks about the night of the street party. You tell him: That night we didn’t ___ at all, it was so loud."],
"m:15A:0":["Tía Tachi te invita por teléfono a su fiesta. Le respondes: La próxima semana, nosotros ___ a la fiesta. (venir)","Tía Tachi invites you to her party on the phone. You answer: Next week, we ___ to the party."],
"m:15A:1":["Tari está cansado de su proyecto de la universidad. Le das ánimo: El año que viene, tú ___ terminar el proyecto. (poder)","Tari is tired of his university project. You cheer him up: Next year you ___ finish the project."],
"m:15A:2":["Fredo te habla de los planes de Emily: La próxima semana, ella ___ ir a la playa. (querer)","Fredo tells you about Emily’s plans: Next week she ___ to go to the beach."],
"m:15A:4":["Fredo te invita a su grupo de baile y te dice con una sonrisa: El año que viene, nosotros ___ parte del grupo. (ser)","Fredo invites you to his dance group and says with a smile: Next year, we ___ part of the group."],
"m:15A:6":["Es sábado. Emily te cuenta el plan de sus hermanos: Mañana, ellos ___ a la Divina Liturgia. (ir)","It’s Saturday. Emily tells you her brothers’ plan: Tomorrow they ___ to the Divine Liturgy."],
"m:15A:7":["Le preguntas a Tari por Tía Tachi. Él te responde: La próxima semana, ella ___ a la fiesta. (venir)","You ask Tari about Tía Tachi. He answers: Next week she ___ to the party."],
"m:15A:9":["En la cacharrería, Ruperto te habla del negocio: El año que viene, nosotros ___ mucho trabajo. (tener)","At his hardware stall, Ruperto talks about business: Next year, we ___ a lot of work."],
"m:15A:10":["En Navidad, Tía Tachi mira a Fredo y Tari y se ríe: El año que viene, ellos ___ la mesa. (poner)","At Christmas, Tía Tachi looks at Fredo and Tari and laughs: Next year, they ___ the table."],
"m:15A:11":["Emily planea un paseo a Playa Blanca y te dice: La próxima semana, nosotros ___ ir a la playa. (querer)","Emily plans a trip to Playa Blanca and tells you: Next week, we ___ to go to the beach."],
"m:15B:1":["Fredo y Tari trabajan hasta tarde. Emily te explica: Con más tiempo, ellos ___ a la fiesta. (venir)","Fredo and Tari work late. Emily explains: With more time, they ___ to the party."],
"m:15B:8":["Tía Tachi promete sancocho si van a su fiesta. Emily se ríe y le dice: En ese caso, nosotros ___ a la fiesta. (venir)","Tía Tachi promises sancocho if you go to her party. Emily laughs and tells her: In that case, we ___ to the party."],
"m:15B:11":["En el kiosco, Yeison te pregunta qué harías con mucha plata. Le dices: Si ___ más dinero, viajaría por el mundo.","At the kiosk, Yeison asks what you’d do with lots of money. You say: If I ___ more money, I’d travel the world."],
"m:15C:0":["Emily te cuenta el plan de los dos para mañana: Mañana ___ a visitar a la abuela. (nosotros)","Emily tells you the plan for the two of you: Tomorrow we’re ___ to visit grandma."],
"m:15C:1":["En la terraza, le preguntas a Fredo por sus planes: ¿Qué ___ a hacer este fin de semana? (tú)","On the terrace, you ask Fredo about his plans: What are you ___ to do this weekend?"],
"m:15C:2":["Emily no contesta los mensajes. Le dices a Tari: Voy ___ llamar a Emily.","Emily isn’t answering texts. You tell Tari: I’m going ___ call Emily."],
"m:15C:3":["Emily te pregunta por qué no la llamaste anoche. Le dices: Te ___ a llamar, pero se me olvidó.","Emily asks why you didn’t call her last night. You say: I ___ going to call you, but I forgot."],
"m:15C:4":["En las murallas, Emily mira el cielo gris y te dice: Mira las nubes. ___ a llover.","On the city walls, Emily looks at the grey sky and tells you: Look at the clouds. It’s ___ to rain."],
"m:15C:5":["En la fiesta suena una champeta. Tomas la mano de Emily: ¡___ a bailar!","A champeta song plays at the party. You take Emily’s hand: Let’s dance!"],
"m:15D:1":["Baye te pregunta qué harías con mucha plata. Le respondes: Si yo ___ rico, compraría una finca.","Baye asks what you’d do with lots of money. You answer: If I ___ rich, I’d buy a farm."],
"m:15D:3":["Tari está nervioso por el papá de su novia. Le das un consejo: Si yo ___ tú, hablaría con su papá.","Tari is nervous about his girlfriend’s dad. You give him advice: If I ___ you, I’d talk to her dad."],
"m:17A:0":["Mañana tienes turno temprano con un compañero. Le dices: Es importante que nosotros ___ temprano a la base. (llegar)","Tomorrow you have an early shift with a coworker. You tell him: It’s important that we ___ at the base early."],
"m:17A:3":["Haces una fiesta en la terraza y llamas a Fredo: Ojalá que tú ___ a la fiesta. (venir)","You’re having a party on the terrace and call Fredo: I hope you ___ to the party."],
"m:17A:6":["Hay mucho tráfico en Bocagrande y vas tarde. Piensas: Ojalá que yo ___ temprano a la base. (llegar)","There’s heavy traffic in Bocagrande and you’re running late. You think: I hope I ___ at the base early."],
"m:17B:6":["Te despides de Emily en la puerta y le dices con cariño: Ojalá que Dios ___ a tu familia.","You say goodbye to Emily at the door and tell her warmly: May God ___ your family."],
"m:17C:2":["Sales de la casa de Emily de noche. Ella te pide un mensaje. Le dices: Cuando ___ a casa, te llamo.","You leave Emily’s house at night. She asks you to check in. You say: When I ___ home, I’ll call you."],
"m:17C:4":["El cielo está gris, pero Fredo no cambia el plan de Playa Blanca: Aunque ___ mañana, iremos a la playa.","The sky is grey, but Fredo won’t change the Playa Blanca plan: Even if it ___ tomorrow, we’ll go to the beach."],
"m:17F:0":["En Playa Blanca, Emily mira los barcos y te pregunta qué sueñas. Le dices: Si ___ más dinero, viajaría por el mundo.","At Playa Blanca, Emily watches the boats and asks your dream. You say: If I ___ more money, I’d travel the world."],
"m:17F:1":["Ayer Fredo llegó tarde a tu fiesta, pero llegó. Hoy le dices: Me alegré de que ___ a la fiesta.","Yesterday Fredo showed up late to your party, but he showed up. Today you tell him: I was glad you ___ to the party."],
"m:17F:4":["Tari tiene una entrevista en un hotel de Bocagrande y está nervioso. Le dices: Actúa como si ___ el jefe.","Tari has a job interview at a hotel in Bocagrande and he’s nervous. You tell him: Act as if you ___ the boss."],
"m:17F:5":["En la cocina, la señorita Rina te sirvió otro plato. Emily se ríe y te dice: Quería que ___ más.","In the kitchen, señorita Rina served you another plate. Emily laughs and tells you: She wanted you to eat more."],
"m:17D:4":["Tía Tachi los invita a su fiesta. Emily le dice por teléfono: Ojalá que nosotros ___ a la fiesta. (venir)","Tía Tachi invites you both to her party. Emily tells her on the phone: I hope we ___ to the party."],
"m:17D:7":["Emily va a la iglesia cada domingo. Tía Tachi te dice contenta: Es bueno que ella ___ a la Divina Liturgia. (ir)","Emily goes to church every Sunday. Tía Tachi tells you happily: It’s good that she ___ to the Divine Liturgy."],
"m:17E:0":["Tari te cuenta un chiste a toda velocidad y no entiendes nada. Dile: ___ más despacio.","Tari tells you a joke at full speed and you catch nothing. Tell him: Speak slower."],
"m:17E:1":["Fredo te explica el camino a Bazurto muy rápido. Dile: No ___ tan rápido.","Fredo explains the way to Bazurto really fast. Tell him: Don’t speak so fast."],
"m:17E:3":["Tari dice que arregla el abanico más tarde, pero hace calor. Dile: ___ ahora.","Tari says he’ll fix the fan later, but it’s hot. Tell him: Do it now."],
"m:17E:4":["En la terraza, Fredo tiene el parlante. Quieres bailar con Emily. Dile: ___ la música.","On the terrace, Fredo has the speaker. You want to dance with Emily. Tell him: Put the music on."],
"m:17E:5":["Fredo quiere contarte el final de la película. Tú no lo quieres saber. Dile: No ___ digas.","Fredo wants to tell you how the movie ends. You don’t want to know. Tell him: Don’t tell me."],
"m:17E:6":["Ayudas en la tienda de Seño Nelly. Llega un señor a pagar y ella no está. Dile: ___ un momento, por favor.","You’re helping at Seño Nelly’s shop. A man comes to pay and she’s out. Tell him: Wait a moment, please."],
"m:18A:1":["En la cacharrería de Ruperto, Fredo compra una pulsera y te dice: A mi hermana ___ doy un regalo.","At Ruperto’s stall, Fredo buys a bracelet and tells you: I’m giving my sister a gift."],
"m:18A:4":["Emily no contesta los mensajes. Le dices a Tari: Voy a ___.","Emily isn't answering her texts. You tell Tari: I'm going to call her."],
"m:18A:5":["Emily tiene un secreto y no te lo cuenta. Pídele: ___","Emily has a secret and won't tell you. Ask her: Tell it to me!"],
"m:18A:6":["Fredo y Tari querían oír tu canción. Le cuentas a Emily: ___ mandé.","Fredo and Tari wanted to hear your song. You tell Emily: I sent it to them."],
"m:18C:7":["Baye te muestra el ventilador dañado. Contéstale con respeto:","Baye shows you the broken fan. Answer him politely: 'Let me check.'"],
"m:18D:1":["Emily te pregunta si ya arreglaste el radio. Le dices: Estoy ___.","Emily asks if you fixed the radio yet. You say: I'm doing it."],
"m:18D:2":["Tari tiene la llave de la casa y tú estás afuera. Dile: ___.","Tari has the house key (la llave) and you're locked out. Tell him: Give it to me."],
"m:18D:4":["Fredo te pide ayuda con la moto. Le dices «Lo voy a hacer», o también: Voy a ___.","Fredo asks for help with his motorbike. You say 'Lo voy a hacer', or also: I'm going to do it."],
"m:18D:5":["Emily se preocupa porque llegaste tarde. Tranquilízala: No ___ preocupes.","Emily is worried because you got in late. Calm her down: Don't worry about it."],
"m:18F:0":["En la terraza, Tía Tachi te ofrece una silla: «___ aquí, mijo.»","On the terrace, Tía Tachi offers you a chair: 'Sit here, dear.'"],
"m:18F:1":["En la mesa, las arepas están al lado de Fredo. Pídeselas: ___ las arepas, porfa.","At the table, the arepas are next to Fredo. Ask him: Pass me the arepas, please."],
"m:18F:3":["Emily se quiere ir temprano de la fiesta. Pídele que se quede un rato más:","Emily wants to leave the party early. Ask her to stay: 'Don't go yet.'"],
"m:18F:4":["La comida está servida y todos están en la mesa. Invita a todos:","The food is served and everyone is at the table. Call everyone: 'Let's eat!'"],
"m:18F:5":["Fredo tiene el arroz y tú quieres más. Pídeselo:","Fredo has the rice and you want more. Ask him to pass it to you:"],
"m:18F:6":["En la terraza, Tari te invita: «¿Vamos por unas polas?» Dile que sí, como un costeño:","On the terrace, Tari asks: 'Shall we go for some beers?' Say yes like a costeño:"],
"m:19C:10":["Le cuentas a Tari de tu llegada: Ayer yo ___ a los papás de Emily por primera vez. (conocer)","You tell Tari about your arrival: Yesterday I met Emily's parents for the first time."],
"m:19C:12":["Le cuentas a Fredo de tu visita: La casa ___ llena de fotos y olía a café. (estar)","You tell Fredo about your visit: The house was full of photos and smelled of coffee."],
"m:19C:13":["En el kiosco, Yeison te pregunta por tu visita: Su papá me ___ un tinto y nos sentamos a hablar. (dar)","At the kiosk, Yeison asks about your visit: Her dad gave me a tinto and we sat down to talk."],
"m:19C:14":["Ves fotos viejas con la señorita Rina. Tú dices: Cuando Emily ___ niña, vivía cerca del mar. (ser)","You look at old photos with Señorita Rina. You say: When Emily was a girl, she lived near the sea."],
"m:19C:18":["Seño Nelly te pregunta por tu domingo. Le cuentas: Emily y yo ___ a la iglesia juntos.","Seño Nelly asks about your Sunday. You tell her: Emily and I go to church together."],
"m:19D:0":["Emily te pregunta la hora y tu celular dice 2:00. Dile: ___ las dos.","Emily asks the time; your phone says 2:00. Tell her: It's two o'clock."],
"m:19D:1":["Tía Tachi te pregunta cuándo viajas. Le dices: El vuelo es el ___ de febrero.","Tía Tachi asks when you travel. You say: The flight is February 12th."],
"m:19F:0":["En su cocina, la señorita Rina te pregunta: «¿Ya almorzaste, mijo?» No has comido. Contéstale:","In her kitchen, Señorita Rina asks: 'Have you had lunch yet, dear?' You haven't. Answer her:"],
"m:19F:1":["La señorita Rina sirve posta negra con arroz con coco. Felicítala por la comida:","Señorita Rina serves posta negra with coconut rice. Compliment the food:"],
"m:19F:3":["La señorita Rina te sirve otro plato, pero ya no te cabe nada. Dile con cariño:","Señorita Rina serves you a second plate, but you're full. Tell her kindly:"],
"m:19F:4":["Son las dos de la tarde y hace mucho calor. Tía Tachi: «¡Qué calor! Vamos a descansar un rato.»","It's 2 p.m. and very hot. Tía Tachi: 'So hot! Let's rest a while.' Answer her:"],
"m:19G:1":["Emily te dice a qué hora es la cena en casa de Tía Tachi: a las siete ___.","Emily tells you when dinner at Tía Tachi's is: at seven p.m."],
"m:19G:2":["Fredo te pregunta la hora. Tu celular dice 3:45. Díselo como un colombiano:","Fredo asks the time. Your phone says 3:45. Say it the Colombian way:"],
"m:19G:5":["Emily te pregunta a qué hora llegaste anoche. Le confiesas: ___ las dos de la mañana.","Emily asks what time you got in last night. You admit: It was two in the morning."],
"m:19G:6":["Emily te dice: «El paseo a Playa Blanca es pasado mañana.» ¿Cuándo es?","Emily says: 'The trip to Playa Blanca is pasado mañana.' When is it?"],
"m:19G:7":["Le pides un tinto a Yeison. ¿Qué palabra suya puede ser «ya» o «en un rato»?","You ask Yeison for a tinto. Which word of his can mean 'right now' or 'in a little while'?"],
"m:20C:13":["Emily pregunta por tu canción. Le cuentas: La canción ___ triste, pero tenía esperanza al final. (ser)","Emily asks about your song. You tell her: The song was sad, but it had hope at the end."],
"m:20C:17":["Le cuentas a Tari: Mientras ___ el beat, pensaba en todo lo que había pasado. (escuchar)","You tell Tari: While I listened to the beat, I thought about everything that had happened."],
"m:20C:18":["Tari quiere saber de tu noche: «¿Por qué estabas en el estudio a las dos de la mañana?»","Tari wants to hear about your night: 'Why were you in the studio at 2 a.m.?'"],
"m:20C:19":["Sigues contándole a Tari: De repente, ___ a cantar el coro sin pensarlo. (empezar)","You keep telling Tari: Suddenly, I started singing the chorus without thinking."],
"m:22C:9":["Yeison te pregunta por tu domingo: El domingo pasado nosotros ___ a la Divina Liturgia. (ir)","Yeison asks about your Sunday: Last Sunday we went to the Divine Liturgy."],
"m:22C:11":["Le cuentas a Tía Tachi: Durante el despliegue, yo ___ todas las noches aunque no había sacerdote. (orar)","You tell Tía Tachi: During the deployment, I prayed every night even though there was no priest."],
"m:22C:13":["Después de la Liturgia, le cuentas a Emily: Ese domingo yo ___ la Eucaristía después de muchos meses. (recibir)","After the Liturgy, you tell Emily: That Sunday I received the Eucharist after many months."],
"m:22C:15":["Tari te ayudó a cargar las cajas. Le das las gracias: Ojalá que Dios ___ a tu familia.","Tari helped you carry the boxes. You thank him: May God bless your family."],
"m:11C:10":["Le cuentas a la señorita Rina: Cuando estaba desplegado, yo ___ a Emily todas las noches. (llamar)","You tell Señorita Rina: When I was deployed, I called Emily every night."],
"m:11C:17":["Le cuentas a Baye tu trabajo de ayer: Yo ___ a su oficina y revisé los cables. (ir)","You tell Baye about yesterday's job: I went to their office and checked the cables."],
"m:11C:19":["Le cuentas a Tari cómo era estar lejos: Todas las noches, yo ___ a Emily por video. (llamar)","You tell Tari what being far away was like: Every night, I video-called Emily."],
"m:11C:20":["Le cuentas a Tía Tachi: No había sacerdote, así que yo ___ solo en mi cuarto. (rezar)","You tell Tía Tachi: There was no priest, so I prayed alone in my room."],
"m:11C:21":["Tía Tachi oyó tu historia y te pregunta: «¿Qué hacías todas las noches, mijo?»","Tía Tachi heard your story and asks: 'What did you do every night, dear?'"],
"m:11C:22":["Le cuentas a Baye: Un domingo, un sacerdote ___ a la base y celebró la Liturgia. (venir)","You tell Baye: One Sunday, a priest came to the base and celebrated the Liturgy."],
"m:12B:0":["En el kiosco de la Torre del Reloj quieres un tinto. Pídeselo a Yeison con cortesía:","At the kiosk by the Clock Tower you want a tinto. Ask Yeison politely:"],
"m:12B:2":["Bazurto está lleno de gente y tropiezas con una señora. Dile:","Bazurto is packed and you bump into a lady. Tell her:"],
"m:12B:3":["En la Torre del Reloj, Yeison te ofrece un tinto. ¿Qué te va a dar?","At the Clock Tower, Yeison offers you a tinto. What is he going to hand you?"],
"m:12G:0":["Yeison te grita desde el kiosco: «¿Qué es la que hay?» ¿Qué te pregunta?","Yeison calls out from the kiosk: '¿Qué es la que hay?' What is he asking?"],
"m:12G:2":["Fredo te saluda en la terraza: «¡Ey, mi llave!» ¿Qué te dijo?","Fredo greets you on the terrace: '¡Ey, mi llave!' What did he call you?"],
"m:12G:12":["En Bazurto, Don Chepe señala a un señor con chaqueta y dice: «Ese es el cachaco.» ¿Quién es?","At Bazurto, Don Chepe points at a man in a jacket: 'That's el cachaco.' Who is he?"],
"m:12H:0":["Después de la playa, Tari se tira en la hamaca: «'Toy cansao.» ¿Qué dijo, completo?","After the beach, Tari drops into the hammock: ''Toy cansao.' What did he say, in full?"],
"m:12H:1":["Emily te ve salir de la casa: «¿Pa' dónde vas?» ¿Qué te dijo, completo?","Emily sees you leaving the house: '¿Pa' dónde vas?' What did she say, in full?"],
"m:12H:2":["En la Torre del Reloj, Yeison señala a Fredo y Tari: «lo' do' amigo'». ¿Qué dijo?","At the Clock Tower, Yeison points at Fredo and Tari: 'lo' do' amigo''. What did he say?"],
"m:12H:3":["Don Chepe te explica algo muy rápido en Bazurto y no le entiendes. Pídele que te explique:","Don Chepe explains something very fast at Bazurto and you don't follow. Ask him what he means:"],
"m:12H:5":["Le escribes un mensaje a Tari por el celular. ¿Cómo lo escribes?","You text Tari on your phone. How do you write it?"],
"m:12K:0":["En la cocina, la señorita Rina habla muy rápido. Pídele con respeto que lo diga otra vez:","In the kitchen, Señorita Rina talks very fast. Politely ask her to say it again:"],
"m:12K:1":["Tari te cuenta un chiste y no lo entiendes. Pregúntale:","Tari tells you a joke and you don't get it. Ask him what he means:"],
"m:12K:3":["En la terraza, Baye te dice algo y no captas nada. Contéstale sin cortar la charla:","On the terrace, Baye tells you something and you don't catch it. Answer without ending the chat:"],
"m:12K:4":["Fredo dice que tu camisa es «chévere». No conoces la palabra. Pregúntale:","Fredo says your shirt is 'chévere'. You don't know the word. Ask him what it means:"],
"m:12K:5":["En la mesa te falta una palabra y no la sabes en español. Pregúntale a Emily:","At the table you don't know the word for 'fork'. Ask Emily:"],
"m:12K:6":["Hay sancocho y te falta algo para comerlo, pero se te olvidó la palabra. Explícale a Emily:","There's sancocho and you need a spoon, but you forgot the word. Describe it to Emily:"],
"m:12K:7":["Tía Tachi habla de mañana y de la playa, pero no captas todo. Confirma con ella:","Tía Tachi talks about tomorrow and the beach, but you catch only part. Check your guess:"],
"m:24C:12":["Emily se preocupa cuando sales de noche. Prométele: Cuando ___ a casa, te llamo.","Emily worries when you go out at night. Promise her: When I get home, I'll call you."],
"m:24C:14":["En Playa Blanca, Tari sueña en voz alta: «Si ___ más dinero, viajaría por el mundo.»","At Playa Blanca, Tari dreams out loud: 'If I had more money, I'd travel the world.'"],
"m:24C:15":["Fredo vino a tu cumpleaños. Al otro día le dices: Me alegré de que ___ a la fiesta.","Fredo came to your birthday. Next day you tell him: I was glad you came to the party."],
"m:24C:17":["El cielo está gris sobre Bocagrande. Emily dice: «Aunque ___ mañana, iremos a la playa.»","The sky is grey over Bocagrande. Emily says: 'Even if it rains tomorrow, we'll go to the beach.'"],
"m:24C:19":["Tari llega mandando en la cocina. Fredo se ríe: «Actúa como si ___ el jefe.»","Tari comes into the kitchen giving orders. Fredo laughs: 'He acts like he's the boss.'"],
"m:24C:20":["Antes del viaje, una amiga de Emily le pregunta: «¿Adónde van a ir?»","Before the trip, a friend of Emily's asks her: 'Where are you two going?'"],
"m:24D:1":["Tari te ve bien arreglado y pregunta: «¿___ vas esta noche?» Tú: «A la casa de Emily.»","Tari sees you all dressed up and asks: 'Where are you going tonight?' You: 'To Emily's house.'"],
"m:24D:2":["La señorita Rina cocina para mucha gente. Le preguntas a Emily: «¿___ personas vienen a la cena?»","Señorita Rina is cooking for a crowd. You ask Emily: 'How many people are coming to dinner?'"],
"m:24F:0":["El primo de Emily te invita a la playa. Dile que sí, bien costeño:","Emily's cousin invites you to the beach. You'd text a friend 'ye'. Say yes, costeño style:"],
"m:24F:1":["El ventilador de techo de la señorita Rina no sirve. Ofrécele ayuda con respeto:","Señorita Rina's ceiling fan is broken. Offer to help, politely ('Fix the fan' is too blunt):"],
"m:24F:2":["Emily cocina arroz con coco y huele rico. Pregúntale si ya se puede comer:","Emily is cooking coconut rice and it smells great. Ask her: 'Is it ready yet?'"],
"m:24F:3":["Fredo quiere pagarte el tinto, pero tú tienes plata. Dile que no es necesario:","Fredo wants to pay for your tinto, but you have money. Tell him there's no need:"],
"m:24F:4":["Baye dice que Roma y el Oriente están de acuerdo en todo. Tú crees que en mucho, no en todo. Dile con respeto:","Baye says Rome and the East agree on everything. You think on a lot, not everything. Tell him respectfully:"],
"m:24F:5":["Emily te muestra el cuadro que está pintando. Pregúntale si ya lo acabó:","Emily shows you the painting she's working on. Ask her: 'Do you think it's finished?'"]};
/* the frame for one item: {es, en, t (target line, always shown), tq (true when t is English meaning)} or null */
function frame160b(it,qq){
  if(!it)return null;var id=it.id,q=String(it.q||""),p=place160b(id);
  if(qq&&qq.f160b)return qq.f160b;
  if(own160b(REST160b,id)){var r=REST160b[id];return {es:r[0],en:r[1],t:""}}
  var a=q.match(AR160b);
  if(a){var P=PERS160b[a[3]],T=TENSE160b[a[4]];if(P&&T){var w=TU160b[h160b(id+"w")%3],wish=a[4].indexOf("wish")>=0;
    var es=wish?"Ojalá que "+P[0]+" ___.":T[0]+" "+P[0]+" ___.",en=wish?"I hope that "+P[1]+" ___.":T[1]+" "+P[1]+" ___.";
    return {es:p[0]+", le cuentas a "+w+":",en:p[1]+", you tell "+w+": “"+en+"” ("+(a[2]||a[1])+")",t:"«"+cap160b(es)+"» ("+a[1]+")"}}}
  var tgt=null,m;
  if(it.kind==="c"&&enT160b(q))tgt=q;
  else if(it.kind==="m"&&(m=q.match(T1_160b)||q.match(T2_160b)))tgt=m[1];
  if(tgt!=null){var w2=who160b(id,tgt);return {es:p[0]+", con "+w2+". Quieres decirle:",en:p[1]+", with "+w2+". You want to say:",t:"«"+tgt+"»",tq:true}}
  if(it.kind==="m"&&!ENW160b.test(strip160b(q))){var w3=who160b(id,q);return {es:p[0]+", hablando con "+w3+":",en:p[1]+", talking with "+w3+":",t:q}}
  return null}
window.HZq160b=frame160b;

/* options: Spanish only */
var ENQ160b=null;
function enq160b(){if(ENQ160b)return ENQ160b;ENQ160b={};try{ITEMS.forEach(function(x){if(x.kind==="c"&&!FLIP160b[x.id]&&!SKIP160b[x.id]&&enT160b(x.q))ENQ160b[x.q]=1;if(FLIP160b[x.id]||SKIP160b[x.id])ENQ160b[x.a]=1})}catch(e){}return ENQ160b}
var ENO160b=/\b(the|you|your|is|are|what|which|how|does|of|and|it|for|with|my|say|means?|word|she|her|him|his|I|we|they|I'm|it's|let's|please|daughter|brother|sister|anyway|still|right)\b/i;
function isEn160b(t){t=String(t);return own160b(enq160b(),t)||(!SPW160b.test(t)&&ENO160b.test(t))}
function pool160b(it){var out=[],seen={};try{
  var ok=function(x){return x.kind==="c"&&x.id!==it.id&&!FLIP160b[x.id]&&!SKIP160b[x.id]&&!isEn160b(x.a)&&x.a.length<80&&!/\.\.\.|…/.test(x.a)};
  [function(x){return x.lid===it.lid},function(x){return x.ch===it.ch},function(){return true}].forEach(function(f){ITEMS.forEach(function(x){if(out.length<40&&ok(x)&&f(x)&&!seen[x.a]){seen[x.a]=1;out.push(x.a)}})})}catch(e){}return out}
function fixOpts160b(it,q){
  if(!q||!q.opts||!q.opts.some(function(o){return !o.ok&&isEn160b(o.t)}))return q;
  var pool=pool160b(it).filter(function(t){return !q.opts.some(function(o){return o.t===t})&&t!==it.a}),k=h160b(it.id);
  q.opts=q.opts.map(function(o,i){if(o.ok||!isEn160b(o.t)||!pool.length)return o;var j=(k+i*7)%pool.length,t=pool.splice(j,1)[0];return {t:t,ok:false}});return q}
function flipQ160b(it){
  var sib=[];try{sib=ITEMS.filter(function(x){return FLIP160b[x.id]&&x.id!==it.id}).map(function(x){return x.q})}catch(e){}
  var k=h160b(it.id),w=[];for(var i=0;i<3&&sib.length;i++)w.push(sib.splice((k+i*5)%sib.length,1)[0]);
  var opts=[{t:it.q,ok:true}].concat(w.map(function(t){return {t:t,ok:false}}));var r=k%opts.length;opts=opts.slice(r).concat(opts.slice(0,r));
  var w2=TU160b[k%3],p=place160b(it.id);
  return {it:it,q:"Quieres decirle «"+it.a+"»:",opts:opts,why:"",f160b:{es:p[0]+", con "+w2+". Quieres decirle:",en:p[1]+", with "+w2+". You want to say:",t:"«"+it.a+"»",tq:true}}}
try{if(typeof makeQ==="function"&&!makeQ.__z160b){var _mq160b=makeQ;makeQ=function(it){
  try{if(it&&FLIP160b[it.id])return flipQ160b(it);if(it&&own160b(FLIPM160b,it.id))return flipM160b(it)}catch(e){}
  var q=_mq160b.apply(this,arguments);try{if(it&&it.kind==="c")q=fixOpts160b(it,q)}catch(e){}return q};makeQ.__z160b=1}}catch(e){window.HZ160berr=String(e)}
try{if(typeof startDrill==="function"&&!startDrill.__z160b){var _sd160b=startDrill;startDrill=function(kind,its0){
  if(its0&&its0.filter)its0=its0.filter(function(x){return !(x&&SKIP160b[x.id])});return _sd160b.call(this,kind,its0)};startDrill.__z160b=1}
  if(typeof drillItems==="function"&&!drillItems.__z160b){var _di160b=drillItems;drillItems=function(){return _di160b.apply(this,arguments).filter(function(x){return !(x&&SKIP160b[x.id])})};drillItems.__z160b=1}}catch(e){window.HZ160berr=String(e)}

/* ---------- 3. drill lines and toasts ---------- */
var MSG160b={
 "Correct.":["¡Eso es!",null],
 "Locked in! Right on two different days.":["¡Quedó fija! La acertaste en dos días distintos.","Locked in! Right on two different days."],
 "Right, but you guessed. It comes back in 5 to prove it.":["Bien, pero adivinaste. Vuelve en 5 preguntas pa' que lo confirmes.","Right, but you guessed. It comes back in 5."],
 "Fixed. That retry is what makes it stick.":["¡Ya la arreglaste! Ese segundo intento es lo que la fija.","Fixed. That retry is what makes it stick."],
 "SHOCK: sure and wrong! Your brain fixes these misses best, so read why. It comes back in 3 questions and again tomorrow.":["¡Uy! Estabas seguro y no era. Esos errores son los que mejor se arreglan: lee por qué. Vuelve en 3 preguntas y otra vez mañana.","Sure and wrong: read why. It comes back in 3 questions and again tomorrow."],
 "Scout miss, and that's fine. Guessing first makes the real answer stick. It comes back in 3 questions.":["Primera vez y no era: tranquilo. Adivinar primero hace que la respuesta se te quede. Vuelve en 3 preguntas.","First-time miss, and that's fine. It comes back in 3 questions."],
 "Not quite. It comes back in 3 questions. Get it right then.":["Casi. Vuelve en 3 preguntas: ahí la aciertas.","Not quite. It comes back in 3 questions."]};
var BN160b={"Drill Hall":"la Sala de práctica","The Spire":"la Torre","Quiz Night":"la Noche de concurso","Assessment":"la Sala de chequeo","Library":"la Biblioteca"};
function nm160b(s){return s.replace(/\bA Master net!/g,"¡Una red maestra!").replace(/\b(\d+) Capture nets\b/g,"$1 redes de captura").replace(/\bCapture nets?\b/g,"red de captura").replace(/\b(\d+) Master nets\b/g,"$1 redes maestras").replace(/\bMaster net\b/g,"red maestra")
  .replace(/\b(\d+) Care packages\b/g,"$1 paquetes de provisiones").replace(/\bCare package\b/g,"paquete de provisiones").replace(/\b(\d+) pet treats\b/g,"$1 premios pa' tu mascota").replace(/\bAurora night theme\b/g,"tema Noche de aurora")}
var TT160b=[
[/^No misses today\. Sleep easy\.$/,function(m){return "Hoy no fallaste ni una. Duerme tranquilo. · "+m[0]}],
[/^Power Drills use lines you've already met\. Play a story or a scene first\.$/,function(){return "La Práctica rápida usa frases que ya conoces. Juega primero una historia o una escena. · Power Drills use lines you've already met."}],
[/^Nothing to review\.$/,function(m){return "No hay nada que repasar. · "+m[0]}],
[/^(❤ )?Vida máx\. (\d+) ▶ (\d+) · Max HP up$/,function(m){return (m[1]||"")+"Vida máx.: "+m[2]+" → "+m[3]+" · Max HP up"}],
[/^(🎉 ¡Nuevo en el barrio! )(.+?) (abrieron|abrió)$/,function(m){return m[1]+cap160b(m[3])+" "+(function(L){return L.length>1?L.slice(0,-1).join(", ")+" y "+L[L.length-1]:L[0]})(m[2].split(" y ").map(function(x){return BN160b[x]||x}))}],
[/^(🎁 )?A Master net!$/,function(m){return (m[1]||"")+"¡Una red maestra! · A Master net!"}],
[/^(🎁 )?(\d+) Capture nets\.$/,function(m){return (m[1]||"")+m[2]+" redes de captura. · "+m[2]+" Capture nets."}],
[/^(🎁 )?An arepa and a Xolo call\.?$/,function(m){return (m[1]||"")+"Una arepa y una llamada a Xolo. · An arepa and a Xolo call."}],
[/^(🎁 )?(\d+) (.+?) and 1 (.+?)\.$/,function(m){return (m[1]||"")+m[3]+" x"+m[2]+" y "+m[4]+" x1. · "+m[0].replace(/^🎁 /,"")}],
[/^(🎁 )?\$(\d+) in pesos\.$/,function(m){return (m[1]||"")+"$"+m[2]+" en pesos."}],
[/^(🎁 )?🪙 (\d+) coins\.$/,function(m){return (m[1]||"")+"🪙 "+m[2]+" monedas."}],
[/^(🎁 )?RARE DROP: (.+)! It's in your Locker\.$/,function(m){return (m[1]||"")+"¡Premio raro: "+m[2]+"! Está en tu Casillero. · Rare drop: it's in your Locker."}],
[/^Care packages: (.+)$/,function(m){return "Paquetes de provisiones: "+nm160b(m[1])+" · Care packages"}]];
function tt160b(s){if(typeof s!=="string")return s;for(var i=0;i<TT160b.length;i++){var x=s.match(TT160b[i][0]);if(x)return TT160b[i][1](x)}
  if(/\b(Capture nets?|Master nets?|Care packages?)\b/.test(s)&&!/ · /.test(s))return nm160b(s)+" · "+s;return s}
try{if(typeof toast==="function"&&!toast.__z160b){var _t160b=toast;toast=function(m){var a=[].slice.call(arguments);try{a[0]=tt160b(m)}catch(e){}return _t160b.apply(this,a)};toast.__z160b=1}}catch(e){}

function sub160b(txt){var s=D.createElement("span");s.className="en154 s160b";s.setAttribute("data-l96","1");s.textContent=txt;return s}
/* drill screen: the slab, the feedback line, the end card */
function drill160b(v){
  try{
    var slab=v.querySelector(".slab");
    if(slab&&!slab.__z160b&&typeof drl!=="undefined"&&drl&&drl.q&&drl.q[drl.i]&&!v.querySelector(".bt")){
      var e=drl.q[drl.i],f=frame160b(e.it,e.qq);
      if(f&&(e.qq.q===e.it.q||e.qq.f160b)){slab.__z160b=1;
        slab.innerHTML='<span class="f160b">'+E160b(f.es)+'</span>'+(f.en?'<span class="en154 s160b" data-l96="1">'+E160b(f.en)+'</span>':"")+(f.t?'<span class="t160b hz-nogl'+(f.tq?" tq160b":"")+'">'+E160b(f.t)+"</span>":"")}}
    var b=v.querySelector(".why>b");
    if(b&&!b.__z160b){b.__z160b=1;var r=MSG160b[b.textContent.trim()];if(r){b.textContent=r[0];if(r[1])b.parentNode.insertBefore(sub160b(r[1]),b.nextSibling)}}
    if(v.querySelector("#drAgain")){
      [].forEach.call(v.querySelectorAll(".win.small"),function(w){if(w.__z160b)return;var t=w.textContent;var m=t.match(/^Now put the phone down and sleep\. .*retests these (\d+) for double XP\.$/);
        if(m){w.__z160b=1;w.innerHTML='Ahora suelta el celular y a dormir. El sueño fija lo que acabas de repasar. Mañana, la <b>Madrugada</b> te vuelve a preguntar '+(m[1]==="1"?"esta":"estas "+m[1])+' y te paga el doble de XP.<span class="en154 s160b" data-l96="1">Now put the phone down and sleep. Tomorrow, Madrugada retests these '+m[1]+' for double XP.</span>'}});
      [].forEach.call(v.querySelectorAll(".small"),function(w){var m=w.textContent.match(/^Madrugada bonus: \+(\d+) XP$/);if(m&&!w.__z160b){w.__z160b=1;w.textContent="Premio de la Madrugada: +"+m[1]+" XP"}});
      var tw=D.createTreeWalker(v,NodeFilter.SHOW_TEXT),n;while((n=tw.nextNode())){if(n.nodeValue==="Días de Drill")n.nodeValue="Días de práctica"}}
  }catch(err){window.HZ160berr=String(err&&err.stack||err)}}
/* mods shelf: Spanish name + English sub-line, Spanish description + English sub-line */
function shelf160b(v){
  [].forEach.call(v.querySelectorAll(".prod"),function(c){
    var pn=c.querySelector(".pn");if(!pn||c.__z160b)return;var nm=String(pn.firstChild&&pn.firstChild.nodeType===3?pn.firstChild.nodeValue:pn.textContent).trim();
    if(c.classList.contains("lockcard")){c.__z160b=1;var lm=nm.match(/^(\d+) more coming$/),ld=c.querySelector(".pd"),lv=ld&&ld.textContent.match(/^New stock arrives as you level up\. More at level (\d+)\.$/);
      if(lm){pn.textContent=lm[1]+" más en camino";pn.parentNode.insertBefore(sub160b(nm),pn.nextSibling)}
      if(lv){ld.textContent="Llega mercancía nueva cuando subes de nivel. Más en el nivel "+lv[1]+".";ld.appendChild(sub160b(lv[0]))}return}
    if(!own160b(MEN160b,nm))return;c.__z160b=1;c.classList.add("m160b");
    var nx=pn.nextElementSibling;if(MEN160b[nm]!==nm&&!pn.querySelector(".hz-gl,.en154")&&!(nx&&/(^| )(hz-gl|en154)( |$)/.test(nx.className))){var s=sub160b(MEN160b[nm]);s.classList.add("n160b");pn.parentNode.insertBefore(s,pn.nextSibling)}
    var pd=c.querySelector(".pd");if(pd&&pd.children.length===0){var m=pd.textContent.match(/^(.+?) · (.+)$/);if(m){pd.textContent=m[1];pd.appendChild(sub160b(m[2]))}}})}
var T160b=0;
function pass160b(){var v=D.getElementById("view");if(!v)return;try{mods160b()}catch(e){}try{drill160b(v);shelf160b(v)}catch(e){window.HZ160berr=String(e&&e.stack||e)}}
function soon160b(){if(T160b)return;T160b=setTimeout(function(){T160b=0;pass160b()},30)}
try{new MutationObserver(soon160b).observe(D.getElementById("view")||D.body,{childList:true,subtree:true})}catch(e){}
window.HZfx160b={pass:pass160b,frame:frame160b,mods:mods160b,tt:tt160b,isEn:isEn160b,MN:MN160b,REST:REST160b,FLIP:FLIP160b,SKIP:SKIP160b};
})();
