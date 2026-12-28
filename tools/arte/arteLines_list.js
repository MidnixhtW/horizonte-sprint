/* arteLines_list: the lines that still need a recording, read from the page arteLines built. Writes data/arte186_lines.json.
   One entry per text and speaker; a text that already has a clip is left out; lines with a number or a name filled in at run time are left out.
   Priority 1 story, café, Casa chats and the replies picked there · 2 Barrio, fights, favours, recipes · 3 town lines.
   Usage: node tools/arte/arteLines_list.js page.html [out.json] */
const fs = require('fs'), path = require('path'), X = require('./arteLines.js');
const src = fs.readFileSync(process.argv[2], 'utf8'), out = process.argv[3] || path.join(__dirname, '..', '..', 'data', 'arte186_lines.json');
const clips = new Set([...src.matchAll(/"((?:[^"\\\n]|\\.){1,400})":\["[\w.-]+\.mp3"/g)].map(m => JSON.parse('"' + m[1] + '"')));
const layer = id => { const i = src.indexOf('<script id="' + id + '">'); return src.slice(i, src.indexOf('</script>', i)) };
const part = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('no section ' + a); return s.slice(i, j) };
const hz = layer('hzr-runtime'), vi = layer('vida-runtime'), ca = layer('casa-runtime');
const { CHAPTERS, DUEL_QUESTIONS } = new Function(part(hz, 'const CHAPTERS =', 'const REPLY_EN=') + part(hz, 'CHAPTERS.forEach((c,i)=>', '\n') + ';return {CHAPTERS,DUEL_QUESTIONS}')();
const V = new Function(part(vi, 'const ORDERS=', 'const QUESTS_V=') + part(vi, 'const INTENTS=', 'const PERKS=') + part(vi, 'const EVENTS=', 'function eventTick(') + part(vi, 'const USTED=', 'function casual(') + ';return {ORDERS,WITNESSES,INTENTS,EVENTS,THANKS,CHATS,USTED}')();
const C = new Function(part(ca, 'const CasaData=', '/* CASA: a walkable') + ';return CasaData')();
const EN = Object.fromEntries(X.REPLY);
/* names as the screens print them, and the voice each one needs */
const WHO = { boone: ['Emily', 'emily'], okafor: ['Baye', 'baye'], rivera: ['Andrés', 'man'], marsh: ['Doña Rosa', 'woman'], hayes: ['Dra. Valencia', 'woman'], ruiz: ['Padre Juan', 'orthodox'], tate: ['Doña Lucía', 'woman'],
  bell: ['Abuela Carmen', 'elder'], vega: ['Primo Camilo', 'man'], vet: ['Tío Jairo', 'man'], kennel: ['Valentina', 'woman'], cook: ['Celador Ríos', 'man'] };
const ORDER_WHO = { 'Andrés': 'rivera', Carmen: 'bell', 'Lucía': 'tate', Jairo: 'vet', Camilo: 'vega', Valentina: 'kennel', 'Padre Juan': 'ruiz' };
const all = [], seen = new Set(), skipped = [];
function add(pr, npc, text, en, where, who) {
  text = String(text).trim(); const w = who || WHO[npc]; if (!w) throw new Error('no voice for ' + npc);
  if (clips.has(text)) { skipped.push(text); return }
  const k = text + '\n' + w[0]; if (seen.has(k)) return; seen.add(k);
  if (!en) throw new Error('no English: ' + text);
  all.push({ text, en, speaker: w[0], npc: npc || null, voice_key: w[1], where, priority: pr, chars: text.length });
}
const me = (pr, text, en, where) => add(pr, null, text, en, where, ['player', 'player']);
const NARR = ['Narrador', 'man'];

