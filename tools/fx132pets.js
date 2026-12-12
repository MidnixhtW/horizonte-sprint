/* fx132pets (2026-12-11, s132): 🐾 every pet does its own thing (24 curated pets, one ability key each, legacy pets mapped onto them),
   «Cariño» pet levels 1-5 (fights + cookies, no chance, no decay, ✨ at 5), and 🔧 «El taller de Maestro Lucho» in Getsemaní:
   3 deterministic upgrade tiers for Tinto, Pista, Truco and Xolo (gear keeps its Mk II / Mk III upgrades in «Equipo y estilo»),
   each bought through a short Spanish exchange (a miss gets a gentle recast and still completes).
   Everything lives in tools/fx132pets_rt.js (wrappers over fx, answer, useItem, renderBattle, startBattle, endBattle, toWorld,
   renderShop, renderLocker, the HZpesca129_test.F «par» setter, HZbus "f129", HZspice132.shop; all chained).
   This step changes no existing code: it asserts that every anchor the runtime relies on is in the built page exactly once, that
   fx132spice and fx132shop are already in, then injects the runtime before </body> (after them, so its wrappers are outermost).
   Refuses to apply twice. Usage: node tools/fx132pets.js [page.html] (default cur/emp.html). Exports patch(s, rt) so a test can run it in memory. */
const fs = require('fs');
const path = require('path');

/* what the runtime wraps or reads; if one moves, fix the runtime before building */
const ANCHORS = [
  'const PETS={',                                                             /* the roster table; new pets are added, names Spanish-ized */
  'const NEWPET=[',                                                           /* legacy named pets: mapped by S132PT_OVR */
  'PETS["p2"+i]=',                                                            /* generated legacy pets (FXR cycle): mapped by body template */
  'PETS["p3"+i]=',
  'Object.keys(PETS).forEach(k=>{if(/^p\\d/.test(k)&&!ownP.has(k)&&st.pets.on!==k){delete PETS[k];', /* unowned p2/p3 are trimmed before us */
  'const PETQ={',                                                             /* petLine(): lines for the new pets */
  'const gLv=k=>st.gear.lv[k]||1,pLv=k=>1+Math.min(2,Math.floor((st.pets.xp[k]||0)/3));', /* old treats: 2 Cariño each */
  'function fx(){const o={atk:0,def:0,crit:0,cash:0,xp:0,time:0,block:0,find:0,cap:0,res:0};', /* the core sum the active pet is taken out of */
  'if(PETS[st.pets.on])add(PETS[st.pets.on],pLv(st.pets.on));return o}',      /* … through st.pets.on */
  'else if(b.atk&&(b.blocked||0)<gf.block){b.blocked=(b.blocked||0)+1;',      /* Rex: fx().block */
  'if(ok&&b.mode!=="medic"){const fd=fx().find;if(fd){st.cash+=fd;b.cash+=fd}}', /* Don Bigotes: fx().find */
  'const cw=.06+gf.crit;',                                                    /* gallo: fx().crit */
  'if(b.autocrit){b.autocrit=false;if(mult<3){mult=3;',                       /* babilla: triple bite */
  'b.ansMs=b.qShown?Date.now()-b.qShown:99999;',                              /* tortuga: thinking time */
  'function capChance(b){',                                                   /* guacamaya: fx().cap */
  'const odMax=()=>',                                                         /* overdrive charges (Rex, Tinto) */
  'function answer(k){const b=battle;if(!b||b.phase!=="q")return;',
  'function useItem(k){const b=battle;if(!st.items[k])return;st.items[k]--;',
  'if(k==="wingman"){const q=b.queue[b.i];b.queue.push(makeQ(q.it));',        /* Xolo pushes the question to the end of the queue */
  'data-it="coffee" ${st.items.coffee&&st.hp<mh?"":"disabled"}',             /* Tinto is greyed at full HP: upgraded tiers re-enable it */
  'data-it="intel" ${st.items.intel&&!b.removed.length&&q.opts.length>2?"":"disabled"}',
  '${b.hook?`<div class="why" style="border-color:var(--gold)"><span class="lbl" style="color:var(--gold)">Truco</span><div>${esc(LBY[q.it.lid].mn)}</div></div>`:""}',
  '<div class="hn gold">${PETS[pet].fx.block?',                                /* the pet card label */
  'function nextQ(){const b=battle;if(!b)return;if(b.over||st.hp<=0)return endBattle();b.i++;b.phase="q";b.pick=null;b.removed=[];b.hook=false;',
  'function renderBattle(){const b=battle;if(!b)return;',
  'function startBattle(cfg){clearTimers();',
  'function endBattle(){const b=battle;if(!b||!b.active)return;b.active=false;',
  'function toWorld(){',
  'function renderShop(){',
  'if(shopTab==="pet")body=grid("",Object.keys(PETS).map(k=>',                 /* the aisle iterates enumerable PETS keys */
  'prev:`<canvas class="pcv" data-petp="${k}" width="18" height="18"></canvas>`,tag:rn',
  'const prodCard=o=>`<div class="prod ',
  'function renderLocker(){',
  'let screen=null;\nfunction openScreen(fn){',
  'function toggleEquip(code){',
  'const maxHP=()=>',
  'function today(){',
  'd.id="hub126";',                                                           /* the menu hub: 🔧 El taller is appended */
  'window.HZpesca129_test={F,',                                               /* F (par setter), FISH, S, sellableS */
  'function paramsS(f,s){',
  'window.HZpandilla129_test={P129,',                                         /* P129.talk, consts.P129_CONF, p129talkView */
  'if(ok){T.conf=Math.min(P129_CONF,T.conf+1);T.right++}',
  'const g2=gain(w,GAIN[tier],"gift:"+k);',                                   /* gifts emit f129 with why "gift:…" */
  'if(window.HZbus)HZbus.emit("f129",{who:w,n,why:why||null,from,to})',
  'Object.assign(window.HZconfianza129,{open,rank,pts:ptsOf,gain,state:S,',
  'window.HZbarrio129_test={B129,',                                           /* SECB, S().sec */
  'window.HZplaySeq=playSeq;',                                                /* the loro plays recorded clips only */
  'shop:{breakOne:s132breakOne,setWin:s132setWin,winMs:s132winMs,WINMAX:S132_WINMAX}', /* fx132spice: iguana, mariamulata */
  '<script id="fx130pad">',
  '<script id="fx132spice">',
  '<script id="fx132shop">'
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx132pets">')) throw new Error('fx132pets already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx132pets: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx132pets: runtime contains a closing script tag');
  if (/Math\.random/.test(rt)) throw new Error('fx132pets: runtime uses Math.random');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx132pets: no </body>');
  if (i < s.lastIndexOf('<script id="fx132shop">') || i < s.lastIndexOf('<script id="fx132spice">')) throw new Error('fx132pets: </body> before fx132shop / fx132spice');
  s = s.slice(0, i) + '<script id="fx132pets">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx132pets" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx132pets_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx132pets ok (' + ANCHORS.length + ' anchors)');
}
