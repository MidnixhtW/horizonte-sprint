/* Which family MOMENT and TALK lines have recorded audio? */
const fs = require('fs'), D = __dirname + '/../';
const g = JSON.parse(fs.readFileSync(D + 'audio/vgroups.json', 'utf8'));
const v = JSON.parse(fs.readFileSync(D + 'audio/vsegs.json', 'utf8'));
console.log('vgroups', Array.isArray(g) ? 'array' : 'object', Object.keys(g).length, JSON.stringify(g[Object.keys(g)[0]]).slice(0, 300));
console.log('vsegs', Object.keys(v).length, JSON.stringify(v[Object.keys(v)[0]]).slice(0, 200));
const all = new Set(JSON.stringify(g).match(/"[^"]{6,}"/g).map(x => JSON.parse(x)));
const rt = fs.readFileSync(D + 'cur/emp_rt.js', 'utf8');
const grab = (start, end) => { const i = rt.indexOf(start); return eval('(' + rt.slice(i + start.length - 1, rt.indexOf(end, i) + end.length - 1) + ')'); };
const M = grab('const MOMENT={', ']]};'), T = grab('const TALK={', ']]]};');
const mm = []; for (const p in M) M[p].forEach(m => { if (!all.has(m[0])) mm.push(p + ': ' + m[0]); });
let tm = 0, tt = 0; for (const p in T) T[p].forEach(x => { tt++; if (!all.has(x[1])) tm++; });
console.log('moments missing', mm.length, 'of', Object.values(M).flat().length); console.log(mm.slice(0, 3).join('\n'));
console.log('talk prompts missing', tm, 'of', tt);
