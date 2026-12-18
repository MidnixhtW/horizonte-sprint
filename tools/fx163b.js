/* fx163b (s149): lesson MCQ distractors. Many «How do you say…» items in L offered random phrases from other chapters as wrong
   answers (e.g. «¡Qué bacano!» against «Estoy aprendiendo español por tu familia.»), so a learner could pick by topic, not grammar.
   This step replaces them, for the first-priority lessons 19B/C, 20B/C, 22B/C, 24A/C, with minimal-pair distractors in the
   BOSSCV style: each wrong option differs from the answer by ONE feature (tense, ser/estar, por/para, gender/number, person,
   tú/usted, mood), with its own one-line trap note in EXPL (shown by «See the trap answers» and after a miss).
   Two items whose options were English (19C:23, 24C:22) get Spanish options.
   Build time: rewrites the item's option array inside `const L = [...]` (exact anchor: stem + old options) and its EXPL entry.
   Runtime (inline <script id="fx163b_rt">): re-asserts the same distractors and notes on ITEMS/EXPL after fx161c, whose
   FIX161c table would otherwise put back older options on m:24A:6. The answers stay as in L, so fx161c's whole-string swaps
   (e.g. «sus papás estén orgullosos» -> «su mamá esté orgullosa») still apply; distractors are written against the swapped answer.
   Exact-string anchors (each must match exactly once). Refuses to apply twice.
   Usage: node tools/fx163b.js [page.html]   (default cur/emp.html). Run after fx161c (late step). */
const fs = require('fs');
const MARK = '<meta name="fx163b" content="applied">';

