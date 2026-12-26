/* fx154d (s154, Dre auditor D): a late step, runs after fx153shop.
   1 fx116 «Nuevo en el mapa» tip waits while another overlay is up (dialogue, toast, cheer, first-story stage) and never shows on a menu
   2 fx122 HUD chip: «4 FP · 11» (the 11 was planted phrases with a hidden emoji) becomes «4 FP · 11 sembradas»; ⚔ becomes «jefe listo»
   3 runtime tools/fx154d_rt.js: Spanish-first labels on the Y «Extras» screen and the ☰ menu, exam-prep cards folded into one closed section
   Usage: node tools/fx154d.js [page.html] (default cur/emp.html). Exports patch(s, rt) for tests. */
const fs = require('fs');
const path = require('path');
const MARK = 'name="fx154d"';
const A = {
  tip: 'function tip(){if(tipDone||!inWorld())return;',
  tip2: 'setTimeout(()=>card(`<div class="t116">🎈 Nuevo en el mapa',
  tip3: '10 hidden postcards.</div>`,11000),2500)',
  hud: 'c.textContent="🎖 "+s.fp+" FP"+(pn>0?" · 🌱"+pn:"")+(s.bossReady.length?" · ⚔":"")'
};
const N = {
  tip: 'function tip(){if(tipDone||!inWorld()||(window.HZtipBlock154d&&HZtipBlock154d()))return;',
  tip2: 'setTimeout(()=>{if(window.HZtipBlock154d&&HZtipBlock154d()){tipDone=false;g.tip=0;return}card(`<div class="t116">🎈 Nuevo en el mapa',
  tip3: '10 hidden postcards.</div>`,11000)},2500)',
  hud: 'c.textContent="🎖 "+s.fp+" FP"+(pn>0?" · "+pn+(pn===1?" sembrada":" sembradas"):"")+(s.bossReady.length?" · jefe listo":"")'
};
const CSS = `
.en154{display:block;font-size:13px;line-height:1.25;font-weight:400;opacity:.78;text-transform:none;letter-spacing:0;font-family:system-ui,-apple-system,sans-serif;margin-top:2px;white-space:normal}
body.hz-noen .en154,body.hz-hideen .en154{display:none!important}
body.hz-noen.hz-showen .en154{display:block!important}
.btn.gold .en154{color:#2a1700}
details.ex154d{padding:0}
details.ex154d>summary{cursor:pointer;font-weight:700;font-size:15px;padding:12px 14px;list-style:none}
details.ex154d>summary::-webkit-details-marker{display:none}
details.ex154d>summary::before{content:"\\25B6\\00a0"}
details.ex154d[open]>summary::before{content:"\\25BC\\00a0"}
details.ex154d>.win{margin:8px 10px 10px}
`;
function patch(s, rt) {
  if (s.indexOf(MARK) >= 0) throw new Error('fx154d: already applied');
  if (s.indexOf('<script id="fx153shop-rt">') < 0 && s.indexOf('fx153shop') < 0) throw new Error('fx154d: needs fx153shop applied first');
  for (const k in A) { const n = s.split(A[k]).length - 1; if (n !== 1) throw new Error('fx154d: anchor "' + k + '" found ' + n + ' times (need exactly 1)'); }
  const RT = rt || fs.readFileSync(path.join(__dirname, 'fx154d_rt.js'), 'utf8');
  if (/<\/script/i.test(RT)) throw new Error('fx154d: runtime contains a closing script tag');
  if (RT.indexOf('Math.random') >= 0) throw new Error('fx154d: runtime must not contain Math.random');
  try { new Function(RT) } catch (e) { throw new Error('fx154d: runtime does not parse: ' + e.message) }
  for (const k in A) s = s.split(A[k]).join(N[k]);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx154d: no </body>');
  const add = '<meta ' + MARK + ' content="applied"><style id="fx154d">' + CSS + '</style><script id="fx154d-rt">' + RT + '</script>';
  return s.slice(0, i) + add + s.slice(i);
}
module.exports = { patch, A, N };
if (require.main === module) {
  const f = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
  fs.writeFileSync(f, patch(fs.readFileSync(f, 'utf8'))); console.log('fx154d applied to ' + f);
}
