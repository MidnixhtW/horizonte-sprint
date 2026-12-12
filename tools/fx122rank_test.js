/* s145: the Parche rank must not rise through the old content-level floor (Brújula promote, old boss levels). Node only. */
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/fx122_rt.js', 'utf8');
const timers = [];
const G = { st: {}, save() {}, today: () => '2026-12-12', mode: 'world', setTimeout: f => timers.push(f), setInterval: f => timers.push(f), clearTimeout() {},
  document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { add() {} }, style: {}, querySelector: () => null }), body: { appendChild() {} } },
  console, openScreen() {}, toWorld() {}, sfx: {}, confetti() {}, toast() {}, E: s => s };
G.window = G; let FL = 5; G.curFL = () => FL;   /* Brújula placed the player at old level 5 */
vm.createContext(G);
vm.runInContext(src, G);
const P = G.HZparche122, s0 = P.state();
assert.strictEqual(s0.fp, 0, 'no FP yet');
assert.strictEqual(s0.rank, 0, 'content level 5 gives no rank without FP, balance, memory answers and boss');
assert.strictEqual(s0.byFloor, false);
timers.forEach(f => { try { f() } catch (e) {} });
assert.strictEqual(G.st.p122.rank || 0, 0, 'tick never stores a floor rank');
assert.strictEqual(G.curFL(), 5, 'content level still follows the placed level');
FL = 1; G.st.p122.rank = 3;   /* a rank earned on evidence is kept and still opens content */
assert.strictEqual(P.state().rank, 3, 'earned (stored) rank is never lowered');
console.log('fx122rank_test ok');
