/* cv07 Oficios: the café is a ring the stick points at, and daily care is spoken by Emily, asks sensible questions,
   sends the animal to a place on three of them, and makes a cared-for animal help one and a half times that day.
   The runtime is cv07_rt.js (HZcv07). The ring needs the direction hook of cv01 and the button hook of cv02; on a
   page without them the café keeps its six buttons. */
const ID = "cv07", MARK = '<meta name="cv07" content="applied">';

/* Daily care: [what Emily says, English, three answers with the right one first, their English].
   No row names the animal or its gender, so one recording serves all six. Rows 2, 7 and 13 ask where to go. */
const CARE = [
  ["Amor, tiene sed. ¿Qué le das?", "Love, it's thirsty. What do you give it?",
    ["Agua fresca.", "Su comida.", "Un baño."], ["Fresh water.", "Its food.", "A bath."]],
  ["Hace mucho calor. ¿Dónde descansa mejor?", "It's very hot. Where does it rest best?",
    ["A la sombra.", "Al sol.", "Adentro, con la puerta cerrada."], ["In the shade.", "In the sun.", "Indoors, with the door shut."]],
  ["Tiene hambre. ¿Qué le sirves?", "It's hungry. What do you serve it?",
    ["Su comida.", "Agua fresca.", "Un baño."], ["Its food.", "Fresh water.", "A bath."]],
  ["Tiene barro en las patas. ¿Qué buscas?", "There is mud on its paws. What do you look for?",
    ["Un paño limpio.", "El plato de comida.", "La correa."], ["A clean cloth.", "The food bowl.", "The leash."]],
  ["Vamos a salir a caminar. ¿Qué te falta?", "We're going out for a walk. What are you missing?",
    ["La correa.", "El paño.", "La manta."], ["The leash.", "The cloth.", "The blanket."]],
  ["Ya no puede más de tanto caminar. ¿Qué hacen?", "It can't go on after so much walking. What do you two do?",
    ["Descansamos un rato.", "Corremos más rápido.", "Seguimos hasta la playa."], ["We rest a while.", "We run faster.", "We keep going to the beach."]],
  ["Viene un aguacero. ¿Para dónde van?", "A downpour is coming. Where do you two go?",
    ["Para la casa, bajo techo.", "Para la playa.", "Para el parque."], ["Home, under a roof.", "To the beach.", "To the park."]],
  ["Llama a la veterinaria y pide una cita. ¿Qué le preguntas?", "Call the vet and ask for an appointment. What do you ask her?",
    ["¿A qué hora podemos ir?", "¿Cuánto cuesta la comida?", "¿Dónde venden correas?"], ["What time can we come?", "How much is the food?", "Where do they sell leashes?"]],
  ["La vecina pregunta cómo se llama. ¿Qué le dices?", "The neighbour asks what it is called. What do you tell her?",
    ["Su nombre.", "Cuántos años tiene.", "Qué come."], ["Its name.", "How old it is.", "What it eats."]],
  ["Le dan miedo los truenos. ¿Qué le dices?", "Thunder scares it. What do you say to it?",
    ["Ya pasó, aquí estoy.", "¡Vamos a jugar!", "¡A bañarse!"], ["It's over, I'm here.", "Let's play!", "Bath time!"]],
  ["Vamos a salir y se queda en casa. ¿Qué le dejas?", "We're going out and it stays home. What do you leave it?",
    ["Agua y comida.", "La correa puesta.", "La puerta abierta."], ["Water and food.", "The leash on.", "The door open."]],
  ["La veterinaria dice que necesita un lugar limpio. ¿Qué haces?", "The vet says it needs a clean place. What do you do?",
    ["Limpio su rincón.", "Le cambio el agua.", "Le doy más comida."], ["I clean its corner.", "I change its water.", "I give it more food."]],
  ["Ya es tarde. ¿Para dónde van?", "It's late. Where do you two go?",
    ["Para la casa.", "Para la playa.", "Para la calle, a jugar."], ["Home.", "To the beach.", "Out to the street, to play."]],
  ["Necesitas algo para darle agua. ¿Qué buscas?", "You need something to give it water in. What do you look for?",
    ["Un tazón.", "Un paño.", "Una correa."], ["A bowl.", "A cloth.", "A leash."]],
  ["Un vecino te ayuda a cargar la comida. ¿Qué le dices?", "A neighbour helps you carry the food. What do you say to him?",
    ["Muchas gracias, vecino.", "Con mucho gusto.", "Buenas noches."], ["Thank you very much, neighbour.", "With pleasure.", "Good night."]],
  ["Tiene frío esta noche. ¿Qué le pones?", "It's cold tonight. What do you put on it?",
    ["Una manta.", "Agua fresca.", "La correa."], ["A blanket.", "Fresh water.", "The leash."]],
  ["No quiere comer y está sin ánimo. ¿A quién llamas?", "It won't eat and has no energy. Who do you call?",
    ["A la veterinaria.", "A la vecina.", "A la tienda."], ["The vet.", "The neighbour.", "The shop."]],
  ["Ya comió, tomó agua y descansó. ¿Cómo está?", "It has eaten, had water and rested. How is it?",
    ["Está de lo más bien.", "Tiene sed.", "Tiene hambre."], ["It's doing great.", "It's thirsty.", "It's hungry."]]
];
/* rows that are answered by sending the animal somewhere (numbered from 0) */
const PLACE_ROWS = [1, 6, 12];

