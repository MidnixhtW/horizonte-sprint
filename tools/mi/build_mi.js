// Builds data/mi_espanol.json and the 30-day plan report for «Mi español» (s124).
// Usage: node build_mi.js <phrases.txt> <projectDir>
const fs = require('fs');
const path = require('path');
const [, , SRC, OUT] = process.argv;

// ---------- phrases ----------
const REG = {
  U: who => 'Usted: respect for an elder, made warm with «qué gusto», «cuénteme», her name and a smile. Switch to tú only when they invite it («tutéame», «no me trates de usted»).',
  T: who => who === 'emily' ? 'Tú: always with Emily.' : 'Tú: Emily, Tari, Fredo, the cousins and anyone your age. Rina and Baye may tú you; you still usted them.',
  N: () => 'No tú/usted form: works the same with everyone.'
};
const phrases = [];
let day = 0;
for (const raw of fs.readFileSync(SRC, 'utf8').split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  if (line.startsWith('@')) { day = +line.slice(1); continue; }
  const f = line.split('|');
  if (f.length < 8) throw new Error('Bad line: ' + line);
  const [fn, who, R, stage, freq, en, es, lit, note = ''] = f;
  phrases.push({
    id: 'p' + String(phrases.length + 1).padStart(3, '0'),
    en, es, lit, fn, who,
    reg: R === 'U' ? 'usted' : R === 'T' ? 'tú' : 'tú/usted',
    reg_note: REG[R](who),
    day, stage: +stage, freq,
    ...(note ? { note } : {})
  });
}
// checks
const FNS = 'greet respect about-me ask-back react opinion faith music food plans past feelings jokes rescue goodbye emily'.split(' ');
const WHO = 'rina baye tachi cousins tari emily any'.split(' ');
const seen = new Map();
for (const p of phrases) {
  if (!FNS.includes(p.fn)) throw new Error('fn ' + p.fn + ' ' + p.id);
  if (!WHO.includes(p.who)) throw new Error('who ' + p.who + ' ' + p.id);
  if (!['high', 'med', 'low'].includes(p.freq)) throw new Error('freq ' + p.id);
  if (!(p.stage >= 1 && p.stage <= 5)) throw new Error('stage ' + p.id);
  if (!(p.day >= 1 && p.day <= 30)) throw new Error('day ' + p.id);
  if (/vosotros|vuestr|\b(habéis|tenéis|sois|queréis)\b|ordenador|coche|móvil|zumo|vale\b|guay|tío\b|colega/i.test(p.es)) throw new Error('Spain word ' + p.id + ' ' + p.es);
  const k = p.es.toLowerCase().replace(/[¡!¿?.,«»]/g, '').trim();
  if (seen.has(k)) throw new Error('dup ' + p.id + ' = ' + seen.get(k) + ': ' + p.es);
  seen.set(k, p.id);
}
// s125: the whole rescue kit lands in week 1, «¿Y usted?» on day 1, and a few day-2 fillers move to week 2.
// Moving a phrase changes its day only; ids stay stable (saves and FSRS cards are keyed by id).
const DAYMOVE = { '¿Y usted?': 1, '¿Cómo?': 2, 'Amor, ¿qué dijo?': 2, '¿O sea que...?': 2, 'Se está cortando.': 3, '¿Me lo escribe por WhatsApp?': 3,
  'Más o menos entendí.': 4, '¿Me lo explica de otra forma?': 5, 'Espérense, uno por uno, jaja.': 6, '¿Es como...?': 6, 'No sé cómo decirlo, pero...': 7,
  '¡Eso es así!': 8, 'Es lo que hay.': 9, 'No me importa.': 10 };
for (const [es, d] of Object.entries(DAYMOVE)) { const p = phrases.find(x => x.es === es); if (!p) throw new Error('DAYMOVE missing ' + es); p.day = d; }
const byEs = es => { const p = phrases.find(x => x.es === es); if (!p) throw new Error('missing phrase ' + es); return p.id; };

// ---------- stories ----------
const S = (id, title, d7es, d7en, d25es, d25en, fill) => ({ id, title,
  day7: { level: 'A1', es: d7es, en: d7en },
  day25: { level: 'A2', es: d25es, en: d25en },
  ...(fill ? { fill_in: fill } : {}) });
