// read-only: print text around stripped-source offsets: node tools/ctx95.js before after off1 off2 ...
const fs = require('fs');
const all = fs.readFileSync('cur/emp.html', 'utf8').replace(/[A-Za-z0-9+\/=]{300,}/g, '');
const [b, a, ...offs] = process.argv.slice(2).map(Number);
for (const o of offs) console.log('@' + o + ': ' + all.slice(o - b, o + a).replace(/\s+/g, ' ') + '\n');
