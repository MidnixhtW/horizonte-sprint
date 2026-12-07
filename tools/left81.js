// list remaining English-answer "means" items in the built page
const fs = require('fs');
const s = fs.readFileSync('cur/emp.html', 'utf8');
const m = /const\s+L\s*=\s*/.exec(s); let i = m.index + m[0].length, st = i, d = 0, q = null;
for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\') { i++; continue } if (c === q) q = null; continue } if (c === '"' || c === "'" || c === '`') { q = c; continue } if ('[{('.includes(c)) d++; else if (']})'.includes(c)) { d--; if (!d) { i++; break } } }
const L = JSON.parse(s.slice(st, i));
const ES = /[áéíóúñ¿¡]|\b(el|la|los|las|un|una|de|que|es|está|por|para|yo|tú|usted|mi|su|con|sin|muy|y|no|sí|me|te|se)\b/i;
for (const l of L) { (l.cards || []).forEach((c, k) => { if (/^«(.+)»\s*means\??\s*$/i.test(c[0])) console.log(l.id, 'card', k, JSON.stringify(c)) });
  (l.mcq || []).forEach((x, k) => { if ((x[1] || []).every(o => !ES.test(o)) && /mean/i.test(x[0])) console.log(l.id, 'mcq', k, JSON.stringify(x).slice(0, 220)) }); }
// lesson 0 + one flipped sample
console.log(JSON.stringify(L.find(l => l.id === '19A').mcq.slice(0, 3)));
console.log(JSON.stringify(L.find(l => l.id === '19A').cards.slice(0, 3)));