const stories = [
  S('s01', 'Quién soy (who I am)',
    ['Hola, soy [nombre].', 'Tengo veinticuatro años y soy de Estados Unidos.', 'Estoy en la Fuerza Aérea.', 'Soy el novio de Emily.', 'Estoy aprendiendo español.'],
    ['Hi, I\'m [name].', 'I\'m 24 and I\'m from the United States.', 'I\'m in the Air Force.', 'I\'m Emily\'s boyfriend.', 'I\'m learning Spanish.'],
    ['Mucho gusto, soy [nombre].', 'Tengo veinticuatro años, soy de Estados Unidos y estoy en la Fuerza Aérea, igual que Tari.', 'Soy callado, pero escucho mucho.', 'En mi tiempo libre hago música y juego videojuegos.', 'Y soy el novio de Emily, que es lo más importante, jaja.'],
    ['Nice to meet you, I\'m [name].', 'I\'m 24, I\'m from the States and I\'m in the Air Force, same as Tari.', 'I\'m quiet, but I listen a lot.', 'In my free time I make music and play video games.', 'And I\'m Emily\'s boyfriend, which is the most important part, lol.'],
    ['[nombre]']),
  S('s02', 'Mi trabajo (my work, kept general)',
    ['Trabajo en la Fuerza Aérea.', 'Trabajo mucho.', 'Llego a la casa cansado.', 'Pero me gusta mi trabajo.', 'El viernes estoy libre.'],
    ['I work in the Air Force.', 'I work a lot.', 'I get home tired.', 'But I like my job.', 'I\'m off on Friday.'],
    ['Trabajo en la Fuerza Aérea.', 'Los días son largos y a veces llego molido.', 'No puedo contar mucho del trabajo, pero me gusta, porque ayudo a la gente.', 'Ahora estoy estudiando para un ascenso.', 'Tari también está en la Fuerza Aérea, así que nos entendemos.'],
    ['I work in the Air Force.', 'The days are long and sometimes I get home wrecked.', 'I can\'t say much about work, but I like it, because I help people.', 'Right now I\'m studying for a promotion.', 'Tari is in the Air Force too, so we get each other.']),
  S('s03', 'Mi música (my music)',
    ['Hago música.', 'Mi nombre artístico es Empathik.', 'Hago beats y lofi.', 'Mi música es tranquila.', 'Está en Spotify.'],
    ['I make music.', 'My artist name is Empathik.', 'I make beats and lofi.', 'My music is chill.', 'It\'s on Spotify.'],
    ['Hago música con el nombre de Empathik.', 'Más que todo hago beats y lofi, música tranquila para estudiar o descansar.', 'Todo lo hago en el computador, de noche, después del trabajo.', 'Ahora quiero aprender champeta y salsa, porque la música de Cartagena es muy bacana.', 'De pronto un día hago un beat con champeta.'],
    ['I make music under the name Empathik.', 'Mostly beats and lofi, chill music for studying or resting.', 'I make it all on my computer, at night, after work.', 'Now I want to learn champeta and salsa, because Cartagena\'s music is so cool.', 'Maybe one day I\'ll make a champeta beat.']),
  S('s04', 'Mi fe (my faith and Orthodoxy)',
    ['Soy cristiano ortodoxo.', 'Los domingos voy a la Divina Liturgia.', 'Es como la misa.', 'Rezo todos los días.', 'La fe es muy importante para mí.'],
    ['I\'m Orthodox Christian.', 'On Sundays I go to the Divine Liturgy.', 'It\'s like the Mass.', 'I pray every day.', 'Faith is really important to me.'],
    ['Soy cristiano ortodoxo; me recibieron en la Iglesia con la crismación.', 'Los domingos voy a la Divina Liturgia, que se parece mucho a la misa.', 'Ortodoxos y católicos tenemos los mismos sacramentos, y también queremos mucho a la Virgen y a los santos.', 'La diferencia más grande es lo del papa.', 'Para mí, lo importante es que todos amamos a Cristo.'],
    ['I\'m Orthodox Christian; I was received into the Church through chrismation.', 'On Sundays I go to the Divine Liturgy, which is a lot like the Mass.', 'Orthodox and Catholics have the same sacraments, and we also love the Virgin Mary and the saints.', 'The biggest difference is the Pope thing.', 'For me, what matters is that we all love Christ.']),
  S('s05', 'Cómo conocí a Emily (how I met Emily)',
    ['Conocí a Emily en [lugar].', 'Ella es muy linda y muy inteligente.', 'Hablamos por horas.', 'Al principio yo estaba nervioso.', 'Ahora es mi novia y la quiero mucho.'],
    ['I met Emily [where].', 'She\'s really pretty and really smart.', 'We talked for hours.', 'At first I was nervous.', 'Now she\'s my girlfriend and I love her a lot.'],
    ['Conocí a Emily en [lugar], hace [tiempo].', 'Ese día hablamos por horas, y ella me contó de su familia y de Cartagena.', 'Al principio yo estaba nervioso, porque no sabía qué decir.', 'Ella se reía de mis chistes, aunque eran malos, jaja.', 'Desde ahí estamos juntos, y por ella hoy estoy aquí, hablando español con ustedes.'],
    ['I met Emily [where], [time] ago.', 'That day we talked for hours, and she told me about her family and Cartagena.', 'At first I was nervous, because I didn\'t know what to say.', 'She laughed at my jokes, even though they were bad, lol.', 'We\'ve been together since, and because of her I\'m here today, speaking Spanish with you.'],
    ['[lugar]', '[tiempo]']),
  S('s06', 'Por qué aprendo español (why I\'m learning)',
    ['Estoy aprendiendo español por la familia de Emily.', 'Quiero hablar con la señorita Rina.', 'Quiero entender a todos en la mesa.', 'Es difícil, pero me gusta.', 'Practico todos los días.'],
    ['I\'m learning Spanish for Emily\'s family.', 'I want to talk with Ms. Rina.', 'I want to understand everyone at the table.', 'It\'s hard, but I like it.', 'I practice every day.'],
    ['Estoy aprendiendo español porque la familia de Emily es muy importante para mí.', 'Antes me quedaba callado en la mesa, porque no entendía nada.', 'Ahora entiendo más de lo que hablo, y cada día un poquito más.', 'Siendo realista, me falta mucho, pero lo estoy disfrutando.', 'Quiero hablar con ustedes, no solo sonreír.'],
    ['I\'m learning Spanish because Emily\'s family really matters to me.', 'Before, I\'d go quiet at the table, because I didn\'t understand anything.', 'Now I understand more than I speak, and a bit more every day.', 'Realistically, I have a long way to go, but I\'m enjoying it.', 'I want to talk with you, not just smile.']),
  S('s07', 'La comida que me encanta (food I love)',
    ['Me encanta la comida.', 'Siempre tengo hambre, jaja.', 'Me encantan los patacones.', 'Quiero probar la arepa de huevo.', 'La comida de la señorita Rina es deliciosa.'],
    ['I love food.', 'I\'m always hungry, lol.', 'I love patacones.', 'I want to try arepa de huevo.', 'Ms. Rina\'s food is delicious.'],
    ['Yo soy de buen comer, la verdad.', 'En Estados Unidos como mucha hamburguesa, pero la comida colombiana es otro nivel.', 'Me encantan los patacones, y quiero probar la arepa de huevo de Cartagena.', 'A la señorita Rina todo le queda delicioso.', 'Y en Italia, la pasta... ¡qué locura!'],
    ['I\'m a big eater, honestly.', 'In the States I eat a lot of burgers, but Colombian food is another level.', 'I love patacones, and I want to try Cartagena\'s arepa de huevo.', 'Everything Ms. Rina makes comes out delicious.', 'And in Italy, the pasta... that\'s wild!']),
  S('s08', 'Mi familia (my family)',
    ['Mi familia vive en Estados Unidos.', 'Mi mamá se llama [nombre].', 'Tengo [número] hermanos.', 'Los quiero mucho.', 'Los extraño.'],
    ['My family lives in the States.', 'My mom\'s name is [name].', 'I have [number] siblings.', 'I love them a lot.', 'I miss them.'],
    ['Mi familia vive en [ciudad], en Estados Unidos.', 'Mi mamá se llama [nombre] y tengo [número] hermanos.', 'No los veo mucho por el trabajo, pero hablamos por teléfono.', 'Mi familia y la de Emily son distintas, pero las dos son muy unidas.', 'Ojalá un día se conozcan.'],
    ['My family lives in [city], in the States.', 'My mom\'s name is [name] and I have [number] siblings.', 'I don\'t see them much because of work, but we talk on the phone.', 'My family and Emily\'s are different, but both are really close.', 'I hope they meet someday.'],
    ['[ciudad]', '[nombre]', '[número]']),
  S('s09', 'Una historia chistosa (a funny story)',
    ['Un día dije «realisticalmente».', 'Emily se rio mucho.', 'Esa palabra no existe, jaja.', 'Se dice «siendo realista».', 'Ahora lo digo bien.'],
    ['One day I said "realisticalmente".', 'Emily laughed a lot.', 'That word doesn\'t exist, lol.', 'You say "siendo realista".', 'Now I say it right.'],
    ['Una vez, hablando con Emily, dije «realisticalmente», muy seguro de mí mismo.', 'Ella se rio tanto que no podía hablar.', 'Me explicó que esa palabra no existe y que se dice «siendo realista».', 'Desde ese día, cada vez que lo digo bien, ella me aplaude.', 'O sea, aprendo español a punta de osos, jaja.'],
    ['Once, talking with Emily, I said "realisticalmente", super confident.', 'She laughed so hard she couldn\'t talk.', 'She explained that word doesn\'t exist and you say "siendo realista".', 'Since that day, every time I say it right, she claps.', 'I mean, I\'m learning Spanish one embarrassing moment at a time, lol.']),
  S('s10', 'Planes y el viaje (plans and the trip)',
    ['En enero voy para Italia.', 'Voy con Emily y Tari.', 'Vamos a conocer Florencia.', 'Estoy un poco nervioso.', 'Pero estoy feliz.'],
    ['In January I\'m going to Italy.', 'I\'m going with Emily and Tari.', 'We\'re going to see Florence.', 'I\'m a little nervous.', 'But I\'m happy.'],
    ['En enero vamos para Florencia, en Italia: Emily, Tari y yo.', 'En el viaje hablo con Baye por videollamada: por fin lo voy a conocer.', 'Estoy un poco nervioso, pero también muy emocionado.', 'Allá yo sigo a Emily y a Tari: lo que ellos digan.', 'Mi meta es hablar con Baye en español, aunque sea despacito.'],
    ['In January we\'re going to Florence, in Italy: Emily, Tari and me.', 'On the trip I talk with Baye on a video call: I\'ll finally meet him.', 'I\'m a little nervous, but also really excited.', 'Over there I follow Emily and Tari: whatever they say.', 'My goal is to talk with Baye in Spanish, even if it\'s slowly.'])
];
// notes on stories
stories.find(s => s.id === 's09').note = '«Hacer el oso» = embarrass yourself; «a punta de osos» = by way of embarrassing moments. Very Colombian. The story is built from his real "realisticalmente" habit; adjust if it didn\'t happen this way.';
stories.find(s => s.id === 's10').note = '«Por fin lo voy a conocer» = I\'ll finally meet him. «Lo que ellos digan» = whatever they say.';

