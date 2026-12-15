/* fx154c (s154, Dre auditor C): Las Tierras region cards are Spanish-first.
   The region path (cur/tierras68_rt.js nodeLabel and renderRegion) showed English-only sub-lines and an English «Go» chip.
   Exact-string reps with count checks on the built page. Refuses to apply twice. Exports patch(s) for a test.
   Run after fx126c and after the last step that touches Las Tierras text (any position after fx153shop is fine). */
const fs = require('fs');
function patch(s) {
  const rep = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error('fx154c: count ' + c + ' (want 1) for ' + a.slice(0, 70)); s = s.split(a).join(b); };
  rep('"Rest, refill tintos, level up"', '"Descansa, rellena los tintos y sube de nivel · rest, refill tintos, level up"');
  rep('"Encuentro · people who talk to you here"', '"Encuentro: gente que te habla aquí · people who talk to you here"');
  rep('"Detective case · 3 of 5 to clear"', '"Caso de detective: resuelve 3 de 5 · detective case, 3 of 5 to clear"');
  rep('"Élite · voices from earlier places come back"', '"Élite: vuelven las voces de antes · voices from earlier places come back"');
  rep('done?"✓":ok?"Go":"🔒"', 'done?"✓":ok?"Ir":"🔒"');
  rep('your ${Z.stain.p} pesos are here', 'tus ${Z.stain.p} pesos están aquí');
  return s;
}
module.exports = { patch };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('<meta name="fx154c"')) throw new Error('fx154c already applied');
  s = patch(s);
  s = s.replace('</head>', '<meta name="fx154c" content="applied">\n</head>');
  fs.writeFileSync(f, s); console.log('fx154c ok');
}
