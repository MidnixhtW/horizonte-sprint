/* fx156b_test: node tools/fx156b_test.js — the late step patches a stub page once, and the runtime keeps makeQ options fair. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const { patch } = require('./fx156b.js');
const rt = fs.readFileSync(path.join(__dirname, 'fx156b_rt.js'), 'utf8');
assert(!/Math\.random/.test(rt), 'no chance in the runtime');
const page = '<html><body><script>const others=exPick((E.wpool||[]).filter(x=>x!==es),2);</script></body></html>';
const out = patch(page, rt);
assert(out.includes('HZfx156b.near(') && out.includes('<script id="fx156b">'));
assert.throws(() => patch(out.replace('<script id="fx156b">', ''), rt), /count 0/);
/* runtime on stubs */
const ITEMS = [
  { id: 'c:19B:9', lid: '19B', ch: 19, kind: 'c', q: 'dinner', a: 'la cena', wrong: ['lunch', 'el almuerzo', 'my love'] },
  { id: 'c:19B:0', lid: '19B', ch: 19, kind: 'c', q: 'lunch', a: 'el almuerzo' },
  { id: 'c:19B:2', lid: '19B', ch: 19, kind: 'c', q: 'arepa', a: 'la arepa' },
  { id: 'c:19B:5', lid: '19B', ch: 19, kind: 'c', q: 'stew', a: 'el sancocho' },
  { id: 'c:19B:6', lid: '19B', ch: 19, kind: 'c', q: 'Where is the beach?', a: '¿Dónde está la playa?' },
  { id: 'c:9C:7', lid: '9C', ch: 9, kind: 'c', q: 'ver → he', a: 've', wrong: ['vemos', 'veo', 'ves'] },
  { id: 'm:9A:10', lid: '9A', ch: 9, kind: 'm', q: 'Los domingos ___ a la Liturgia. (ir, nosotros)', a: 'vamos', wrong: ['fuimos', 'iremos', 'íbamos'] },
  { id: 'c:9C:1', lid: '9C', ch: 9, kind: 'c', q: 'dar → he', a: 'da', wrong: ['damos', 'doy', 'das'] }];
let inner = it => ({ it, q: it.q, opts: [{ t: it.a, ok: true }, ...(it.wrong || []).map(t => ({ t, ok: false }))] });
const g = { ITEMS, window: {}, shuffle: a => a.slice(), makeQ: (it, a, b) => inner(it, a, b) };
g.window = g; g.window.ITEMS = ITEMS;
new Function('g', 'with(g){' + rt + '}')(g);
const H = g.HZfx156b, T = q => q.opts.map(o => (o.ok ? '*' : '') + o.t);
assert(H.isEn('lunch') && H.isEn('my love') && !H.isEn('la cena') && !H.isEn('iremos') && !H.isEn('vemos'));
let q = g.makeQ(ITEMS[0]);
assert.strictEqual(q.opts.length, 4); assert(!q.opts.some(o => H.isEn(o.t)), 'no English next to «la cena»: ' + T(q));
assert(q.opts.some(o => o.t === 'el almuerzo'), 'own Spanish wrong kept'); assert(!q.opts.some(o => /\?/.test(o.t)), 'no question for a noun');
q = g.makeQ(ITEMS[6]); assert.deepStrictEqual(T(q).sort(), ['*vamos', 'fuimos', 'iremos', 'íbamos'].sort(), 'hand-written verb options stay');
/* an inner wrapper swapped «vemos» for a borrowed sentence: it comes back */
inner = it => ({ it, opts: [{ t: it.a, ok: true }, { t: '¿Dónde está la playa?', ok: false }, { t: 'veo', ok: false }, { t: 'ves', ok: false }] });
q = g.makeQ(ITEMS[5]); assert(T(q).includes('vemos') && !T(q).includes('¿Dónde está la playa?'), T(q).join(' / '));
/* duplicates after punctuation go */
inner = it => ({ it, opts: [{ t: 'da', ok: true }, { t: 'damos', ok: false }, { t: 'damos.', ok: false }, { t: 'doy', ok: false }] });
q = g.makeQ(ITEMS[7]); assert.strictEqual(new Set(q.opts.map(o => o.t.replace('.', ''))).size, q.opts.length, T(q).join(' / '));
/* an English mirror falls back to the normal question; a Spanish one gets a Spanish-first header */
inner = (it, a, noMirror) => noMirror ? { it, opts: [{ t: it.a, ok: true }, { t: 'fuimos', ok: false }, { t: 'iremos', ok: false }] }
  : { it, mirror: true, q: 'MIRROR: Which question has this answer? “vamos”', opts: [{ t: it.q, ok: true }, { t: 'dinner', ok: false }, { t: 'lunch', ok: false }] };
q = g.makeQ(ITEMS[6]); assert(!q.mirror && T(q).includes('*vamos'), 'english mirror replaced');
inner = () => ({ it: ITEMS[6], mirror: true, q: 'MIRROR: Which question has this answer? “vamos”', opts: [{ t: ITEMS[6].q, ok: true }, { t: 've → he', ok: false }, { t: 'Los domingos ___ a la Liturgia. (ir, nosotros)', ok: false }] });
q = H.mirror(inner()); assert(q === null || /^Espejo: /.test(q.q));
/* exam: closest in shape, no repeat */
const n = H.near(['Hace calor.', '¿Dónde queda la playa?', 'Me voy mañana con Emily.', 'Voy a la playa con Emily.', 'Voy a la playa con Emily'], 'Voy a la tienda con Emily.', 2);
assert.deepStrictEqual(n.slice().sort(), ['Me voy mañana con Emily.', 'Voy a la playa con Emily.']);
console.log('fx156b_test ok');
