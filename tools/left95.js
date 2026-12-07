// read-only: names that are still referenced (including after ... spread) in the current build
const fs = require('fs');
const all = fs.readFileSync('cur/emp.html', 'utf8').replace(/[A-Za-z0-9+\/=]{300,}/g, '');
for (const n of process.argv.slice(2)) {
  const hits = [...all.matchAll(new RegExp('(?<![\\w$])' + n.replace(/\$/g, '\\$') + '(?![\\w$])', 'g'))]
    .filter(m => !(all[m.index - 1] === '.' && all[m.index - 2] !== '.'));
  console.log(n.padEnd(14), hits.length, hits.slice(0, 3).map(m => JSON.stringify(all.slice(m.index - 50, m.index + 30))).join(' | '));
}