// ---------- conversation trees ----------
const A = (es, en, story) => ({ es, en, ...(story ? { story } : {}) });
const Q = (who, es, en, answers) => ({ who, es, en, answers });
const C = (who, es, en, move_es, move_en) => ({ who, es, en, move: { es: move_es, en: move_en } });
const R = (es, en) => ({ es, en });
const trees = [
  { id: 't01', title: 'Saludo y ponerse al día (greeting and catch-up)', with: ['rina', 'cousins', 'tachi'], day: 1, zone_start: 'A', zone_day30: 'C',
    questions: [
      Q('rina', '¡Ay, mijo, llegaste! ¿Cómo estás?', 'Oh, honey, you made it! How are you?', [A('Bien, gracias a Dios. ¿Y usted, señorita Rina?', 'Good, thank God. And you, Ms. Rina?'), A('Cansado, pero feliz de verla.', 'Tired, but happy to see you.')]),
      Q('rina', '¿Cómo te fue en el viaje?', 'How was the trip?', [A('Me fue bien, gracias.', 'It went well, thanks.'), A('Largo, pero bien.', 'Long, but good.')]),
      Q('tachi', '¿Y cómo va todo? ¿El trabajo?', 'And how\'s everything? Work?', [A('Bien. Mucho trabajo, pero bien.', 'Good. A lot of work, but good.', 's02')]),
      Q('cousins', '¡Ajá! ¿Y entonces? ¿Qué más?', 'Ayy! So? What\'s up?', [A('¡Ajá! Todo bien, ¿y ustedes?', 'Ayy! All good, and you all?'), A('Aquí, en la lucha. ¿Y ustedes en qué andan?', 'Hanging in there. What are you all up to?')])],
    ask_back: [R('¿Y usted, cómo ha estado?', 'And how have you been?'), R('¿Y la familia, cómo está?', 'And how\'s the family?'), R('¿Qué más, primo? ¿En qué andas?', 'What\'s up, cousin? What are you up to?')],
    curveballs: [
      C('rina', '¡Estás más flaco! ¿Allá no te dan de comer?', 'You\'re thinner! Don\'t they feed you over there?', '¡Jaja, poquito! Por eso vine.', 'Lol, a little! That\'s why I came.'),
      C('tachi', '¿Y ya aprendiste español o qué?', 'So, have you learned Spanish or what?', 'Un poquito. Entiendo más de lo que hablo.', 'A little. I understand more than I speak.'),
      C('cousins', '(Three people greet you at once at the door.)', '', '¡Buenas a todos! (hug, smile, then one person at a time)', 'Hi, everybody! (hug, smile, then one person at a time)')],
    rescue: [R('¿Me repite, por favor?', 'Can you say that again?'), R('Más despacio, por favor.', 'Slower, please.')] },
  { id: 't02', title: 'El viaje (the trip)', with: ['rina', 'tachi', 'cousins'], day: 19, zone_start: 'A', zone_day30: 'B',
    questions: [
      Q('rina', '¿Cuándo te vas para Italia?', 'When are you leaving for Italy?', [A('En enero.', 'In January.')]),
      Q('rina', '¿Con quién vas?', 'Who are you going with?', [A('Con Emily y Tari.', 'With Emily and Tari.', 's10')]),
      Q('tachi', '¿Ya conocías Italia?', 'Have you been to Italy before?', [A('No, va a ser mi primera vez.', 'No, it\'ll be my first time.')]),
      Q('cousins', '¿Y qué vas a hacer allá?', 'And what are you going to do there?', [A('Lo que diga Emily, jaja.', 'Whatever Emily says, lol.'), A('Comer pasta y conocer Florencia.', 'Eat pasta and see Florence.', 's07')])],
    ask_back: [R('¿Usted conoce Italia?', 'Have you been to Italy?'), R('¿Qué me recomienda?', 'What do you recommend?'), R('¿Usted ha viajado mucho?', 'Have you traveled a lot?')],
    curveballs: [
      C('rina', '¿Y ya tienes el pasaporte listo?', 'And is your passport ready?', 'Sí, ya lo tengo.', 'Yes, I\'ve got it.'),
      C('tachi', 'Allá en enero hace un frío tremendo, ¿sabías?', 'It\'s freezing there in January, you know?', '¡Eche! Voy a llevar chaqueta.', 'Eche! I\'ll bring a jacket.'),
      C('cousins', '¿Y cuándo vienes a Cartagena?', 'And when are you coming to Cartagena?', 'De pronto el otro año. ¡Quiero ir!', 'Maybe next year. I want to go!')],
    rescue: [R('¿Cómo así?', 'What do you mean?'), R('¿Me lo explica de otra forma?', 'Can you explain it another way?')] },
  { id: 't03', title: 'El trabajo (work, kept general)', with: ['rina', 'tachi', 'tari'], day: 12, zone_start: 'A', zone_day30: 'B',
    questions: [
      Q('tachi', '¿Y tú en qué trabajas?', 'And what do you do for work?', [A('Estoy en la Fuerza Aérea.', 'I\'m in the Air Force.', 's02')]),
      Q('tachi', '¿Y qué haces allá?', 'And what do you do there?', [A('No puedo contar mucho, pero me gusta.', 'I can\'t say much, but I like it.')]),
      Q('rina', '¿Trabajas mucho, mijo?', 'Do you work a lot, honey?', [A('Sí, muchas horas. Llego molido.', 'Yes, long hours. I get home wrecked.')]),
      Q('tachi', '¿Igual que Tari?', 'Same as Tari?', [A('Sí, los dos estamos en la Fuerza Aérea.', 'Yes, we\'re both in the Air Force.')])],
    ask_back: [R('¿Y usted a qué se dedica?', 'And what do you do?'), R('¿Cómo va su trabajo?', 'How\'s your work going?'), R('¿Y Tari cómo va?', 'And how\'s Tari doing?')],
    curveballs: [
      C('rina', '¿Y te pueden mandar lejos?', 'Could they send you far away?', 'No sé todavía. Dios dirá.', 'I don\'t know yet. God will say.'),
      C('rina', '¿Y eso no es peligroso?', 'Isn\'t that dangerous?', 'Tranquila, señorita Rina, todo bien. Me cuido.', 'Don\'t worry, Ms. Rina, all good. I take care of myself.'),
      C('rina', 'Mijo, tú que sabes de computadores, ¿me ayudas con el celular?', 'Honey, you know computers, can you help me with my phone?', '¡Claro! A ver, ¿qué le pasó?', 'Of course! Let\'s see, what happened to it?')],
    rescue: [R('Perdón, no le entendí.', 'Sorry, I didn\'t catch that.'), R('¿Qué significa [palabra]?', 'What does [word] mean?')] },
  { id: 't04', title: 'Emily', with: ['rina', 'tachi', 'cousins', 'baye'], day: 16, zone_start: 'A', zone_day30: 'B',
    questions: [
      Q('tachi', '¿Y cómo conociste a Emily?', 'So how did you meet Emily?', [A('La conocí en [lugar]...', 'I met her [where]...', 's05')]),
      Q('cousins', '¿Hace cuánto están juntos?', 'How long have you been together?', [A('Llevamos [tiempo].', 'It\'s been [time].')]),
      Q('rina', '¿Y qué te gusta de ella?', 'And what do you like about her?', [A('Todo. Es inteligente, linda, y me tiene paciencia.', 'Everything. She\'s smart, beautiful, and patient with me.')]),
      Q('baye', '¿Tú quieres a mi hija?', 'Do you love my daughter?', [A('Mucho, Baye. Voy en serio con ella.', 'Very much, Baye. I\'m serious about her.')])],
    ask_back: [R('¿Y cómo era Emily de chiquita?', 'What was Emily like as a little girl?'), R('¿Usted tiene fotos de ella?', 'Do you have pictures of her?'), R('¿Era juiciosa?', 'Was she a good kid?')],
    curveballs: [
      C('tachi', '¿Y para cuándo la boda?', 'So when\'s the wedding?', '¡Eche! Poco a poco, jaja.', 'Eche! One step at a time, lol.'),
      C('cousins', 'Emily es brava, ¿cierto?', 'Emily\'s got a temper, right?', 'Un poquito, pero así la quiero.', 'A little, but I love her like that.'),
      C('emily', '(Emily teases you in fast Spanish to her cousins.)', '', '¡Ajá, te escuché!', 'Aha, I heard you!')],
    rescue: [R('Amor, ¿qué dijo?', 'Babe, what did she say?'), R('Emily, ¿me ayudas?', 'Emily, help me out?')] },
  { id: 't05', title: 'La familia (family)', with: ['rina', 'tachi'], day: 13, zone_start: 'A', zone_day30: 'B',
    questions: [
      Q('rina', '¿Y tu familia dónde vive?', 'And where does your family live?', [A('En [ciudad]. Mi mamá se llama [nombre].', 'In [city]. My mom\'s name is [name].', 's08')]),
      Q('tachi', '¿Tienes hermanos?', 'Do you have siblings?', [A('Sí, tengo [número].', 'Yes, I have [number].')]),
      Q('rina', '¿Y tu mamá cómo está?', 'And how\'s your mom?', [A('Bien, gracias a Dios. Le manda saludos.', 'Good, thank God. She says hi.')]),
      Q('rina', '¿Les has contado de nosotros?', 'Have you told them about us?', [A('¡Claro! Les hablo mucho de ustedes.', 'Of course! I talk about you all a lot.')])],
    ask_back: [R('¿Y usted cuántos hermanos tiene?', 'How many siblings do you have?'), R('¿En qué barrio de Cartagena creció?', 'What neighborhood did you grow up in?'), R('¿Cómo están Fredo y Tari?', 'How are Fredo and Tari?')],
    curveballs: [
      C('tachi', '¿Y tu familia es católica también?', 'Is your family Catholic too?', 'No, ellos son [religión]. Yo soy ortodoxo.', 'No, they\'re [religion]. I\'m Orthodox.'),
      C('rina', '¿Cuándo los traes para conocerlos?', 'When are you bringing them so we can meet them?', '¡Ojalá pronto!', 'Hopefully soon!'),
      C('tachi', '(A story full of relatives\' names you don\'t know.)', '', 'Espérese, ¿quién es él? ¿El tío de Emily?', 'Wait, who\'s he? Emily\'s uncle?')],
    rescue: [R('Un momentico, déjeme pensar.', 'One second, let me think.'), R('¿O sea que...?', 'So you mean...?')] },
  { id: 't06', title: 'Comida y mesa (food and the table)', with: ['rina', 'tachi', 'cousins'], day: 9, zone_start: 'C', zone_day30: 'C (edge of D)',
    questions: [
      Q('rina', '¿Ya comiste?', 'Did you eat yet?', [A('Todavía no.', 'Not yet.'), A('Sí, ya comí, gracias.', 'Yes, I ate, thanks.')]),
      Q('rina', '¿Quieres más?', 'Want more?', [A('Un poquito más, por favor.', 'A little more, please.'), A('No, gracias, estoy lleno.', 'No, thanks, I\'m full.')]),
      Q('rina', '¿Te gustó?', 'Did you like it?', [A('Le quedó delicioso, señorita Rina.', 'It came out delicious, Ms. Rina.')]),
      Q('tachi', '¿Y allá qué comen?', 'And what do you eat over there?', [A('Mucha hamburguesa, jaja. Pero la comida colombiana es otro nivel.', 'Lots of burgers, lol. But Colombian food is another level.', 's07')])],
    ask_back: [R('¿Cómo se llama esto?', 'What\'s this called?'), R('¿Cómo lo prepara?', 'How do you make it?'), R('¿Cuál es su comida favorita de Cartagena?', 'What\'s your favorite food from Cartagena?')],
    curveballs: [
      C('rina', '¡Pero si no comiste nada! ¡Come, mijo!', 'But you didn\'t eat anything! Eat, honey!', '¡Estoy lleno, de verdad! Bueno... un poquito.', 'I\'m full, really! Okay... a little.'),
      C('tachi', '¿Te pica? ¿Le pongo ají?', 'Is it spicy for you? Want some ají?', 'Poquito, por favor.', 'Just a little, please.'),
      C('cousins', '(Three people argue about a recipe at once.)', '', 'Ajá, ajá... ¿y qué le echan?', 'Uh-huh... and what do you put in it?')],
    rescue: [R('¿Cómo?', 'Sorry?'), R('Espérense, uno por uno, jaja.', 'Wait, one at a time, lol.')] },
  { id: 't07', title: 'Planes (plans)', with: ['rina', 'cousins', 'emily'], day: 19, zone_start: 'A', zone_day30: 'B',
    questions: [
      Q('rina', '¿Qué vas a hacer mañana?', 'What are you doing tomorrow?', [A('Voy a trabajar.', 'I\'m working.'), A('Nada. Estoy libre.', 'Nothing. I\'m free.')]),
      Q('cousins', '¿Vienes el domingo?', 'Are you coming Sunday?', [A('¡De una! ¿A qué hora?', 'Bet! What time?')]),
      Q('tachi', '¿Nos vemos en diciembre?', 'See you in December?', [A('De pronto. Cuadremos.', 'Maybe. Let\'s set it up.')]),
      Q('rina', '¿Cuándo vuelves?', 'When are you coming back?', [A('Pronto, se lo prometo.', 'Soon, I promise.')])],
    ask_back: [R('¿Y ustedes qué van a hacer?', 'And what are you all doing?'), R('¿A qué hora nos vemos?', 'What time do we meet?'), R('¿Llevo algo?', 'Should I bring anything?')],
    curveballs: [
      C('rina', 'Ahorita salimos.', 'We\'re leaving "ahorita".', '¿Ahorita ya o ahorita más tarde?', 'Right now, or later-ahorita?'),
      C('cousins', 'Vamos para donde la tía Tachi, ¿vienes?', 'We\'re going to Aunt Tachi\'s, coming?', '¡Claro, de una!', 'Sure, bet!'),
      C('rina', 'Ay, mijo, cambiamos el plan.', 'Oh, honey, change of plans.', 'Listo, no hay problema.', 'Okay, no problem.')],
    rescue: [R('¿Me lo escribe por WhatsApp?', 'Could you text it to me?'), R('Más despacio, por favor.', 'Slower, please.')] },
  { id: 't08', title: 'Música (music)', with: ['cousins', 'rina', 'tachi'], day: 11, zone_start: 'A', zone_day30: 'B',
    questions: [
      Q('rina', 'Emily dice que tú haces música.', 'Emily says you make music.', [A('Sí, hago beats.', 'Yeah, I make beats.', 's03')]),
      Q('cousins', '¿Qué tipo de música?', 'What kind of music?', [A('Lofi, música tranquila.', 'Lofi, chill music.')]),
      Q('cousins', '¿Y te gusta la champeta?', 'And do you like champeta?', [A('¡Quiero aprender! Enséñame.', 'I want to learn! Teach me.')]),
      Q('cousins', '¡Ponnos una canción tuya!', 'Play us one of your songs!', [A('Bueno, pero no se rían, jaja.', 'Okay, but don\'t laugh, lol.')])],
    ask_back: [R('¿Qué música le gusta?', 'What music do you like?'), R('¿Quién es su cantante favorito?', 'Who\'s your favorite singer?'), R('¿Me enseña a bailar?', 'Will you teach me to dance?')],
    curveballs: [
      C('tachi', '¡Párate a bailar!', 'Get up and dance!', '¡Ay, no! Bueno, pero despacio.', 'Oh no! Okay, but slowly.'),
      C('rina', '¿Conoces a Joe Arroyo?', 'Do you know Joe Arroyo?', 'Un poquito. ¿Qué canción me recomienda?', 'A little. Which song do you recommend?'),
      C('cousins', '¿Y tú cantas?', 'And do you sing?', 'No, yo solo hago la música.', 'No, I just make the music.')],
    rescue: [R('¿Cómo se llama esa canción?', 'What\'s that song called?'), R('¿Me la escribe?', 'Could you write it down for me?')] },
  { id: 't09', title: 'Fe y santos (faith and the saints)', with: ['rina', 'tachi', 'baye'], day: 17, zone_start: 'B', zone_day30: 'B',
    vocabulary: ['los santos', 'la Virgen', 'la Madre de Dios', 'el padre / el cura', 'la misa', 'la Divina Liturgia', 'el ícono', 'rezar', 'la bendición', 'el rosario', 'persignarse', 'la Pascua', 'los sacramentos', 'la comunión', 'prender una vela', 'San Pedro Claver', 'la Virgen de la Candelaria (La Popa)'],
    questions: [
      Q('tachi', 'Emily dice que eres ortodoxo. ¿Eso qué es?', 'Emily says you\'re Orthodox. What\'s that?', [A('Es muy parecido a ser católico. Le cuento...', 'It\'s a lot like being Catholic. Let me tell you...', 's04')]),
      Q('rina', '¿Y es muy distinto a ser católico?', 'Is it very different from being Catholic?', [A('Somos muy parecidos. La diferencia más grande es lo del papa.', 'We\'re very similar. The biggest difference is the Pope thing.')]),
      Q('tachi', '¿Ustedes creen en la Virgen?', 'Do you believe in the Virgin Mary?', [A('¡Claro! La queremos mucho. La llamamos la Madre de Dios.', 'Of course! We love her a lot. We call her the Mother of God.')]),
      Q('rina', '¿Y tienen santos?', 'And do you have saints?', [A('Sí, muchos. Mi santo patrón es [santo].', 'Yes, lots. My patron saint is [saint].')]),
      Q('rina', '¿Quieres bendecir la mesa?', 'Would you like to bless the table?', [A('Con mucho gusto.', 'With pleasure.')])],
    ask_back: [R('¿Usted va a misa?', 'Do you go to Mass?'), R('¿Cuál es su santo favorito?', 'Who\'s your favorite saint?'), R('¿A qué santo le tienen más devoción en Cartagena?', 'Which saint are people most devoted to in Cartagena?')],
    curveballs: [
      C('tachi', '¿Y un ortodoxo se puede casar con una católica?', 'Can an Orthodox man marry a Catholic woman?', 'Sí se puede, pero hay que hablar con el padre.', 'Yes, it\'s possible, but you have to talk with the priest.'),
      C('rina', '¿Y por qué no eres católico?', 'And why aren\'t you Catholic?', 'Buena pregunta. La verdad, encontré mi casa en la Iglesia ortodoxa. Pero respeto mucho la católica.', 'Good question. Honestly, I found my home in the Orthodox Church. But I really respect the Catholic Church.'),
      C('tachi', '¿Ustedes celebran la Navidad el 7 de enero?', 'Do you celebrate Christmas on January 7?', 'Algunas iglesias sí, otras el 25 de diciembre. Depende del calendario.', 'Some churches do, others on December 25. It depends on the calendar.')],
    rescue: [R('¿Cómo se dice [palabra]?', 'How do you say [word]?'), R('No sé cómo decirlo, pero...', 'I don\'t know how to say it, but...')],
    note: 'Goal is warmth, not debate. Lead with what you share (sacraments, the Virgin, the saints, Christ). Let them bring up differences.' },
  { id: 't10', title: 'Charla (small talk)', with: ['rina', 'tachi', 'cousins'], day: 14, zone_start: 'A', zone_day30: 'C',
    questions: [
      Q('rina', '¡Qué calor el de hoy!', 'So hot today!', [A('¡Uy, sí! ¡Qué calor!', 'Oh yeah! So hot!')]),
      Q('tachi', '¿Y allá cómo está el clima?', 'And how\'s the weather over there?', [A('Hace frío.', 'It\'s cold.'), A('Está lloviendo.', 'It\'s raining.')]),
      Q('cousins', '¿Viste el partido de Colombia?', 'Did you see the Colombia game?', [A('No, ¿cómo quedó?', 'No, how did it end?')]),
      Q('cousins', '¿Y ese celular?', 'And that phone?', [A('Es un Pixel. ¡Me encanta!', 'It\'s a Pixel. I love it!')])],
    ask_back: [R('¿Y qué más?', 'And what else?'), R('¿Qué ha hecho esta semana?', 'What have you done this week?'), R('¿Cómo le fue?', 'How did it go?')],
    curveballs: [
      C('cousins', '¿Y tú juegas fútbol?', 'Do you play soccer?', 'No, yo soy más de videojuegos, jaja.', 'No, I\'m more of a video game guy, lol.'),
      C('tachi', '(Gossip about someone you don\'t know.)', '', 'Ajá... ¿y entonces?', 'Uh-huh... and then?'),
      C('cousins', '(A joke you don\'t get. Everyone laughs.)', '', 'Jaja... espérate, ¿cómo así?', 'Haha... wait, what do you mean?')],
    rescue: [R('Más o menos entendí.', 'I more or less got it.'), R('¿Cómo así?', 'What do you mean?')] },
  { id: 't11', title: 'Momentos de respeto con Baye, por videollamada (meeting, toast, thanks, goodbye)', with: ['baye'], day: 23, zone_start: 'A', zone_day30: 'A, and C for the toast',
    questions: [
      Q('baye', '¡Por fin! Mucho gusto. Emily me ha hablado mucho de ti.', 'Finally! Nice to meet you. Emily has told me a lot about you.', [A('Mucho gusto, Baye. Por fin lo conozco. Es un honor.', 'Nice to meet you, Baye. Finally I get to meet you. It\'s an honor.')]),
      Q('baye', '¿Cómo estuvo el viaje?', 'How was the trip?', [A('Largo, pero bien. Gracias por preguntar.', 'Long, but good. Thanks for asking.')]),
      Q('baye', '¿Y qué van a comer hoy por allá?', 'And what are you all eating today over there?', [A('Todavía no sabemos. ¿Usted qué nos recomienda?', 'We don\'t know yet. What do you recommend?'), A('Una pasta, creo. ¿Y ustedes por allá?', 'Pasta, I think. And you all over there?')]),
      Q('baye', '¡Salud! ¿Quieres decir algo?', 'Cheers! Do you want to say something?', [A('Sí. Gracias por el cariño. ¡Por la familia!', 'Yes. Thank you for the warmth. To the family!')]),
      Q('baye', 'Bueno, mijo, cuídamela.', 'Well, son, take care of her for me.', [A('Tranquilo, Baye, yo se la cuido. Gracias por todo.', 'Don\'t worry, Baye, I\'ll take care of her. Thank you for everything.')])],
    ask_back: [R('¿Y usted cómo está?', 'And how are you?'), R('¿Y qué música le gusta?', 'And what music do you like?'), R('¿Usted qué me aconseja?', 'What advice would you give me?')],
    curveballs: [
      C('baye', 'Trátame de tú, hombre, que somos familia.', 'Call me tú, man, we\'re family.', '¡Listo, Baye! Gracias. ¿Cómo estás?', 'Okay, Baye! Thanks. How are you?'),
      C('baye', '¿Y cuáles son tus intenciones con mi hija?', 'And what are your intentions with my daughter?', 'Serias, Baye. Yo quiero mucho a Emily.', 'Serious ones, Baye. I love Emily very much.'),
      C('baye', '(On the video call, Baye talks fast with Tari.)', '', 'Ajá... (later, quietly) Tari, ¿qué dijo?', 'Uh-huh... (later, quietly) Tari, what did he say?')],
    rescue: [R('Perdón, Baye, ¿me repite? Todavía estoy aprendiendo.', 'Sorry, Baye, could you repeat that? I\'m still learning.'), R('Más despacito, por favor.', 'A bit slower, please.')],
    note: 'Usted plus warmth: his name, «qué gusto», «cuénteme», «lo que usted diga» with a smile. If Baye invites tú, accept it right away; refusing would feel cold.' },
  { id: 't12', title: 'Llamadas (phone calls)', with: ['rina', 'tachi', 'baye'], day: 21, zone_start: 'A', zone_day30: 'B',
    questions: [
      Q('rina', '¿Aló? ¿Quién habla?', 'Hello? Who\'s this?', [A('Hola, señorita Rina, habla [nombre].', 'Hi, Ms. Rina, it\'s [name].')]),
      Q('rina', '¡Ay, mijo! ¿Cómo estás? ¿Y Emily?', 'Oh, honey! How are you? And Emily?', [A('Bien, gracias a Dios. Emily está aquí conmigo.', 'Good, thank God. Emily\'s here with me.')]),
      Q('rina', '¿Cuándo vienen?', 'When are you coming?', [A('De pronto en [mes].', 'Maybe in [month].')]),
      Q('rina', 'Bueno, mijo, te dejo. Cuídate.', 'Okay, honey, I\'ll let you go. Take care.', [A('Igualmente. Que Dios la bendiga. ¡Chao!', 'You too. God bless you. Bye!')])],
    ask_back: [R('¿Y usted cómo está?', 'And how are you?'), R('¿Cómo está la tía Tachi?', 'How\'s Aunt Tachi?'), R('¿Qué ha hecho?', 'What have you been up to?')],
    curveballs: [
      C('rina', '(The signal cuts out mid-sentence.)', '', 'Se está cortando. ¿Me escucha?', 'You\'re breaking up. Can you hear me?'),
      C('rina', '(She hands the phone to Tachi without warning.)', '', '¡Hola, tía Tachi! ¿Cómo está?', 'Hi, Aunt Tachi! How are you?'),
      C('tachi', '(A fast voice note you can\'t follow.)', '', '¿Me lo escribe, por favor?', 'Could you write it for me, please?')],
    rescue: [R('No se escucha bien.', 'I can\'t hear well.'), R('Ya la llamo.', 'I\'ll call you right back.')],
    note: 'No lips, compressed audio: a phone call is one step harder on the voice axis than the same talk in person. Ask for video when you can.' }
];
for (const t of trees) for (const c of t.curveballs) if (c.es === '¿Te pica? ¿Le pongo ají?') c.note = '«Le» here is the food («le pongo ají» = shall I put ají on it), not usted.';
// link answers that match a phrase in the bank
for (const t of trees) for (const q of t.questions) for (const a of q.answers) { const p = phrases.find(x => x.es === a.es); if (p) a.phrase = p.id; }

