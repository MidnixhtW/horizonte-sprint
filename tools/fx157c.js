/* fx157c (s143, no-scroll pass, agent C): the 🎮 Parche hub, its modules and the Director fit 1280x800 with no scroll.
   1. Parche hub: three columns (FP + pillars + next rank · phrases + ranks + plan · modules); compact module buttons;
      the module list pages with the shared pager (HZpage157) only when it still does not fit (Large / Larger text).
   2. El Director: its eight panels flow into three columns (multi-column, header across).
   3. Sin red (boss list) and Detective cases: two-column lists, paged if needed. Hackeo: rules in three columns.
      Álbum de fotos: smaller photo cards, paged if needed. Small fits for Boceto, Pandilla, Confianza, Vitrina at Larger text.
   CSS under body:not(#z157x):not(#y157c) + runtime tools/fx157c_rt.js. Nothing removed; text >= 12 px; wood panels kept.
   Exact-string inject before </body>. Refuses to apply twice. Exports patch(s, rt) for a test. Run after fx157b. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx157c" content="applied">';
const B = 'html body:not(#z157x):not(#y157c) #view';
const HUB = `${B} .stack.p122.c157hub`;
const Y = `${B}>.stack:has(>#xtraNote)`;
const CZ = `${B}>.stack:has(>#cz52p)`;
const CSS = `<style id="fx157c">
${HUB}{display:flex!important;flex-direction:column!important;gap:8px!important}
${HUB}>#p122camp{padding:6px 14px!important;min-height:0!important}
${HUB}>#p122camp>span:first-child{font-size:16px!important}
${HUB}>#p122camp>br{display:none}
${HUB}>.row:first-child{padding-top:4px!important;padding-bottom:4px!important}
${HUB} .c157b>.win>div.small{line-height:1.2!important}
${HUB}>#p122camp>span:last-child{margin-left:8px}
${HUB} .c157a>.win>div>div[style*="height:10px"],${HUB} .c157a>.win>div[style*="height:10px"]{height:6px!important}
${HUB} .c157b>.win>div.small{font-size:12px!important}
${HUB}>.c157cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.15fr);gap:8px;align-items:start}
${HUB} .c157col{display:flex;flex-direction:column;gap:8px;min-width:0}
${HUB} .c157col>.win,${HUB} .c157col>details.win{padding:8px 12px!important;gap:4px!important;margin:0!important}
${HUB} .c157col>.win>div:not(.opts){margin:0!important}
${HUB} .c157col>.win .lbl{margin:0 0 2px!important}
${HUB} .c157a>.win>div>div.row{min-height:0!important}
${HUB} .c157a>.win>div>.small.muted{line-height:1.25!important}
${HUB} .c157a #p122sg{min-height:40px!important;padding:4px 10px!important}
${HUB} .c157m>#p122dir{min-height:44px!important;padding:4px 10px!important;margin:0!important}
${HUB} .c157b>.win>div.small{line-height:1.25!important}
${HUB} .c157b>.win>div.small>.muted{display:inline!important;margin-left:4px}
${HUB} .c157m .opts{gap:4px!important}
${HUB} .c157m .opts>button.opt{min-height:0!important;padding:5px 10px!important;gap:8px!important;grid-template-columns:28px minmax(0,1fr)!important}
${HUB} .c157m .opts>button.opt .k{font-size:15px!important;min-width:0!important;width:28px!important;height:28px!important}
${HUB} .c157m .opts>button.opt .c108{line-height:1.25!important;font-size:14px!important}
${HUB} .c157m .opts>button.opt .c108 .small{font-size:12px!important}
${B} .stack.ai118{display:block!important;columns:3;column-gap:10px}
html body.ts1:not(#z157x):not(#y157c) #view .stack.ai118,html body.ts2:not(#z157x):not(#y157c) #view .stack.ai118{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:10px;align-items:start}
html body.ts1:not(#z157x):not(#y157c) #view .stack.ai118>.row:first-child,html body.ts2:not(#z157x):not(#y157c) #view .stack.ai118>.row:first-child,${B} .stack.ai118>.hz157bar{grid-column:1/-1}
${B} .stack.ai118>.row:first-child{column-span:all;margin-bottom:4px!important}
${B} .stack.ai118>.win:not(.hz157off){break-inside:avoid;display:flex!important;margin:0 0 6px!important;padding:6px 12px!important;gap:3px!important}
${B} .stack.ai118>.win .row{flex-wrap:wrap}
${B} #sr122>.win{gap:6px!important;padding:8px 12px!important}
${B} #sr122>.win>#sr-spar{min-height:0!important;padding:6px 12px!important}
${B} #sr122 .opts:has(>button[data-boss]){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px!important;align-items:stretch}
${B} #sr122 .opts:has(>button[data-boss])>button.opt{min-height:0!important;padding:6px 10px!important;margin:0!important}
${B} #sr122 .opts:has(>button[data-boss])>button.opt img.pic123{width:56px!important;height:56px!important}
${B} #sr122 .opts>.hz157bar,${B} #dt-root .win>.stack>.hz157bar{grid-column:1/-1}
${B} #dt-root>.win{gap:6px!important;padding:8px 12px!important}
${B} #dt-root #dtNext{min-height:0!important;padding:6px 12px!important}
${B} #dt-root .win>.stack:has(>.dt-file){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px!important}
${B} #dt-root .win>.stack>button.dt-file{min-height:44px!important;margin:0!important;padding:4px 12px!important}
${B} #hk-root>.win{gap:6px!important;padding:8px 12px!important}
${B} #hk-root>.win:has(>.hk-rule){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important}
${B} #hk-root>.win>.hk-rule{margin:0!important;min-height:0!important}
${B} #pcRoot>.win{padding:8px 12px!important;gap:6px!important}
${B} #pcRoot>.win>.row{gap:6px!important;justify-content:center}
${B} #pcRoot .pcCard{min-height:0!important}
${B} #pcRoot .pcCard img{width:72px!important;height:72px!important}
${B} #pcRoot>#pcPlay{min-height:0!important;padding:6px 12px!important;margin-top:6px!important}
${Y}{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr);gap:5px 8px!important;align-items:start}
html body.ts1:not(#z157x):not(#y157c) #view>.stack:has(>#xtraNote),html body.ts2:not(#z157x):not(#y157c) #view>.stack:has(>#xtraNote){grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
${Y}>.row>.hz157bar{margin:0 0 0 auto!important;order:5}
${Y}>#xtraNote,${Y}>.row,${Y}>.hz157bar,${Y}>.win.small{grid-column:1/-1;margin:0!important}
${Y}>#xtraNote,${Y}>.win.small{padding:4px 12px!important}
${Y}>#xtraNote .en154,${Y}>.win.small .en154{display:inline!important;margin-left:6px}
${Y}>.win:not(.small):not(.hz157off),${Y}>details:not(.hz157off){margin:0!important;padding:8px 12px!important;gap:6px!important}
${Y}>.win .item .small{font-size:12px!important;line-height:1.25!important}
${Y}>.win .item{margin:0!important;padding-top:4px!important;padding-bottom:4px!important}
${Y}>.win .btn.wide{min-height:44px!important;padding-top:4px!important;padding-bottom:4px!important;margin:0!important}
${B}>.stack>.opts:has(>button[data-sit]){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important}
${B}>.stack>.opts:has(>button[data-sit])>button{min-height:0!important;margin:0!important;padding:6px 10px!important}
${B}>.stack>.opts:has(>button[data-sit])>.hz157bar{grid-column:1/-1}
${B} #hk-root>.win>.opts{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px!important}
${B} #hk-root>.win>.opts>button{margin:0!important;min-height:48px!important}
${B} #hk-root>.win:has(#hk-next)>.stack{gap:4px!important}
${B} #hk-root>.win:has(#hk-next){gap:6px!important}
${B}>.stack>.win.stack:has(>.rc88~.rc88){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important;padding:8px 12px!important}
${B}>.stack>.win.stack:has(>.rc88~.rc88)>:not(.rc88){grid-column:1/-1;margin:0!important}
${B}>.stack>.win.stack:has(>.rc88~.rc88)>.rc88{margin:0!important}
${B}>.stack:has(>.win.stack>.rc88~.rc88){gap:8px!important}
${B}>.stack:has(>.win.stack>.rc88~.rc88)>.btn.wide{min-height:44px!important;margin:0!important;padding-top:4px!important;padding-bottom:4px!important}
${CZ}{display:grid!important;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:6px 10px!important;align-items:start}
${CZ}>*{grid-column:1/-1;margin:0!important}
${CZ}>.win{padding:6px 10px!important}
${CZ}>.win.stack:has(>.row):not(:has(>.small.muted)){grid-column:1;grid-row:4/span 2;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:2px 10px!important}
${CZ}>.win.stack:has(>.row):not(:has(>.small.muted))>:not(.row){grid-column:1/-1}
${CZ}>.win.stack:has(>.row):has(>.small.muted){grid-column:2;grid-row:4}
${CZ}>.win.stack:not(:has(>.row)){grid-column:2;grid-row:5}
${CZ}>.win.small{grid-column:1;grid-row:4/span 2}
${CZ}>#cz52p{grid-row:6;min-height:44px!important;padding-top:4px!important;padding-bottom:4px!important}
${CZ}>.win .row{padding:2px 0!important}
${CZ}>.win .row.hz157off{display:none!important}
${Y}>details[open]:not(.hz157off){grid-column:1/-1}
${Y}>details[open]::details-content{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px 10px;align-items:start}
html body.ts1:not(#z157x):not(#y157c) #view>.stack>details#ex154d[open]::details-content,html body.ts2:not(#z157x):not(#y157c) #view>.stack>details#ex154d[open]::details-content{grid-template-columns:minmax(0,1fr)}
${Y}>details[open]{padding:4px 10px!important}
${Y}>details[open]>.win>*{margin-top:0!important;margin-bottom:0!important}
${Y}>details[open]>.win .small{line-height:1.2!important}
${Y}>details[open]>summary:has(>.hz157bar){display:flex!important;align-items:center;gap:10px}
${Y}>details[open]>summary>.hz157bar{margin:0 0 0 auto!important;flex:none}
${Y}>details[open]>summary{padding-top:2px!important;padding-bottom:2px!important;min-height:0!important}
${Y}>details[open]>.win{margin:0!important;padding:6px 10px!important;gap:3px!important}
${Y}>details[open]>.win .item{margin:0!important;padding-top:3px!important;padding-bottom:3px!important}
</style>`;
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx157c: runtime must not use chance');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx157c: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx157c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s;
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx157c already applied');
  if (!s.includes('<meta name="fx156a"')) throw new Error('fx157c: run after fx156a');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx157c_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx157c ok');
}
