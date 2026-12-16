/* fx156b (s143, Dre answer-choice audit): fair options everywhere makeQ builds them.
   1. runtime tools/fx156b_rt.js wraps makeQ last: no English option next to a Spanish answer (fx155 let the English glosses in
      vocab cards' own wrong lists through), the item's own same-shape wrong answers come back, borrowed distractors match the
      answer's word count and question form, no duplicate options. Fixed-order refills, no chance.
   2. exam «¿Cómo lo dices?» (base game): the two wrong sentences are the closest in shape to the answer, no repeats.
   Exact-string anchors asserted exactly once. Refuses to apply twice. Exports patch(s, rt) for a test.
   Run last (after fx155). */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx156b" content="applied">';
function patch(s, rt) {
  const rep = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error('fx156b: count ' + c + ' (want 1) for ' + a.slice(0, 70)); s = s.split(a).join(b); };
  if (/Math\.random/.test(rt)) throw new Error('fx156b: runtime must not use chance');
  new Function(rt);
  rep('const others=exPick((E.wpool||[]).filter(x=>x!==es),2);', 'const others=window.HZfx156b?HZfx156b.near(exPick(E.wpool||[],9999),es,2):exPick((E.wpool||[]).filter(x=>x!==es),2);');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx156b: no </body>');
  s = s.slice(0, i) + '<script id="fx156b">\n' + rt + '\n</script>\n' + s.slice(i);
  return s;
}
module.exports = { patch };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx156b already applied');
  if (!s.includes('<meta name="fx155"')) throw new Error('fx156b: run after fx155');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx156b_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx156b ok');
}
