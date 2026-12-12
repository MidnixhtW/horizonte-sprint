/* ui134_check: fails the build on regressions of the fx134 polish rules. BASE = sub-12px font-size count on 2026-12-12. */
const s = require('fs').readFileSync(process.argv[2] || 'cur/emp.html', 'utf8'); const bad = [], BASE = 37;
if (!s.includes('<style id="fx134ui">')) bad.push('fx134ui missing');
const fonts = /<meta name="fx134ui" content="fonts">/.test(s), web = /fonts\.(googleapis|gstatic)\.com/.test(s);
if (fonts && web) bad.push('web font link is back (offline Deck breaks)');
if (!fonts) console.warn('ui134_check: fonts not embedded yet (P1 pending)');
let small = 0; for (const m of s.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)) if (+m[1] < 12) small++;
if (small > BASE) bad.push('sub-12px font-size rules rose from ' + BASE + ' to ' + small);
else if (small < BASE) console.log('ui134_check: sub-12px rules down to ' + small + ', lower BASE');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log('ui134_check ok');
