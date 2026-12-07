// read-only: node tools/find97.js needles.txt [before] [after] [max]  (one needle per line; prints every match with context)
const fs = require('fs');
const s = fs.readFileSync('cur/emp.html', 'utf8');
const [f, b = 200, a = 300, mx = 4] = process.argv.slice(2);
for (const n of fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean)) {
  let i = -1, k = 0; const hits = [];
  while ((i = s.indexOf(n, i + 1)) >= 0) { k++; if (hits.length < +mx) hits.push(i); }
  console.log('=== ' + n + ' :: ' + k);
  for (const h of hits) console.log('@' + h + ' ' + s.slice(h - +b, h + +a).replace(/data:[^"']{200,}/g, '<data>') + '\n---');
}
