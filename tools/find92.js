// usage: node tools/find92.js <needle> [before] [after] [max]
const s = require('fs').readFileSync('out/src92.txt', 'utf8');
const [k, b = 300, a = 120, mx = 6] = process.argv.slice(2);
let i = -1, n = 0;
while ((i = s.indexOf(k, i + 1)) >= 0 && n++ < +mx) console.log('@' + i, JSON.stringify(s.slice(i - +b, i + +a)), '\n');
