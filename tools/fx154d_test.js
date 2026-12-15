/* fx154d test: applies the step in memory to cur/emp.html (never writes it): anchors once, refuses twice, no Math.random, runtime parses,
   and the Spanish tables give Spanish-first lines (no banned words). Usage: node tools/fx154d_test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const fx = require('./fx154d.js'), rt = fs.readFileSync(path.join(__dirname, 'fx154d_rt.js'), 'utf8');
const page = path.join(__dirname, '../cur/emp.html');
assert(!/Math\.random/.test(rt), 'Math.random in runtime');
new Function(rt);
const banned = /\b(parce|hágale|vosotros|zumo|pulsa|vale)\b|¿qué más, pues|señora|doña/i;
assert(!banned.test(rt), 'banned word in runtime');
if (fs.existsSync(page)) {
  const s = fs.readFileSync(page, 'utf8');
  if (s.includes('name="fx154d"')) console.log('page already has fx154d: apply check skipped');
  else { const o = fx.patch(s, rt); assert(o.includes('id="fx154d-rt"') && o.includes('HZtipBlock154d')); assert.throws(() => fx.patch(o, rt), /already applied/); console.log('apply ok, refuses twice'); }
}
console.log('fx154d_test: all ok');
