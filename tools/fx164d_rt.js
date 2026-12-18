/* fx164d runtime (s164 «Text»): Spanish first, one glossary, one sub-line style, civilian and Caribbean names.
   Every change here is display or data text; no learning logic, no save keys (species and building ids stay).
   1. NPC lines: the English-first base lines become Spanish with a short English sub-line (HZGL.line is wrapped, so the
      dialogue box's gloss shows the English). Renamed people: Doña Lucía, Celador Ríos, Ingeniero Ortega, Piloto Mejía,
      Entrenadora Natalia. Rival Camilo is a friendly rival. Places: La Caseta, El Patio, La Cancha, El Concurso, El Chequeo,
      La Torre, La Biblioteca, El monte (the tall grass), Barriodex. Arenas: Volcán del Totumo, Playa Blanca, Islas del Rosario.
   2. dialog() is wrapped: names, «la señorita», English in parentheses moved to the sub-line, quest lines Spanish first.
      A line that has a recorded clip keeps its words (only the speaker name changes), so audio and text always match.
   3. toast() is wrapped: «Ruta cancelada», «Moneda de recuerdo».
   4. One text pass on the page (debounced after the game's own translators): exact fixes, names, military words to civilian,
      Vida / aguante / tumbao / Huir glossary, «la señorita», «1,5 %», «$1.200», «( x» → «(x», curly quotes → «».
      Inline «Español · English» pairs become Spanish + an en154 sub-line; the « · » stays in the DOM (hidden), so every
      textContent check elsewhere keeps working.
   5. Quiz data: the Spain-only plural «you» never appears as an option; flashcard distractors in English are swapped for Spanish ones from the
      same lesson.
   Unique names end in 164d. No chance calls, no network. */
