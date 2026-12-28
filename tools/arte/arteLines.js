/* arteLines: words and family rules of the new layers. Fourth step of the arte chain (after arteUI, arteArt, arteLevel).
   1  One way of speaking per person, the one the rest of the game already uses: Emily, Andrés, Camilo, Jairo and Valentina say tú;
      Baye, Doña Rosa, Dra. Valencia, Padre Juan, Doña Lucía, Abuela Carmen and Celador Ríos say usted.
   2  Baye is a phone contact: no body on the map or in a room. Every route that points at him opens a call (runtime HZcall186).
   3  The rewritten town lines are the ones on screen (fx164d put its own over them), with English; Spanish and English fixes in the layers.
   Anchors through rep(): exactly once inside their own script. Refuses to apply twice. Exports patch(s). Usage: node tools/arte/arteLines.js in.html out.html */
const fs = require('fs');
const MARK = '<meta name="arteLines" content="applied">';
const Q = JSON.stringify;

/* ---------- town lines: [Spanish, English] ---------- */
const TOWN = {
  boone: [['¡Hola, mi amor! Qué bueno que saliste a caminar conmigo.', "Hi, love! I'm so glad you came out for a walk with me."],
    ['La ciudad parece tranquila, pero cada esquina tiene su historia.', 'The city looks quiet, but every corner has its story.'],
    ['Vamos a La Caseta. Quiero que conozcas este lugar como si fuera tuyo.', "Let's go to La Caseta. I want you to know this place as if it were yours."]],
  rivera: [['¿Qué más, mi llave? Hoy el monte está alborotado; esos bichos no dejan trabajar.', "What's up, buddy? The tall grass is wild today; those critters won't let anyone work."],
    ['Échame una mano con cinco peleas y después nos tomamos un tinto. Yo invito.', "Give me a hand with five fights and then we'll have a coffee. My treat."]],
  okafor: [['Buenas, muchacho. Emily me ha hablado de usted.', 'Hello, young man. Emily has told me about you.'],
    ['Cada edificio guarda un reto. No se trata de correr: entre, observe y salga más sabio.', "Every building holds a challenge. It isn't about rushing: go in, look closely and come out wiser."],
    ['Cuando tenga cuatro medallas, llámeme y me cuenta. Quiero ver de qué es capaz.', "When you have four medals, call me and tell me about it. I want to see what you're capable of."]],
  marsh: [['¡A la orden, mijo! Hoy tengo la cafetería llena y dos manos no me alcanzan.', "At your service, dear! The café is full today and two hands aren't enough."],
    ['Si me ayuda detrás del mostrador, le guardo algo recién hecho.', "If you help me behind the counter, I'll save you something freshly made."],
    ['Eso sí: aquí el cliente siempre tiene la razón... hasta que pide el café sin café.', 'Mind you, the customer is always right here... until he orders coffee without the coffee.']],
  hayes: [['No se castigue por equivocarse. A todos se nos escapa una palabra.', "Don't be hard on yourself over a mistake. A word slips away from all of us."],
    ['Lo importante es volver a encontrarla después de un rato, justo cuando parecía que se había ido.', 'What matters is finding it again after a while, just when it seemed to be gone.'],
    ['La memoria se fortalece con paciencia, no con regaños.', 'Memory gets stronger with patience, not with scolding.']],
  ruiz: [['En esta casa, la sobremesa importa tanto como la comida.', 'In this house, the talk after the meal matters as much as the food.'],
    ['Escuche primero. Pregunte con cariño. Y si le ofrecen más, no diga que no antes de probar.', "Listen first. Ask with warmth. And if they offer you more, don't say no before you taste it."],
    ['El respeto abre puertas; la calidez hace que lo inviten a quedarse.', 'Respect opens doors; warmth gets you invited to stay.']],
  tate: [['Los verbos parecen difíciles hasta que uno empieza a usarlos de verdad.', 'Verbs seem hard until you start using them for real.'],
    ['No quiero que recite una tabla: quiero que pueda contarme qué hizo ayer y qué piensa hacer mañana.', "I don't want you to recite a table: I want you to be able to tell me what you did yesterday and what you plan to do tomorrow."],
    ['Equivóquese conmigo. Para eso estamos aquí.', "Make your mistakes with me. That's what we're here for."]],
  bell: [['Mijo, no me venga con un sesenta diciendo que todo salió bien.', "Dear, don't come to me with a sixty saying it all went well."],
    ['Quiero que pueda conversar con la familia sin esconderse detrás de una traducción.', 'I want you to be able to talk with the family without hiding behind a translation.'],
    ['Haga las cosas con calma, pero hágalas bien. Yo sé que puede.', 'Take things calmly, but do them well. I know you can.']],
  vet: [['Por estos lados vas a oír «ajá», «mi llave» y «¿qué más?». No son adornos: así saludamos.', "Around here you'll hear «ajá», «mi llave» and «¿qué más?». They're not decoration: that's how we say hello."],
    ['Y acuérdate, sobrino: aquí, para hablarles a varios, decimos «ustedes». Siempre.', 'And remember, nephew: here, when we talk to several people, we say «ustedes». Always.'],
    ['Ven más seguido. Te voy enseñando cómo habla la gente de verdad.', "Come by more often. I'll teach you how people really talk."]],
  kennel: [['¡Hola! Estos animalitos necesitan un compañero y tú tienes cara de buena gente.', 'Hi! These little animals need a companion, and you look like a good person.'],
    ['Cada uno tiene su carácter. Rex es valiente; el gato, un interesado; y el ganso... bueno, el ganso es el ganso.', "Each one has a personality. Rex is brave; the cat only wants something from you; and the goose... well, the goose is the goose."],
    ['Acércate a tu mascota cuando quieras. Ella también tiene algo que decir.', 'Go up to your pet whenever you like. It has something to say too.']],
  cook: [['Buenas. En este edificio se trabaja en equipo y se habla claro.', 'Hello. In this building we work as a team and we speak plainly.'],
    ['Crecí en Cali. Allá aprendí que una buena conversación puede resolver lo que una orden no consigue.', 'I grew up in Cali. There I learned that a good conversation can solve what an order cannot.'],
    ['Cuando esté listo, hablamos. Y no me venga con miedo a equivocarse.', "When you're ready, we'll talk. And don't come to me afraid of making mistakes."]]
};
const CAMILO = [['Soy Camilo, el primo de Emily. Tú aprendes español y yo inglés. A ver quién llega más lejos.', "I'm Camilo, Emily's cousin. You're learning Spanish and I'm learning English. Let's see who gets further."],
  ['Bueno, hoy me ganaste. No te acostumbres.', "Well, you beat me today. Don't get used to it."],
  ['Vas mejorando, pero todavía te falta. ¡Ponte las pilas!', "You're getting better, but you still have a way to go. Get to it!"]];
/* what a neighbour says when an errand is done: [tú, usted, English]; the last one also has Emily's own [Spanish, English] */
const DONE = [['¡Eso era! Me contaron que ya lo hiciste. Gracias por echarme una mano.', '¡Eso era! Me contaron que ya lo hizo. Gracias por echarme una mano.', "That was it! They told me you already did it. Thanks for giving me a hand."],
  ['¡Qué buena noticia! Cumpliste lo que te pedí. Te lo agradezco de corazón.', '¡Qué buena noticia! Cumplió lo que le pedí. Se lo agradezco de corazón.', 'What good news! You did what I asked. Thank you from the heart.'],
  ['Así me gusta. Cuando uno cumple su palabra, se gana el respeto.', 'Así me gusta. Cuando uno cumple su palabra, se gana el respeto.', "That's what I like. When you keep your word, you earn respect.",
    'Gracias, amor. Yo sabía que podía contar contigo.', 'Thank you, love. I knew I could count on you.']];
/* Baye when the family's trust grows: he keeps his usted */
const BAYE = [['Mijo, déjese de tanto «señor». Dígame Baye, no más.', 'Son, enough with the "sir". Just call me Baye.'],
  ['Usted ya es uno más de la familia. Bienvenido, mijo.', "You're one of the family now. Welcome, son."]];
/* the neighbours' errands: what to do, in both languages */
const ERRAND = {
  q1: ['hay que ganarle a El Eco en La Caseta', 'beat El Eco at La Caseta'], q2: ['hay que ganar cinco peleas en el monte', 'win five fights in the tall grass'],
  q3: ['hay que ganar cuatro medallas', 'win four medals'], q4: ['hay que hacer 400 puntos en un turno de La Cafetería', 'score 400 points in one shift at La Cafetería'],
  q5: ['hay que repasar diez ecos en El Café', 'clear ten echoes at El Café'], q6: ['hay que acertar ocho de diez en una ronda de La Sobremesa', 'get eight out of ten right in one round at La Sobremesa'],
  q7: ['hay que poner cinco secuencias en orden', 'put five sequences in order'], q9: ['hay que sacar 90 o más en El Examen', 'score 90 or more on El Examen'],
  q11: ['hay que adoptar una mascota en La Tienda', 'adopt a pet at La Tienda']
};
const GOODS = { coffee: ['tinto', 'tintos', 'coffee', 'coffees'], mre: ['arepa', 'arepas', 'arepa', 'arepas'], intel: ['pista', 'pistas', 'hint', 'hints'], hook: ['truco', 'trucos', 'memory trick', 'memory tricks'], wingman: ['llamada a Xolo', 'llamadas a Xolo', 'call to Xolo', 'calls to Xolo'] };
/* other map lines this step rewrites, for the English lookup */
const EXTRA = {
  '¡Amor! Don Rafael, el vecino, nos invitó a almorzar. Mi mamá también va. ¿Vamos? A ellos háblales de usted.': 'Love! Don Rafael, the neighbor, invited us to lunch. My mom is going too. Shall we go? Use usted with them.',
  '¡Qué gusto oírlo, mijo! ¿Cómo me le va?': 'So good to hear you, son! How are you doing?',
  'Mijo, ya hablé con Jairo y le va a prestar la bici. Pero no me lea el correo de los vecinos, ¿oyó?': "Son, I talked to Jairo and he's going to lend you the bike. But don't read the neighbors' mail, you hear?",
  'Buenas. ¿Listo?': 'Hello. Ready?', 'Buenas. ¿Cómo va el español?': "Hello. How's the Spanish going?", 'Buenas. ¿Qué me cuenta hoy?': "Hello. What's new today?",
  '¡Muy bien hecho!': 'Very well done!', 'Bien. Eso ya es suyo.': "Good. That one's yours now."
};
const lit = a => '[' + a.map(x => Q(x[0])).join(',') + ']';
const pairs = a => '[' + a.map(x => '[' + Q(x[0]) + ',' + Q(x[1]) + ']').join(',\n  ') + ']';

