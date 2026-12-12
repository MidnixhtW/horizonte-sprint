/* fx133up (2026-12-12, s133): the upgrade loop (spec: reports/Upgrade systems research (s133).md).
   «Las mañas» (two-card picks at Cariño 3 and 5, swappable at El taller), «Antes ▶ Ahora» previews, «La tabla de Lucho» (one price
   curve: $30 × [2,4,7,11,16,22] fights), «Callo» (items improve with use), «Rodaje» (Pandilla recruits grow at 15 / 40 wins),
   fish tiers as materials plus «Cambalache» at Don Chepe, «Ponerse al día» (catch-up Cariño), «El taller crece» (4 building stages),
   and a cap of 2 removed wrong options per question from every source together.
   Everything lives in tools/fx133up_rt.js (wrappers over answer, useItem, renderBattle, renderShop, gainXP; the extension points
   HZpets132_ext, HZpandilla129_ext and HZshop132_ext that fx132pets / fx129p / fx132shop call; all chained).
   This step changes no existing code: it asserts that every anchor the runtime relies on is in the built page exactly once, that
   fx132pets (and so fx132spice / fx132shop) is already in, then injects the runtime before </body> (after them: outermost wrappers).
   Refuses to apply twice. Usage: node tools/fx133up.js [page.html] (default cur/emp.html). Exports patch(s, rt) for the test. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'const upCost=k=>Math.round(GEAR[k].price*.8*gLv(k)),TREAT=20;',              /* wrapped: the band comes from GEAR[k].price, the step from gLv */
  'const MK=["","","Mk II","Mk III"];',
  'data-buy="u:${k}"',                                                          /* the Mk button the runtime re-labels and re-wires */
  'if(t==="u"){st.gear.lv[k]=gLv(k)+1;',                                        /* the base buy step it replaces (same effect) */
  'const maxHP=()=>24+level(st.xp)*3;',                                          /* the level-up toast: Vida máx. before ▶ after */
  'function answer(k){const b=battle;if(!b||b.phase!=="q")return;',
  'function useItem(k){const b=battle;if(!st.items[k])return;st.items[k]--;',
  'if(k==="intel"){const q=b.queue[b.i];const wrong=q.opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0);b.removed=shuffle(wrong).slice(0,2);', /* the cap trims it */
  'if(k==="wingman"){const q=b.queue[b.i];b.queue.push(makeQ(q.it));',        /* Xolo's comeback is the last queue item */
  'const bf=$("#bfocus");if(bf)bf.onclick=',                                    /* Focus: disabled when the cap is reached */
  'function renderBattle(){const b=battle;if(!b)return;',
  'function renderShop(){',
  'function gainXP(n){',
  'let screen=null;\nfunction openScreen(fn){',
  'window.HZplaySeq=playSeq;',                                                  /* recorded clips only */
  'const s132ptExt=(n,d,...a)=>',                                               /* the extension points this step uses */
  'const p129ext=(n,d,...a)=>',
  'const s132shExt=(n,d,...a)=>',
  'window.HZpets132_test={S132PT,S132PT_TABS,',
  'window.HZpandilla129_test={P129,p129ext,',
  'window.HZpesca129_test={F,',
  '<script id="fx129p">',
  '<script id="fx132shop">',
  '<script id="fx132pets">'
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx133up">')) throw new Error('fx133up already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx133up: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx133up: runtime contains a closing script tag');
  if (/Math\.random/.test(rt)) throw new Error('fx133up: runtime uses Math.random');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx133up: no </body>');
  if (i < s.lastIndexOf('<script id="fx132pets">')) throw new Error('fx133up: </body> before fx132pets');
  s = s.slice(0, i) + '<script id="fx133up">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx133up" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx133up_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx133up ok (' + ANCHORS.length + ' anchors)');
}