/* id -> { w: [[wrong, trap note], x3], a?: new answer (Spanish-only fix), why?: new why } */
const P = {
 /* 19B Words for the big night */
 "m:19B:0": { w: [["la sancocho", "Sancocho is masculine: «el sancocho»."], ["los sancochos", "That's plural, \"sancochos\". One pot: «el sancocho»."], ["la posta negra", "«la posta negra» is the braised beef. The soup is «el sancocho»."]] },
 "m:19B:2": { w: [["mija", "«Mija» is for a daughter or a woman. For a man or a boy: «mijo»."], ["mijos", "That's plural, \"my kids\". For one person: «mijo»."], ["el yerno", "«el yerno» is \"son-in-law\". The warm \"son\" is «mijo»."]] },
 "m:19B:8": { w: [["el arepa", "Arepa is feminine: «la arepa»."], ["las arepas", "That's plural. One corn cake: «la arepa»."], ["el sancocho", "«el sancocho» is the soup. The corn cake is «la arepa»."]] },
 "m:19B:10": { w: [["Con mucha gusto.", "Gusto is masculine: «mucho gusto»."], ["Sin mucho gusto.", "«Sin» means \"without\". That's rude. «Con mucho gusto»."], ["Con mucho susto.", "«Susto» is a fright. The word is «gusto»."]] },
 "m:19B:11": { w: [["¡Qué rico! Estás deliciosa.", "«Estás» is \"you are\". The food is: «está»."], ["¡Qué rico! Estoy deliciosa.", "«Estoy» is \"I am\". The food is: «está»."], ["¡Qué rico! Está deliciosas.", "One food, singular: «está deliciosa»."]] },
 "m:19B:12": { w: [["Te amé.", "Past, \"I loved you\". Now: «te amo»."], ["Me amo.", "«Me amo» is \"I love myself\". To her: «te amo»."], ["Te amaré.", "Future, \"I will love you\". Now: «te amo»."]] },
 "m:19B:13": { w: [["Estoy aprendido español por tu familia.", "«Aprendido» is \"learned\". Still in progress: «aprendiendo»."], ["Soy aprendiendo español por tu familia.", "The -ando/-iendo form goes with estar: «estoy aprendiendo»."], ["Estuve aprendiendo español por tu familia.", "Past, \"I was learning\". It's happening now: «estoy»."]] },
 "m:19B:14": { w: [["La verdad, soy un poco nervioso.", "«Soy nervioso» means you're a nervous person. Right now: «estoy»."], ["La verdad, estoy un poco nerviosa.", "«Nerviosa» is the feminine form. You're a man: «nervioso»."], ["La verdad, estaba un poco nervioso.", "Past, \"I was nervous\". Now: «estoy»."]] },
 "m:19B:15": { w: [["Gracias para recibirme en su casa.", "Thanks for something uses por: «gracias por»."], ["Gracias por recibirte en su casa.", "«Recibirte» is \"receiving you\". They received you: «recibirme»."], ["Gracias por recibirme a su casa.", "You're welcomed in the house: «en su casa»."]] },
 /* 19C Conversations with Emily's family (answers as fx161c shows them) */
 "m:19C:0": { w: [["Espero que su mamá está orgullosa de nosotros.", "«Espero que» takes the subjunctive: «esté»."], ["Espero que su mamá sea orgullosa de nosotros.", "Proud of someone is a feeling, so estar: «esté orgullosa»."], ["Espero que su mamá esté orgulloso de nosotros.", "Her mom is a woman: «orgullosa»."]] },
 "m:19C:1": { w: [["Me alegra mucho que ustedes me reciben en su casa.", "«Me alegra que» takes the subjunctive: «reciban»."], ["Me alegra mucho que tú me recibas en su casa.", "\"You all\" is ustedes: «ustedes me reciban»."], ["Me alegra mucho que ustedes me reciban en tu casa.", "With ustedes, \"your home\" is «su casa»."]] },
 "m:19C:2": { w: [["Te amé, mi amor.", "Past, \"I loved you\". Now: «te amo»."], ["Me amo, mi amor.", "«Me amo» is \"I love myself\". To her: «te amo»."], ["Te amas, mi amor.", "«Te amas» is \"you love yourself\". I love you: «te amo»."]] },
 "m:19C:3": { w: [["Si Dios quiera, nos casaremos pronto.", "After si, use the present indicative: «si Dios quiere»."], ["Si Dios quiere, nos casábamos pronto.", "«Casábamos» is past, \"we used to marry\". Soon: «nos casaremos»."], ["Si Dios quiere, se casarán pronto.", "«Se casarán» is \"they'll get married\". We: «nos casaremos»."]] },
 "m:19C:4": { w: [["Si me habías dicho que venían tus tíos, habría traído algo.", "An \"if\" that didn't happen in the past: «si me hubieras dicho»."], ["Si me hubieras dicho que venían tus tíos, había traído algo.", "The result of an unreal past: «habría traído»."], ["Si me hubieras dicho que venían tus tías, habría traído algo.", "«Tías» are aunts. Uncles: «tíos»."]] },
 "m:19C:5": { w: [["Su mamá hizo arepas y estaban deliciosos.", "Arepas are feminine: «deliciosas»."], ["Su mamá hacía arepas y estaban deliciosas.", "«Hacía» is \"used to make\". That day, once: «hizo»."], ["Tu mamá hizo arepas y estaban deliciosas.", "«Tu mamá» is your mom. Her mom: «su mamá»."]] },
 "m:19C:6": { w: [["Ayer cenábamos en la casa de su mamá.", "«Cenábamos» is \"we were having dinner\", background. Yesterday's dinner, done: «cenamos»."], ["Ayer cenaremos en la casa de su mamá.", "Future. Yesterday is past: «cenamos»."], ["Ayer cenamos en la casa de tu mamá.", "«Tu mamá» is your mom. Her mom: «su mamá»."]] },
 "m:19C:7": { w: [["Te quiero pedir la mano de su hija con todo respeto.", "To her dad, with all respect, use usted: «le quiero pedir»."], ["Le quiero pedir la mano de tu hija con todo respeto.", "With usted, \"your daughter\" is «su hija»."], ["Le quise pedir la mano de su hija con todo respeto.", "«Quise» is past, \"I wanted\". Now: «quiero»."]] },
 "m:19C:8": { w: [["¡Qué rico está la comida!", "Comida is feminine: «qué rica»."], ["¡Qué rica está el comida!", "Comida is feminine: «la comida»."], ["¡Qué rica están la comida!", "One food, singular: «está»."]] },
 "m:19C:9": { w: [["Mucho gusta, señora.", "The word is «gusto»: «mucho gusto»."], ["Mucha gusto, señora.", "Gusto is masculine: «mucho gusto»."], ["Mucho gusto, señor.", "«Señor» is for a man. Ma'am: «señora»."]] },
 "m:19C:23": { a: "Quedarse en la mesa conversando después de comer", w: [["El postre", "«El postre» is dessert. Sobremesa is staying at the table talking."], ["Lavar los platos", "«Lavar los platos» is washing the dishes. Sobremesa is staying at the table talking."], ["Una segunda cena", "«Una segunda cena» is a second dinner. Sobremesa is staying at the table talking."]] },
 /* 20B Words for songs */
 "m:20B:0": { w: [["el mezcla", "Mezcla is feminine: «la mezcla»."], ["mezclar", "«Mezclar» is the verb \"to mix\". The noun: «la mezcla»."], ["la rima", "«la rima» is \"rhyme\". Mix: «la mezcla»."]] },
 "m:20B:2": { w: [["el tormenta", "Tormenta is feminine: «la tormenta»."], ["las tormentas", "That's plural, \"storms\". One: «la tormenta»."], ["el desvelo", "«el desvelo» is a sleepless night. Storm: «la tormenta»."]] },
 "m:20B:4": { w: [["el rima", "Rima is feminine: «la rima»."], ["rimar", "«Rimar» is the verb \"to rhyme\". The noun: «la rima»."], ["el eco", "«el eco» is \"echo\". Rhyme: «la rima»."]] },
 "m:20B:6": { w: [["el cicatriz", "Cicatriz is feminine: «la cicatriz»."], ["las cicatrices", "That's plural, \"scars\". One: «la cicatriz»."], ["el fantasma", "«el fantasma» is \"ghost\". Scar: «la cicatriz»."]] },
 "m:20B:7": { w: [["me ahogo", "«Me ahogo» is \"I drown\". The infinitive: «ahogarse»."], ["se ahogó", "Past, \"he or she drowned\". The infinitive: «ahogarse»."], ["la tormenta", "«la tormenta» is \"storm\". To drown: «ahogarse»."]] },
 "m:20B:8": { w: [["la insomnio", "Insomnio is masculine: «el insomnio»."], ["el insomne", "«El insomne» is a person who can't sleep. The condition: «el insomnio»."], ["la mezcla", "«la mezcla» is \"mix\". Insomnia: «el insomnio»."]] },
 "m:20B:10": { w: [["No podía dormir, así que escribo.", "Present, \"I write\". It happened: «escribí»."], ["No puedo dormir, así que escribí.", "Present, \"I can't\". It was back then: «no podía»."], ["No podía dormir, así que escribió.", "«Escribió» is he or she. You: «escribí»."]] },
 "m:20B:11": { w: [["Soy trabajando en una canción nueva.", "The -ando form goes with estar: «estoy trabajando»."], ["Estoy trabajando en un canción nuevo.", "Canción is feminine: «una canción nueva»."], ["Estaba trabajando en una canción nueva.", "Past, \"I was working\". Now: «estoy»."]] },
 "m:20B:12": { w: [["Hice música como Empathik.", "Past, \"I made\". What you do now: «hago»."], ["Hace música como Empathik.", "«Hace» is he or she. You: «hago»."], ["Hago música para Empathik.", "«Para Empathik» is \"for Empathik\". As Empathik: «como»."]] },
 "m:20B:13": { w: [["¡Qué jartera!", "«¡Qué jartera!» is \"what a drag\". That's fire: «¡qué bacano!»."], ["¡Qué pena!", "«¡Qué pena!» is \"my bad\" or \"how embarrassing\". That's fire: «¡qué bacano!»."], ["¡Qué miedo!", "«¡Qué miedo!» is \"how scary\". That's fire: «¡qué bacano!»."]] },
 "m:20B:14": { w: [["Escuchas mi canción nueva.", "«Escuchas» is \"you listen\", a statement. The command: «escucha»."], ["Escucha mi canción nuevo.", "Canción is feminine: «nueva»."], ["Escuché mi canción nueva.", "«Escuché» is \"I listened\". The command: «escucha»."]] },
 /* 20C Telling the story of a song */
 "m:20C:0": { w: [["Estaba escribiendo la letra cuando se me ocurría el coro.", "The hook came once and cut in: «se me ocurrió»."], ["Era escribiendo la letra cuando se me ocurrió el coro.", "The -iendo form goes with estar: «estaba escribiendo»."], ["Estaba escribiendo el letra cuando se me ocurrió el coro.", "Letra is feminine: «la letra»."]] },
 "m:20C:1": { w: [["Anoche grababa el coro de una canción nueva.", "«Grababa» is \"I was recording\". Done last night: «grabé»."], ["Anoche grabaré el coro de una canción nueva.", "Future. Last night is past: «grabé»."], ["Anoche grabé la coro de una canción nueva.", "Coro is masculine: «el coro»."]] },
 "m:20C:2": { w: [["Para mucho que lo intente, no logro terminar esta estrofa.", "The set phrase is «por mucho que»."], ["Por mucho que lo intente, no logro terminar este estrofa.", "Estrofa is feminine: «esta estrofa»."], ["Por mucho que lo intente, no logra terminar esta estrofa.", "«Logra» is he or she. You: «no logro»."]] },
 "m:20C:3": { w: [["No podía dormir, así que me pondré a escribir.", "Future, \"I will start\". It happened: «me puse»."], ["No podía dormir, así que se puso a escribir.", "«Se puso» is he or she. You: «me puse»."], ["No puedo dormir, así que me puse a escribir.", "Present, \"I can't\". Back then: «no podía»."]] },
 "m:20C:5": { w: [["Cuando fui niño, escuchaba música todo el tiempo.", "Childhood is background: «cuando era niño»."], ["Cuando estaba niño, escuchaba música todo el tiempo.", "Being a child uses ser: «era niño»."], ["Cuando era niño, escuché música todo el tiempo.", "A habit in the past: «escuchaba»."]] },
 "m:20C:6": { w: [["Escuchas mi canción nueva.", "«Escuchas» is \"you listen\", a statement. The command: «escucha»."], ["Escuchaste mi canción nueva.", "«Escuchaste» is \"you listened\". The command: «escucha»."], ["Escucha mis canción nueva.", "One song: «mi canción»."]] },
 "m:20C:7": { w: [["Le pedí al ingeniero que mezcla mi voz más baja.", "A past request takes the subjunctive: «que mezclara»."], ["Le pido al ingeniero que mezclara mi voz más baja.", "«Pido» is present. You asked: «le pedí»."], ["Le pedí al ingeniero que mezclaré mi voz más baja.", "«Mezclaré» is \"I will mix\". He mixes: «que mezclara»."]] },
 "m:20C:8": { w: [["Escribí canciones sobre el amor y la fe.", "Past, \"I wrote\". What you do: «escribo»."], ["Escribe canciones sobre el amor y la fe.", "«Escribe» is he or she. You: «escribo»."], ["Escribo canciones sobre el amor y el fe.", "Fe is feminine: «la fe»."]] },
 "m:20C:9": { w: [["Hago música para la noche.", "A time of day uses por: «por la noche»."], ["Hice música por la noche.", "Past, \"I made\". What you do: «hago»."], ["Hace música por la noche.", "«Hace» is he or she. You: «hago»."]] },
 /* 22B Words of faith */
 "m:22B:0": { w: [["bendigo", "«Bendigo» is \"I bless\". The infinitive: «bendecir»."], ["bendijo", "Past, \"he or she blessed\". The infinitive: «bendecir»."], ["la bendición", "«la bendición» is the noun \"blessing\". To bless: «bendecir»."]] },
 "m:22B:2": { w: [["la alma", "Alma is feminine, but a stressed a- at the start takes «el»: «el alma»."], ["las almas", "That's plural, \"souls\". One: «el alma»."], ["el arcángel", "«el arcángel» is \"archangel\". Soul: «el alma»."]] },
 "m:22B:6": { w: [["el Eucaristía", "Eucaristía is feminine: «la Eucaristía»."], ["la Pascua", "«la Pascua» is Pascha. The Eucharist: «la Eucaristía»."], ["el salmo", "«el salmo» is \"psalm\". The Eucharist: «la Eucaristía»."]] },
 "m:22B:10": { w: [["Si Dios quiera.", "After si, use the indicative: «si Dios quiere»."], ["Si Dios quiso.", "Past, \"if God wanted\". The phrase: «si Dios quiere»."], ["Si Dios quieres.", "«Quieres» is tú. God is él: «quiere»."]] },
 "m:22B:11": { w: [["Señor, tiene piedad.", "«Tiene» is a statement, \"he has\". The prayer asks: «ten piedad»."], ["Señor, tienes piedad.", "«Tienes» is a statement, \"you have\". The prayer asks: «ten piedad»."], ["Señor, tuvo piedad.", "Past, \"he had mercy\". The prayer asks: «ten piedad»."]] },
 "m:22B:12": { w: [["Gracias de Dios.", "Thanks go to someone: «gracias a Dios»."], ["Gracias por Dios.", "«Por Dios» is \"for God's sake\". Thank God: «gracias a Dios»."], ["Gracia a Dios.", "«Gracia» is \"grace\". Thanks: «gracias»."]] },
 "m:22B:13": { w: [["¡Gloria de Dios!", "«Gloria de Dios» is \"God's glory\". Praise goes to God: «gloria a Dios»."], ["¡Gloria para Dios!", "The praise is «¡gloria a Dios!»."], ["¡Glorias a Dios!", "The praise is singular: «gloria»."]] },
 "m:22B:14": { w: [["Nos vimos en la Liturgia.", "Past, \"we saw each other\". See you: «nos vemos»."], ["Te ves en la Liturgia.", "«Te ves» is \"you look\". See you: «nos vemos»."], ["Nos vemos a la Liturgia.", "At a place: «en la Liturgia»."]] },
 "m:22B:15": { w: [["Que Dios te bendice.", "A wish with «que» takes the subjunctive: «bendiga»."], ["Que Dios te bendijo.", "Past. A blessing is a wish: «que Dios te bendiga»."], ["Que Dios me bendiga.", "«Me» is \"me\". To bless the other person: «te bendiga»."]] },
 /* 22C Telling a story of faith (22C:5 answer as fx161c shows it) */
 "m:22C:0": { w: [["Señor, tiene piedad de mí.", "«Tiene» is a statement. The prayer asks: «ten piedad»."], ["Señor, ten piedad de ti.", "«De ti» is \"on you\". On me: «de mí»."], ["Señor, ten piedad para mí.", "Mercy on someone: «piedad de mí»."]] },
 "m:22C:1": { w: [["Me quedé en silencio hasta que sienta paz en el alma.", "It already happened: «hasta que sentí»."], ["Me quedé en silencio hasta que sentí paz en la alma.", "Alma takes «el»: «el alma»."], ["Me quedé en silencio hasta que sintió paz en el alma.", "«Sintió» is he or she. You: «sentí»."]] },
 "m:22C:2": { w: [["Prendí una vela y recé para mi familia.", "Praying for someone: «rezar por»."], ["Prendí un vela y recé por mi familia.", "Vela is feminine: «una vela»."], ["Prendo una vela y recé por mi familia.", "Mixed tenses. Both happened: «prendí»."]] },
 "m:22C:3": { w: [["El domingo pasado íbamos juntos a la Divina Liturgia.", "«Íbamos» is \"we were going\". Last Sunday, done: «fuimos»."], ["El domingo pasado iremos juntos a la Divina Liturgia.", "Future. Last Sunday is past: «fuimos»."], ["El domingo pasado fuimos juntos en la Divina Liturgia.", "Going to a place: «a la Divina Liturgia»."]] },
 "m:22C:4": { w: [["Aunque era lejos de la iglesia, nunca dejé de rezar.", "You were the one far away: estar, «estaba lejos»."], ["Aunque estaba lejos de la iglesia, nunca dejé a rezar.", "«Dejar de» means \"to stop\": «nunca dejé de rezar»."], ["Aunque estaba lejos de la iglesia, nunca dejo de rezar.", "Present, \"I never stop\". Back then: «nunca dejé»."]] },
 "m:22C:5": { w: [["Extraño la Liturgia cuando soy lejos de casa.", "Where you are uses estar: «estoy lejos»."], ["Extrañé la Liturgia cuando estoy lejos de casa.", "Mixed tenses. It's true now: «extraño»."], ["Extraña la Liturgia cuando estoy lejos de casa.", "«Extraña» is he or she. You: «extraño»."]] },
 "m:22C:6": { w: [["Recé todas las noches.", "Past, \"I prayed\". A habit now: «rezo»."], ["Reza todas las noches.", "«Reza» is he or she. You: «rezo»."], ["Rezo todos las noches.", "Noches is feminine: «todas las noches»."]] },
 "m:22C:7": { w: [["Gracias a Dios para todo.", "Thanks for something: «por todo»."], ["Gracias de Dios por todo.", "Thanks go to God: «a Dios»."], ["Gracias a Dios por toda.", "\"Everything\" is «todo»."]] },
 "m:22C:8": { w: [["Fui a la iglesia los domingos.", "Past, \"I went\". A habit now: «voy»."], ["Va a la iglesia los domingos.", "«Va» is he or she. You: «voy»."], ["Voy en la iglesia los domingos.", "Going to a place: «a la iglesia»."]] },
 /* 24A Slang and everyday phrases */
 "m:24A:0": { w: [["Soy enfocado.", "Locked in right now: estar, «estoy enfocado»."], ["Estoy enfocada.", "Feminine form. You're a man: «enfocado»."], ["Estaba enfocado.", "Past, \"I was\". Now: «estoy»."]] },
 "m:24A:1": { w: [["¡Dame!", "«¡Dame!» is \"give me\". Let's go: «¡dale!»."], ["¡Dime!", "«¡Dime!» is \"tell me\". Let's go: «¡dale!»."], ["¡Dámelo!", "«¡Dámelo!» is \"give it to me\". Let's go: «¡dale!»."]] },
 "m:24A:2": { w: [["Soy mamado.", "Worn out right now: estar, «estoy mamado»."], ["Estoy mamada.", "Feminine form. You're a man: «mamado»."], ["Estaba mamado.", "Past, \"I was\". Right now: «estoy»."]] },
 "m:24A:3": { w: [["Tranquilo, no pasa algo.", "Spanish doubles the negative: «no pasa nada»."], ["Tranquilo, no pasa nadie.", "«Nadie» is \"nobody\". No worries: «no pasa nada»."], ["Tranquilo, no paso nada.", "«Paso» is \"I pass\". The phrase: «no pasa nada»."]] },
 "m:24A:4": { w: [["Hablado en serio...", "«Hablado» is \"spoken\". Real talk: «hablando»."], ["Hablando de serio...", "The phrase is «en serio»."], ["Hablando en seria...", "The phrase never changes: «en serio»."]] },
 "m:24A:5": { w: [["¡Chao! ¿Qué más?", "«¡Chao!» is bye. Hey: «¡hola!»."], ["¡Hola! ¿Qué es?", "«¿Qué es?» is \"what is it?\". What's up: «¿qué más?»."], ["¡Hola! ¿Qué hora es?", "«¿Qué hora es?» asks the time. What's up: «¿qué más?»."]] },
 "m:24A:6": { w: [["Lista.", "«Lista» is \"ready\" said by a woman. The deal word never changes: «listo»."], ["Lento.", "«Lento» is \"slow\". Bet: «listo»."], ["Es lo que hay.", "«Es lo que hay» is \"it is what it is\". Bet: «listo»."]] },
 "m:24A:7": { w: [["Es lo que había.", "Past, \"it's what there was\". The phrase: «es lo que hay»."], ["Está lo que hay.", "The phrase uses ser: «es lo que hay»."], ["Es lo que soy.", "«Lo que soy» is \"what I am\". The phrase: «es lo que hay»."]] },
 "m:24A:9": { w: [["Qué penas.", "The phrase is singular: «qué pena»."], ["Qué bueno.", "«Qué bueno» is \"how nice\". My bad: «qué pena»."], ["Qué miedo.", "«Qué miedo» is \"how scary\". My bad: «qué pena»."]] },
 "m:24A:10": { w: [["Escribe.", "«Escribe» is just \"write\", with no \"me\". Hit me up: «escríbeme»."], ["Te escribo.", "«Te escribo» is \"I'll write you\". Hit me up: «escríbeme»."], ["Escribí.", "«Escribí» is \"I wrote\". Hit me up: «escríbeme»."]] },
 "m:24A:11": { w: [["Cuente contigo.", "«Contigo» is \"with you\". On me: «conmigo»."], ["Cuento conmigo.", "«Cuento» is \"I count\". The phrase: «cuente conmigo»."], ["Contó conmigo.", "Past, \"he counted on me\". The phrase: «cuente conmigo»."]] },
 /* 24C Subjunctive review (answers as fx161c shows them) */
 "m:24C:0": { w: [["En cuanto termina el turno, te llamo.", "A future moment after «en cuanto» takes the subjunctive: «termine»."], ["En cuanto termine el turno, te llamé.", "Past, \"I called you\". You will: «te llamo»."], ["En cuanto termine la turno, te llamo.", "Turno is masculine: «el turno»."]] },
 "m:24C:1": { w: [["Espero que su mamá está orgullosa de nosotros.", "«Espero que» takes the subjunctive: «esté»."], ["Espero que su mamá sea orgullosa de nosotros.", "Proud of someone is a feeling, so estar: «esté orgullosa»."], ["Espero que su mamá esté orgulloso de nosotros.", "Her mom is a woman: «orgullosa»."]] },
 "m:24C:2": { w: [["Si Dios quiera, nos casaremos pronto.", "After si, use the present indicative: «si Dios quiere»."], ["Si Dios quiere, nos casábamos pronto.", "«Casábamos» is past, \"we used to marry\". Soon: «nos casaremos»."], ["Si Dios quiere, se casarán pronto.", "«Se casarán» is \"they'll get married\". We: «nos casaremos»."]] },
 "m:24C:3": { w: [["Me quedé en silencio hasta que sienta paz en el alma.", "It already happened: «hasta que sentí»."], ["Me quedé en silencio hasta que sentí paz en la alma.", "Alma takes «el»: «el alma»."], ["Me quedé en silencio hasta que sintió paz en el alma.", "«Sintió» is he or she. You: «sentí»."]] },
 "m:24C:4": { w: [["Me cuesta entender cuando hablan muy rápida.", "«Rápido» here says how they talk and doesn't change: «muy rápido»."], ["Me costó entender cuando hablan muy rápido.", "Mixed tenses. It's true in general: «me cuesta»."], ["Le cuesta entender cuando hablan muy rápido.", "«Le cuesta» is \"it's hard for him or her\". For you: «me cuesta»."]] },
 "m:24C:5": { w: [["Durante el despliegue, aprendí confiar en Dios.", "«Aprender» takes «a» before a verb: «aprendí a confiar»."], ["Durante el despliegue, aprendí a confiar a Dios.", "Trust in someone: «confiar en Dios»."], ["Durante el despliegue, aprenderé a confiar en Dios.", "Future. It happened: «aprendí»."]] },
 "m:24C:6": { w: [["Ojalá no se cae el sistema durante la inspección.", "Ojalá takes the subjunctive: «se caiga»."], ["Ojalá no se caiga la sistema durante la inspección.", "Sistema is masculine: «el sistema»."], ["Ojalá no se caigan el sistema durante la inspección.", "One system, singular: «se caiga»."]] },
 "m:24C:7": { w: [["Estaba escribiendo la letra cuando se me ocurría el coro.", "The hook came once and cut in: «se me ocurrió»."], ["Era escribiendo la letra cuando se me ocurrió el coro.", "The -iendo form goes with estar: «estaba escribiendo»."], ["Estaba escribiendo el letra cuando se me ocurrió el coro.", "Letra is feminine: «la letra»."]] },
 "m:24C:8": { w: [["Aunque era lejos de la iglesia, nunca dejé de rezar.", "You were the one far away: estar, «estaba lejos»."], ["Aunque estaba lejos de la iglesia, nunca dejé a rezar.", "«Dejar de» means \"to stop\": «nunca dejé de rezar»."], ["Aunque estaba lejos de la iglesia, nunca dejo de rezar.", "Present, \"I never stop\". Back then: «nunca dejé»."]] },
 "m:24C:9": { w: [["Extraño la Liturgia cuando soy lejos de casa.", "Where you are uses estar: «estoy lejos»."], ["Extrañé la Liturgia cuando estoy lejos de casa.", "Mixed tenses. It's true now: «extraño»."], ["Extraña la Liturgia cuando estoy lejos de casa.", "«Extraña» is he or she. You: «extraño»."]] },
 "m:24C:11": { w: [["Si me habías dicho que venían tus tíos, habría traído algo.", "An \"if\" that didn't happen in the past: «si me hubieras dicho»."], ["Si me hubieras dicho que venían tus tíos, había traído algo.", "The result of an unreal past: «habría traído»."], ["Si me hubieras dicho que venían tus tías, habría traído algo.", "«Tías» are aunts. Uncles: «tíos»."]] },
 "m:24C:22": { a: "Porque habla de un momento futuro", w: [["Porque habla del pasado", "«Lleguemos» is about a moment that hasn't come yet, not the past."], ["Porque habla de usted", "Usted has nothing to do with it. A future moment after cuando takes the subjunctive."], ["Por ninguna razón", "There is a reason: cuando + a future moment takes the subjunctive."]] },
 /* ---- wave 2: every other flagged item in L ---- */
 /* 0 How Horizonte works */
 "m:0:3": { w: [["¿Qué mes?", "«Mes» is \"month\". What's up: «¿qué más?»."], ["¿Qué es?", "«¿Qué es?» is \"what is it?\". What's up: «¿qué más?»."], ["¿Cuánto más?", "«¿Cuánto más?» is \"how much more?\". What's up: «¿qué más?»."]] },
 "m:0:7": { w: [["¡Claro que no!", "«¡Claro que no!» is \"of course not!\". Of course: «¡claro que sí!»."], ["¡Clara que sí!", "The phrase never changes: «¡claro que sí!»."], ["¡Caro que sí!", "«Caro» is \"expensive\". Of course: «¡claro que sí!»."]] },
 "m:0:11": { w: [["¿Cuántos vale?", "The price of one thing: «¿cuánto vale?»."], ["¿Cuánto valió?", "Past, \"how much was it?\". Now: «¿cuánto vale?»."], ["¿Cuándo vale?", "«Cuándo» is \"when\". How much: «¿cuánto?»."]] },
 /* 5E colors */
 "m:5E:6": { w: [["negro", "«Negro» is \"black\". White: «blanco»."], ["blando", "«Blando» is \"soft\". White: «blanco»."], ["banco", "«Banco» is \"bank\" or \"bench\". White: «blanco»."]] },
 /* 11A Base and help desk words */
 "m:11A:0": { w: [["el base", "Base is feminine: «la base»."], ["las bases", "That's plural, \"bases\". One: «la base»."], ["la red", "«la red» is \"network\". Base: «la base»."]] },
 "m:11A:3": { w: [["el red", "Red is feminine: «la red»."], ["las redes", "That's plural, \"networks\". One: «la red»."], ["la impresora", "«la impresora» is \"printer\". Network: «la red»."]] },
 "m:11A:6": { w: [["desempeñar", "«Desempeñar» is the verb \"to perform\". The noun: «desempeño»."], ["desempleo", "«Desempleo» is \"unemployment\". Performance: «desempeño»."], ["desafío", "«desafío» is \"challenge\". Performance: «desempeño»."]] },
 "m:11A:7": { w: [["desplegar", "«Desplegar» is the verb \"to deploy\". The noun: «despliegue»."], ["desplegado", "«Desplegado» is \"deployed\". The noun: «despliegue»."], ["la impresora", "«la impresora» is \"printer\". Deployment: «despliegue»."]] },
 "m:11A:9": { w: [["desafiar", "«Desafiar» is the verb \"to challenge\". The noun: «desafío»."], ["desafíos", "That's plural, \"challenges\". One: «desafío»."], ["desempeño", "«desempeño» is \"performance\". Challenge: «desafío»."]] },
 /* 11B On shift */
 "m:11B:4": { w: [["la soporte técnico", "Soporte is masculine: «el soporte técnico»."], ["el soporte técnica", "Técnico agrees with soporte: «técnico»."], ["la red", "«la red» is \"network\". Tech support: «el soporte técnico»."]] },
 "m:11B:10": { w: [["Déjeme revisando.", "After «déjeme», use the infinitive: «revisar»."], ["Déjeme revisé.", "«Revisé» is \"I checked\". After «déjeme»: «revisar»."], ["Me dejó revisar.", "«Me dejó» is \"he let me\". Let me: «déjeme»."]] },
 "m:11B:11": { w: [["Soy de turno.", "Being on shift uses estar: «estoy de turno»."], ["Estuve de turno.", "Past, \"I was on shift\". Now: «estoy»."], ["Estoy de turnos.", "The phrase is singular: «de turno»."]] },
 "m:11B:12": { w: [["¿Ya intentó reinició?", "After intentar, use the infinitive: «reiniciarlo»."], ["¿Ya intentará reiniciarlo?", "Future, \"will you try\". Did you try: «¿ya intentó?»."], ["¿Ya intenté reiniciarlo?", "«Intenté» is \"I tried\". You, usted: «intentó»."]] },
 "m:11B:13": { w: [["Arreglé computadores y redes.", "Past, \"I fixed\". What you do: «arreglo»."], ["Arregla computadores y redes.", "«Arregla» is he or she. You: «arreglo»."], ["Arreglo computador y redes.", "Plural: «computadores»."]] },
 "m:11B:14": { w: [["Llegué en cinco.", "Past, \"I got there\". You will: «llego»."], ["Llega en cinco.", "«Llega» is he or she. You: «llego»."], ["Llego a cinco.", "\"In five\" is «en cinco»."]] },
 "m:11B:15": { w: [["La red es caída.", "A state right now uses estar: «está caída»."], ["La red está caído.", "Red is feminine: «caída»."], ["La red estaba caída.", "Past, \"was down\". Now: «está»."]] },
 /* 11C Stories from the base (the job chapter) */
 "m:11C:0": { w: [["Durante el despliegue, aprendí confiar en Dios.", "«Aprender» takes «a» before a verb: «aprendí a confiar»."], ["Durante el despliegue, aprendí a confiar a Dios.", "Trust in someone: «confiar en Dios»."], ["Durante el despliegue, aprenderé a confiar en Dios.", "Future. It happened: «aprendí»."]] },
 "m:11C:1": { w: [["Ojalá no se cae el sistema durante la inspección.", "Ojalá takes the subjunctive: «se caiga»."], ["Ojalá no se caiga la sistema durante la inspección.", "Sistema is masculine: «el sistema»."], ["Ojalá no se caigan el sistema durante la inspección.", "One system, singular: «se caiga»."]] },
 "m:11C:2": { w: [["En cuanto termina el turno, te llamo.", "A future moment after «en cuanto» takes the subjunctive: «termine»."], ["En cuanto termine el turno, te llamé.", "Past, \"I called you\". You will: «te llamo»."], ["En cuanto termine la turno, te llamo.", "Turno is masculine: «el turno»."]] },
 "m:11C:3": { w: [["Ayer reiniciaba el servidor tres veces.", "A set number of times is preterite: «reinicié»."], ["Ayer reinició el servidor tres veces.", "«Reinició» is he or she. You: «reinicié»."], ["Ayer reinicié la servidor tres veces.", "Servidor is masculine: «el servidor»."]] },
 "m:11C:4": { w: [["Trabajé en la Fuerza Aérea.", "Past, \"I worked\". Now: «trabajo»."], ["Trabaja en la Fuerza Aérea.", "«Trabaja» is he or she. You: «trabajo»."], ["Trabajo por la Fuerza Aérea.", "Where you work: «en la Fuerza Aérea»."]] },
 "m:11C:5": { w: [["Estaba trabajando cuando se caía la red.", "The network went down once and cut in: «se cayó»."], ["Era trabajando cuando se cayó la red.", "The -ando form goes with estar: «estaba trabajando»."], ["Estaba trabajando cuando se cayó el red.", "Red is feminine: «la red»."]] },
 "m:11C:6": { w: [["Hoy soy de turno.", "Being on shift uses estar: «estoy de turno»."], ["Hoy estuve de turno.", "Past, \"I was\". Today, now: «estoy»."], ["Hoy está de turno.", "«Está» is he or she. You: «estoy»."]] },
 "m:11C:7": { w: [["¿Ya intentó apagó y prendió el computador?", "After intentar, use the infinitive: «apagar y prender»."], ["¿Ya intenté apagar y prender el computador?", "«Intenté» is \"I tried\". You, usted: «intentó»."], ["¿Ya intentó apagar y prender la computador?", "Computador is masculine: «el computador»."]] },
 "m:11C:9": { w: [["Cuando era desplegado, extrañaba mucho a mi novia.", "Being deployed is a state: «estaba desplegado»."], ["Cuando estaba desplegado, extrañaba mucho a mi novio.", "«Novio» is boyfriend. Girlfriend: «mi novia»."], ["Cuando estaba desplegado, extrañaban mucho a mi novia.", "«Extrañaban» is they. You: «extrañaba»."]] },
 "m:11D:0": { w: [["¿Ya intentó reinició?", "After intentar, use the infinitive: «reiniciarlo»."], ["¿Ya intentará reiniciarlo?", "Future, \"will you try\". Have you tried: «¿ya intentó?»."], ["¿Ya intenté reiniciarlo?", "«Intenté» is \"I tried\". You, usted: «intentó»."]] },
 /* 12A Colombian slang */
 "m:12A:2": { w: [["rumbea", "«Rumbea» is \"he or she parties\". The infinitive: «rumbear»."], ["la rumba", "«La rumba» is the party itself. To party: «rumbear»."], ["chévere", "«chévere» is \"cool\". To party: «rumbear»."]] },
 "m:12A:3": { w: [["juicioso", "«juicioso» is \"diligent\". Tough or impressive: «berraco»."], ["la berraquera", "«La berraquera» is the noun, guts or something amazing. As a describing word: «berraco»."], ["a la orden", "«a la orden» is \"at your service\". Tough: «berraco»."]] },
 "m:12A:6": { w: [["mi llavero", "«Llavero» is a keychain. Buddy: «mi llave»."], ["mis llaves", "That's plural, \"my keys\". Buddy: «mi llave»."], ["el tinto", "«el tinto» is black coffee. Buddy: «mi llave»."]] },
 "m:12A:8": { w: [["lista", "As \"okay, deal\" it never changes: «listo»."], ["lento", "«Lento» is \"slow\". Okay, deal: «listo»."], ["la vaina", "«la vaina» is \"the thing\". Okay, deal: «listo»."]] },
 "m:12A:9": { w: [["barato", "«Barato» is \"cheap\". Awesome: «bacano»."], ["juicioso", "«juicioso» is \"diligent\". Awesome: «bacano»."], ["a la orden", "«a la orden» is \"at your service\". Awesome: «bacano»."]] },
 /* 12B Ordering and manners */
 "m:12B:1": { w: [["A la hora", "«A la hora» is \"on time\". At your service: «a la orden»."], ["En la orden", "The phrase is «a la orden»."], ["A la obra", "«A la obra» is \"to work!\". At your service: «a la orden»."]] },
 "m:12B:3": { a: "Un café negro", w: [["Un vino tinto", "«Vino tinto» is red wine. In Colombia «un tinto» on its own is a small black coffee."], ["Un chocolate caliente", "Hot chocolate is «chocolate». A tinto is black coffee."], ["Un jugo de fruta", "Juice is «jugo». A tinto is black coffee."]] },
 "m:12B:4": { w: [["Soy mamado.", "Worn out right now: estar, «estoy mamado»."], ["Estoy mamada.", "Feminine form. You're a man: «mamado»."], ["Estaba mamado.", "Past, \"I was\". Right now: «estoy»."]] },
 "m:12B:5": { w: [["Es lo que había.", "Past, \"it's what there was\". The phrase: «es lo que hay»."], ["Está lo que hay.", "The phrase uses ser: «es lo que hay»."], ["Es lo que soy.", "«Lo que soy» is \"what I am\". The phrase: «es lo que hay»."]] },
 "m:12B:6": { w: [["Qué penas.", "The phrase is singular: «qué pena»."], ["Qué bueno.", "«Qué bueno» is \"how nice\". My bad: «qué pena»."], ["Qué miedo.", "«Qué miedo» is \"how scary\". My bad: «qué pena»."]] },
 "m:12B:7": { w: [["Tranquilo, no pasa algo.", "Spanish doubles the negative: «no pasa nada»."], ["Tranquilo, no pasa nadie.", "«Nadie» is \"nobody\". No worries: «no pasa nada»."], ["Tranquilo, no paso nada.", "«Paso» is \"I pass\". The phrase: «no pasa nada»."]] },
 "m:12B:8": { w: [["¡De uno!", "The slang never changes: «¡de una!»."], ["¡De nada!", "«¡De nada!» is \"you're welcome\". For sure: «¡de una!»."], ["Qué pena.", "«Qué pena» is \"my bad\". For sure: «¡de una!»."]] },
 "m:12B:9": { w: [["Hablado en serio...", "«Hablado» is \"spoken\". Real talk: «hablando»."], ["Hablando de serio...", "The phrase is «en serio»."], ["Hablando en seria...", "The phrase never changes: «en serio»."]] },
 /* 12C Everyday words */
 "m:12C:0": { w: [["medicina", "«Medicina» is \"medicine\". Doctor: «médico»."], ["mágico", "«Mágico» is \"magic\". Doctor: «médico»."], ["baño", "«baño» is \"bathroom\". Doctor: «médico»."]] },
 "m:12C:1": { w: [["fiestas", "That's plural, \"parties\". One: «fiesta»."], ["festivo", "«Festivo» is a public holiday. Party: «fiesta»."], ["tienda", "«tienda» is \"store\". Party: «fiesta»."]] },
 "m:12C:2": { w: [["cabezas", "That's plural, \"heads\". One: «cabeza»."], ["cabello", "«Cabello» is \"hair\". Head: «cabeza»."], ["baño", "«baño» is \"bathroom\". Head: «cabeza»."]] },
 "m:12C:3": { w: [["solos", "«Solos» is \"alone\". Together: «juntos»."], ["jugos", "«Jugos» is \"juices\". Together: «juntos»."], ["llave", "«llave» is \"key\". Together: «juntos»."]] },
 "m:12C:4": { w: [["viajes", "That's plural, \"trips\". One: «viaje»."], ["viajar", "«Viajar» is the verb \"to travel\". Trip: «viaje»."], ["playa", "«playa» is \"beach\". Trip: «viaje»."]] },
 "m:12C:5": { w: [["chismoso", "«Chismoso» is \"gossipy\". Cool: «chévere»."], ["chéveres", "Plural. For one thing, \"cool\" is «chévere»."], ["lento", "«lento» is \"slow\". Cool: «chévere»."]] },
 "m:12C:6": { w: [["peores", "That's plural. Worse: «peor»."], ["mejor", "«Mejor» is \"better\". Worse: «peor»."], ["pero", "«Pero» is \"but\". Worse: «peor»."]] },
 "m:12C:7": { w: [["cumpleaño", "The word always ends in -s: «el cumpleaños»."], ["años", "«Años» is \"years\". Birthday: «cumpleaños»."], ["playa", "«playa» is \"beach\". Birthday: «cumpleaños»."]] },
 "m:12C:8": { w: [["casado", "«Casado» is \"married\". Tired: «cansado»."], ["cansancio", "«Cansancio» is the noun \"tiredness\". Tired: «cansado»."], ["enfermo", "«enfermo» is \"sick\". Tired: «cansado»."]] },
 "m:12C:9": { w: [["montañas", "That's plural, \"mountains\". One: «montaña»."], ["mañana", "«Mañana» is \"tomorrow\" or \"morning\". Mountain: «montaña»."], ["playa", "«playa» is \"beach\". Mountain: «montaña»."]] },
 "m:12C:11": { w: [["baños", "That's plural, \"bathrooms\". One: «baño»."], ["bañar", "«Bañar» is the verb \"to bathe\". Bathroom: «baño»."], ["año", "«Año» is \"year\". Bathroom: «baño»."]] },
 /* 12D Cartagena Spanish */
 "m:12D:2": { w: [["¿Cuánto es lo más?", "«Lo más» is \"the most\". Best price: «lo menos»."], ["¿Cuándo es lo menos?", "«Cuándo» is \"when\". How much: «¿cuánto?»."], ["¿Cuánto vale?", "«¿Cuánto vale?» only asks the price. To bargain: «¿cuánto es lo menos?»."]] },
 "m:12D:10": { w: [["el cachaco / la cachaca", "«Cachaco» is someone from the interior, like Bogotá."], ["el barranquillero / la barranquillera", "«Barranquillero» is someone from Barranquilla. From Cartagena: «cartagenero»."], ["el cartagenera / la cartagenero", "Article and ending must match: «el cartagenero / la cartagenera»."]] },
 "m:12H:4": { w: [["La comida 'tá buenísimo", "Comida is feminine: «buenísima»."], ["La comida 'taba buenísima", "«'Taba» is estaba, \"was\". Is: «'tá»."], ["La comida 'tán buenísima", "One food, singular: «'tá»."]] },
 /* 19A / 19G */
 "m:19A:1": { w: [["extraño", "«Extraño» is \"I miss\". The infinitive: «extrañar»."], ["extrañé", "Past, \"I missed\". The infinitive: «extrañar»."], ["casarse", "«casarse» is \"to get married\". To miss: «extrañar»."]] },
 "m:19A:9": { w: [["sobremesas", "That's plural. The habit: «sobremesa»."], ["la mesa", "«La mesa» is the table itself. The talk after the meal: «sobremesa»."], ["el postre", "«El postre» is dessert. The talk after the meal: «sobremesa»."]] },
 "m:19G:6": { a: "el día después de mañana", w: [["anteayer", "«Anteayer» is the day before yesterday. Pasado mañana is the day after tomorrow."], ["mañana por la mañana", "That's tomorrow morning. Pasado mañana is the day after tomorrow."], ["la próxima semana", "That's next week. Pasado mañana is the day after tomorrow."]] },
 /* 20D Studio verbs */
 "m:20D:0": { w: [["grabó", "Past, \"he or she recorded\". The infinitive: «grabar»."], ["la grabación", "«La grabación» is the noun, \"recording\". To record: «grabar»."], ["mezclar", "«mezclar» is \"to mix\". To record: «grabar»."]] },
 "m:20D:2": { w: [["compuso", "Past, \"he or she composed\". The infinitive: «componer»."], ["compongo", "«Compongo» is \"I compose\". The infinitive: «componer»."], ["cantar", "«cantar» is \"to sing\". To compose: «componer»."]] },
 "m:20D:4": { w: [["ensayo", "«Ensayo» is \"I rehearse\" or \"a rehearsal\". The infinitive: «ensayar»."], ["ensayó", "Past, \"he or she rehearsed\". The infinitive: «ensayar»."], ["grabar", "«grabar» is \"to record\". To rehearse: «ensayar»."]] },
 "m:20D:6": { w: [["canto", "«Canto» is \"I sing\". The infinitive: «cantar»."], ["cantó", "Past, \"he or she sang\". The infinitive: «cantar»."], ["contar", "«Contar» is \"to count\" or \"to tell\". To sing: «cantar»."]] },
 "m:20D:8": { w: [["subo", "«Subo» is \"I upload\". The infinitive: «subir»."], ["subió", "Past, \"he or she uploaded\". The infinitive: «subir»."], ["bajar", "«Bajar» is \"to download\" or \"to go down\". To upload: «subir»."]] },
 "m:20D:10": { w: [["produzco", "«Produzco» is \"I produce\". The infinitive: «producir»."], ["produjo", "Past, \"he or she produced\". The infinitive: «producir»."], ["grabar", "«grabar» is \"to record\". To produce: «producir»."]] },
 /* 22A / 22E / 22C:17 */
 "m:22A:1": { w: [["el oración", "Oración is feminine: «la oración»."], ["orar", "«Orar» is the verb \"to pray\". Prayer: «la oración»."], ["la fe", "«la fe» is \"faith\". Prayer: «la oración»."]] },
 "m:22A:6": { w: [["el Divina Liturgia", "Liturgia is feminine: «la Divina Liturgia»."], ["la Divino Liturgia", "Divina agrees with Liturgia: «la Divina Liturgia»."], ["el ícono", "«el ícono» is \"icon\". The Divine Liturgy: «la Divina Liturgia»."]] },
 "m:22E:2": { w: [["Padre nuestro, que eres en el cielo...", "Being in a place uses estar: «que estás en el cielo»."], ["Padre nuestro, que está en el cielo...", "The prayer speaks to God as tú: «que estás»."], ["Padre nuestro, que estabas en el cielo...", "Past. The prayer is now: «que estás»."]] },
 "m:22C:17": { w: [["Por sus compañeros de trabajo", "He didn't mention his coworkers. He prayed for his family and Emily's."], ["Por nadie", "He did pray for someone: his family and Emily's."], ["Por el coro", "The choir was singing, but he prayed for his family and Emily's."]] },
 /* 24B Connectors */
 "m:24B:0": { w: [["saludo", "«Saludo» is \"greeting\". Health: «salud»."], ["saludar", "«Saludar» is \"to greet\". Health: «salud»."], ["además", "«además» is \"besides\". Health: «salud»."]] },
 "m:24B:1": { w: [["malentendidos", "That's plural. One: «malentendido»."], ["entendido", "«Entendido» is \"understood\". Misunderstanding: «malentendido»."], ["vergüenza", "«vergüenza» is \"embarrassment\". Misunderstanding: «malentendido»."]] },
 "m:24B:2": { w: [["dejo", "«Dejo» is \"I leave\". The infinitive: «dejar»."], ["dejó", "Past, \"he or she left\". The infinitive: «dejar»."], ["lograr", "«lograr» is \"to achieve\". To leave or let: «dejar»."]] },
 "m:24B:3": { w: [["¿y qué?", "«¿Y qué?» is \"so what?\". Right?: «¿sí o qué?»."], ["¿qué sí?", "The word order is fixed: «¿sí o qué?»."], ["berraco", "«berraco» is \"tough\". Right?: «¿sí o qué?»."]] },
 "m:24B:5": { w: [["agradezco", "«Agradezco» is \"I'm grateful\". The infinitive: «agradecer»."], ["agradeció", "Past, \"he or she thanked\". The infinitive: «agradecer»."], ["acordarse", "«acordarse» is \"to remember\". To be grateful for: «agradecer»."]] },
 "m:24B:6": { w: [["para fin", "The phrase is «por fin»."], ["por eso", "«Por eso» is \"that's why\". Finally: «por fin»."], ["de repente", "«de repente» is \"suddenly\". Finally: «por fin»."]] },
 "m:24B:7": { w: [["agobio", "«Agobio» is the noun, \"stress\". Overwhelmed: «agobiado»."], ["agobiar", "«Agobiar» is \"to overwhelm\" someone. Overwhelmed: «agobiado»."], ["aunque", "«aunque» is \"although\". Overwhelmed: «agobiado»."]] },
 "m:24B:8": { w: [["logro", "«Logro» is \"I achieve\" or \"an achievement\". The infinitive: «lograr»."], ["logró", "Past, \"he or she achieved\". The infinitive: «lograr»."], ["dejar", "«dejar» is \"to leave / let\". To achieve: «lograr»."]] },
 "m:24B:9": { w: [["juicio", "«Juicio» is \"judgment\" or a trial. Diligent: «juicioso»."], ["jugoso", "«Jugoso» is \"juicy\". Diligent: «juicioso»."], ["además", "«además» is \"besides\". Diligent: «juicioso»."]] },
 "m:24B:10": { w: [["leyes", "That's plural, \"laws\". One: «ley»."], ["leer", "«Leer» is \"to read\". Law: «ley»."], ["rey", "«Rey» is \"king\". Law: «ley»."]] },
 "m:24B:11": { w: [["aprovecho", "«Aprovecho» is \"I make the most of\". The infinitive: «aprovechar»."], ["aprovechó", "Past. The infinitive: «aprovechar»."], ["apenas", "«apenas» is \"barely\". To make the most of: «aprovechar»."]] },
 "m:24B:12": { w: [["mientes", "«Mientes» is \"you lie\". While: «mientras»."], ["además", "«además» is \"besides\". While: «mientras»."], ["por fin", "«por fin» is \"finally\". While: «mientras»."]] },
 "m:24B:13": { w: [["me quedo", "«Me quedo» is \"I stay\". The infinitive: «quedarse»."], ["se quedó", "Past, \"he or she stayed\". The infinitive: «quedarse»."], ["preocuparse", "«preocuparse» is \"to worry\". To stay: «quedarse»."]] }
};
const PRIORITY = ['19B', '19C', '20B', '20C', '22B', '22C', '24A', '24C'];
/* flagged by the audit (word-overlap check) but kept on purpose */
const MP = 'already a one-feature contrast set the overlap check misses';
const KEPT = {
 "m:19C:21": "options are dishes from the same dinner story", "m:20C:18": "options are reasons from the same studio story", "m:20C:20": "options are counts from the same story",
 "m:11C:18": "options are causes from the same help-desk story", "m:11C:21": "options are habits from the same story",
 "m:0:0": MP, "m:0:1": MP, "m:0:2": MP, "m:0:4": MP, "m:0:5": MP, "m:0:6": MP, "m:0:8": MP, "m:0:9": MP, "m:0:10": MP,
 "m:9D:8": MP, "m:9G:7": MP, "m:1F:5": MP, "m:8E:6": MP, "m:18C:6": MP, "m:18C:7": MP, "m:18F:2": MP, "m:18F:4": MP, "m:18F:5": MP, "m:18F:6": MP,
 "m:19F:0": MP, "m:19F:3": MP, "m:12B:0": MP, "m:12H:0": MP, "m:12H:2": MP, "m:12H:3": MP, "m:12K:1": MP, "m:12K:3": MP, "m:24F:0": MP, "m:24F:1": MP, "m:24F:3": MP,
 "m:19G:7": "options are time words from the same lesson"
};
/* 12G «What does X mean?»: options were English glosses; now Spanish paraphrases (makeQ still shows fx160b's FLIPM160b frame) */
P["m:12G:0"] = { a: "¿Qué más? ¿Cómo vas?", w: [["¿Qué hay de comer?", "It sounds like \"what is there?\", but it's the costeño greeting, like «¿qué más?»."], ["¿Qué es eso?", "It isn't asking what something is. It's a greeting, like «¿qué más?»."], ["¿Qué hora es?", "It isn't asking the time. It's a greeting, like «¿qué más?»."]] };
P["m:12G:2"] = { a: "mi amigo", w: [["la llave de mi casa", "Word for word «llave» is a key, but «mi llave» is your buddy: «mi amigo»."], ["mi jefe", "«Mi jefe» is my boss. «Mi llave» is your buddy: «mi amigo»."], ["mi novia", "«Mi novia» is my girlfriend. «Mi llave» is your buddy: «mi amigo»."]] };
P["m:12G:12"] = { a: "alguien del interior, como de Bogotá", w: [["alguien de la costa, como de Cartagena", "That's a costeño. A cachaco is from the interior, like Bogotá."], ["alguien de otro país", "A foreigner is «un extranjero». A cachaco is from the interior, like Bogotá."], ["un alboroto, un desorden", "That's «el bololó». A cachaco is a person from the interior."]] };
/* 22C:11 faith lesson: no deployment (same verbs, civilian trip) */
P["m:22C:11"] = { q: "Durante el viaje, yo ___ todas las noches aunque no había iglesia cerca. (orar)",
  w: [["oro", "«Oro» is present. A habit back then takes the imperfect: «oraba»."], ["oré", "«Oré» is a finished, one-time past. Every night back then: «oraba»."], ["oraré", "«Oraré» is future. A past habit: «oraba»."]] };