/* ---------- main script and older scripts: [anchor, replacement] ---------- */
const MAIN = [
  ['["¡Hola, mi amor! Qué bueno que salió a caminar conmigo.","La ciudad parece tranquila, pero cada esquina tiene su historia.","Vamos a La Escuelita. Quiero que conozca este lugar como si fuera suyo."]', lit(TOWN.boone)],
  ['["¡Qué más, mi llave! Hoy el potrero está alborotado; esos bichos no dejan trabajar.","Écheme una mano con cinco encuentros y después nos tomamos un tinto. Yo invito."]', lit(TOWN.rivera)],
  ['"Cuando tenga cuatro medallas, venga a buscarme. Quiero ver de qué está hecho."', Q(TOWN.okafor[2][0])],
  ['"Mijo, no me venga con un sesenta y diciendo que todo salió bien.","Quiero que llegue a Cartagena y pueda conversar con la familia sin esconderse detrás de una traducción."', Q(TOWN.bell[0][0]) + ',' + Q(TOWN.bell[1][0])],
  ['"Soy Camilo, el primo de Emily. Usted aprende español y yo inglés. A ver quién llega más lejos."', Q(CAMILO[0][0])],
  ['"Bueno, hoy me ganó. No se acostumbre.":"Va mejorando, pero todavía le falta. ¡Póngase las pilas!"', Q(CAMILO[1][0]) + ':' + Q(CAMILO[2][0])],
  ['["Por estos lados va a oír «ajá», «mi llave» y «¿qué más?». No son adornos: así saludamos.","Y acuérdese, sobrino: en Colombia decimos «ustedes». El «vosotros» déjeselo a los españoles.","Venga más seguido. Le voy enseñando cómo habla la gente de verdad."]', lit(TOWN.vet)],
  ['["¡Hola! Estos animalitos necesitan un compañero y usted tiene cara de buena gente.","Cada uno tiene su carácter. Rex es valiente; el gato, un interesado; y el ganso... bueno, el ganso es el ganso.","Acérquese a su compañero cuando quiera. También tienen algo que decir."]', lit(TOWN.kennel)],
  ['"Atención, soldado. En esta base se trabaja en equipo y se habla claro."', Q(TOWN.cook[0][0])],
  /* lesson openers */
  ['["Amor, a ver si todavía se acuerda de esta...","Te voy a poner una difícil, mi vida.","Oiga, esto lo hablamos el otro día. No me diga que se le olvidó.","Una más, amor. Despacito, que no hay afán."]',
    '["Amor, a ver si todavía te acuerdas de esta...","Te voy a poner una difícil, mi vida.","Oye, esto lo hablamos el otro día. No me digas que se te olvidó.","Una más, amor. Despacito, que no hay afán."]'],
  ['["A ver, mi llave, resuélvame esta.","Pilas, socio. Esta sí sale en la calle.","Le tengo una preguntica. No se me vaya a varar.","Usted que anda aprendiendo, écheme una mano con esta."]',
    '["A ver, mi llave, resuélveme esta.","Pilas, mi llave. Esta sí sale en la calle.","Te tengo una preguntica. No te me vayas a varar.","Tú que andas aprendiendo, échame una mano con esta."]'],
  ['"Esta expresión le puede servir cuando venga a la casa."', '"Esta expresión le puede servir la próxima vez que hablemos."'],
  ['["A ver, gringo. ¿Esta sí se la sabe?","No se confíe, que yo también estoy estudiando.","Si la saca, se la concedo. Si no, mañana le pregunto otra vez.","Vamos, que no pienso dejarle ganar tan fácil."]',
    '["A ver, primo. ¿Esta sí te la sabes?","No te confíes, que yo también estoy estudiando.","Si la sacas, te la concedo. Si no, mañana te pregunto otra vez.","Vamos, que no pienso dejarte ganar tan fácil."]'],
  ['"No me venga con español de libro. Dígamelo como habla la gente."', '"No me vengas con español de libro. Dímelo como habla la gente."'],
  ['"Ajá, sobrino. ¿Cómo diría eso por estos lados?","Oiga, esta sí la usa uno en la calle."', '"Ajá, sobrino. ¿Cómo dirías eso por estos lados?","Oye, esta sí la usa uno en la calle."'],
  ['"Los perritos ya se saben esta palabra. ¿Y usted?"', '"Los perritos ya se saben esta palabra. ¿Y tú?"'],
  ['["Atento. Una pregunta rápida, soldado.","No todo se resuelve con fuerza. A veces toca encontrar la palabra.","Respire, escuche y responda. Sin afán.","Última por ahora. Después seguimos con la misión."]',
    '["Buenas. Una pregunta rápida.","No todo se resuelve con fuerza. A veces toca encontrar la palabra.","Respire, escuche y responda. Sin afán.","Última por ahora. Después sigo con la ronda."]'],
  ['const voice=voices[n.id]||["A ver, ¿se acuerda de esta?","Vamos con otra, sin afán.","Esta le puede servir por aquí."];',
    'const tu=/^(boone|rivera|vega|vet|kennel)$/.test(n.id),voice=voices[n.id]||["A ver, ¿se acuerda de esta?","Vamos con otra, sin afán.","Esta le puede servir por aquí."];'],
  [':"Escuche bien esta expresión.";', ':tu?"Escucha bien esta expresión.":"Escuche bien esta expresión.";'],
  ['?"No se preocupe por haberla olvidado. Lo importante es volver a encontrarla.":"Piense un momento antes de seguir. Intente decirlo en voz alta.";',
    '?(tu?"No te preocupes por haberla olvidado. Lo importante es volver a encontrarla.":"No se preocupe por haberla olvidado. Lo importante es volver a encontrarla."):tu?"Piensa un momento antes de seguir. Intenta decirlo en voz alta.":"Piense un momento antes de seguir. Intente decirlo en voz alta.";'],
  ['"». La próxima vez quiero que le salga sin tener que traducirla."', '"». La próxima vez quiero que "+(tu?"te":"le")+" salga sin tener que traducirla."'],
  /* errands: one form of address per person, the task in Spanish, English below */
  ['lines.push({who:n.n,t:pick(["¡Eso era! Me contaron que ya lo hizo. Gracias por echarme una mano.","¡Qué buena noticia! Cumplió lo que le pedí. Se lo agradezco de corazón.","Así me gusta. Cuando uno cumple su palabra, se gana el respeto."])});', 'lines.push({who:n.n,t:HZerrand186(n,q,true)});'],
  ['lines.push({who:n.n,t:"Oiga, tengo algo pendiente y usted me puede ayudar: "+q.t+". "+q.d+" Si lo consigue, le tengo guardado "+q.item[1]+" "+ITEMDEF[q.item[0]].n+" y algo de plata: $"+q.cash+"."});', 'lines.push({who:n.n,t:HZerrand186(n,q,false)});'],
  /* Baye: reached by phone */
  ['!deployedToday().includes(id));const list=[];', '!deployedToday().includes(id)&&id!=="okafor");const list=[];'],
  ['${!npcHere(n)?"Out of town today"', '${n.id==="okafor"?"Por teléfono · By phone":!npcHere(n)?"Out of town today"'],
  ['<button class="btn sm" data-find="${n.id}">Find</button>', '<button class="btn sm" data-find="${n.id}">${n.id==="okafor"?"Llamar":"Find"}</button>'],
  ['b.onclick=()=>{const n=NPCS.find(x=>x.id===b.dataset.find);setNav({npc:n.id},"Visit "+n.n);', 'b.onclick=()=>{const n=NPCS.find(x=>x.id===b.dataset.find);if(n.id==="okafor")return HZcall186.open();setNav({npc:n.id},"Visit "+n.n);'],
  ['"Baye and Tío Jairo start arguing about politics at dinner, and both look at you."', '"At dinner, Baye (on a video call) and Tío Jairo start arguing about politics, and both look at you."'],
  ['+1 por pasar a saludar hoy', '+1 por saludar hoy'], ['+1 for stopping by today', '+1 for saying hello today'],
  ['Pasa a saludar cada día y la amistad crece. · Stop by every day and the friendship grows.', 'Saluda cada día y la amistad crece. · Say hello every day and the friendship grows.'],
  ['"Invítale un tinto ($15, +1 corazón)<span class=\'en154\'>Buy them a coffee</span>"', '(n.id==="okafor"?"Tomarse un tinto por videollamada ($15, +1 corazón)<span class=\'en154\'>Have a coffee together on a video call</span>":"Invítale un tinto ($15, +1 corazón)<span class=\'en154\'>Buy them a coffee</span>")'],
  ['d:"Baye\'s ride. Almost twice as fast."', 'd:"The golf club\'s old one. Almost twice as fast."'],
  ['[25,"Baye","Mijo, ya puedes tutearme. Dime Baye, no más."', '[25,"📱 Baye, por videollamada",' + Q(BAYE[0][0])], ['[100,"Baye","Ya eres uno más de la familia. Bienvenido a la casa."', '[100,"📱 Baye, por videollamada",' + Q(BAYE[1][0])],
  ['"Mijo, ya puedes tutearme. Dime Baye, no más.":"Son, you can use tú with me now. Just call me Baye."', Q(BAYE[0][0]) + ':' + Q(BAYE[0][1])], ['"Ya eres uno más de la familia. Bienvenido a la casa.":"You\'re one of the family now. Welcome home."', Q(BAYE[1][0]) + ':' + Q(BAYE[1][1])],
  ['"📺 Baye en la terraza"', '"📱 Baye te llama"'],
  ['["Baye está en el mercado de Bazurto.","Baye is at Bazurto market.","¿Baye está en el mercado de Bazurto?",["¿Baye es en el mercado de Bazurto?","¿Baye estás en el mercado de Bazurto?"],"¿Dónde está Baye?",["¿Adónde está Baye?","¿Cuál está Baye?"]',
    '["Andrés está en el mercado de Bazurto.","Andrés is at Bazurto market.","¿Andrés está en el mercado de Bazurto?",["¿Andrés es en el mercado de Bazurto?","¿Andrés estás en el mercado de Bazurto?"],"¿Dónde está Andrés?",["¿Adónde está Andrés?","¿Cuál está Andrés?"]'],
  ['who:"Baye",es:"Mijo, le presto la bici. Pero no me lea el correo de los vecinos, ¿oyó?",en:"Son, I\'ll lend you the bike. But don\'t read the neighbors\' mail, you hear?"',
    'who:"Baye",es:"Mijo, ya hablé con Jairo y le va a prestar la bici. Pero no me lea el correo de los vecinos, ¿oyó?",en:"Son, I talked to Jairo and he\'s going to lend you the bike. But don\'t read the neighbors\' mail, you hear?"'],
  ['p2:["Ahora le toca a Baye. ¡Prepárese, que él pregunta de todo!","Now it\'s Baye\'s turn. Get ready, he asks about everything!"]', 'p2:["Ahora le toca a Baye, por videollamada. ¡Prepárese, que él pregunta de todo!","Now it\'s Baye\'s turn, on a video call. Get ready, he asks about everything!"]'],
  ['t:"¡Amor! Mis papás nos invitaron a almorzar. ¿Vamos? Remember: usted with my parents."', 't:"¡Amor! Don Rafael, el vecino, nos invitó a almorzar. Mi mamá también va. ¿Vamos? A ellos háblales de usted."'],
  ['"Siga, mijo, siga. ¿Cómo me le va?"],c:', '"¡Qué gusto oírlo, mijo! ¿Cómo me le va?"],c:'],
  ['okafor:["Buenas, mijo. Siéntate, que el tinto está recién hecho.","Hi, son. Sit down, the coffee is fresh."]', 'okafor:["Buenas, mijo. Me alegra que llame. ¿Cómo va todo?","Hello, son. I\'m glad you called. How\'s everything?"]'],
  /* the watchman talks like a neighbour, not like a base */
  ['g:[["¡Firme! Buenos días.","Attention! Good morning."],"¡Firme! Buenos días. ¿Listo?","Buenos días. Reporte: ¿cómo va el español?","¡Firme! A ver, reporte en español."],c:["¡Misión cumplida, soldado!","¡Así se hace!","Bien. Objetivo asegurado."]',
    'g:[["Buenas.","Hello."],"Buenas. ¿Listo?","Buenas. ¿Cómo va el español?","Buenas. ¿Qué me cuenta hoy?"],c:["¡Muy bien hecho!","¡Así se hace!","Bien. Eso ya es suyo."]'],
  ['cook:"Tu sargento · Your sergeant"', 'cook:"Celador del edificio · Building watchman"'], ['brooks:"Oficial de la base · Officer at the base"', 'brooks:"Ingeniero de sistemas · Systems engineer"'],
  /* fx164d: Camilo's three lines */
  ['return [gl164d("Soy primo de Emily. Yo aprendo inglés mientras tú aprendes español. Hoy saqué "+rv+" % en mi examen.","I\'m Emily\'s cousin, learning English while you learn Spanish. I got "+rv+"% on my test today."),', 'return [gl164d(' + Q(CAMILO[0][0]) + ',' + Q(CAMILO[0][1]) + '),'],
  ['gl164d("Yo practico todos los días. Mañana voy por el "+nx+" %. ¡Dale, que tú me alcanzas!","I practice every day. Tomorrow I\'m going for "+nx+"%. Come on, you can catch me!"),', 'gl164d("Hoy saqué "+rv+" % en el examen. No está mal, ¿no? Mañana pienso subir.","I got "+rv+"% on the exam today. Not bad, right? Tomorrow I plan to do better."),'],
  ['gl164d("¡Eche, hoy sí me ganaste, primo! Mañana te la cobro.","You got me today, cousin. Rematch tomorrow.")', 'gl164d(' + Q(CAMILO[1][0]) + ',' + Q(CAMILO[1][1]) + ')'],
  ['gl164d("Vas en "+rd+" %. Yo voy un poquito adelante, pero vamos juntos.","You\'re at "+rd+"%. I\'m a bit ahead, but we\'re in this together.")', 'gl164d(' + Q(CAMILO[2][0]) + ',' + Q(CAMILO[2][1]) + ')']
];
/* greetings: right at any hour, in the words the coast uses; the English lookup follows */
const GREET = [
  ['"¿Qué hubo, llave? ¿Todo bien o qué?","¡Ajá, mi llave! ¿Qué es la vaina hoy?"]', '"¿Qué hubo, llave? ¿Todo bien o qué?","¡Ajá, mi llave! ¿Cómo va la vaina hoy?"]'],
  ['["Buenas, mijo.","Good afternoon, son."]', '["Buenas, mijo.","Hello, son."]'],
  ['g:[["Buenos días.","Good morning."],"Buenos días. ¿Cómo se siente?","Buenos días. ¿Cómo se siente hoy?","Buenas, buenas. ¿Cómo amaneció hoy?"]', 'g:[["Buenas.","Hello."],"Buenas. ¿Cómo se siente?","Buenas. ¿Cómo se siente hoy?","Buenas, buenas. ¿Cómo ha seguido?"]'],
  ['g:[["La paz, hijo.","Peace be with you, son."],"La paz, hijo. ¿Cómo está?",', 'g:[["La paz del Señor, hijo.","The Lord\'s peace, son."],"La paz del Señor, hijo. ¿Cómo está?",'],
  ['g:[["¡Buenos días! ¿Listo?","Good morning! Ready?"],"¡Buenos días! ¿Listo para hoy?","¡Buenos días! ¿Qué aprendió ayer?",', 'g:[["¡Buenas! ¿Listo?","Hello! Ready?"],"¡Buenas! ¿Listo para hoy?","¡Buenas! ¿Qué aprendió ayer?",'],
  ['"¡Ay, mijo! ¿Ya comió? Siéntese, pues.","', '"¡Ay, mijo! ¿Ya comió? Venga, siéntese.","'],
  ['"¡Ajá, primo! ¿Qué es lo que es?"]', '"¡Ajá, primo! ¿Y entonces?"]'],
  ['"¡Ajá, sobrino! Siéntate que te voy a ganar."]', '"¡Ajá, sobrino! Siéntate, que te voy a ganar."]'],
  ['return "Lo vi practicando esas situaciones. Muy bien hecho, mijo."', 'return "Lo vi practicando su español. ¡Muy bien, mijo!"'],
  ['return "Ya le va agarrando el tiro al taxi. ¡Bien ahí!"', 'return "Ya le va cogiendo el tiro al taxi. ¡Eso es!"'],
  ['"¡Ajá, mi llave! ¿Qué es la vaina hoy?": "Hey, buddy! What\'s going on today?"', '"¡Ajá, mi llave! ¿Cómo va la vaina hoy?": "Hey, buddy! How\'s it going today?"'],
  ['"Buenas, mijo.": "Good afternoon, son."', '"Buenas, mijo.": "Hello, son."'],
  ['"Buenos días.": "Good morning."', '"Buenas.": "Hello."'],
  ['"Buenos días. ¿Cómo se siente?": "Good morning. How do you feel?"', '"Buenas. ¿Cómo se siente?": "Hello. How do you feel?"'],
  ['"Buenos días. ¿Cómo se siente hoy?": "Good morning. How do you feel today?"', '"Buenas. ¿Cómo se siente hoy?": "Hello. How do you feel today?"'],
  ['"Buenas, buenas. ¿Cómo amaneció hoy?": "Hello, hello. How are you this morning?"', '"Buenas, buenas. ¿Cómo ha seguido?": "Hello, hello. How have you been feeling?"'],
  ['"La paz, hijo.": "Peace be with you, son."', '"La paz del Señor, hijo.": "The Lord\'s peace, son."'],
  ['"La paz, hijo. ¿Cómo está?": "Peace be with you, son. How are you?"', '"La paz del Señor, hijo. ¿Cómo está?": "The Lord\'s peace, son. How are you?"'],
  ['"¡Buenos días! ¿Listo?": "Good morning! Ready?"', '"¡Buenas! ¿Listo?": "Hello! Ready?"'],
  ['"¡Buenos días! ¿Listo para hoy?": "Good morning! Ready for today?"', '"¡Buenas! ¿Listo para hoy?": "Hello! Ready for today?"'],
  ['"¡Buenos días! ¿Qué aprendió ayer?": "Good morning! What did you learn yesterday?"', '"¡Buenas! ¿Qué aprendió ayer?": "Hello! What did you learn yesterday?"'],
  ['"¡Ay, mijo! ¿Ya comió? Siéntese, pues.": "Oh, dear! Have you eaten? Sit down, then."', '"¡Ay, mijo! ¿Ya comió? Venga, siéntese.": "Oh, dear! Have you eaten? Come, sit down."'],
  ['"¡Ajá, primo! ¿Qué es lo que es?": "Hey, cousin! What\'s the word?"', '"¡Ajá, primo! ¿Y entonces?": "Hey, cousin! So, what\'s up?"'],
  ['"¡Sobrino! ¿Qué más? ¿Jugamos una?": "Nephew! What\'s up? Shall we play one?"', '"¡Sobrino! ¿Qué más? ¿Jugamos una?": "Nephew! What\'s up? Shall we play a round?"'],
  ['"¡Ajá, sobrino! Siéntate que te voy a ganar.": "Hey, nephew! Sit down, I\'m going to beat you."', '"¡Ajá, sobrino! Siéntate, que te voy a ganar.": "Hey, nephew! Sit down, I\'m going to beat you."'],
  ['"Lo vi practicando esas situaciones. Muy bien hecho, mijo.": "I saw you practicing those situations. Very well done, dear."', '"Lo vi practicando su español. ¡Muy bien, mijo!": "I saw you practicing your Spanish. Very good, dear!"'],
  ['"Ya le va agarrando el tiro al taxi. ¡Bien ahí!": "You\'re getting the hang of the taxi. Nice one!"', '"Ya le va cogiendo el tiro al taxi. ¡Eso es!": "You\'re getting the hang of the taxi. That\'s it!"'],
  /* before the first words: usted or tú, by person */
  ['["¡Ajá, mijo! ¿Qué más? Escucha un cuento o juega una escena y te enseño palabras nuevas.","Listen to a story or play a scene and I\'ll teach you new words."]', '["¡Ajá! ¿Qué más? Escucha un cuento o juega una escena y te enseño palabras nuevas.","Hey! What\'s up? Listen to a story or play a scene and I\'ll teach you new words.","¡Ajá! ¿Qué más? Escuche un cuento o juegue una escena y le enseño palabras nuevas."]'],
  ['if(has164d(DLGX164d,t0.trim())){t=DLGX164d[t0.trim()][0];en=DLGX164d[t0.trim()][1]}', 'if(has164d(DLGX164d,t0.trim())){var x0=DLGX164d[t0.trim()],p0=x0[2]&&(gget164d("NPCS")||[]).find(function(n){return n.n===l.who});t=p0&&/^(lee|brooks|shah|rollins|walsh|cole|ortiz|grant|hale)$/.test(p0.id)?x0[2]:x0[0];en=x0[1]}']
];
/* fx164d's table of town lines, from Emily to Celador Ríos */
const TABLE = [' boone:[["¡Hola, mi amor! Camina con la cruceta.', ' lee:[["¡Ay, mijo! Está flaquito. ¿Ya comió?"', () => Object.keys(TOWN).map(k => ' ' + k + ':' + pairs(TOWN[k])).join(',\n') + ',\n'];

