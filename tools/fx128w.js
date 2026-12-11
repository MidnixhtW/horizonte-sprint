/* fx128w (2026-12-11, s128): 🔁 Repaso en la calle · street review. La Campaña's due phrases come back in the world.
   1. Wild battles: up to 2 questions are due Campaña phrases (tag «🔁»), heard first, Spanish options, a miss still hits.
   2. Map chatter: at most once per 3 minutes of play, a family member or neighbour says a due line; Ⓐ answers, Ⓑ dismisses.
   Everything lives in tools/fx128w_rt.js (wrappers over startBattle / renderBattle / answer / record / interact / tryMove and the
   HZmap112 frame hook). This step changes no existing code: it asserts that every anchor the runtime relies on is in the built page
   exactly once, then injects the runtime before </body> (after every other runtime section, so its wrappers are outermost).
   Runs after fx126c (the last build step). Refuses to apply twice. Usage: node tools/fx128w.js [page.html] (default cur/emp.html).
   Exports patch(s, rt) so a test can run it in memory. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'function record(id,ok){try{window.HZbr90&&HZbr90.ans("m:"+id',          /* record(): skipped for w128 ids */
  'function wildPool(fl){',                                                /* wild battle items (unchanged; queue is edited after) */
  'wildEncounter=function(){sfx.enc();const fl=curFL(),pool=wildPool(fl);', /* startBattle({mode:"wild"...}) */
  'function startBattle(cfg){clearTimers();',
  'function answer(k){const b=battle;if(!b||b.phase!=="q")return;',
  'function renderBattle(){const b=battle;if(!b)return;',
  '<div class="slab" id="qtxt">',                                          /* 🔁 tag and 🔊 bar go around the slab */
  '${b.phase==="result"?`<div class="why ${b.lastOk?"ok":"no"}">',          /* recast goes into .why */
  'data-it="hook"',                                                        /* Truco is disabled on a Campaña question */
  'b.misses.push(q.it);',                                                  /* a w128 miss is taken back out (no «eco») */
  'function interact(){if(dlgOpen){advanceDlg();return}if(mode!=="world")return;',
  'function tryMove(d){',
  'if (down(0)) interact();',                                              /* pad A in the world calls interact() */
  'try{window.HZmap112&&HZmap112(cx,camX,camY,s,t,T)}catch(e112){}',        /* the map's frame hook (play time + 💬) */
  'let mode="world",held=null,dlgOpen=false,stepping=false;',
  'let P={x:st.pos.x',
  'const NPCS=[',
  'id="dlg"',
  'window.HZplaySeq=playSeq;',
  'window.HZcampana124.due=function(lim){return dueIds(lim||20)};',
  'window.HZcampana124.queue=function(id)',
  'window.HZcampana124.met=id=>'
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx128w">')) throw new Error('fx128w already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx128w: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx128w: runtime contains a closing script tag');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx128w: no </body>');
  s = s.slice(0, i) + '<script id="fx128w">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx128w" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx128w_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx128w ok (' + ANCHORS.length + ' anchors)');
}
