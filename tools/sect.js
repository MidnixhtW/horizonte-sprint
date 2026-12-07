/* print runtime section N (by header number), optionally truncated: node sect.js 33 [maxChars] */
const s = require('fs').readFileSync(__dirname + '/../cur/emp_rt.js', 'utf8');
const n = process.argv[2], max = +(process.argv[3] || 1e9);
const i = s.indexOf('/* ---------- ' + n + '. ');
if (i < 0) { console.log('no section ' + n); process.exit(); }
let j = s.indexOf('/* ---------- ', i + 10); if (j < 0) j = s.length;
console.log('[chars ' + (j - i) + ']'); console.log(s.slice(i, Math.min(j, i + max)));