// ---------- rescue kit ----------
const kitEs = ['¿Me repite, por favor?', '¿Me repites?', 'Más despacio, por favor.', 'Perdón, no le entendí.', '¿Cómo así?', '¿Cómo?', 'Todavía estoy aprendiendo.', 'Entiendo más de lo que hablo.', 'Un momentico, déjeme pensar.', '¿Qué significa [palabra]?', '¿Cómo se dice [palabra]?', '¿O sea que...?', '¿Es como...?', 'No sé cómo decirlo, pero...', 'Más o menos entendí.', '¿Me lo explica de otra forma?', 'Amor, ¿qué dijo?', 'Espérense, uno por uno, jaja.', '¿Me lo escribe por WhatsApp?', 'Se está cortando.'];
const kitWhen = ['Missed it. With elders.', 'Missed it. With Emily, Tari, cousins.', 'They\'re going too fast.', 'Honest miss, polite.', 'You caught the words but not the point.', 'Instant "huh?" without sounding rude.', 'Lowers the pressure for everyone.', 'Keeps them talking to you, not around you.', 'Buys 5 seconds before you answer.', 'One word blocks the sentence.', 'You know it in English.', 'Repeat back what you caught to check it.', 'Guess with something close.', 'Start anyway; use simple words and hands.', 'Partial understanding: invites a short recap.', 'Rephrase, not just repeat.', 'Quiet lifeline to Emily.', 'Many voices at once.', 'Phone or plans: get it in writing.', 'Bad signal on a call.'];
const rescue_kit = kitEs.map((es, i) => { const p = phrases.find(x => x.es === es); if (!p) throw new Error('kit missing ' + es); return { id: 'r' + String(i + 1).padStart(2, '0'), es, en: p.en, when: kitWhen[i], phrase: p.id, reg: p.reg }; });
const rk = new Set(rescue_kit.map(r => r.phrase));
for (const p of phrases) if (rk.has(p.id)) p.rescue_kit = true;

