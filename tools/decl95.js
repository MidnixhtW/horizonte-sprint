// read-only: show each declaration of the given names in the real file, with length and the text after it
const fs = require('fs');
const s = fs.readFileSync('cur/emp.html', 'utf8');
for (const n of process.argv.slice(2)) {
  const re = new RegExp('(?:function\\s+|(?:const|let|var)\\s+)' + n.replace(/\$/g, '\\$') + '\\s*[=(]', 'g');
  for (const m of s.matchAll(re)) console.log('== ' + n + ' @' + m.index + ': ' + JSON.stringify(s.slice(m.index - 30, m.index + 230)));
}