/* ---------- Barrio ---------- */
/* what each neighbour answers in the Barrio scenes, in English */
const REPLY = [
  ['La encontré cerca del café, donde venden el tinto. Pregúntale a Rosa.', 'I found it near the café, where they sell coffee. Ask Rosa.'],
  ['Todavía no. La encontré al lado del café; pregúntale a Rosa.', 'Not yet. I found it next to the café; ask Rosa.'],
  ['Sí, esta mañana. Ahora toca averiguar de quién es.', 'Yes, this morning. Now we have to find out whose it is.'],
  ['Al otro lado de la plaza. Tiene puesta una camisa gris; seguro lo reconoce.', "On the other side of the square. He's wearing a gray shirt; you'll recognize him."],
  ['Como a las ocho. Ahora está al otro lado de la plaza. Pregúntele a él.', "Around eight. He's on the other side of the square now. Ask him."],
  ['No, mijo. De pronto Jairo sabe.', 'No, dear. Maybe Jairo knows.'],
  ['Eso, sobrino. Y no te me pierdas por ahí.', "That's it, nephew. And don't get lost out there."],
  ['No hace falta. Llévale solo la carta a Carmen, por favor.', 'No need. Just take Carmen the letter, please.'],
  ['Todavía no le he dicho nada. Mejor se la llevas tú.', "I haven't told her anything yet. Better if you take it to her."],
  ['Gracias, mijo. Pregúntele a Lucía; ella conoce esas historias.', 'Thank you, dear. Ask Lucía; she knows those stories.'],
  ['Esta mañana. Vaya a buscar a Lucía; ella puede ayudarnos.', 'This morning. Go find Lucía; she can help us.'],
  ['Ella está lejos. Lo que se perdió fue su nombre en el papel.', "She's far away. What got lost was her name on the paper."],
  ['Le dicen El Olvido. Baye sabe más de él. Llámelo.', 'They call it El Olvido, the Forgetting. Baye knows more about it. Call him.'],
  ['No, solo esta página. Me intriga ese dibujo.', 'No, just this page. That drawing intrigues me.'],
  ['Todavía no. Llámelo y mándele la foto, por favor.', 'Not yet. Call him and send him the photo, please.'],
  ['Desde aquí no lo veo, pero lo oigo. No le dé la espalda.', "I can't see it from here, but I can hear it. Don't turn your back on it."],
  ['No lo sé, pero creo que ya lo descubrió. Prepárese.', "I don't know, but I think it has spotted you. Get ready."],
  ['Puede ser. Observe bien antes de acercarse.', 'It could be. Look carefully before you get closer.'],
  ['Un tinto sin azúcar, según él. Fue Camilo; hable con él.', 'A black coffee with no sugar, according to him. It was Camilo; talk to him.'],
  ['No sabemos si alguien se robó algo, mijo. Pregunte primero.', "We don't know that anyone stole anything, dear. Ask first."],
  ['Sí, pero de pronto le cobraron de más. Pregúntele a Camilo qué pidió.', 'Yes, but maybe he was overcharged. Ask Camilo what he ordered.'],
  ['Exacto. Y el papel tenía una mancha oscura en la esquina.', 'Exactly. And the paper had a dark stain in the corner.'],
  ['No, solo uno.', 'No, just one.'],
  ['Sí. El papel tenía una mancha oscura. Andrés estaba cerca.', 'Yes. The paper had a dark stain. Andrés was nearby.'],
  ['¡De una! Ojo con esa cosa; parece que no le gusta que la sigan.', "Right on! Watch out for that thing; it doesn't seem to like being followed."],
  ['Hace apenas un rato. Si salimos ahora, la alcanzamos.', "Just a little while ago. If we leave now, we'll catch it."],
  ['Para el monte. Ven, vamos juntos.', "Toward the tall grass. Come on, let's go together."],
  ['Así, tranquilo. Ya te está oliendo la mano.', "That's it, easy. He's already sniffing your hand."],
  ['No, no; eso lo va a asustar más.', 'No, no; that will scare him more.'],
  ['Sí. Acércate despacio y deja que te huela la mano.', 'Yes. Approach slowly and let him smell your hand.'],
  ['Eso es. Que no coma mucho de un solo golpe.', "That's right. Don't let him eat too much at once."],
  ['Sí. También necesita agua y comida. Avísele a Carmen.', 'Yes. He also needs water and food. Let Carmen know.'],
  ['No hace falta, está estable. Con agua y comida estará mejor.', "No need, he's stable. With water and food he'll feel better."],
  ['Dios lo bendiga, mijo. Llévese esto; le puede servir.', 'God bless you, dear. Take this with you; it may come in handy.'],
  ['Todavía no. Llevémoslo a su casa. Tome, por haberlo cuidado.', "Not yet. Let's take him home. Here, for looking after him."],
  ['Ay, mijo, pero su dueño debe estar buscándolo.', 'Oh, dear, but his owner must be looking for him.'],
  ['Con paciencia. Empiece por saludarla y escucharla.', 'With patience. Start by greeting her and listening to her.'],
  ['Desde hace años. Escúchela con calma. Carmen puede enseñarle cómo.', 'For years. Listen to her calmly. Carmen can show you how.'],
  ['Claro, pero primero es mejor escucharla a ella.', "Of course, but first it's better to listen to her."],
  ['¡Eso mismo! Así preguntaba mi mamá.', "Exactly! That's how my mom used to ask."],
  ['Eso pregunta la hora. Quiero saber cómo les fue.', 'That asks the time. I want to know how things went for them.'],
  ['Pero si apenas van a llegar, mijo. Mejor les pregunto cómo les fue.', "But they haven't even arrived yet, dear. I'd rather ask how it went."],
  ['Y ellos tienen muchas ganas de hablar contigo, amor.', 'And they really want to talk with you, love.'],
  ['Poco a poco. Lo importante es que puedas hablar con la familia.', 'Little by little. What matters is that you can talk with the family.'],
  ['El examen está bien, amor, pero no es lo único.', "The exam is fine, love, but it isn't the only thing."],
  ['Bien. Recuerde: no todos los golpes son iguales. Observe antes de actuar.', 'Good. Remember: not all hits are the same. Look before you act.'],
  ['No hace falta. Usted ya sabe cómo. Yo me quedo en la línea.', "No need. You already know how. I'll stay on the line."],
  ['Casi. En las fotos faltan los nombres de las últimas páginas.', 'Almost. The names on the last pages are missing in the photos.'],
  ['Venga, mijo, siéntese aquí. Le voy a contar una historia.', "Come, dear, sit here. I'm going to tell you a story."],
  ['Hoy mismo. Ay, mijo, qué alegría tener los nombres de vuelta.', 'This very day. Oh, dear, what a joy to have the names back.'],
  ['Ojalá, mijo. Primero quiero escribirle.', 'I hope so, dear. First I want to write to her.'],
  ['¡Eso, mi vida! Vamos a casa.', "That's it, my love! Let's go home."],
  ['Claro, amor. Nos ganamos un descanso. Mañana seguimos.', "Of course, love. We earned a rest. We'll continue tomorrow."],
  ['Esta historia sí. Todavía hay mucho por descubrir.', "This story, yes. There's still a lot to discover."]
];
const SUMMARY = [
  ['arrival', 'Emily found a letter in which the name of the recipient has vanished. Start with the people who know the neighborhood.', 'Emily encontró una carta en la que desapareció el nombre del destinatario. Empieza por la gente que conoce el barrio.'],
  ['names', 'The letter leads to a notebook. The missing names are no accident.', 'La carta lleva a un cuaderno. Los nombres que faltan no se borraron por accidente.'],
  ['market', "A false order appeared at Rosa's counter. Follow the trail through the barrio without blaming the wrong person.", 'En el mostrador de Rosa apareció un pedido falso. Sigue el rastro por el barrio sin culpar a quien no es.'],
  ['kindness', 'Valentina is caring for a frightened animal. A forgotten word has a very real consequence.', 'Valentina cuida a un animalito asustado. Una palabra olvidada puede traer problemas de verdad.'],
  ['church', 'Someone has forgotten a familiar greeting. Listen carefully and bring the neighborhood together.', 'Alguien olvidó un saludo de toda la vida. Escucha con atención y vuelve a unir al barrio.'],
  ['final', 'Baye has identified the source of the missing names. One last confrontation stands between the barrio and its memories.', 'Baye descubrió quién esconde los nombres. Falta un último enfrentamiento para que el barrio recupere sus recuerdos.']
];
/* quiz options in Spanish: [line, old goal, new goal, old options, new options] */
const DUEL = [
  ['¿Dónde está la carta?', 'Choose the meaning.', 'Choose the reply that fits.', ['Where is the letter?', 'How much is the letter?', 'Who wrote the letter?'], ['En el bolsillo de Emily.', 'Cuesta dos mil pesos.', 'La escribió mi prima.']],
  ['No se preocupe.', 'What is the speaker doing?', 'When would you say this?', ['Reassuring someone', 'Asking for payment', 'Giving directions'], ['Cuando alguien está nervioso.', 'Cuando alguien va a pagar.', 'Cuando alguien busca una calle.']],
  ['¿Me ayuda?', '', '', ['Claro, ¿qué necesita?', 'No sé cuánto cuesta.', 'Buenas noches, mañana.'], ['Claro, ¿qué necesita?', 'No sé cuánto cuesta.', 'Buenas noches, hasta mañana.']],
  ['El recibo está debajo de la taza.', 'Where should you look?', 'What should you do?', ['Under the cup', 'Behind the door', 'Outside the shop'], ['Levantar el café.', 'Mirar detrás de la puerta.', 'Salir de la tienda.']],
  ['Pedí un tinto sin azúcar.', 'Choose the order.', 'Choose what they should bring.', ['Black coffee, no sugar', 'Coffee with sugar', 'Two arepas'], ['Un café negro, nada dulce.', 'Un café bien dulce.', 'Dos arepas con queso.']],
  ['Vamos juntos.', 'Choose the meaning.', 'Choose the line that means the same.', ["Let's go together", 'Stay here alone', 'We were there yesterday'], ['Yo voy contigo.', 'Quédate aquí solo.', 'Ayer estuvimos allá.']],
  ['Necesita agua y comida.', 'What should you bring?', '', ['Water and food', 'A new shirt', 'A notebook'], ['Algo de tomar y algo de comer.', 'Una camisa nueva.', 'Un cuaderno.']],
  ['¿Cómo les fue?', 'What is being asked?', 'Choose the reply that fits.', ['How things went', 'Where someone lives', 'What time it is'], ['Todo salió muy bien, gracias.', 'Vivimos en el centro.', 'Son las tres de la tarde.']],
  ['Quiero seguir aprendiendo.', 'Choose the intention.', 'Choose the line that means the same.', ['Keep learning', 'Stop learning', 'Forget everything'], ['Todavía no quiero parar.', 'Ya no voy a estudiar más.', 'Se me olvidó todo.']],
  ['Estoy listo.', 'Choose the meaning.', 'Choose the line that goes with it.', ["I'm ready", "I'm lost", "I'm tired"], ['Ya podemos empezar.', 'No sé dónde estoy.', 'Tengo mucho sueño.']],
  ['Me alegra que pueda escribirle.', 'What emotion is expressed?', 'How does the speaker feel?', ['Happiness', 'Anger', 'Confusion'], ['Contento', 'Bravo', 'Confundido']]
];
const HZR = [
  /* wording */
  ['"Al otro lado de la plaza. Lleva una camisa gris; seguro que lo reconoce."', Q(REPLY[3][0])], ['"No, mijo. Jairo puede saber."', Q(REPLY[5][0])],
  ['"¿Carmen sabe que la perdimos?"', '"¿Carmen sabe que se perdió?"'], ['"Does Carmen know we lost it?"', '"Does Carmen know it got lost?"'],
  ['"¿Quién robó las arepas?"', '"¿Quién se robó las arepas?"'], ['"No sabemos si alguien robó nada, mijo. Pregunte primero."', Q(REPLY[19][0])],
  ['"¿Ya pagó la cuenta?"', '"¿Él ya pagó la cuenta?"'], ['"Sí, pero quizá le cobraron de más. Pregúntele a Camilo qué pidió."', Q(REPLY[20][0])],
  ['El recibo decía tres arepas también.', 'El recibo también decía tres arepas.'], ['The bill said three arepas too.', 'The receipt also said three arepas.'],
  ['No lleva collar.', 'No tiene collar.'], ['"Eso es. Que no coma demasiado de una vez."', Q(REPLY[30][0])],
  ['"¿Hay que llevarlo a la clínica?"', '"¿Hay que llevarlo al veterinario?"'], ['"Do we need to take him to the clinic?"', '"Do we need to take him to the vet?"'],
  ['Hijo, una vecina vino preocupada.', 'Hijo, vino una vecina muy preocupada.'], ['Son, a neighbor came worried. She no longer remembers how to greet the family.', 'Son, a neighbor came by, very worried. She no longer remembers how to greet her family.'],
  ['"Claro, aunque primero conviene escuchar a la propia vecina."', Q(REPLY[38][0])],
  ['No necesito hablar perfecto.', 'No me tiene que salir perfecto.'], ["I don't need to speak perfectly.", "It doesn't have to come out perfect."],
  ['"Bien. Recuerde: no todo golpe es igual. Observe antes de actuar."', Q(REPLY[45][0])],
  ["I'm glad she can write to her.", "I'm glad you can write to her."],
  ['"Te la encontré cerca del café, donde venden el tinto. Pregúntale a Rosa."', Q(REPLY[0][0])],
  ['Llévele la carta y dígale que la encontré.",en:"That\'s Carmen\'s handwriting. She writes the family names in a notebook. Take her the letter and tell her I found it."', 'Llévale la carta y dile que ya apareció.",en:"That\'s Carmen\'s handwriting. She writes the family names in a notebook. Take her the letter and tell her it has turned up."'],
  ['"Eso, sobrino. Y no se me pierda por ahí."', Q(REPLY[6][0])],
  ['Mejor se la lleva usted.', 'Mejor se la llevas tú.'],
  ['"No hace falta. Llévele solo la carta a Carmen, por favor."', Q(REPLY[7][0])],
  ['"Esta mañana. Ve a buscar a Lucía; ella puede ayudarnos."', Q(REPLY[10][0])],
  ['Tiene dibujada una sombra. ¿Puedes mostrársela a Baye?', 'Tiene dibujada una sombra. ¿Puede mandarle una foto a Baye?'], ['Can you show it to Baye?', 'Can you send Baye a photo of it?'],
  ['goal:"Accept the page, then ask what the shadow means."', 'goal:"Say yes, then ask what the shadow means."'], ['"Acepta la página y pregunta qué significa la sombra."', '"Di que sí y pregunta qué significa la sombra."'],
  ['"Le dicen El Olvido. Baye sabe más de él."', Q(REPLY[12][0])], ['"¿Encontraste el cuaderno entero?"', '"¿Encontró el cuaderno entero?"'],
  ['"Todavía no. Lleva esta página para que la vea."', Q(REPLY[14][0])], ['"Todavía no. Llévale esta página a Baye, por favor."', Q(REPLY[14][0])],
  ['line:"Esa sombra no es un dibujo cualquiera. El Olvido se alimenta de lo que dejamos de recordar. Ven. Hay algo moviéndose detrás de mí.",en:"That shadow isn\'t just any drawing. The Forgetting feeds on what we stop remembering. Come. Something is moving behind me."',
    'line:"Ya vi la foto. Esa sombra es El Olvido: se alimenta de lo que dejamos de recordar. Espere... ¿qué suena por ahí?",en:"I saw the photo. That shadow is the Forgetting: it feeds on what we stop remembering. Wait... what\'s that sound over there?"'],
  ['"Mire bien. No es grande, pero no le dé la espalda."', Q(REPLY[15][0])], ['"No lo sé. Parece que nos descubrió. Prepárese."', Q(REPLY[16][0])], ['"Puede ser. Mejor observe antes de acercarse."', Q(REPLY[17][0])],
  ['"Un tinto sin azúcar, según Camilo. Busque a ese muchacho."', Q(REPLY[18][0])],
  ['Llave, vi una cosa rara por el potrero.', 'Llave, vi una cosa rara por el monte.'], ['I saw something strange by the field.', 'I saw something strange in the tall grass.'],
  ['Si salimos ahora la alcanzamos.', 'Si salimos ahora, la alcanzamos.'], ['"Al potrero. Ven, vamos juntos."', Q(REPLY[26][0])],
  ['"Así, tranquilo. Ya le está oliendo la mano."', Q(REPLY[27][0])], ['"Sí. Quédate quieto, acércate despacio y déjalo olfatearte."', Q(REPLY[29][0])],
  ['Necesita agua y algo de comer. ¿Puedes avisarle a Carmen?', 'Necesita agua y algo de comer. ¿Puede avisarle a Carmen?'], ['"Sí. También necesita agua y comida. Avísale a Carmen."', Q(REPLY[31][0])],
  ['"Dios te bendiga, mijo. Lleva esto contigo; te puede servir."', Q(REPLY[33][0])], ['Llevémoslo a su casa. Toma, por haberlo cuidado.', 'Llevémoslo a su casa. Tome, por haberlo cuidado.'],
  ['"Con paciencia. Empieza por saludarla y escucharla."', Q(REPLY[36][0])], ['"Desde hace años. Escúchala con calma. Carmen puede enseñarte cómo."', Q(REPLY[37][0])],
  ['"¡Eso mismo! Esa pregunta la decía mi mamá."', Q(REPLY[39][0])], ['"Apenas van a llegar, mijo. Preguntemos cómo estuvieron."', Q(REPLY[41][0])],
  ['line:"Encontré todos los papeles. El Olvido los escondió entre las páginas de Carmen. Pero la última sombra sigue aquí, defendiendo lo que robó.",en:"I found all the papers. The Forgetting hid them between Carmen\'s pages. But the last shadow is still here, defending what it stole."',
    'line:"Miré con calma las fotos que me mandó. El Olvido escondió los nombres entre las páginas de Carmen. Pero la última sombra sigue por allá, cuidando lo que se robó.",en:"I took a careful look at the photos you sent me. The Forgetting hid the names between Carmen\'s pages. But the last shadow is still over there, guarding what it stole."'],
  ['["¿Encontró el cuaderno completo?","Casi. Falta recuperar los nombres de estas últimas páginas.",0]', '["¿Vio el cuaderno completo?",' + Q(REPLY[47][0]) + ',0]'],
  ['["I\'m ready. Let\'s recover the names.","Do we need to call Andrés?","Did you find the whole notebook?"]', '["I\'m ready. Let\'s recover the names.","Do we need to call Andrés?","Did you see the whole notebook?"]'],
  ['"No hace falta. Tú estás aquí. Vamos juntos."', Q(REPLY[46][0])],
  ['¡Volvieron! Mira, aquí está el nombre de mi hermana.', '¡Volvieron! Mire, aquí está el nombre de mi hermana.'],
  /* English for the answers, the treasure notes and the chapter summaries */
  ['const DAY=86400000, NOW=()=>Date.now(),', 'const REPLY_EN={' + REPLY.map(r => Q(r[0]) + ':' + Q(r[1])).join(',\n ') + '};\nconst SUMMARY_EN={' + SUMMARY.map(r => r[0] + ':' + Q(r[1])).join(',') + '};\n/* reached by phone, never on the map */\nconst byPhone=n=>n?.id==="okafor";\nconst DAY=86400000, NOW=()=>Date.now(),'],
  ['<p lang="es">\'+H(answered[1])+\'</p>', '<p lang="es">\'+H(answered[1])+\'</p>\'+(a.show&&REPLY_EN[answered[1]]?trans(REPLY_EN[answered[1]]):"")+\''],
  ['<div class="hzr-reaction">\'+H(r.opts[r.answer][1])+\'</div>\'', '<div class="hzr-reaction">\'+H(r.opts[r.answer][1])+\'</div>\'+(r.show&&REPLY_EN[r.opts[r.answer][1]]?trans(REPLY_EN[r.opts[r.answer][1]]):"")'],
  ['<p>\'+H(c.ch.summary)+\'</p>', '<p>\'+H(c.ch.summary)+(s.assist==="spanish"?"":\'<small class="sum186" lang="en">\'+H(SUMMARY_EN[c.ch.id])+\'</small>\')+\'</p>'],
  ['line:"Un papel doblado: «Un buen tinto se toma despacio, con buena compañía»."', 'line:"Un papel doblado: «Un buen tinto se toma despacio, con buena compañía».",lineEn:"A folded paper: «A good coffee is drunk slowly, in good company»."'],
  ['line:"La nota dice: «Dios le pague al que me ayudó a llegar a casa»."', 'line:"La nota dice: «Dios le pague al que me ayudó a llegar a casa».",lineEn:"The note says: «God reward the one who helped me get home»."'],
  ['line:"Dentro hay una pieza y un recado: «Para el que no se rinde»."', 'line:"Adentro hay una pieza y una nota: «Para el que no se rinde».",lineEn:"Inside there is a part and a note: «For the one who doesn\'t give up»."'],
  ['<p lang="es">\'+H(z.line)+\'</p>', '<p lang="es">\'+H(z.line)+\'</p>\'+(state().assist==="spanish"?"":trans(z.lineEn))+\''],
  /* Baye by phone: the scene looks like a call and the journal calls instead of walking */
  ['<div class="hzr-scene"><div class="hzr-scene-art"', '<div class="hzr-scene\'+(byPhone(n)?" call186":"")+\'"><div class="hzr-scene-art"'],
  ['"Enfrentamiento pendiente":"Busca a "+', '"Enfrentamiento pendiente":(byPhone(n)?"Llama a ":"Busca a ")+'],
  ['(s.pending?"Regresa a "+', '(s.pending?(byPhone(n)?"Vuelve a llamar a ":"Regresa a ")+'], [':"Habla con esta persona en el mapa.")', ':byPhone(n)?"Llámalo desde aquí.":"Habla con esta persona en el mapa.")'],
  ['btn("route","Marcar ruta","gold")', 'btn("route",byPhone(n)?"Llamar":"Marcar ruta","gold")'], ['btn("route","Marcar próxima ruta","gold")', 'btn("route",byPhone(n)?"Llamar":"Marcar próxima ruta","gold")'],
  ['<p>Ahora busca a <b>\'', '<p>Ahora \'+(byPhone(n)?"llama a":"busca a")+\' <b>\''],
  ['if(mode!=="world")backWorld();setNav({npc:n.id,hzr:true}', 'if(mode!=="world")backWorld();if(byPhone(n)){window.HZcall186.open();return}setNav({npc:n.id,hzr:true}']
].concat(SUMMARY.map(r => ['summary:' + Q(r[1]), 'summary:' + Q(r[2])]),
  DUEL.map(d => { const line = '{line:"«' + d[0] + '»"', o = d[3], tail = a => 'opts:' + Q(a); return [line, d, o, tail] }));

