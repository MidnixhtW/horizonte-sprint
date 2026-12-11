/* fx129s (2026-12-11, s129): 🎣 Pesca en el espigón + 🏺 La vitrina de Tía Tachi · fishing and Aunt Tachi's display case.
   1. Face the sea («~», rows 54+ of the Bocagrande beach) from any walkable tile and press Ⓐ: a gentle wait / bite / reel minigame.
      The marked spot is El espigón at (66,53) (sign drawn on the map). A fish can get away; Ⓑ reels in with no loss.
   2. 15 Cartagena catches with Spanish names, English sub-lines, Costeño quips, rarity and a few hour-only fish.
   3. La vitrina de Tía Tachi (🎮 Parche hub and a 🎣 button in the Menu hub row): first catch of each kind can be donated, Tachi
      answers fast in Costeño, pesos once per kind, gifts at 5 / 10 / 15. Everything else sells for pesos.
   Everything lives in tools/fx129s_rt.js (wrappers over interact / tryMove / navTarget and the HZmap112 frame hook). This step changes
   no existing code: it asserts that every anchor the runtime relies on is in the built page exactly once, then injects the runtime
   before </body> (after every other runtime section, so its wrappers are outermost).
   Runs last (after fx128w, fx129p, fx129f, fx129b). Refuses to apply twice. Usage: node tools/fx129s.js [page.html] (default cur/emp.html).
   Exports patch(s, rt) so a test can run it in memory. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'function interact(){if(dlgOpen){advanceDlg();return}if(mode!=="world")return;', /* Ⓐ: casts when facing the sea, minigame button */
  'function tryMove(d){',                                                  /* blocked while fishing (moves the card highlight) */
  'if (down(0)) interact();',                                              /* pad A in the world calls interact() */
  'try{window.HZmap112&&HZmap112(cx,camX,camY,s,t,T)}catch(e112){}',        /* map frame hook: float, line, sign, timers */
  'let mode="world",held=null,dlgOpen=false,stepping=false;',
  'let P={x:st.pos.x',
  'const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};',             /* P.dir values */
  'const T=16,MW=108,MH=58;',
  'set(x,y,y>=54?"~":":")',                                                /* the sea: rows 54+ are «~», rows 50-53 sand */
  'const solid=t=>"#BSCTFW~".includes(t);',
  'function npcAt(x,y){',
  'function navTarget(go){',                                               /* 📍 Ir al espigón ({s129:1}) */
  'function navRefresh(){',
  'const hourNow=()=>',                                                    /* real-clock hours (róbalo, langosta, sábalo) */
  'function gainCash(n){',                                                 /* pesos */
  'function openScreen(fn){',
  'function toWorld(){',
  'function placePet(){',
  'window.HZvm88=VMAP;',
  'window.HZplaySeq=playSeq;',
  '🎮 Después de tu día · After your day',                                   /* the Parche hub lists HZparcheMods */
  'd.id="hub126"',                                                         /* Menu hub row gets a 🎣 button */
  '<script id="fx128w">'                                                   /* its map chatter is held off while fishing */
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx129s">')) throw new Error('fx129s already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx129s: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx129s: runtime contains a closing script tag');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx129s: no </body>');
  s = s.slice(0, i) + '<script id="fx129s">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx129s" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx129s_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx129s ok (' + ANCHORS.length + ' anchors)');
}
