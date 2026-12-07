/* New Horizonte lessons, in the PFE Sprint lesson format.
   mcq entries may carry a 4th element: {wrongOption: "why it's wrong"}. The build moves it into EXPL. */
const C = require('./loadchr.js')();
const PERS = C.PERS, SUBJ = C.SUBJ;
const TN = { pres: 'Present', pret: 'Preterite', imp: 'Imperfect', fut: 'Future', cond: 'Conditional', subj: 'Present subjunctive' };
const TL = { pres: 'present', pret: 'preterite', imp: 'imperfect', fut: 'future', cond: 'conditional', subj: 'present subjunctive' };
const FR = Object.assign({}, C.TPL, {
  mirar: 'las fotos de la boda', esperar: 'el bus', preguntar: 'por el baño', dejar: 'las llaves en la mesa', tocar: 'la guitarra',
  ser: 'muy feliz', ver: 'una película'
});
const MK = {
  pres: ['Todos los días,', 'Los fines de semana,', 'Normalmente,'],
  pret: ['Ayer,', 'Anoche,', 'El sábado pasado,', 'La semana pasada,'],
  imp: ['Antes,', 'De niño,', 'En esa época,', 'Cada verano,'],
  subj: ['Ojalá que', 'Es importante que', 'Mi mamá quiere que', 'Es bueno que']
};
const MIX = { pres: ['pret', 'subj', 'imp'], pret: ['imp', 'pres', 'cond'], imp: ['pret', 'pres', 'fut'], subj: ['pres', 'pret', 'fut'] };

/* A generated conjugation drill: 10 cards + 12 fill-ins */
function drill(id, ch, t, verbs, title, lv, extra) {
  const cards = [], mcq = [];
  verbs.forEach((inf, i) => {
    const p = (i * 2 + id.length) % 5, f = C.conj(inf, t, p);
    if (cards.length < 10) cards.push([inf + ': ' + PERS[p] + ', ' + TL[t] + '?', f]);
  });
  for (let i = 0; i < 12; i++) {
    const inf = verbs[i % verbs.length], p = (i * 3 + 1) % 5, a = C.conj(inf, t, p);
    const m = MK[t][i % MK[t].length];
    const q = (m + ' ' + SUBJ[p] + ' ___ ' + FR[inf] + '. (' + inf + ')').replace(/^./, c => c.toUpperCase());
    const w = [C.conj(inf, MIX[t][0], p), C.conj(inf, t, (p + 2) % 5), C.conj(inf, MIX[t][1 + i % 2], p)];
    const uniq = [...new Set(w.filter(x => x !== a))];
    while (uniq.length < 3) { const x = C.conj(inf, t, (p + uniq.length + 1) % 5); if (x !== a && !uniq.includes(x)) uniq.push(x); else uniq.push(C.conj(inf, 'fut', p)); }
    const irr = C.irr(inf, t, p) ? ' This form is irregular, so it has to be memorized.' : '';
    mcq.push([q, [a, ...uniq.slice(0, 3)], TN[t] + ', ' + PERS[p] + ': ' + a + '.' + irr + ' (' + inf + ' = ' + C.VERBS[inf].en + ')']);
  }
  return Object.assign({ id, ch, t: title, lv, cards, mcq }, extra);
}

/* A vocabulary lesson from [es, en, note?] pairs */
function vocab(id, ch, title, lv, words, extra) {
  const cards = words.map(([es, en]) => ['«' + es + '» means?', en]);
  const mcq = [];
  words.forEach(([es, en, note], i) => {
    const col = i % 2 === 0 ? 1 : 0, pick = [];
    for (const k of [1, 3, 5, 2, 4, 6, 7, 8, 9]) { const v = words[(i + k) % words.length][col]; if (v !== words[i][col] && !pick.includes(v)) pick.push(v); if (pick.length === 3) break; }
    if (i % 2 === 0) mcq.push(['What does «' + es + '» mean?', [en, ...pick], note || '«' + es + '» means "' + en + '".']);
    else mcq.push(['How do you say "' + en + '"?', [es, ...pick], note || '"' + en + '" is «' + es + '».']);
  });
  return Object.assign({ id, ch, t: title, lv, cards, mcq }, extra);
}

