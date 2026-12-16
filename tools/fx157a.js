/* fx157a (s143): no-scroll pass, agent A screens (CSS only). Every screen fits 1280x800 at default and Large text.
   1. Scene «te enseña» (teach-first) screen: the 2-5 example cards stacked full width (1291 px). They sit side by side
      now (one flex line), the header, the hint line and «Ahora tú» stay full width.
   2. Scene question / answer (SCN scenes and the family boss scenes): the card splits in two columns, the question,
      line pictures, tools and Corazón note on the left, the answers, the explanation and «Siguiente / Otra vez» on the
      right (CSS columns with a break before the answers; DOM, focus and pad order unchanged). In boss scenes the lock box
      sits next to the scene art instead of above it.
   3. «Mira primero» practice preview: its words show in three columns and the two buttons share one row.
   4. Las Tierras map: the map sits left, the stats, rumour, ear and settings cards on the right; the map shrinks with
      Large / Larger text.
   5. Las Tierras fights: left column = your Vida/Tinto card (beside the title row), the foe card, then the hit
      feedback and «Seguir»; right column = question, pictures and answers (slimmer once graded).
   0. Battles: the battle grid has 16 rows (fx155) and its 8 px row gap also counted between the empty ones (120 px),
      so a Chisme note + ¡Golpe! bar ran off the Deck with Large text. Row gap 0, each item keeps an 8 px bottom margin.
   0b. Battles: the arena column is 440 px (was 560) so the answers, explanation and «Siguiente» get 650 px; answers
      2x2 once graded; the explanation's «Remember it» box sits beside the why/why-not lines; the Corazón/Tumbao note
      moves under your squad cards (left column), out of the answer column; with Large / Larger text the
      foe's twist note joins it there (side by side) and the arena is a bit shorter.
   6. e108 encounters (Large / Larger text): tighter card padding and gaps.
   Exact-string inject before </body>. Refuses to apply twice. Exports patch(s) for a test. Run last (after fx156a). */