// ---------- sound / ear drills ----------
const D = (id, feature, hear, standard, en, listen_for, practice) => ({ id, feature, hear, standard, en, listen_for, practice });
const ear_drills = [
  D('e01', 'Aspirated s inside a word', '«ehtá», «mihmo», «ehto»', 'está, mismo, esto', 'is, same, this', 'A soft "h" breath where s should be. The word is still there.', 'Point when you hear the breath. Then say both versions aloud.'),
  D('e02', 'Final s dropped (plurals)', '«lo\' niño\'», «la\' arepa\'», «vamo\'»', 'los niños, las arepas, vamos', 'the kids, the arepas, let\'s go', 'Plural lives in «lo/la» and the verb, not the end of the noun.', 'One or many? Decide from the article. Self-rate 1-3.'),
  D('e03', 'Dropped d between vowels', '«cansao», «pescao», «pelao», «to\'», «na\'»', 'cansado, pescado, pelado, todo, nada', 'tired, fish, kid, all, nothing', '-ado becomes -ao; todo and nada shrink to one syllable.', 'Match the short form to the full word, then shadow the short form.'),
  D('e04', '«pa\'» for para', '«pa\' la casa», «pa\'lante», «¿pa\' qué?»', 'para la casa, para adelante, ¿para qué?', 'home, forward, what for?', 'A quick "pa" glued to the next word.', 'Count the «pa\'» in a clip of family talk.'),
  D('e05', 'r before a consonant: doubled, or l-ish', '«canne», «puetta», «veddá»; sometimes «calne», «puelta»', 'carne, puerta, verdad', 'meat, door, truth', 'In Cartagena the r before a consonant often copies the next sound (canne, puetta); an l-ish r is rarer. The word is still there.', 'Awareness only. Don\'t copy it yet.'),
  D('e06', 'Final n sounds like "ng"', '«pang», «corazóng»', 'pan, corazón', 'bread, heart', 'Words ending in n close at the back of the mouth.', 'Awareness only.'),
  D('e07', 'Soft j and g', '«hamón» (jamón), «hente» (gente)', 'jamón, gente', 'ham, people', 'A light breath, not a throat scrape.', 'Say «gente», «Jesús», «ají» softly.'),
  D('e08', '«Ajá» in four tunes', '«¡Ajá!» / «ajá...» / «¿ajá?» / «ajá, ajá»', '-', 'hey! / right... / and so? / uh-huh', 'The melody is the meaning: greeting, doubt, "so what happened?", listening.', 'Hear one, name which of the four it is.'),
  D('e09', 'Tag questions', '«¿cierto?», «¿oíste?», «¿ah?», «¿sí o qué?»', '-', 'right? / okay? / huh? / or what?', 'A short rising word at the end means "agree with me" and wants a nod or «ajá».', 'Every time you hear one, nod or say «ajá».'),
  D('e10', 'Diminutives', '«momentico», «ahorita», «poquito», «calientico», «despacito»', '-', 'a sec, in a bit, a little, nice and hot, slowly', '-ico after t, -ito elsewhere. Warmth, not smallness.', 'Spot them; use «momentico» and «poquito» yourself.'),
  D('e11', 'Coastal exclamations', '«¡Eche!», «¡Ombe!», «¡Ay, Dios mío!», «¡No joda!»', '-', 'whoa!, come on!, oh my God!, damn!', 'Surprise, protest, shock. «No joda» is hear-only around elders.', 'React to each with the right face; say only the first three.'),
  D('e12', 'Word-gluing at family speed', '«¿quiubo?», «pa\'na\'», «¿qué e\' lo que pasa?»', '¿qué hubo?, para nada, ¿qué es lo que pasa?', 'what\'s up?, not at all, what\'s going on?', 'Three or four words become one sound. Catch the stressed syllable.', 'Shadow one 10-second clip a day at full speed.'),
  D('e13', '«Mijo / mija»', '«¡Ay, mijo!», «mija, ven»', 'mi hijo, mi hija', 'honey (son/daughter)', 'Rina, Baye and Tachi may call you this. It means you\'re family.', 'Smile when you hear it. No answer needed.'),
  D('e14', '«Ahorita» timing', '«ahorita voy», «ahorita no»', '-', 'in a bit / later / not now', 'Can mean now, soon, or much later. Context and tone decide.', 'Ask «¿ahorita ya?» when timing matters.'),
  D('e15', 'Phone audio', 'cut syllables, no lips, «¿aló?»', '-', '-', 'Catch the nouns and the question word; let the rest go.', 'Listen to a voice note with eyes closed; write the 3 key words.'),
  D('e16', 'Many voices at the table', 'overlap, laughter, interruptions', '-', '-', 'Pick one speaker. Follow names, places and food words.', 'At a family meal, track one person for one minute, then switch.')
];