/* 1: Vida story */
const S = '"((?:[^"\\\\]|\\\\.)*)"', un = s => JSON.parse('"' + s + '"');
const BY = { intro: 'boone', jairo: 'vet', report: 'ruiz', finale: 'boone' };
for (const fn of Object.keys(BY)) {
  const code = part(vi, 'function ' + fn + '(n){', '\nfunction '), where = 'Vida · ' + fn;
  const m = fn === 'report' ? [null, code.match(new RegExp('const line=' + S))[1], code.match(new RegExp('dialogue\\(n,line,' + S))[1]] : code.match(new RegExp('dialogue\\(n,' + S + ',' + S));
  add(1, BY[fn], un(m[1]), un(m[2]), where);
  for (const o of code.matchAll(new RegExp('\\{es:' + S + ',en:' + S, 'g'))) me(1, un(o[1]), un(o[2]), where + ' (reply)');
}
for (const id in V.WITNESSES) add(1, id, V.WITNESSES[id].line, V.WITNESSES[id].en, 'Vida · witness');
{ const o = part(vi, 'function witness(n){', '\nfunction ').match(new RegExp('\\{es:' + S + ',en:' + S)); me(1, un(o[1]), un(o[2]), 'Vida · witness (reply)') }
for (const o of V.ORDERS) { const id = ORDER_WHO[o.who]; add(1, id, o.line, o.en, 'Vida · café', id ? undefined : [o.who, 'man']) }
{ const code = part(vi, 'function marketPage(){', '\nfunction '), m = code.match(new RegExp('line=b\\.side\\?' + S + ':' + S + ',tr=b\\.side\\?' + S + ':' + S));
  me(1, un(m[2]), un(m[4]), 'Vida · market'); add(2, 'vega', un(m[1]), un(m[3]), 'Vida · market errand');
  for (const o of code.matchAll(new RegExp('option\\("(?:polite|firm)",' + S + ',english\\(\\)\\?' + S, 'g'))) me(1, un(o[1]), un(o[2]), 'Vida · market (reply)');
  add(1, 'vega', un(code.match(new RegExp('b\\.discount=2;b\\.message=' + S))[1]), "Of course, buddy. I'll take two pesos off each item.", 'Vida · market');
  add(1, 'vega', un(code.match(new RegExp('b\\.discount=1;b\\.message=' + S))[1]), "All right, I'll take one peso off each item.", 'Vida · market') }
/* 1: Casa chats */
const ELDER = [...'marsh bell tate ruiz'.split(' ')];
for (const id in C.chats) {
  const c = C.chats[id], w = 'Casa · chat'; add(1, id, c.line[0], c.line[1], w);
  for (const z of c.choices) { me(1, z[0], z[1], w + ' (reply)'); add(1, id, z[2], z[3], w); add(1, id, z[4][0], z[4][1], w); me(1, z[5][0], z[5][1], w + ' (reply)') }
  add(1, id, ELDER.includes(id) ? '¡Qué bueno hablar con usted! Nos vemos pronto.' : '¡Qué bueno hablar contigo! Nos vemos pronto.', "It's so nice talking with you! See you soon.", w + ' (close)');
}
for (const [a, b] of [['Cuéntame más.', 'Tell me more.'], ['Cuénteme más.', 'Tell me more.'], ['¡Hasta luego!', 'See you later!'], ['¿Me acompañas?', 'Come with me?'], ['Hasta luego, nos vemos', 'Bye, see you around'], ['¿Necesita ayuda?', 'Do you need help?']]) me(1, a, b, 'Casa · chat (reply)');
/* 1-2: Vida small talk */
for (const id in V.CHATS) { const c = V.CHATS[id]; add(2, id, c[0], c[1], 'Vida · small talk'); me(2, c[2], c[3], 'Vida · small talk (reply)') }
{ const code = part(vi, 'function casual(n){', '\nfunction talk('), p = [...code.matchAll(new RegExp('\\[' + S + ',' + S + '\\]', 'g'))].map(m => [un(m[1]), un(m[2])]), f = t => { const x = p.find(q => t.test(q[0])); if (!x) throw new Error('small talk ' + t); return x };
  for (const re of [/oírlo/, /por llamar otra vez/]) add(2, 'okafor', ...f(re), 'Vida · small talk');
  for (const id in WHO) { if (id === 'okafor') continue; const her = id === 'boone'; add(2, id, ...f(her ? /^¡Amor, qué alegría/ : V.USTED.includes(id) ? /^¡Qué alegría verlo!/ : /^¡Qué alegría verte!/), 'Vida · small talk'); add(2, id, ...f(her ? /^¡Hola, amor! Gracias/ : /^¡Buenas! Gracias por echarme/), 'Vida · small talk') }
  me(2, 'Muy bien, gracias. ¿Y tú?', 'Very well, thanks. And you?', 'Vida · small talk (reply)'); me(2, 'Hasta luego.', 'See you later.', 'Vida · small talk (reply)') }
