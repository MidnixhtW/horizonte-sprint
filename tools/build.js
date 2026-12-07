/* Rebuild Horizonte Sprint with filled content gaps.
   usage: node build.js <source html> <output html> <scriptdir> */
const fs = require('fs');
const [SRC, OUT, DIR] = process.argv.slice(2);
const X = require('./explain.js');
const HAND = require('./hand.js');
const NEW = require('./newlessons.js');
const hz = require('./load.js')(DIR);

/* ---------- lessons ---------- */
const L = JSON.parse(JSON.stringify(hz.L));
for (const [id, items] of Object.entries(NEW.EXTRA)) L.find(l => l.id === id).mcq.push(...items);
for (const nl of NEW.L) {
  let at = -1; L.forEach((l, i) => { if (l.ch === nl.ch) at = i; });
  if (at < 0) L.push(nl); else L.splice(at + 1, 0, nl);
}
/* pull inline wrong-answer notes out of mcq into HAND */
for (const l of L) l.mcq = l.mcq.map(m => {
  if (m[3]) { HAND[m[0]] = Object.assign(HAND[m[0]] || {}, m[3]); }
  return m.slice(0, 3);
});
/* guard: each mcq has 4 distinct options */
for (const l of L) for (const m of l.mcq) {
  const o = m[1]; if (o.length !== 4 || new Set(o).size !== 4) throw new Error('bad options in ' + l.id + ': ' + m[0] + ' ' + JSON.stringify(o));
}
const ids = new Set(); for (const l of L) { if (ids.has(l.id)) throw new Error('dup lesson ' + l.id); ids.add(l.id); }

/* ---------- Cartagena: the family's city, their real names, coastal slang (lessons written for the coast are left as is) ---------- */
const CZ = require('./cartagena.js');
const SKIPCZ = new Set(['12A', '12D', '12E', '12G', '12H', '12I', '12J', '19F', '22F', '22G', '24F']);
const keepQ = new Set(L.filter(l => SKIPCZ.has(l.id)).flatMap(l => l.mcq.map(m => m[0]).concat(l.cards.map(c => c[0]))));
for (let i = 0; i < L.length; i++) if (!SKIPCZ.has(L[i].id)) L[i] = CZ.czDeep(L[i]);
for (const k of Object.keys(HAND)) { if (keepQ.has(k)) continue; const nk = CZ.cz(k), v = CZ.czDeep(HAND[k]); if (nk !== k) delete HAND[k]; HAND[nk] = Object.assign(HAND[nk] || {}, v); }
for (const k of ['S', 'HZ_SEQ', 'HZ_DUMP', 'HZ_OFFICES', 'HZ_TICKETS']) hz[k] = CZ.czDeep(hz[k]);
for (const sObj of X.C.SENT.concat(X.C.PHRASES)) { sObj.es = CZ.cz(sObj.es); if (sObj.en) sObj.en = CZ.cz(sObj.en); }
{ let dropped = 0;
  for (const key of Object.keys(hz.RAID)) hz.RAID[key] = hz.RAID[key].map(p => {
    const [id, t, txt, hl, lid] = p, nt = CZ.cz(txt);
    if (nt === txt) return [id, CZ.cz(t), txt, hl, lid];
    const nh = hl.map(([s, l, k]) => { const term = CZ.cz(txt.substr(s, l)); const ns = nt.indexOf(term); return ns < 0 ? null : [ns, term.length, k]; });
    if (nh.some(x => !x)) { dropped++; return null; }
    return [id, CZ.cz(t), nt, nh, lid];
  }).filter(Boolean);
  if (dropped) console.log('cartagena: dropped ' + dropped + ' reading passages whose key word changed'); }
/* re-check options after renaming */
for (const l of L) for (const m of l.mcq) { const o = m[1]; if (new Set(o).size !== 4) throw new Error('duplicate options after Cartagena pass in ' + l.id + ': ' + JSON.stringify(o)); }

