/* polish78: ship-readiness fixes. Runs after deck77.
   1 <html lang="en"> (the shell is English; Spanish lines already carry lang="es"). WCAG 3.1.1.
   2 Right/wrong answers get a ✓ or ✗ mark, not colour alone (WCAG 1.4.1): scenes, battles, Las Tierras, relaxed check.
   3 Relaxed check: a first-try right answer counts at once instead of coming back for a second "make sure" pass.
     Misses still come back once. 8 questions instead of up to 16. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('polish78: expected ' + n + ' of ' + JSON.stringify(a.slice(0, 80)) + ', found ' + c); s = s.split(a).join(b); }
if (s.includes('id="polish78"')) throw new Error('polish78 already applied');

// 1 document language
if (!s.startsWith('<!DOCTYPE html><html><head>') && !/^<!doctype html>\s*<html>/i.test(s)) throw new Error('polish78: unexpected page start ' + JSON.stringify(s.slice(0, 40)));
s = s.replace(/<html>/i, '<html lang="en">');

// 2 relaxed check: mark the picked and the right option with classes the CSS below draws
rep('if(q.opts[m].ok)y.style.borderColor="#4ad991";else if(m===j)y.style.borderColor="#ff6b6b"',
    'if(q.opts[m].ok){y.style.borderColor="#4ad991";y.classList.add("ok78")}else if(m===j){y.style.borderColor="#ff6b6b";y.classList.add("no78")}');

// 3 relaxed check: no second "make sure" pass for first-try right answers
{ const rx = /if\(!C\.confirm\.has\(id\)\)\s*\{\s*needsConfirm\s*=\s*true;\s*C\.confirm\.add\(id\);\s*try\s*\{\s*C\.Q\.push\(makeQ\(q\.it,\s*true,\s*true\)\)\s*\}\s*catch\s*\(e\)\s*\{\s*\}\s*\}\s*else\s*\{/g;
  const m = s.match(rx); if (!m || m.length !== 1) throw new Error('polish78: confirm pass found ' + (m ? m.length : 0));
  s = s.replace(rx, 'if(false){} else {'); }

const css = `<style id="polish78">
.opt.ok:not(.orbopt),.opt.no:not(.orbopt),.ok78,.no78{position:relative}
.opt.ok::after,.ok78::after,.opt.no::after,.no78::after{position:absolute;right:12px;top:50%;transform:translateY(-50%);font:900 22px/1 system-ui,sans-serif;pointer-events:none;text-shadow:0 1px 0 #000}
.opt.ok::after,.ok78::after{content:"\\2713";color:#4ad991}
.opt.no::after,.no78::after{content:"\\2717";color:#ff6b6b}
.ok78,.no78,.opt.ok,.opt.no{padding-right:40px!important}
</style>`;
rep('</head>', css + '</head>', 1);
fs.writeFileSync(F, s);
console.log('polish78 ok', s.length);