const A_CARE = "const CARE=Object.freeze([", A_CARE_END = "].map(q=>Object.freeze(q)));";
const A_BONUS = 'if(x.effect!==key||(x.cat==="pets"&&s.pet!==id))continue;';

/* an animal cared for today counts one and a half times, rounded up: whole numbers, and hundredths for the step time */
const CARED = 'if(x.cat==="pets"&&s.care&&s.care.pet===id&&s.care.index>=3&&s.care.day===careDay(st)){'
  + 'const lv=level(st,id),v=key==="calm"?Math.ceil(lv/2):x.amount*lv;'
  + 'n+=key==="speed"?Math.ceil(Math.round(v*1500)/10)/100:Math.ceil(v*1.5);continue}';

/* [label, anchor, replacement] */
const EDITS = [
  ["a cared-for animal helps more", A_BONUS, A_BONUS + CARED],
  ["Emily asks",
    `</div><h2 lang="es">'+esc(q.prompt)+'</h2>';`,
    `</div><span class="casa-speaker who07">Emily</span><h2 lang="es">'+esc(q.prompt)+'</h2>';`],
  /* the English is one switch, Y: while it is on the sentence shows its English and the answer counts as helped */
  ["English follows the switch",
    `if(c.hint)inner+='<p class="shop-en" lang="en">'`,
    `if(c.hint&&S().help)inner+='<p class="shop-en" lang="en">'`],
  ["how to get help",
    'shopBoth("Puedes pedir una pista sin perder la recompensa básica.","Use a hint without losing the base reward.")',
    'shopBoth("Con Y ves el inglés sin perder la recompensa básica.","Y shows the English without losing the base reward.")'],
  ["answers in Spanish only, a wrong one stays off",
    'return b(id,o.es,c.hint?o.en:"",false)',
    'return b(id,o.es,"",false,HZcv07.missed(o.id))'],
  ["reaction",
    'shopCarePage(result.right?"¡Muy bien!":"Casi. Lee la frase otra vez.",result.right?undefined:id)',
    'shopCarePage(HZcv07.answer(result,o.id,q),result.right?undefined:HZcv07.focus(q,id))'],
  ["one English control",
    'b("hint","Pista en inglés",en()?"English hint":"",false,c.hint);',
    '"";if(S().help&&!c.hint&&core.careAction(st,"hint",null,rev,shopCommit).ok)return shopCarePage(notice,focus);'],
  ["the day's result says what care gives",
    `'</p>'+b("done","Volver a compañeros"`,
    `'</p>'+HZcv07.card(c.pet,en())+b("done","Volver a compañeros"`],
  ["spoken, and dressed after each redraw",
    'a,back,{page:"shop",focus:finished?"done":focus,redraw:()=>shopCarePage(notice,focus)});',
    'a,back,{page:"shop",focus:finished?"done":focus,line:finished?"":core.careQuestion(st)?.prompt||"",redraw:()=>shopCarePage(notice,focus)});HZcv07.care(finished?null:core.careQuestion(st));'],
  ["the animal's card says so",
    `'</h2><p>'+shopBoth(x.desc,x.eng)+'</p>'+balance+`,
    `'</h2><p>'+shopBoth(x.desc,x.eng)+'</p>'+HZcv07.card(id,en())+balance+`],
  ["café page dressed after each redraw",
    'frame("La Cafetería",body,a,{line:o.line,redraw:cafePage,back:world,page:"cafe",first:"item-tinto"})',
    'frame("La Cafetería",body,a,{line:o.line,redraw:cafePage,back:world,page:"cafe",first:"item-tinto"});HZcv07.draw(b)']
];

const GLYPH = "display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:38px!important;height:30px!important;padding:0 8px!important;margin:0!important;box-sizing:border-box!important;border-radius:15px!important;background:#0c1d22!important;border:2px solid #8fa3a8!important;color:#eef4f2!important;font:700 15px/1 'Chakra Petch',system-ui,sans-serif!important;flex:none!important";

