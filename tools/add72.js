/* Install section 72 (Ruta y sonido, runtime half) into cur/emp_rt.js. Run after add67.js, before `node cur/emp.js`. */
const fs = require('fs'), dir = __dirname + '/../cur/';
let s = fs.readFileSync(dir + 'emp_rt.js', 'utf8');
const M = '/* ---------- 72. Ruta y sonido'; const i = s.indexOf(M);
if (i >= 0) { const k = s.lastIndexOf('})();'); s = s.slice(0, i) + s.slice(k); }
const add = fs.readFileSync(dir + 'ruta72_rt.js', 'utf8');
const k = s.lastIndexOf('})();'); s = s.slice(0, k) + add + '\n' + s.slice(k);
fs.writeFileSync(dir + 'emp_rt.js', s); console.log('add72 ok');
