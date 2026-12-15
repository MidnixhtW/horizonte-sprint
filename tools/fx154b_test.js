/* fx154b test: applies the step in memory to cur/emp.html (never writes it): every line found, 4 clips unmapped, refuses twice, no Math.random,
   runtime parses, no plain «señora» left in the rewritten Rina lines. Usage: node tools/fx154b_test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const fx = require('./fx154b.js'), rt = fs.readFileSync(path.join(__dirname, 'fx154b_rt.js'), 'utf8');
assert(!/Math\.random/.test(rt), 'Math.random in runtime');
new Function(rt);
assert(!/señora|doña|vosotros|parce|hágale/i.test(rt), 'banned word in runtime');
for (const [o, n] of fx.R) assert(n !== o && !/señora\b/.test(n.replace(/Señora (\+|plus)/, '')) , 'new text still says señora: ' + n);
const page = path.join(__dirname, '../cur/emp.html');
if (fs.existsSync(page)) {
  const s = fs.readFileSync(page, 'utf8');
  if (s.includes('name="fx154b"')) console.log('page already has fx154b: apply check skipped');
  else if (!s.includes('<meta name="fx131rina"')) console.log('page lacks fx131rina: apply check skipped');
  else { const o = fx.patch(s, rt); assert(o.unmapped === 4, 'expected 4 clips unmapped, got ' + o.unmapped); assert(o.s.includes('id="fx154b-rt"'));
    assert.throws(() => fx.patch(o.s, rt), /already applied/); console.log('apply ok (' + o.changed + ' rewritten, ' + o.unmapped + ' clips unmapped), refuses twice'); }
}
console.log('fx154b_test: all ok');
