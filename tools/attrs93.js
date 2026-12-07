// node tools/attrs93.js <needle> [len] : list data-*, ids and opt classes in the code after needle
const s = require('fs').readFileSync('out/src92.txt', 'utf8');
const i = s.indexOf(process.argv[2]); const t = s.slice(i, i + (+process.argv[3] || 6000));
console.log([...new Set(t.match(/data-[a-z0-9]+|class="opt[a-z ]*|id="[a-zA-Z0-9]+"/g))].join(' '));