const fs = require('fs');
const B = 'html body:not(#z157a):not(#y157a):not(#x157a)';
const P = B + ' #view', P1 = B + '.ts1 #view', P2 = B + '.ts2 #view';
const TEACH = P + '>.stack:has(>#tGo)';
const SCW = P + '>.stack:has(>canvas.scene-art)>.win.stack:has(>.opts)';
const SCO = P + '>.stack:has(>canvas.scene-art):has(>.s132lockbox)';
const PV = P + '>.stack:has(>#pv51go)';
const HUB = P + ' #tz-root:has(>.tz-card>svg)', HUB1 = P1 + ' #tz-root:has(>.tz-card>svg)', HUB2 = P2 + ' #tz-root:has(>.tz-card>svg)';
const FT = P + ' #tz-root:has(>#tz-fight)';
const BT = P + '>.stack.bt.stack';
const CSS = `<style id="fx157a">
${BT}{row-gap:0!important}
${BT}>:not(.arena):not(.deck){margin-bottom:8px!important}
${BT}{grid-template-columns:440px minmax(0,1fr) minmax(0,1fr)!important}
${BT}>.arena,${BT}>.deck{width:auto!important;max-width:100%!important;min-width:0!important;justify-self:stretch!important}
${BT}:has(>.why)>.opts{display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important}
${BT}>.why{padding:8px 12px!important;display:flex!important;flex-wrap:wrap;align-items:center;column-gap:12px}
${BT}>.why>*{flex:1 1 100%;min-width:0}
${BT}>.why>.small{flex:1 1 260px}
${BT}>.why>.hz-viz-inline{flex:0 0 auto;margin-top:6px!important}
${BT}:has(>.why)>.slab{padding-top:8px!important;padding-bottom:8px!important;min-height:0!important}
${BT}>#nq{min-height:0!important;padding-top:6px!important;padding-bottom:6px!important}
${BT}>.why .expl{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:14px;row-gap:4px}
${BT}>.why .expl>:not(.mem){grid-column:1}
${BT}>.why .expl>.mem{grid-column:2;grid-row:1/span 6;margin:0!important}
${BT}>.why .expl>.mem:only-child{grid-column:1/-1}
${BT}{position:relative!important}
${BT}>.s132v.s132v.s132v{position:absolute!important;grid-column:1!important;grid-row:2/span 15!important;top:582px;left:0;width:440px;box-sizing:border-box;margin:0!important}
${B}.ts1 #view>.stack.bt.stack>.s132v.s132v.s132v{top:480px}
${B}.ts1 #view>.stack.bt.stack>.arena.arena{height:400px!important}
${B}.ts1 #view>.stack.bt.stack>.deck.deck{margin-top:370px!important}
${B}.ts1 #view>.stack.bt.stack>.twist-note.twist-note.twist-note,${B}.ts2 #view>.stack.bt.stack>.twist-note.twist-note.twist-note{position:absolute!important;grid-column:1!important;grid-row:2/span 15!important;left:0;width:440px;box-sizing:border-box;margin:0!important}
${B}.ts1 #view>.stack.bt.stack>.twist-note.twist-note.twist-note{top:480px}
${B}.ts2 #view>.stack.bt.stack>.twist-note.twist-note.twist-note{top:432px}
${B}.ts1 #view>.stack.bt.stack:has(>.twist-note)>.s132v.s132v.s132v,${B}.ts2 #view>.stack.bt.stack:has(>.twist-note)>.s132v.s132v.s132v{width:216px}
${B}.ts1 #view>.stack.bt.stack:has(>.s132v)>.twist-note.twist-note.twist-note,${B}.ts2 #view>.stack.bt.stack:has(>.s132v)>.twist-note.twist-note.twist-note{left:224px;width:216px}
${B}.ts2 #view>.stack.bt.stack>.s132v.s132v.s132v{top:432px}
${TEACH}{flex-direction:row!important;flex-wrap:wrap!important;align-items:stretch!important;gap:10px!important}
${TEACH}>*{flex:1 1 100%!important;margin-top:0!important}
${TEACH}>.win{flex:1 1 0!important;min-width:0!important;padding:12px!important}
${SCW}{display:block!important;column-count:2;column-gap:20px;padding:12px 14px!important}
${SCW}>*{break-inside:avoid;margin:0 0 10px!important}
${SCW}>.opts{break-before:column}
${SCW}>#scn:has(+#rt50),${SCW}>#scn+#rt50{display:inline-flex!important;width:calc(50% - 6px)!important;vertical-align:top}
${SCW}>#scn+#rt50{margin-left:8px!important}
${P1}>.stack>canvas.scene-art{height:90px!important}
${P2}>.stack>canvas.scene-art{height:70px!important}
${SCW}:has(>.why)>.opts>.opt{min-height:36px!important;padding-top:3px!important;padding-bottom:3px!important}
${SCW}>.opts>.opt{min-height:44px!important;padding-top:6px!important;padding-bottom:6px!important}
${SCO}{display:grid!important;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:10px!important}
${SCO}>*{grid-column:1/-1}
${SCO}>.s132lockbox{grid-column:1;position:static!important}
${SCO}>canvas.scene-art{grid-column:2}
${PV}{flex-direction:row!important;flex-wrap:wrap!important;gap:10px!important}
${PV}>*{flex:1 1 100%!important;margin-top:0!important}
${PV}>#pv51go,${PV}>#pv51go~.btn{flex:1 1 0!important}
${PV}>.win.stack{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 16px!important;padding:12px!important}
${PV}>.win.stack>.row{min-width:0}
${HUB}{display:grid!important;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);grid-auto-flow:row dense;align-items:start;gap:10px 12px!important}
${HUB}>*{grid-column:2/4;margin:0!important}
${HUB}>.tz72r{grid-column:2}
${HUB}>.tz-card.stack:not(.tz72r):not(:has(>.row)){grid-column:3}
${HUB}:not(:has(>.tz72r))>.tz-card.stack:not(:has(>.row)){grid-column:2/4}
${HUB}>.row:first-child{grid-column:1/-1}
${HUB}>.tz-card:has(>svg){grid-column:1;grid-row:2/span 3}
${HUB}>.tz-card:has(>svg)>svg{height:560px!important;width:auto!important}
${HUB}>.tz-card:has(>svg)>.small{max-width:420px}
${HUB}>.tz-card{padding:10px 12px!important}
${HUB}>.tz-card>.row{flex-wrap:nowrap!important;align-items:center}
${HUB}>.tz-card>.row>div{flex:1 1 auto;min-width:0}
${HUB1}>.tz-card:has(>svg)>svg{height:440px!important}
${HUB2}>.tz-card:has(>svg)>svg{height:340px!important}
${HUB1}>.tz-card:has(>svg)>.small,${HUB2}>.tz-card:has(>svg)>.small{max-width:330px}
${FT}{display:grid!important;grid-template-columns:400px minmax(0,1fr);grid-auto-flow:row dense;align-items:start;gap:10px 12px!important}
${FT}>*{grid-column:2;margin:0!important}
${FT}>.row:first-child{grid-column:2;grid-row:1}
${FT}>.tz-me{grid-column:1;grid-row:1;align-self:center}
${FT}>#tz-fight{grid-column:1;grid-row:2;align-self:start}
${FT}>.tz72dock{grid-column:1;grid-row:3;align-self:start}
${FT}>.tz-card.stack:not(#tz-fight){grid-column:2;grid-row:2/span 2}
${FT}>.tz-card{padding:10px 12px!important}
${FT} .opts{gap:6px!important}
${FT} .opts>.opt{min-height:44px!important;padding-top:6px!important;padding-bottom:6px!important}
${FT}:has(.tz-fb) .opts>.opt{min-height:34px!important;padding-top:2px!important;padding-bottom:2px!important}
${FT} #tzNext{min-height:0!important;padding-top:6px!important;padding-bottom:6px!important}
${FT}:has(.tz-fb) .tz75{zoom:.8}
${FT} .tz-fb{max-height:none!important;overflow:visible!important;padding:8px 10px!important}
${FT} .tz-fb>.btn{margin-top:6px!important}
${P1}>.stack.e108,${P2}>.stack.e108{gap:8px!important}
${P1}>.stack.e108>.win.stack,${P2}>.stack.e108>.win.stack{padding:10px 12px!important;gap:8px!important}
${HUB2}>.tz-card:has(>svg)>svg{height:300px!important}
${HUB2}>.tz-card>.row>div .hz-gl{display:inline!important;margin-left:4px}
</style>`;
function patch(s) {
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx157a: no </body>');
  if (s.split('<style id="fx156a">').length - 1 !== 1) throw new Error('fx157a: needs fx156a applied first (exactly once)');
  if (s.includes('<style id="fx157a">')) throw new Error('fx157a already applied');
  s = s.slice(0, i) + CSS + '\n' + s.slice(i);
  return s;
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('<meta name="fx157a"')) throw new Error('fx157a already applied');
  s = patch(s);
  const n = s.split('</head>').length - 1; if (n < 1) throw new Error('fx157a: no </head>');
  s = s.replace('</head>', '<meta name="fx157a" content="applied">\n</head>');
  fs.writeFileSync(f, s); console.log('fx157a ok');
}