const L = [

/* ===================== ch 1: Ser, estar, hay ===================== */
{ id: '1D', ch: 1, t: 'Ser vs. estar: words that change meaning', lv: 'B',
  hook: 'Some adjectives mean one thing with ser and another with estar. Ser describes what someone is like. Estar describes how they are right now.',
  pts: ['Ser aburrido = boring. Estar aburrido = bored.', 'Ser listo = smart. Estar listo = ready.', 'Ser rico = rich. Estar rico = tasty (food).', 'Ser malo = bad (a bad person). Estar malo = sick, or food gone bad.', 'Ser verde = green. Estar verde = unripe, or not ready yet.'],
  mn: 'Ser is the label on the box. Estar is how the box feels today.',
  trap: '¡Estoy listo! means "I\'m ready." ¡Soy listo! means "I\'m smart." Don\'t brag by accident.',
  cards: [['I\'m bored', 'Estoy aburrido'], ['He\'s boring', 'Es aburrido'], ['I\'m ready', 'Estoy listo'], ['She\'s smart', 'Es lista'], ['The soup is tasty', 'La sopa está rica'], ['They\'re rich', 'Son ricos'], ['He\'s sick (colloquial)', 'Está malo'], ['The banana isn\'t ripe', 'El banano está verde'], ['My brother and I are tall', 'Mi hermano y yo somos altos']],
  mcq: [
    ['The class is boring: La clase ___ aburrida.', ['es', 'está', 'tiene', 'hay'], 'Ser aburrido = boring, a trait of the class.', { 'está': '«Está aburrida» would mean the class itself feels bored. A boring class is ser: es aburrida.', tiene: 'Tener isn\'t used for traits like boring. La clase es aburrida.', hay: '«Hay» means "there is". Use ser: es aburrida.' }],
    ['I\'m bored: ___ aburrido.', ['Estoy', 'Soy', 'Tengo', 'Hay'], 'Estar aburrido = bored right now.', { Soy: '«Soy aburrido» means "I\'m a boring person." Feeling bored is estar.', Tengo: 'Spanish doesn\'t say tengo aburrido. Estoy aburrido.', Hay: '«Hay» means "there is". Use estar: estoy aburrido.' }],
    ['¿___ listo? Nos vamos en cinco minutos.', ['Estás', 'Eres', 'Tienes', 'Vas'], 'Estar listo = ready.', { Eres: '«¿Eres listo?» asks "Are you smart?" Ready is estar: ¿estás listo?', Tienes: 'Tener listo isn\'t how you ask if someone is ready. ¿Estás listo?', Vas: '«¿Vas listo?» isn\'t standard. Ready is estar: ¿estás listo?' }],
    ['Emily ___ muy lista. Habla tres idiomas.', ['es', 'está', 'tiene', 'hace'], 'Ser listo = smart, a lasting trait.', { 'está': '«Está lista» means "she\'s ready". Speaking three languages is about being smart: es lista.', tiene: 'Tener isn\'t used for traits. Es lista.', hace: 'Hacer doesn\'t go with adjectives here. Es lista.' }],
    ['¡Este ajiaco ___ muy rico!', ['está', 'es', 'hay', 'tiene'], 'Estar rico = tasty, how the food tastes right now.', { es: '«Es rico» would call the soup "rich" (wealthy). For tasty, estar: está rico.', hay: '«Hay» means "there is". Use estar: está rico.', tiene: 'Tener rico isn\'t Spanish. The soup está rico.' }],
    ['Los dueños de la finca ___ ricos.', ['son', 'están', 'tienen', 'hacen'], 'Ser rico = wealthy.', { 'están': '«Están ricos» would mean they taste good. Wealthy is ser: son ricos.', tienen: 'Tener ricos isn\'t Spanish. Son ricos.', hacen: 'Hacer doesn\'t go with this adjective. Son ricos.' }],
    ['No voy a la fiesta. ___ malo desde ayer.', ['Estoy', 'Soy', 'Tengo', 'Hago'], 'Estar malo (colloquial) = feeling sick.', { Soy: '«Soy malo» means "I\'m a bad person" or "I\'m bad at it." Sick is estar.', Tengo: 'You can say tengo gripa, but not tengo malo. Estoy malo.', Hago: 'Hacer malo isn\'t Spanish. Estoy malo.' }],
    ['Mi hermano y yo ___ altos.', ['somos', 'son', 'estamos', 'sois'], 'Mi hermano y yo = nosotros. Height is a trait: ser.', { son: '«Son» is ellos/ustedes. "My brother and I" is nosotros: somos.', estamos: 'Height is a lasting trait, so ser, not estar.', sois: '«Sois» is vosotros, which is Spain-only. Nosotros: somos.' }],
    ['El aguacate todavía ___ verde. No se puede comer.', ['está', 'es', 'tiene', 'hay'], 'Estar verde = unripe.', { es: '«Es verde» just says its color is green. Unripe is estar verde.', tiene: 'Tener verde isn\'t Spanish. Está verde.', hay: '«Hay» means "there is". Use estar.' }],
    ['La reunión ___ en la casa de la abuela.', ['es', 'está', 'hay', 'tiene'], 'Where an event takes place uses ser.', { 'está': 'Estar is for where people or things are. Events "take place", which is ser: la reunión es en...', hay: '«Hay una reunión» works with an article, but «la reunión hay» doesn\'t. Use ser.', tiene: 'Tener doesn\'t give a location. Use ser.' }]
  ] },

{ id: '1E', ch: 1, t: 'Tener expressions', lv: 'A',
  hook: 'English says "I am hungry". Spanish says "I have hunger." Learn these as chunks: tener + noun.',
  pts: ['tener hambre / sed / sueño / frío / calor: hungry, thirsty, sleepy, cold, hot.', 'tener miedo / prisa / razón / suerte: afraid, in a hurry, right, lucky.', 'tener ganas de + infinitive: to feel like doing something.', 'tener que + infinitive: to have to.', 'tener cuidado: to be careful. tener en cuenta: to keep in mind.'],
  mn: 'If English uses "I am" with a body feeling, Spanish probably uses tener.',
  trap: 'Use mucho/mucha, not muy: tengo mucha hambre, tengo mucho frío.',
  cards: [['I\'m in a hurry', 'Tengo prisa'], ['I\'m afraid', 'Tengo miedo'], ['You\'re lucky', 'Tienes suerte'], ['I feel like dancing', 'Tengo ganas de bailar'], ['Be careful (tú)', 'Ten cuidado'], ['I\'m really hot', 'Tengo mucho calor'], ['Keep in mind that...', 'Ten en cuenta que...'], ['We have to leave', 'Tenemos que irnos']],
  mcq: [
    ['I\'m very hungry: Tengo ___ hambre.', ['mucha', 'muy', 'mucho', 'muchas'], 'Hambre is feminine, so mucha.', { muy: '«Muy» goes with adjectives. Hambre is a noun, so you need mucha.', mucho: 'Hambre is feminine even though it takes el (el hambre): mucha hambre.', muchas: 'Hambre is singular: mucha.' }],
    ['I\'m very cold: Tengo ___ frío.', ['mucho', 'muy', 'mucha', 'muchos'], 'Frío is masculine: mucho frío.', { muy: '«Muy» goes with adjectives. Frío here is a noun: mucho frío.', mucha: 'Frío is masculine: mucho.', muchos: 'Frío is singular: mucho.' }],
    ['I feel like going to the beach: Tengo ___ ir a la playa.', ['ganas de', 'ganas que', 'gana', 'ganas a'], 'Tener ganas de + infinitive.', { 'ganas que': 'Ganas takes de before an infinitive: ganas de ir.', gana: 'It\'s always plural in this phrase: ganas.', 'ganas a': 'Ganas takes de, not a.' }],
    ['You\'re right: ___ razón.', ['Tienes', 'Eres', 'Estás', 'Haces'], 'Tener razón = to be right.', { Eres: 'English says "you are right", but Spanish uses tener: tienes razón.', 'Estás': 'Estar doesn\'t go with razón. Tienes razón.', Haces: 'Hacer razón isn\'t Spanish. Tienes razón.' }],
    ['Ella tiene ___. Va a llegar tarde al turno.', ['prisa', 'sueño', 'razón', 'suerte'], 'Tener prisa = to be in a hurry.', { 'sueño': 'Tener sueño = sleepy. Being late fits tener prisa.', 'razón': 'Tener razón = to be right. Running late fits prisa.', suerte: 'Tener suerte = lucky. Running late fits prisa.' }],
    ['¿Quieres agua? Sí, tengo mucha ___.', ['sed', 'hambre', 'calor', 'sueño'], 'Tener sed = thirsty.', { hambre: 'Hambre is hunger. Water fixes sed.', calor: 'Calor is "hot". Water is for sed.', 'sueño': 'Sueño is sleepiness. Water is for sed.' }],
    ['Ten ___ con el perro. Muerde.', ['cuidado', 'miedo', 'razón', 'prisa'], 'Tener cuidado = to be careful.', { miedo: 'Ten miedo = be afraid. A warning is ten cuidado.', 'razón': 'Ten razón isn\'t a warning. Ten cuidado.', prisa: 'Ten prisa = hurry. A warning is ten cuidado.' }],
    ['¡Ganaste la rifa! ¡Qué ___ tienes!', ['suerte', 'miedo', 'sed', 'cuidado'], 'Tener suerte = to be lucky.', { miedo: 'Miedo is fear. Winning is suerte.', sed: 'Sed is thirst. Winning is suerte.', cuidado: 'Cuidado is care. Winning is suerte.' }],
    ['Keep in mind that the bank closes early: Ten ___ que el banco cierra temprano.', ['en cuenta', 'cuidado de', 'la cuenta', 'por cuenta'], 'Tener en cuenta = to keep in mind.', { 'cuidado de': 'Tener cuidado de = be careful to. "Keep in mind" is tener en cuenta.', 'la cuenta': 'La cuenta is the bill or the account. The phrase is en cuenta.', 'por cuenta': 'Por cuenta de means "on behalf of". Use en cuenta.' }],
    ['Hace dos años que ___ aquí.', ['vivo', 'viví', 'vivía', 'viviré'], 'Hace + time + que + present for something still going on.', { 'viví': 'The preterite would say you lived here and stopped. You still live here: vivo.', 'vivía': 'The imperfect sets a past background. Still going on: present, vivo.', 'viviré': 'The future doesn\'t fit hace dos años. Still going on: vivo.' }]
  ] },

/* ===================== ch 5: Género y gustar ===================== */
{ id: '5D', ch: 5, t: 'Possessives: mi, tu, su, nuestro', lv: 'A',
  hook: 'Possessives match the thing owned, not the owner. Mis llaves: one owner, many keys.',
  pts: ['Before a noun: mi, tu, su, nuestro/a, sus. Add -s for plural things.', 'Su can mean his, her, your (usted), or their. Context decides.', 'Nuestro has four forms: nuestro, nuestra, nuestros, nuestras.', 'After a noun or alone: mío, tuyo, suyo, nuestro. Es mío. Un amigo mío.', 'To clear up su, say de él, de ella, de usted: la casa de ella.'],
  mn: 'The -s follows the stuff, not the people.',
  trap: 'Tu (your) has no accent. Tú (you) does.',
  cards: [['my keys', 'mis llaves'], ['our house', 'nuestra casa'], ['our parents', 'nuestros papás'], ['her brother', 'su hermano'], ['your (tú) song', 'tu canción'], ['It\'s mine', 'Es mío'], ['a friend of mine', 'un amigo mío'], ['their car', 'su carro']],
  mcq: [
    ['___ llaves están en la mesa.', ['Mis', 'Mi', 'Mía', 'Mío'], 'Llaves is plural: mis.', { Mi: 'Mi is for one thing. Llaves is plural: mis.', 'Mía': 'Mía goes after the noun or alone (es mía). Before a noun: mis.', 'Mío': 'Mío goes after the noun or alone. Before a plural noun: mis.' }],
    ['Emily y yo vamos a ___ casa nueva.', ['nuestra', 'nuestro', 'nuestras', 'su'], 'Casa is feminine singular: nuestra.', { nuestro: 'Nuestro is masculine. Casa is feminine: nuestra.', nuestras: 'Nuestras is plural. One house: nuestra.', su: 'Su would be his, her, or their. Emily and I = our: nuestra.' }],
    ['¿Esta guitarra es tuya? Sí, es ___.', ['mía', 'mi', 'mío', 'mis'], 'Alone, after ser: mía (guitarra is feminine).', { mi: 'Mi needs a noun after it (mi guitarra). Alone: mía.', 'mío': 'Guitarra is feminine: mía.', mis: 'Mis needs a plural noun after it. Alone and feminine: mía.' }],
    ['Ella llamó a ___ papás.', ['sus', 'su', 'suyos', 'sús'], 'Papás is plural: sus.', { su: 'Papás is plural: sus.', suyos: 'Suyos goes after the noun or alone. Before it: sus.', 'sús': 'Sus never has an accent.' }],
    ['¿Dónde está ___ celular? (talking to a friend)', ['tu', 'tú', 'tuyo', 'tus'], 'Your (tú) before a noun: tu, no accent.', { 'tú': 'Tú with an accent is the pronoun "you". The possessive is tu.', tuyo: 'Tuyo goes after the noun or alone. Before it: tu.', tus: 'Celular is singular: tu.' }],
    ['Javier es un amigo ___.', ['mío', 'mi', 'mía', 'mis'], 'After a noun: mío.', { mi: 'Mi goes before the noun. After it: mío.', 'mía': 'Amigo is masculine: mío.', mis: 'Mis goes before plural nouns. After amigo: mío.' }],
    ['Los abuelos de Emily son muy amables. ___ casa es enorme.', ['Su', 'Sus', 'Suya', 'Nuestra'], 'One house: su (their).', { Sus: 'Sus is for plural things. One house: su.', Suya: 'Suya goes after the noun or alone. Before it: su.', Nuestra: 'Nuestra is "our". The grandparents\' house is su casa.' }],
    ['To make "her" clear: la casa ___.', ['de ella', 'su ella', 'suya ella', 'de su'], 'De ella makes "her" unambiguous.', { 'su ella': 'Not Spanish. Use la casa de ella.', 'suya ella': 'Not Spanish. Use la casa de ella.', 'de su': 'De su needs a noun after it. Use la casa de ella.' }]
  ] },

{ id: '5E', ch: 5, t: 'This, that, and colors', lv: 'A',
  hook: 'Este = this (near me). Ese = that (near you). Aquel = that over there. Colors come after the noun and match it.',
  pts: ['este, esta, estos, estas: this, these.', 'ese, esa, esos, esas: that, those.', 'aquel, aquella, aquellos, aquellas: that one way over there.', 'Esto and eso (no gender) mean "this thing" or "that" when you don\'t name it: ¿Qué es eso?', 'Colors go after the noun and agree: la camisa roja, los zapatos negros. Verde and azul only change for plural: verdes, azules.'],
  mn: 'This and these have T\'s. Este, esta, estos, estas.',
  trap: 'Esta (this) has no accent. Está (is) does.',
  cards: [['this song', 'esta canción'], ['those shoes', 'esos zapatos'], ['that house over there', 'aquella casa'], ['What\'s that?', '¿Qué es eso?'], ['the red shirt', 'la camisa roja'], ['the green eyes', 'los ojos verdes'], ['white', 'blanco'], ['black', 'negro'], ['red', 'rojo'], ['green', 'verde']],
  mcq: [
    ['___ canción es mi favorita. (this)', ['Esta', 'Este', 'Está', 'Esa'], 'Canción is feminine: esta.', { Este: 'Este is masculine. Canción is feminine: esta.', 'Está': 'Está with an accent is the verb "is". The demonstrative is esta.', Esa: 'Esa means "that". "This" is esta.' }],
    ['¿Cuánto valen ___ zapatos? (those, near you)', ['esos', 'esas', 'eses', 'aquel'], 'Zapatos is masculine plural: esos.', { esas: 'Esas is feminine. Zapatos is masculine: esos.', eses: 'Not a word. Masculine plural is esos.', aquel: 'Aquel is singular and means "over there". Those near you: esos.' }],
    ['¿Qué es ___? (pointing at something you can\'t name)', ['eso', 'ese', 'esa', 'esos'], 'For an unnamed thing: eso, no gender.', { ese: 'Ese needs a masculine noun. For "that thing", use eso.', esa: 'Esa needs a feminine noun. For "that thing", use eso.', esos: 'Esos is plural with a noun. Use eso.' }],
    ['Ella tiene una camisa ___.', ['roja', 'rojo', 'rojas', 'rosa roja'], 'Camisa is feminine singular: roja.', { rojo: 'Rojo is masculine. Camisa is feminine: roja.', rojas: 'Rojas is plural. One shirt: roja.', 'rosa roja': '«Rosa roja» is "red rose". Just the color: roja.' }],
    ['Mis zapatos ___ están en la puerta.', ['negros', 'negro', 'negras', 'negra'], 'Zapatos is masculine plural: negros.', { negro: 'Zapatos is plural: negros.', negras: 'Zapatos is masculine: negros.', negra: 'Zapatos is masculine plural: negros.' }],
    ['Emily tiene los ojos ___.', ['verdes', 'verde', 'verdas', 'verdos'], 'Verde only changes for number: verdes.', { verde: 'Ojos is plural: verdes.', verdas: 'Verde doesn\'t have gender forms. Plural: verdes.', verdos: 'Verde doesn\'t have gender forms. Plural: verdes.' }],
    ['What does «blanco» mean?', ['white', 'black', 'red', 'green'], '«blanco» means "white".'],
    ['How do you say "black"?', ['negro', 'blanco', 'rojo', 'verde'], '"black" is «negro».']
  ] },

/* ===================== ch 7: El pretérito ===================== */
drill('7D', 7, 'pret', ['mirar', 'esperar', 'preguntar', 'bailar', 'tocar', 'practicar', 'correr', 'volver', 'extrañar', 'dejar', 'celebrar', 'componer'], 'Preterite drill: more verbs', 'B', {
  hook: 'More reps on the preterite with verbs you haven\'t drilled yet. Watch the spelling change in yo: toqué, practiqué.',
  pts: ['-ar: é, aste, ó, amos, aron.', '-er/-ir: í, iste, ió, imos, ieron.', '-car verbs: c → qu in yo: toqué, practiqué.', 'Componer works like poner: compuse, compuso.', 'Volver is regular in the preterite: volví, volvió.'],
  mn: 'Accent on the end = finished: bailé, bailó.', trap: 'Bailo (I dance) vs. bailó (he danced). The accent changes the person and the tense.' }),

{ id: '7E', ch: 7, t: 'Hace: "ago" and "for"', lv: 'B',
  hook: 'Hace + time + preterite = ago. Hace + time + que + present = for (and still going).',
  pts: ['Llegué hace dos años = I arrived two years ago.', 'Hace dos años que vivo aquí = I\'ve lived here for two years (still do).', '¿Cuánto tiempo hace que...? = How long have you been...?', 'Hace un rato = a little while ago. Hace mucho = a long time ago.', 'Weather also uses hace: hace calor, hace frío. That\'s a different hace.'],
  mn: 'Hace looks back. Que keeps it going.', trap: 'Don\'t translate "for two years" with por when it\'s still going. Use hace... que + present.',
  cards: [['two years ago', 'hace dos años'], ['a while ago', 'hace un rato'], ['a long time ago', 'hace mucho'], ['How long have you lived here?', '¿Cuánto tiempo hace que vives aquí?'], ['I met her a year ago', 'La conocí hace un año'], ['I\'ve been studying Spanish for six months', 'Hace seis meses que estudio español']],
  mcq: [
    ['I met Emily three years ago: Conocí a Emily ___ tres años.', ['hace', 'desde', 'por', 'hacía'], 'Ago = hace + time.', { desde: 'Desde means "since". Ago is hace.', por: 'Por tres años means "for three years". Ago is hace.', 'hacía': 'Hacía shifts the frame into the past ("had been"). Ago is hace.' }],
    ['Hace seis meses que ___ español. (still studying)', ['estudio', 'estudié', 'estudiaba', 'estudiaré'], 'Still going: hace + time + que + present.', { 'estudié': 'The preterite would say you studied and stopped. Still going: estudio.', estudiaba: 'The imperfect sets a past background. Still going: estudio.', 'estudiaré': 'The future doesn\'t fit. Still going: estudio.' }],
    ['¿Cuánto tiempo hace que ___ en la Fuerza Aérea?', ['estás', 'estuviste', 'estarás', 'estabas'], 'Still serving: present.', { estuviste: 'The preterite treats it as finished. You\'re still in: estás.', 'estarás': 'The future doesn\'t fit hace... que. Estás.', estabas: 'The imperfect is a past background. Still serving: estás.' }],
    ['Llegué a la base ___.', ['hace un rato', 'hace un rato que', 'desde un rato', 'por un rato'], 'Hace un rato = a little while ago.', { 'hace un rato que': 'Que only goes in when a verb follows (hace un rato que espero). After llegué: hace un rato.', 'desde un rato': 'Desde means "since". A while ago is hace un rato.', 'por un rato': 'Por un rato = "for a while". Ago is hace un rato.' }],
    ['___ calor en Medellín hoy.', ['Hace', 'Hay', 'Es', 'Tiene'], 'Weather uses hacer: hace calor.', { Hay: 'Hay calor isn\'t standard. Weather: hace calor.', Es: 'Es calor isn\'t Spanish. Hace calor.', Tiene: 'Tiene calor is a person feeling hot. Weather: hace calor.' }],
    ['How long ago did you arrive? ¿Cuánto tiempo ___ que llegaste?', ['hace', 'hay', 'tiene', 'desde'], '¿Cuánto tiempo hace que + preterite? = how long ago.', { hay: 'Hay doesn\'t measure time. Hace.', tiene: 'Tiene doesn\'t measure time. Hace.', desde: 'Desde = since. The phrase is cuánto tiempo hace que.' }],
    ['Ella ___ hace una hora. (llegar)', ['llegó', 'llega', 'llegaba', 'llegará'], 'Hace + time with a finished event: preterite.', { llega: 'Present doesn\'t go with "an hour ago". Llegó.', llegaba: 'Arriving is one finished event: preterite, llegó.', 'llegará': 'Future doesn\'t fit "ago". Llegó.' }]
  ] },

/* ===================== ch 8: El imperfecto ===================== */
drill('8C', 8, 'imp', ['ser', 'ir', 'ver', 'ser', 'ir', 'ver', 'tener', 'vivir', 'jugar', 'estar'], 'Ser, ir, and ver in the imperfect', 'A', {
  hook: 'Only three verbs are irregular in the imperfect: ser (era), ir (iba), ver (veía). Everything else is regular.',
  pts: ['ser: era, eras, era, éramos, eran.', 'ir: iba, ibas, iba, íbamos, iban.', 'ver: veía, veías, veía, veíamos, veían.', 'Yo and él/ella share the same form: yo era, ella era.', 'Nosotros carries an accent: éramos, íbamos, veíamos.'],
  mn: 'Era, iba, veía: "I was, I used to go, I used to see."', trap: 'Fui is preterite for both ser and ir. Era and iba are the imperfect.' }),

{ id: '8D', ch: 8, t: 'Describing the past', lv: 'B',
  hook: 'When you set the scene in a story (time, weather, age, how things looked), use the imperfect.',
  pts: ['Time: Eran las diez. Era la una.', 'Weather: Hacía frío. Llovía.', 'Age: Tenía diez años.', 'There was / were: había (never habían for "there were").', 'Feelings and states: Estaba cansado. Quería dormir.'],
  mn: 'Scene first (imperfect), then action (preterite).', trap: 'Había muchas personas, not habían. Había stays singular.',
  cards: [['It was ten o\'clock', 'Eran las diez'], ['It was one o\'clock', 'Era la una'], ['It was cold', 'Hacía frío'], ['It was raining', 'Llovía'], ['I was ten years old', 'Tenía diez años'], ['There were many people', 'Había mucha gente'], ['I was tired', 'Estaba cansado'], ['The house was big', 'La casa era grande']],
  mcq: [
    ['___ las once de la noche cuando llegamos.', ['Eran', 'Era', 'Fueron', 'Son'], 'Time in the past: imperfect, plural for every hour but one.', { Era: 'Era is only for la una. Las once is plural: eran.', Fueron: 'The preterite isn\'t used to give the time in a story. Eran.', Son: 'Son is the present. The story is in the past: eran.' }],
    ['___ la una de la tarde.', ['Era', 'Eran', 'Fue', 'Es'], 'La una is singular: era.', { Eran: 'Eran is for two o\'clock and later. La una: era.', Fue: 'The preterite isn\'t used for the time. Era.', Es: 'Es is present. In a past story: era.' }],
    ['Cuando salimos, ___ mucho frío.', ['hacía', 'hizo', 'hace', 'había'], 'Weather as background: imperfect.', { hizo: 'Hizo frío works for a whole closed period (hizo frío todo el día). As background: hacía.', hace: 'Hace is present. In the past: hacía.', 'había': 'Había frío isn\'t standard. Weather uses hacer: hacía frío.' }],
    ['En la fiesta ___ muchas personas.', ['había', 'habían', 'hubieron', 'hay'], 'There were = había, always singular.', { 'habían': 'Habían is a common mistake. For "there were", had stays singular: había.', hubieron: 'Hubieron isn\'t used for "there were". Había (or hubo for one event).', hay: 'Hay is present. In the past: había.' }],
    ['Cuando ___ diez años, me mudé a Georgia.', ['tenía', 'tuve', 'tengo', 'tendré'], 'Age in the past: imperfect.', { tuve: 'The preterite isn\'t used for age as background. Tenía.', tengo: 'Present doesn\'t fit. Tenía.', 'tendré': 'Future doesn\'t fit. Tenía.' }],
    ['La casa de mi abuela ___ pequeña pero bonita.', ['era', 'fue', 'estaba', 'es'], 'Description in the past: era.', { fue: 'The preterite sums up a closed event. Describing a house: era.', estaba: 'Estaba would describe a temporary state. Size is a trait: era.', es: 'Es is present. The memory is past: era.' }],
    ['Yo ___ muy cansado y no quería salir.', ['estaba', 'estuve', 'era', 'estoy'], 'A past state or feeling: estaba.', { estuve: 'Estuve treats it as a closed period. As background: estaba.', era: 'Tired is a state, so estar: estaba.', estoy: 'Estoy is present. Estaba.' }],
    ['Mientras ___, escuchábamos música. (llover)', ['llovía', 'llovió', 'llueve', 'lloverá'], 'Mientras + ongoing background: imperfect.', { 'llovió': 'Mientras sets up something ongoing: llovía.', llueve: 'Present doesn\'t fit. Llovía.', 'lloverá': 'Future doesn\'t fit. Llovía.' }]
  ] },

/* ===================== ch 9: El presente ===================== */
{ id: '9D', ch: 9, t: 'Reflexive verbs', lv: 'B',
  hook: 'Reflexive verbs come with a pronoun that matches the subject: me levanto, te levantas, se levanta.',
  pts: ['Pronouns: me, te, se, nos, se.', 'levantarse, ducharse, acostarse, vestirse: daily routine.', 'llamarse: Me llamo... = my name is...', 'sentirse, preocuparse, enojarse, quedarse: feelings and staying.', 'With an infinitive, attach it or put it first: Voy a ducharme / Me voy a duchar.'],
  mn: 'Same person, same pronoun: yo-me, tú-te, él-se, nosotros-nos, ellos-se.', trap: 'Acostarse is a stem changer: me acuesto. Vestirse too: me visto.',
  cards: [['I get up', 'me levanto'], ['she showers', 'se ducha'], ['we go to bed', 'nos acostamos'], ['My name is...', 'Me llamo...'], ['How do you feel? (tú)', '¿Cómo te sientes?'], ['Don\'t worry (tú)', 'No te preocupes'], ['I stay home', 'Me quedo en casa'], ['He gets angry', 'Se enoja'], ['I get dressed', 'me visto']],
  mcq: [
    ['Yo ___ a las cinco para el turno. (levantarse)', ['me levanto', 'se levanta', 'levanto', 'te levantas'], 'Yo takes me: me levanto.', { 'se levanta': 'Se levanta is él/ella. Yo: me levanto.', levanto: 'Without the pronoun it means "I lift (something)". Getting up is me levanto.', 'te levantas': 'Te levantas is tú. Yo: me levanto.' }],
    ['Emily ___ por la noche. (ducharse)', ['se ducha', 'me ducho', 'ducha', 'se duchan'], 'Ella takes se: se ducha.', { 'me ducho': 'Me ducho is yo. Emily: se ducha.', ducha: 'Without se, ducha is the noun "shower". She showers: se ducha.', 'se duchan': 'Se duchan is plural. Emily: se ducha.' }],
    ['Nosotros ___ tarde los sábados. (acostarse)', ['nos acostamos', 'nos acuestamos', 'se acuestan', 'acostamos'], 'Nosotros has no stem change: nos acostamos.', { 'nos acuestamos': 'Stem changes skip nosotros: nos acostamos.', 'se acuestan': 'Se acuestan is ellos. Nosotros: nos acostamos.', acostamos: 'Without nos it means "we put (someone) to bed". We go to bed: nos acostamos.' }],
    ['¿Cómo ___ tu papá? (llamarse)', ['se llama', 'te llamas', 'llama', 'se llaman'], 'Tu papá = él: se llama.', { 'te llamas': 'Te llamas is tú. Asking about him: se llama.', llama: 'Without se it means "calls". His name: se llama.', 'se llaman': 'Se llaman is plural. One dad: se llama.' }],
    ['Hoy no me ___ bien. (sentirse)', ['siento', 'sento', 'sienta', 'sentí'], 'Sentirse is e → ie: me siento.', { sento: 'Sentir changes e to ie: siento.', sienta: 'Sienta is the subjunctive. A statement: siento.', 'sentí': 'Sentí is preterite. Hoy: siento.' }],
    ['Yo ___ antes de salir. (vestirse)', ['me visto', 'me vesto', 'se viste', 'me vista'], 'Vestirse is e → i: me visto.', { 'me vesto': 'Vestir changes e to i: me visto.', 'se viste': 'Se viste is él/ella. Yo: me visto.', 'me vista': 'Vista is the subjunctive (or the noun "view"). Statement: me visto.' }],
    ['I\'m going to shower: Voy a ___.', ['ducharme', 'ducharse', 'me duchar', 'duchar'], 'Attach the pronoun that matches yo: ducharme.', { ducharse: 'The dictionary form ends in -se, but for yo it\'s -me: ducharme.', 'me duchar': 'The pronoun can go before voy (me voy a duchar) or on the end (ducharme), not between.', duchar: 'Without the pronoun it means "to shower someone". Ducharme.' }],
    ['Mi papá ___ cuando pierde el Nacional. (enojarse)', ['se enoja', 'me enojo', 'enoja', 'se enojan'], 'Él: se enoja.', { 'me enojo': 'Me enojo is yo. Your dad: se enoja.', enoja: 'Without se it means "makes (someone) angry". He gets angry: se enoja.', 'se enojan': 'Se enojan is plural. One dad: se enoja.' }],
    ['How do you say "to stay"?', ['quedarse', 'quitarse', 'quejarse', 'quemarse'], '"to stay" is «quedarse».', { quitarse: 'Quitarse means "to take off" (clothes). To stay is quedarse.', quejarse: 'Quejarse means "to complain". To stay is quedarse.', quemarse: 'Quemarse means "to get burned". To stay is quedarse.' }]
  ] },

drill('9E', 9, 'pres', ['mirar', 'esperar', 'preguntar', 'bailar', 'tocar', 'practicar', 'correr', 'volver', 'extrañar', 'dejar', 'celebrar', 'componer'], 'Present drill: more verbs', 'A', {
  hook: 'More present-tense reps. Volver (o → ue) and componer (yo compongo) are the only two that aren\'t regular here.',
  pts: ['-ar: o, as, a, amos, an.', '-er: o, es, e, emos, en.', 'Volver: vuelvo, vuelves, vuelve, volvemos, vuelven.', 'Componer works like poner: compongo.', 'Extrañar = to miss someone: Extraño a mi familia.'],
  mn: 'Yo always ends in -o (except voy, soy, estoy, doy).', trap: 'Extrañar takes "a" before a person: extraño a Emily.' }),

/* ===================== ch 11: La Base ===================== */
vocab('11D', 11, 'Help desk phrases', 'B', [
  ['¿Ya intentó reiniciarlo?', 'Have you tried restarting it?'], ['No tengo acceso.', 'I don\'t have access.'], ['Se me olvidó la contraseña.', 'I forgot my password.'],
  ['La pantalla está congelada.', 'The screen is frozen.'], ['Voy a abrir un tique.', 'I\'m going to open a ticket.'], ['No hay conexión.', 'There\'s no connection.'],
  ['¿Me puede mandar una captura de pantalla?', 'Can you send me a screenshot?'], ['Ya quedó.', 'It\'s fixed now.'], ['Está fallando el servidor.', 'The server is failing.'],
  ['Hay que actualizar el sistema.', 'The system needs to be updated.'], ['Desconecte y vuelva a conectar el cable.', 'Unplug the cable and plug it back in.'], ['¿Qué mensaje de error le sale?', 'What error message do you get?']
], {
  hook: 'Help desk work in Spanish runs on a handful of phrases. Notice the usted forms: you\'re talking to customers.',
  pts: ['Se me olvidó = I forgot (literally "it forgot itself on me"). Very natural.', 'Ya quedó = done, fixed. Colombians say it all the time.', 'Usted commands: desconecte, vuelva, intente.', '¿Le sale...? = do you get / does it show...?'],
  mn: 'Se me + verb = it happened to me by accident: se me olvidó, se me cayó.', trap: 'A ticket is un tique or un ticket. Una boleta is an event ticket.' }),

vocab('11E', 11, 'Air Force life', 'A', [
  ['el rango', 'rank'], ['el ascenso', 'promotion'], ['la misión', 'mission'], ['el entrenamiento', 'training'], ['la licencia', 'leave (time off)'],
  ['el comandante', 'commander'], ['el escuadrón', 'squadron'], ['el turno de noche', 'night shift'], ['el permiso', 'permission / pass'], ['el uniforme de gala', 'dress uniform'],
  ['la empresa', 'company'], ['el sueldo', 'salary'], ['la herramienta', 'tool']
], {
  hook: 'Words for talking about your job with Emily\'s family. They\'ll ask.',
  pts: ['Ascenso = promotion. Me ascendieron = I got promoted.', 'Licencia is leave. Estoy de licencia = I\'m on leave.', 'Turno de noche = night shift. Turno de día = day shift.', 'Sueldo is salary. Empresa is a civilian company.'],
  mn: 'Ascenso goes up, like an ascensor (elevator).', trap: 'Una licencia de conducir is a driver\'s license. Context tells you which.' }),

/* ===================== ch 12: Colombiano ===================== */
vocab('12D', 12, 'Cartagena Spanish (el cartagenero)', 'B', [
  ['la seño', 'ma\'am (any woman: vendors, teachers, moms)', 'Cartageneros call women «seño», short for señora or señorita: «Seño, ¿a cómo el mango?».'], ['¡A la orden!', 'at your service (vendors calling you over)', 'Vendors shout it to get your attention. «No, gracias» is a fine answer.'],
  ['¿Cuánto es lo menos?', 'what\'s your best price?', 'How you start bargaining at a market or with a street vendor.'], ['bacán', 'cool (the coast\'s «bacano»)'],
  ['manito / mana', 'bro / sis (from hermanito, hermana)'], ['la pelá', 'the girl / girlfriend (coastal)'],
  ['¡Me jarté!', 'I stuffed myself!', 'Jartarse = to eat or drink a lot. You\'ll say it after lunch at Doña Rina\'s.'], ['tirar pinta', 'to dress up and show off'],
  ['fresco', 'relax / no worries', '«Fresco, mi llave» = no worries, buddy.'], ['ahorita', 'in a bit (could be hours)'],
  ['el cartagenero / la cartagenera', 'person from Cartagena'], ['el Corralito de Piedra', 'nickname for Cartagena (little stone corral)', 'The walls around the old city gave Cartagena the nickname Corralito de Piedra.']
], {
  hook: 'Cartageneros speak the costeño way: fast, warm and full of jokes. These are the words you\'ll hear in the Walled City, in Bazurto market and at the family table.',
  pts: ['Cartageneros use tú a lot, even with people they just met. Use usted with Doña Rina and Don Baye until they switch to tú.', 'Vendors call out «¡A la orden!» to get your attention. A polite «No, gracias» is enough.', 'Bargain with «¿Cuánto es lo menos?» at markets and street stalls, not in stores or restaurants.', 'Women of any age are «seño» to vendors and kids: «Seño, ¿a cómo el mango?».', 'Ahorita can mean in five minutes or in two hours. In the heat, it usually means later.'],
  mn: 'Seño is señora with the last syllables lost to the heat.', trap: '«¿Cuánto es lo menos?» at a restaurant or a mall sounds rude. Save it for markets and street vendors.' }),

vocab('12E', 12, 'Getting around Cartagena', 'A', [
  ['la Ciudad Amurallada', 'the old Walled City'], ['las murallas', 'the city walls'], ['el mototaxi', 'motorbike taxi'], ['la buseta', 'small city bus'],
  ['el Transcaribe', 'Cartagena\'s rapid bus system'], ['la lancha', 'motorboat (to the islands)'], ['el muelle', 'pier / dock'], ['la cuadra', 'city block'],
  ['a la derecha', 'to the right'], ['a la izquierda', 'to the left'], ['derecho', 'straight ahead'], ['¿Dónde queda...?', 'Where is...? (a place)'],
  ['¿Cuánto me cobra?', 'How much will you charge me?'], ['el aeropuerto', 'airport']
], {
  hook: 'Cartagena is small and hot. You\'ll ride taxis with no meter, buses with loud music and boats to the islands.',
  pts: ['Cartagena taxis have no meter. Ask «¿Cuánto me cobra a Manga?» before you get in.', 'The airport (Rafael Núñez) is in Crespo, about 10 minutes from the Walled City.', 'Lanchas to the Islas del Rosario leave from the Muelle de la Bodeguita in the morning.', 'Derecho = straight. Derecha = right. One letter apart.', 'Distances come in cuadras: a dos cuadras = two blocks away.'],
  mn: 'DerechO goes On. DerechA turns Aside.', trap: 'In a taxi with no meter, agree on the price before you sit down. Asking at the end invites a tourist price.' }),

vocab('12F', 12, 'More everyday words', 'B', [
  ['malo', 'bad'], ['viejo', 'old'], ['la ropa', 'clothes'], ['los zapatos', 'shoes'], ['la lluvia', 'rain'], ['el cuerpo', 'body'],
  ['fácil', 'easy'], ['caro', 'expensive'], ['preocupado', 'worried'], ['sin embargo', 'however'], ['a veces', 'sometimes'], ['la cita', 'appointment / date'],
  ['la confianza', 'trust'], ['la costumbre', 'custom / habit'], ['olvidar', 'to forget'], ['parecer', 'to seem'], ['sabroso', 'tasty'], ['cariñoso', 'affectionate']
], {
  hook: 'Common words that came up in Chronicles of Horizonte but weren\'t in the Sprint yet.',
  pts: ['Caro = expensive. Barato = cheap.', 'Sin embargo = however. Use it to sound more fluent.', 'Una cita can be a doctor\'s appointment or a date.', 'Parecer works like gustar: me parece bien = sounds good to me.', 'Sabroso is how Colombians say food is delicious.'],
  mn: 'Cariñoso sounds like caring.', trap: 'Me parece bien means "sounds good to me", not "I look good".' }),

/* ===================== ch 12: Costeño (Caribbean coast: Barranquilla, Cartagena, Santa Marta) ===================== */
vocab('12G', 12, 'Costeño slang', 'B', [
  ['¿Qué es la que hay?', 'what\'s up? (costeño)', 'The classic costeño "what\'s up?". Answer: «Aquí, tranquilo».'], ['ajá', 'yeah / so / and? (all-purpose filler)', 'Costeños say ajá constantly: to agree, to say "so?", or to start a sentence.'],
  ['mi llave', 'my buddy (costeño)', 'The coast\'s version of parce. Also «llave» alone.'], ['¡Eche!', 'whoa! / come on!', 'Surprise or disbelief: ¡Eche, qué calor!'],
  ['¡Erda!', 'wow! / dang!', 'A softened swear word. Fine with friends, not with elders.'], ['¡Qué nota!', 'how cool!'],
  ['la vaina', 'the thing / stuff', 'Vaina means anything at all: pásame esa vaina.'], ['¡Ombe!', 'man! (no ombe = no way, man)', 'From hombre. ¡No, ombe! = No way, man!'],
  ['cógela suave', 'take it easy'], ['¡Qué jartera!', 'what a drag!'], ['mamar gallo', 'to joke around / tease', 'Te estoy mamando gallo = I\'m messing with you.'],
  ['el pelao / la pelaíta', 'kid, young guy / young girl'], ['el cachaco', 'someone from the interior (Bogotá)', 'Costeños call people from Bogotá and the highlands cachacos.'], ['el bololó', 'commotion / mess']
], {
  hook: 'Costeño Spanish from Barranquilla, Cartagena, and Santa Marta is fast, loud, and full of humor. These words will make people on the coast grin.',
  pts: ['Costeños use tú a lot, even with people they just met. Usted is still polite with elders.', '¿Qué es la que hay? is the greeting. Ajá goes everywhere.', 'Mi llave is the coast\'s parce.', '¡Eche! and ¡Erda! are reactions, like "whoa!" and "dang!".', 'Mamar gallo (to tease) is a costeño art form. If they tease you, tease back.'],
  mn: 'Llave opens doors: mi llave is the friend who lets you in.', trap: '¡No joda! is everywhere on the coast, but it\'s a mild swear. Don\'t say it to Emily\'s abuela.' }),

{ id: '12H', ch: 12, t: 'How costeños sound', lv: 'C',
  hook: 'Costeños swallow sounds. The s at the end of a syllable turns into a soft h or disappears, and -ado becomes -ao.',
  pts: ['S drops or becomes h: «los dos amigos» sounds like «lo\' do\' amigo\'».', '-ado and -ido lose the d: cansado → cansao, comido → comío.', 'Para shrinks to pa\': ¿Pa\' dónde vas?', 'Está and estoy lose the es: \'toy cansao, \'tá bien.', 'Speech is fast and sentences run together. Ask «¿Cómo así?» (what do you mean?) when you get lost.'],
  mn: 'On the coast, the s goes to the beach and doesn\'t come back.', trap: 'Don\'t copy the dropped s in writing. Costeños write «los dos amigos» like everyone else.',
  cards: [['«\'Toy cansao» means', 'I\'m tired'], ['«¿Pa\' dónde vas?» means', 'Where are you going?'], ['«Lo\' pelao\' \'tán en la playa» means', 'The kids are at the beach'], ['«¿Cómo así?» means', 'What do you mean?'], ['«Ya comí» (sounds like «ya comí\'») means', 'I already ate'], ['«Má\' o meno\'» means', 'More or less']],
  mcq: [
    ['A costeño says «\'Toy cansao». What\'s the full form?', ['Estoy cansado', 'Soy cansado', 'Está casado', 'Estoy casado'], 'The es of estoy and the d of cansado both drop.', { 'Soy cansado': 'The verb is estar, not ser: estoy cansado (tired right now).', 'Está casado': 'Casado means married. Cansao is cansado (tired), and \'toy is estoy.', 'Estoy casado': 'Casado means married. Cansao is cansado: tired.' }],
    ['«¿Pa\' dónde vas?» is short for:', ['¿Para dónde vas?', '¿Papá, dónde vas?', '¿Por dónde vas?', '¿Para qué vas?'], 'Pa\' = para. ¿Para dónde? = where to?', { '¿Papá, dónde vas?': 'Pa\' here isn\'t papá. It\'s para cut short.', '¿Por dónde vas?': 'Pa\' always comes from para, not por.', '¿Para qué vas?': 'Para qué asks why. The sentence asks where: para dónde.' }],
    ['You hear «lo\' do\' amigo\'». It means:', ['los dos amigos', 'lo de amigo', 'los amigos de dos', 'dos amigos lo'], 'Every final s became a breath. Put them back: los dos amigos.', { 'lo de amigo': 'The s sounds are just softened. Restore them: los dos amigos.', 'los amigos de dos': 'The word order doesn\'t change. Los dos amigos.', 'dos amigos lo': 'Lo\' is los, the article, and it stays first.' }],
    ['You didn\'t catch what a costeño meant. The natural thing to say:', ['¿Cómo así?', '¿Qué tal?', '¿Cómo estás?', '¿Así es?'], '¿Cómo así? = What do you mean? / How so?', { '¿Qué tal?': '¿Qué tal? is "how\'s it going?". To ask what they meant: ¿cómo así?', '¿Cómo estás?': 'That asks how they are. To ask what they meant: ¿cómo así?', '¿Así es?': '¿Así es? = "Is that so?" It doesn\'t ask for an explanation. ¿Cómo así?' }],
    ['«La comida \'tá buenísima» means:', ['The food is really good', 'The food was good', 'The food is ready', 'The food is cheap'], '\'Tá = está. Buenísima = really good.', { 'The food was good': '\'Tá is está, present tense: is.', 'The food is ready': 'Ready would be lista. Buenísima = really good.', 'The food is cheap': 'Cheap would be barata. Buenísima = really good.' }],
    ['Which one would a costeño write in a text to a friend?', ['¿Qué es la que hay, mi llave?', '¿Qué e\' la que hay, mi llave?', '¿Que e la que ai, mi yave?', 'Qué es la que hay mi llave'], 'They drop the s in speech, not in spelling.', { '¿Qué e\' la que hay, mi llave?': 'That\'s how it sounds, not how anyone writes it.', '¿Que e la que ai, mi yave?': 'Spelling stays standard: qué es la que hay, mi llave.', 'Qué es la que hay mi llave': 'Missing the question marks: ¿...?' }]
  ] },

vocab('12I', 12, 'Coast food and beach life', 'A', [
  ['la arepa de huevo', 'fried arepa stuffed with egg'], ['el patacón', 'fried green plantain'], ['la mojarra frita', 'whole fried fish'], ['el arroz con coco', 'coconut rice'],
  ['la carimañola', 'yuca fritter stuffed with meat'], ['el suero costeño', 'coastal sour cream'], ['el raspao', 'shaved ice'], ['el jugo de corozo', 'corozo palm-fruit juice'],
  ['la brisa', 'the sea breeze'], ['el mar', 'the sea'], ['la champeta', 'champeta (Afro-Caribbean dance music)'], ['el vallenato', 'vallenato (accordion folk music)'], ['el Carnaval de Barranquilla', 'Barranquilla Carnival'], ['¡Qué calor!', 'It\'s so hot!']
], {
  hook: 'On the coast, the food is fried, the music is loud, and the heat is the main topic of conversation.',
  pts: ['Arepa de huevo is a Cartagena and Barranquilla street-food classic.', 'Mojarra frita with patacón and arroz con coco is the standard beach lunch.', 'Vallenato, cumbia, and champeta all come from the coast.', 'Carnival motto: Quien lo vive es quien lo goza (whoever lives it is who enjoys it).', '¡Qué calor! opens half the conversations on the coast.'],
  mn: 'Patacón is pata (leg) + cón: a plantain flattened like a stomp.', trap: 'Suero here is sour cream for your arepa, not "serum".' }),

vocab('12J', 12, 'Life in Cartagena', 'B', [
  ['Getsemaní', 'the old barrio by the walls, full of murals'], ['Bocagrande', 'the beach and hotel district'], ['Manga', 'a quiet residential barrio on an island'],
  ['el Castillo de San Felipe', 'the Spanish fortress on the hill'], ['La Popa', 'the hilltop convent with the best view'], ['el mercado de Bazurto', 'the big, loud local market'],
  ['la palenquera', 'fruit vendor from San Basilio de Palenque'], ['las Islas del Rosario', 'the islands off Cartagena'], ['la Torre del Reloj', 'the clock tower gate into the old city'],
  ['el picó', 'giant hand-painted street sound system'], ['el 11 de noviembre', 'Cartagena\'s independence day'], ['la hamaca', 'hammock']
], {
  hook: 'Emily\'s family is from Cartagena. Knowing the barrios and landmarks lets you follow every plan they make.',
  pts: ['Getsemaní and the Walled City are where visitors go. Families live in barrios like Manga, Crespo and El Bosque.', 'Bazurto is loud, crowded and cheap. Go with family and keep your phone in your pocket.', 'November 11 celebrates Cartagena\'s independence in 1811, with parades, music and the national beauty pageant.', 'San Basilio de Palenque was founded by people who escaped slavery. Palenqueras carry its traditions, and fruit, through the old city.', 'Afternoons belong to the shade and the hammock. Plans start late, and so does dinner.'],
  mn: 'Bocagrande has a big mouth (boca grande): it opens onto the sea.', trap: '«Vamos a Getsemaní» means a night out in the barrio, not a trip to the garden in the Bible.' }),

/* ===================== ch 14: Pretérito vs. imperfecto ===================== */
{ id: '14D', ch: 14, t: 'Telling a story', lv: 'C',
  hook: 'A story has a stage (imperfect) and a plot (preterite). Connectors move it forward.',
  pts: ['Primero, luego, después, entonces, al final: first, then, after that, so, in the end.', 'De repente = suddenly. It almost always takes the preterite.', 'Mientras = while. It usually takes the imperfect.', 'Ya = already. Todavía no = not yet.', 'Al + infinitive = upon / when: al llegar = when I arrived.'],
  mn: 'Imperfect paints the picture. Preterite moves the camera.', trap: 'De repente estaba... is wrong for a sudden event. De repente sonó el teléfono.',
  cards: [['suddenly', 'de repente'], ['in the end', 'al final'], ['then / so', 'entonces'], ['while', 'mientras'], ['when I arrived', 'al llegar'], ['not yet', 'todavía no'], ['first', 'primero'], ['after that', 'después']],
  mcq: [
    ['Estábamos cenando cuando de repente ___ la luz. (irse)', ['se fue', 'se iba', 'se va', 'se irá'], 'De repente = a sudden event: preterite.', { 'se iba': 'The imperfect would make it background. Sudden: se fue.', 'se va': 'Present doesn\'t fit the story. Se fue.', 'se irá': 'Future doesn\'t fit. Se fue.' }],
    ['___ yo cocinaba, Emily ponía la mesa.', ['Mientras', 'De repente', 'Al final', 'Hace'], 'Two ongoing actions at once: mientras.', { 'De repente': 'De repente introduces a sudden event, not two things happening at once.', 'Al final': 'Al final = in the end. Two simultaneous actions need mientras.', Hace: 'Hace is "ago". Use mientras.' }],
    ['Al ___ a la casa, saludé a todos.', ['llegar', 'llegué', 'llegando', 'llegaba'], 'Al + infinitive = upon arriving.', { 'llegué': 'Al always takes the infinitive: al llegar.', llegando: 'The gerund doesn\'t go after al. Al llegar.', llegaba: 'Al takes the infinitive: al llegar.' }],
    ['Primero comimos, ___ fuimos a bailar.', ['luego', 'mientras', 'de repente', 'todavía'], 'Luego = then, next in a sequence.', { mientras: 'Mientras means "while", for things at the same time. One after another: luego.', 'de repente': 'Nothing sudden here. Next step: luego.', 'todavía': 'Todavía means "still". Next step: luego.' }],
    ['¿Ya terminaste la canción? No, ___.', ['todavía no', 'ya no', 'nunca', 'ya'], 'Not yet = todavía no.', { 'ya no': 'Ya no = "not anymore". Not yet: todavía no.', nunca: 'Nunca = never. Not yet: todavía no.', ya: 'Ya = already. The answer is no: todavía no.' }],
    ['Ella dormía cuando el teléfono ___. (sonar)', ['sonó', 'sonaba', 'suena', 'sonará'], 'The interrupting action: preterite.', { sonaba: 'The ringing interrupts her sleep: preterite, sonó.', suena: 'Present doesn\'t fit. Sonó.', 'sonará': 'Future doesn\'t fit. Sonó.' }],
    ['___ todo salió bien y nos casamos.', ['Al final', 'Mientras', 'Todavía', 'Antes'], 'Al final = in the end.', { Mientras: 'Mientras means "while". Wrapping up: al final.', 'Todavía': 'Todavía means "still". Wrapping up: al final.', Antes: 'Antes means "before". Wrapping up: al final.' }],
    ['Ayer ella me ___ que estaba enferma. (decir)', ['dijo', 'decía', 'dice', 'diga'], 'One completed act of telling: preterite.', { 'decía': 'Telling once, yesterday: preterite, dijo.', dice: 'Present doesn\'t fit ayer. Dijo.', diga: 'Subjunctive doesn\'t fit. Dijo.' }]
  ] },

{ id: '14E', ch: 14, t: 'Preterite or imperfect? More practice', lv: 'C',
  hook: 'Habits, scenes, and feelings get the imperfect. Events with a beginning, an end, or a count get the preterite.',
  pts: ['Cada mañana, siempre, todos los días: imperfect.', 'Esa noche, ayer, una vez, tres veces: preterite.', 'Estaba / tenía / había describe. Estuve / tuve / hubo sum up.', 'Quería = I wanted. Quise = I tried. No quise = I refused.', 'Podía = I was able (in general). Pude = I managed to.'],
  mn: 'Can you count it or put an end on it? Preterite.', trap: 'Siempre usually means imperfect, but siempre + a closed span can take the preterite: siempre fue mi amigo.',
  cards: [['I tried (quise)', 'quise'], ['I refused', 'no quise'], ['I managed to', 'pude'], ['I could (in general)', 'podía'], ['Every morning', 'cada mañana'], ['That night', 'esa noche']],
  mcq: [
    ['Cada mañana mi abuelo ___ el periódico en el patio. (leer)', ['leía', 'leyó', 'lee', 'leerá'], 'Cada mañana = a habit: imperfect.', { 'leyó': 'Cada mañana marks a habit, so imperfect: leía.', lee: 'The story is in the past: leía.', 'leerá': 'Future doesn\'t fit. Leía.' }],
    ['Esa noche no ___ nada porque había mucho ruido. (dormir, nosotros)', ['dormimos', 'dormíamos', 'durmieron', 'duermen'], 'One specific night, summed up: preterite.', { 'dormíamos': 'Esa noche is one closed event: dormimos.', durmieron: 'Durmieron is ellos. The subject is nosotros: dormimos.', duermen: 'Present, and the wrong person. Dormimos.' }],
    ['Traté de llamarte, pero no ___. (poder)', ['pude', 'podía', 'puedo', 'podré'], 'Tried and failed once: no pude.', { 'podía': 'No podía = "I wasn\'t able (in general)". A failed attempt: no pude.', puedo: 'Present doesn\'t fit. No pude.', 'podré': 'Future doesn\'t fit. No pude.' }],
    ['De niño, yo no ___ comer verduras. (querer)', ['quería', 'quise', 'quiero', 'querré'], 'An ongoing attitude in childhood: imperfect.', { quise: 'No quise = "I refused" (once). As a kid, ongoing: no quería.', quiero: 'Present doesn\'t fit. Quería.', 'querré': 'Future doesn\'t fit. Quería.' }],
    ['Ella ___ tres veces antes de contestar. (llamar)', ['llamó', 'llamaba', 'llama', 'llamará'], 'A counted number of times: preterite.', { llamaba: 'Tres veces is a count: preterite, llamó.', llama: 'Present doesn\'t fit. Llamó.', 'llamará': 'Future doesn\'t fit. Llamó.' }],
    ['___ mucha gente en la iglesia esa mañana. (haber)', ['Había', 'Hubo', 'Hay', 'Habían'], 'Describing the scene: había.', { Hubo: 'Hubo is for an event that happened (hubo un accidente). Describing who was there: había.', Hay: 'Present doesn\'t fit. Había.', 'Habían': '"There were" is always singular: había.' }]
  ] },

/* ===================== ch 15: Futuro y condicional ===================== */
{ id: '15C', ch: 15, t: 'Ir a + infinitive', lv: 'A',
  hook: 'Voy a + infinitive is the easiest future and the one Colombians use most in conversation.',
  pts: ['voy, vas, va, vamos, van + a + infinitive.', 'Voy a llamar = I\'m going to call. Same as English.', 'The simple future (llamaré) sounds more formal or more certain.', 'Iba a + infinitive = I was going to (but didn\'t).', 'Vamos a + infinitive can also mean "let\'s": ¡Vamos a comer!'],
  mn: 'Go to do it: voy a hacerlo.', trap: 'Don\'t drop the a: voy a comer, not voy comer.',
  cards: [['I\'m going to call you', 'Te voy a llamar'], ['We\'re going to travel', 'Vamos a viajar'], ['Let\'s eat!', '¡Vamos a comer!'], ['I was going to call you', 'Te iba a llamar'], ['What are you going to do?', '¿Qué vas a hacer?'], ['It\'s going to rain', 'Va a llover']],
  mcq: [
    ['Mañana ___ a visitar a la abuela. (nosotros)', ['vamos', 'van', 'voy', 'iremos a'], 'Nosotros: vamos a + infinitive.', { van: 'Van is ellos/ustedes. Nosotros: vamos.', voy: 'Voy is yo. Nosotros: vamos.', 'iremos a': 'Iremos a visitar would be "we will go visit". The ir a structure is vamos a visitar.' }],
    ['¿Qué ___ a hacer este fin de semana? (tú)', ['vas', 'va', 'vamos', 'ves'], 'Tú: vas a.', { va: 'Va is él/ella/usted. Tú: vas.', vamos: 'Vamos is nosotros. Tú: vas.', ves: 'Ves is from ver (to see). Ir: vas.' }],
    ['Voy ___ llamar a Emily.', ['a', 'de', 'que', 'para'], 'Ir a + infinitive.', { de: 'The structure uses a: voy a llamar.', que: 'Que goes with tener que, not ir. Voy a llamar.', para: 'Para expresses purpose. The future structure is voy a.' }],
    ['Te ___ a llamar, pero se me olvidó.', ['iba', 'voy', 'fui', 'iré'], 'Was going to (didn\'t): iba a.', { voy: 'Voy a means "I\'m going to" (still planned). It didn\'t happen: iba a.', fui: 'Fui a llamar would mean "I went to call". Was going to: iba a.', 'iré': 'Future doesn\'t fit. Iba a.' }],
    ['Mira las nubes. ___ a llover.', ['Va', 'Vas', 'Vamos', 'Es'], 'Weather: it (él form) va a llover.', { Vas: 'Vas is tú. The weather is "it": va.', Vamos: 'Vamos is nosotros. "It\'s going to rain": va.', Es: 'Ser doesn\'t make the future. Va a llover.' }],
    ['¡___ a bailar! (Let\'s dance!)', ['Vamos', 'Voy', 'Van', 'Iremos'], 'Vamos a + infinitive = let\'s.', { Voy: 'Voy a bailar = "I\'m going to dance". Let\'s: vamos a.', Van: 'Van a bailar = "they\'re going to dance". Let\'s: vamos a.', Iremos: 'Iremos a bailar = "we\'ll go dancing", not "let\'s". Vamos a.' }]
  ] },

{ id: '15D', ch: 15, t: 'If clauses', lv: 'C',
  hook: 'Real "if": si + present, then present or future. Imaginary "if": si + past subjunctive, then conditional.',
  pts: ['Si tengo tiempo, te llamo / te llamaré. (real, likely)', 'Si tuviera tiempo, te llamaría. (imaginary, unlikely)', 'Si hubiera sabido, habría venido. (past, didn\'t happen)', 'Never put the present subjunctive after si: si tenga is wrong.', 'Past subjunctive forms come from the ellos preterite: tuvieron → tuviera, fueron → fuera.'],
  mn: 'Real if = present. Dream if = -ra + -ría.', trap: 'Si yo sería is wrong. The -ría form never goes right after si.',
  cards: [['If I have time, I\'ll call you', 'Si tengo tiempo, te llamo'], ['If I had money, I\'d travel', 'Si tuviera dinero, viajaría'], ['If I were you...', 'Si yo fuera tú...'], ['If I had known...', 'Si hubiera sabido...'], ['If it rains, we\'ll stay home', 'Si llueve, nos quedamos en casa']],
  mcq: [
    ['Si ___ tiempo mañana, vamos al parque.', ['tenemos', 'tengamos', 'tuviéramos', 'tendríamos'], 'Real condition: si + present.', { tengamos: 'The present subjunctive never goes after si. Tenemos.', 'tuviéramos': 'Tuviéramos makes it imaginary, which would need iríamos. With vamos: tenemos.', 'tendríamos': 'The conditional never goes right after si. Tenemos.' }],
    ['Si yo ___ rico, compraría una finca.', ['fuera', 'era', 'sería', 'sea'], 'Imaginary: si + past subjunctive.', { era: 'Si era sounds like a real past situation. Imaginary present: fuera.', 'sería': 'The -ría form never follows si. Fuera.', sea: 'The present subjunctive never follows si. Fuera.' }],
    ['Si tuviera más tiempo, ___ más español. (estudiar)', ['estudiaría', 'estudio', 'estudiara', 'estudiaré'], 'Imaginary result: conditional.', { estudio: 'With si tuviera, the result is conditional: estudiaría.', estudiara: 'The -ra form goes in the si half. The result: estudiaría.', 'estudiaré': 'The future goes with real conditions (si tengo). Here: estudiaría.' }],
    ['Si yo ___ tú, hablaría con su papá.', ['fuera', 'soy', 'sería', 'estuviera'], 'If I were you: si yo fuera tú.', { soy: 'Si soy tú doesn\'t work, since you\'re not. Imaginary: fuera.', 'sería': 'The -ría form never follows si. Fuera.', estuviera: '"If I were you" is about identity, so ser: fuera.' }],
    ['Si llueve, ___ en casa.', ['nos quedamos', 'nos quedaríamos', 'nos quedáramos', 'nos quedemos'], 'Real condition: present or future in the result.', { 'nos quedaríamos': 'The conditional matches an imaginary si (si lloviera). With si llueve: nos quedamos.', 'nos quedáramos': 'The -ra form belongs in the si half. Result: nos quedamos.', 'nos quedemos': 'Subjunctive doesn\'t fit here. Nos quedamos.' }],
    ['Si hubiera sabido, ___ antes.', ['habría venido', 'vendría', 'vine', 'había venido'], 'Past imaginary: conditional perfect.', { vendría: 'Vendría is "would come" (now). Looking back: habría venido.', vine: 'Vine says you did come. It\'s a "what if": habría venido.', 'había venido': 'Había venido is "had come". "Would have come": habría venido.' }]
  ] },

/* ===================== ch 17: Subjuntivo ===================== */
drill('17D', 17, 'subj', ['hablar', 'comer', 'vivir', 'tener', 'venir', 'hacer', 'decir', 'ir', 'ser', 'estar', 'saber', 'poder'], 'Subjunctive drill', 'B', {
  hook: 'Reps on the present subjunctive. Start from the yo present, drop the -o, and switch the vowel.',
  pts: ['-ar verbs take e: hable, hables, hable, hablemos, hablen.', '-er/-ir verbs take a: coma, viva.', 'Yo-go verbs keep the g: tenga, venga, haga, diga.', 'Six irregulars: sea, vaya, esté, sepa, dé, haya.', 'It shows up after que when the first part is a wish, need, emotion, or doubt.'],
  mn: 'Opposite vowel: -ar gets e, -er/-ir get a.', trap: 'Poder keeps its stem change except nosotros: pueda, podamos.' }),

{ id: '17E', ch: 17, t: 'Commands', lv: 'B',
  hook: 'Affirmative tú commands look like the él present: habla, come. Everything else (usted, negatives) uses the subjunctive.',
  pts: ['Tú, affirmative: habla, come, escribe.', 'Eight irregular tú commands: di, haz, ve, pon, sal, sé, ten, ven.', 'Usted: hable, coma, escriba (subjunctive).', 'Negative tú: no hables, no comas (subjunctive).', 'Pronouns attach to affirmative commands (dímelo) and go before negative ones (no me lo digas).'],
  mn: 'Vin Diesel has ten weapons: ven, di, sal, haz, ten, ve, pon, sé.', trap: 'Ve is both "go" (ir) and "see" (ver). Context tells you.',
  cards: [['Come here (tú)', 'Ven acá'], ['Do it (tú)', 'Hazlo'], ['Put it there (tú)', 'Ponlo ahí'], ['Go (tú)', 'Ve'], ['Leave (tú)', 'Sal'], ['Don\'t say it (tú)', 'No lo digas'], ['Come in (usted)', 'Siga'], ['Wait a moment (usted)', 'Espere un momento']],
  mcq: [
    ['Tell a friend "Speak slower": ___ más despacio.', ['Habla', 'Hable', 'Hablas', 'Hables'], 'Affirmative tú command = él present form.', { Hable: 'Hable is the usted command. With a friend: habla.', Hablas: 'Hablas is a statement (you speak). Command: habla.', Hables: 'Hables only works with no (no hables). Affirmative: habla.' }],
    ['Tell a friend "Don\'t speak so fast": No ___ tan rápido.', ['hables', 'habla', 'hablas', 'hable'], 'Negative tú = subjunctive: no hables.', { habla: 'Habla is the affirmative. Negative: no hables.', hablas: 'Hablas is a statement. Negative command: no hables.', hable: 'Hable is usted. With a friend: no hables.' }],
    ['Tell Emily\'s dad "Come in": ___, señor.', ['Siga', 'Sigue', 'Entras', 'Seguir'], 'In Colombia, siga (usted) is the polite "come in".', { Sigue: 'Sigue is the tú command. Her dad gets usted: siga.', Entras: 'Entras is a statement. Command: siga (or entre).', Seguir: 'The infinitive isn\'t a command. Siga.' }],
    ['Tell a friend "Do it now": ___ ahora.', ['Hazlo', 'Hácelo', 'Lo haz', 'Hazle'], 'Haz + lo: hazlo.', { 'Hácelo': 'Hacer\'s tú command is irregular: haz. Hazlo.', 'Lo haz': 'Pronouns attach after affirmative commands: hazlo.', Hazle: 'Le is the indirect object. "It" is lo: hazlo.' }],
    ['Tell a friend "Put the music on": ___ la música.', ['Pon', 'Pone', 'Ponga', 'Pones'], 'Poner\'s tú command is pon.', { Pone: 'Poner\'s tú command is irregular: pon.', Ponga: 'Ponga is usted. With a friend: pon.', Pones: 'Pones is a statement. Command: pon.' }],
    ['Tell a friend "Don\'t tell me": No ___ digas.', ['me lo', 'lo me', 'dímelo', 'me'], 'Negative commands: pronouns before the verb, indirect first.', { 'lo me': 'Indirect comes first: me lo.', 'dímelo': 'Dímelo is the affirmative. Negative: no me lo digas.', me: 'Without lo it means "don\'t tell me (something)". "Don\'t tell me it": no me lo digas.' }],
    ['Tell a customer "Wait a moment, please": ___ un momento, por favor.', ['Espere', 'Espera', 'Esperas', 'Esperar'], 'Usted command: espere.', { Espera: 'Espera is the tú command. A customer gets usted: espere.', Esperas: 'Esperas is a statement. Command: espere.', Esperar: 'The infinitive isn\'t a command. Espere.' }]
  ] },

/* ===================== ch 18: Pronombres y por/para ===================== */
{ id: '18D', ch: 18, t: 'Where object pronouns go', lv: 'C',
  hook: 'Object pronouns go before a conjugated verb, or attach to the end of an infinitive, gerund, or affirmative command.',
  pts: ['Before a conjugated verb: Lo veo. Te llamo.', 'With an infinitive: Voy a verlo or Lo voy a ver (both work).', 'With a gerund: Estoy haciéndolo or Lo estoy haciendo.', 'Affirmative command: attach. Negative command: before.', 'Two pronouns: indirect, then direct. Le/les + lo/la → se lo/se la.'],
  mn: 'Before the boss (conjugated verb), or ride on the tail (infinitive, gerund, command).', trap: 'When you attach to a gerund, add an accent: haciéndolo, diciéndome.',
  cards: [['I see it', 'Lo veo'], ['I\'m going to see it', 'Voy a verlo'], ['I\'m doing it', 'Estoy haciéndolo'], ['Give it to me (tú)', 'Dámelo'], ['Don\'t give it to me (tú)', 'No me lo des'], ['I gave it to her', 'Se lo di']],
  mcq: [
    ['¿La canción? Sí, ___ escuché.', ['la', 'lo', 'le', 'se'], 'La canción is feminine, direct object: la.', { lo: 'Lo is masculine. Canción is feminine: la.', le: 'Le is indirect (to him/her). The song is the direct object: la.', se: 'Se only replaces le/les before lo/la. Here: la.' }],
    ['I\'m doing it: Estoy ___.', ['haciéndolo', 'haciendolo', 'lo haciendo', 'haciéndole'], 'Attach to the gerund, add an accent.', { haciendolo: 'Attaching a pronoun moves the stress, so it needs an accent: haciéndolo.', 'lo haciendo': 'The pronoun goes before estoy or on the end of the gerund, not in between.', 'haciéndole': 'Le is indirect. "It" is lo: haciéndolo.' }],
    ['Give it (the key) to me: ___.', ['Dámela', 'Dámelo', 'Me la da', 'Dalame'], 'La llave is feminine: dámela.', { 'Dámelo': 'Lo is masculine. La llave: dámela.', 'Me la da': 'That\'s a statement, not a command. Dámela.', Dalame: 'Indirect comes first: da + me + la, dámela.' }],
    ['¿Les mandaste las fotos? Sí, ___ mandé.', ['se las', 'les las', 'las les', 'se los'], 'Les + las → se las.', { 'les las': 'Les turns into se before las: se las.', 'las les': 'Indirect goes first, and les becomes se: se las.', 'se los': 'Fotos is feminine (la foto): se las.' }],
    ['Lo voy a hacer = Voy a ___.', ['hacerlo', 'lo hacer', 'hacérlo', 'hacerle'], 'With an infinitive, attach: hacerlo.', { 'lo hacer': 'The pronoun can\'t sit between a and hacer. Hacerlo.', 'hacérlo': 'An infinitive + one pronoun keeps its natural stress, no accent: hacerlo.', hacerle: 'Le is indirect. "It" is lo: hacerlo.' }],
    ['Don\'t worry about it (tú): No ___ preocupes.', ['te', 'se', 'me', 'tú'], 'Negative tú command, reflexive pronoun te before the verb.', { se: 'Se is for usted (no se preocupe). With tú: te.', me: 'Me would be "don\'t worry me". Tú: te.', 'tú': 'Tú is the subject pronoun. The reflexive is te.' }]
  ] },

vocab('18E', 18, 'Everyday expressions with por', 'B', [
  ['por fin', 'finally'], ['por eso', 'that\'s why'], ['por supuesto', 'of course'], ['por si acaso', 'just in case'], ['por ejemplo', 'for example'],
  ['por lo menos', 'at least'], ['por lo tanto', 'therefore'], ['por cierto', 'by the way'], ['por todas partes', 'everywhere'], ['por la mañana', 'in the morning']
], {
  hook: 'Many fixed phrases use por. Learn them as chunks and you\'ll never have to think about por vs. para for these.',
  pts: ['Por eso = that\'s why. Very common in conversation.', 'Por si acaso = just in case. Lleva una sombrilla por si acaso.', 'Por cierto = by the way. Use it to change the subject.', 'Parts of the day: por la mañana, por la tarde, por la noche.', 'Por lo tanto is more formal than por eso.'],
  mn: 'Por phrases are fixed. Para phrases point somewhere.', trap: 'Por la mañana (in the morning, general) vs. de la mañana (with a clock time: a las seis de la mañana).' }),

/* ===================== ch 19: Familia ===================== */
{ id: '19D', ch: 19, t: 'Numbers, dates, and time', lv: 'A',
  hook: 'You\'ll need numbers for prices, ages, dates, and times. Dates go day, then month: el 12 de febrero.',
  pts: ['Dates: el + number + de + month: el doce de febrero. The first is el primero.', 'Months and days are lowercase: lunes, febrero.', 'Time: Es la una. Son las dos. Son las tres y media. Son las cuatro menos cuarto.', 'Mil = 1,000. Un millón de pesos = 1,000,000 pesos.', 'Colombian prices: veinte mil = 20,000 pesos. Often just "veinte".'],
  mn: 'One o\'clock is the loner: es la una. Every other hour is plural: son las...', trap: 'Cien for exactly 100. Ciento for 101–199: ciento veinte.',
  cards: [['February 12th', 'el doce de febrero'], ['It\'s one o\'clock', 'Es la una'], ['It\'s 3:30', 'Son las tres y media'], ['It\'s quarter to four', 'Son las cuatro menos cuarto'], ['20,000 pesos', 'veinte mil pesos'], ['100', 'cien'], ['120', 'ciento veinte'], ['Monday', 'lunes'], ['What time is it?', '¿Qué hora es?'], ['What\'s the date today?', '¿Qué fecha es hoy?']],
  mcq: [
    ['It\'s two o\'clock: ___ las dos.', ['Son', 'Es', 'Están', 'Hay'], 'Plural hours: son.', { Es: 'Es is only for la una. Two o\'clock: son las dos.', 'Están': 'Time uses ser, not estar.', Hay: 'Hay doesn\'t tell time. Son las dos.' }],
    ['The flight is February 12th: El vuelo es el ___ de febrero.', ['doce', 'doceavo', 'duodécimo', 'docena'], 'Dates use plain numbers: el doce.', { doceavo: 'Doceavo is a fraction (one twelfth). Dates: el doce.', 'duodécimo': 'Spanish dates don\'t use ordinals (except el primero). El doce.', docena: 'Docena is "a dozen". El doce.' }],
    ['Son las tres y ___. (3:30)', ['media', 'medio', 'mitad', 'treinta y'], 'Half past: y media.', { medio: 'Hora is feminine: y media.', mitad: 'Mitad is "half" as a noun. Time uses y media.', 'treinta y': 'You can say y treinta, but not treinta y. The standard is y media.' }],
    ['Un tinto vale dos ___ pesos. (2,000)', ['mil', 'miles', 'mil de', 'millones'], 'Mil doesn\'t take an -s: dos mil.', { miles: 'Miles means "thousands" in general (miles de personas). Counting: dos mil.', 'mil de': 'No de after mil: dos mil pesos.', millones: 'Millones is millions. 2,000 is dos mil.' }],
    ['Hay ___ personas en la iglesia. (100)', ['cien', 'ciento', 'cientos', 'cientas'], 'Exactly 100 before a noun: cien.', { ciento: 'Ciento is for 101–199 (ciento veinte). Exactly 100: cien.', cientos: 'Cientos means "hundreds". Exactly 100: cien.', cientas: 'Not used for 100. Cien.' }],
    ['¿Qué ___ es? Son las cinco.', ['hora', 'tiempo', 'vez', 'horas'], 'What time is it? = ¿Qué hora es?', { tiempo: '¿Qué tiempo hace? asks about the weather. Time: ¿qué hora es?', vez: 'Vez means "time" as in "once". Clock time: hora.', horas: 'The question is singular: ¿qué hora es?' }],
    ['Te veo el ___. (Monday)', ['lunes', 'Lunes', 'luna', 'lune'], 'Days are lowercase: el lunes.', { Lunes: 'Days aren\'t capitalized in Spanish: lunes.', luna: 'Luna is the moon. Monday: lunes.', lune: 'Not a Spanish word. Lunes.' }]
  ] },

vocab('19E', 19, 'Food and drink', 'A', [
  ['la leche', 'milk'], ['la carne', 'meat'], ['el pollo', 'chicken'], ['la fruta', 'fruit'], ['la posta negra', 'posta negra (Cartagena braised beef)'],
  ['el buñuelo', 'cheese fritter'], ['la natilla', 'Christmas custard'], ['la empanada', 'empanada'], ['la aguapanela', 'cane sugar drink'],
  ['la limonada de coco', 'coconut lemonade'], ['el jugo', 'juice'], ['el almuerzo', 'lunch'], ['el desayuno', 'breakfast'], ['la cena', 'dinner']
], {
  hook: 'Food is love in Colombian homes. Knowing the dishes by name earns instant points at the table.',
  pts: ['Posta negra: beef slow-cooked in a dark, sweet panela sauce, served with arroz con coco. Cartagena\'s signature dish.', 'Buñuelos and natilla are a Christmas pair all over Colombia.', 'Limonada de coco is the drink of Cartagena: lime, coconut cream and ice, blended.', 'Aguapanela is made from panela (raw cane sugar), served hot or cold.', 'Almuerzo is the big meal of the day, around noon. In the heat, people rest after it.'],
  mn: 'Desayuno breaks the fast (ayuno = fast).', trap: 'Jugo, not zumo. Zumo is Spain.' }),

{ id: '19F', ch: 19, t: 'Lunch at the family\'s house', lv: 'B',
  hook: 'Lunch at Doña Rina\'s in Cartagena: the big meal of the day, the hottest hour, and the moment the whole family meets you.',
  pts: ['Almuerzo is around noon to 1 p.m., and it\'s the main meal.', 'Compliment the food with estar: «¡Está buenísimo!».', 'Say «tengo calor» or «¡qué calor!». Never «estoy caliente».', 'Use usted with Doña Rina and Don Baye unless they switch to tú first.', 'After lunch, people rest in the shade or in a hammock until the heat breaks.'],
  mn: 'Tengo calor: you HAVE heat, the way you have a cold.', trap: '«Estoy caliente» doesn\'t mean you feel hot. It means something you never want to say at the family table.',
  cards: [['«¿Ya almorzaste?» means', 'Have you had lunch yet?'], ['«¡Me jarté!» means', 'I stuffed myself!'], ['«Siéntate, estás en tu casa» means', 'Sit down, make yourself at home'], ['«Tengo calor» means', 'I\'m hot (the weather)'], ['«Quedé lleno» means', 'I\'m full'], ['«Bendición, Abuela» means', 'Bless me, Grandma (greeting an elder)']],
  mcq: [
    ['Doña Rina: «¿Ya almorzaste, mijo?» You haven\'t. Best answer:', ['Todavía no, señora. ¡Huele delicioso!', 'Ya no, señora. ¡Huele delicioso!', 'No almorcé nunca, señora.', 'Sí, señora, pero tengo hambre.'], '«Todavía no» = not yet, and a compliment on the smell opens the door to lunch.', { 'Ya no, señora. ¡Huele delicioso!': '«Ya no» means "not anymore". You want «todavía no»: not yet.', 'No almorcé nunca, señora.': 'That says you have never eaten lunch in your life. «Todavía no» = not yet.', 'Sí, señora, pero tengo hambre.': 'Saying yes means you already ate, so she won\'t serve you. Tell the truth: todavía no.' }],
    ['Lunch is posta negra with arroz con coco. Compliment it:', ['¡Esta posta está buenísima, señora!', '¡Esta posta es buenísima, señora!', '¡Esta posta está buenísimo, señora!', '¡Este posta está buenísima, señora!'], 'Taste right now takes estar, and posta is feminine: está buenísima.', { '¡Esta posta es buenísima, señora!': 'For how food tastes right now, use estar: está buenísima.', '¡Esta posta está buenísimo, señora!': 'Posta is feminine, so the adjective is too: buenísima.', '¡Este posta está buenísima, señora!': 'Posta is feminine: esta posta, not este.' }],
    ['Don Baye: «¿Y qué te parece Cartagena?»', ['¡Me encanta! La gente es muy alegre.', '¡Me encanto! La gente es muy alegre.', '¡Me encantan! La gente es muy alegre.', '¡Te encanta! La gente es muy alegre.'], 'Cartagena (one city) delights you: me encanta.', { '¡Me encanto! La gente es muy alegre.': '«Me encanto» means "I delight myself". The city delights you: me encanta.', '¡Me encantan! La gente es muy alegre.': 'One city, so singular: me encanta.', '¡Te encanta! La gente es muy alegre.': '«Te encanta» says he loves it. You love it: me encanta.' }],
    ['Second plate, and you\'re full. What do you say?', ['Muchas gracias, ya quedé lleno. ¡Estaba delicioso!', 'Estoy embarazado, gracias. ¡Estaba delicioso!', 'Ya estoy lleno, no quiero tu comida.', 'No más.'], 'Thank her, say you\'re full, and praise the food.', { 'Estoy embarazado, gracias. ¡Estaba delicioso!': 'Embarazado means pregnant. The family will laugh for years. Say «quedé lleno».', 'Ya estoy lleno, no quiero tu comida.': '«No quiero tu comida» sounds like you didn\'t like it. Thank her and praise it.', 'No más.': 'Too blunt for your girlfriend\'s mom. Add thanks and a compliment.' }],
    ['It\'s 2 p.m. and very hot. Tía Tachi: «¡Qué calor! Vamos a descansar un rato.»', ['¡Sí, tengo mucho calor! Buena idea.', '¡Sí, estoy muy caliente! Buena idea.', '¡Sí, soy muy caliente! Buena idea.', '¡Sí, tengo mucho caliente! Buena idea.'], 'Feeling hot from the weather is tener calor: tengo mucho calor.', { '¡Sí, estoy muy caliente! Buena idea.': '«Estoy caliente» can mean you\'re aroused. Use «tengo calor».', '¡Sí, soy muy caliente! Buena idea.': 'That describes your character, and not in a good way. Tengo calor.', '¡Sí, tengo mucho caliente! Buena idea.': 'Calor is the noun you have: tengo mucho calor.' }],
    ['Fredo: «¿Vamos a la playa en Bocagrande más tarde?»', ['¡De una! ¿A qué hora salimos?', '¡De uno! ¿A qué hora salimos?', '¡Una vez! ¿A qué hora salimos?', '¡De una! ¿Qué hora salimos?'], '«¡De una!» = let\'s do it. «¿A qué hora?» asks at what time.', { '¡De uno! ¿A qué hora salimos?': 'The slang is fixed: «¡de una!».', '¡Una vez! ¿A qué hora salimos?': '«Una vez» means once. You want «¡de una!».', '¡De una! ¿Qué hora salimos?': 'At what time needs «a»: ¿a qué hora?' }]
  ] },

/* ===================== ch 20: Música ===================== */
vocab('20D', 20, 'Studio verbs', 'B', [
  ['grabar', 'to record'], ['mezclar', 'to mix'], ['componer', 'to compose'], ['tocar', 'to play (an instrument)'], ['ensayar', 'to rehearse'],
  ['afinar', 'to tune'], ['cantar', 'to sing'], ['lanzar', 'to release (a song)'], ['subir', 'to upload'], ['escuchar', 'to listen to'], ['producir', 'to produce'], ['improvisar', 'to freestyle / improvise']
], {
  hook: 'Verbs for talking about how you make music. Tocar is for instruments; jugar is for games.',
  pts: ['Tocar la guitarra = play the guitar. Never jugar la guitarra.', 'Lanzar una canción = drop a song.', 'Subir a YouTube / Spotify = upload.', 'Producir is irregular in the preterite: produje, produjo.', 'Escuchar doesn\'t take para: escucho música (I listen to music).'],
  mn: 'You touch (tocar) an instrument to play it.', trap: 'Escuchar a + a person, but escuchar + a thing directly: escucho la canción.' }),

vocab('20E', 20, 'Words for feelings in lyrics', 'C', [
  ['la soledad', 'loneliness'], ['el desamor', 'heartbreak'], ['la nostalgia', 'nostalgia'], ['echar de menos', 'to miss (someone)'], ['el alma', 'soul'],
  ['las ganas', 'desire / urge'], ['la herida', 'wound'], ['sanar', 'to heal'], ['el agotamiento', 'exhaustion'], ['imprescindible', 'essential'],
  ['la madrugada', 'the small hours'], ['volar', 'to fly']
], {
  hook: 'Emotional words that work in verses. Most of them rhyme easily in Spanish.',
  pts: ['Echar de menos = extrañar (to miss). Te echo de menos.', 'El alma is feminine (las almas) but takes el in the singular.', 'Sanar is to heal (sanar las heridas).', 'Desamor is the pain after love ends.', 'Words ending in -ad (soledad, verdad, libertad) are easy rhymes.'],
  mn: '-ad words rhyme with each other: soledad, verdad, ciudad.', trap: 'El alma, but el alma es buena: the adjective stays feminine.' }),

/* ===================== ch 22: Iglesia ===================== */
vocab('22D', 22, 'The Divine Liturgy', 'B', [
  ['la Divina Liturgia', 'the Divine Liturgy'], ['el sacerdote', 'priest'], ['el incienso', 'incense'], ['la Eucaristía', 'the Eucharist'], ['la comunión', 'communion'],
  ['el Evangelio', 'the Gospel'], ['la Madre de Dios', 'the Mother of God (Theotokos)'], ['el iconostasio', 'iconostasis (icon screen)'], ['santiguarse', 'to make the sign of the cross'], ['el Credo', 'the Creed'],
  ['¡Cristo ha resucitado!', 'Christ is risen!'], ['¡En verdad ha resucitado!', 'Truly He is risen!']
], {
  hook: 'Words for the Liturgy so you can talk about your faith with Emily\'s family, even if their parish is Roman Catholic.',
  pts: ['Most Colombians are Roman Catholic and say "la misa". For your Liturgy, say la Divina Liturgia.', 'At Pascha: ¡Cristo ha resucitado! answered with ¡En verdad ha resucitado!', 'Santiguarse = to cross yourself.', 'La Madre de Dios is how Spanish speaks of the Theotokos.', 'El sacerdote is formal. People call him el padre.'],
  mn: 'Liturgia y misa: same table, different family traditions.', trap: 'El Evangelio (the Gospel) is masculine, even though it\'s about la Buena Nueva.' }),

vocab('22E', 22, 'Prayers and blessings', 'B', [
  ['Señor, ten piedad.', 'Lord, have mercy.'], ['Gloria al Padre, y al Hijo, y al Espíritu Santo.', 'Glory to the Father, and to the Son, and to the Holy Spirit.'],
  ['Padre nuestro, que estás en el cielo...', 'Our Father, who art in heaven...'], ['Que Dios te bendiga.', 'God bless you.'], ['Bendición, mamá.', 'Bless me, mom. (Colombian greeting)'],
  ['Dios me lo bendiga.', 'God bless you, my dear. (an elder\'s reply)'], ['Si Dios quiere.', 'God willing.'], ['Gracias a Dios.', 'Thank God.'], ['Vaya con Dios.', 'Go with God.'], ['Amén.', 'Amen.']
], {
  hook: 'Colombian families weave blessings into daily life. Knowing the replies matters as much as knowing the prayers.',
  pts: ['Many Colombians greet a parent with "Bendición" and the parent answers "Dios te bendiga".', 'Si Dios quiere is attached to any plan: nos vemos mañana, si Dios quiere.', 'Señor, ten piedad is the Spanish of Kyrie eleison, which you\'ll hear many times in the Liturgy.', 'Gracias a Dios is said after any good news.'],
  mn: 'Ask for a bendición, get a "Dios te bendiga".', trap: 'Que Dios te bendiga uses the subjunctive because it\'s a wish.' }),

vocab('22F', 22, 'Emily\'s Maronite family', 'B', [
  ['la Qurbono', 'the Maronite Divine Liturgy (Syriac for "offering")'], ['los maronitas', 'Maronite Catholics, the church of Lebanon'], ['San Charbel', 'Saint Charbel, the Lebanese hermit saint'],
  ['San Marón', 'Saint Maron, father of the Maronite Church'], ['Nuestra Señora del Líbano', 'Our Lady of Lebanon'], ['el siríaco', 'Syriac, the old liturgical language (a form of Aramaic)'],
  ['Qadishat Aloho', '"Holy are you, O God" (the Trisagion in Syriac)'], ['abuna', 'Father (how Lebanese families address a priest)'], ['el cedro', 'the cedar, symbol of Lebanon'],
  ['el quibbe', 'kibbeh (Lebanese meat and bulgur, loved on the coast)'], ['el tabule', 'tabbouleh (parsley and bulgur salad)'], ['los libaneses', 'Lebanese people']
], {
  hook: 'Emily\'s family is Maronite Catholic, part of the big Lebanese community on the Colombian coast. These are the words you\'ll hear at their church and at their table.',
  pts: ['The Maronite Church comes from the Syriac tradition of Antioch. Parts of the Qurbono are still sung in Syriac, a form of Aramaic.', 'San Charbel is loved all over Colombia. Many homes keep his picture, and his feast comes in July. San Marón is remembered on February 9.', 'Lebanese families reached the Colombian coast in the late 1800s and early 1900s. Older Colombians sometimes still call them «turcos», because they arrived on Ottoman passports. «Libaneses» is the right word.', 'Quibbe is everywhere on the coast, from bakeries to street stalls.', 'Greet a Maronite priest with «Bendición, abuna» or simply «Buenos días, padre».'],
  mn: 'Qurbono sounds like "offering", and that\'s what it means.', trap: 'Calling a Lebanese family «turcos» is old and inaccurate. Say libaneses.' }),

vocab('22G', 22, 'Your Orthodox faith in Spanish', 'C', [
  ['la theosis / la divinización', 'theosis, deification'], ['participar de la naturaleza divina', 'to partake of the divine nature (2 Peter 1:4)'], ['por gracia, no por naturaleza', 'by grace, not by nature'],
  ['las energías increadas', 'the uncreated energies'], ['la esencia de Dios', 'God\'s essence'], ['la crismación', 'chrismation'], ['estar crismado', 'to be chrismated'],
  ['el catecúmeno / la catecúmena', 'catechumen'], ['el padrino / la madrina', 'sponsor, godparent'], ['la Gran Cuaresma', 'Great Lent'], ['el ayuno', 'the fast'],
  ['la oración de Jesús', 'the Jesus Prayer'], ['la Dormición', 'the Dormition of the Theotokos'], ['el concilio', 'council']
], {
  hook: 'Your own faith, in Spanish: theosis, chrismation, Lent and the Jesus Prayer, so you can talk about what you believe at the family table and with Padre Juan.',
  pts: ['San Atanasio: «El Verbo se hizo hombre para que nosotros fuéramos hechos Dios.» Para que takes the subjunctive.', 'Soy ortodoxo. Estoy crismado. Emily es catecúmena.', 'The Jesus Prayer: «Señor Jesucristo, Hijo de Dios, ten piedad de mí, pecador.»', 'Before meals: «Oh Cristo Dios, bendice la comida y la bebida de tus siervos, porque Tú eres santo, ahora y siempre y por los siglos de los siglos. Amén.»', 'Orthodox Christians cross themselves from right to left. Latin Catholics, and many Maronites, go left to right.'],
  mn: 'Crismado and Cristo share a root: both come from the Greek word for anointing.', trap: 'Comulgar means to receive Communion. Comunicar means to communicate. One letter, a very different sentence.' }),

/* ===================== ch 24: Talk like you ===================== */
{ id: '24D', ch: 24, t: 'Question words', lv: 'A',
  hook: 'Every question word carries an accent: qué, quién, cómo, cuándo, dónde, cuánto, cuál, por qué.',
  pts: ['¿Qué? = what. ¿Cuál? = which (or what, before ser when choosing).', '¿Dónde? = where. ¿Adónde? = to where (with ir). ¿De dónde? = from where.', '¿Cuánto/a/os/as? agrees with the noun: ¿cuántas personas?', '¿Por qué? = why (two words, accent). Porque = because (one word).', '¿Quién? / ¿quiénes? = who, singular or plural.'],
  mn: 'Asking? Accent. Answering? No accent.', trap: '¿Cuál es tu número? not ¿qué es tu número? Use cuál with ser when asking for a specific item.',
  cards: [['Where are you from?', '¿De dónde eres?'], ['Where are you going?', '¿Adónde vas?'], ['Why?', '¿Por qué?'], ['Because', 'porque'], ['How many people?', '¿Cuántas personas?'], ['What\'s your number?', '¿Cuál es tu número?'], ['Who are they?', '¿Quiénes son?'], ['When do we leave?', '¿Cuándo salimos?']],
  mcq: [
    ['¿___ es tu número de teléfono?', ['Cuál', 'Qué', 'Cuánto', 'Cómo'], 'Asking for a specific item with ser: cuál.', { 'Qué': '¿Qué es...? asks for a definition. For your number: ¿cuál es?', 'Cuánto': 'Cuánto asks how much. Use cuál.', 'Cómo': 'Cómo asks how. Use cuál.' }],
    ['¿___ vas esta noche? A la casa de Emily.', ['Adónde', 'Dónde', 'De dónde', 'Cuándo'], 'Movement toward a place with ir: adónde.', { 'Dónde': 'Dónde is for where something is. With ir (going to): adónde.', 'De dónde': 'De dónde is "from where". Going to: adónde.', 'Cuándo': 'Cuándo is "when". The answer is a place: adónde.' }],
    ['¿___ personas vienen a la cena?', ['Cuántas', 'Cuántos', 'Cuánta', 'Qué tanto'], 'Personas is feminine plural: cuántas.', { 'Cuántos': 'Personas is feminine: cuántas.', 'Cuánta': 'Personas is plural: cuántas.', 'Qué tanto': 'Qué tanto is "how much" for amounts. Counting people: cuántas.' }],
    ['¿Por qué no viniste? ___ estaba de turno.', ['Porque', 'Por qué', 'Porqué', 'Para que'], 'Because = porque, one word, no accent.', { 'Por qué': 'Por qué (two words, accent) asks "why". The answer is porque.', 'Porqué': 'El porqué is a noun ("the reason"). Because: porque.', 'Para que': 'Para que means "so that". Because: porque.' }],
    ['¿___ son esas personas? Son los primos de Emily.', ['Quiénes', 'Quién', 'Qué', 'Cuáles'], 'Plural who: quiénes.', { 'Quién': 'Personas is plural: quiénes.', 'Qué': 'Qué asks "what". For people: quiénes.', 'Cuáles': 'Cuáles asks "which ones". Who they are: quiénes.' }],
    ['¿De ___ es tu familia? De Georgia.', ['dónde', 'donde', 'adónde', 'qué'], 'From where: de dónde, with an accent.', { donde: 'In a question it needs the accent: dónde.', 'adónde': 'Adónde is "to where". Origin: de dónde.', 'qué': 'De qué is "about what" or "made of what". Origin: de dónde.' }]
  ] },

vocab('24E', 24, 'Fillers and natural flow', 'B', [
  ['o sea', 'I mean / like'], ['bueno', 'well / okay'], ['es que...', 'the thing is...'], ['la verdad', 'honestly'], ['igual', 'anyway / still'],
  ['¿sí o qué?', 'right?! (Colombian, emphatic)'], ['digamos', 'let\'s say'], ['de hecho', 'in fact'], ['menos mal', 'thank goodness'], ['¿cierto?', 'right? (checking a fact)'], ['entonces', 'so'], ['a ver', 'let\'s see']
], {
  hook: 'Fillers give you time to think and make you sound like a person, not a textbook.',
  pts: ['O sea is the Spanish "I mean" or "like".', 'Es que... softens an excuse: es que tenía turno.', 'Igual is very Colombian for "anyway" or "it doesn\'t matter".', '¿Sí o qué? at the end asks for agreement.', 'Menos mal = thank goodness (literally "less bad").'],
  mn: 'When stuck, say "bueno..." and breathe.', trap: 'Igual can also mean "the same". Context tells you which.' }),

/* Built from how the player actually writes: short, direct chat messages and careful, even-handed essays */
{ id: '24F', ch: 24, t: 'Talk like you, the costeño way', lv: 'B',
  hook: 'Built from how you actually write. In chat you\'re short and direct. In your essays you\'re careful and give the other side its due. Spanish needs both: quick costeño talk with Fredo and Camilo, careful usted with Don Baye, Doña Rina and abuna.',
  pts: ['You confirm in one word ("ye", "keep them"). On the coast: «¡Ajá!», «¡De una!», «Listo», «Déjalo así».', 'You give direct instructions ("Fix 3, 2, 4, 5"). Colombians soften requests: «¿Me ayudas con…?», «¿Será que…?», «porfa».', 'You check status with yes or no questions ("Is it updated?"). Spanish loves «ya»: «¿Ya está…?».', 'Your essays concede points before making your own. In Spanish: «Es cierto que…, pero…», «Hay que reconocer que…».', 'Diminutives soften anything: un favorcito, un momentico, ahorita.'],
  mn: 'Ajá is the coast\'s "ye": one word for yes, go on, and I hear you.', trap: '«¿Me regalas…?» doesn\'t ask for a gift. It\'s the polite way to ask for anything: ¿me regalas un tinto?',
  cards: [['"ye"', '¡Ajá! / ¡De una!'], ['"Keep them."', 'Déjalos así.'], ['"Is it updated?"', '¿Ya está actualizado?'], ['"There\'s no need."', 'No hace falta.'], ['"Do you think it\'s finished?"', '¿Tú crees que ya está terminado?'], ['"Any way to add this?"', '¿Será que se puede agregar esto?'], ['"It\'s true that..., but..."', 'Es cierto que..., pero...'], ['"I have counted the cost. I will follow Christ."', 'He calculado el costo. Seguiré a Cristo.']],
  mcq: [
    ['You\'d text a friend "ye". To Emily\'s cousin on the coast you say:', ['¡Ajá, de una!', 'Ye.', '¡Ajá, de uno!', '¡Ajá, de una vez!'], '«¡Ajá!» and «¡De una!» do the job of "ye".', { 'Ye.': '"Ye" isn\'t Spanish. «¡Ajá!» or «¡De una!» does the same job.', '¡Ajá, de uno!': 'The slang is fixed: «¡de una!».', '¡Ajá, de una vez!': '«De una vez» means all at once. For a quick yes: «¡de una!».' }],
    ['You\'d write "Fix the fan." To Doña Rina, about her ceiling fan:', ['Señora, ¿será que le ayudo a arreglar el ventilador?', 'Arregle el ventilador.', 'Señora, ¿será que le ayudas a arreglar el ventilador?', 'Señora, ¿será que le ayudo a arreglando el ventilador?'], 'Soften it with «¿será que…?» and offer to help.', { 'Arregle el ventilador.': 'A bare command to your girlfriend\'s mom sounds rude. Offer help with «¿será que…?».', 'Señora, ¿será que le ayudas a arreglar el ventilador?': '«Le ayudas» means you (tú) help her. You\'re offering: le ayudo.', 'Señora, ¿será que le ayudo a arreglando el ventilador?': 'After «ayudar a», use the infinitive: arreglar.' }],
    ['"Is it ready yet?" the Colombian way:', ['¿Ya está listo?', '¿Ya es listo?', '¿Ya está listo ayer?', '¿Todavía está listo?'], '«¿Ya está listo?» = is it ready yet?', { '¿Ya es listo?': '«Ser listo» means to be smart. Ready is estar listo.', '¿Ya está listo ayer?': 'Ayer is yesterday. Just «¿ya está listo?».', '¿Todavía está listo?': 'Todavía means still. Yet, in a question, is «ya».' }],
    ['"There\'s no need." in Colombian Spanish:', ['No hace falta.', 'No hay necesitar.', 'No hace falto.', 'No necesita falta.'], '«No hace falta» = there\'s no need.', { 'No hay necesitar.': '«Hay» can\'t take an infinitive like that. Say «no hace falta».', 'No hace falto.': 'Falta is the fixed noun: no hace falta.', 'No necesita falta.': 'Mixing two ways to say it. Use «no hace falta».' }],
    ['Don Baye says Rome and the East agree on everything. You think they agree on a lot, not on everything. Your essay voice, in Spanish:', ['Es cierto que compartimos mucho, pero todavía hay diferencias.', 'Es cierto que compartimos mucho, pero todavía hay diferencia.', 'Es cierto que compartamos mucho, pero todavía hay diferencias.', 'Es cierto que compartimos mucho, pero ya no hay diferencias.'], '«Es cierto que…, pero…» grants the point, then adds yours, kindly.', { 'Es cierto que compartimos mucho, pero todavía hay diferencia.': 'More than one difference: diferencias.', 'Es cierto que compartamos mucho, pero todavía hay diferencias.': '«Es cierto que» states a fact, so it takes the indicative: compartimos.', 'Es cierto que compartimos mucho, pero ya no hay diferencias.': '«Ya no hay» says there are none anymore. You mean there still are: todavía hay.' }],
    ['"Do you think it\'s finished?" to Emily:', ['¿Tú crees que ya está terminado?', '¿Tú crees que ya es terminado?', '¿Tú creas que ya está terminado?', '¿Tú crees que ya está terminada el juego?'], 'A finished state takes estar: está terminado.', { '¿Tú crees que ya es terminado?': 'A finished state takes estar: está terminado.', '¿Tú creas que ya está terminado?': '«Creas» is the subjunctive. In the question: ¿tú crees…?', '¿Tú crees que ya está terminada el juego?': 'Juego is masculine: terminado.' }]
  ] }
];

/* Extra items for existing lessons (Chronicles content that never made it in) */
const EXTRA = {
  '5C': [['Me ___ los tacos.', ['gustan', 'gusta', 'gusto', 'gustamos'], 'Los tacos is plural, so gustan.', { gusta: 'Gusta is for one thing. Los tacos is plural: gustan.', gusto: '«Gusto» means "I please" or the noun "taste". With me ___ los tacos: gustan.', gustamos: 'Gustamos means "we please". The tacos are the subject: gustan.' }]],
  '9A': [['Los domingos ___ a la Liturgia. (ir, nosotros)', ['vamos', 'fuimos', 'iremos', 'íbamos'], 'A regular weekly habit: present.', { fuimos: 'Fuimos is the preterite. Los domingos as a habit: vamos.', iremos: 'Iremos is future. Every Sunday: vamos.', 'íbamos': 'Íbamos is "we used to go". It still happens: vamos.' }]]
};

module.exports = { L, EXTRA };
