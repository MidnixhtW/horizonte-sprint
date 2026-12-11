/* fx129b (2026-12-11, s129): 📜 «El barrio vivo» · side content worth walking for.
   1. El trueque de Bazurto: an 8-step trading chain through 7 new street NPCs (Bazurto → Getsemaní → Centenario → walled city), ending
      in the game's own sombrero vueltiao hat and pesos. Each hand-off: 3 Spanish lines with English sub-lines, one Spanish-only reply.
   2. 20 micro-secrets on walkable Cartagena tiles, each with a sparkle tell, coins and a joke prize from «Señor Totumo».
   3. 6 torn «Guía de Cartagena 1985» pages that hint at the secrets, and a 📜 Guía screen (Status menu + 🎮 hub «El barrio vivo»).
   Everything lives in tools/fx129b_rt.js (wrappers over talkTo / interact / tryMove / renderMenu and the HZmap112 / HZarr112 hooks).
   This step changes no existing code: it asserts that every anchor the runtime relies on is in the built page exactly once, then
   injects the runtime before </body> (after fx128w, so its wrappers are outermost). Refuses to apply twice.
   Usage: node tools/fx129b.js [page.html] (default cur/emp.html). Exports patch(s, rt) so a test can run it in memory. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'const T=16,MW=108,MH=58;',                                              /* map size (spots are checked against MAP in the test) */
  'const solid=t=>"#BSCTFW~".includes(t);',
  'const NPCS=[',                                                          /* traders are pushed onto NPCS */
  'const NSTILL=[',                                                        /* and held still like the buseta stops */
  'function npcAt(x,y){',
  'function talkTo(n){',                                                   /* wrapped: our NPC ids open the trade card */
  'function interact(){if(dlgOpen){advanceDlg();return}if(mode!=="world")return;',   /* wrapped: secrets you face */
  'function tryMove(d){',                                                  /* wrapped: no walking while the card is up */
  'function facing(){',
  'try{window.HZmap112&&HZmap112(cx,camX,camY,s,t,T)}catch(e112){}',        /* frame hook: sparkles and the «!» */
  'try{window.HZarr112&&HZarr112()}catch(e112){}',                         /* arrive hook: stepping on a secret */
  'window.HZarr112=function(){',                                           /* m112 sets the arrive hook; we chain onto it */
  'let mode="world",held=null,dlgOpen=false,stepping=false;',
  'let P={x:st.pos.x',
  'let navPath=null,autoWalk=false;',
  'function setNav(go,label){',                                            /* 🧭 Llévame uses the game's gold trail */
  'function gainCash(n){',
  'function toast(t){',
  'function placePet(){',
  'function renderMenu(){',                                                /* wrapped: one 📜 button */
  'function openScreen(fn){mode=fn===renderBattle?"battle":"screen";',
  'function toWorld(){navRefresh();',
  '["tanboonie","Sombrero vueltiao",120,"boonie"',                          /* the reward hat */
  'window.HZparche122=()=>openScreen(render);',                            /* the 🎮 hub lists HZparcheMods */
  '<script id="fx128w">'                                                   /* runs after fx128w */
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx129b">')) throw new Error('fx129b already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx129b: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx129b: runtime contains a closing script tag');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx129b: no </body>');
  s = s.slice(0, i) + '<script id="fx129b">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx129b" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx129b_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx129b ok (' + ANCHORS.length + ' anchors)');
}
