// read-only: embedded audio files never named in code, and how image keys like g1 / p_x / n_x are looked up
const fs = require('fs');
const s = fs.readFileSync('cur/emp.html', 'utf8');
const all = s.replace(/[A-Za-z0-9+\/=]{300,}/g, '');
const aud = [...s.matchAll(/<script type="text\/x-hz-audio" data-f="([^"]+)">([\s\S]*?)<\/script>/g)].map(m => ({ f: m[1], n: m[2].length }));
console.log('audio embeds', aud.length, 'MB', (aud.reduce((a, x) => a + x.n, 0) / 1e6).toFixed(1));
const unref = [];
for (const a of aud) {
  const stem = a.f.replace(/\.mp3$/, '');
  const c = (all.match(new RegExp('(?<![\\w-])' + stem.replace(/[.\-$]/g, m => '\\' + m) + '(?![\\w-])', 'g')) || []).length;
  if (c <= 1) unref.push(a.f + ' ' + ((a.n / 1e3) | 0) + 'KB');
}
console.log('audio named only by its own tag:', unref.length); console.log(unref.join(', '));
// how audio is looked up: show the loader context
const li = all.indexOf('x-hz-audio'); let k = 0, at = -1; const ctx = [];
while ((at = all.indexOf('x-hz-audio', at + 1)) >= 0 && k < 400) { k++; const near = all.slice(at - 200, at + 200); if (!/data-f="/.test(all.slice(at, at + 30))) ctx.push(near.replace(/\s+/g, ' ')); }
console.log('--- loader refs'); ctx.slice(0, 4).forEach(x => console.log(x));
for (const pfx of ['"g"+', "'g'+", '"p_"+', '"n_"+', '`p_${', '`n_${', '`g${']) console.log(pfx, (all.split(pfx).length - 1));
for (const n of ['adeyemi', 'rollins', 'kowalski', 'Adeyemi']) console.log(n, all.split(n).length - 1);