/* ---------- Vida ---------- */
const CHATS_JS = `/* who says usted to you; everyone else says tú */
const USTED=["okafor","marsh","hayes","ruiz","tate","bell","cook","lee","brooks","shah","rollins","walsh","cole","ortiz","grant","hale"];
/* what they say, and a reply that answers it */
const CHATS={boone:["¿Cómo te ha ido hoy, amor?","How has your day been, love?","Bien, amor. ¿Y a ti?","Good, love. And yours?"],
 marsh:["¿Le provoca un tintico? Está recién hecho.","Would you like a little coffee? It's freshly made.","Sí, gracias. Sin azúcar.","Yes, thank you. No sugar."],
 rivera:["¿Qué más, mi llave? ¿Cómo va la cosa?","What's up, buddy? How's it going?","Ahí vamos, poco a poco. ¿Y tú?","Getting there, little by little. And you?"],
 bell:["Venga, mijo. ¿Ya comió algo?","Come here, dear. Have you eaten anything yet?","Sí, señora, ya comí. Gracias.","Yes, ma'am, I've eaten. Thank you."],
 vet:["Tengo trabajo en el taller. Siempre hay algo que arreglar.","I've got work at the workshop. There's always something to fix.","¿Le ayudo con algo?","Can I help you with anything?"],
 okafor:["Buenas, mijo. Aquí me agarra con el tinto en la mano. ¿Cómo va todo por allá?","Hello, son. You've caught me with my coffee in hand. How's everything over there?","Todo bien, gracias a Dios. ¿Y usted?","All good, thank God. And you?"],
 ruiz:["Dios lo bendiga, hijo. ¿Cómo está su familia?","God bless you, son. How is your family?","Está bien, gracias, Padre.","They're well, thank you, Father."],
 tate:["¡Hola! Hoy escuché una historia muy bonita.","Hello! I heard a lovely story today.","¿Ah, sí? ¿De qué se trata?","Oh, really? What is it about?"],
 hayes:["Cuídese mucho. Tome bastante agua con este calor.","Take good care of yourself. Drink plenty of water in this heat.","Gracias, doctora. Lo voy a hacer.","Thank you, doctor. I will."],
 vega:["Hoy conseguí unas ofertas buenísimas en el mercado.","I got some great deals at the market today.","¡Qué bueno! ¿Qué compraste?","Nice! What did you buy?"],
 kennel:["Los perritos están descansando a la sombra.","The little dogs are resting in the shade.","¡Qué lindos! ¿Cómo se llaman?","How cute! What are their names?"],
 cook:["Buenas. Hoy trajeron un almuerzo buenísimo. ¿Tiene hambre?","Hello. They brought a great lunch today. Are you hungry?","Un poquito, sí.","A little, yes."]};
function casual(n){const s=S(),a=s.affinity[n.id]||0,visited=s.history.some(x=>x.t==="Charlé con "+n.n+" · "+s.day),us=USTED.includes(n.id),her=n.id==="boone",own=CHATS[n.id]||["Buenas, ¿cómo va todo?","Hello! How's everything?"];
 const pair=n.id==="okafor"?(a>=10?["¡Qué alegría oírlo, mijo! Emily me contó lo que hizo por el barrio. ¿Cómo le ha ido?","So good to hear you, son! Emily told me what you did for the barrio. How have you been?"]:a>0?["¡Buenas, mijo! Gracias por llamar otra vez. ¿Cómo va todo por allá?","Hello, son! Thanks for calling again. How's everything over there?"]:own)
  :a>=10?(her?["¡Amor, qué alegría verte! No se me olvida lo que hiciste por el barrio. ¿Cómo te ha ido?","Love, it's so good to see you! I haven't forgotten what you did for the barrio. How have you been?"]:us?["¡Qué alegría verlo! No se me olvida lo que hizo por nosotros. ¿Cómo le ha ido?","Great to see you! I haven't forgotten what you did for us. How have you been?"]:["¡Qué alegría verte! No se me olvida lo que hiciste por nosotros. ¿Cómo te ha ido?","Great to see you! I haven't forgotten what you did for us. How have you been?"])
  :a>0?her?["¡Hola, amor! Gracias por echarme una mano el otro día. ¿Cómo va todo?","Hi, love! Thanks for giving me a hand the other day. How's everything?"]:["¡Buenas! Gracias por echarme una mano el otro día. ¿Cómo va todo?","Hello! Thanks for helping me the other day. How's everything?"]:own;
 const reply=pair===own&&own[2]?{es:own[2],en:own[3]}:us||n.id==="vet"?{es:"Muy bien, gracias. ¿Y usted?",en:"Very well, thanks. And you?"}:{es:"Muy bien, gracias. ¿Y tú?",en:"Very well, thanks. And you?"};
 dialogue(n,pair[0],pair[1],[{...reply,go:()=>{if(!visited){favor(n.id,1);log("Charlé con "+n.n+" · "+s.day);persist()}world()}},{es:"Hasta luego.",en:"See you later.",go:world},{es:"Más conversaciones",en:"More conversations",go:()=>{world();oldTalk(n)}}],"bg_street")}
`;
const CASUAL = ['const CHATS={boone:["¿Cómo te ha ido hoy, amor?"', 'function talk(n,indoor=false){', () => CHATS_JS];
const VIDA = [
  ['"Rosa thanks you. Find Jairo."', '"Doña Rosa thanks you. Find Jairo."'], ['"Andrés awaits. The guardian will test your courage."', '"Andrés is waiting. Today the guardian will test your courage."'],
  ['hint:"Solo = only.",who:"Baye"', 'hint:"Solo = only.",who:"Don Álvaro"'],
  /* heard by phone: Jairo found the rope, Baye knows the knots were still tied, so nobody untied it */
  ['okafor:{line:"Oí un golpe al anochecer. Vi la cuerda rota junto a la plaza, pero no vi a nadie llevándose los faroles.",en:"I heard a crash at dusk. I saw the broken rope by the plaza, but I didn\'t see anyone taking the lanterns.",clue:"La cuerda estaba rota.",clueEn:"The rope was broken."',
    'okafor:{line:"Yo no lo vi, mijo, pero Jairo me llamó esa noche. Me contó que la cuerda se reventó y que los nudos seguían amarrados. O sea que nadie la soltó.",en:"I didn\'t see it, son, but Jairo called me that night. He told me the rope snapped and the knots were still tied. So nobody untied it.",clue:"La cuerda se reventó; nadie la soltó.",clueEn:"The rope snapped; nobody untied it."'],
  ['clueEn:"There was strong wind."', 'clueEn:"It was very windy."'],
  ['es:"Gracias. Voy a recordar lo que me dijiste.",en:"Thank you. I\'ll remember what you told me."', 'es:"Gracias. No se me va a olvidar.",en:"Thank you. I won\'t forget it."'],
  ['"Listen to what each person saw. The clues stay in your journal."', '"Listen to what each person knows. The clues stay in your journal."'],
  /* the story has one lost lantern */
  ['Ya tenemos los testimonios. A veces', 'Ya escuchamos a todos. A veces'], ['¿Qué crees que pasó con los faroles?', '¿Qué cree usted que pasó con el farol?'], ['"We have the accounts. Sometimes', '"We have heard everyone now. Sometimes'], ['What do you think happened to the lanterns?', 'What do you think happened to the lantern?'],
  ['antes de que cayeran los faroles.', 'antes de que se cayera el farol.'], ['Camilo brought me bread before the lanterns fell.', 'Camilo came to bring me bread before the lantern fell.'],
  ['Ahora averigua por qué se cayeron los faroles.', 'Ahora averigua por qué se cayó el farol.'], ['Now discover why the lanterns fell.', 'Now find out why the lantern fell.'],
  ["I found an extinguished candle behind the church. Camilo was helping gather the tables.", "I found a candle that had gone out behind the church. Camilo was helping put the tables away."],
  ['Te rebajo dos pesos por producto.', 'Te rebajo dos pesos en cada cosa.'], ['Bueno, te rebajo un peso por producto.', 'Bueno, te rebajo un peso en cada cosa.'],
  ["I need two breads, two waters and a mango. Don't spend over twenty pesos.", "I need two bread rolls, two waters and a mango. Don't spend more than twenty pesos."],
  ['"¿Me deja todo un poquito más barato?"', '"¿Me dejas todo un poquito más barato?"'], ['"¿Tiene algo más económico?"', '"¿Tienes algo más económico?"'],
  /* favours */
  ['line:"Rosa dejó su botella de agua. ¿Me la llevas a la cafetería?",en:"Rosa left her water bottle. Can you take it to her café?"', 'line:"Rosa dejó la botella de agua aquí. ¿Se la puede llevar a la cafetería?",en:"Rosa left her water bottle here. Can you take it to her at the café?"'],
  ['¿Puedes devolvérselo?', '¿Puede devolvérselo?'],
  /* flowers are a gift; the bottle and the notebook go back to their owners */
  ['dialogue(n,"¡Qué detalle! Muchísimas gracias por traerme esto.","How thoughtful! Thank you very much for bringing this to me.",[', 'dialogue(n,...(THANKS[e.item]||THANKS.flores),['],
  ['"Hay tres faroles cerca de la plaza, la iglesia y el taller. ¿Los puedes recuperar?","Three lanterns are near the plaza, church and workshop. Can you recover them?"', '"Hay tres faroles por ahí: cerca de la plaza, de la iglesia y del taller. ¿Me ayudas a buscarlos?","There are three lanterns out there: near the plaza, the church and the workshop. Will you help me look for them?"'],
  ['{es:"Claro, yo se lo llevo.",en:"Of course, I\'ll take it."', '{es:"Claro, yo me encargo.",en:"Of course, I\'ll take care of it."'],
  ['finish("Un pequeño favor","Lleva "+e.item+" a "+npc(e.to)?.n+".","Take the item to "+npc(e.to)?.n+".")', 'finish("Un pequeño favor",...(CARRY[e.item]||["Llévaselo a "+npc(e.to)?.n+".","Take it to "+npc(e.to)?.n+"."]))'],
  ['function eventTick(){', 'const THANKS={flores:["¡Qué detalle! Muchísimas gracias por traerme esto.","How thoughtful! Thank you very much for bringing this to me."],\n agua:["¡Ay, mi botella! Muchas gracias por traérmela, mijo.","Oh, my bottle! Thank you so much for bringing it, dear."],\n cuaderno:["¡Ah, mi cuaderno! Gracias por traérmelo, sobrino.","Ah, my notebook! Thanks for bringing it to me, nephew."]};\nconst CARRY={flores:["Llévale las flores a la abuela Carmen.","Take the flowers to Abuela Carmen."],agua:["Llévale la botella de agua a doña Rosa.","Take the water bottle to Doña Rosa."],cuaderno:["Llévale el cuaderno al tío Jairo.","Take the notebook to Tío Jairo."]};\nfunction eventTick(){'],
  /* Spanish first on the jobs, talents and gear lists */
  ['desc:"Prepare real customer orders. Keep the tips."', 'desc:"Prepara los pedidos y quédate con las propinas. · Fill customer orders and keep the tips."'],
  ['desc:"Buy supplies and negotiate for a better price."', 'desc:"Compra lo que falta y pide un mejor precio. · Buy supplies and ask for a better price."'],
  ['desc:"Fight or persuade the guardian. Earn a reward."', 'desc:"Enfrenta al guardián o convéncelo. · Fight the guardian or win it over."'],
  ['desc:"Find the lost lanterns hidden around town."', 'desc:"Encuentra los faroles perdidos por el barrio. · Find the lanterns lost around the barrio."'],
  ['desc:"4 more maximum HP per rank"', 'desc:"+4 de vida máxima por nivel · +4 maximum health for each level"'], ['desc:"2 more strike damage per rank"', 'desc:"+2 de daño al atacar por nivel · +2 attack damage for each level"'],
  ['desc:"1 more persuasion per rank"', 'desc:"+1 de persuasión por nivel · +1 persuasion for each level"'], ['desc:"2 extra pesos per successful order per rank"', 'desc:"+2 pesos por cada pedido bien hecho, por nivel · +2 pesos for each good order, for each level"'],
  ['desc:"+2 persuasion"', 'desc:"+2 de persuasión · +2 to persuasion"'], ['desc:"+4 maximum HP"', 'desc:"+4 de vida máxima · +4 to maximum health"'], ['desc:"+2 attack damage"', 'desc:"+2 de daño al atacar · +2 to attack damage"'],
  /* Baye by phone */
  ['task:"Habla con "+npc(todo[0])?.n,taskEn:"Speak to "+npc(todo[0])?.n}', 'task:(todo[0]==="okafor"?"Llama a ":"Habla con ")+npc(todo[0])?.n,taskEn:(todo[0]==="okafor"?"Call ":"Speak to ")+npc(todo[0])?.n}'],
  /* the journal's own button wins over a route left by another part of the game */
  ['route:()=>{world();if(st.nav?.vida)try{clearNav()}catch(_){}route()}', 'route:()=>{world();if(st.nav)try{clearNav()}catch(_){}route()}'],
  ['"Marcar ruta · X"', 'o.npc==="okafor"?"Llamar · X":"Marcar ruta · X"'],
  ['content=\'<div class="vida-dialogue"><aside class="vida-scene-art">\'+image(artKey)+', 'far=n.id==="okafor",content=\'<div class="vida-dialogue\'+(far?" call186":"")+\'"><aside class="vida-scene-art">\'+(far?"":image(artKey))+'],
  [':"Por conocer")+\'</small>', ':"Por conocer")+(n.id==="okafor"?" · Por teléfono":"")+\'</small>']
];

