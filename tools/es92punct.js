// Spanish sentences that end in ? or ! without an opening ¿ or ¡
const fs = require('fs');
let s = fs.readFileSync('cur/emp.html', 'utf8').replace(/[A-Za-z0-9+\/=]{300,}/g, '');
fs.writeFileSync('out/src92.txt', s);
const ES = /\b(qué|cómo|dónde|cuánto|cuándo|quién|usted|tú|está|estás|eres|tienes|quieres|puedes|vamos|mira|oye|eche|gracias|bueno|claro|listo|vale|hay|es|la|el|de|que|me|te|le|se|un|una|y|con|por|para)\b/giu;
const seen = new Map();
const re = /([^"`«»\n<>{}]{3,160}?)([?!])(?=["`»<\s,)])/gu;
let m;
while ((m = re.exec(s))) {
  const t = m[1];
  // the clause the mark closes: text after the last sentence break
  const cl = t.split(/[.:;·|]\s|\n|[?!]\s/).pop();
  if (!cl || cl.length < 6) continue;
  const open = m[2] === '?' ? '¿' : '¡';
  if (cl.includes(open)) continue;
  if (/[A-Za-z]{2,}/.test(cl) === false) continue;
  const hits = (cl.match(ES) || []).length;
  const words = cl.trim().split(/\s+/).length;
  if (hits < 2 || hits / words < 0.4) continue;
  if (/\b(the|you|is|are|what|how|do|it|and|to|of|this|that|your|can|did|was|for|with|in)\b/i.test(cl)) continue;
  if (/[=;(){}]|=>|\|\|/.test(cl)) continue;
  const k = (cl.trim() + m[2]);
  seen.set(k, (seen.get(k) || 0) + 1);
}
const out = [...seen].map(([k, n]) => n + '\t' + k);
fs.writeFileSync('out/punct92.txt', out.join('\n'));
console.log(out.length);
