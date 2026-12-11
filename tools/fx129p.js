/* fx129p (2026-12-11, s129): 🤝 La Pandilla · talk foes into your crew.
   1. «💬 ¿Hablamos?» in wild battles: the foe acts out voiced barrio lines (HZd108 beats, one La Campaña family line via HZw128),
      Spanish-only replies fill its confianza; full → it joins your crew; two misses → it swipes $5-15 (never below $0) and runs.
      «☕ Ofrecer un tinto» ($5) gives +1 confianza. Answers go to HZbr90.ans (e108: / cp: ids).
   2. Temperaments (Vacilón, Juicioso, Bullero, Sereno, Chismoso, Mamador de gallo) with small battle perks; one active partner.
   3. El Pelao starter → Leyenda del Barrio after 30 wins with him active. 4. Barriodex with «colores de feria» variants (cosmetic).
   Everything lives in tools/fx129p_rt.js (wrappers over startBattle / renderBattle / answer / endBattle / renderMenu, and an
   El Parche hub entry). This step changes no existing code: it asserts every anchor the runtime relies on is in the built page
   exactly once, then injects the runtime before </body> (after fx128w, so its wrappers are outermost until fx129f runs).
   Refuses to apply twice. Usage: node tools/fx129p.js [page.html] (default cur/emp.html). Exports patch(s, rt). */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'function startBattle(cfg){clearTimers();',                                  /* seen count + partner perks at start */
  'function renderBattle(){const b=battle;if(!b)return;',                      /* ¿Hablamos? button + partner chip */
  '<div class="cmds">',                                                        /* the button goes just above the item bar */
  'function answer(k){const b=battle;if(!b||b.phase!=="q")return;',            /* Juicioso: HP back on a miss */
  'function endBattle(){const b=battle;if(!b||!b.active)return;',              /* partner wins, Bullero / Chismoso, evolution */
  'else if(b.mode==="wild"){if(b.correct>=Math.ceil(b.queue.length/2))',      /* the wild win rule the wrapper mirrors */
  'function openScreen(fn){mode=fn===renderBattle?"battle":"screen";',        /* talk / crew / dex screens; back to the fight */
  'function toWorld(){',
  'function renderMenu(){',                                                    /* 🤝 La Pandilla button in Status */
  'function gainCash(n){st.cash+=n',                                           /* pesos live in st.cash */
  'function newFoe(boss,ch){',                                                 /* wild foes carry foe.sp (a SPECIES index) */
  'const SPECIES=[',
  'const GOLD_SP=SPECIES.length-1;',                                           /* the golden gremlin is never talked to */
  'const spSeed=',
  'function drawMonster(',
  'function clearTimers(',
  'window.HZd108=()=>D108;',                                                   /* voiced encounter beats */
  'window.HZvm88=VMAP;',
  'window.HZplaySeq=playSeq;',
  'window.HZbr90={ans:brAns',
  '<script id="fx128w">',                                                      /* HZw128.item (La Campaña lines) loads first */
  'window.HZw128={due:n=>dueW(n||4,{}),item:mkW};',
  'window.HZcampana124.met=id=>'
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx129p">')) throw new Error('fx129p already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx129p: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx129p: runtime contains a closing script tag');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx129p: no </body>');
  s = s.slice(0, i) + '<script id="fx129p">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx129p" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx129p_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx129p ok (' + ANCHORS.length + ' anchors)');
}
