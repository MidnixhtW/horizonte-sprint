/* fx134gear (2026-12-12, s134): «La cacharrería de Don Ruperto», a 5th stall in La Tienda that sells items which change how the game
   plays: 🚲 Bici de domicilios, 🛵 Pase de mototaxi, four 🌶️ Ajíes (opt-in heat for more pesos and XP), 📣 Silbato de la pandilla,
   📻 Parlante de bolsillo, 📷 Cámara desechable (Álbum), 🗺️ Mapa de la Heroica and 🧓🏽 Dominó en la plaza; all used from «🧰 Mis cacharros»
   in Tu rincón. Everything lives in tools/fx134gear_rt.js (wrappers over startBattle, endBattle, answer, useItem, renderBattle, arrive98,
   toWorld, window.HZrun116 / HZarr112 / HZmap112, and fx132shop's s132shExt extension points; all chained).
   This step changes no existing code: it asserts that every anchor the runtime relies on is in the built page exactly once, that fx133up
   (and so fx132shop / fx132pets / fx129p) is already in, then injects the runtime before </body> (after them: outermost wrappers).
   Refuses to apply twice. Usage: node tools/fx134gear.js [page.html] (default cur/emp.html). Exports patch(s, rt) for the test. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'function startBattle(cfg){clearTimers();',                                   /* wrapped: heat at the start of a fight */
  'function endBattle(){const b=battle;if(!b||!b.active)return;',              /* wrapped: the heat bonus after a win */
  'function answer(k){const b=battle;if(!b||b.phase!=="q")return;',           /* wrapped: the Silbato tag-team move */
  'function useItem(k){const b=battle;if(!st.items[k])return;st.items[k]--;',   /* wrapped: Ají sin pista blocks intel */
  'function renderBattle(){const b=battle;if(!b)return;',                       /* wrapped: Focus / Pista greyed out */
  'id="bfocus"',
  'else if(b.atk){const dmg=Math.max(1,Math.round((b.atk+1-gf.def)',             /* Ají bravo raises b.atk, which this reads */
  'battle.foeHP=battle.mode==="boss"?battle.bossHP:100;battle.foeMax=battle.foeHP;', /* Ají de jefe scales these after start */
  'const dur=(window.HZrun116?window.HZrun116(vehDur()):vehDur());',             /* Bici: tryMove's step time */
  'function arrive98(to,fast){',                                                /* Mototaxi rides through the travel code */
  'const ST98=[];',
  'try{window.HZarr112&&HZarr112()}catch(e112){}',                              /* stops you walk past are marked visited */
  'HZmap112&&HZmap112(cx,camX,camY,s,t,T)',                                     /* Mapa de la Heroica draws here */
  'const cv=$("#cv");let cx=cv.getContext("2d");',                              /* Cámara: the world canvas */
  'function tone(f,d=.12,type="square",vol=.05,when=0){',                       /* modo picó */
  'window.HZAUDIO={"battle":',                                                  /* the two existing music loops */
  'function toWorld(){',
  'const s132shExt=(n,d,...a)=>',                                               /* fx132shop extension points */
  'return s132shExt("frames",out,it,pr,deal,W)}',
  's132shExt("cardExtra","",it,c)',
  's132shExt("rinconExtra","")',
  'window.HZshop132_test={S132SH,',
  'window.HZpandilla129={open:',
  'shop:{breakOne:s132breakOne,',
  'window.HZbarrio129_test={B129,',
  'window.HZup133={state:()=>s133S(),price:s133Price,',
  '<script id="fx129p">',
  '<script id="fx132shop">',
  '<script id="fx133up">'
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx134gear">')) throw new Error('fx134gear already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx134gear: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx134gear: runtime contains a closing script tag');
  if (/Math\.random/.test(rt)) throw new Error('fx134gear: runtime uses Math.random');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx134gear: no </body>');
  if (i < s.lastIndexOf('<script id="fx133up">')) throw new Error('fx134gear: </body> before fx133up');
  s = s.slice(0, i) + '<script id="fx134gear">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx134gear" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx134gear_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx134gear ok (' + ANCHORS.length + ' anchors)');
}
