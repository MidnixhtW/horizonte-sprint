/* Install section 48 (Inmersión: no punishment, lessons as input + relaxed check, tap-to-gloss, levels from input). Run after addops.js. */
const fs = require('fs'), dir = __dirname + '/../cur/';
let s = fs.readFileSync(dir + 'emp_rt.js', 'utf8');
const M = '/* ---------- 48. Inmersión'; const i = s.indexOf(M);
if (i >= 0) { const k = s.lastIndexOf('})();'); s = s.slice(0, i) + s.slice(k); }
s = s.split('const gold=Math.random()<.08*(1+modLv("treasure"));').join('const gold=!!(window.HZgold48&&HZgold48());');
const add = fs.readFileSync(dir + 'immerse_rt.js', 'utf8');
const k = s.lastIndexOf('})();'); s = s.slice(0, k) + add + '\n' + s.slice(k);
fs.writeFileSync(dir + 'emp_rt.js', s); console.log('ok');
