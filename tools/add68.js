/* Install section 68 (Las Tierras de la Costa) and sections 69-71 (calm opening, Deck dashboard, one visual system)
   into cur/emp.html. Run after user_merge.js and after `python tools/tierras68.py`.
   Both scripts go at the end of <body>, Tierras first, so the polish script's menu wrapper is the outermost one. */
const fs = require('fs'), dir = __dirname + '/../cur/';
let s = fs.readFileSync(dir + 'emp.html', 'utf8');
const strip = id => { const o = s.indexOf('<script id="' + id + '">'); if (o >= 0) { const e = s.indexOf('</script>', o) + 9; s = s.slice(0, o) + s.slice(e); } };
strip('tierras-js'); strip('polish-js'); strip('road-js');
const js = fs.readFileSync(dir + 'tierras68_rt.js', 'utf8');
const pol = fs.readFileSync(dir + 'polish69_rt.js', 'utf8');
const road = fs.readFileSync(dir + 'road72_rt.js', 'utf8');
/* section 72: expose the Deck script's private music duck so voice lines can lower the music */
if (!s.includes('window.HZduck=')) { const a = 'function duck(sec){'; if (s.split(a).length !== 2) throw new Error('duck anchor'); s = s.replace(a, 'window.HZduck=s=>duck(s);' + a); }
const k = s.lastIndexOf('</body>'); if (k < 0) throw new Error('no </body>');
s = s.slice(0, k) + '<script id="tierras-js">\n' + js + '</script>\n<script id="polish-js">\n' + pol + '</script>\n<script id="road-js">\n' + road + '</script>\n' + s.slice(k);
fs.writeFileSync(dir + 'emp.html', s); console.log('add68 ok', js.length, pol.length);
