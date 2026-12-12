/* s147: pillar evidence must be real (fx122_rt) and Tierras answers are "by ear" only with the text hidden (br90). Node only. */
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/fx122_rt.js', 'utf8');
const D = new Date(), z = n => (n < 10 ? '0' : '') + n, real = D.getFullYear() + '-' + z(D.getMonth() + 1) + '-' + z(D.getDate());
let cur = real;
const H = {};
const G = { st: {}, save() {}, today: () => cur, mode: 'world', setTimeout() {}, setInterval() {}, clearTimeout() {},
  HZbus: { on: (k, f) => { H[k] = f } },
  document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { add() {} }, style: {}, querySelector: () => null }), body: { appendChild() {} } },
  console, openScreen() {}, toWorld() {}, sfx: {}, confetti() {}, toast() {}, E: s => s };
G.window = G; G.curFL = () => 1; vm.createContext(G); vm.runInContext(src, G);
G.setTimeout = f => f(); /* handlers were registered at load through HZbus */
const own = k => Object.keys(G.st.p122.pl[k].own).length;
/* 1. a self-rated say-aloud owns nothing on the day of first sight, and owns on a later day */
const ev = { mod: 'campana', pillar: 'flujo', ok: true, chunk: '¿Cómo está usted?', said: true, kind: 'prod' };
H.p122(ev); H.p122(ev);
assert.strictEqual(own('flujo'), 0, 'say-aloud taps do not own on the first day (twice the same day either)');
cur = '2999-01-01'; H.p122(ev);
assert.strictEqual(own('flujo'), 1, 'a later-day say-aloud owns');
/* 2. cpa: answers come through p122 only (no double count in onAns) */
const before = G.st.p122.pl.reflejo.n;
H.answer({ id: 'cpa:p001', ok: true, kind: 'prod', t: Date.now() });
assert.strictEqual(G.st.p122.pl.reflejo.n, before, 'cpa: ids are skipped by the answer hook');
/* 3. Ritmo: no false hits */
const re = /const COAST=(\/.*?\/i);/.exec(src);
const COAST = eval(re[1]);
['¿Cuánto vale?', 'Este cuadro es de Botero', 'vale la pena', 'eso vale más'].forEach(t => assert(!COAST.test(t), 'false ritmo hit: ' + t));
['¡Ey, mi vale!', '¡Eche, qué calor!', 'Ajá, mi llave', 'lo\' pelao\''].forEach(t => assert(COAST.test(t), 'ritmo hit lost: ' + t));
/* 4. br90: Tierras answers are "audio" only while hid72 says the text is hidden */
const b = fs.readFileSync(__dirname + '/br90.js', 'utf8');
assert(/hid72\(f,q\)\)\?"audio":"help"/.test(b), 'br90 tags Tierras by hid72');
console.log('fx147logic_test ok');
