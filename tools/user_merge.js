/* Re-applies the user's own direct edits to the built HTML so pipeline rebuilds never overwrite them.
   Run after tools/immerse_post.js. For each tools/user/rules_*.json (in name order): literal old->new replacements
   (each must match exactly once). Then tools/user/tail_*.html (latest) is placed after the emp-rt script, before </body>.
   Then tools/user/fixes_*.json: small fixes to the user's own blocks, applied after the tail. */
const fs = require('fs'), path = require('path');
const dir = __dirname + '/user', f = __dirname + '/../cur/emp.html';
let s = fs.readFileSync(f, 'utf8');
const files = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
let bad = 0;
for (const r of files.filter(x => /^rules_.*\.json$/.test(x))) {
  for (const [a, b] of JSON.parse(fs.readFileSync(path.join(dir, r), 'utf8'))) {
    const n = s.split(a).length - 1;
    if (n !== 1) { console.log('MISMATCH', r, n, JSON.stringify(a.slice(0, 80))); bad++; continue; }
    s = s.split(a).join(b);
  }
  console.log('applied', r);
}
const tails = files.filter(x => /^tail_.*\.html$/.test(x));
if (tails.length) {
  const t = fs.readFileSync(path.join(dir, tails[tails.length - 1]), 'utf8');
  const i = s.indexOf('id="emp-rt"'), e = s.indexOf('</script>', i) + 9, b = s.lastIndexOf('</body>');
  s = s.slice(0, e) + t + s.slice(b);
  console.log('tail', tails[tails.length - 1], t.length);
}
for (const r of files.filter(x => /^fixes_.*.json$/.test(x))) {
  for (const [a, b] of JSON.parse(fs.readFileSync(path.join(dir, r), 'utf8'))) {
    const n = s.split(a).length - 1;
    if (n === 0 && s.includes(b)) continue; /* already fixed in the user's own file */
    if (n !== 1) { console.log('MISMATCH', r, n, JSON.stringify(a.slice(0, 80))); bad++; continue; }
    s = s.split(a).join(b);
  }
  console.log('applied', r);
}
fs.writeFileSync(f, s);
if (bad) { console.log('user_merge: ' + bad + ' rule(s) did not match'); process.exitCode = 1; } else console.log('user_merge ok');
