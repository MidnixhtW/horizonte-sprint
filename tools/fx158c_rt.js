/* Spanish-first labels for the ☰ menu, Ajustes, backup and side screens.
   1. Spanish-first labels for the ☰ menu sections, Ajustes (labels and On/Off values), Copia de seguridad, Horizonte Pass, Amigos,
      Dex, Casillero, Esta semana and Palabras que ya sé: exact text -> Spanish, with the English as a small sub-line (class en154,
      so the Inglés setting still hides it). Same mechanism as fx154d; its own table so the two never fight.
   2. Copia de seguridad: the save code is shown as a two-line preview that never scrolls (the whole code still goes to the clipboard
      with «Copiar código»), and the screen fits 1280x800 at default, Large and Larger text.
   3. Small fixes: a doubled English sub-line on scene cards, the dim «Next step» sub-line on the Hoy card.
   Chains onto renderBackup (never replaces). One MutationObserver on #view, debounced. Unique names end in 158c. No chance, no timers. */
(function(){
if(window.HZfx158c)return;
var D=document;
function V158c(){return D.getElementById("view")}

/* ---- exact text -> [Spanish, English sub-line or null] ---- */
var M158c={
/* Ajustes */
"Settings":["Ajustes","Settings"],
"Visual style":["Estilo visual","Visual style"],
"Text size":["Tamaño de letra","Text size"],
"Battle timer":["Tiempo de batalla","Battle timer"],
"Art style":["Estilo de dibujo","Art style"],
"Sound":["Sonido","Sound"],
"Music":["Música","Music"],
"Player look":["Tu pinta","Player look"],
"Quick strikes":["Ataques rápidos","Quick strikes"],
"Mirror questions":["Preguntas al revés","Mirror questions"],
"Backup":["Copia de seguridad","Backup"],
"Sound check":["Prueba de sonido","Sound check"],
"Coach suggestions":["Consejos del Director","Coach suggestions"],
"Start over from the placement test. Asks twice.":["Empiezas desde cero. Te pide confirmar dos veces.","Start over from the beginning. Asks twice."],
/* ☰ menu sections */
"Status":["Resumen","Status"],
"30-day sprint":["Reto de 30 días",null],
"Streak":["Días seguidos",null],
"Hot streak":["Aciertos seguidos","Right answers in a row"],
"Right answers in a row, across everything. One miss resets it.":["Cuenta tus aciertos seguidos en todo el juego. Tu mejor marca queda guardada.","Right answers in a row; your best run stays saved."],
"Explore Cartagena":["Explora Cartagena",null],
"Practice in Cartagena":["Practica en Cartagena","Practice in Cartagena"],
"Faith and family":["Fe y familia","Faith and family"],
"Map size":["Tamaño del mapa",null],
"Pick a place for a gold trail there. Ten street characters around the city stop you for quick Spanish once a day.":["Escoge un lugar y te sale un camino dorado. Diez personajes de la calle te paran una vez al día para hablar un poquito.","Pick a place for a gold trail. Ten street characters stop you once a day for quick Spanish."],
"Same scale and bands as the SIELE exam, so you'll know roughly where you'd land if you take it.":["La misma escala del examen SIELE: así sabes más o menos dónde quedarías.","Same scale as the SIELE exam."],
"Dry season":["Temporada seca",null],
/* Copia de seguridad (renderBackup) */
"Copy save code":["Copiar código","Copy save code"],
"Download save file":["Descargar archivo de guardado","Download save file"],
"Load save file":["Cargar archivo de guardado","Load save file"],
"Download HTML with my save":["Descargar el juego con mi partida","Download the game with my save"],
/* Horizonte Pass */
"Locked":["Bloqueado",null],"Claim":["Reclamar",null],"Claimed":["Reclamado",null],
/* Amigos */
"Friends":["Amigos","Friends"],"Reputation":["Reputación",null],"Find":["Buscar",null],
"Hasn't seen you today":["Hoy no te ha visto","Hasn't seen you today"],
"Your girlfriend":["Tu novia",null],"Emily's dad":["El papá de Emily",null],"Emily's mom":["La mamá de Emily",null],
/* Casillero */
"Locker":["Casillero","Locker"],
/* Esta semana */
"Strongest this week":["Lo que mejor te sabes esta semana","Strongest this week"],
"Fading soon":["Se te está olvidando","Fading soon"],
"Nothing is fading right now.":["Por ahora no se te está olvidando nada.","Nothing is fading right now."],
"Practice at El Café":["Practica en El Café","Practice at El Café"],
/* Palabras que ya sé */
"Words I know":["Palabras que ya sé","Words I know"],
"Register: casual (friends) · formal (family/elders) · neutral. Emoji = visual memory aid.":["Registro: casual (amigos) · formal (familia y mayores) · neutral. El emoji te ayuda a recordar.","Register: casual · formal · neutral. Emoji = memory aid."],
"No words yet. Play a story or scene.":["Todavía no hay palabras. Juega una historia o una escena.","No words yet. Play a story or scene."],
"Stage: Recognized → Understood → Remembered → Comfortable. Memory in days = half-life.":["Etapas: la reconoces → la entiendes → la recuerdas → la dominas. Los días = cuánto te dura en la memoria.","Stage: Recognized → Understood → Remembered → Comfortable."],
/* Dex de gremlins */
"Gremlin Dex":["Dex de gremlins","Gremlin Dex"],"Common":["Común",null],"Uncommon":["Poco común",null],"Rare":["Raro",null],
"Not caught yet":["Sin atrapar",null],"Make partner":["Llevar de compañero",null],"Partner":["Compañero",null],
/* Esta semana */
"This week":["Esta semana","This week"],
"questions locked in during the last 7 days":["preguntas aprendidas en los últimos 7 días",null],
"Answers per day":["Respuestas por día","Answers per day"],
"Nothing locked in yet this week. A question locks in after a few right answers spread over different days.":["Esta semana todavía no hay nada aprendido. Una pregunta queda aprendida con varios aciertos en días distintos.","A question locks in after right answers on different days."],
"Mon":["lun",null],"Tue":["mar",null],"Wed":["mié",null],"Thu":["jue",null],"Fri":["vie",null],"Sat":["sáb",null],"Sun":["dom",null],
/* Reto de 30 días */
"30-Day Sprint":["Reto de 30 días","30-Day Sprint"],"Day":["Día",null],"Sprint days left":["Días que faltan",null],"Today":["Hoy",null],
"Weekly milestones":["Metas de cada semana","Weekly milestones"],
"Week 1: survive (order, greet)":["Semana 1: defenderte (pedir, saludar)","Week 1: survive (order, greet)"],
"Week 2: past tense stories":["Semana 2: contar en pasado","Week 2: past tense stories"],
"Week 3: follow conversations":["Semana 3: seguir una conversación","Week 3: follow conversations"],
"Week 4: follow a short family chat":["Semana 4: seguir una charla corta en familia","Week 4: follow a short family chat"],
"Tip: 20 min/day = 10 h in 30 days. Consistency beats cramming.":["Consejo: 20 min al día = 10 h en 30 días. Rinde más un poquito cada día que todo de un jalón.","Tip: 20 min/day = 10 h in 30 days."],
/* Situaciones reales, Tu vida en Cartagena, Barrios por nivel, Guía 1985 */
"Conversations you'll actually have on the trip. Each person offers theirs once a day in the barrio, and you can replay any of them here. Replay until the right answer comes without thinking.":["Las conversaciones que vas a tener de verdad en el viaje. Cada persona te ofrece la suya una vez al día en el barrio, y aquí las repites cuando quieras.","Real trip conversations; replay them until the answer comes without thinking."],
"Talk with each of them once a day in Spanish. Trust also grows from your daily plan, conversations and real-life missions.":["Habla con cada uno una vez al día en español. La confianza también crece con tu plan del día, las charlas y las misiones de la vida real.","Talk with each of them once a day; trust also grows from your plan, chats and missions."],
"Places are grouped by the level that opens them; on the map their roofs carry the same color. Pick one and you'll walk there on the gold trail.":["Los lugares van por el nivel que los abre; en el mapa sus techos tienen el mismo color. Escoge uno y caminas hasta allá por el camino dorado.","Grouped by the level that opens them; pick one for a gold trail there."],
/* Amigos */
"Pet aisle":["Pasillo de mascotas",null],
"With the tinto cart":["Con el carrito del tinto",null],
/* Dex */
"Your partner adds bonus damage to every strike. Catching duplicates levels a species up (to Lv 5).":["Tu compañero suma daño a cada golpe. Si atrapas uno repetido, esa especie sube de nivel (hasta el 5).","Your partner adds damage; duplicates level a species up (to Lv 5)."]
};
/* regex rules: [re, fn(m,t) -> [es, en|null]] */
var R158c=[
[/^(\d+) days to go$/,function(m){return [(m[1]==="1"?"Falta 1 día":"Faltan "+m[1]+" días"),null]}],
[/^(\d+) days?$/,function(m){return [m[1]+(m[1]==="1"?" día":" días"),null]}],
[/^best (\d+)$/,function(m){return ["mejor: "+m[1],null]}],
[/^(\d+)\/(\d+) places$/,function(m){return [m[1]+"/"+m[2]+" lugares",null]}],
[/^Family trust (\d+)\/100$/,function(m){return ["Confianza de la familia "+m[1]+"/100",null]}],
[/^Next: (.*)$/,function(m){return ["Próximo: "+m[1],null]}],
[/^Etapa (\d) band (\d+)[-–](\d+)$/,function(m){return ["Etapa "+m[1]+" · rango "+m[2]+"-"+m[3],null]}],
[/^Tier (\d+)\/(\d+)$/,function(m){return ["Nivel del pase "+m[1]+"/"+m[2],null]}],
[/^(\d+)\/(\d+) XP to tier (\d+)$/,function(m){return [m[1]+"/"+m[2]+" puntos para el nivel "+m[3],null]}],
[/^(\d+) words with 2\+ correct answers$/,function(m){return [m[1]+" palabras con 2 o más aciertos",null]}],
[/^Locked in means you practiced it this week and you'd still remember it a week from now\. (\d+) locked in all time\.$/,function(m){return ["Aprendida = la practicaste esta semana y la vas a recordar dentro de una semana. "+m[1]+" aprendidas en total.","Locked in = practiced this week and still remembered a week from now."]}],
[/^(\d+) answered, (\d+)% right$/,function(m){return [m[1]+" contestadas, "+m[2]+"% bien",null]}],
[/^Green is right answers\. Days before (.+) weren't tracked\.$/,function(m){return ["Verde = aciertos. Antes del "+m[1]+" no se contaba.",null]}],
[/^Total Spanish so far: (\d+) min$/,function(m){return ["Español hasta hoy: "+m[1]+" min",null]}],
[/^Talk to people around the barrio every day\..*Best friends:$/,function(){return ["Habla con la gente del barrio cada día. Lleva regalos, invítalos a un tinto y deja que te pregunten. Los corazones abren premios y looks únicos, y cada mejor amigo suma +2% en pesos para siempre. Mejores amigos:","Talk to people daily. Hearts open rewards and looks; each best friend adds +2% pesos for good."]}],
[/^With (.+)$/,function(m){return ["Con "+m[1].replace(/^the /,"el "),null]}],
[/^(\d+) pet treats?$/,function(m){return [m[1]+(m[1]==="1"?" premio":" premios")+" para mascota",null]}],
[/^Every XP you earn fills the pass\. (\d+) XP per tier, (\d+) tiers, exclusive rewards at tiers (.*)\.$/,function(m){return ["Todo lo que aprendes llena el pase: "+m[1]+" puntos por nivel, "+m[2]+" niveles, premios únicos en los niveles "+m[3].replace(", and"," y").replace(" and "," y ")+".","Everything you learn fills the pass."]}]
];
/* Ajustes values: [button ids], text -> Spanish */
var VAL158c={On:"Sí",Off:"No",Test:"Probar",Large:"Grande",Larger:"Más grande",Relaxed:"Tranquilo",Smooth:"Suave",Painted:"Pintado",Classic:"Clásico",Pixel:"Píxel"};
var VID158c=["tsBtn","tmBtn","artBtn","snd","musOn","qk","bets","mir","voBtn","dirBtn","plArt","sndChk"];
var SKIP158c=".opt,.opts,.q,#dlg,.hz-gl,.en154,.hz-nogl,script,style,textarea,input,[lang]:not(html),.hz157bar";

function look158c(t){
  if(Object.prototype.hasOwnProperty.call(M158c,t))return M158c[t];
  for(var i=0;i<R158c.length;i++){var m=t.match(R158c[i][0]);if(m)return R158c[i][1](m,t)}
  return null}
function tr158c(root){
  var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,todo=[];
  while((n=w.nextNode())){var t=n.nodeValue.replace(/\s+/g," ").trim();if(!t||t.length>400)continue;var p=n.parentElement;if(!p||p.closest(SKIP158c))continue;todo.push([n,t,p])}
  todo.forEach(function(x){
    var r=look158c(x[1]);if(!r)return;var n=x[0],p=x[2];
    n.nodeValue=n.nodeValue.replace(x[1],r[0]);
    if(!r[1])return;
    var nx=n.nextSibling;if(nx&&nx.nodeType===1&&/(^| )(hz-gl|en154)( |$)/.test(nx.className))return;
    if(p.matches&&p.matches(".chip,.lbl:not(span),.s132shpr"))return;
    var g=D.createElement("span");g.className="en154";g.setAttribute("data-l96","1");g.textContent=r[1];
    n.parentNode.insertBefore(g,n.nextSibling)})}
function vals158c(){
  VID158c.forEach(function(id){var b=D.getElementById(id);if(!b||b.children.length)return;var t=b.textContent.trim();if(VAL158c[t])b.textContent=VAL158c[t]})}
/* the same English sub-line twice in a row (a base sub-line plus a translated one): keep one */
function dedupe158c(v){
  v.querySelectorAll(".en154").forEach(function(g){var p=g.previousElementSibling,nx=g.nextElementSibling;
    [p,nx].forEach(function(s){if(s&&s!==g&&s.textContent.trim()===g.textContent.trim()&&!s.querySelector("button")&&g.parentNode)g.remove()})})}

/* ---- Copia de seguridad: no inner scroll, Spanish first ---- */
function backup158c(){
  var v=V158c();if(!v)return;var ta=D.getElementById("bkout");if(!ta||ta.__z158c)return;ta.__z158c=1;
  ta.setAttribute("rows","2");ta.setAttribute("tabindex","-1");ta.setAttribute("aria-label","Código de tu partida (vista previa) · save code preview");
  ta.classList.add("z158cbk");
  var kb=Math.max(1,Math.round((ta.value||"").length/1024));
  var note=D.createElement("div");note.className="small muted z158cnote";
  note.innerHTML="Aquí ves solo el principio. «Copiar código» copia los "+kb+" KB completos.<span class=\"en154\" data-l96=\"1\">Only the start shows here; Copy save code copies all "+kb+" KB.</span>";
  ta.parentNode.insertBefore(note,ta.nextSibling);
  /* Spanish-first headings of the three panels */
  v.querySelectorAll(".win b").forEach(function(b){var t=b.textContent.trim(),es=null,en=null;
    if(t==="Save file."){es="Archivo de guardado.";en="Save file."}else if(t==="Export."){es="Código de la partida.";en="Export."}else if(t==="Game file with your save."){es="El juego con tu partida adentro.";en="Game file with your save."}
    if(!es)return;var d=b.parentNode;b.textContent=es;var rest=d.textContent.slice(es.length).trim();
    var ES={"Save file.":"Descarga tu progreso en un archivo pequeño y cárgalo en cualquier equipo. Guarda una copia en un lugar seguro.",
      "Export.":"Copia este código y guárdalo en un lugar seguro, como una nota o un correo para ti.",
      "Game file with your save.":"Descarga todo el juego en un solo archivo HTML con tu progreso adentro. Ábrelo en cualquier navegador, aun sin internet."}[en];
    d.innerHTML="";d.appendChild(b);d.appendChild(D.createTextNode(" "+ES));
    var g=D.createElement("span");g.className="en154";g.setAttribute("data-l96","1");g.textContent=rest;d.appendChild(g)});
  var h=v.querySelector("h1");if(h&&h.textContent.trim()==="Backup"){h.textContent="Copia de seguridad";var g=D.createElement("span");g.className="en154";g.setAttribute("data-l96","1");g.textContent="Backup";h.appendChild(g)}
  /* the Volver button is left alone: the pad's B finder reads its text without .hz-gl glosses, and an .en154 line would hide it from B */
}

var T158c=0;
function pass158c(){var v=V158c();if(!v)return;try{backup158c()}catch(e){window.HZ158cerr=String(e)}try{tr158c(v);vals158c();dedupe158c(v)}catch(e){window.HZ158cerr=String(e)}}
function soon158c(){if(T158c)return;T158c=setTimeout(function(){T158c=0;pass158c()},50)}
try{new MutationObserver(soon158c).observe(V158c()||D.body,{childList:true,subtree:true})}catch(_){}
window.HZfx158c={pass:pass158c,look:look158c,M:M158c};
})();
