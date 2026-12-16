/* fx156a (s143): Deck-fit layout pass after fx155 (CSS only).
   1. Battle, question phase: notes that only show up mid-fight (combo line rc98, Chisme twist note, Truco hint) sat between
      the question and the answers, so with Racha >= 1 + bets + Truco the answer buttons ended at ~770-800 px and the item
      row (Pista/Truco/Tinto) at ~960. The question, ¿Qué tan seguro?, Enfocar and the answers now come first in the right
      column; the notes, squad buttons and items follow them (CSS order only; DOM, focus order and pad order unchanged).
   2. Battle squad deck: fx155 moved it under the arena (margin-top 532 px) and the HP/Racha cards ended at 835 px, off the
      Deck screen. It overlaps the arena floor again (as before fx155) and the arena is a bit shorter, so it ends inside 800.
   3. Battle, answer shown: the graded answer buttons are slimmer (36 px) and the Tumbao bubble follows the explanation,
      so «Siguiente» sits near the fold instead of ~250 px under it.
   4. Large / Larger text (Menu → Text size, which the game itself suggests on Deck) zooms #view 1.12 / 1.25: answers C/D
      ended at 826/882 px with Racha on. Item 1 fixes the answers; the arena shrinks per zoom so the HP cards stay on screen.
   Exact-string inject before </body>. Refuses to apply twice. Exports patch(s) for a test. Run last (after fx155). */
const fs = require('fs');
const P = 'html body:not(#z156a):not(#y156a):not(#x156a) #view .stack.bt';
const P1 = P.replace('html body', 'html body.ts1'), P2 = P.replace('html body', 'html body.ts2'); /* Large / Larger text zoom #view 1.12 / 1.25 */
const CSS = `<style id="fx156a">
${P}>.rc98,${P}>.twist-note,${P}>.s132n,${P}>.why:not(.ok):not(.no),${P}>#skillBtn,${P}>#swapBtn,${P}>#p129talk,${P}>.cmds,${P}>.acc-tools{order:1}
${P}>.arena{height:500px!important;min-height:0!important;max-height:none!important}
${P}>.deck{margin-top:470px!important}
${P1}>.arena{height:440px!important}${P1}>.deck{margin-top:410px!important}
${P2}>.arena{height:350px!important}${P2}>.deck{margin-top:320px!important}
${P}:has(>.why.ok,>.why.no)>.opts>.opt{min-height:36px!important;padding-top:3px!important;padding-bottom:3px!important}
</style>`;
function patch(s) {
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx156a: no </body>');
  if (s.split('<style id="fx155">').length - 1 !== 1) throw new Error('fx156a: needs fx155 applied first (exactly once)');
  s = s.slice(0, i) + CSS + '\n' + s.slice(i);
  return s;
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('<meta name="fx156a"')) throw new Error('fx156a already applied');
  s = patch(s);
  const n = s.split('</head>').length - 1; if (n < 1) throw new Error('fx156a: no </head>');
  s = s.replace('</head>', '<meta name="fx156a" content="applied">\n</head>');
  fs.writeFileSync(f, s); console.log('fx156a ok');
}
