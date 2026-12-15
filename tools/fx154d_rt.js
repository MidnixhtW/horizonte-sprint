/* fx154d runtime (s154, Dre auditor D): Spanish-first labels for the Y «Extras» screen and the ☰ menu, the exam-prep blocks folded into one closed
   section, and a map overlay guard. Chains onto renderOrders / renderMenu (never replaces). Unique names end in 154d. */
(function(){
if(window.HZfx154d)return;
var D=document;
function V154d(){return D.getElementById("view")}
function esc154d(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* ---- exact text -> [Spanish, English gloss]; null gloss = no sub-line (chips, short labels) ---- */
var M154d={
"Today's mandados":["Mandados de hoy",null],
"Lock-in plan":["Frases fijadas","Lock-in plan"],
"Today's goal":["Meta de hoy","Today's goal"],
"Today's goal ✓":["Meta de hoy ✓","Today's goal"],
"Power Drill: 15 questions, about 6 min":["Práctica rápida: 15 preguntas, unos 6 min","Power Drill"],
"Quiz Night: game-show board":["Noche de concurso: tablero de preguntas","Quiz Night"],
"Knowledge Map: what you know vs. don't":["Mapa: lo que sabes y lo que no","Knowledge Map"],
"Readiness (predicted board score)":["Qué tan preparado estás","Readiness: your predicted score"],
"Battle questions answered at least once":["Preguntas de pelea contestadas al menos una vez",null],
"Lecturas read":["Lecturas leídas",null],
"Weakest chapters: train these first":["Capítulos más flojos: empieza por estos","Weakest chapters: start with these"],
"Confidence check":["¿Qué tan seguro estás?","Confidence check"],
"Pick Sure, Think so, or Guess before each answer in battle. This tracks whether your \"sure\" is really sure.":["Antes de cada respuesta en la pelea, escoge Seguro, Creo o Adivino. Así ves si tu «seguro» de verdad lo es.","Pick Sure, Think so or Guess before each battle answer; this checks whether your \"sure\" is really sure."],
"All 15 chapters count, weighted by lesson level (A, B, C). Scored on multiple choice (last 3 tries). Unseen items count as a 25% guess. La Sobremesa counts your first try on each scenario. Exams from the last 3 days count for half. The white line is 90.":["Cuentan los 15 capítulos según su nivel (A, B, C), con tus últimos 3 intentos de opción múltiple. Lo que no has visto cuenta como 25%. La línea blanca es el 90.","All 15 chapters count by level (A, B, C), from your last 3 multiple-choice tries. Unseen items count as 25%. The white line is 90."],
"Today's triggers":["Novedades de hoy","Today's extras"],
"Happy Hour on":["Hora feliz",null],
"Event":["Evento",null],"New":["Nuevo",null],"Coupon":["Cupón",null],"Best":["Mejor",null],"Claimed":["Cobrado",null],
"The Spire and La Aduana":["La Torre y La Aduana","The Spire and La Aduana"],
"New buildings south of La Escuelita: a roguelite climb and a forgery-spotting shift. Both count toward readiness.":["Edificios nuevos al sur de La Escuelita: una subida de roguelite y un turno cazando falsificaciones. Los dos suman a tu nivel.","New buildings south of La Escuelita: a roguelite climb and a forgery-spotting shift. Both add to your level."],
"Upgrades at La Tienda that change how battles play. Every level up opens a free care package, and strong battles can drop surprise supply crates.":["Mejoras de La Tienda que cambian cómo peleas. Cada nivel que subes abre un paquete gratis, y las peleas fuertes a veces dejan cajas sorpresa.","Upgrades at La Tienda that change how battles play. Every level up opens a free package, and strong battles can drop surprise crates."],
"Check in":["Tu premio del día","Daily check-in"],
"Care package":["Paquete de regalo",null],
"Path to 90":["Qué practicar pa' subir tu nivel","Path to 90"],
"On target. Keep it there.":["Vas bien. Sigue así.",null],
"Ranked by how many readiness points each move can add. Press":["Ordenado por cuántos puntos suma cada jugada. Presiona",null],
"Ranked by how many readiness points each move can add. Tap Go and a gold trail leads you there. Arrive and the room or boss opens for you.":["Ordenado por cuántos puntos suma cada jugada. Toca Ir y un camino dorado te lleva. Al llegar, se abre el cuarto o el jefe.",null],
"on Go and a gold trail leads you there. Arrive and the room or boss opens for you.":["en Ir y un camino dorado te lleva. Al llegar, se abre el cuarto o el jefe.",null],
"Nothing urgent. Take El Examen to check your score.":["Nada urgente. Haz El Examen pa' ver cómo vas.","Nothing urgent. Take El Examen to see how you're doing."],
"Every building is cleared. Take El Examen and visit El Café daily until the trip.":["Todos los edificios están limpios. Haz El Examen y pásate por El Café a diario.","Every building is cleared. Take El Examen and visit El Café daily."],
"El Examen":["El Examen",null],
"Full 80 item practice test. Target 90.":["Examen de práctica de 80 preguntas. Meta: 90.","Full 80-item practice test. Target 90."],
"Clinic":["Clínica",null],
"Bounties":["Retos del día","Bounties"],
"New set every day":["Retos nuevos cada día",null],
"Beat any boss with zero misses":["Vence a un jefe sin un solo fallo","Beat any boss with zero misses"],
"Get 15 right in a row":["Acierta 15 seguidas","Get 15 right in a row"],
"Daily mandados":["Mandados del día",null],
"Done":["Listo",null],
"Read":["Leer",null],
"Finish all 3 daily mandados for a $100 bonus":["Termina los 3 mandados y gana $100 de bono","Finish all 3 daily mandados for a $100 bonus"],
"Claim the daily bonus: $100 and a Master net":["Reclama el bono: $100 y una red maestra","Claim the daily bonus: $100 and a Master net"],
"Daily bonus claimed. Back tomorrow":["Bono cobrado. Vuelve mañana.","Daily bonus claimed. Back tomorrow"],
"Walk into a building's door to enter it. Buildings with a gold square on the roof are cleared.":["Entra por la puerta de un edificio. Los que tienen un cuadro dorado en el techo ya están limpios.","Walk into a building's door to enter it. Gold square on the roof = cleared."],
"Answer 50 questions":["Contesta 50 preguntas",null],
"Win 3 battles":["Gana 3 peleas",null],
"Clear 5 Sobremesa scenarios":["Completa 5 escenas de Sobremesa",null],
"Clear 6 Sobremesa scenarios":["Completa 6 escenas de Sobremesa",null],
"Clear 8 echoes at El Café":["Limpia 8 ecos en El Café",null],
"Catch 2 gremlins in the potrero":["Atrapa 2 gremlins en el potrero",null],
"Redeem 5 questions in Bodega 13":["Recupera 5 preguntas en la Bodega 13",null],
/* menu */
"Grammar":["Gramática","Grammar"],"Words I know":["Palabras que ya sé","Words I know"],"Flashcards":["Tarjetas","Flashcards"],
"Word web":["Mapa de palabras","Word web"],"Visual progress":["Progreso en dibujos","Visual progress"],
"Locker: outfits, gear, pets":["Casillero: ropa, equipo y mascotas","Locker: outfits, gear, pets"],
"Navigate":["Ir",null],
"Lunch with the family":["Almuerzo con la familia","Lunch with the family"],
"Bargaining at Bazurto":["Regatear en Bazurto","Bargaining at Bazurto"],
"Boat to the Rosario Islands":["Lancha a las Islas del Rosario","Boat to the Rosario Islands"],
"Sunday with the family's parish":["Domingo en la parroquia de la familia","Sunday at the family's parish"],
"Blessing the table":["Bendecir la mesa","Blessing the table"],
"Pascha in two calendars":["Pascua en dos calendarios","Pascha in two calendars"],
"A faith question at the table":["Una pregunta de fe en la mesa","A faith question at the table"],
"Situaciones reales: practice trip conversations":["Situaciones reales: conversaciones del viaje","Practice trip conversations"]
};
/* regex rules: [re, function(m) -> [es, en|null]] */
var R154d=[
[/^Lock in (\d+) more(?: and meet (\d+) new)? today to have all (\d+) locked by the (\d+)(?:st|nd|rd|th)\. Finish it for \+\$(\d+)\.$/,function(m){return ["Fija "+m[1]+" más"+(m[2]?" y conoce "+m[2]+" nuevas":"")+" hoy. Meta: las "+m[3]+" fijadas para el "+m[4]+". Premio: +$"+m[5]+".",null]}],
[/^Done for today\. Extra drills still bank tomorrow's locks\.$/,function(){return ["Listo por hoy. Lo que practiques de más cuenta pa' mañana.",null]}],
[/^(\d+)\/(\d+) locked$/,function(m){return [m[1]+"/"+m[2]+" fijadas",null]}],
[/^Green: locked in \(right on 2 different days\)\. Gold: seen, not locked yet\. Empty: (\d+) never seen\.$/,function(m){return ["Verde: fijada (acertada en 2 días distintos). Dorado: vista, aún sin fijar. Vacío: "+m[1]+" sin ver.","Green: locked in. Gold: seen, not locked yet. Empty: never seen."]}],
[/^Quiz Night: game-show board \(record \$(\d+)\)$/,function(m){return ["Noche de concurso: tablero de preguntas (récord $"+m[1]+")","Quiz Night"]}],
[/^Madrugada: retest last night's (\d+) \(bonus XP\)$/,function(m){return ["Madrugada: repite las "+m[1]+" de anoche (XP extra)","Madrugada: retest last night's "+m[1]]}],
[/^Buenas Noches: today's (\d+) misses, then sleep$/,function(m){return ["Buenas Noches: tus "+m[1]+" de hoy, y a dormir","Buenas Noches: today's "+m[1]+" misses, then sleep"]}],
[/^Buenas Noches done\. Madrugada retests them tomorrow\.$/,function(){return ["Buenas Noches listo. Mañana, Madrugada te las repite.",null]}],
[/^Buenas Noches opens at 7 p\.m\.: review today's misses right before bed\. Madrugada retests them in the morning, after sleep has locked them in\.$/,function(){return ["Buenas Noches abre a las 7 p. m.: repasas lo que fallaste hoy, antes de dormir. Madrugada te lo repite en la mañana, cuando el sueño ya lo fijó.","Buenas Noches opens at 7 p.m. for today's misses; Madrugada retests them in the morning."]}],
[/^Ch (\d+) /,function(m,t){return ["Cap. "+m[1]+" "+t.slice(m[0].length),null]}],
[/^Today in the barrio: (.*)$/,function(m){return ["Hoy en el barrio: "+m[1],null]}],
[/^Daily Op #(\d+)$/,function(m){return ["Operación del día #"+m[1],"Daily Op #"+m[1]]}],
[/^Five questions, same all day, one shot\. Share your grid\. Streak: (\d+)\.$/,function(m){return ["Cinco preguntas, las mismas todo el día, un solo intento. Comparte tu tabla. Racha: "+m[1]+".",null]}],
[/^Mods (\d+)\/(\d+)$/,function(m){return ["Mejoras "+m[1]+"/"+m[2],"Mods "+m[1]+"/"+m[2]]}],
[/^Need (\d+) more points$/,function(m){return ["Te faltan "+m[1]+" puntos",null]}],
[/^Up to \+([\d.]+) pts · (.*)$/,function(m){return ["Hasta +"+m[1]+" pts · "+m[2],null]}],
[/^Boss: (.*) in (.*)$/,function(m){return ["Jefe: "+m[1]+" en "+m[2],null]}],
[/^Get (\d+) right in Ch (\d+) (.*) \(your weakest\)$/,function(m){return ["Acierta "+m[1]+" en el Cap. "+m[2]+" "+m[3]+" (el más flojo)",null]}],
[/^(\d+) wounds? due for treatment$/,function(m){return [m[1]+(m[1]==="1"?" herida":" heridas")+" por curar",null]}],
[/^Friends: (\d+) best friends?$/,function(m){return ["Amigos: "+m[1]+" mejores amigos","Friends: "+m[1]+" best friends"]}],
[/^Dominó: (\d+) wins?$/,function(m){return ["Dominó: "+m[1]+(m[1]==="1"?" victoria":" victorias"),null]}],
[/^This week: (\d+) locked in$/,function(m){return ["Esta semana: "+m[1]+" fijadas","This week: "+m[1]+" locked in"]}],
[/^Gremlin Dex (\d+)\/(\d+)$/,function(m){return ["Dex de gremlins "+m[1]+"/"+m[2],null]}],
[/\$\d+ \+ (\d+ nets|Master net|care package)$/,function(m,t){return [t.replace("Master net","red maestra").replace(" nets"," redes").replace("care package","paquete"),null]}]
];
var SKIP154d=".opt,.opts,.q,#dlg,.hz-gl,.en154,.hz-nogl,script,style,textarea,input,[lang]:not(html)";
function look154d(t){
  if(M154d[t])return M154d[t];
  for(var i=0;i<R154d.length;i++){var m=t.match(R154d[i][0]);if(m)return R154d[i][1](m,t)}
  return null}
function tr154d(root){
  try{
    if(!root)return;
    var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,todo=[];
    while((n=w.nextNode())){var t=n.nodeValue.replace(/\s+/g," ").trim();if(!t||t.length>400)continue;var p=n.parentElement;if(!p||p.closest(SKIP154d))continue;todo.push([n,t,p])}
    todo.forEach(function(x){
      var r=look154d(x[1]);if(!r)return;var n=x[0],p=x[2];
      n.nodeValue=n.nodeValue.replace(x[1],r[0]);
      if(!r[1])return;
      var nx=n.nextSibling;if(nx&&nx.nodeType===1&&/(^| )(hz-gl|en154)( |$)/.test(nx.className))return;
      if(p.matches&&p.matches(".chip,.lbl,.s132shpr"))return;
      var g=D.createElement("span");g.className="en154";g.setAttribute("data-l96","1");g.textContent=r[1];
      n.parentNode.insertBefore(g,n.nextSibling)})
  }catch(e){try{console.warn("fx154d tr",e)}catch(_){}}}

/* ---- the Y «Extras» screen: Spanish title note, and the exam-prep cards folded into one closed section ---- */
function fold154d(){
  try{
    var v=V154d();if(!v||v.querySelector("#ex154d"))return;
    var h1=v.querySelector("h1");if(!h1||!/^(Today's mandados|Mandados de hoy)/.test(h1.textContent.trim()))return;
    var note=v.querySelector("#xtraNote");
    if(note&&!note.getAttribute("data-t154d")){note.setAttribute("data-t154d","1");
      note.innerHTML='⭐ Extras opcionales. Tu plan de hoy está en el menú, en <b>Hoy</b>; todo esto es juego de más.<span class="en154" data-l96="1">Optional extras. Your daily plan is in the menu under Hoy; everything here is bonus play.</span>'}
    var wins=[].slice.call(v.querySelectorAll(".stack > .win")).filter(function(e){return e.parentElement&&e.parentElement.classList.contains("stack")});
    var pick=function(re){return wins.filter(function(e){return re.test(e.textContent)})[0]};
    var rd=pick(/Readiness \(predicted board score\)|Qué tan preparado estás/),pa=pick(/Path to 90|Qué practicar pa'/),
        bs=wins.filter(function(e){return /bosses left|Every building is cleared|Todos los edificios/.test(e.textContent)&&!/Readiness|Qué tan preparado/.test(e.textContent)})[0];
    var cards=[rd,pa,bs].filter(Boolean);if(!cards.length)return;
    var hint=wins.filter(function(e){return /Walk into a building|Entra por la puerta/.test(e.textContent)})[0];
    var d=D.createElement("details");d.id="ex154d";d.className="win ex154d";
    var s=D.createElement("summary");s.innerHTML='📊 Mi nivel y qué practicar (opcional)<span class="en154" data-l96="1">My level and what to practice (optional): chapter scores, the path to 90, bosses</span>';
    d.appendChild(s);
    var host=(hint&&hint.parentElement)||cards[0].parentElement;
    host.insertBefore(d,hint||null);
    cards.forEach(function(c){d.appendChild(c)})
  }catch(e){try{console.warn("fx154d fold",e)}catch(_){}}}
function pass154d(){var v=V154d();if(!v)return;fold154d();tr154d(v)}
var T154d=0;
function soon154d(){if(T154d)return;T154d=setTimeout(function(){T154d=0;pass154d()},60)}
try{new MutationObserver(soon154d).observe(V154d()||D.body,{childList:true,subtree:true,characterData:false})}catch(e){}

/* ---- map overlays: the «Nuevo en el mapa» card never sits on a menu or another screen ---- */
function card154d(){try{var c=D.getElementById("card116");if(c&&typeof mode!=="undefined"&&mode!=="world")c.remove()}catch(e){}}
setInterval(card154d,400);
/* true while the map already has something else to read (dialogue, toast, cheer): fx116's tip waits */
window.HZtipBlock154d=function(){
  try{
    if(typeof mode!=="undefined"&&mode!=="world")return true;
    var d=D.getElementById("dlg");if(d&&d.offsetHeight>0&&getComputedStyle(d).display!=="none")return true;
    if(D.querySelector(".toast,#toast126,#cheer55,.nudge"))return true;
    if(typeof st!=="undefined"&&st&&st.ob96&&st.ob96.s===0)return true
  }catch(e){}
  return false};
window.HZfx154d={tr:tr154d,fold:fold154d,pass:pass154d,look:look154d};
pass154d();
})();
