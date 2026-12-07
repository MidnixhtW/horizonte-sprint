/* Install section 66 (Vida). Run after add65.js. Also lets Vida hide the level plaques on buildings. */
const fs = require('fs'), dir = __dirname + '/../cur/';
let s = fs.readFileSync(dir + 'emp_rt.js', 'utf8');
const M = '/* ---------- 66. Vida'; const i = s.indexOf(M);
if (i >= 0) { const k = s.lastIndexOf('})();'); s = s.slice(0, i) + s.slice(k); }
const A = 'try{if(cx!==cv.getContext("2d"))return;const l=bLevel(b)', B = 'try{if(window.HZvida&&HZvida())return;if(cx!==cv.getContext("2d"))return;const l=bLevel(b)';
if (s.includes(A)) s = s.replace(A, B); else if (!s.includes(B)) throw new Error('plaque hook not found');
const add = fs.readFileSync(dir + 'vida66_rt.js', 'utf8');
const k = s.lastIndexOf('})();'); s = s.slice(0, k) + add + '\n' + s.slice(k);
fs.writeFileSync(dir + 'emp_rt.js', s); console.log('ok');
