/* content81: content fixes (runs after design80).
   1 Lesson 0 teaches the lines the player just heard (story + coffee cart), not a list of loose nouns.
     Array lengths stay the same, so saved item ids (c:0:n, m:0:n) stay valid.
   2 Answer options are Spanish-only everywhere (user rule): "«mesa» means? -> table" becomes "table -> mesa",
     "What does «amigo» mean? [friend, month...]" becomes 'How do you say "friend"? [amigo, ...]' with Spanish choices.
   3 ILR 0+ route: phrase and situation lessons first; articles and ser/estar after them; conjugation drills after the first Puentes.
   4 "Pokédex · Words I know" -> "Words I know". */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('content81-applied')) throw new Error('content81 already applied');
function grab(nm) {
  const m = new RegExp('(?:const|let|var)\\s+' + nm + '\\s*=\\s*').exec(s); if (!m) throw new Error('no ' + nm);
  let i = m.index + m[0].length, st = i, depth = 0, q = null;
  for (; i < s.length; i++) { const c = s[i];
    if (q) { if (c === '\\') { i++; continue } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if ('[{('.includes(c)) depth++; else if (']})'.includes(c)) { depth--; if (depth === 0) { i++; break; } } }
  return { start: st, end: i, src: s.slice(st, i) };
}
const g = grab('L');
const L = JSON.parse(g.src); // pure data, or this throws
const n0 = JSON.stringify(L.map(l => [l.id, (l.cards || []).length, (l.mcq || []).length]));

// 1 Lesson 0
const l0 = L.find(l => l.id === '0');
if (l0.cards.length !== 18 || l0.mcq.length !== 12) throw new Error('lesson 0 shape changed');
l0.hook = "You're learning Colombian Spanish to talk with Emily's family, your coworkers, and your church. You hear it first, in stories and scenes, then you use it. Missed questions come back in your review, spaced out, until they stick.";
const newCards = [
  ["Can I get a coffee, please?", "¿Me regala un tinto, por favor?"],
  ["Of course!", "¡Claro que sí!"],
  ["At your service (what sellers say)", "A la orden."],
  ["To go, please.", "Para llevar, por favor."],
  ["No sugar, thanks.", "Sin azúcar, gracias."],
  ["What would you like? (seller)", "¿Qué le provoca?"],
  ["It's hot (the coffee).", "Está caliente."],
  ["It's hot out. Really hot.", "Hace calor. Mucho calor."],
  ["Emily is thirsty.", "Emily tiene sed."],
  ["How much is it?", "¿Cuánto vale?"]
];
for (let i = 0; i < 10; i++) l0.cards[8 + i] = newCards[i];
const newMcq = [
  ["Ordering a coffee politely, the Colombian way:", ["¿Me regala un tinto, por favor?", "Un tinto, rápido.", "Dame tinto.", "Tinto. Ya."], "¿Me regala...? is the polite Colombian way to ask for something."],
  ["«¿Para tomar aquí o para llevar?» You want it to go:", ["Para llevar, por favor.", "Para tomar aquí.", "Sin azúcar, gracias.", "Mil pesos."], "Para llevar = to go."],
  ["«¿Con azúcar o sin azúcar?» You want it with no sugar:", ["Sin azúcar, gracias.", "Con azúcar, gracias.", "Para llevar.", "¡Claro que sí!"], "Sin = without. Sin azúcar = no sugar."],
  ["How do you say \"Of course!\"?", ["¡Claro que sí!", "¿Cuánto vale?", "Mucho gusto.", "Hace calor."], "¡Claro que sí! = of course."],
  ["The tinto is hot. In Spanish:", ["Está caliente.", "Está frío.", "Es pequeño.", "Tiene sed."], "Caliente = hot (a drink or food). Está, because it's how it is right now."],
  ["Emily is thirsty:", ["Emily tiene sed.", "Emily tiene calor.", "Emily paga.", "Emily es pequeña."], "In Spanish you have thirst: tener sed."],
  ["It's a hot day in Cartagena:", ["Hace calor. Mucho calor.", "Hace frío.", "Está caliente el tinto.", "Es de noche."], "Weather uses hace: hace calor."],
  ["How do you say \"How much is it?\"", ["¿Cuánto vale?", "¿Qué más?", "¿Cómo se dice?", "¿Para llevar?"], "¿Cuánto vale? asks the price."]
];
for (let i = 0; i < 8; i++) l0.mcq[4 + i] = newMcq[i];

// 19G culture item: answer with the word, not an English gloss
{ const g7 = L.find(l => l.id === "19G"); const q7 = g7 && g7.mcq[7];
  if (!q7 || !/ahorita voy/.test(q7[0])) throw new Error("content81: 19G item moved");
  g7.mcq[7] = ["On the coast, which word can mean right now OR in a little while?", ["ahorita", "ayer", "nunca", "a las tres en punto"], q7[2]]; }
// 2 Spanish-only answer options
const ES = /[áéíóúñ¿¡]|\b(el|la|los|las|un|una|de|que|es|está|por|para|yo|tú|usted|mi|su|con|sin|muy|y|no|sí|me|te|se)\b/i;
const EN = /\b(the|I|I'm|you|your|my|is|are|was|were|of|and|what|how|please|can|with|have|has|on|in|it|this|that|for|at|we|our|they|she|he|her|his|do|does|did|will|would|be|been)\b/;
const isEs = x => ES.test(x);
const looksEs = x => typeof x === "string" && ES.test(x) && !EN.test(x);
const CARD = /^«(.+)»\s*means\??\s*$/i;
const MCQ = /^(?:What does «(.+)» mean\??|.*«(.+)».*They mean:?|What does this mean\?\s*«(.+)»|«(.+)»\s*means:?)\s*$/i;
let fc = 0, fm = 0, skipped = [];
const hash = t => { let h = 7; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const wc = t => t.trim().split(/\s+/).length;
function pool(l) {
  const p = new Set();
  (l.cards || []).forEach(c => { if (c && looksEs(c[1])) p.add(c[1]); });
  (l.mcq || []).forEach(m => (m[1] || []).forEach(o => { if (looksEs(o)) p.add(o); }));
  return [...p].filter(Boolean);
}
const lvPool = new Map();
// first pass: flip cards so they join the Spanish pools
for (const l of L) for (let i = 0; i < (l.cards || []).length; i++) {
  const c = l.cards[i], m = c && CARD.exec(c[0]);
  if (m) { l.cards[i] = [c[1], m[1].trim()]; fc++; }
}
const all = []; L.forEach(l => { const p = pool(l); lvPool.set(l.id, p); p.forEach(x => all.push([l.ch, x])); });
for (const l of L) for (let i = 0; i < (l.mcq || []).length; i++) {
  const q = l.mcq[i], o = q[1] || [];
  if (!o.length) continue;
  const m = MCQ.exec(q[0]);
  if (m && /[áéíóúñ¿¡]/.test(o[0])) continue;
  if (!m && o.some(isEs)) continue; if (!m) { if (o.every(x => !isEs(x)) && /mean/i.test(q[0])) skipped.push(l.id + ':' + q[0]); continue; }
  const es = (m[1] || m[2] || m[3] || m[4]).trim(), en = o[0];
  const low = x => x.toLowerCase().replace(/[¿?¡!.,]/g, '').trim();
  let cand = lvPool.get(l.id).filter(x => low(x) !== low(es));
  if (cand.length < 3) cand = cand.concat(all.filter(([ch, x]) => ch === l.ch && low(x) !== low(es)).map(a => a[1]));
  if (cand.length < 3) cand = cand.concat(all.map(a => a[1]).filter(x => low(x) !== low(es)));
  cand = [...new Set(cand)].sort((a, b) => Math.abs(wc(a) - wc(es)) - Math.abs(wc(b) - wc(es)) || (hash(a + es) - hash(b + es)));
  const d = []; for (const x of cand) { if (d.length >= Math.min(3, o.length - 1)) break; if (!d.some(y => low(y) === low(x))) d.push(x); }
  l.mcq[i] = ['How do you say "' + en.replace(/"/g, "'") + '"?', [es, ...d], q[2]];
  fm++;
}
if (JSON.stringify(L.map(l => [l.id, (l.cards || []).length, (l.mcq || []).length])) !== n0) throw new Error('content81: lesson shapes changed');
// check: no English-only option sets left on "means" items
let left = 0; for (const l of L) { for (const c of l.cards || []) if (CARD.test(c[0])) left++; for (const q of l.mcq || []) if ((q[1] || []).every(x => !isEs(x)) && /mean/i.test(q[0])) left++; }
s = s.slice(0, g.start) + JSON.stringify(L) + s.slice(g.end);

// 3 route order (ILR 0+)
const oldOrd = '1:["0","5A","1A","24D","1B","12K","9A","19A","5D","5B","12B","19D","1C","1E","19G","18C","9B","19E","9C","12C","1F","5C","5E","9E","1D"]';
const newOrd = '1:["0","12K","24D","19A","12B","1B","5A","1A","19D","9A","5D","5B","19G","1C","1E","18C","19E","12C","9B","1F","5C","9C","5E","9E","1D"]';
if (s.split(oldOrd).length !== 2) throw new Error('content81: route order not found');
if ([...oldOrd.matchAll(/"[^"]+"/g)].map(x => x[0]).sort().join() !== [...newOrd.matchAll(/"[^"]+"/g)].map(x => x[0]).sort().join()) throw new Error('content81: route sets differ');
s = s.replace(oldOrd, newOrd);

// 4
if (s.split('Pokédex · Words I know').length !== 2) throw new Error('content81: pokedex title');
s = s.replace('Pokédex · Words I know', 'Words I know');

s = s.replace('</head>', '<meta name="hz-content" content="content81-applied"></head>');
fs.writeFileSync(F, s);
console.log('content81 ok: cards flipped', fc, 'mcq flipped', fm, 'english "means" items left', left, 'skipped', skipped.length);
if (skipped.length) console.log(skipped.slice(0, 10).join('\n'));
fs.writeFileSync('out/content81_sample.json', JSON.stringify(L.filter(l => ['0', '19A', '12C'].includes(l.id)).map(l => ({ id: l.id, cards: l.cards.slice(0, 18), mcq: l.mcq.slice(0, 12) })), null, 1));
