// read-only: (1) for each never-used name, its size and what it calls; (2) functions replaced later with no copy of the original kept
const fs = require('fs');
const s = fs.readFileSync('cur/emp.html', 'utf8');
const all = s.replace(/[A-Za-z0-9+\/=]{300,}/g, '');
const esc = n => n.replace(/\$/g, '\\$');
const count = n => (all.match(new RegExp('(?<![\\w$.])' + esc(n) + '(?![\\w$])', 'g')) || []).length;
// matching brace end from an index of "{"
function blockEnd(i) { let d = 0, q = null; for (let j = i; j < all.length; j++) { const c = all[j]; if (q) { if (c === '\\') { j++; continue } if (c === q) q = null; continue } if (c === '"' || c === "'" || c === '`') { q = c; continue } if (c === '{') d++; else if (c === '}') { d--; if (!d) return j + 1 } } return -1 }
const DEAD = process.argv.slice(2);
for (const n of DEAD) {
  const m = new RegExp('function\\s+' + esc(n) + '\\s*\\(|(?:const|let|var)\\s+' + esc(n) + '\\s*=').exec(all);
  if (!m) { console.log(n, 'not found'); continue }
  const ob = all.indexOf('{', m.index); const e = blockEnd(ob);
  const body = all.slice(m.index, e);
  console.log('== ' + n + ' ' + body.length + ' chars @' + m.index + ' | ' + body.slice(0, 160).replace(/\s+/g, ' '));
}
console.log('--- replaced without keeping the original');
const decl = new Set([...all.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
const out = [];
for (const m of all.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*=\s*function\s*\(/g)) {
  const n = m[1]; if (!decl.has(n)) continue;
  const pre = all.slice(0, m.index);
  const kept = new RegExp('=\\s*' + esc(n) + '\\s*[;,)]').test(all.replace(new RegExp(esc(n) + '\\s*=\\s*function', 'g'), ''));
  if (!kept) out.push(n + '@' + m.index);
}
console.log(out.join(', '));