const CSS = `@layer hzfull{
#hzr .vida-job.cv07 .vida-items.ring07{position:relative!important;display:block!important;height:330px!important;margin:6px 0 10px!important}
#hzr .vida-job.cv07 .ring07>.vida-btn{position:absolute!important;left:calc(50% + var(--x07)*38% - 74px)!important;top:calc(50% + var(--y07)*116px - 49px)!important;width:148px!important;height:98px!important;min-height:0!important;margin:0!important;padding:6px 6px 7px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:1px!important;text-align:center!important;border-radius:12px!important;transition:transform .09s ease-out,border-color .09s,background-color .09s!important}
#hzr .vida-job.cv07 .ring07>.vida-btn>b{font-size:17px!important;line-height:1.1!important}
#hzr .vida-job.cv07 .ring07>.vida-btn>small{font-size:15px!important;line-height:1.05!important}
#hzr .vida-job.cv07 .ring07>.vida-btn.on07{border-color:#f6d79c!important;background:#27474a!important;transform:scale(1.12)!important;z-index:2!important;box-shadow:0 0 0 3px #f6d79c55,0 4px 0 #0c2022!important}
#hzr .vida-job.cv07 .ring07>.vida-btn[disabled]{opacity:.45!important}
#hzr .vida-job.cv07 .pic07{display:block!important;width:46px!important;height:46px!important;font-size:0!important;line-height:0!important;flex:none!important}
#hzr .vida-job.cv07 .pic07>svg{display:block!important;width:100%!important;height:100%!important}
#hzr .vida-job.cv07 .vida-tray .pic07{width:34px!important;height:34px!important}
#hzr .vida-job.cv07 .hub07{position:absolute!important;left:calc(50% - 31px)!important;top:calc(50% - 31px)!important;width:62px!important;height:62px!important;border-radius:50%!important;border:2px solid #54716e!important;background:#10272e!important;pointer-events:none!important}
#hzr .vida-job.cv07 .hub07>i{position:absolute!important;left:calc(50% - 3px)!important;top:5px!important;width:6px!important;height:26px!important;border-radius:3px!important;background:#f6d79c!important;transform-origin:50% 26px!important;transform:rotate(var(--a07,0deg))!important;opacity:0!important;transition:opacity .1s!important}
#hzr .vida-job.cv07 .hub07.on07>i{opacity:1!important}
#hzr .vida-job.cv07 .hub07::after{content:""!important;position:absolute!important;left:calc(50% - 6px)!important;top:calc(50% - 6px)!important;width:12px!important;height:12px!important;border-radius:50%!important;background:#8fa3a8!important}
#hzr .vida-job.cv07 .has07{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:10px!important;flex-wrap:wrap!important}
#hzr .g07{${GLYPH}}
#hzr .g07-a{border-color:#6cc36c!important;color:#b9ecb0!important}
body[data-input="pad"] #hzr .vida-job.cv07 .ring07>button:is(.hzr-focus,:focus,:focus-visible):not(.on07){outline:none!important;background:#233c41!important;border-color:#426164!important;box-shadow:0 6px 16px rgba(0,0,0,.22)!important}
body[data-input="pad"] #hzr .vida-job.cv07 button:not(.gold,.ring07>*):is(.hzr-focus,:focus-visible){outline:none!important;border-color:var(--v-line)!important;box-shadow:0 2px 0 #0c2022!important}
body[data-input="pad"] #hzr .vida-job.cv07 button.gold:is(.hzr-focus,:focus-visible){outline:none!important;border-color:#e8ca8f!important;box-shadow:0 3px 0 #8b7046!important}
body:is(.ts1,.ts2) #hzr .vida-job.cv07 .vida-items.ring07{height:226px!important;margin:0 0 4px!important}
body:is(.ts1,.ts2) #hzr .vida-job.cv07 .ring07>.vida-btn{left:calc(50% + var(--x07)*37% - 58px)!important;top:calc(50% + var(--y07)*80px - 33px)!important;width:116px!important;height:66px!important;min-height:0!important;padding:2px 3px!important;gap:0!important}
body:is(.ts1,.ts2) #hzr .vida-job.cv07 .ring07>.vida-btn.on07{transform:scale(1.08)!important}
body:is(.ts1,.ts2) #hzr .vida-job.cv07 .ring07 .pic07{width:24px!important;height:24px!important}
body:is(.ts1,.ts2) #hzr .vida-job.cv07 .hub07{transform:scale(.8)!important}
#hzr .shop-care .who07{display:block!important;margin:10px 0 0!important;color:#f6d79c!important;font-weight:700!important;letter-spacing:.04em!important}
#hzr .shop-care .casa-btn[disabled]{opacity:.42!important;text-decoration:line-through!important}
#hzr .cared07{display:block!important;margin:0 0 12px!important;padding:8px 12px!important;border-left:3px solid #6cc36c!important;background:#1c4137!important;color:#d6f1e0!important;border-radius:4px!important;font-size:var(--hzcv03a-b,16px)!important;line-height:1.3!important}
#hzr .cared07>small{display:block!important}
#hzr .shop-care.place07{grid-template-columns:minmax(0,1fr)!important}
#hzr .shop-care.place07>.shop-media{display:none!important}
#hzr .shop-care.place07 h2{margin:4px 0!important}
#hzr .shop-care .spots07{position:relative!important;display:block!important;height:318px!important;margin:8px 0 4px!important}
#hzr .shop-care .spots07>.spot07{position:absolute!important;width:31%!important;height:186px!important;min-height:0!important;margin:0!important;padding:8px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;text-align:center!important;border-radius:10px!important}
#hzr .shop-care .spots07>.spot07[data-slot="0"]{left:0!important;top:96px!important}
#hzr .shop-care .spots07>.spot07[data-slot="1"]{left:34.5%!important;top:0!important}
#hzr .shop-care .spots07>.spot07[data-slot="2"]{left:69%!important;top:96px!important}
#hzr .shop-care .spots07 .pic07{display:block!important;width:100%!important;height:112px!important;flex:none!important;border-radius:6px!important;overflow:hidden!important;font-size:0!important;line-height:0!important}
#hzr .shop-care .spots07 .pic07>svg{display:block!important;width:100%!important;height:100%!important}
#hzr .shop-care .spots07>.spot07.at07{border-color:#f6d79c!important;box-shadow:0 0 0 3px #f6d79c55,0 4px 0 #0c2022!important}
#hzr .shop-care .spots07>.pet07{position:absolute!important;width:112px!important;height:84px!important;left:calc(50% - 56px)!important;top:226px!important;pointer-events:none!important;z-index:3!important;transition:left .28s ease-out,top .28s ease-out!important;filter:drop-shadow(0 3px 0 rgba(0,0,0,.45))!important}
#hzr .shop-care .spots07[data-at="0"]>.pet07{left:calc(15.5% - 56px)!important;top:140px!important}
#hzr .shop-care .spots07[data-at="1"]>.pet07{left:calc(50% - 56px)!important;top:44px!important}
#hzr .shop-care .spots07[data-at="2"]>.pet07{left:calc(84.5% - 56px)!important;top:140px!important}
body[data-input="pad"] #hzr .shop-care .spots07>.spot07:is(.hzr-focus,:focus,:focus-visible):not(.at07){outline:none!important;background:#2a3142!important;border-color:rgba(255,255,255,.12)!important;box-shadow:0 6px 16px rgba(0,0,0,.22)!important}
body:is(.ts1,.ts2) #hzr .shop-care .spots07{height:262px!important}
body:is(.ts1,.ts2) #hzr .shop-care .spots07>.spot07{height:150px!important;padding:5px!important;gap:3px!important}
body:is(.ts1,.ts2) #hzr .shop-care .spots07>.spot07[data-slot="0"],body:is(.ts1,.ts2) #hzr .shop-care .spots07>.spot07[data-slot="2"]{top:78px!important}
body:is(.ts1,.ts2) #hzr .shop-care .spots07 .pic07{height:80px!important}
body:is(.ts1,.ts2) #hzr .shop-care .spots07>.pet07{width:92px!important;height:69px!important;left:calc(50% - 46px)!important;top:188px!important}
body:is(.ts1,.ts2) #hzr .shop-care .spots07[data-at="0"]>.pet07{left:calc(15.5% - 46px)!important;top:100px!important}
body:is(.ts1,.ts2) #hzr .shop-care .spots07[data-at="1"]>.pet07{left:calc(50% - 46px)!important;top:22px!important}
body:is(.ts1,.ts2) #hzr .shop-care .spots07[data-at="2"]>.pet07{left:calc(84.5% - 46px)!important;top:100px!important}
}`;

const anchors = [A_CARE, A_CARE_END].concat(EDITS.map(e => e[1]));

function patch(html, o) {
  /* the eighteen rows go as one block, from the opening line of the table to the line that closes it */
  const from = html.indexOf(A_CARE), to = html.indexOf(A_CARE_END, from);
  if (from < 0 || to < 0 || o.cnt(html, A_CARE) !== 1 || o.cnt(html, A_CARE_END) !== 1) throw new Error(ID + ": the care table is not where it was");
  const rows = CARE.map(r => " " + JSON.stringify(r)).join(",\n");
  html = html.slice(0, from) + A_CARE + "\n" + rows + "\n" + html.slice(to);
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.style(ID, CSS);
  o.early(ID, o.read("cv07_rt.js"));
  o.log.edits = EDITS.length + 1;
  o.log.rows = CARE.length;
  return html;
}

module.exports = { patch, anchors, MARK, CARE, PLACE_ROWS };
