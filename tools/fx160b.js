/* fx160b (s146, Dre agent B): the English-only text left in the mods shelf, the drills and their toasts.
   1. «Equipo y estilo › Mejoras»: ~190 mods get Spanish names (English as a small sub-line) and Spanish descriptions; every «Mk» line
      reads «Mejora: … · Upgrade: …» (data tables in tools/fx160b_rt.js; fx159c's chance-mod lines are left alone).
   2. Drill / Power Drill prompts (ITEMS) show a Spanish-first situation (where, with whom) over the target; English is an en154
      sub-line; answer options are Spanish only (English distractors swapped, «conocí / supe» cards flipped, 5 rule cards sit out).
   3. Drill feedback, the drill-end night note and toasts («No misses today…», «Vida máx. 30 → 33», care-package / Pass rewards,
      «¡Nuevo en el barrio!» building names) Spanish first.
   No source anchors: CSS + runtime before </body> only. Refuses to apply twice; must run after fx159b (the last step of s145).
   Usage: node tools/fx160b.js [page.html]   Exports patch(s, rt) for tools/fx160b_test.js. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx160b" content="applied">';
const B = 'html body:not(#z160b)';
const CSS = `<style id="fx160b">
/* drill slab: the situation line (Spanish), its English sub-line, then the target */
${B} #view .slab .f160b{display:block;font-size:.82em;line-height:1.3;color:var(--gold)}
${B} #view .slab .s160b{margin:2px 0 0}
${B} #view .slab .t160b{display:block;margin-top:6px}
${B} #view .slab .tq160b{font-style:italic}
/* drill, answered: prompt and options left, the why box right, so the screen fits 1280x800 (it scrolled before: 826-1080 px tall) */
${B} #view>.stack:has(>.opts):has(>.why):has(#drN){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);grid-auto-flow:row dense;column-gap:14px;row-gap:8px;align-items:start}
${B} #view>.stack:has(>.opts):has(>.why):has(#drN)>*{grid-column:1/-1;margin-top:0}
${B} #view>.stack:has(>.opts):has(>.why):has(#drN)>.slab,${B} #view>.stack:has(>.opts):has(>.why):has(#drN)>.opts{grid-column:1}
${B} #view>.stack:has(>.opts):has(>.why):has(#drN)>.why{grid-column:2;grid-row:span 2;margin-top:0}
${B} #view>.stack:has(>.opts):has(>.why):has(#drN) .opt{min-height:0}
/* drill end: stats in two columns, the three buttons on one row (it scrolled before: 1023+ px tall) */
${B} #view>.stack:has(#drAgain){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-flow:row dense;gap:8px}
${B} #view>.stack:has(#drAgain)>*{grid-column:1/-1;margin-top:0}
/* the «+N fijas» card and the chest card share a row */
${B} #view>.stack:has(#drAgain)>.win.stack:has(>.score){grid-column:span 2}
${B} #view>.stack:has(#drAgain)>.win:not(.stack):has(>.score){grid-column:span 1;align-self:stretch;display:flex;flex-direction:column;justify-content:center}
${B} #view>.stack:has(#drAgain)>#drAgain,${B} #view>.stack:has(#drAgain)>#drKm,${B} #view>.stack:has(#drAgain)>#drOrd{grid-column:auto}
${B} #view>.stack:has(#drAgain)>.win.stack:has(>.item){display:grid;grid-template-columns:1fr 1fr;column-gap:24px;row-gap:0}
${B} #view>.stack:has(#drAgain) .item{padding-top:6px;padding-bottom:6px;min-height:0}
/* mods shelf: room for the Spanish line plus its English sub-line */
${B} #view .prod.m160b .pd{-webkit-line-clamp:6}
${B} #view .prod.m160b .pd .en154{font-size:12px;line-height:1.2}
${B} #view .prod.m160b .n160b{font-size:12px;line-height:1.15;margin-top:1px}
</style>`;
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx160b: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx160b: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx160b: runtime contains a closing script tag');
  if (/\u{1F399}/u.test(rt + CSS)) throw new Error('fx160b: never write the old mic glyph');
  new Function(rt);
  if (s.includes('<style id="fx160b">') || s.includes(MARK)) throw new Error('fx160b already applied');
  if (!s.includes('<meta name="fx159b"')) throw new Error('fx160b: run after fx159b');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx160b: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx160b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx160b_rt.js'), 'utf8')));
  console.log('fx160b ok');
}
