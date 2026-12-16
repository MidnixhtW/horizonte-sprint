/* fx157b (s143, no-scroll pass, agent B): every ☰ menu screen and list fits 1280x800 with no page or inner scroll.
   1. runtime tools/fx157b_rt.js: the shared pager window.HZpage157(container, itemSelector, opts) («Página 2/4», LB/RB,
      Left/Right at the list edge, focus shows its page) plus the menu-screen fits that need it.
   2. CSS below: denser menu screens (grids on 1280 width, tighter gaps); text stays >= 12 px; wood-panel look kept.
   Exact-string inject before </body>. Refuses to apply twice. Exports patch(s, rt) for a test. Run after fx156a. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx157b" content="applied">';
const B = 'body:not(#z157x)';
const CSS = `<style id="fx157b">
html ${B} .hz157off:not(#hz157a):not(#hz157b):not(#hz157c){display:none!important}
${B} .hz157bar{display:flex;align-items:center;justify-content:center;gap:12px;margin:6px auto 2px;flex-wrap:nowrap}
${B} .hz157bar>button{min-height:34px;min-width:64px;padding:2px 12px;font-size:14px;line-height:1.1}
${B} .hz157bar>button small{font-size:12px;opacity:.75}
${B} .hz157bar>button:disabled{opacity:.4}
${B} .hz157l{display:flex;flex-direction:column;align-items:center;line-height:1.1;min-width:96px}
${B} .hz157l b{font-size:15px}
${B} .hz157l .hz157e{font-size:12px;opacity:.72}
${B} .hz157bar.hz157ns>button small{display:none}
/* El taller (s132pt): one row of three pet cards used 1040 px; header quotes and cards are tighter now */
${B} #s132ptRoot{gap:6px!important}
${B} #s132ptRoot>.s132pttop{padding:4px 10px 6px!important}
${B} #s132ptRoot>.win.s132ptsay{padding:5px 12px!important;line-height:1.25}
${B} #s132ptRoot>.win.s132ptrule{padding:4px 12px!important;line-height:1.25}
${B} #s132ptRoot .s132ptgrid{gap:6px!important}
${B} #s132ptRoot .s132ptcard{padding:6px 8px!important}
${B} #s132ptRoot .s132ptct{line-height:1.22}
${B} #s132ptRoot .s132ptct>*{margin-top:2px!important;margin-bottom:2px!important}
${B} #s132ptRoot .s132ptct button{min-height:34px!important;padding:3px 10px!important}
${B} #s132ptRoot .s132ptbtns{gap:4px!important;margin:2px 0!important}
${B} #s132ptRoot .s133prev,${B} #s132ptRoot .s133sm{padding:2px 6px!important;line-height:1.2}
${B} #s132ptRoot>.win.s132ptsay{display:flex!important;flex-wrap:nowrap;column-gap:10px;align-items:baseline}
${B} #s132ptRoot>.win.s132ptsay>*:first-child{flex:none;margin:0!important}
${B} #s132ptRoot>.win.s132ptsay>*{margin-top:0!important;margin-bottom:0!important}
${B} #s132ptRoot .s132ptgrid{grid-template-columns:1fr 1fr!important}
/* La vitrina (s129v) at Large / Larger text: one panel, 16 / 110 px too tall; tighter panel and grid gaps */
body.ts1:not(#z157x) #s129v>.win,body.ts2:not(#z157x) #s129v>.win{padding-top:8px!important;padding-bottom:8px!important;gap:6px!important}
body.ts1:not(#z157x) #s129v .s129grid,body.ts2:not(#z157x) #s129v .s129grid{gap:4px!important}
body.ts2:not(#z157x) #s129v .s129cell{min-height:0!important;padding-top:2px!important;padding-bottom:2px!important}
/* Mapa de Charla (cp124): the map picture is a little shorter so the map and its key share a page */
${B} #cpRoot>.win>svg{max-height:360px;width:auto;max-width:100%;display:block;margin-left:auto;margin-right:auto}
/* long lists of slim rows go into columns (set by the runtime) */
${B} .hz157c2,${B} .hz157c3{display:grid!important;column-gap:18px!important;row-gap:0!important;align-items:start}
${B} .hz157c2{grid-template-columns:1fr 1fr}
${B} .hz157c3{grid-template-columns:1fr 1fr 1fr}
${B} :is(.hz157c2,.hz157c3)>*{margin-top:0!important;margin-bottom:0!important;min-width:0}
${B} :is(.hz157c2,.hz157c3)>.hz157span{grid-column:1/-1}
/* battle answer card: a long «Remember it» hint steps down to 13 then 12 px only when «Siguiente» would end below the screen */
${B} #view .why.hz157w1 :is(.expl,.mem,.xw,.xr){font-size:13px!important;line-height:1.28!important}
${B} #view .why.hz157w2 :is(.expl,.mem,.xw,.xr,.small){font-size:12px!important;line-height:1.22!important}
${B} #view .why.hz157w2{padding-top:4px!important;padding-bottom:4px!important}
/* still too tall: the arena column narrows (440 to 340 px) so the card gets the width; the foe's side notes narrow with it */
${B}:not(#z157y) #view .why.hz157w4 .expl{grid-template-columns:minmax(0,1fr)!important}
${B}:not(#z157y) #view .why.hz157w4 .expl>.mem{background:#2a1d14!important;box-shadow:0 0 0 2px #e0b84a,0 6px 18px rgba(0,0,0,.5)}
${B}:not(#z157y) #view>.stack.bt.hz157w3{grid-template-columns:340px minmax(0,1fr) minmax(0,1fr)!important}
${B}:not(#z157y) #view>.stack.bt.hz157w3>:is(.s132v,.twist-note){width:340px!important;left:0!important}
${B}:not(#z157y) #view>.stack.bt.hz157w3:has(>.twist-note)>.s132v{width:166px!important}
${B}:not(#z157y) #view>.stack.bt.hz157w3:has(>.s132v)>.twist-note{left:174px!important;width:166px!important}
</style>`;
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx157b: runtime must not use chance');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx157b: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx157b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s;
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx157b already applied');
  if (!s.includes('<meta name="fx156a"')) throw new Error('fx157b: run after fx156a');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx157b_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx157b ok');
}
