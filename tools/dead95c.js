// read-only: for each function that is replaced later without a kept copy, size of the original and where it is first called
const fs = require('fs');
const all = fs.readFileSync('cur/emp.html', 'utf8').replace(/[A-Za-z0-9+\/=]{300,}/g, '');
const esc = n => n.replace(/\$/g, '\\$');
function blockEnd(i) { let d = 0, q = null; for (let j = i; j < all.length; j++) { const c = all[j]; if (q) { if (c === '\\') { j++; continue } if (c === q) q = null; continue } if (c === '"' || c === "'" || c === '`') { q = c; continue } if (c === '{') d++; else if (c === '}') { d--; if (!d) return j + 1 } } return -1 }
const names = process.argv.slice(2);
let tot = 0;
for (const n of names) {
  const d = new RegExp('function\\s+' + esc(n) + '\\s*\\(').exec(all); if (!d) { console.log(n, 'no decl'); continue }
  const e = blockEnd(all.indexOf('{', d.index)); const size = e - d.index;
  const reas = [...all.matchAll(new RegExp('(?<![\\w$.])' + esc(n) + '\\s*=\\s*function', 'g'))].map(m => m.index);
  const calls = [...all.matchAll(new RegExp('(?<![\\w$.])' + esc(n) + '\\s*\\(', 'g'))].map(m => m.index).filter(i => i !== d.index + 9 && !(i > d.index && i < e));
  const before = calls.filter(i => i < reas[0]).length;
  tot += size;
  console.log(n.padEnd(14), String(size).padStart(6), 'decl@' + d.index, 'replaced@' + reas.join('/'), 'calls before first replace:', before);
}
console.log('total chars', tot);