const REST_OLD = '"m:22C:11":["Le cuentas a Tía Tachi: Durante el despliegue, yo ___ todas las noches aunque no había sacerdote. (orar)","You tell Tía Tachi: During the deployment, I prayed every night even though there was no priest."]';
const REST_NEW = '"m:22C:11":["Le cuentas a Tía Tachi: Durante el viaje, yo ___ todas las noches aunque no había iglesia cerca. (orar)","You tell Tía Tachi: During the trip, I prayed every night even though there was no church nearby."]';
/* stem / why rewrites (no US-military flavour outside the job chapter) */
P["m:24C:5"] = { q: "Say it in Spanish: \"During the trip, I learned to trust God.\"", a: "Durante el viaje, aprendí a confiar en Dios.", why: "\"During the trip, I learned to trust God.\" = «Durante el viaje, aprendí a confiar en Dios.»",
  w: [["Durante el viaje, aprendí confiar en Dios.", "«Aprender» takes «a» before a verb: «aprendí a confiar»."], ["Durante el viaje, aprendí a confiar a Dios.", "Trust in someone: «confiar en Dios»."], ["Durante el viaje, aprenderé a confiar en Dios.", "Future. It happened: «aprendí»."]] };

function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx163b: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function lineOf(s, prefix) {
  const i = s.indexOf(prefix); if (i < 0) throw new Error('fx163b: missing ' + prefix);
  const j = s.indexOf('\n', i); return { i, j, body: s.slice(i + prefix.length, j).trim().replace(/;\s*$/, '') };
}
function loadData(s) {
  return { L: JSON.parse(lineOf(s, 'const L = ').body), EXPL: JSON.parse(lineOf(s, 'const EXPL=').body) };
}
function runtime() {
  const W = {}; Object.keys(P).forEach(id => { W[id] = { w: P[id].w }; ['a', 'q', 'why'].forEach(k => { if (P[id][k]) W[id][k] = P[id][k] }) });
  return `(function(){if(window.HZfx163b)return;var W163b=${JSON.stringify(W)};
var LOG163b={items:0,expl:0};
function apply163b(){var IT=window.ITEMS||(typeof ITEMS!=="undefined"?ITEMS:null);if(!IT)return;var EX=(typeof EXPL!=="undefined"&&EXPL)||null;
 IT.forEach(function(it){if(!it||!Object.prototype.hasOwnProperty.call(W163b,it.id))return;var F=W163b[it.id];
  if(F.a)it.a=F.a;if(F.q)it.q=F.q;if(F.why)it.why=F.why;it.wrong=F.w.map(function(x){return x[0]});LOG163b.items++;
  if(EX){var o={};F.w.forEach(function(x){o[x[0]]=x[1]});EX[it.id]={s:(EX[it.id]&&EX[it.id].s)||null,w:o};LOG163b.expl++}})}
try{apply163b()}catch(e){window.HZ163berr=String(e&&e.stack||e)}
window.HZfx163b={W:W163b,log:LOG163b};})();`;
}
function patch(s) {
  if (s.includes(MARK) || s.includes('<script id="fx163b_rt">')) throw new Error('fx163b already applied');
  const { L, EXPL } = loadData(s);
  const byId = {}; L.forEach(l => l.mcq.forEach((m, i) => { byId['m:' + l.id + ':' + i] = m }));
  /* 1. options inside L: anchor = stem + old option array (unique), keep stem and why */
  const Lline = lineOf(s, 'const L = ');
  let body = s.slice(Lline.i, Lline.j);
  for (const id of Object.keys(P)) {
    const m = byId[id]; if (!m) throw new Error('fx163b: no item ' + id);
    const a = P[id].a || m[1][0];
    const opts = [a].concat(P[id].w.map(x => x[0]));
    body = rep(body, '[' + JSON.stringify(m[0]) + ',' + JSON.stringify(m[1]) + ',' + JSON.stringify(m[2]) + ']',
      '[' + JSON.stringify(P[id].q || m[0]) + ',' + JSON.stringify(opts) + ',' + JSON.stringify(P[id].why || m[2]) + ']');
  }
  s = s.slice(0, Lline.i) + body + s.slice(Lline.j);
  /* 2. EXPL notes: replace the item's entry (or add it) */
  const Eline = lineOf(s, 'const EXPL=');
  let eb = s.slice(Eline.i, Eline.j);
  for (const id of Object.keys(P)) {
    const o = {}; P[id].w.forEach(x => { o[x[0]] = x[1] });
    const neu = JSON.stringify(id) + ':' + JSON.stringify({ s: (EXPL[id] && EXPL[id].s) || null, w: o });
    if (EXPL[id]) eb = rep(eb, JSON.stringify(id) + ':' + JSON.stringify(EXPL[id]), neu);
    else eb = rep(eb, 'const EXPL={', 'const EXPL={' + neu + ',');
  }
  s = s.slice(0, Eline.i) + eb + s.slice(Eline.j);
  /* 2b. fx160b's Spanish situation line for 22C:11 */
  s = rep(s, REST_OLD, REST_NEW);
  /* 3. runtime re-assert after fx161c */
  const rt = runtime();
  if (/Math\.random/.test(rt)) throw new Error('fx163b: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx163b: runtime contains a closing script tag');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx163b: no </body>');
  return s.slice(0, i) + '<script id="fx163b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, P, PRIORITY, KEPT, loadData };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx163b already applied');
  if (!s.includes('var FIX161c=')) throw new Error('fx163b: run after fx161c');
  s = patch(s);
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx163b ok: ' + Object.keys(P).length + ' items');
}
