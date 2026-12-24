/* chain.js: cross-platform late-step rebuild (for Claude cloud, Linux or Windows).
   Reads the step order from tools/build79.ps1 (every `node tools/X.js` call, in order), copies --base to --out,
   then runs each step that comes after --after on --out. Example (base = the s148 release HTML):
     node tools/chain.js --base out/Horizonte.Sprint.html --after fx168f --out out/x.html
   Pass --list to print the step order and exit. Steps that do not exist yet are skipped. */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null };
const root = path.join(__dirname, '..');
const ps = fs.readFileSync(path.join(__dirname, 'build79.ps1'), 'utf8');
const order = [...ps.matchAll(/node tools\/([\w.-]+)\.js(?=;|\s)/g)].map(m => m[1]).filter((s, i, a) => a.indexOf(s) === i && !/check|lint|ui134/.test(s));
if (A.includes('--list')) { console.log(order.join('\n')); process.exit(0) }
const base = arg('base'), after = arg('after'), out = arg('out');
if (!base || !after || !out) { console.error('usage: node tools/chain.js --base <file> --after <step> --out <file>  (or --list)'); process.exit(2) }
const at = order.indexOf(after); if (at < 0) { console.error('step not in build79.ps1: ' + after); process.exit(2) }
fs.copyFileSync(path.resolve(base), path.resolve(out));
for (const s of order.slice(at + 1)) {
  const f = path.join(__dirname, s + '.js'); if (!fs.existsSync(f)) { console.log('skip (missing) ' + s); continue }
  const r = cp.spawnSync(process.execPath, [f, path.resolve(out)], { cwd: root, stdio: 'inherit' });
  if (r.status) { console.error('step failed: ' + s); process.exit(1) }
}
console.log('chain OK -> ' + out);