// ---------- daily plan data ----------
const weeks = [
  { n: 1, name: 'Oído y yo', en: 'Ear and me', days: [1, 7], goal: 'Hear Cartagena Spanish, say who you are, rescue yourself, greet with usted and warmth.', goal_es: 'Oír el español de Cartagena, decir quién eres, rescatarte y saludar con usted y cariño.' },
  { n: 2, name: 'Devuelve la pregunta', en: 'Ask it back', days: [8, 14], goal: 'Every answer ends with a question back. Food, opinions, music, family.', goal_es: 'Cada respuesta termina con una pregunta de vuelta. Comida, opiniones, música, familia.' },
  { n: 3, name: 'Ayer y mañana', en: 'Yesterday and tomorrow', days: [15, 21], goal: 'Past and future as chunks. Tell your stories. Faith at the table. Phone calls.', goal_es: 'Ayer y mañana en frases hechas. Tus historias. La fe en la mesa. Llamadas.' },
  { n: 4, name: 'Con Baye', en: 'With Baye', days: [22, 30], goal: 'Meet Baye: usted plus warmth, follow his lead, toast, thank, say goodbye. A full talk.', goal_es: 'Conocer a Baye: usted y cariño, seguir su ritmo, brindar, dar las gracias y despedirte. Una charla completa.' }
];
const plan = [
  [1, 't01', null, 20, 'Rina at the door. Emily is Rina greeting you as you walk in. You: greet with usted, answer, ask back «¿Y usted?». Use one rescue line on purpose.'],
  [2, 't01', null, 20, 'Cousin with wild news. Emily is a cousin telling crazy stories fast. You may only react: «¡De una!», «¡Qué locura!», «¡Exacto!», «O sea...», «La verdad...».'],
  [3, 't01', 's01:7', 20, 'Tachi meets you. Emily is Tía Tachi: «¿Y tú quién eres?». You: three about-me lines and «Mucho gusto».'],
  [4, 't06', null, 22, 'Rina\'s kitchen. Emily is Rina cooking. You: offer help («¿Le ayudo con algo?»), ask where things go, compliment the house.'],
  [5, 't04', 's01:7', 22, 'Just Emily, Spanish only. She talks about her day; you keep it going with «ajá», «¿y entonces?», «¿todo bien, mi amor?».'],
  [6, 't01', null, 22, 'Rina catch-up. Emily is Rina asking how you\'ve been and how you feel. You: «¿Cómo ha estado?», two feelings, one ask-back.'],
  [7, 't01', 's01:7, s06:7', 25, 'Story test. Emily is Tachi. Tell s01 and s06 (day-7 versions). She asks one yes/no question about each.'],
  [8, 't10', null, 25, 'Ask-back ping-pong. Emily is Rina giving short answers. Every answer you give must end with a question back. Count them.'],
  [9, 't06', 's07:7', 25, 'Dinner at Rina\'s. Emily is Rina serving food. Accept, refuse politely, compliment the cook, ask what it\'s called.'],
  [10, 't10', 's06:7', 25, 'Fredo shows you a game. Emily is Fredo. Give opinions: «Me parece...», «¡Qué bacano!», «Es medio aburrido».'],
  [11, 't08', 's03:7', 28, 'A cousin asks about your music. Tell s03 (day-7). React when they try to make you dance.'],
  [12, 't03', 's02:7, s07:7', 28, 'Tari talks work. Emily is Tari. Keep it general; close sensitive questions with «No puedo contar mucho».'],
  [13, 't05', 's08:7', 28, 'Photo album. Emily is Rina with old photos. Ask «¿Quién es ese?», «¿Esa es Emily de chiquita?», react.'],
  [14, 't10', 's03:7', 28, 'Switch hats. Emily flips between Rina (usted) and a cousin (tú) every minute. You switch with her. Weather and heat small talk.'],
  [15, 't07', 's01:25, s02:7', 30, 'Rina asks about your week. Answer in the past: «Trabajé», «Fui a la iglesia», «Dormí mal».'],
  [16, 't04', 's05:7', 30, 'Tachi wants the love story. Tell s05 (day-7). Handle «¿Y para cuándo la boda?».'],
  [17, 't09', 's04:7', 30, 'Rina asks what Orthodox means. Tell s04 (day-7). Bless the table if she asks.'],
  [18, 't09', 's08:7, s05:7', 30, 'Catholic aunt. Emily is a devout aunt: the Virgin, saints, Mass. You find common ground; ask about San Pedro Claver.'],
  [19, 't02', 's10:7', 30, 'Trip plans. Emily is Rina asking about Italy. Tell s10 (day-7). Answer «¿Y el pasaporte?».'],
  [20, 't10', 's09:7', 30, 'Teasing round. Emily is a cousin teasing you. Banter back: «¡Me pillaste!», «Estoy mamando gallo». Tell s09.'],
  [21, 't12', 's04:7', 30, 'Phone call, back to back (no faces). Emily is Rina calling. Handle a "bad signal" and a hand-off to Tachi.'],
  [22, 't02', 's02:25, s09:7', 32, 'Airport and Florence. Emily is Tari on the trip. Plans, times, «¡Qué frío!».'],
  [23, 't11', 's10:7', 32, 'Meeting Baye. Emily is Baye. Usted plus warmth: name, «mucho gusto, por fin lo conozco», thank him.'],
  [24, 't11', 's07:25', 32, 'Food talk on a video call. Emily is Baye: ask «¿Usted cocina comida libanesa?», then follow his lead: «Todavía no sabemos. ¿Usted qué nos recomienda?».'],
  [25, 't09', 's04:25, s03:25', 32, 'Family talk, richer. Emily is Baye or Rina. Tell the day-25 versions of s04 and s03; take one follow-up each.'],
  [26, 't11', 's08:25', 32, 'The toast. Emily is Baye: «¿Quieres decir algo?». Give a 3-line toast. Accept tú if he offers it.'],
  [27, 't11', 's06:25', 35, 'Curveball day. Emily is Baye asking unexpected things. Use at least three rescue moves without English.'],
  [28, 't12', 's05:25', 35, 'Call with Baye. Emily is Baye on the phone from far away. Greeting, news, «la señal está mala», goodbye.'],
  [29, 't11', 's10:25', 35, 'Goodbyes. Emily is Baye, then Rina. Thanks, «yo se la cuido», blessings, «que descanse».'],
  [30, 'all', 's09:25', 35, 'Full family talk, 10 minutes. Emily plays everyone, switching hats. Checklist: did I understand the questions? Did they understand me? How many rescues? Any English?']
];
const missions = {
  1: 'Greet Rina or Tachi in Spanish, for real (in person, on a call, or typed): hello, one usted question, one ask-back. Note what she said back.',
  2: 'Hold a real 3-minute exchange in Spanish with someone in the family (call or visit). Ask back at least three times. Count your rescues.',
  3: 'On a call, tell Tachi or a cousin one of your stories (s05 or s06) and answer one follow-up question.',
  4: 'On a video call: meet Baye in Spanish (greeting, thanks, one toast), then follow 10 minutes of family talk with no English. Emily keeps the checklist.'
};
// s125: at most 8 new phrases to SAY per day; the rest of the day is listen/recognize-only (Escucha, Repaso), never drilled for production.
// Order: pinned lines, then the rescue kit, then high-frequency short chunks. Stage-1 (you'll hear) lines are never said.
const SAYMAX = 8, SAYPIN = { 1: ['Con permiso.', '¿Y usted?'] }, SAYOUT = { 24: ['Pido lo mismo que usted.'] };   // SAYOUT: listen-only on that day
const KITID = new Set(rescue_kit.map(r => r.phrase)), FQ = { high: 0, med: 1, low: 2 };
const SAYC = {};
function sayList(d) { if (SAYC[d]) return SAYC[d]; const pin = (SAYPIN[d] || []).map(byEs);
  const out = (SAYOUT[d] || []).map(byEs);
  const pool = phrases.filter(p => p.day === d && p.stage > 1 && !pin.includes(p.id) && !out.includes(p.id) && !/\[/.test(p.es));
  const score = p => (KITID.has(p.id) ? 0 : 100) + FQ[p.freq] * 10 + p.stage + p.es.length / 100;
  const pick = new Set(pin.concat(pool.slice().sort((a, b) => score(a) - score(b)).map(p => p.id)).slice(0, SAYMAX));
  return SAYC[d] = phrases.filter(p => pick.has(p.id)).map(p => p.id); }
// s125: a tree's day is the first day it is practiced (t06 day 4, t04 day 5, t10 day 8, t07 day 15), so nothing is drilled before its day
for (const t of trees) { const f = plan.find(r => r[1] === t.id); if (f && f[0] < t.day) t.day = f[0]; }
const out = {
  title: 'Mi español',
  version: 1,
  promise: { es: 'En 30 días: saludas con respeto, cuentas tus historias, devuelves la pregunta y te rescatas sin pasarte al inglés. Una charla paciente de 3 a 5 minutos con la familia. La fluidez viene después, en la mesa de verdad.', en: 'In 30 days: greet with respect, tell your stories, ask back, and rescue yourself without switching to English. A patient 3-5 minute talk with the family. Fluency comes after, at the real table.' },
  learner: 'Emily\'s boyfriend: Air Force, Orthodox, makes music, loves RPGs. Learning Costeño Spanish for Emily\'s Cartagena family (Rina, Tachi and the cousins in Florida; Baye on video calls; a trip to Florence with Tari and Emily).',
  rules: {
    register: 'Tú with Emily, Tari, Fredo, cousins and peers. Usted plus warmth with Rina, Baye and Tachi until they invite tú. Rina and Baye will likely tú you and say «mijo»; that is affection and doesn\'t change your usted.',
    dialect: 'Cartagena (Costeño) Colombian Spanish. No vosotros (ustedes is the only plural you), no Spain words, no Paisa slang (parce, pues).',
    no_mic: 'No exercise uses a microphone. Say lines aloud and self-rate 1-3 (1 = looked, 2 = slow, 3 = instant).',
    stages: { 1: 'listen-only', 2: 'one-word', 3: 'chunk', 4: 'sentence', 5: 'conversation' },
    placeholders: 'Fill [nombre], [lugar], [tiempo], [número], [ciudad], [santo] with his real details before drilling.'
  },
  counts: {},
  weeks,
  phrases,
  stories,
  trees,
  rescue_kit,
  ear_drills,
  days: plan.map(([d, tree, story, input, card]) => ({
    day: d, week: weeks.find(w => d >= w.days[0] && d <= w.days[1]).n,
    new_phrases: phrases.filter(p => p.day === d).map(p => p.id),
    say: sayList(d), listen: phrases.filter(p => p.day === d && !sayList(d).includes(p.id)).map(p => p.id),
    tree, story, input_min: input, emily_card: card,
    ...(d % 7 === 0 || d === 30 ? { mission_due: d === 30 ? missions[4] : missions[d / 7] } : {})
  })),
  missions
};
const cnt = (k) => phrases.reduce((m, p) => (m[p[k]] = (m[p[k]] || 0) + 1, m), {});
out.counts = { phrases: phrases.length, stories: stories.length, trees: trees.length, rescue_kit: rescue_kit.length, ear_drills: ear_drills.length, by_fn: cnt('fn'), by_who: cnt('who'), by_stage: cnt('stage'), by_reg: cnt('reg'), by_freq: cnt('freq') };
fs.writeFileSync(path.join(OUT, 'data', 'mi_espanol.json'), JSON.stringify(out, null, 1) + '\n', 'utf8');

// ---------- plan markdown ----------
const L = [];
L.push('# Mi español: 30-day plan (s124)', '');
L.push('A personal Costeño Spanish course for talking with Emily\'s family: Rina, Tachi and the cousins in Florida, Baye on video calls, and a trip to Florence with Tari and Emily. Data: `data/mi_espanol.json` (' + phrases.length + ' phrases, 10 stories in two versions, 12 conversation trees, a 20-line rescue kit, 16 ear drills). Method: `reports/Fast acquisition research (s124).md`.', '');
L.push('> **What day 30 honestly looks like**', '>');
L.push('> - About 35 hours of work in total. FSI puts real working Spanish at 600-750 class hours, so this is a strong start, not fluency.');
L.push('> - You own about 200-250 of these ' + phrases.length + ' phrases (about 8 new ones to say each day; the rest you learn to recognize), and you tell your 10 stories slowly.');
L.push('> - You understand about 60-80% of speech that\'s slowed down and aimed at you, and about 20-40% of fast family talk at full speed.');
L.push('> - You can hold a patient 3-5 minute one-on-one in Spanish (about A1 to low A2) on family, food, faith, music, work and the trip, using rescue lines instead of going quiet.');
L.push('> - Not yet: free improvising, following group banter, grammar control (past vs. imperfect, subjunctive), or phone calls with no video.');
L.push('> - The family multiplies everything after day 30: every patient conversation is the best input there is.', '');
L.push('## The daily routine (about 75 minutes, split up)', '');
L.push('| Min | What | When |', '|---|---|---|');
L.push('| 20-35 | Input: Dreaming Spanish Superbeginner, then Beginner; Colombian and Costeño clips from day 10. No English subtitles. | Morning |');
L.push('| 12 | Anki (FSRS, 90% retention): today\'s new phrases plus reviews. Say every answer aloud before you flip. Max 20 new cards. | Morning |');
L.push('| 10 | Language Transfer (weeks 1-3), then shadowing one 10-second clip (weeks 3-4). | Midday |');
L.push('| 10 | Story bank and self-talk: say today\'s story aloud; narrate while you game or do chores. | Midday |');
L.push('| 10 | Emily card: Spanish only, Emily plays a family member (below). | Evening |');
L.push('| 8 | One song: a champeta, salsa or vallenato chorus. | Evening |');
L.push('| 5 | Bed recap: today\'s new phrases only, aloud. Nothing new. | Bed |', '');
L.push('No microphone anywhere. Self-rate each line 1-3. Sunday check: count the phrases you can say without looking, and the minutes of Spanish you held without English. No test scores.', '');
L.push('## El Mapa de Charla (the Talk Map)', '');
L.push('An invented chart for where a conversation sits. Across: how **predictable** it is (you know the questions) versus **open** (anything can come up). Up: **slow, one voice** versus **fast, many voices**. Every conversation tree starts somewhere and should move by day 30.', '');
L.push('```');
L.push('   fast, many voices');
L.push('          ^');
L.push('          |   C  Ritual rush            |   D  Open table');
L.push('          |   door greetings, toasts,   |   banter, overlapping stories,');
L.push('          |   "¿ya comiste?" from 4     |   jokes, gossip');
L.push('          |   people at once            |   (day 30: catch the gist)');
L.push('          |-----------------------------+-----------------------------');
L.push('          |   A  Script lane            |   B  Patient talk');
L.push('          |   one person, the usual     |   one person, new topics,');
L.push('          |   questions, slow           |   slow and kind');
L.push('          |                             |');
L.push('   slow, one voice  -----------------------------------------------> ');
L.push('          predictable                                        open');
L.push('```', '');
L.push('Phone calls count one step up the voice axis: no lips, cut audio.', '');
L.push('| Tree | Starts | Target by day 30 | First day |', '|---|---|---|---|');
for (const t of trees) L.push('| ' + t.id + ' ' + t.title + ' | ' + t.zone_start + ' | ' + t.zone_day30 + ' | ' + t.day + ' |');
L.push('', 'Zone D (open, fast, many voices) is not a day-30 target for any tree. Your job there is rescue moves, «ajá», and following one speaker.', '');
const P = id => phrases.find(p => p.id === id);
for (const w of weeks) {
  L.push('## Week ' + w.n + ': ' + w.name + ' (' + w.en + ')', '', w.goal, '');
  for (let d = w.days[0]; d <= w.days[1]; d++) {
    const day = out.days[d - 1];
    const ps = day.new_phrases.map(P);
    L.push('### Day ' + d, '');
    L.push('- **New phrases (' + ps.length + '):** ' + ps.map(p => p.es + (p.stage === 1 ? ' (listen)' : '')).join(' · '));
    L.push('- **Practice:** tree ' + day.tree + (day.story && day.story !== 'any' ? ', story ' + day.story + (d >= 25 ? ' (day-25 version)' : ' (day-7 version)') : day.story === 'any' ? ', any story' : ''));
    L.push('- **Input:** ' + day.input_min + ' min' + (d >= 10 ? ' (at least 5 min of Costeño or Colombian clips)' : ''));
    L.push('- **Emily card (10 min, Spanish only):** ' + day.emily_card);
    if (day.mission_due) L.push('- **Mission due:** ' + day.mission_due);
    L.push('');
  }
  L.push('**Week ' + w.n + ' real-world mission:** ' + missions[w.n], '');
}
L.push('## Rescue kit (learn by day 7, use forever)', '');
L.push('| # | Spanish | English | When |', '|---|---|---|---|');
for (const r of rescue_kit) L.push('| ' + r.id + ' | ' + r.es + ' | ' + r.en + ' | ' + r.when + ' |');
L.push('', '## Usted plus warmth (the "sir/ma\'am" fix)', '');
L.push('In your culture "sir" and "ma\'am" show respect but can feel distant. In Colombian Spanish, **usted** carries the respect by itself, so you can add warmth on top without losing it:');
L.push('- Use their name: «señorita Rina», «Baye». Never "señor".');
L.push('- Warm openers: «¡Qué gusto verla!», «¿Y cómo ha estado?», «Cuénteme».');
L.push('- Serve and offer: «¿Le ayudo con algo?», «Déjeme y le ayudo».');
L.push('- Ask their opinion: «¿Usted qué opina?». Listen for «¡Bendición, mami!» from Emily and Fredo; ask Emily before you ask for a blessing yourself.');
L.push('- When they invite tú («tutéame», «no me trates de usted»), switch at once with a smile. Holding on to usted after that feels cold.', '');
L.push('## Ear drills', '');
for (const e of ear_drills) L.push('- **' + e.feature + ':** ' + e.hear + (e.standard !== '-' ? ' = ' + e.standard : '') + '. ' + e.listen_for);
L.push('');
fs.writeFileSync(path.join(OUT, 'reports', 'Mi español 30-day plan (s124).md'), L.join('\n'), 'utf8');
console.log(JSON.stringify(out.counts));
console.log('per day', out.days.map(d => d.new_phrases.length).join(','));
