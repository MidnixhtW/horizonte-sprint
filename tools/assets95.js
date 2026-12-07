// read-only audit: where the base64 lives, the biggest blobs with the name in front of them, and the CSS without base64
const fs = require('fs');
const s = fs.readFileSync('cur/emp.html', 'utf8');
const css = [...s.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
console.log('CSS KB raw', (css.length / 1e3) | 0, '| without base64', (css.replace(/[A-Za-z0-9+\/=]{300,}/g, '').length / 1e3) | 0);
const blobs = [];
for (const m of s.matchAll(/[A-Za-z0-9+\/=]{300,}/g)) blobs.push({ i: m.index, n: m[0].length, pre: s.slice(Math.max(0, m.index - 90), m.index).replace(/\s+/g, ' ') });
console.log('blobs', blobs.length);
// group by a key just in front of the data URI: id="x", "x":", x:", src of an <audio id>
const key = p => { const m = p.match(/(?:id=["']?|["']?)([\w.\-]+)["']?\s*[:=]\s*["'`]?data:[\w\/+.-]+;base64,$/) || p.match(/([\w.\-]+)["']?\s*[:=,]\s*["'`]?data:[\w\/+.-]+;base64,$/) || p.match(/data-k=["']([\w.\-]+)["'][^<]*data:[\w\/+.-]+;base64,$/); return m ? m[1] : null; };
const all = s.replace(/[A-Za-z0-9+\/=]{300,}/g, '');
let unk = 0, unused = [];
for (const b of blobs) { const k = key(b.pre); b.k = k; if (!k) { unk += b.n; continue; } const c = (all.match(new RegExp('(?<![\\w$-])' + k.replace(/[.\-$]/g, m => '\\' + m) + '(?![\\w$-])', 'g')) || []).length; b.c = c; if (c <= 1) unused.push(b); }
console.log('MB with no readable key', (unk / 1e6).toFixed(1));
console.log('keyed blobs whose key appears only once:', unused.length, 'MB', (unused.reduce((a, b) => a + b.n, 0) / 1e6).toFixed(2));
unused.sort((a, b) => b.n - a.n).slice(0, 40).forEach(b => console.log(((b.n / 1e3) | 0) + ' KB  ' + b.k + '  ...' + b.pre.slice(-70)));
console.log('--- biggest 15 overall');
blobs.sort((a, b) => b.n - a.n).slice(0, 15).forEach(b => console.log(((b.n / 1e6).toFixed(2)) + ' MB  ' + b.k + ' (' + b.c + ')  ...' + b.pre.slice(-70)));