/* ---------- items, card distractors, explanations ---------- */
X.harvest(L);
const items = [];
L.forEach(l => {
  l.mcq.forEach((m, i) => items.push({ id: 'm:' + l.id + ':' + i, lid: l.id, ch: l.ch, kind: 'm', q: m[0], a: m[1][0], wrong: m[1].slice(1), why: m[2] }));
  l.cards.forEach((c, i) => items.push({ id: 'c:' + l.id + ':' + i, lid: l.id, ch: l.ch, kind: 'c', q: c[0], a: c[1], why: '' }));
});
const cardsAll = items.filter(x => x.kind === 'c');
const CARDW = {}, EXPL = {};
let nNull = 0; const nulls = [];
for (const it of items) {
  if (it.kind === 'c') {
    if (/^(yes|no)$/i.test(it.a)) continue;
    const w = X.cardWrong(it, cardsAll.filter(x => x.lid === it.lid), cardsAll);
    if (!w) continue;
    it.wrong = w; CARDW[it.id] = w;
  }
  const e = X.explainItem(it, items.filter(x => x.ch === it.ch));
  for (const [w, s] of Object.entries(e)) if (!s) { nNull++; nulls.push(it.id + ' | ' + it.q + ' | ' + w); delete e[w]; }
  EXPL[it.id] = { s: null, w: e };
}

/* ---------- ADTC ---------- */
const ADTC = Object.assign({}, hz.ADTC);
for (const l of L) if (!ADTC[l.id]) ADTC[l.id] = l.lv || 'B';