/* 2: Barrio */
CHAPTERS.forEach(ch => ch.steps.forEach((s, i) => { const w = 'Barrio · ' + ch.id + ' ' + (i + 1); add(2, s.npc, s.line, s.en, w); s.options.forEach(o => { me(2, o[0], o[3], w + ' (reply)'); add(2, s.npc, o[1], EN[o[1]], w + ' (answer)') }) }));
for (const q of DUEL_QUESTIONS) add(2, null, q.line.replace(/[«»]/g, ''), q.en, 'Barrio · duel', NARR);
/* 2: fights, favours, recipes */
for (const k in V.INTENTS) add(2, null, V.INTENTS[k].es, V.INTENTS[k].en, 'Vida · fight intent', NARR);
me(2, 'No quiero pelear. Hablemos.', "I don't want to fight. Let's talk.", 'Vida · fight (Dialogar)');
for (const e of V.EVENTS) { add(2, e.from, e.line, e.en, 'Vida · favour'); add(2, e.to, ...V.THANKS[e.item], 'Vida · favour') }
for (const [a, b] of [['Claro, yo me encargo.', "Of course, I'll take care of it."], ['Ahora no puedo.', 'Not right now.'], ['Con mucho gusto.', "You're very welcome."]]) me(2, a, b, 'Vida · favour (reply)');
{ const m = vi.match(new RegExp('dialogue\\(n,("Hay tres faroles(?:[^"\\\\]|\\\\.)*"),("(?:[^"\\\\]|\\\\.)*")')); add(2, 'vet', JSON.parse(m[1]), JSON.parse(m[2]), 'Vida · lantern errand') } me(2, 'Voy a buscarlos.', "I'll find them.", 'Vida · lantern errand (reply)');
for (const f of C.favors) { add(2, f.npc, f.line, f.en, 'Casa · favour'); add(2, f.npc, '¿Cómo le fue con mi encargo?', 'How did it go with my errand?', 'Casa · favour') }
for (const [a, b] of [['Claro, con gusto.', 'Of course.'], ['Aquí tiene.', 'Here you go.'], ['Vuelvo luego.', "I'll come back later."], ['De nada', "You're welcome"]]) me(2, a, b, 'Casa · favour (reply)');
for (const r of C.recipes) add(2, null, r.line, { arepa: 'For the arepa I need corn flour, cheese and water.', pescado: 'I need fresh fish, lime and water.', huevo: "I'm missing corn flour, an egg and water." }[r.id], 'Casa · recipe', ['player', 'player']);
add(2, null, 'Primero la campana. Después el libro. Al final, el mapa.', 'First the bell. Then the book. Finally, the map.', 'Casa · inscription', NARR);
/* 3: town */
for (const id in X.TOWN) for (const [a, b] of X.TOWN[id]) add(3, id, a, b, 'Town');
for (const [a, b] of X.CAMILO) add(3, 'vega', a, b, 'Town');
for (const id of ['boone', 'rivera', 'okafor', 'marsh', 'hayes', 'ruiz', 'tate', 'bell', 'kennel']) for (const d of X.DONE) id === 'boone' && d[3] ? add(3, id, d[3], d[4], 'Town · errand done') : add(3, id, /^(boone|rivera|kennel)$/.test(id) ? d[0] : d[1], d[2], 'Town · errand done');
add(3, 'boone', Object.keys(X.EXTRA)[0], Object.values(X.EXTRA)[0], 'Town · invitation');
for (const [a, b] of [['Buenas, mijo. Me alegra que llame. ¿Cómo va todo?', "Hello, son. I'm glad you called. How's everything?"], ['Buenas tardes, mijo. ¿Cómo está?', 'Good afternoon, son. How are you?'], ['Buenas tardes, mijo. ¿Cómo le ha ido?', 'Good afternoon, son. How have you been?'], ['¡Qué gusto oírlo, mijo! ¿Cómo me le va?', 'So good to hear you, son! How are you doing?'],
  ['Se le nota el liderazgo, mijo. La gente lo sigue.', "You're a leader, son, it shows. People follow you."], ['Con ese español, ya puede liderar hasta la reunión familiar.', 'With that Spanish you could even run the family gathering.'],
  ['Mijo, ya hablé con Jairo y le va a prestar la bici. Pero no me lea el correo de los vecinos, ¿oyó?', X.EXTRA['Mijo, ya hablé con Jairo y le va a prestar la bici. Pero no me lea el correo de los vecinos, ¿oyó?']],
  ...X.BAYE]) { if (!src.includes(a)) throw new Error('not in the page: ' + a); add(3, 'okafor', a, b, 'Town · call') }

all.sort((a, b) => a.priority - b.priority);
const list = all.map((e, i) => ({ id: 'A' + String(i + 1).padStart(3, '0'), ...e }));
/* every text must be in the page as written */
const code = src.slice(0), miss = list.filter(e => !code.includes(e.text)); if (miss.length) throw new Error('not in the page: ' + miss.map(e => e.text).join(' | '));
fs.writeFileSync(out, '[\n' + list.map(e => JSON.stringify(e)).join(',\n') + '\n]\n');
for (const p of [1, 2, 3]) { const l = list.filter(e => e.priority === p); console.log('priority ' + p + ': ' + l.length + ' lines, ' + l.reduce((n, e) => n + e.chars, 0) + ' characters') }
console.log('total: ' + list.length + ' lines, ' + list.reduce((n, e) => n + e.chars, 0) + ' characters; already recorded and left out: ' + [...new Set(skipped)].join(' | '));
const by = {}; list.forEach(e => { const b = by[e.voice_key] = by[e.voice_key] || [0, 0]; b[0]++; b[1] += e.chars }); console.log(JSON.stringify(by));
