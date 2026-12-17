/* fx161b (s147, Dre agent B): the English-only teaching text under drill and battle answers, Spanish first.
   1. «Por qué … no va / sí va» explanations and the «Pa' que no se te olvide» memory aids (about 1,300 hand-written lines plus
      the verb-engine and memory-aid templates): one plain Spanish line (Costeño coach, tú) with the example, and a short English
      sub-line (en154). Grammar lectures («Por marks a reason, an exchange…») became one line plus an example.
      Data table EX161b (written by six costeño-advisor passes) + rule tables RX161b / MX161b in tools/fx161b_rt.js, which wraps
      explainHTML() / memHTML() (never replaces them).
   2. HUD «Next goal: N right answers until your next care package.», the closed-building line «Cerrado por ahora. This opens at
      level N…», and the Lock-in plan card leftovers, Spanish first.
   No source anchors: CSS + runtime before </body> only, and a marker in <head>. Refuses to apply twice; must run after fx160b.
   Usage: node tools/fx161b.js [page.html]   Exports patch(s, rt) for tools/fx161b_test.js. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx161b" content="applied">';
const B = 'html body:not(#z161b)';
const CSS = `<style id="fx161b">
/* the English sub-line under an explanation or memory aid: small, on its own line, never under 12 px */
${B} #view :is(.xw,.xr,.memx)>.s161b{display:block;font-size:12px;line-height:1.2;opacity:.8;margin-top:1px}
${B} #view .why .lbl+div>.s161b{display:block;font-size:12px;line-height:1.2;opacity:.8}
/* fit steps set by the runtime only when the answered screen would scroll (fit161b) */
${B} #view .f161b1 .mem .s161b{display:none!important}
${B} #view .f161b2 .mem .memx~.memx{display:none!important}
${B} #view .f161b3 .expl .s161b{display:none!important}
${B} #view .f161b4 .expl>.mem{display:none!important}
${B} #view .why.f161b5,${B} #view .f161b5 :is(.expl,.xw,.xr,.why>b){font-size:12px!important;line-height:1.2!important}
${B} #view .f161b6 :is(.s160b,.xr .muted,.xs){display:none!important}
${B} #view .f161b7 .expl>.xr{display:none!important}
/* step 8: the answered screen's options and situation line get tighter padding (text size unchanged) */
${B} #view>.stack:has(>.why.f161b8) .opts{gap:4px!important}
${B} #view>.stack:has(>.why.f161b8) .opt{padding-top:3px!important;padding-bottom:3px!important;line-height:1.18!important;min-height:0!important}
${B} #view>.stack:has(>.why.f161b8)>.slab{padding-top:6px!important;padding-bottom:6px!important;line-height:1.2!important}
/* steps 9-10 (answered screen only, the pick is already made): options and situation line at 15 px, then 13 px */
${B} #view>.stack:has(>.why.f161b9) :is(.opt,.slab){font-size:15px!important}
${B} #view>.stack:has(>.why.f161b10) :is(.opt,.slab){font-size:13px!important}
${B} #view>.stack:has(>.why.f161b10) .slab :is(.f160b,.s160b,.t160b){font-size:13px!important}
${B} #hud #orderTxt span.small[title]{cursor:default}
</style>`;
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx161b: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx161b: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx161b: runtime contains a closing script tag');
  if (/\u{1F399}/u.test(rt + CSS)) throw new Error('fx161b: never write the old mic glyph');
  new Function(rt);
  if (s.includes('<style id="fx161b">') || s.includes(MARK)) throw new Error('fx161b already applied');
  if (!s.includes('<meta name="fx160b"')) throw new Error('fx161b: run after fx160b');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx161b: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx161b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx161b_rt.js'), 'utf8')));
  console.log('fx161b ok');
}