/* ---------- Lecturas (RAID): every fill-in becomes a reading passage ---------- */
const RAID = JSON.parse(JSON.stringify(hz.RAID));
const have = new Set(Object.values(RAID).flat().map(x => x[2]));
let nRaid = 0;
for (const l of L) {
  const key = String(l.ch); if (!RAID[key]) RAID[key] = [];
  l.mcq.forEach((m, i) => {
    let q = m[0], a = m[1][0];
    if ((q.match(/___/g) || []).length !== 1 || /\//.test(a)) return;
    if (/: /.test(q)) { const seg = q.slice(q.lastIndexOf(': ') + 2); if (!seg.includes('___')) return; q = seg; }
    q = q.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+([.?!,])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    if (!/[.?!]$/.test(q) || /^(Tell|What|How|Which|I |My |The |A )/.test(q)) return;
    const start = q.indexOf('___');
    let txt = q.replace('___', a);
    if (start === 0) txt = txt.charAt(0).toUpperCase() + txt.slice(1);
    if (have.has(txt)) return; have.add(txt);
    RAID[key].push(['x.' + l.id + '.' + i, l.t, txt, [[start, a.length, 'K']], l.id]);
    nRaid++;
  });
}

/* conjugation cards and "Say it in Spanish" cards become passages too, with the verb as the blank */
const C = X.C, MARKS = { pres: 'Todos los días,', pret: 'Ayer,', imp: 'Antes,', fut: 'Mañana,', cond: 'Con más tiempo,', subj: 'Es importante que' };
const TN2 = { present: 'pres', preterite: 'pret', imperfect: 'imp', future: 'fut', conditional: 'cond', 'present subjunctive': 'subj' };
const pushP = (l, tag, txt, term) => {
  const key = String(l.ch); const st = txt.indexOf(term);
  if (st < 0 || have.has(txt)) return; have.add(txt);
  RAID[key].push(['y.' + l.id + '.' + tag, l.t, txt, [[st, term.length, 'K']], l.id]); nRaid++;
};
for (const l of L) l.cards.forEach(([q, a], i) => {
  let m;
  if ((m = q.match(/^(\w+): ([^,]+), ([a-z ]+)\?$/)) && TN2[m[3]] && C.TPL[m[1]]) {
    const p = C.PERS.indexOf(m[2]); if (p < 0) return;
    const txt = MARKS[TN2[m[3]]] + ' ' + C.SUBJ[p] + ' ' + a + ' ' + C.TPL[m[1]] + '.';
    pushP(l, 'c' + i, txt.charAt(0).toUpperCase() + txt.slice(1), a);
  } else if (!q.startsWith('«') && a.split(' ').length >= 2 && !/(the|I|I'm|you|is|was|of|and|it|my|to|in)/.test(a)) {
    const w = a.replace(/[¿?¡!.,«»]/g, ' ').split(/\s+/).find(t => t.length > 2 && (X.FORMS[t.toLowerCase()] || []).some(o => o.p !== undefined));
    if (w) pushP(l, 'c' + i, a, w);
  }
});
/* vocabulary cards become "word: meaning." passages, the same style as the original Lecturas */
for (const l of L) l.cards.forEach(([q, a], i) => {
  const m = q.match(/^«(.+)» means\?$/); if (!m) return;
  pushP(l, 'v' + i, m[1] + ': ' + a + '.', m[1]);
});
for (const sObj of C.SENT.concat(C.PHRASES)) {
  const a = sObj.es; const w = a.replace(/[¿?¡!.,«»]/g, ' ').split(/\s+/).find(t => t.length > 2 && (X.FORMS[t.toLowerCase()] || []).some(o => o.p !== undefined));
  const l = L.find(x => x.ch === ({ fam: 19, music: 20, faith: 22, af: 11, you: 24 }[sObj.t] || 12));
  if (w && l) pushP(l, 's' + nRaid, a, w);
}

/* ---------- La Cafetería tickets ---------- */
const TICKETS = CZ.czDeep(hz.HZ_TICKETS.concat([
  { who: 'Taxista', t: 'Al aeropuerto son sesenta mil, parce.', tag: 'Compras', a: { type: 'dial', n: 60000, u: '$' }, why: 'Sesenta mil = 60,000 pesos.', ch: 19 },
  { who: 'Emily', t: 'El vuelo sale en dos horas, amor.', tag: 'Tiempo', a: { type: 'dial', n: 2, u: 'horas' }, why: 'Dos horas = 2 hours.', ch: 19 },
  { who: 'Abuela Carmen', t: 'Hace cincuenta años que vivo en esta casa, mijo.', tag: 'Familia', a: { type: 'dial', n: 50, u: 'años' }, why: 'Hace + time + que + present: she has lived there 50 years and still does.', ch: 7 },
  { who: 'Doña Rosa', t: 'El tinto vale mil quinientos.', tag: 'Compras', a: { type: 'dial', n: 1500, u: '$' }, why: 'Mil quinientos = 1,500.', ch: 19 },
  { who: 'Profe Lucía', t: 'Si yo ___ tú, practicaría todos los días. Which form?', tag: 'Gramática', a: { type: 'pick', ans: 'fuera', no: ['era', 'sería', 'sea'] }, why: 'Imaginary if: si + past subjunctive. Si yo fuera tú.', ch: 15 },
  { who: 'Andrés', t: '(Your buddy is about to touch a hot pan.) Warn him:', tag: 'Saludos', a: { type: 'pick', ans: '¡Ten cuidado!', no: ['¡Tengo cuidado!', '¡Ten miedo!', '¡Tienes razón!'] }, why: 'Ten is the tú command of tener: ten cuidado.', ch: 1 },
  { who: 'Turista perdido', t: '¿Dónde queda la estación del metro?', tag: 'Direcciones', a: { type: 'pick', ans: 'A dos cuadras, a la derecha.', no: ['A las dos, derecho.', 'Hace dos cuadras.', 'Por la derecha mañana.'] }, why: 'Distances go in cuadras: a dos cuadras.', ch: 12 },
  { who: 'Papá de Emily', t: '(He offers you more bandeja paisa. You\'re full.) Which fits?', tag: 'Comida', a: { type: 'pick', ans: 'Muchas gracias, señor. Estoy lleno, pero estaba deliciosa.', no: ['No quiero.', 'Estoy lleno, parce.', 'Dame más.'] }, why: 'Polite, usted, and a compliment. Parce is for your buddies.', ch: 19 },
  { who: 'Padre Juan', t: '¡Cristo ha resucitado! You answer:', tag: 'Iglesia', a: { type: 'pick', ans: '¡En verdad ha resucitado!', no: ['¡Gracias a Dios!', '¡Amén!', '¡Igualmente!'] }, why: 'The Paschal greeting has a fixed reply.', ch: 22 },
  { who: 'Valentina', t: 'Cuando era niña, ___ a la finca cada diciembre. Which tense?', tag: 'Gramática', a: { type: 'route', ans: 'Imperfecto', no: ['Pretérito', 'Futuro', 'Subjuntivo'] }, why: 'Cada diciembre is a past habit: íbamos.', ch: 14 },
  { who: 'Emily', t: 'Ojalá que mis papás ___ contentos. Which mood?', tag: 'Gramática', a: { type: 'route', ans: 'Subjuntivo', no: ['Pretérito', 'Imperfecto', 'Futuro'] }, why: 'Ojalá always takes the subjunctive: estén.', ch: 17 },
  { who: 'Sargento', t: '(You\'re writing a note to your commander.) Which "you"?', tag: 'Trabajo', a: { type: 'route', ans: 'Usted', no: ['Tú', 'Ustedes', 'Por'] }, why: 'Rank and respect: usted.', ch: 18 },
  { who: 'Vendedor en la playa', t: '¡Eche, mi llave! La arepa de huevo vale cuatro mil.', tag: 'Compras', a: { type: 'dial', n: 4000, u: '$' }, why: 'Cuatro mil = 4,000 pesos. Mi llave = my buddy (costeño).', ch: 12 },
  { who: 'Pelao en Cartagena', t: '¿Qué es la que hay? You answer:', tag: 'Saludos', a: { type: 'pick', ans: 'Aquí, tranquilo. ¿Y tú, mi llave?', no: ['Es la que hay.', 'Hay muchas.', 'No hay nada que hacer, señor.'] }, why: '¿Qué es la que hay? is "what\'s up?". Answer casually and toss it back.', ch: 12 },
  { who: 'Taxista costeño', t: '¿Pa\' dónde vas, mi llave? (What did he ask?)', tag: 'Direcciones', a: { type: 'pick', ans: 'Where are you headed?', no: ['Who\'s your dad?', 'Why are you going?', 'How much do you have?'] }, why: 'Pa\' = para. ¿Para dónde vas? = where are you going?', ch: 12 },
  { who: 'Palenquera', t: '¡A la orden, mi amor! El mango vale tres mil, la piña cinco mil.', tag: 'Compras', a: { type: 'dial', n: 3000, u: '$' }, why: 'Tres mil = 3,000 pesos for the mango.', ch: 12 },
  { who: 'Taxista en Cartagena', t: '(No meter. Before you get in:) Which question?', tag: 'Direcciones', a: { type: 'pick', ans: '¿Cuánto me cobra a Manga?', no: ['¿Cuánto me cobró a Manga?', '¿Cuánto le cobro a Manga?', '¿Cuántos me cobra en Manga?'] }, why: 'Ask the price first, in the present, with usted: ¿cuánto me cobra a…?', ch: 12 },
  { who: 'Doña Rina', t: '¿Ya almorzaste, mijo? (You haven\'t.)', tag: 'Familia', a: { type: 'pick', ans: 'Todavía no, señora.', no: ['Ya no, señora.', 'Nunca, señora.', 'Sí, ya no.'] }, why: 'Todavía no = not yet. Ya no = not anymore.', ch: 19 }
]));

/* ---------- serialize data scripts ---------- */
const J = v => JSON.stringify(v);
const s0 = '/* Horizonte content in PFE Sprint\'s lesson format. Generated by gen_data.js from Chronicles of Horizonte, then extended (24 Nov 2026) with 31 new lessons. */\n' +
  'const L = ' + J(L) + ';\nconst S = ' + J(hz.S) + ';\nconst HZ_SEQ = ' + J(hz.HZ_SEQ) + ';\nconst HZ_DUMP = ' + J(hz.HZ_DUMP) + ';\nconst HZ_TAGS = ' + J(hz.HZ_TAGS) +
  ';\nconst HZ_UNITS = ' + J(hz.HZ_UNITS) + ';\nconst HZ_OFFICES = ' + J(hz.HZ_OFFICES) + ';\nconst HZ_TICKETS = ' + J(TICKETS) + ';\n';
const s1 = 'const RAID=' + J(RAID) + ';\nconst ADTC=' + J(ADTC) + ';\n/* Why each wrong answer is wrong. Generated from the verb engine plus hand-written notes. */\nconst EXPL=' + J(EXPL) + ';\n';

/* ---------- engine patches: CARDW + English glosses ---------- */
let s2 = fs.readFileSync(DIR + '/script2.js', 'utf8');
const rep = (a, b) => { if (!s2.includes(a)) throw new Error('patch target missing: ' + a.slice(0, 60)); s2 = s2.split(a).join(b); };
rep('const CARDW={}', 'const CARDW=' + J(CARDW));
/* small English lines under Spanish titles and non-test dialogue (replaces the earlier inline "(English)" glosses) */
const GL = require('./gloss.js');
const allSrc = s0 + s1 + s2;
const missing = Object.keys(GL.TITLES).concat(Object.keys(GL.LINES)).filter(k => !allSrc.includes(k) && !allSrc.includes(JSON.stringify(k).slice(1, -1)));
if (missing.length) console.log('gloss keys not found in source: ' + missing.join(' | '));
const CO = require('./colombia.js');
Object.assign(GL.TITLES, CO.GLOSS, CO.GLOSS_EXTRA);
{ /* dialogue lines change wording with the re-skin, so their gloss keys must too */
  const ph = t => CO.PHRASE.reduce((a, [x, y]) => a.split(x).join(y), t);
  const NL = {}; for (const k in GL.LINES) NL[ph(k)] = ph(GL.LINES[k]); GL.LINES = NL;
}
const GLRT = fs.readFileSync(__dirname + '/glossrt.js', 'utf8').replace('__TITLES__', J(GL.TITLES)).replace('__LINES__', J(GL.LINES)) + '\n';
s2 = GLRT + s2;
rep('el.dataset.full=full;', 'el.dataset.full=full;{let g=$("#dlgEn");if(!g){g=document.createElement("div");g.id="dlgEn";g.className="hz-gl";el.after(g)}g.textContent=HZGL.line(full)||""}const wg=HZGL.title(l.who);if(wg){const ws=document.createElement("span");ws.className="hz-gl";ws.textContent=wg;$("#dlgWho").appendChild(ws)}');
rep('cx.fillStyle="#FFFFFF";cx.fillText(lab,px+W/2,py+3.5*s);', 'cx.fillStyle="#FFFFFF";cx.fillText(lab,px+W/2,py+3.5*s);{const en=HZGL.title(b.n);if(en){const f2=Math.max(6,Math.round(fs*(HD()?0.95:0.7)));cx.font=HD()?`600 ${f2}px system-ui, sans-serif`:`${f2}px "Press Start 2P", monospace`;cx.fillStyle="rgba(0,0,0,.55)";cx.fillText(en,px+W/2+s*.6,py+9.5*s+s*.6);cx.fillStyle="#FFF6D8";cx.fillText(en,px+W/2,py+9.5*s)}}');
const CHN_EN_UNUSED = { 'Primeros pasos': 'First steps', 'Ser, estar y hay': 'To be and there is', 'Género y gustar': 'Gender and liking', 'El pretérito': 'The preterite', 'El imperfecto': 'The imperfect', 'El presente': 'The present', 'La Base': 'The base', 'Colombiano': 'Colombian Spanish', 'Pretérito vs. imperfecto': 'Preterite vs. imperfect', 'Futuro y condicional': 'Future and conditional', 'El subjuntivo': 'The subjunctive', 'Pronombres y por/para': 'Pronouns and por/para', 'La familia de Emily': 'Emily\'s family', 'La música': 'Music', 'La fe': 'Faith', 'Hablar como tú': 'Talk like you' };
const Q_EN = { 'Día de potrero': 'Field day', 'Medallas': 'Medals', 'Detrás del mostrador': 'Behind the counter', 'Sano y salvo': 'Safe and sound', 'Buen criterio': 'Good judgment', 'En orden': 'In order', 'Media colección': 'Half the collection', 'Lista para el examen': 'Ready for the exam', 'Colección completa': 'Full collection', 'Mascota': 'Pet', 'Cazador de duendes': 'Gremlin hunter', 'Atrápalos a todos': 'Catch them all', 'Bien equipado': 'Fully geared' };

/* startup guard: if the stage had no width yet, the map size is NaN and the render loop dies. Retry until it's laid out. */
rep('function render(t){if(mode!=="world")return;', 'function render(t){if(mode!=="world")return;if(!(SC>0&&VH>0&&VW>0)){sizeCanvas();requestAnimationFrame(render);return}');

/* civilian look: black tee + blue jeans by default, blue tee as an option; old saves move out of the uniform once */
rep('if(!st.look)st.look={skin:3,uni:"ocp",hat:"patrol",own:["ocp","patrol","none"]}', 'if(!st.look)st.look={skin:3,uni:"tee",hat:"none",own:["tee","bluetee","ocp","patrol","none"],civ:1}');
rep('let P={x:st.pos.x', 'UNI.tee={s:"#1A1A1A",p:"#2C4F7C",d:"#3B6FB6"};UNI.bluetee={s:"#5AA8F0",p:"#2C4F7C",d:"#3B6FB6"};\n' +
  'LOOKS.tee={n:"Black tee and jeans",t:"uni",price:0,d:"Plain black T-shirt and blue jeans. Your everyday look."};\n' +
  'LOOKS.bluetee={n:"Blue tee and jeans",t:"uni",price:0,d:"Plain blue T-shirt and blue jeans."};\n' +
  'const CIVDRAW=(r,u,sk)=>{r(3,11,1,2,sk);r(12,11,1,2,sk);r(5,13,6,1,u.p);r(5,14,2,1,u.p);r(9,14,2,1,u.p)};UNIDRAW.tee=CIVDRAW;UNIDRAW.bluetee=CIVDRAW;\n' +
  'if(!st.look.civ){st.look.civ=1;["bluetee","tee"].forEach(k=>{if(!st.look.own.includes(k))st.look.own.unshift(k)});if(st.look.uni==="ocp")st.look.uni="tee";if(st.look.hat==="patrol")st.look.hat="none"}\n' +
  'let P={x:st.pos.x');
rep('<div class="lbl">Uniforms and covers</div>', '<div class="lbl">Outfits and hats</div>');

/* Colombian re-skin of the military flavor (game text only; lessons untouched) */
rep('let P={x:st.pos.x', CO.RUNTIME + 'let P={x:st.pos.x');
{
  const { spans } = require('./strspans.js');
  let src = s2.slice(GLRT.length);
  for (const [a, b] of CO.RAW) { if (!src.includes(a)) throw new Error('raw target missing: ' + a); src = src.split(a).join(b); }
  for (const e of CO.UNI_NEW.concat(CO.HAT_NEW)) { const rx = new RegExp('\\["' + e[0] + '",[^\\]]*\\]'); if (!rx.test(src)) throw new Error('outfit entry missing: ' + e[0]); src = src.replace(rx, () => J(e)); }
  const esc = (t, q) => q === '`' ? t.replace(/`/g, '\\`').replace(/\$\{/g, '\\${') : t.split(q).join('\\' + q);
  let out = '', p = 0, nEx = 0, nPh = 0; const usedEx = new Set();
  for (const [a, b] of spans(src)) {
    let t = src.slice(a, b); const q = src[a - 1] === '"' || src[a - 1] === "'" ? src[a - 1] : '`';
    if (Object.prototype.hasOwnProperty.call(CO.EXACT, t)) { usedEx.add(t); t = esc(CO.EXACT[t], q); nEx++; }
    else { let ch = false; for (const [x, y] of CO.PHRASE) if (t.includes(x)) { t = t.split(x).join(esc(y, q)); ch = true; } if (ch) nPh++; }
    out += src.slice(p, a) + t; p = b;
  }
  s2 = GLRT + out + src.slice(p);
  const unused = Object.keys(CO.EXACT).filter(k => !usedEx.has(k));
  console.log('colombia: exact ' + nEx + ', phrase ' + nPh + (unused.length ? ', unused exact: ' + unused.join(' | ') : ''));
}

/* Xbox / gamepad support */
s2 += '\n' + fs.readFileSync(__dirname + '/padrt.js', 'utf8');

/* ---------- reassemble ---------- */
const html = fs.readFileSync(SRC, 'utf8');
const parts = html.split(/(<script>)([\s\S]*?)(<\/script>)/);
// parts: [pre, '<script>', body0, '</script>', mid, '<script>', body1, ...]
if (parts.length !== 13) throw new Error('expected 3 scripts, got ' + (parts.length - 1) / 4);
parts[2] = s0; parts[6] = s1; parts[10] = s2;
for (const k of [0, 4, 8, 12]) parts[k] = parts[k].replace('id="ordersBtn">Orders<', 'id="ordersBtn">Mandados<');
fs.writeFileSync(OUT, parts.join(''));

const n = k => items.filter(i => i.kind === k).length;
console.log(JSON.stringify({ lessons: L.length, mcq: n('m'), cards: n('c'), cardw: Object.keys(CARDW).length, explained: Object.values(EXPL).reduce((a, e) => a + Object.keys(e.w).length, 0), unexplained: nNull, newPassages: nRaid, passages: Object.values(RAID).reduce((a, c) => a + c.length, 0), tickets: TICKETS.length, bytes: fs.statSync(OUT).size }));
if (nulls.length) console.log(nulls.slice(0, 60).join('\n'));
