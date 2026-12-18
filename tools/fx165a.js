/* fx165a (s165 integration: layout, fit and battle): late step after the fx164 chain. Runtime tools/fx165a_rt.js + CSS.
   1  the ☰ menu panes (fx164e1) page themselves; fx157b's whole-screen fit used to take a pane's pager down and fx164e1's pass put it
      back, about 20 times a second (Ajustes flickered between paged and a 2500 px scroll; the Recuperar row was off screen).
   2  Larger-text fit: battle foe hint + voice bubble, recap with the «Mañana» teaser, Parche hub, drill end card (see CSS).
   Refuses to apply twice. Exports patch(html, rt) for the test.
   Usage: node tools/fx165a.js [page.html]   (default cur/emp.html). Runs after fx164e2. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx165a" content="applied">';
const B = 'html body:not(#z165a):not(#y165a):not(#x165a)';
const CSS = `<style id="fx165a">
/* battle at ts1 / ts2: with the 💭 voice bubble beside the foe's hint, both sat in two 216 px boxes under the deck (CSS px; #view is zoomed 1.125 / 1.25) and a long hint
   ran past 800 px. The hint keeps the full left column; the bubble moves to the empty space under the commands (right column). */
${B}.ts1 #view>.stack.bt.stack:has(>.twist-note)>.s132v.s132v.s132v.s132v,${B}.ts2 #view>.stack.bt.stack:has(>.twist-note)>.s132v.s132v.s132v.s132v{left:462px!important;right:0!important;width:auto!important;top:394px!important;bottom:auto!important}
${B}.ts1 #view>.stack.bt.stack:has(>.s132v)>.twist-note.twist-note.twist-note.twist-note,${B}.ts2 #view>.stack.bt.stack:has(>.s132v)>.twist-note.twist-note.twist-note.twist-note{left:0!important;width:440px!important}
/* campaign recap with the «Mañana» teaser at ts2 (fx162b + the s164 lines): 830-850 px. Tighter header, seed row, boxes and buttons. */
${B}.ts2 #view #cpRoot:has(.cpBig)>.row:first-child{padding-top:2px;padding-bottom:2px}
${B}.ts2 #view #cpRoot:has(.cpBig)>.row:first-child .btn.sm{padding-top:4px;padding-bottom:4px}
${B}.ts2 #view #cpRoot:has(.cpBig)>.win.stack{padding-top:8px!important;padding-bottom:8px!important;gap:6px!important}
${B}.ts2 #view #cpRoot:has(.cpBig) .cpTease{padding-top:6px;padding-bottom:6px}
${B}.ts2 #view #cpRoot:has(.cpBig) .row:has(>.cpBig){gap:8px;margin:0}
${B}.ts2 #view #cpRoot:has(.cpBig) .row:has(>.cpBig) .small{line-height:1.25}
${B}.ts2 #view #cpRoot:has(.cpBig) .cpBig{line-height:1}
${B}.ts2 #view #cpRoot:has(.cpBig) .row:has(>.cpBig) .small br{display:none}
${B}.ts2 #view.vin:has(#cpRoot .cpBig){padding-bottom:4px!important}
${B}.ts2 .wrap:has(>#view #cpRoot .cpBig){padding-bottom:0!important}
${B}.ts2 #view #cpRoot:has(.cpBig)>.btn,${B}.ts2 #view #cpRoot:has(.cpBig)>.win>.btn,${B}.ts2 #view #cpRoot:has(.cpBig) .btn.wide{padding-top:6px!important;padding-bottom:6px!important;min-height:44px!important;height:auto!important}
/* fit guards (fx165a_rt.js): folded fight-report entries, and battle extras dropped while a turn spills past 800 px */
${B} #view #aar47 .h165a{display:none!important}
${B} #view #aar47 .n165a{opacity:.85}
${B} #view>.stack.bt.f165a1>.rc98{display:none!important}
${B} #view>.stack.bt.f165a2>.s132v{display:none!important}
${B} #view>.stack.bt.f165a3:has(>.atk98)>.row:has(#bfocus){display:none!important}
/* Parche hub and the drill end card at ts2: the content ends at 780 px and #view's bottom padding pushed the page to 801-803 px */
${B}.ts2 #view.vin:has(.z159hub),${B}.ts2 #view.vin:has(#drAgain){padding-bottom:4px!important}
${B}.ts2 .wrap:has(>#view .z159hub),${B}.ts2 .wrap:has(>#view #drAgain){padding-bottom:0!important}
</style>`;
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx165a: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx165a: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx165a: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes('<style id="fx165a">') || s.includes(MARK)) throw new Error('fx165a already applied');
  if (!s.includes('<style id="fx164e1">')) throw new Error('fx165a: run after fx164e1');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx165a: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx165a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, MARK };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx165a already applied');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx165a_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx165a ok');
}
