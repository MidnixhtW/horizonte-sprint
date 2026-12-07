// list Spanish-looking string literals in the recent patch steps, for a manual Spanish check
const fs = require('fs');
const out = [];
for (const f of ['tools/rc88.js', 'tools/br90.js', 'tools/esc91.js', 'tools/nt92.js']) {
  if (!fs.existsSync(f)) { out.push('missing ' + f); continue; }
  const s = fs.readFileSync(f, 'utf8');
  const re = /["'`«]([^"'`«»\n]*[áéíóúñ¿¡][^"'`»\n]*)["'`»]/g;
  const seen = new Set(); let m;
  while ((m = re.exec(s))) { const t = m[1].trim(); if (t.length > 2 && t.length < 200) seen.add(t); }
  out.push('== ' + f + ' (' + seen.size + ')', ...seen);
}
fs.writeFileSync('out/es92.txt', out.join('\n'));
console.log(out.length);
