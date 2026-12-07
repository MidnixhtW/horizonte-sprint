// node tools/peek.js <regex> [before] [after] [max] [file]: print code around matches, skipping base64/audio
const fs = require('fs');
const [re, b = 200, a = 300, max = 8, file = 'cur/emp.html'] = process.argv.slice(2);
const s = fs.readFileSync(file, 'utf8');
const rx = new RegExp(re, 'g');
let m, n = 0;
while ((m = rx.exec(s)) && n < +max) {
  const i = m.index;
  const seg = s.slice(Math.max(0, i - +b), i + +a);
  if (/[A-Za-z0-9+/]{400}/.test(seg)) { continue; }
  console.log('@' + i + ': ' + seg.replace(/\s+/g, ' '));
  console.log('-----');
  n++;
}
console.log('shown', n);
