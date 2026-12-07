/* Install section 45 (healthy engagement) at the end of the runtime. Run after addprogress.js. */
const fs = require('fs'), dir = __dirname + '/../cur/';
let s = fs.readFileSync(dir + 'emp_rt.js', 'utf8');
const M = '/* ---------- 45. Healthy engagement'; const i = s.indexOf(M);
if (i >= 0) { const k = s.lastIndexOf('})();'); s = s.slice(0, i) + s.slice(k); }
const mem = JSON.stringify(require(__dirname + '/../audio/memstories.json'));
const add = fs.readFileSync(dir + 'engage_rt.js', 'utf8').replace('__MEM45__', () => mem);
const k = s.lastIndexOf('})();'); s = s.slice(0, k) + add + '\n' + s.slice(k);
fs.writeFileSync(dir + 'emp_rt.js', s); console.log('ok');
