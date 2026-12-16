/* fx157c_test: node tools/fx157c_test.js — the late step patches a stub page once, the runtime parses, uses no chance,
   and its CSS keeps text >= 12 px and lets the shared pager hide items (no display rule on a paged item without :not(.hz157off)). */
const fs = require('fs'), path = require('path'), assert = require('assert');
const { patch, CSS } = require('./fx157c.js');
const rt = fs.readFileSync(path.join(__dirname, 'fx157c_rt.js'), 'utf8');
assert(!/Math\.random/.test(rt), 'runtime must not use chance');
new Function(rt);
const out = patch('<html><head></head><body><div id="view"></div></body></html>', rt);
assert.strictEqual(out.split('<style id="fx157c">').length - 1, 1);
assert.strictEqual(out.split('<script id="fx157c_rt">').length - 1, 1);
assert(out.indexOf('<script id="fx157c_rt">') < out.lastIndexOf('</body>'));
for (const m of CSS.matchAll(/font-size:(\d+(?:\.\d+)?)px/g)) assert(+m[1] >= 12, 'font-size ' + m[1] + 'px < 12');
/* paged containers: a rule that forces display on their items must exclude .hz157off */
for (const line of CSS.split('\n')) if (/\.stack\.ai118>\.win[^,{]*\{[^}]*display:/.test(line)) assert(/:not\(\.hz157off\)/.test(line), 'paged Director panel rule must skip .hz157off: ' + line.slice(0, 80));
console.log('fx157c_test ok');