/* ---------- Casa ---------- */
const CASA = [
  ['"De una. Mira el agua antes de jalar la cuerda.","Absolutely. Watch the water before pulling the line."', '"De una. Mira bien el agua antes de jalar la línea.","Absolutely. Watch the water closely before pulling the line."'],
  ["I'll show you my favorite corners.", "I'll show you my favorite spots."],
  ['"¡Buenas! ¿Te gusta pasar tiempo al aire libre?","Hello! Do you like being outdoors?"', '"¡Buenas! ¿Te provoca salir a caminar un rato?","Hello! Feel like going out for a walk?"'],
  ['"Una buena comida nos dará fuerzas.","A good meal will give us strength."', '"Dale, una buena comida siempre cae bien.","Sure, a good meal always hits the spot."'],
  ['"Más conversaciones","Original conversations"', '"Más conversaciones","More conversations"'],
  ['person("boone",7,2),person("okafor",3,6),', 'person("boone",7,2),'], ['person("tate",4,2),person("okafor",6,4)]', 'person("tate",4,2)]'],
  ['["¿Has visto los barcos?"', '["¿Ya viste los barcos?"'],
  ['"Mijo, ¿qué te provoca hoy?"', '"Mijo, ¿qué le provoca hoy?"'], ['"Prueba una arepa con queso, está calientica."', '"Pruebe una arepa con queso, está calientica."'], ["Try a cheese arepa; it's warm.", "Try a cheese arepa; it's nice and warm."], ['"¿Te guardo una?"', '"¿Le guardo una?"'],
  ['"Ven a sentarte, mijo. ¿Ya comiste?"', '"Venga a sentarse, mijo. ¿Ya comió?"'], ['"¿Me haces compañía?"', '"¿Me hace compañía?"'], ['"Menos mal. Cuídate mucho, ¿oíste?"', '"Menos mal. Cuídese mucho, ¿oyó?"'], ['"¿Quieres sentarte un rato?"', '"¿Quiere sentarse un rato?"'],
  ['"Cada objeto guarda una historia. ¿Qué buscas?"', '"Cada objeto guarda una historia. ¿Qué busca?"'], ['"Busca la inscripción, te dará una pista sobre tres objetos."', '"Busque la inscripción: le da una pista sobre tres objetos."'], ['"¿Encontraste la campana?"', '"¿Encontró la campana?"'], ['"¿Te gustan los libros?"', '"¿Le gustan los libros?"'],
  ['"Eso vale mucho, mijo.","That means a lot, dear."', '"Eso vale mucho, sobrino.","That means a lot, nephew."'],
  ['"Dios te bendiga. ¿Cómo va tu día?"', '"Dios lo bendiga. ¿Cómo va su día?"'], ['"Me alegra verte con ánimo."', '"Me alegra verlo con ánimo."'], ['"¿Cómo está tu familia?"', '"¿Cómo está su familia?"'], ['"Que encuentres paz y descanso, hijo."', '"Que encuentre paz y descanso, hijo."'], ['"¿Quieres quedarte un rato?"', '"¿Quiere quedarse un rato?"'],
  ['"¿Me preparas una arepa con queso, mijo?"', '"¿Me prepara una arepa con queso, mijo?"'], ['"¿Me traes un pescado fresco del muelle?"', '"¿Me trae un pescado fresco del muelle?"'], ['"Busca una caja olvidada en el taller. Quisiera conservar su recuerdo.",en:"Find an old box in the workshop. I\'d like to preserve its memory."', '"Hay una caja olvidada en el taller. ¿Me la trae? No quiero que se pierda ese recuerdo.",en:"There\'s a forgotten box in the workshop. Can you bring it to me? I don\'t want that memory to be lost."'],
  /* the player and the elders: usted */
  ['let r=null,returnPending=false,', '/* they say usted to you; you say usted to them and to Jairo */\nconst USTED=["marsh","bell","tate","ruiz"],ELDER=[...USTED,"vet"],two=(es,eng)=>es+(en()?" · "+eng:"");\nlet r=null,returnPending=false,'],
  ['["¡Qué bueno hablar contigo! Nos vemos pronto.","It\'s so nice talking with you! See you soon."]', '[USTED.includes(c.id)?"¡Qué bueno hablar con usted! Nos vemos pronto.":"¡Qué bueno hablar contigo! Nos vemos pronto.","It\'s so nice talking with you! See you soon."]'],
  ['b("next","Cuéntame más.",', 'b("next",ELDER.includes(c.id)?"Cuénteme más.":"Cuéntame más.",'],
  ['"Sobre tu encargo…":"¿Necesitas ayuda?"', '"Sobre su encargo…":"¿Necesita ayuda?"'], ['"About your favor…"', '"About your errand…"'], ['"¿Pudiste conseguirlo?","Were you able to get it?"', '"¿Cómo le fue con mi encargo?","How did it go with my errand?"'], ['?"Aquí tienes.":', '?"Aquí tiene.":'],
  /* spoken on the map and in rooms: English beside the Spanish when it is on */
  ['const lines={boone:["Qué bonito está el barrio.","¿Cocinamos algo más tarde?"],rivera:["¡Qué más, mi llave!","Vamos con calma, la tarde es nuestra."],kennel:["Mira las plantas, qué lindas.","No olvides tomar agua."]};speech=(lines[S().friend]||["¡Vamos!"])[Math.floor(S().walk/12)%2];',
    'const lines={boone:[["Qué bonito está el barrio.","The barrio looks so pretty."],["¿Cocinamos algo más tarde?","Shall we cook something later?"]],rivera:[["¡Ajá, mi llave!","Hey, buddy!"],["Vamos con calma, la tarde es nuestra.","No rush, the afternoon is ours."]],kennel:[["Mira las plantas, qué lindas.","Look at the plants, how pretty."],["Que no se te olvide tomar agua.","Don\'t forget to drink water."]]},own=lines[S().friend]||[["¡Vamos!","Let\'s go!"]];speech=two(...own[Math.floor(S().walk/12)%own.length]);'],
  ['speech="Los recuerdos ya están unidos."', 'speech=two("Los recuerdos ya están unidos.","The memories are already together.")'], ['speech="Algo no encaja. Lee la inscripción."', 'speech=two("Algo no encaja. Lee la inscripción.","Something doesn\'t fit. Read the inscription.")'], ['speech="Ya encontraste este recuerdo."', 'speech=two("Ya encontraste este recuerdo.","You already found this keepsake.")'],
  [':"Acércate a un vecino o mueble. A: interactuar."', ':two("Acércate a un vecino o a un mueble.","Go up to a neighbor or a piece of furniture.")']
];
const ALMA = [
  ['(c.s.pending?say("Vuelve a ","Return to "):say("Busca a ","Find "))+npc', '(npc==="Baye"?say("Llama a ","Call "):c.s.pending?say("Vuelve a ","Return to "):say("Busca a ","Find "))+npc']
];

