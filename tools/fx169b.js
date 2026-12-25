/* fx169b (s169 overhaul, package b: map and HUD). Late step after fx168f (and fx169a when it is there).
   The map reads clean at 1280x800: no text stamped on roofs, one floating place pill, one airy header, one quest pill.
   1  Buildings: name plates, Etapa roof tags and «Se abre en …» banners are no longer painted on the map. A locked place keeps its dim
      and gets a small padlock badge (tools/fx169b_rt.js, a runtime wrap of drawBuilding; no anchor into the canvas code).
   2  One floating pill (#pill169b) names the place you stand next to, or the next destination when nothing is near.
   3  Header: Nivel + level name + the current escalera step (HZnivel / HZesc91, read only), the campaign day chip (LT) and the
      next-step chip (X). The FP chip and the old rank / bars / ring are out of the header; no inline button badges.
      The one anchor below exposes the escalera step names (HZescNames169b) next to HZescalera; it keeps the anchor text intact.
   4  The yellow day card (#obj72) becomes the top-left quest pill «Siguiente: …» with its X glyph; the area name (#loc) moves to
      the bottom-left corner so they never overlap.
   5  The Etapa 1-5 / EX legend leaves the map; the Barrios screen shows it in its header.
   6  The touch D-pad and A button hide under @media (pointer:fine) and whenever a key or a pad is used; the map takes the space.
   7  The camera leans a little toward the next destination.
   Colours come from package a's tokens (var(--s1) etc.) with fallbacks. Every anchor goes through rep() and must match exactly once.
   Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/fx169b.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx169b" content="applied">';
const B = 'html body:not(#a169b):not(#b169b):not(#c169b):not(#d169b):not(#e169b):not(#f169b)';
const UI = 'var(--ui,"Chakra Petch",system-ui,sans-serif)';
const CSS = `<style id="fx169b">
/* 3 header: one airy bar */
${B} #world .hud{display:flex!important;align-items:center!important;flex-wrap:nowrap!important;gap:16px!important;min-height:58px!important;padding:8px 16px!important;background:var(--s1,#141822)!important;background-image:none!important;border:1px solid var(--line,rgba(255,255,255,.10))!important;border-radius:var(--r,12px)!important;box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05)),var(--sh,0 8px 24px rgba(0,0,0,.35))!important;outline:0!important}
${B} #world .hud>.hudl{display:none!important}
${B} #world .hud>.row{flex:0 1 auto!important;margin-left:auto!important;gap:10px!important;flex-wrap:nowrap!important;align-items:center!important;min-width:0!important}
${B} #world .hud #p122chip{display:none!important}
${B} .hz-chips>.hz-chip.hud145{display:none!important}
${B} #world .hud :is(#cp124chip,#hudNext){min-height:38px!important;padding:6px 14px!important;border-radius:999px!important;box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05))!important;font-family:${UI}!important;letter-spacing:0!important;text-transform:none!important}
${B} #world .hud #cp124chip{background:var(--s2,#1c2230)!important;border:1px solid var(--line2,rgba(255,255,255,.16))!important;color:var(--ink,#e9edf5)!important;font-weight:600!important}
${B} #world .hud #hudNext{background:rgba(240,180,41,.12)!important;border:1px solid rgba(240,180,41,.55)!important;color:var(--gold2,#ffd36b)!important;font-weight:700!important;display:inline-flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;line-height:1.15!important;max-width:300px!important}
${B} #world .hud #hudNext>*{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${B} #world .hud #hudNext .en154{color:var(--ink2,#aab3c5)!important;font-weight:500!important}
${B} #nv169b{display:flex;align-items:center;gap:12px;min-width:0;flex:1 1 auto;background:none;border:0;border-radius:var(--r2,8px);padding:4px 8px 4px 2px;margin:0;color:var(--ink,#e9edf5);font-family:${UI};text-align:left;cursor:pointer}
${B} #nv169b[hidden]{display:none}
${B} #nv169b .lv169b{flex:none;font-weight:700;font-size:18px;line-height:1;color:var(--gold,#f0b429);padding:8px 12px;border-radius:var(--r2,8px);background:var(--s2,#1c2230);border:1px solid var(--line2,rgba(255,255,255,.16))}
${B} #nv169b .col169b{display:flex;flex-direction:column;min-width:0;line-height:1.2}
${B} #nv169b .col169b b{font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${B} #nv169b .col169b .en154{font-size:12px;color:var(--ink2,#aab3c5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${B} #nv169b .stp169b{flex:1 1 auto}
${B} #nv169b .sep169b{flex:none;width:1px;align-self:stretch;margin:4px 2px;background:var(--line,rgba(255,255,255,.10))}
${B} #nv169b:hover .lv169b{border-color:rgba(240,180,41,.55)}
${B}.ts1 #nv169b .col169b b{font-size:16px}${B}.ts2 #nv169b .col169b b{font-size:17px}
${B}.ts1 #nv169b .col169b .en154{font-size:13px}${B}.ts2 #nv169b .col169b .en154{font-size:14px}
${B}.ts2 #world .hud #hudNext{max-width:240px!important}
/* 4 quest pill (top-left of the map) */
${B} #obj72{left:14px!important;right:auto!important;top:var(--hud169b,calc(var(--hud63,64px) + 14px))!important;bottom:auto!important;transform:none!important;max-width:min(380px,34vw)!important;padding:7px 14px 7px 8px!important;gap:10px!important;border-radius:999px!important;background:var(--glass,rgba(15,18,26,.82))!important;background-image:none!important;border:1px solid var(--line2,rgba(255,255,255,.16))!important;box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05)),var(--sh,0 8px 24px rgba(0,0,0,.35))!important;color:var(--ink,#e9edf5)!important;font-family:${UI}!important;backdrop-filter:blur(6px)}
${B} #obj72 .g72{min-width:26px!important;height:26px!important;border-radius:50%!important;background:var(--gold,#f0b429)!important;color:var(--s0,#0c0e14)!important;font-weight:700!important;box-shadow:none!important;border:0!important}
${B} #obj72 .t72{line-height:1.25!important;gap:1px!important}
${B} #obj72 .t72>b{font-size:14px!important;font-weight:600!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
${B} #obj72 .t72>b::before{content:"Siguiente: ";color:var(--gold2,#ffd36b);font-weight:700}
${B} #obj72 .t72>.hz-gl{display:none!important}
${B} #obj72 .t72>.h96{display:block!important;font-size:12px!important;line-height:16px!important;font-weight:500!important;color:var(--ink2,#aab3c5)!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin:0!important}
${B} #obj72 .t72>.h96 .en154{color:var(--ink2,#aab3c5)!important}
${B}.ts1 #obj72 .t72>b{font-size:15px!important}${B}.ts2 #obj72 .t72>b{font-size:16px!important}
${B}.ts1 #obj72 .t72>.h96{font-size:13px!important}${B}.ts2 #obj72 .t72>.h96{font-size:14px!important}
${B} #world #stage>#loc{top:auto!important;bottom:12px!important;left:12px!important;right:auto!important}
/* 2 the floating place pill */
${B} #pill169b{position:absolute;z-index:6;left:0;top:0;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:1px;max-width:min(420px,60%);padding:6px 14px;border-radius:var(--r,12px);background:var(--glass,rgba(15,18,26,.82));border:1px solid var(--line2,rgba(255,255,255,.16));box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05)),var(--sh,0 8px 24px rgba(0,0,0,.35));color:var(--ink,#e9edf5);font:600 14px/1.25 ${UI};white-space:nowrap;pointer-events:none;backdrop-filter:blur(6px)}
${B} #pill169b.bl169b{transform:translate(-50%,0)}
${B} #pill169b[hidden]{display:none}
${B} #pill169b .n169b{display:flex;align-items:center;gap:6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;font-weight:600}
${B} #pill169b .st169b{color:var(--gold2,#ffd36b);font-weight:500}
${B} #pill169b .e169b{font:500 12px/1.2 system-ui,sans-serif;color:var(--ink2,#aab3c5)}
${B} #pill169b .dot169b{flex:none;width:8px;height:8px;border-radius:50%;background:var(--gold,#f0b429)}
${B} #pill169b .pl169b{flex:none;width:10px;height:8px;margin-top:4px;border-radius:2px;background:var(--ink2,#aab3c5);position:relative}
${B} #pill169b .pl169b::before{content:"";position:absolute;left:2px;top:-5px;width:6px;height:6px;border:2px solid var(--ink2,#aab3c5);border-bottom:0;border-radius:4px 4px 0 0;box-sizing:border-box}
${B}.ts1 #pill169b{font-size:15px}${B}.ts2 #pill169b{font-size:16px}${B}.ts1 #pill169b .e169b{font-size:13px}${B}.ts2 #pill169b .e169b{font-size:14px}
/* 5 the Etapa legend: off the map, into the Barrios header */
${B} #world #lvLegend{display:none!important}
${B} #lg169b{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin:0 auto 0 16px;font:600 12px/1.3 ${UI};color:var(--ink2,#aab3c5)}
${B} #lg169b>span{display:inline-flex;align-items:center;gap:5px}
${B} #lg169b i{width:10px!important;height:10px!important;border-radius:3px!important}
${B}.ts1 #lg169b{font-size:13px}${B}.ts2 #lg169b{font-size:14px}
/* 6 touch controls: never with a fine pointer, a key or a pad */
@media (pointer:fine){${B} #world .pad,${B} #dpad,${B} #aBtn{display:none!important}}
${B}:is(.kb169b,[data-input=pad]) #world .pad,${B}:is(.kb169b,[data-input=pad]) #dpad,${B}:is(.kb169b,[data-input=pad]) #aBtn{display:none!important}
@media (prefers-reduced-motion:reduce){${B} #pill169b,${B} #obj72{transition:none!important}}
</style>`;
/* [old, new]: each old must occur exactly once. The new text keeps the old text, so a later step can still find it. */
const EDITS = [
  ['window.HZescalera=()=>openScreen(escScreen);',
   'window.HZescNames169b=()=>ESC.map(x=>[x[0],x[1]]);   /* s169b: the header shows the current step name */\nwindow.HZescalera=()=>openScreen(escScreen);'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx169b: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx169b: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx169b: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx169b: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx169b: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx169b_rt">') || s.includes('<style id="fx169b">')) throw new Error('fx169b already applied');
  if (!s.includes('<script id="fx168f_rt">')) throw new Error('fx169b: run after fx168f');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx169b: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx169b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS, EDITS, B };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx169b already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx169b_rt.js'), 'utf8')));
  console.log('fx169b ok');
}
