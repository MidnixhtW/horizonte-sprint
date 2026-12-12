/* fx132shop (2026-12-11, s132 + s132b): 🛒 La Tienda becomes four Cartagena stalls (Seño Nelly, Don Chepe, Yeison, Seño Dionisia «La palenquera»), 50 items, fixed prices,
   a deterministic «Oferta del día», «Cliente fijo» levels, «🏠 Tu rincón», and a tiny Spanish exchange on every purchase (a miss still buys).
   Spec: reports/Shop research (s132).md. Nothing in the shop sells chance: the old Supplies (care packages, scratch cards, lotteries,
   crates, the Special pass, vouchers) and San Andresito tabs and the deal card are gone from the shop UI.
   Everything lives in tools/fx132shop_rt.js (wrappers over renderShop, dealCode, gainCash, wildEncounter, arrive98, toWorld, startBattle,
   renderBattle, renderMenu, HZpandilla129_test.p129tinto, HZpesca129_test.F.par / paramsS, window.HZmap112, window.HZsc77 and window.HZscnPost;
   all chained). Lock key / charged tinto call window.HZspice132.shop (fx132spice). Don Chepe buys spare fish from st.s129.
   This step changes no existing code: it asserts that every anchor the runtime relies on is in the built page exactly once, then injects
   the runtime before </body> (after fx130pad and, when present, fx132spice, so its wrappers are outermost).
   Refuses to apply twice. Usage: node tools/fx132shop.js [page.html] (default cur/emp.html). Exports patch(s, rt) so a test can run it in memory. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'function renderShop(){',                                                   /* the stall picker; the old shelves under «Equipo y estilo» */
  'let shopTab="sup";',                                                       /* the old Supplies tab is the default: moved to Gear */
  'function dealCode(){',                                                     /* retired: returns "" */
  'function bmOffers(){',                                                     /* San Andresito: its tab is removed */
  'const ITEMDEF={',                                                          /* coffee, intel, hook, wingman, mre, net live in st.items */
  'const BOOSTS={',                                                           /* angel: st.boost.revive */
  'const LOOKS={',                                                            /* boonie (fisher's hat), mess (guayabera) */
  'abu:{n:"Camiseta de la Selección"',                                        /* the Real Cartagena shirt is drawn with this look */
  '["nvg","Gafas de rumba"',                                                  /* the Bocagrande shades are drawn with this look */
  'function gainCash(n){',                                                    /* earnings log */
  'function wildEncounter(){',                                                /* Bajo perfil */
  'if(t===","&&!vehGlide()&&(st.enc113=(st.enc113||0)+1)>=',                  /* the tall-grass step check that calls it */
  'function arrive98(to,fast){',                                              /* bus pass / $8 fare */
  'function toWorld(){',                                                      /* daily crab, legacy reset */
  'function startBattle(cfg){clearTimers();',                                 /* picó: Vacilón +1 combo */
  'function renderBattle(){const b=battle;if(!b)return;',                     /* LT pulse on the item bar */
  'view.querySelectorAll("[data-it]").forEach(x=>x.onclick=()=>useItem(x.dataset.it));', /* the item bar buttons carry data-it */
  'function renderMenu(){',                                                   /* 🛒 La Tienda button */
  'let screen=null;\nfunction openScreen(fn){',
  'const maxHP=()=>',
  'function today(){',
  'function p129tinto(){',                                                    /* Termo de tinto */
  'window.HZpandilla129_test={P129,',                                         /* exports p129tinto, P129.talk, consts, p129talkView */
  'function paramsS(f,s){',                                                   /* Sardina, Nylon */
  'window.HZpesca129_test={F,',                                               /* exports F (cast state), paramsS */
  'window.HZpesca129={open:openV,go:goS,bite:forceBite,state:()=>S(),spot:',  /* give("cangrejo") for the crab trap */
  'for(const sc of SECB){if(b.sec[sc.id]||chebB(P,sc)>5)continue;',           /* fx129b sparkles stop at 5 tiles: Linterna draws 6-9 */
  'window.HZbarrio129_test={B129,',                                           /* exports SECB, S */
  'Object.assign(window.HZconfianza129,{open,rank,pts:ptsOf,gain,state:S,',   /* gifts and the vitrina: gain(), state().p[w].gift */
  'window.HZbr90={ans:brAns',
  'const ROUTE=',                                                             /* «Lo más pedido»: a boss still ahead (with chOpen) */
  'let chOpen=ch=>',
  'function renderScene(){renderScene0();if(window.HZscnPost)',              /* boss scenes: the lock key runs after fx132spice's scene hook */
  'window.HZpesca129_test={F,FISH,BY,',                                       /* Vender: fish data (k, p) and st.s129 bag / don */
  '<script id="fx130pad">'                                                    /* runs after the pad layer */
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx132shop">')) throw new Error('fx132shop already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx132shop: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx132shop: runtime contains a closing script tag');
  if (/Math\.random/.test(rt)) throw new Error('fx132shop: runtime uses Math.random');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx132shop: no </body>');
  s = s.slice(0, i) + '<script id="fx132shop">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx132shop" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx132shop_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx132shop ok (' + ANCHORS.length + ' anchors)');
}
