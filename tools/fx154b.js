/* fx154b (s154, Dre auditor B): a late step, runs after fx131rina and fx153shop (anywhere after both).
   1 Señorita Rina is never «señora» (hard rule). fx131rina only fixed «señora Rina»; these base-game lines call her plain «señora» in the
     sancocho lunch (parents), the phone call (llamada), Noche de Velitas, the Familia and posta quizzes, a Campaña pick and the Día-tip
     notes. Each exact line is rewritten with «señorita Rina» wherever it appears (scene data, line lists, English gloss keys, hints).
     The 4 player lines that have a recorded clip lose their VMAP entry (silent beats a spoken wrong form, same rule as fx131rina s150);
     they are listed in the report for re-recording.
   2 runtime tools/fx154b_rt.js: the old Friends page (talk to a base NPC / ☰ Friends) loses the English «Ask them to quiz you» school quiz and
     its «Ch 0 Primeros pasos» chapter label (Spanish role, no chapter number).
   Usage: node tools/fx154b.js [page.html] (default cur/emp.html). Exports patch(s, rt) for tests. Refuses to apply twice. */
const fs = require('fs');
const path = require('path');
const MARK = 'name="fx154b"';
/* [old, new, voicedClip]: long strings first (substring order matters) */
const R = [
  ['¡Está delicioso, señora! Muchas gracias.', '¡Está delicioso, señorita Rina! Muchas gracias.', 1],
  ['¡Está deliciosa, señora!', '¡Está deliciosa, señorita Rina!'],
  ['¡Soy delicioso, señora!', '¡Soy delicioso, señorita Rina!'],
  ['Sí, señora, con él habla. ¿Cómo está?', 'Sí, señorita Rina, con él habla. ¿Cómo está?', 1],
  ['Igualmente, señora. Chao, que esté muy bien.', 'Igualmente, señorita Rina. Chao, que esté muy bien.', 1],
  ['Igualmente, señora. Chao, que estés bien.', 'Igualmente, señorita Rina. Chao, que estés bien.'],
  ['With her, add «igualmente, señora».', 'With her, add «igualmente, señorita Rina».'],
  ['Sí, señora. ¿Dónde pongo las velas?', 'Sí, señorita Rina. ¿Dónde pongo las velas?', 1],
  ['Sí, señora. ¿Dónde pongo los velas?', 'Sí, señorita Rina. ¿Dónde pongo los velas?'],
  ['Sí, señora. ¿Dónde pone las velas?', 'Sí, señorita Rina. ¿Dónde pone las velas?'],
  ['Sí, señora. ¿Dónde pongo las velitos?', 'Sí, señorita Rina. ¿Dónde pongo las velitos?'],
  ['Sí, con mucho gusto. Muchas gracias, señora.', 'Sí, con mucho gusto. Muchas gracias, señorita Rina.'],
  ['Todavía no, señora. ¡Huele delicioso!', 'Todavía no, señorita Rina. ¡Huele delicioso!'],
  ['Ya no, señora. ¡Huele delicioso!', 'Ya no, señorita Rina. ¡Huele delicioso!'],
  ['No almorcé nunca, señora.', 'No almorcé nunca, señorita Rina.'],
  ['Sí, señora, pero tengo hambre.', 'Sí, señorita Rina, pero tengo hambre.'],
  ['¡Esta posta está buenísima, señora!', '¡Esta posta está buenísima, señorita Rina!'],
  ['¡Esta posta es buenísima, señora!', '¡Esta posta es buenísima, señorita Rina!'],
  ['¡Esta posta está buenísimo, señora!', '¡Esta posta está buenísimo, señorita Rina!'],
  ['¡Este posta está buenísima, señora!', '¡Este posta está buenísima, señorita Rina!'],
  ['Todavía no, señora.', 'Todavía no, señorita Rina.'],
  ['Ya no, señora.', 'Ya no, señorita Rina.'],
  ['Nunca, señora.', 'Nunca, señorita Rina.'],
  ['Gusto mucho, señora.', 'Gusto mucho, señorita Rina.'],
  ['Use señora and usted.', 'Use señorita Rina and usted.'],
  ['Señora + usted + thanking her for having you', 'Señorita + usted + thanking her for having you'],
  ['Señora + usted + thanks: respect first.', 'Señorita + usted + thanks: respect first.'],
  ['Señora plus her name, and a compliment on the house.', 'Señorita plus her name, and a compliment on the house.'],
  ['drop «señora» and keep usted', 'drop «señorita» and keep usted']
];
const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function patch(s, rt) {
  if (s.indexOf(MARK) >= 0) throw new Error('fx154b: already applied');
  if (s.indexOf('<meta name="fx131rina"') < 0) throw new Error('fx154b: needs fx131rina applied first');
  const RT = rt || fs.readFileSync(path.join(__dirname, 'fx154b_rt.js'), 'utf8');
  if (/<\/script/i.test(RT)) throw new Error('fx154b: runtime contains a closing script tag');
  if (RT.indexOf('Math.random') >= 0) throw new Error('fx154b: runtime must not contain Math.random');
  try { new Function(RT) } catch (e) { throw new Error('fx154b: runtime does not parse: ' + e.message) }
  let unmapped = 0, changed = 0;
  for (const [o, n, v] of R) {
    const c = s.split(o).length - 1;
    if (c < 1) throw new Error('fx154b: line not found: ' + o);
    const re = new RegExp('"' + esc(o) + '":\\["[A-Za-z0-9_]+\\.mp3",[\\d.]+,(?:[\\d.]+|null)\\],?', 'g');
    const k = (s.match(re) || []).length;
    if (v && k !== 1) throw new Error('fx154b: expected exactly 1 VMAP entry for «' + o + '», found ' + k);
    if (k) { s = s.replace(re, ''); unmapped += k }
    s = s.split(o).join(n); changed += c - k;
  }
  /* people tabs strip «La señora » to show the short name; Rina is now «La señorita Rina» */
  const rg = 'PPL[w].es.replace(/^La señora /,';
  if (s.split(rg).length - 1 === 1) s = s.replace(rg, 'PPL[w].es.replace(/^La señorita /,');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx154b: no </body>');
  const add = '<meta ' + MARK + ' content="applied"><script id="fx154b-rt">' + RT + '</script>';
  return { s: s.slice(0, i) + add + s.slice(i), unmapped, changed };
}
module.exports = { patch, R };
if (require.main === module) {
  const f = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
  const r = patch(fs.readFileSync(f, 'utf8')); fs.writeFileSync(f, r.s);
  console.log('fx154b applied to ' + f + ' (' + r.changed + ' lines rewritten, ' + r.unmapped + ' clips unmapped)');
}
