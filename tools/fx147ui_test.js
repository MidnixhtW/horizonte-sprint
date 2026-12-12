/* fx147ui test: node tools/fx147ui_test.js [page.html]  (default cur/emp.html, built with fx145ui applied) */
const fs = require('fs'), assert = require('assert');
const F = process.argv[2] || 'cur/emp.html';
const M = require('./fx147ui.js');
const src = fs.readFileSync(__dirname + '/fx147ui.js', 'utf8');
assert(!/Math\.random/.test(src), 'no Math.random');
assert(!/<\/script/i.test(M.RT), 'runtime has no closing script tag');
new Function(M.RT);
const page = fs.readFileSync(F, 'utf8');
const out = M.patch(page);
const n = (s, a) => s.split(a).length - 1;
assert.strictEqual(n(out, '<style id="fx147ui">'), 1, 'one style');
assert.strictEqual(n(out, '<script id="fx147ui-rt">'), 1, 'one script');
assert.strictEqual(n(out, '<meta name="fx147ui" content="applied">'), 1, 'one meta');
assert.throws(() => M.patch(out), /already applied/, 'refuses a second run');
assert.throws(() => M.patch(page.replace('<style id="fx145ui">', '<style id="x">')), /run after fx145ui/, 'needs fx145ui');
/* padsync: the s145 pad code from tools/padrt.js is in the page exactly once */
for (const k of ['hud145', 'fresh145', 'sections145', 'if (face !== undefined && !fresh145())']) assert(n(out, k) >= 1, 'padrt s145 code: ' + k);
assert.strictEqual(n(out, '.hz-chip.hud145{'), 1, 'one hud145 css rule');
assert.strictEqual(n(out, '  function sections145(step)'), 1, 'one sections145');
/* the new chip offset */
assert(out.includes('.hz-chip{position:fixed;transform:translate(-62%,-62%);'), 'chip offset');
/* strings */
for (const s of ['Menos movimiento', 'Less motion', 'Toca X para hablar con ', 'zona de Etapa']) assert(M.RT.includes(s), 'string ' + s);
console.log('fx147ui_test: ok');
