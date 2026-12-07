// count check items whose answer options are English (rule: answer options stay Spanish-only)
const L = require('../out/L.json');
const ES = /[áéíóúñ¿¡]|\b(el|la|los|las|un|una|de|que|es|está|por|para|yo|tú|usted|mi|su|con|sin|muy|y|no|sí)\b/i;
let cards = 0, mcq = 0, ex = [], lessons = {};
const isMean = p => /«[^»]+»\s*(means|mean)\??/i.test(p) || /What does «[^»]+» mean/i.test(p) || /They mean/i.test(p);
for (const l of L) {
  for (const c of l.cards || []) if (isMean(c[0]) && !ES.test(c[1])) { cards++; lessons[l.id] = (lessons[l.id] || 0) + 1; if (ex.length < 6) ex.push(l.id + ' card ' + JSON.stringify(c)); }
  for (const m of l.mcq || []) { const o = m[1] || []; if (o.length && o.every(x => !ES.test(x)) && isMean(m[0])) { mcq++; lessons[l.id] = (lessons[l.id] || 0) + 1; if (ex.length < 12) ex.push(l.id + ' mcq ' + JSON.stringify(m).slice(0, 160)); } }
}
console.log({ cards, mcq, lessons: Object.keys(lessons).length });
console.log(JSON.stringify(lessons));
console.log(ex.join('\n'));
// other English-option mcqs that are not "means" (show a few)
let other = 0, oex = [];
for (const l of L) for (const m of l.mcq || []) { const o = m[1] || []; if (o.length && o.every(x => !ES.test(x)) && !isMean(m[0])) { other++; if (oex.length < 15) oex.push(l.id + ' ' + JSON.stringify(m).slice(0, 170)); } }
console.log('other english-option mcq', other); console.log(oex.join('\n'));