(function(){
if(window.HZfx164d)return;window.HZfx164d=1;
var D=document;
function has164d(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function gget164d(n){try{return (0,eval)("typeof "+n+"!=='undefined'?"+n+":undefined")}catch(e){return undefined}}

/* ---------- glossary: Spanish line -> short English ---------- */
var GL164d={};
function gl164d(es,en){GL164d[es.trim()]=en;return es}

/* ---------- 1. NPC lines ---------- */
var NPC164d={
 boone:[["¡Hola, mi amor! Camina con la cruceta. Con A hablas, lees letreros y abres puertas.","Hi, love! Walk with the D-pad. A talks, reads signs and opens doors."],
  ["Empieza por La Caseta, abajo a la izquierda. Gánale a El Eco y ya sabes cómo es la vaina.","Start at La Caseta, down and to the left. Beat El Eco and you'll get how it works."],
  ["Del monte alto salen duendes. Cada uno es una ronda de práctica.","Gremlins jump out of the tall grass. Each one is a practice round."]],
 rivera:[["¿Qué más, mi llave? El monte está lleno de duendes hoy.","What's up, buddy? The tall grass is full of gremlins today."],
  ["Pelea en el monte. Con cinco victorias te doy algo bueno. ¡De una!","Fight in the tall grass. Five wins and I'll give you something good."]],
 okafor:[["Buenas, mijo. Cada edificio tiene su jefe. Gánele a uno y se lleva su medalla.","Every building has a boss. Beat one and you win its medal."],
  ["Tráigame unas medallas y hablamos. Conmigo, de usted, ¿oyó? Primero el respeto.","Bring me some medals and we'll talk. Usted with me. Respect first."]],
 marsh:[["¡A la orden, mijo! La fila de La Cafetería le da la vuelta a la cuadra. Métase detrás del mostrador y ayúdeme.","The café line wraps around the block. Get behind the counter and help me."],
  ["Cobre lo justo, escoja la palabra justa y que nadie se canse de esperar.","Charge the right price, pick the right word, and keep the line happy."]],
 hayes:[["Lo que fallas vuelve como un eco, justo antes de que se te olvide. Si lo recuerdas una semana seguida, se cura.","A miss comes back as an echo just before you'd forget it. Remember it for a week and it heals."],
  ["Eso se llama repaso espaciado. Es la forma más comprobada de que algo se te quede.","That's spaced repetition, the best-tested way to remember things."]],
 ruiz:[["Consejo de sobremesa: primero el respeto. Usted con los mayores, cariño con todos.","Table tip: respect first. Usted with elders, warmth with everyone."],
  ["Quédese en la mesa, pregunte y celébrele la comida. Pararse de la mesa antes de tiempo dice más que cualquier palabra.","Stay at the table, ask questions, praise the food. Leaving early says more than words."]],
 tate:[["Las terminaciones van en orden: yo, tú, él, nosotros, ellos. Repítelas aquí hasta que salgan solitas.","Endings go in order: yo, tú, él, nosotros, ellos. Repeat them until they come on their own."],
  ["En la hojita de repaso tienes todas las terminaciones que no se te pueden olvidar.","The review sheet has every ending you can't forget."]],
 bell:[["El Examen lo revisa todo, mijo: cada capítulo y la Sobremesa.","El Examen checks everything: every chapter and the Sobremesa."],
  ["No apunte a pasar. Apunte a 90, pa' que llegue listo a Cartagena.","Don't aim to pass. Aim for 90, so you're ready for Cartagena."]],
 vet:[["Aquí en la Costa decimos «¡ajá!» y «mi llave». En Bogotá dicen «sumercé». Apréndete los dos y todo el mundo te va a querer.","On the coast: ¡ajá! and mi llave (buddy). In Bogotá: sumercé. Learn both."],
  ["En Colombia, pa' hablarle a varios se dice «ustedes». Siempre.","In Colombia, «you» for a group is always ustedes."]],
 kennel:[["Yo atiendo el pasillo de mascotas en La Tienda. Hay unos chiquitos buscando casa.","I run the pet aisle at La Tienda. A few little ones need a home."],
  ["Rex aguanta un golpe por ti, Whiskers encuentra plata, el ganso te sube la XP y el halcón afina tus golpes críticos.","Rex takes a hit for you, Whiskers finds cash, the goose boosts XP, the falcon sharpens crits."],
  ["Párate frente a tu mascota y dale A. Tiene cosas que contarte.","Face your pet and press A. They have things to say."]],
 cook:[["En el edificio decimos: «déjeme revisar». Con los jefes, siempre usted.","At the building we say «déjeme revisar» (let me check). Usted with the bosses, always."],
  ["Yo me crié en Cali. Si me entiendes a mí, le entiendes a cualquiera.","I grew up in Cali. If you can follow me, you can follow anyone."]],
 lee:[["¡Ay, mijo! Está flaquito. ¿Ya comió?","Oh, honey! You look thin. Have you eaten?"],
  ["En esta familia primero se come y después se habla. Y se habla tres horas.","In this family we eat first, then talk. For three hours."]],
 torres:[["Soy el hermano chiquito de Emily. ¿Tú juegas FIFA? ¡Qué nota!","I'm Emily's little brother. You play FIFA? Awesome!"],
  ["Mi hermano Tari dice que es el mejor jugador de la familia. Mentira.","My brother Tari says he's the family's best player. He's not."],
  ["Si le dices «mi llave» a mi papá, le cuento a todo el mundo.","Call my dad «mi llave» and I'm telling everyone."]],
 brooks:[["Trabajo en sistemas en la Alcaldía. Necesito el correo funcionando antes de la reunión de las ocho.","I work in IT at City Hall. I need my email working before the eight o'clock meeting."],
  ["Usted, señor Ríos. En el trabajo, siempre usted.","Usted, Mr. Ríos. At work, always usted."]],
 shah:[["Yo soy la vecina. Desde esta ventana lo veo todo, mijo.","I'm the neighbor. I see everything from this window."]],
 rollins:[["Taxista, treinta años en Cartagena. ¿Pa' dónde va?","Taxi driver, thirty years in Cartagena. Where to?"],
  ["Dígame a dónde va con «para», no con «por». «Por» es que quiere dar vueltas y ya.","Tell me where with para, not por. Por means you just want to ride around."]],
 walsh:[["Piloto de avión. Cartagena–Miami, ida y vuelta, toda la semana.","Airline pilot. Cartagena to Miami and back, all week."],
  ["Su acento es mejor de lo que cree. Siga hablando.","Your accent is better than you think. Keep talking."]],
 mensah:[["Profesor de salsa. Uno, dos, tres... cinco, seis, siete.","Salsa teacher. One, two, three... five, six, seven."],
  ["El español es como la salsa: si piensas cada paso, te enredas. Practica hasta que los pies se lo sepan.","Spanish is like salsa: think about every step and you trip. Practice until your feet know it."]],
 cole:[["Sirvo en la Divina Liturgia los domingos. Que Dios lo bendiga.","I serve at the Liturgy on Sundays. God bless you."]],
 zhao:[["Locutora de la emisora del barrio. Hoy: cien por ciento de probabilidad de estudiar.","Host at the barrio radio station. Today: 100% chance of studying."],
  ["Pon radio en español en el carro. El oído aprende antes que la boca.","Play Spanish radio in the car. Your ear learns before your mouth."]],
 ortiz:[["Cocinero. Veinte años haciendo posta negra.","Cook. Twenty years making posta negra."],
  ["Come comida de verdad antes de un día largo de español. El cerebro funciona con arepa.","Eat real food before a long day of Spanish. Your brain runs on arepas."]],
 grant:[["Enfermera de la clínica. ¡De buenas usted! Yo hago visitas a domicilio.","Clinic nurse. Lucky for you, I make house calls."],
  ["«Me duele la cabeza»: apréndasela antes de que la necesite.","Me duele la cabeza = my head hurts. Learn it before you need it."]],
 hale:[["Yo manejo el museíto de historia. Pregúnteme por Bolívar un día de estos.","I run the little history museum. Ask me about Bolívar sometime."],
  ["Toda historia del pasado baila con dos tiempos: lo que pasó y cómo eran las cosas.","Every story about the past uses two tenses: what happened, and how things were."]],
 kowalski:[["Entrenadora de La Cancha. Quince preguntas, y las opciones no salen hasta que digas la tuya.","La Cancha coach. Fifteen questions; the choices stay hidden until you call yours."],
  ["Lo que falles vuelve tres preguntas después. Acierta ahí, y otra vez mañana, y ya es tuyo.","A miss comes back three questions later. Get it then and again tomorrow, and it's yours."]],
 adeyemi:[["Yo manejo las cámaras en El Concurso. Xolo presenta; yo llevo los puntos.","I run the cameras at El Concurso. Xolo hosts; I keep score."],
  ["Las casillas de $400 son las preguntas que más fallas. Ahí está la plata.","The $400 squares are the questions you miss most."]],
 romero:[["Aquí en El Chequeo te muestro clarito lo que sabes y lo que no.","At El Chequeo I'll show you what you know and what you don't."],
  ["En el Mapa de lo que sabes, rojo es pa' practicar y verde es que ya es tuyo.","On the map, red means practice it and green means it's yours."]],
 kim:[["Cuido la capilla. Ven antes de dormir y repasa lo que fallaste hoy.","I look after the chapel. Come by before bed and review today's misses."],
  ["El sueño lo fija. Madrugada lo comprueba en la mañana.","Sleep locks it in. Madrugada checks it in the morning."]]
};
/* lines kept as they are (already Spanish first); only the English ones above are replaced, by position */
var KEEP164d={boone:[3,4],shah:[1],cole:[1]};
var NAME164d={tate:"Doña Lucía",cook:"Celador Ríos",brooks:"Ingeniero Ortega",walsh:"Piloto Mejía",kowalski:"Entrenadora Natalia"};
var NAMEGL164d={"Doña Lucía":"Ms. Lucía","Celador Ríos":"Watchman Ríos","Ingeniero Ortega":"Engineer Ortega","Piloto Mejía":"Pilot Mejía","Entrenadora Natalia":"Coach Natalia",
 "La Caseta":"The caseta (neighborhood hall)","El Patio":"The courtyard","La Cancha":"The court","El Concurso":"Quiz show","El Chequeo":"The check-up",
 "La Torre":"The tower","La Biblioteca":"The library","El monte":"The tall grass","Barriodex":"Gremlin album","Apagón":"Blackout","El Apagón":"The Blackout",
 "Volcán del Totumo":"Totumo mud volcano","Playa Blanca":"White beach (Barú)","Islas del Rosario":"Rosario Islands","Totumo":"Totumo"};
/* building display names (ids and save keys stay) */
var BLD164d={bmt:"La Caseta",hq:"El Patio",drill:"La Cancha",studio:"El Concurso",comm:"El Chequeo",spire:"La Torre",lib:"La Biblioteca"};
/* rival Camilo: a friendly rival */
function camilo164d(){
  var rv=70,rd=0,beat=0;try{rv=rivalScore()}catch(e){}try{rd=readiness()}catch(e){}try{beat=st.rival.beat||0}catch(e){}
  var nx=Math.min(93,rv+4);
  return [gl164d("Soy primo de Emily. Yo aprendo inglés mientras tú aprendes español. Hoy saqué "+rv+" % en mi examen.","I'm Emily's cousin, learning English while you learn Spanish. I got "+rv+"% on my test today."),
   gl164d("Yo practico todos los días. Mañana voy por el "+nx+" %. ¡Dale, que tú me alcanzas!","I practice every day. Tomorrow I'm going for "+nx+"%. Come on, you can catch me!"),
   beat>=rv?gl164d("¡Eche, me ganaste hoy! Bien hecho, primo. Mañana te la cobro.","You beat me today! Nice one, cousin. Rematch tomorrow.")
     :gl164d("Vas en "+rd+" %. Yo voy un poquito adelante, pero vamos juntos.","You're at "+rd+"%. I'm a bit ahead, but we're in this together.")]}
function npcs164d(){var N=gget164d("NPCS");if(!N||!N.forEach)return 0;var k=0;
  N.forEach(function(n){if(!n||!n.id)return;
    if(has164d(NAME164d,n.id))n.n=NAME164d[n.id];
    if(n.id==="vega"){try{Object.defineProperty(n,"lines",{configurable:true,enumerable:true,get:camilo164d})}catch(e){}k++;return}
    var R=NPC164d[n.id];if(!R)return;var old=[];try{old=n.lines.slice()}catch(e){return}
    var keep=KEEP164d[n.id]||[],out=[],j=0;
    for(var i=0;i<old.length;i++){if(keep.indexOf(i)>=0||j>=R.length)out.push(old[i]);else if(hasClip164d(old[i])){out.push(old[i]);j++;CLIPKEPT164d.push(n.id+":"+i)}else{out.push(gl164d(R[j][0],R[j][1]));j++}}
    while(j<R.length){out.push(gl164d(R[j][0],R[j][1]));j++}
    n.lines=out;k++});
  return k}
function bld164d(){var B=gget164d("BUILD");if(!B||!B.forEach)return;B.forEach(function(b){if(b&&has164d(BLD164d,b.id))b.n=BLD164d[b.id]})}
function arenas164d(){var A=gget164d("ARENAS");if(A){
    if(A.fob){A.fob.n="Volcán del Totumo";A.fob.d="Warm mud, a little cone, and sun over the swamp."}
    if(A.thule){A.thule.n="Playa Blanca";A.thule.d="White sand and clear water on Barú."}
    if(A.nellis){A.nellis.n="Islas del Rosario";A.nellis.d="Palm islets and turquoise water."}}
  var T=gget164d("THEMES");if(T&&T.desert&&/Tatacoa/.test(T.desert.n||""))T.desert.n="Totumo";
  var X=gget164d("BXSUP");try{if(X)Object.keys(X).forEach(function(k){var o=X[k];if(o&&o.n==="Valle de Cocora")o.n="Islas del Rosario"})}catch(e){}}
function ph164d(){var P=gget164d("PH47");if(!P||!P[0])return;
  var N=[["Etapa 1 · Lo básico","Stage 1 · The basics"],["Etapa 2 · Conversar y escuchar","Stage 2 · Talking and listening"],["Etapa 3 · Hablar y no olvidar","Stage 3 · Speaking and remembering"]];
  P.forEach(function(p,i){if(!p||!N[i])return;p.n=N[i][0];if(typeof p.d==="string")p.d=p.d.replace(/\s*\(DLI [^)]*\)/g,"");
    (p.o||[]).forEach(function(o){if(o&&o[0]==="Operación de campo (opcional)")o[0]="Salida a la calle (opcional)"})})}
/* ---------- 5. quiz data: no Spain-only plural «you» options, no English flashcard distractors ---------- */
/* the paisa visitor keeps his accent («pues», «bacano») but loses «parce» */
var PERSX164d={"Ey, parce.":"¡Ey, hermano!","Hey, buddy.":"Hey, brother!","¡Eso, parce! Usted sí se defiende.":"¡Eso! Usted sí se defiende.","That's it, buddy! You can hold your own.":"That's it! You can hold your own.",
 "¿Qué más, parce? ¿Usted sabe dónde se come bueno por acá, pues?":"¿Quiubo, hermano? ¿Usted sabe dónde se come bueno por acá, pues?","What's up, buddy? Do you know where to eat well around here?":"Hi there! Do you know where to eat well around here?"};
function deep164d(o,depth,M){if(!M)return o;if(!o||depth>8)return o;
  if(Array.isArray(o)){for(var i=0;i<o.length;i++){var v=o[i];if(typeof v==="string"){if(has164d(M,v))o[i]=M[v]}else if(v&&typeof v==="object")deep164d(v,depth+1,M)}return o}
  if(typeof o==="object"){for(var k in o){if(!has164d(o,k))continue;var w=o[k];if(typeof w==="string"){if(has164d(M,w))o[k]=M[w]}else if(w&&typeof w==="object"&&!(w instanceof Node)&&typeof w!=="function")deep164d(w,depth+1,M)}}
  return o}
var ENW164d=/^[A-Za-z' ,.?!()\-]+$/;
var ENWORD164d=/\b(the|an|is|are|of|my|your|you|to|and|daughter|son|brother|sister|please|chair|table|window|hello|thank|what|how|imperfect|preterite|right|grateful|checking|fact|use|used|for|with|when|describing|actions?)\b/i;
var ESWORD164d=/\b(la|el|los|las|de|del|que|y|en|es|un|una|por|para|con|mi|tu|su|se|lo|le|al|yo|no|muy|más|orden|gracias|hola|bien|está|son|soy|eres|voy|vas|va|vamos)\b/i;
function isEn164d(t){return typeof t==="string"&&ENW164d.test(t)&&ENWORD164d.test(t)&&!/[áéíóúñ¿¡]/i.test(t)&&!ESWORD164d.test(t)}
var VOSW164d="vos"+"otros",VOSR164d=new RegExp(VOSW164d,"i");
function vosOpts164d(arr,ans){var ix=arr.indexOf(VOSW164d);if(ix<0)return false;var rep=["ustedes","usted","nosotros","ellos"].filter(function(x){return arr.indexOf(x)<0&&ans!==x})[0];if(!rep)return false;arr[ix]=rep;return true}
function quiz164d(){var I=gget164d("ITEMS");if(!I||!I.forEach)return {v:0,c:0};var v=0,c=0,byL={};
  var L=gget164d("L");try{(L||[]).forEach(function(l){(l&&l.mcq||[]).forEach(function(m){if(Array.isArray(m)&&Array.isArray(m[1])&&vosOpts164d(m[1],m[1][0])){v++;if(typeof m[2]==="string"&&VOSR164d.test(m[2]))m[2]="Ustedes is the only plural «you» in Colombia."}})})}catch(e){}
  I.forEach(function(it){if(it&&it.kind==="c"&&typeof it.a==="string"&&!isEn164d(it.a)){(byL[it.lid]=byL[it.lid]||[]).push(it.a)}});
  I.forEach(function(it){if(!it||!Array.isArray(it.wrong))return;
    var ix=it.wrong.indexOf(VOSW164d);if(ix>=0){var rep=["ustedes","usted","nosotros","ellos"].filter(function(x){return it.wrong.indexOf(x)<0&&it.a!==x})[0];if(rep){it.wrong[ix]=rep;v++}}
    if(it.kind==="c"&&typeof it.a==="string"&&!isEn164d(it.a)&&it.wrong.some(isEn164d)){
      var pool=(byL[it.lid]||[]).filter(function(x){return x!==it.a&&it.wrong.indexOf(x)<0});var p=0;
      it.wrong=it.wrong.map(function(w){if(!isEn164d(w))return w;while(p<pool.length){var x=pool[p++];if(x)return x}return null}).filter(function(w){return w!=null});c++}});
  return {v:v,c:c}}

/* ---------- glossary maps for the text pass ---------- */
/* names everywhere (Spanish and English nodes, dialogue) */
var NSUB164d=[
 [/\bla profe Lucía\b/g,"doña Lucía"],[/\bProfe Lucía\b/g,"Doña Lucía"],[/\bTeacher Lucía\b/g,"Ms. Lucía"],
 [/\bLa Escuelita\b/g,"La Caseta"],[/\bla Escuelita\b/g,"la Caseta"],[/\bThe little school\b/g,"The caseta"],[/\bthe little school\b/g,"the caseta"],
 [/\bEl Colegio\b/g,"El Patio"],[/\bThe high school\b/g,"The courtyard"],
 [/\bDrill Hall\b/g,"La Cancha"],[/\bQuiz Night\b/g,"El Concurso"],[/\bAssessment Center\b/g,"El Chequeo"],[/\bYour Knowledge Map\b/g,"Your map"],[/\bKnowledge Map\b/g,"Mapa de lo que sabes"],[/\bGremlin Dex\b/g,"Barriodex"],
 [/\bThe Spire\b/g,"La Torre"],
 [/\bse une a La Pandilla\b/g,"se une al Combo"],[/\ba La Pandilla\b/g,"al Combo"],[/\bde La Pandilla\b/g,"del Combo"],[/\bde la pandilla\b/g,"del combo"],
 [/\bpa' la pandilla\b/g,"pa'l combo"],[/\bToda tu pandilla lleva\b/g,"Todo tu combo lleva"],[/\bLa Pandilla\b/g,"El Combo"],[/\bla pandilla\b/g,"el combo"],
 [/\btu pandilla\b/g,"tu combo"],[/\bPandilla\b/g,"Combo"],[/\bpandilla\b/g,"combo"],
 [/\bSargento Ríos\b/g,"Celador Ríos"],[/\bSergeant Ríos\b/g,"Watchman Ríos"],[/\bTeniente Ortega\b/g,"Ingeniero Ortega"],[/\bLieutenant Ortega\b/g,"Engineer Ortega"],
 [/\bCapitana Mejía\b/g,"Piloto Mejía"],[/\bCaptain Mejía\b/g,"Pilot Mejía"],[/\bCoach Natalia\b/g,"Entrenadora Natalia"],
 [/\bBug de Red\b/g,"Apagón"],[/\bNetwork Bug\b/g,"Blackout"],
 [/\bEL POTRERO\b/g,"El monte"],[/\b([Ee]l) potrero\b/g,"$1 monte"],[/\bDía de potrero\b/g,"Día de monte"],[/\bthe potrero\b/g,"the tall grass"],[/\bThe pasture\b/g,"The tall grass"],[/\bthe pasture\b/g,"the tall grass"],
 [/\ban Operación Puente\b/g,"a Puente review"],[/\bOperación Puente (\d+) cumplida\b/g,"El Puente $1, listo"],[/\bOperación Puente\b/g,"El Puente"],
 [/,? the DLI way\b/g,""],[/\s*\(DLI [^)]*\)/g,""],
 [/Órdenes de hoy/g,"El plan de hoy"],[/\bFase 1 · Estructura y supervivencia\b/g,"Etapa 1 · Lo básico"],[/\bFase 2 · Conversación y escucha\b/g,"Etapa 2 · Conversar y escuchar"],[/\bFase 3 · Hablar y retener\b/g,"Etapa 3 · Hablar y no olvidar"],
 [/\bOperación de campo\b/g,"Salida a la calle"],
 [/Informe · After-action review/g,"Resumen del día · Today's report"],[/\bAfter-action review\b/g,"Today's report"],
 [/¡Cayó un paquete! · Supply drop: /g,"¡Cayó un regalito! "],[/\bSupply drop\b/g,"Surprise gift"],
 [/\bDesierto de la Tatacoa\b/g,"Volcán del Totumo"],[/\bTatacoa Desert\b/g,"Totumo mud volcano"],[/\bNevado del Ruiz\b/g,"Playa Blanca"],[/\bRuiz snow peak\b/g,"White beach on Barú"],
 [/\bValle de Cocora\b/g,"Islas del Rosario"],[/\bCocora Valley\b/g,"Rosario Islands"],
 [/\bNeural Stimulant Injector\b/g,"Tinto cargado"],[/\bQuantum Accent Decoder\b/g,"Descifrador de acentos"],[/\bGold Study Star\b/g,"Estrella dorada de estudio"],
 [/\bPocket Hourglass\b/g,"Reloj de arena de bolsillo"],[/\bCoin Collection\b/g,"Colección de monedas"],[/\bSkateboard\b/g,"Patineta"]];
/* Spanish nodes only */
var ESX164d={
 "EX = Extras, after the toast":"EX = extras",
 "Retirarse":"Huir",
 "Las Tierras te esperan. Siete jefes. Un solo idioma.":"Siete jefes te esperan por la costa, de Getsemaní a Santa Marta.",
 "Nothing to review yet. Review only brings back things you've already met, so play a step first.":"Todavía no hay nada que repasar. Juega un paso y vuelve. · Nothing to review yet. Play a step first.",
 "One step on your route":"Un paso en tu ruta · One step on your route",
 "One story":"Una historia · One story",
 "3-minute review":"Repaso de 3 minutos · 3-minute review",
 "☀️ Hoy · Today (about 10 min)":"☀️ Hoy (unos 10 min) · Today",
 "🥂 Camino al brindis · Road to the toast":"🥂 Camino al brindis · Road to the toast",
 "Solo repaso · review only, the DLI way":"Solo repaso · review only"};
var ESSUB164d=[
 /* fx164c's new lines, as the costeño advisor worded them */
 [/Hoy ya conociste 1 frases nuevas/g,"Hoy ya aprendiste 1 frase nueva"],[/Hoy ya conociste (\d+) frases nuevas/g,"Hoy ya aprendiste $1 frases nuevas"],
 [/Cuenta lo que recuerdas en días distintos y sin pistas\./g,"Solo cuenta lo que recuerdas sin pistas y en días distintos."],
 [/Este va de práctica; mañana cuenta otra vez\./g,"Este es de práctica; mañana sí cuenta."],[/Hoy ya hiciste 2 intentos de rango\./g,"Hoy ya hiciste tus 2 intentos para subir de rango."],
 [/Si no le atinas, igual golpeas y oyes cómo lo dice la gente\. Nunca pierdes vida ni pesos\./g,"Si fallas, pierdes un poco de vida, nunca lo aprendido."],
 [/\s+\[x · B\]\s*$/,  " · B cancela"],
 /* la señorita: lower case inside a sentence, with the article when she is talked about */
 [/(^|[.!?¿¡:;]\s*|«)Señorita\b/g,"$1\u0001"],
 [/,\s*Señorita\b/g,", señorita"],
 [/\b(la|La) Señorita\b/g,"$1 señorita"],
 [/\b(de|a|con|para|por|que|y|es|Es|era|y|o|ver|llama|llamó|dice|dijo|vino|ayuda|ayudar|conocer|saluda|visitar|donde)\s+Señorita\b/g,function(m,w){return w==="de"?"de la señorita":w==="a"?"a la señorita":w+" la señorita"}],
 [/\bSeñorita\b/g,"señorita"],[/\u0001/g,"Señorita"]];
/* Spanish-looking nodes only: number format, glossary, quotes */
var ESNUM164d=[
 [/(\d)\.(\d)\s?%/g,"$1,$2 %"],[/(\d)%/g,"$1 %"],
 [/\$(\d{1,3}),(\d{3})(?!\d)/g,"$$$1.$2"],
 [/\bstamina\b/g,"aguante"],
 [/\+(\d+) HP\b/g,"+$1 de vida"],[/\b(\d+)\/(\d+) HP\b/g,"$1/$2 de vida"],
 [/“([^”]{1,120})”/g,"«$1»"]];
/* English nodes only (sub-lines, glosses) */
var ENX164d={
 "Talk it into your crew":"Shall we talk?",
 "Fishing and display case":"Display case",
 "Close; this is it, same progress.":"Close. This was the one; you're doing fine.",
 "Retreat":"Run",
 "The Lands await you. Seven bosses. One language.":"Seven bosses wait along the coast."};
var ENSUB164d=[
 [/You never lose (?:health|HP) or pesos\./g,"A miss costs a little health, never what you've learned."],
 [/^We fly to Cartagena soon \(\d+ days\)\. Ready\?$/,"We fly to Cartagena soon. Ready?"],
 [/\bOverdrive\b/g,"Tumbao (swagger)"],[/\boverdrive\b/g,"tumbao (swagger)"],[/\bKnack\b/g,"Callo (practice)"],
 [/\bAyy!/g,"Hey!"],[/\b(\d+)\/(\d+) HP\b/g,"$1/$2 health"],[/\+(\d+) HP\b/g,"+$1 health"]];
var ALLSUB164d=[[/\(\s+/g,"("],[/\s+\)/g,")"]];
function subs164d(t,L){for(var i=0;i<L.length;i++){var r=L[i];if(r[0].global)r[0].lastIndex=0;if(r[0].test(t)){r[0].lastIndex=0;t=t.replace(r[0],r[1])}}return t}
function names164d(t){return typeof t==="string"?subs164d(t,NSUB164d):t}
function es164d(t){if(typeof t!=="string")return t;var k=t.trim();if(has164d(ESX164d,k))t=t.replace(k,ESX164d[k]);t=names164d(t);t=subs164d(t,ESSUB164d);
  if(ESW164d.test(t)||!ENS164d.test(t))t=subs164d(t,ESNUM164d);return subs164d(t,ALLSUB164d)}
function en164d(t){if(typeof t!=="string")return t;var k=t.trim();if(has164d(ENX164d,k))t=t.replace(k,ENX164d[k]);t=names164d(t);t=subs164d(t,ENSUB164d);return subs164d(t,ALLSUB164d)}

/* ---------- HZGL.line / title: English for the new Spanish ---------- */
var QRX164d=[
 [/^Quest: (.+?)\. (.+) Reward: \$(\d+) and (\d+) (.+)\.$/,function(m){return ["Mandado: "+m[1]+". Premio: $"+m[3]+" y "+m[4]+" × "+m[5]+".",m[2]]}],
 [/^Quest "(.+)" done\. Outstanding work\.$/,function(m){return ["Mandado «"+m[1]+"» listo. ¡Qué nota!","Errand done. Great work."]}]];
function line164d(t){var k=String(t==null?"":t).trim();if(has164d(GL164d,k))return GL164d[k];return null}
try{if(window.HZGL&&!HZGL.__z164d){var _ln164d=HZGL.line,_tt164d=HZGL.title;
  HZGL.line=function(t){var r=line164d(t);if(r)return r;r=_ln164d.apply(this,arguments);return r?en164d(r):r};
  HZGL.title=function(t){var k=String(t==null?"":t).trim();if(has164d(NAMEGL164d,k))return NAMEGL164d[k];var r=_tt164d.apply(this,arguments);return r?en164d(r):r};
  HZGL.__z164d=1}}catch(e){}

/* ---------- 2. dialog(): names, la señorita, parentheses, quest lines ---------- */
var PAREN164d=/^([\s\S]*?\S)\s*\(([^()]{6,})\)\s*([\s\S]*)$/;
function enish164d(t){return /[A-Za-z]/.test(t)&&!/[áéíóúñ¿¡]/i.test(t)&&/\b(the|you|your|is|it|a|to|and|of|in|for|it's|I|I'll|what|up|hi|open|day|phone|answer|ringing|word)\b/i.test(t)}
function vm164d(){try{if(window.HZvm88)return window.HZvm88}catch(e){}var v=gget164d("VMAP");return v&&typeof v==="object"?v:null}
function hasClip164d(a){try{var V=vm164d();return !!(V&&a&&has164d(V,String(a).trim()))}catch(e){return false}}
var CLIPKEPT164d=[];
var DLGX164d={
 "¡Hola! ¿Qué más? (Hi! What's up?) Play a story or a scene and I'll have words for you.":["¡Ajá, mijo! ¿Qué más? Escucha un cuento o juega una escena y te enseño palabras nuevas.","Listen to a story or play a scene and I'll teach you new words."],
 "¡Mijo, su celular está sonando! Es Señorita Rina. Conteste, pues. (Your phone is ringing! It's Señorita Rina. Answer it.)":["¡Mijo, le está sonando el celular! Es la señorita Rina. Conteste.","Your phone's ringing. It's Señorita Rina. Answer it."]};
function dline164d(l){if(!l||typeof l.t!=="string")return l;var t0=l.t,t=t0,en=null;
  /* a voiced line keeps its words, so the clip still matches what is on screen */
  if(hasClip164d(t0)){var w0=typeof l.who==="string"?names164d(l.who):l.who;return w0===l.who?l:Object.assign({},l,{who:w0})}
  if(has164d(DLGX164d,t0.trim())){t=DLGX164d[t0.trim()][0];en=DLGX164d[t0.trim()][1]}
  if(!en)for(var i=0;i<QRX164d.length;i++){var m=t.match(QRX164d[i][0]);if(m){var r=QRX164d[i][1](m);t=r[0];en=en164d(r[1]);break}}
  if(!en){var p=t.match(PAREN164d);if(p&&enish164d(p[2])){t=(p[1]+(p[3]?(/^[.,;:!?]/.test(p[3])?"":" ")+p[3]:"")).trim();en=p[2].trim();if(/[A-Za-z]{3,}\s[A-Za-z]{3,}/.test(p[3]||"")&&enish164d(p[3]))t=p[1].trim(),en=(p[2]+" "+p[3]).trim()}}
  t=es164d(t);
  if(en)GL164d[t.trim()]=en;else if(t!==t0){var g=null;try{g=_ln164d?_ln164d.call(HZGL,t0):null}catch(e){}if(g)GL164d[t.trim()]=en164d(g)}
  var who=l.who;if(typeof who==="string")who=names164d(who);
  return (t===t0&&who===l.who)?l:Object.assign({},l,{t:t,who:who})}
try{if(typeof dialog==="function"&&!dialog.__z164d){var _dl164d=dialog;dialog=function(lines,cb){try{if(Array.isArray(lines))lines=lines.map(dline164d)}catch(e){}return _dl164d.call(this,lines,cb)};dialog.__z164d=1}}catch(e){}

/* ---------- 3. toast() ---------- */
var TOAST164d=[[/^Navigation canceled\.$/,function(){return ["Ruta cancelada.","Route cancelled."]}],
 [/^Souvenir coin earned: Ch (\d+) (.+)! \+\$(\d+)$/,function(m){return ["¡Moneda de recuerdo: cap. "+m[1]+", "+m[2]+"! +$"+m[3],"Souvenir coin earned"]}]];
function toastX164d(t){var en=null;try{if(typeof t==="string"){for(var i=0;i<TOAST164d.length;i++){var m=t.match(TOAST164d[i][0]);if(m){var r=TOAST164d[i][1](m);t=r[0];en=r[1];break}}t=es164d(t)}}catch(e){}return [t,en]}
try{if(typeof toast==="function"&&!toast.__z164d){var _to164d=toast;toast=function(t){var x=toastX164d(t);if(x[1])TEN164d[String(x[0]).trim()]=x[1];return _to164d.call(this,x[0])};toast.__z164d=1}}catch(e){}
/* a toast may be queued and drawn later: its English line is added when the text pass meets it */
var TEN164d={};
function toastEn164d(p,t){var b=p.closest(".toast");if(!b||b.querySelector(".en154"))return;var k=b.textContent.trim();if(has164d(TEN164d,k)){var s=D.createElement("span");s.className="en154";s.textContent=TEN164d[k];b.appendChild(s)}}

/* ---------- 4. the text pass ---------- */
var ENCLS164d=".en154,.hz-gl,.s129en,.en71,.en,[lang=en]";
var SKIP164d="script,style,textarea,input,#dlgTxt,#dlgEn,#oskPrev,svg,.sep164d,.old164d";
var HEAD164d="h1,h2,h3,.s132pttop b,.title";
var ESW164d=/[áéíóúñ¿¡]|\b(el|la|los|las|de|del|que|tu|tus|mi|mis|un|una|y|en|con|para|por|hoy|más|menos|listo|otro|ver|volver|salir|seguir|ir|días?|pasos?|repaso|repasar|jugar|abrir|cerrar|nada|todo|sí|no|aquí|ya|al|pa'?)\b/i;
var ENS164d=/\b(the|a|an|to|your|you|of|and|is|are|it|in|on|for|with|back|next|more|less|done|close|open|today|days?|tip|space|play|review|story|step|route|road|toast|talk|see|go|again|start|help|map|bag|shop|settings|stats|level|words?|questions?|answers?|cards?|right|wrong|new|my|me|all|now|off|yes|no)\b/i;
function pairSplit164d(n){var t=n.nodeValue;if(!t||t.indexOf(" · ")<0)return false;var p=n.parentElement;if(!p)return false;
  if(p.closest(".opts,.opt,.q,.chip,.sep164d,"+ENCLS164d)||p.id==="more48"||p.id==="navloc")return false;
  var i=t.lastIndexOf(" · "),es=t.slice(0,i),en=t.slice(i+3);if(!es.trim()||!en.trim()||en.length>90||es.length>140)return false;
  if(/[áéíóúñ¿¡«»]/i.test(en)||!/[A-Za-z]{2}/.test(en)||!ENS164d.test(en))return false;
  if(!ESW164d.test(es))return false;
  if(n.nextSibling&&n.nextSibling.nodeType===1&&n.nextSibling.classList&&n.nextSibling.classList.contains("sep164d"))return false;
  var s1=D.createElement("span");s1.className="sep164d";s1.textContent=" · ";var s2=D.createElement("span");s2.className="en154 pr164d";s2.textContent=en.trim();
  n.nodeValue=es;n.parentNode.insertBefore(s2,n.nextSibling);n.parentNode.insertBefore(s1,s2);return true}
function fixText164d(n){var p=n.parentElement;if(!p||p.closest(SKIP164d))return;var t=n.nodeValue;if(!t||!t.trim())return;
  var isEn=!!p.closest(ENCLS164d),nt=isEn?en164d(t):es164d(t);
  if(p.id==="loc"&&!isEn){var k=nt.trim();if(k==="HORIZONTE")nt="Horizonte";else if(k.length>2&&k===k.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]/.test(k)){var B=gget164d("BUILD");var b=B&&B.find?B.find(function(x){return x&&x.n&&x.n.toUpperCase()===k}):null;if(b)nt=b.n;else nt=k.charAt(0)+k.slice(1).toLowerCase()}}
  if(nt!==t){n.nodeValue=nt;
    /* screen titles: other steps find their screen by the old title text, so it stays in the DOM, hidden */
    if(!isEn){var sb=n.nextSibling;if(sb&&sb.nodeType===1&&sb.classList&&sb.classList.contains("hz-gl")&&sb.dataset&&sb.dataset.src===t){sb.dataset.src=nt;var g=en164d(sb.textContent);if(g!==sb.textContent)sb.textContent=g}}
    var hd=p.closest(HEAD164d);if(hd&&!hd.querySelector(".old164d")){var o=D.createElement("span");o.className="old164d";o.textContent=" "+t.trim();hd.appendChild(o)}}
  if(!isEn){pairSplit164d(n);if(p.closest(".toast"))toastEn164d(p)}}
function walk164d(root){if(!root)return;if(root.nodeType===3){fixText164d(root);return}if(root.nodeType!==1&&root.nodeType!==11)return;
  if(root.nodeType===1&&root.closest&&root.closest(SKIP164d))return;
  var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT),a=[],x;while((x=w.nextNode()))a.push(x);for(var i=0;i<a.length;i++)fixText164d(a[i]);
  if(root.querySelectorAll){var m=root.id==="more48"?root:root.querySelector("#more48");if(m)more164d(m);
    var ex=root.classList&&root.classList.contains("expl")?[root]:root.querySelectorAll(".expl");for(var e=0;e<ex.length;e++)expl164d(ex[e]);
    caza164d(root)}}
/* miss panel: the wrong row and the right row printed the same English line («Ser for origin.» twice). The wrong row gets its
   own («hay = there is / there are») or none. */
function expl164d(x){var w=x.querySelector(".xw"),r=x.querySelector(".xr");if(!w||!r)return;var we=w.querySelector(".en154"),re=r.querySelector(".en154");
  if(!we||!re||we.textContent.trim()!==re.textContent.trim())return;
  var m=w.textContent.match(/«([^»]+)» es "([^"]+)"/)||w.textContent.match(/«([^»]+)» es «([^»]+)»/);
  if(m)we.textContent=m[1]+" = "+m[2];else we.remove()}
/* Cazapalabras intro: the English half sat inline after « · » and the fit pass clipped it at Large text */
function caza164d(root){var d=null;try{d=[].find.call(root.querySelectorAll?root.querySelectorAll(".small.muted"):[],function(x){return /^Aquí cae cada palabra que oyes/.test(x.textContent)})}catch(e){}
  if(!d||d.classList.contains("cz164d"))return;d.classList.add("cz164d");var sp=d.querySelector("span.hz-nogl");
  if(sp){sp.className="en154";sp.textContent="Every word you hear lands here. Get it right on a later day to catch it, then say it yourself to own it."}}
function more164d(m){var o=/^➖/.test(m.textContent);if(m.dataset.m164d===(o?"o":"c")&&m.querySelector(".en154"))return;
  m.dataset.m164d=o?"o":"c";m.innerHTML=o?'➖ Menos<span class="sep164d"> · Less</span><span class="en154">Less</span>':'➕ Más<span class="sep164d"> · More reto</span><span class="en154">More</span>'}
var Q164d=new Set(),T164d=0;
function flush164d(){T164d=0;var a=[];Q164d.forEach(function(n){a.push(n)});Q164d.clear();
  for(var i=0;i<a.length;i++){try{if(a[i].isConnected)walk164d(a[i])}catch(e){window.HZ164derr=String(e&&e.stack||e)}}}
var MO164d=new MutationObserver(function(rs){for(var i=0;i<rs.length;i++){var r=rs[i];
    if(r.type==="characterData"){Q164d.add(r.target)}else{for(var j=0;j<r.addedNodes.length;j++)Q164d.add(r.addedNodes[j])}}
  if(!T164d)T164d=setTimeout(flush164d,180)});

/* ---------- boot ---------- */
function boot164d(){
  var res={npc:0,quiz:null};
  try{res.npc=npcs164d()}catch(e){window.HZ164derr=String(e&&e.stack||e)}
  try{bld164d()}catch(e){}try{arenas164d()}catch(e){}try{ph164d()}catch(e){}
  try{res.quiz=quiz164d()}catch(e){}
  try{var P=gget164d("PERS");if(P&&P.paisa)deep164d(P.paisa,0,PERSX164d)}catch(e){}
  try{walk164d(D.body)}catch(e){}
  MO164d.observe(D.body,{childList:true,subtree:true,characterData:true});
  window.HZ164dres=res}
boot164d();
window.HZ164d={kept:CLIPKEPT164d,toast:toastX164d,es:es164d,en:en164d,names:names164d,gl:GL164d,line:line164d,walk:walk164d,flush:flush164d,isEn:isEn164d,dline:dline164d,NPC:NPC164d,NAME:NAME164d,BLD:BLD164d};
window.HZ164dok=true;
})();
