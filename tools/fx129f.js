/* fx129f (2026-12-11, s129): 💞 Confianza · family bonds with real payoffs.
   Trust ranks 0-8 for Emily, la señora Rina, Baye, Tari, Fredo and Tía Tachi grow from La Campaña answers with that person, Rina's family
   talk scenes, 🎁 gifts and 🍽 shared meals, and never decay. Ranks unlock always-on battle perks (once per fight), duo finishers on
   fx128c's every-5th «¡Remate!», heart-event scenes (ranks 2/4, 6/8 ready), keepsakes, and a pad-navigable 💞 Confianza screen in El Parche.
   Everything lives in tools/fx129f_rt.js (wrappers over startBattle / renderBattle / answer / strike / window.HZfin128, an HZbus "p122"
   listener, a HZparcheMods entry). This step changes no existing code: it asserts that every anchor the runtime relies on is in the built
   page exactly once, then injects the runtime before </body> (after fx128w and fx129p, so its wrappers are outermost).
   Refuses to apply twice. Usage: node tools/fx129f.js [page.html] (default cur/emp.html). Exports patch(s, rt) so a test can run it in memory. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'function startBattle(cfg){clearTimers();',                              /* Tari's +1 combo, per-fight perk state */
  'function answer(k){const b=battle;if(!b||b.phase!=="q")return;',         /* Rina / Tachi after a miss */
  'function renderBattle(){const b=battle;if(!b)return;',                   /* 💡 Emily / ⏭ Fredo buttons */
  '<div class="slab" id="qtxt">',                                          /* the buttons go right after the question slab */
  'function strike(p){const b=battle;if(!b||!b.active)return;',             /* Baye's follow-up hit */
  'box.addEventListener("pointerdown",hit);battle._hit=hit}',               /* the timing bar calls strike() by name */
  'function nextQ(){const b=battle;if(!b)return;if(b.over||st.hp<=0)return endBattle();', /* Fredo's skip moves on */
  'b.over=st.hp<=0||(b.mode!=="boss"&&b.i>=b.queue.length-1&&!b.requeue);', /* Tachi recomputes this after a heal from 0 */
  'b.wrong++;b.swFree=false;',                                             /* the miss path (fx128c) */
  'function clearTimers(){',
  'function makeQ(',
  'const maxHP=()=>',
  'const level=x=>',
  'function gainCash(n){',
  'function popText(t,color){',
  'window.HZfin128=function(){',                                           /* duo finisher rides the «¡Remate!» */
  'if(b.mode!=="medic"&&(b.combo||0)>0&&b.combo%5===0){mult*=1.5;msg=(window.HZfin128?HZfin128():',
  'window.HZs108=S108;',                                                   /* Rina's family talk scenes */
  'window.HZp122_campana_test={CP,',                                       /* the open Campaña turn tells who is talking */
  'HZbus.emit("p122",{mod:"campana",pillar,ok,ms:ms==null?null:ms,chunk:chunk||null',
  'window.HZparche122=()=>openScreen(render);',                            /* El Parche hub (back target) */
  'window.HZparche122.open=window.HZparcheHub;',
  'let screen=null;\nfunction openScreen(fn){mode=fn===renderBattle?"battle":"screen";screen=fn;',
  '<script id="fx128w">'                                                   /* runs after fx128w */
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx129f">')) throw new Error('fx129f already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx129f: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx129f: runtime contains a closing script tag');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx129f: no </body>');
  s = s.slice(0, i) + '<script id="fx129f">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx129f" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx129f_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx129f ok (' + ANCHORS.length + ' anchors)');
}
