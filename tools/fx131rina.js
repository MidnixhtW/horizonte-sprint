/* fx131rina (2026-12-11, s131): Rina is «Señorita Rina» / "Miss Rina" in this family (never señora, never doña; she and Baye are
   separated). Runs LAST in build79. Rewrites every «señora Rina» / «Señora Rina» to «señorita Rina» / «Señorita Rina», and the
   English "Mrs. Rina" / "Ms. Rina" / "Ms Rina" to "Miss Rina", EXCEPT the recorded lines in VOICED: their audio says «señora», so
   their text must stay exactly as recorded (VMAP matches on exact text). Re-record those 7 to finish the job.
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

function patch(s) {
  if (s.includes('<meta name="fx131rina"')) throw new Error('fx131rina already applied');
  const keep = [];
  VOICED.forEach((v, i) => {
    if (!s.includes(v)) throw new Error('fx131rina: voiced line not found: ' + v);
    const tok = '\u0001FX131V' + i + '\u0001';
    keep.push([tok, v]);
    s = s.split(v).join(tok);
  });
  const before = (s.match(/[Ss]eñora Rina/g) || []).length;
  s = s.replace(/señora Rina/g, 'señorita Rina').replace(/Señora Rina/g, 'Señorita Rina').replace(/SEÑORA RINA/g, 'SEÑORITA RINA');
  s = s.replace(/\bMrs\. Rina\b/g, 'Miss Rina').replace(/\bMs\.? Rina\b/g, 'Miss Rina');
  for (const [tok, v] of keep) s = s.split(tok).join(v);
  if (s.includes('\u0001FX131V')) throw new Error('fx131rina: token left behind');
  s = s.replace('</head>', '<meta name="fx131rina" content="applied">\n</head>');
  return { s, changed: before };
}
module.exports = { patch, VOICED };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const r = patch(fs.readFileSync(f, 'utf8'));
  fs.writeFileSync(f, r.s);
  console.log('fx131rina ok (' + r.changed + ' «señora Rina» → «señorita Rina», ' + VOICED.length + ' voiced lines kept)');
}
