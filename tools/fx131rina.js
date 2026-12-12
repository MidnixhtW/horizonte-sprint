/* fx131rina (2026-12-11, s131; s150 rewrite): Rina is «Señorita Rina» / "Miss Rina" in this family (never señora, never doña; she and Baye are
   separated). Rewrites every «señora Rina» / «Señora Rina» to «señorita Rina» / «Señorita Rina», and the English "Mrs. Rina" / "Ms. Rina" /
   "Ms Rina" to "Miss Rina". s150: NO exception any more. The 7 lines in VOICED have a recorded clip that says «señora»; the clip is keyed
   by the exact old text in VMAP, so their VMAP entries are DELETED here (the corrected line plays silent, which is better than a spoken
   wrong form). Each one is listed in tools/voice_todo.json until it is re-recorded.
   Usage: node tools/fx131rina.js [page.html] (default cur/emp.html). Exports patch(s). Refuses to apply twice. */
const fs = require('fs');

const VOICED = [
  'Mucho gusto, señora Rina. Gracias por recibirme.',
  'Muchas gracias, señora Rina. ¡Qué casa tan bonita!',
  'Mucho gusto, señora Rina. Soy el novio de Emily.',
  '¡Muchas gracias, señora Rina! Muy amable.',
  'Es para la señora Rina.',
  'Gracias, señora Rina. Me siento en casa.',
  'La señora Rina está preparando sancocho para el domingo. Ve con hambre.'
];
const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function patch(s) {
  if (s.includes('<meta name="fx131rina"')) throw new Error('fx131rina already applied');
  let silenced = 0;
  for (const v of VOICED) {
    if (!s.includes(v)) throw new Error('fx131rina: voiced line not found: ' + v);
    const re = new RegExp('"' + esc(v) + '":\\["[A-Za-z0-9_]+\\.mp3",[\\d.]+,(?:[\\d.]+|null)\\],?', 'g');
    const n = (s.match(re) || []).length;
    if (n !== 1) throw new Error('fx131rina: expected exactly 1 VMAP entry for «' + v + '», found ' + n);
    s = s.replace(re, ''); silenced++;
  }
  const before = (s.match(/[Ss]eñora Rina/g) || []).length;
  s = s.replace(/señora Rina/g, 'señorita Rina').replace(/Señora Rina/g, 'Señorita Rina').replace(/SEÑORA RINA/g, 'SEÑORITA RINA');
  s = s.replace(/\bMrs\. Rina\b/g, 'Miss Rina').replace(/\bMs\.? Rina\b/g, 'Miss Rina');
  s = s.replace('</head>', '<meta name="fx131rina" content="applied">\n</head>');
  return { s, changed: before, silenced };
}
module.exports = { patch, VOICED };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const r = patch(fs.readFileSync(f, 'utf8'));
  fs.writeFileSync(f, r.s);
  console.log('fx131rina ok (' + r.changed + ' «señora Rina» → «señorita Rina», ' + r.silenced + ' voiced clips unmapped, see tools/voice_todo.json)');
}
