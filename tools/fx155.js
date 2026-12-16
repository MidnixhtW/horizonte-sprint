/* fx155 (s143): the battle screen fits the Deck again, and fill-in options stay the same shape.
   1. Layout: the «Enfocar» row (shown once Racha >= 1) is a .row, and the battle grid sent every .row across both columns,
      so it dropped below the arena and pushed the answers past 800 px. Every .row after the header now stays in the right
      column; the right column packs at the top (a last 1fr row absorbs the arena's height), and the squad deck sits right
      under the arena instead of on a shared grid row.
   2. Options: the language filter (section 61) dropped hand-written distractors its glossary didn't know («iremos») and
      refilled with any short phrase, so «¿Conoces Getsemaní?» showed up for a one-word blank. An item's own wrong list is
      now always kept, and refills must match the answer's word count (±0 for 1-2 words, ±2 longer) and question form.
      Tight Deck fit (worst case: bets + Enfocar + partner + ¿Hablamos? + items ends at 740 px): 8 px gaps, no stacked
      margins, slimmer answer buttons, the partner and ¿Hablamos? buttons share a row, the empty tools row is hidden.
   Exact-string reps with count checks on the built page. Refuses to apply twice. Exports patch(s) for a test.
   Run last (after fx154c). */
const fs = require('fs');
const CSS = `<style id="fx155">
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt{grid-template-columns:560px minmax(0,1fr) minmax(0,1fr)!important;grid-template-rows:auto repeat(14,auto) 1fr!important;row-gap:8px!important;min-height:0!important;align-content:start!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>:not(:first-child){margin-top:0!important;margin-bottom:0!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>:not(.row):not(.arena):not(.deck),html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>.row~.row{grid-column:2/4!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>#swapBtn{grid-column:2!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>#p129talk{grid-column:3!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>.acc-tools:not(:has(*)){display:none!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>#qtxt{min-height:0!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>.opts{gap:6px!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>.opts>.opt{min-height:44px!important;padding-top:6px!important;padding-bottom:6px!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>.arena{grid-row:2/span 15!important;align-self:start!important}
html body:not(#z155):not(#y155):not(#x155) #view .stack.bt>.deck{grid-row:2/span 15!important;align-self:start!important;margin-top:532px!important}
</style>`;
function patch(s) {
  const rep = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error('fx155: count ' + c + ' (want 1) for ' + a.slice(0, 70)); s = s.split(a).join(b); };
  rep('const keep=q.opts.filter(o=>o.ok||isEs61(strip51(o.t))===L);',
    'const own155=new Set([].concat(it.wrong||[]).map(w=>strip51(w).toLowerCase()));const keep=q.opts.filter(o=>o.ok||own155.has(strip51(o.t).toLowerCase())||isEs61(strip51(o.t))===L);');
  rep('o.a.split(" ").length<=Math.max(4,ok.t.split(" ").length+2)&&isEs61(o.a)===L',
    'Math.abs(o.a.split(" ").length-ok.t.split(" ").length)<=(ok.t.split(" ").length>2?2:0)&&/[¿?]/.test(o.a)===/[¿?]/.test(ok.t)&&isEs61(o.a)===L');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx155: no </body>');
  s = s.slice(0, i) + CSS + '\n' + s.slice(i);
  return s;
}
module.exports = { patch };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('<meta name="fx155"')) throw new Error('fx155 already applied');
  s = patch(s);
  s = s.replace('</head>', '<meta name="fx155" content="applied">\n</head>');
  fs.writeFileSync(f, s); console.log('fx155 ok');
}
