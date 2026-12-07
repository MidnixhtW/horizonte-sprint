/* Install section 51 (Pulido Dre). Run after addvivas.js. */
const fs = require('fs'), dir = __dirname + '/../cur/';
let s = fs.readFileSync(dir + 'emp_rt.js', 'utf8');
const M = '/* ---------- 51. Pulido Dre'; const i = s.indexOf(M);
if (i >= 0) { const k = s.lastIndexOf('})();'); s = s.slice(0, i) + s.slice(k); }
const add = fs.readFileSync(dir + 'dre_rt.js', 'utf8');
const k = s.lastIndexOf('})();'); s = s.slice(0, k) + add + '\n' + s.slice(k);
fs.writeFileSync(dir + 'emp_rt.js', s); console.log('ok');
