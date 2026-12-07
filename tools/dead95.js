// read-only audit: size by kind, and functions or consts declared but never used anywhere else in the page
const fs = require('fs');
const s = fs.readFileSync('cur/emp.html', 'utf8');
const scripts = [...s.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const b64 = (s.match(/[A-Za-z0-9+\/=]{300,}/g) || []).reduce((a, x) => a + x.length, 0);
const js = scripts.map(x => x.replace(/[A-Za-z0-9+\/=]{300,}/g, '')).join('\n');
const css = [...s.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
console.log('total MB', (s.length / 1e6).toFixed(1), '| base64 MB', (b64 / 1e6).toFixed(1), '| scripts', scripts.length, 'JS KB (no base64)', (js.length / 1e3) | 0, '| CSS KB', (css.length / 1e3) | 0);
const all = s.replace(/[A-Za-z0-9+\/=]{300,}/g, '');
const names = new Map();
for (const m of js.matchAll(/(?:^|[;\s}{)])function\s+([A-Za-z_$][\w$]*)\s*\(/g)) names.set(m[1], 'fn');
for (const m of js.matchAll(/(?:^|[;\s}{(])(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g)) if (!names.has(m[1])) names.set(m[1], 'const');
const count = n => [...all.matchAll(new RegExp('(?<![\\w$])' + n.replace(/\$/g, '\\$') + '(?![\\w$])', 'g'))].filter(m => !(all[m.index - 1] === '.' && all[m.index - 2] !== '.')).length;
const dead = [];
for (const [n, k] of names) { const c = count(n); if (c <= 1) dead.push(n + ' (' + k + ')'); }
console.log('declared names', names.size, '| used nowhere else', dead.length);
console.log(dead.join(', '));
const ifFalse = (js.match(/if\(false&&/g) || []).length;
console.log('if(false&&...) branches', ifFalse);
