/* fx171a (s171 declutter pass, Dre project lead, 2026-12-24). Late step after fx169a-g (and fx169d when it is there).
   Dre's live playtest of the s169 build: the map said the same next step four times, the first street read as one padlocked grey
   block, the opening with Emily sat in the top third with English under every reply, a next-step toast talked over the Frases nuevas
   screen, and fx162c's «Más detalles» still listed old numbers.
   1  ONE next-step prompt on the map: fx169b's quest pill (#obj72). The header's «Siguiente paso · N/M» chip (#hudNext) and the travel
      chip «Emily · N pasos · B cancela» (#navloc) are hidden (both stay in the DOM: X still clicks #hudNext, B still clicks #navloc);
      the «🧭 Te llevo…» walking toast is dropped. While auto-walking the quest pill's second line reads «Te llevo · N pasos · B para».
      The header keeps the Nivel block and the day chip.
   2  Locked places are softened (the dim drops from about .5 to .16 alpha; fx169b's small padlock stays); the next destination gets a
      gold pin above its roof. Presentation only: nothing unlocks.
   3  The opening with Emily is a centred two-column scene card (her portrait on the left, her line and the replies on the right) that
      uses the 1280x800 screen; reply options are Spanish only (the prompt keeps its English sub-line).
   4  Next-step toasts wait while a full screen (#view) is open and show once the map is back.
   5  «Más detalles» is removed from the ☰ menu (fx169c's dashboard and La escalera carry the details); HZdetalles162c opens La escalera.
   6  El Director's «pace» bark no longer repeats «Día N de 30: tu día de La Campaña te espera» over an NPC's head (a fifth copy of
      the next step); that NPC says one of the ordinary barrio lines instead (one anchor into the base page, below).
   7  (s172t) The base page's 9 s story offer asks HZofferHold171a() first (second anchor), so it never covers the barrio right after the opening.
   Runtime: tools/fx171a_rt.js. Everything else is CSS + runtime hooks, no anchors into other packages' code.
   Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/fx171a.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx171a" content="applied">';
const B = 'html body:not(#a171a):not(#b171a):not(#c171a):not(#d171a):not(#e171a):not(#f171a):not(#g171a)';
const UI = 'var(--ui,"Chakra Petch",system-ui,sans-serif)';
const CSS = `<style id="fx171a">
/* 1 one next-step prompt: the quest pill */
${B} #world .hud #hudNext{display:none!important}
${B} #world #navloc{display:none!important}
${B} #obj72.w171a .t72>.h96{display:none!important}
${B} #obj72 .wk171a{display:block!important;margin:0;font:500 12px/16px ${UI};color:var(--ink2,#aab3c5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${B} #obj72 .wk171a .en154{display:inline;color:var(--ink2,#aab3c5)}
${B} #obj72 .wk171a .gb171a{display:inline-block;min-width:16px;padding:0 4px;border-radius:4px;background:var(--s3,#262d3d);color:var(--ink,#e9edf5);font-weight:700;text-align:center}
${B}.ts1 #obj72 .wk171a{font-size:13px;line-height:17px}${B}.ts2 #obj72 .wk171a{font-size:14px;line-height:18px}
/* 4 a next-step toast already up when a full screen opens */
${B} .hs171a{display:none!important}
/* 3 the opening scene card */
${B} #view>.stack.sc171a{display:grid!important;grid-template-columns:minmax(220px,280px) minmax(0,1fr);column-gap:32px;row-gap:0!important;gap:0 32px!important;align-content:center;align-items:start;max-width:1080px!important;width:100%;min-height:calc(100vh - var(--top171a,160px));height:auto!important;max-height:none!important;margin:0 auto!important;padding:24px 32px;box-sizing:border-box}
${B} #view>.stack.sc171a>*{grid-column:2;margin:0 0 16px!important;min-width:0}
${B} #view>.stack.sc171a>*:last-child{margin-bottom:0!important}
${B} #view>.stack.sc171a>.hd171a{grid-column:1;grid-row:1 / span 6;align-self:center;position:static!important;top:auto!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:12px!important;margin:0!important;padding:24px 16px!important;background:var(--s1,#141822);border:1px solid var(--line,rgba(255,255,255,.10));border-radius:var(--r,12px);box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05))}
${B} #view>.stack.sc171a>.hd171a .pt171a{display:block;width:200px;max-width:100%;height:auto;image-rendering:pixelated}
${B} #view>.stack.sc171a>.hd171a.hp171a>span{display:none!important}
${B} #view>.stack.sc171a>.hd171a>b{font:700 22px/1.2 ${UI}!important;color:var(--ink,#e9edf5)}
${B} #view>.stack.sc171a .hzi-line{font-size:28px;line-height:1.3}
${B} #view>.stack.sc171a .btn.hzi-opt{min-height:64px}
${B} #view>.stack.sc171a .btn.hzi-opt :is(.small,.muted,.en154,.hz-gl):not(.chip){display:none!important}
${B} #view>.stack.sc171a .hzi-keys{margin-top:8px!important}
${B}.ts1 #view>.stack.sc171a{min-height:calc(100vh / 1.12 - 150px)}
${B}.ts2 #view>.stack.sc171a{padding:4px 32px;min-height:calc(100vh / 1.25 - 150px)}
${B}.ts2 #view>.stack.sc171a>*{margin-bottom:12px!important}
${B}.ts2 #view>.stack.sc171a .btn.hzi-opt{min-height:56px}
${B}.ts2 #view>.stack.sc171a .hzi-keys{margin-top:0!important}
</style>`;
/* [old, new]: each old must occur exactly once */
const EDITS = [
  [':["Día "+d+" de 30: tu día de La Campaña te espera.","Day "+d+" of 30: your campaign day is waiting."];',
   ':POOL[(barkN+dayN())%POOL.length];   /* s171a: the quest pill already says the next step */'],
  /* s172t: the base page's 9 s story offer asks fx171a_rt first. dirOffer is private (not on window), so a runtime wrap never caught it;
     and since fx171b's HZgoal112 returns nothing while the route points at an NPC, the goal guard here no longer held it back either. */
  ['const S=inStory();if(!S)return;if(window.HZgoal112&&HZgoal112())return;',
   'const S=inStory();if(!S)return;if(window.HZgoal112&&HZgoal112())return;if(window.HZofferHold171a&&HZofferHold171a())return;'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx171a: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx171a: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx171a: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx171a: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx171a: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx171a_rt">') || s.includes('<style id="fx171a">')) throw new Error('fx171a already applied');
  if (!s.includes('<script id="fx169b_rt">')) throw new Error('fx171a: run after fx169b');
  if (!s.includes('<script id="fx169c_rt">')) throw new Error('fx171a: run after fx169c');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx171a: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx171a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx171a: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx171a already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx171a_rt.js'), 'utf8')));
  console.log('fx171a ok');
}