/* ---------- the call ---------- */
const RT = `(function(){
"use strict";
if(window.HZcall186)return;
const FAR="okafor",D=document,EN=__EN__,DONE=__DONE__,ERRAND=__ERRAND__,GOODS=__GOODS__,TU=/^(boone|rivera|vega|vet|kennel)$/;
const him=()=>NPCS.find(n=>n.id===FAR);
/* no place on the map: far to the left, inside the row range the path finder reads */
const away=()=>{const n=him();if(n){n.x=n.hx=n.fx=-99;n.y=n.hy=n.fy=0;n.mt=null;n.vhome={x:-99,y:0}}};
away();
const here0=npcHere;npcHere=function(n){return n&&n.id===FAR?false:here0.apply(this,arguments)};
/* opens the call from anywhere; false when a conversation is already open */
function open(){away();if(dlgOpen)return false;
 if(mode!=="world"){try{if(window.HZCasa?.isInteriorSession?.())HZCasa.exitForRoute()}catch(_){}if(mode!=="world")toWorld()}
 if(mode!=="world")return false;try{held=null;autoWalk=false}catch(_){}
 talkTo(him());return true}
let soon=0;
/* a route to him is a call; callers finish going back to the map first */
const nav0=setNav;setNav=function(go){if(go&&go.npc===FAR){clearTimeout(soon);soon=setTimeout(open,30);return}return nav0.apply(this,arguments)};
/* saves that were on the way to him, or had an errand of his for today */
try{if(st.nav&&st.nav.npc===FAR)clearNav()}catch(_){}
try{if(st.fav&&Array.isArray(st.fav.list))st.fav.list=st.fav.list.filter(x=>x.id!==FAR)}catch(_){}
/* the small dialogue box says it is a call */
const dlg0=dialog;dialog=function(lines){D.getElementById("dlg")?.classList.toggle("call186",/^(📱 )?Baye\\b/.test(String(lines&&lines[0]&&lines[0].who||"")));return dlg0.apply(this,arguments)};
/* English for the town lines */
const put=(es,en)=>{EN[es]=en;try{EN[HZ164d.es(es).trim()]=en}catch(_){}return es};
const line0=HZGL.line;HZGL.line=function(t){const k=String(t==null?"":t).trim();return Object.prototype.hasOwnProperty.call(EN,k)?EN[k]:line0.apply(this,arguments)};
window.HZerrand186=(n,q,done)=>{const tu=TU.test(n.id);
 if(done){const d=DONE[Math.floor(Math.random()*DONE.length)];return n.id==="boone"&&d[3]?put(d[3],d[4]):put(d[tu?0:1],d[2])}
 const e=ERRAND[q.id]||[q.t,q.d],g=GOODS[q.item[0]]||[ITEMDEF[q.item[0]].n,ITEMDEF[q.item[0]].n,ITEMDEF[q.item[0]].n,ITEMDEF[q.item[0]].n],k=q.item[1],gift=k+" "+g[k===1?0:1]+" y $"+q.cash,giftEn=k+" "+g[k===1?2:3]+" and $"+q.cash;
 return put((tu?"Oye, tengo algo pendiente y me puedes ayudar: ":"Oiga, tengo algo pendiente y usted me puede ayudar: ")+e[0]+". "+(n.id===FAR?"Si lo logra, le mando con Emily ":tu?"Si lo logras, te tengo guardado esto: ":"Si lo logra, le tengo guardado esto: ")+gift+".",
  "I have something pending and you can help me: "+e[1]+". If you manage it, "+(n.id===FAR?"I'll send you, through Emily, ":"I have this saved for you: ")+giftEn+".")};
window.HZcall186={open,id:FAR};
try{updHud()}catch(_){}
})();`;
/* the older skin's button rules carry eleven ids */
const G = 'html' + [...'abcdefghijkl'].map(c => ':not(#' + c + '187)').join('') + ' body #hzr', B = G.replace(' body', ' body:is(.ts1,.ts2)');
const CSS = `<style id="arteLines">
/* a call: slate screen and a phone with his picture, no street behind him */
#hzr .call186 .hzr-scene-art,#hzr.vida-shell .call186 .vida-scene-art{background:radial-gradient(circle at 50% 36%,#2f4a52,#121c23 72%)}
#hzr .call186 .hzr-scene-art::before,#hzr.vida-shell .call186 .vida-scene-art::before{content:"En llamada · On a call";position:absolute;top:12px;left:0;right:0;text-align:center;z-index:3;font-size:14px;font-weight:700;color:#bfe8cd}
#hzr .call186 .hzr-scene-art img,#hzr.vida-shell .call186 .vida-portrait{box-sizing:border-box;border:9px solid #0b1014;border-top-width:20px;border-bottom-width:20px;border-radius:24px;background:#3d5a60;box-shadow:0 0 0 2px #7f8d96,0 12px 26px #000a;filter:none}
#hzr.vida-shell .call186 .vida-portrait{bottom:64px;width:min(60%,190px);height:66%;align-items:flex-end;overflow:hidden}
#hzr.vida-shell .call186 .vida-scene-art::after{background:none}
#hzr .call186 .hzr-scene-art img{margin-bottom:62px}
/* the older top bar stays off the Barrio screens, as it does on the Vida and Casa ones */
html body:has(#hzr) #hzTop{display:none!important}
${G.replace(' body #hzr', ' body:has(#hzr) #view')}{margin-top:0!important}
/* Barrio scenes: once answered, only the chosen reply stays, so the answer and its English fit */
${G} .hzr-response:has(.hzr-reaction) :is(.hzr-hint,.hzr-option:not(.correct,.wrong)){display:none!important}
${G}:has(.hzr-scene .hzr-hint) .hzr-foot{display:none!important}
/* larger text sizes: the same screen in fewer lines (button letters are on the buttons, so the key row goes) */
${B} :is(.hzr-scene,.hzr-journal)~.hzr-foot,${B}.vida-shell .vida-dialogue~.vida-footer{display:none!important}
${B}:has(.hzr-scene) .hzr-head{margin-bottom:8px!important;padding-bottom:6px!important}
${B}:has(.hzr-scene) .hzr-brand{display:none!important}
${B} .hzr-scene{grid-template-columns:minmax(190px,.55fr) minmax(0,1.9fr)!important;gap:10px!important}
${B} .hzr-scene-art{min-height:0!important}
${B} .hzr-scene :is(.hzr-dialog){padding:10px 14px!important}
${B} .hzr-scene .hzr-line{font-size:20px!important;line-height:1.3!important}
${B} .hzr-scene .hzr-translation{font-size:15px!important;line-height:1.3!important;margin-top:5px!important}
${B} .hzr-scene .hzr-row,${B} .hzr-scene .hzr-actions{margin-top:7px!important}
${B} .hzr-scene :is(.hzr-hint,.hzr-reaction){margin:6px 0!important;padding:7px 12px!important}
${B} .hzr-scene .hzr-goal{margin:0 0 6px!important}
${B} .hzr-scene .hzr-options{gap:6px!important}
${B} .hzr-scene :is(.hzr-option,.hzr-btn){min-height:44px!important;padding:5px 12px!important}
${B} .hzr-scene .hzr-option small{display:inline!important;margin:0 0 0 10px!important}
${B} .hzr-scene .hzr-btn :is(.en154,.hz-gl,.sep164d){display:none!important}
${B}.vida-shell .vida-dialogue .vida-line{font-size:23px!important;line-height:1.28!important}
${B}.vida-shell .vida-dialogue .vida-scene-art{min-height:300px!important}
${B}.vida-shell .vida-dialogue .vida-btn{min-height:44px!important;padding:5px 12px!important}
#hzr .hzr-hero-copy .sum186{display:block;margin-top:4px;font-size:14px;opacity:.85}
#dlg.call186::before{content:"📱 En llamada · On a call";display:block;font-size:13px;font-weight:700;color:#8fd6ab;margin-bottom:4px}
</style>`;
const EN = () => { const m = {}; for (const k in TOWN) for (const [a, b] of TOWN[k]) m[a] = b; for (const [a, b] of CAMILO) m[a] = b; return Object.assign(m, EXTRA) };
const runtime = () => RT.replace('__EN__', () => Q(EN())).replace('__DONE__', () => Q(DONE)).replace('__ERRAND__', () => Q(ERRAND)).replace('__GOODS__', () => Q(GOODS));

