/* fx161c (s147, Dre agent C): drill and battle item content, battle HUD polish, the Repaso miss line.
   1. tools/fx161c_rt.js fixes item data once at load (see its header): no vosotros / vos / sois among options, «señorita Rina»,
      Rina and Baye never a couple or one home, ~60 distractors that were also correct, Costeño wording (a menudo, ducharse, polas,
      verano, prisa, echo de menos, tacos, tortillas…); an outer makeQ pass keeps what the player sees in line with it.
   2. Battle: the «COMBO xN» badge (one hit behind the scene) hides in battles; the pad's ☰ chip moves off the «Huir» corner;
      English battle stems get the drills' Spanish-first situation with an en154 sub-line.
   3. Repaso / quick check: a miss said "This one comes back at the end, and in your review" even inside the review. Now Spanish
      first, and inside the review it only says it comes back at the end of this review.
   CSS prefix html body:not(#z161c). Every anchor matches exactly once. Refuses to apply twice. Run after fx160b.
   Usage: node tools/fx161c.js [page.html]   Exports patch(s, rt) for tools/fx161c_test.js. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx161c" content="applied">';
const B = 'html body:not(#z161c)';
const CSS = `<style id="fx161c">
/* the global combo badge lags a hit behind; the battle scene already shows the combo */
${B} .combo-badge.off161c{display:none!important}
/* the pad's ☰ chip for «Huir» sits beside the button, not over its corner */
${B} .hz-chips>.hz-chip.run161c{transform:translate(0,-50%)!important}
/* Spanish-first battle stem: situation, target, small English line */
${B} #view .bt #qtxt.q161c .f161c{font-size:.82em;line-height:1.25}
${B} #view .bt #qtxt.q161c .t161c{font-size:.82em;color:var(--gold,#ffd166)}
${B} #view .bt #qtxt.q161c .s161c{display:block;font-size:13px;font-weight:400;line-height:1.3;opacity:.8;margin-top:4px}
</style>`;
const SRC = [
  ['${!ok?`<div class="small muted">This one comes back at the end, and in your review.</div>`:""}',
   '${!ok?(C.heal?`<div class="small">Esta te la vuelvo a preguntar al final del repaso.<span class="small muted en154"> · This one comes back at the end of this review.</span></div>`:`<div class="small">Esta vuelve a salir al final y también en tu repaso.<span class="small muted en154"> · This one comes back at the end, and in your review.</span></div>`):""}']
];
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx161c: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx161c: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx161c: runtime contains a closing script tag');
  if (/\u{1F399}/u.test(rt + CSS + JSON.stringify(SRC))) throw new Error('fx161c: never write the old mic glyph');
  new Function(rt);
  if (s.includes('<style id="fx161c">') || s.includes(MARK)) throw new Error('fx161c already applied');
  for (const [a, b] of SRC) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx161c: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx161c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, SRC };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes('fx160b')) throw new Error('fx161c: run after fx160b');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx161c_rt.js'), 'utf8')));
  console.log('fx161c ok');
}
