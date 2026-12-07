// read-only: print the real file around the first match of a needle: node tools/near95.js needle before after
const s = require('fs').readFileSync('cur/emp.html', 'utf8');
const [n, b, a] = process.argv.slice(2); const i = s.indexOf(n);
console.log(i < 0 ? 'not found' : s.slice(i - +b, i + +a));