const cnt = (s, a) => s.split(a).length - 1;
function rep(s, a, b) {
  const k = cnt(s, a);
  if (k !== 1) throw new Error('arteLines: anchor matched ' + k + 'x (want 1): ' + String(a).slice(0, 110));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function cut(s, [a, z, make]) {
  if (cnt(s, a) !== 1 || cnt(s, z) !== 1) throw new Error('arteLines: cut anchor matched ' + cnt(s, a) + 'x / ' + cnt(s, z) + 'x: ' + a);
  const i = s.indexOf(a), j = s.indexOf(z);
  if (j < i || j - i > 9000) throw new Error('arteLines: this section is not where it was: ' + a);
  return s.slice(0, i) + make() + s.slice(j);
}
/* one duel question: goal and options, inside its own line */
function duel(t, line, d) {
  if (cnt(t, line) !== 1) throw new Error('arteLines: duel line matched ' + cnt(t, line) + 'x: ' + line);
  const i = t.indexOf(line), j = t.indexOf('\n', i); let q = t.slice(i, j);
  if (d[2]) q = rep(q, 'goal:' + Q(d[1]), 'goal:' + Q(d[2]));
  return t.slice(0, i) + rep(q, 'opts:' + Q(d[3]), 'opts:' + Q(d[4])) + t.slice(j);
}
function patch(s) {
  if (s.includes(MARK) || s.includes('<script id="arteLines_rt">')) throw new Error('arteLines already applied');
  const rt = runtime(); new Function(rt);
  const first = s.indexOf('<script id="hzr-runtime">');
  if (first < 0) throw new Error('arteLines: the layers are not in this page');
  let head = s.slice(0, first), tail = s.slice(first);
  for (const [a, b] of MAIN.concat(GREET)) head = rep(head, a, b);
  head = cut(head, TABLE);
  const layer = (id, edits, section) => {
    const tag = '<script id="' + id + '">'; if (cnt(tail, tag) !== 1) throw new Error('arteLines: ' + tag + ' matched ' + cnt(tail, tag) + 'x');
    const i = tail.indexOf(tag), j = tail.indexOf('</script>', i); let t = tail.slice(i, j);
    if (section) t = cut(t, section);
    for (const e of edits) t = e.length === 2 ? rep(t, e[0], e[1]) : duel(t, e[0], e[1]);
    tail = tail.slice(0, i) + t + tail.slice(j);
  };
  layer('hzr-runtime', HZR); layer('alma-runtime', ALMA); layer('vida-runtime', VIDA, CASUAL); layer('casa-runtime', CASA);
  /* after the last layer, so the call sees every other wrapper */
  const k = tail.indexOf('<script id="arte-runtime">'), e = tail.indexOf('</script>', k) + 9;
  if (k < 0 || e < 9) throw new Error('arteLines: no arte-runtime');
  tail = tail.slice(0, e) + '\n' + CSS + '\n<script id="arteLines_rt">\n' + rt + '\n</script>' + tail.slice(e);
  return rep(head, '</head>', MARK + '\n</head>') + tail;
}
module.exports = { patch, MARK, TOWN, CAMILO, DONE, BAYE, ERRAND, EXTRA, REPLY, DUEL, MAIN, HZR, VIDA, CASA, CSS, runtime };
if (require.main === module) {
  const [, , f, o] = process.argv; if (!f || !o) throw new Error('usage: node tools/arte/arteLines.js in.html out.html');
  const s = fs.readFileSync(f, 'utf8'), r = patch(s); fs.writeFileSync(o, r);
  console.log('arteLines ok: ' + (MAIN.length + HZR.length + VIDA.length + CASA.length + ALMA.length) + ' edits; ' + s.length + ' -> ' + r.length);
}
