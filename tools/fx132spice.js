/* fx132spice (2026-12-11, s132): 🌶 battle spice. Four battle extras, all in tools/fx132spice_rt.js:
   1. 🔒 boss locks (Sea of Stars): topic locks above a mode:"boss" foe; right answers on that topic break them; a miss while any
      lock stands hits +50% (b.atk raised for that one answer() call).
   2. 💭 inner voices (Disco Elysium): Corazón, Labia, Tumbao bubbles at a boss start and after misses, at most one per 3 answers.
   3. ✨ stylish moves (Paper Mario): a 400 ms ring after strike(); Ⓐ / Space / Enter / click inside it = «¡Con tumbao!»
      (+20% boss damage on that hit, +$3); the press is swallowed. Optional, never a failure.
   4. 🏃 ¡Pa' fuera! (EarthBound): instant win over a street foe beaten 5+ times that you outclass; pesos only, no learning credit.
   Settings rows «Movidas con estilo» and «Voces internas» go under «Quick strikes». State in st.s132 (saved with the game).
   5. The same locks and voices in the conversation bosses (startScene("boss_"+ch)), through window.HZscnPost.
   This step changes no existing code: it asserts that every anchor the runtime relies on is in the built page exactly once, then
   injects the runtime before </body>. Runs after fx131rina (the last step), so its wrappers are outermost and its text is final
   («Señorita Rina» is written as such). Refuses to apply twice.
   Usage: node tools/fx132spice.js [page.html] (default cur/emp.html). Exports patch(s, rt) so a test can run it in memory. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'function startBattle(cfg){clearTimers();',                                   /* locks, boss-start voice, the Pa' fuera offer */
  'function answer(k){const b=battle;if(!b||b.phase!=="q")return;',             /* lock breaks, +50% boss hit, voices after a miss */
  'else if(b.atk){const dmg=Math.max(1,Math.round((b.atk+1-gf.def)',            /* the miss damage reads b.atk (the +50% lever) */
  'function renderBattle(){const b=battle;if(!b)return;',                       /* lock row, voice bubble, style ring, offer card */
  '<div class="foe-spot"><div class="fhud"><div class="lvd" title="Level">',                /* locks and the ring sit in the foe spot */
  '<div class="slab" id="qtxt">',                                               /* the voice bubble goes right after the slab */
  '<div class="deck">',                                                          /* the offer card replaces what follows the deck */
  'function strike(p){const b=battle;if(!b||!b.active)return;',                 /* the hit lands: style window opens */
  'if(b.mode==="boss"){b.foeHP-=dmg;',                                           /* boss damage is foeHP before minus after */
  'b.atk=Math.round(b.atk*1.5);setTimeout(()=>popText("¡"+b.foe.n+" se puso furioso!"', /* enraged boss: locks up again once */
  'function endBattle(){const b=battle;if(!b||!b.active)return;',               /* per-foe wins; the auto-win ends here */
  'else if(b.mode==="wild"){if(b.correct>=Math.ceil(b.queue.length/2))',       /* the wild win rule the wrapper mirrors */
  'const nq=$("#nq");if(nq){nq.onclick=nextQ;',                                 /* Ⓐ / Enter in the result phase = Siguiente */
  'function renderMenu(){',                                                     /* settings rows */
  '$("#qk").onclick=()=>{st.quick=!st.quick;save();renderMenu()}',              /* they go after «Quick strikes» */
  'if ((window.HZtz77 && HZtz77(down, focusEl && vis(focusEl) ? focusEl : null, setFocus))', /* pad: Ⓐ / Ⓑ are taken first */
  'else if(mode==="battle")battleKey(e)});',                                    /* keyboard: document listener (ours: window capture) */
  'const level=x=>1+Math.floor(Math.sqrt(x/25));',
  'const maxHP=()=>',
  'const SPECIES=[',
  'const GOLD_SP=SPECIES.length-1;',
  'const RAR={C:{',                                                              /* foe.sp → SPECIES[sp].r rarity */
  'function gainCash(n){',
  'function popText(t,color){',
  'function tone(f,d=.12,type="square",vol=.05,when=0){',
  'window.HZpandilla129={',                                                      /* crew: a still-recruitable foe gets no offer */
  /* conversation bosses (scene engine) */
  'sc={key,S,rounds,i:0,right:0,phase:"q",extra};openScreen(renderScene);return true};',          /* scene state: key, rounds, i, phase, pick */
  'function renderScene(){renderScene0();if(window.HZscnPost)try{HZscnPost(sc,renderScene)}',     /* every render ends in HZscnPost (our hook) */
  '<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(S.title)}</h1>${backBtn("Leave")}</div>${art(S.theme)}', /* header: locks go after it */
  '<div class="opts">${r.opts.map((o,k)=>done?',                                              /* the voice goes before the replies… */
  '${done?`<div class="why ${r.opts[s.pick].ok?"ok":"no"}">',                                    /* …or after the feedback line */
  'window.HZbossCV=BOSSCV;',                                                                     /* boss tag (rina, baye, tachi…) */
  '/* the boss is the conversation; the quiz fight stays as the Elite rematch */',               /* bosses are startScene("boss_"+ch) */
  'n.textContent="🔁 Otra vez · say it right to win";n.onclick=()=>{s.phase="q";s.pick=null;r.opts=null;again()}', /* a miss = free retry */
  'const stars=right===n?3:right>=n-1?2:1;st.boss[ch]=Math.max(prev,stars)',                     /* first-try lines of n set the stars */
  'l1130 = l0130.filter(e => !(e.dataset && e.dataset.pd130b))',                                 /* pad first focus skips data-pd130b */
  '<script id="fx130pad">',                                                      /* runs after the pad layer */
  '<meta name="fx131rina" content="applied">'                                   /* and after the Señorita Rina text pass */
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx132spice">')) throw new Error('fx132spice already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx132spice: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx132spice: runtime contains a closing script tag');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx132spice: no </body>');
  s = s.slice(0, i) + '<script id="fx132spice">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx132spice" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx132spice_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx132spice ok (' + ANCHORS.length + ' anchors)');
}
