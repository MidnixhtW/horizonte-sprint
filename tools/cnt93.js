// usage: node tools/cnt93.js needles.txt [ctxBefore] [ctxAfter] ; one needle per line, prints count + first 3 contexts
const fs = require('fs');
const s = fs.readFileSync('out/src92.txt', 'utf8');
const N = fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/).filter(Boolean);
const b = +process.argv[3] || 80, a = +process.argv[4] || 120;
for (const k of N) {
  const c = s.split(k).length - 1; console.log('=== ' + JSON.stringify(k) + ' x' + c);
  let i = -1, n = 0; while (n < 3 && (i = s.indexOf(k, i + 1)) >= 0) { console.log('  @' + i + ' ' + JSON.stringify(s.slice(Math.max(0, i - b), i + k.length + a))); n++ }
}
