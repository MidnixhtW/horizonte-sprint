/* pack_folder: turn a folder build (index.html + assets/) into the single-file page, changing nothing else.
   Voices go back inside their script tags as base64, shop pictures become data URIs. The result is unpacked again in memory and must equal the source.
   Usage: node tools/pack_folder.js <folder> <out.html> */
const fs = require('fs'), path = require('path');
const [dir, out] = process.argv.slice(2);
const src = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
if (Buffer.byteLength(src) !== fs.statSync(path.join(dir, 'index.html')).size) throw new Error('index.html is not clean UTF-8');
const used = new Set(), b64 = p => { used.add(p); return fs.readFileSync(path.join(dir, p)).toString('base64') };
let voices = 0, pics = 0;
let page = src.replace(/(<script type="text\/x-hz-audio" data-f="([^"]+)") data-src="(assets\/voices\/([^"]+))"><\/script>/g, (m, tag, f, p, name) => {
  if (f !== name) throw new Error('clip name differs: ' + m); voices++; return tag + '>' + b64(p) + '</script>' });
page = page.replace(/"src":"(assets\/shop\/[^"]+\.png)"/g, (m, p) => { pics++; return '"src":"data:image/png;base64,' + b64(p) + '"' });
if (/["'(]assets\//.test(page)) throw new Error('an asset path is left in the page');
const files = []; (function walk(d) { for (const e of fs.readdirSync(path.join(dir, d), { withFileTypes: true })) { const p = d + '/' + e.name; e.isDirectory() ? walk(p) : files.push(p) } })('assets');
const idle = files.filter(p => !used.has(p));
/* unpack again and compare */
const names = [...src.matchAll(/"src":"(assets\/shop\/[^"]+\.png)"/g)].map(m => m[1]); let i = 0;
const back = page.replace(/(<script type="text\/x-hz-audio" data-f="([^"]+)")>([^<]+)<\/script>/g, (m, tag, f, b) => {
  if (!Buffer.from(b, 'base64').equals(fs.readFileSync(path.join(dir, 'assets/voices', f)))) throw new Error('clip differs: ' + f);
  return tag + ' data-src="assets/voices/' + f + '"></script>' })
  .replace(/"src":"data:image\/png;base64,([^"]+)"/g, (m, b) => { const p = names[i]; if (!p || b !== b64(p)) return m; i++; return '"src":"' + p + '"' });
if (back !== src) throw new Error('round trip differs from the source');
fs.writeFileSync(out, page);
console.log(`packed ${voices} voices, ${pics} pictures -> ${out} ${fs.statSync(out).size} bytes; round trip identical; not used by the page: ${idle.join(', ') || 'none'}`);
