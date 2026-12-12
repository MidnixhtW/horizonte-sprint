/* fx133up test: strips any fx133up block from a copy of cur/emp.html, swaps in the current fx129p / fx132spice / fx132shop / fx132pets
   runtimes from tools/ (so the copy matches what build79 would produce), applies tools/fx133up.js in memory (anchors, single apply,
   order after fx132pets), parse-checks tools/fx133up_rt.js, then runs fx132pets_rt.js + fx133up_rt.js in a vm with stub game globals
   plus the real fx() / useItem() / upCost cut from the page.
   Checks: the price table and every price on it; 96 mañas, A ≠ B, no two alike across pets, none that removes options; maña values
   and extras in their contexts; picks, swaps (first free, then $30, a miss still completes, Ⓑ before answering costs nothing);
   catch-up; Callo (10 / 35, info not removal); the 2-option cap (base Pista, Focus, pets); Rodaje (15 / 40, bench learning, Vacilón
   combo, Mamador tinto) and its wiring in fx129p; fish tiers, Cambalache, taller stages and their perks; previews; gear Mk; old saves;
   pad markup and Spanish rules. Usage: node tools/fx133up_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx133up_rt.js'), 'utf8');
const ptRt = fs.readFileSync(path.join(__dirname, 'fx132pets_rt.js'), 'utf8');
const pRt = fs.readFileSync(path.join(__dirname, 'fx129p_rt.js'), 'utf8');
const pagePath = path.join(root, 'cur/emp.html');
const page = fs.existsSync(pagePath) ? fs.readFileSync(pagePath, 'utf8') : null;
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };
const eq = (a, b, m) => { assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m); checks++; };

/* ---- 0. the build step, in memory, on a copy of the current page ---- */
function swapBlock(s, id, file) {
  const tag = '<script id="' + id + '">'; const a = s.indexOf(tag); if (a < 0) return s;
  const b = s.indexOf('</script>', a); const src = fs.readFileSync(path.join(__dirname, file), 'utf8');
  return s.slice(0, a) + tag + '\n' + src + '\n' + s.slice(b);
}
{
  const { patch, ANCHORS } = require('./fx133up.js');
  if (page) {
    let s = page;
    const a = s.indexOf('<script id="fx133up">');
    if (a >= 0) { const b = s.indexOf('</script>', a); s = s.slice(0, a) + s.slice(b + '</script>'.length).replace(/^\n/, ''); }
    s = s.replace('<meta name="fx133up" content="applied">\n', '');
    for (const [id, f] of [['fx129p', 'fx129p_rt.js'], ['fx132spice', 'fx132spice_rt.js'], ['fx132shop', 'fx132shop_rt.js'], ['fx132pets', 'fx132pets_rt.js']]) s = swapBlock(s, id, f);
    ok(!s.includes('<script id="fx133up">'), 'stripped');
    const out = patch(s, rt);
    ok(out.includes('<script id="fx133up">') && out.includes('<meta name="fx133up" content="applied">'), 'injected');
    for (const id of ['fx129p', 'fx130pad', 'fx132spice', 'fx132shop', 'fx132pets']) ok(out.lastIndexOf('<script id="fx133up">') > out.lastIndexOf('<script id="' + id + '">'), 'after ' + id);
    assert.throws(() => patch(out, rt), /already applied/); checks++;
    assert.throws(() => patch(s.replace('<script id="fx132pets">', '<script id="fx132petsX">'), rt), /anchor count 0/); checks++;
    assert.throws(() => patch(s, rt + '\nMath.random()'), /Math\.random/); checks++;
    console.log('patch ok:', ANCHORS.length, 'anchors, each exactly once; refuses twice, without fx132pets, with Math.random');
  } else console.log('no cur/emp.html: anchor check skipped');
  new Function(rt);
  ok(!/<\/script/i.test(rt), 'no closing script tag');
  ok(!/Math\.random/.test(rt), 'no Math.random in the runtime');
  for (const bad of [/speechSynthesis/, /SpeechSynthesisUtterance/, /SpeechRecognition/, /getUserMedia/, /<input/i, /<textarea/i, /\beval\(/, /setInterval\(/, /\bILR\b/, /contenteditable/i, /countdown/i])
    ok(!bad.test(rt), 'banned in runtime: ' + bad);
  for (const m of rt.matchAll(/font-size:(\d+)px/g)) ok(+m[1] >= 12, 'font-size ' + m[1] + 'px');
  ok(/body:not\(\[data-input=pad\]\) \.s133pad\{display:none!important\}/.test(rt), 'glyph chips only in pad mode');
  for (const m of rt.matchAll(/\n(?:function|const|let) ([A-Za-z_$][\w$]*)/g)) ok(/^(s133|S133)/.test(m[1]), 'prefix: ' + m[1]);
  const wins = [...rt.matchAll(/window\.([A-Za-z0-9_$]+)\s*=/g)].map(m => m[1]);
  for (const w of wins) ok(/^(HZup133|HZup133_test)$/.test(w), 'window name ' + w);
  /* the extension points are really called by the modules (fx129p is not loaded in the vm below) */
  for (const n of ['"amt"', '"perk"', '"tinto"', '"card"']) ok(pRt.includes('p129ext(' + n), 'fx129p calls ext ' + n);
  ok((pRt.match(/p129ext\("win"/g) || []).length === 2, 'fx129p: both win counters call ext win');
  ok(!/>Pulsa</.test(pRt), 'fx129p: no «Pulsa»');
  for (const n of ['"val"', '"pts"', '"lvup"', '"cutRoom"', '"petCard"', '"itemCard"', '"fishWhy"', '"upCost"', '"tab"', '"head"']) ok(ptRt.includes('s132ptExt(' + n), 'fx132pets calls ext ' + n);
  console.log('runtime parses, no Math.random, no TTS / mic / typing / timers, 12 px minimum, s133 prefix, extension points wired');
}

/* ---- real sources cut from the page ---- */
const cut = (a, b) => { if (!page) return null; const i = page.indexOf(a); if (i < 0) return null; const j = page.indexOf(b, i); return j < 0 ? null : page.slice(i, j); };
const SRC = {
  fx: cut('const gLv=', '\n/* Decorations') || `const gLv=k=>st.gear.lv[k]||1,pLv=k=>1+Math.min(2,Math.floor((st.pets.xp[k]||0)/3));const MK=["","","Mk II","Mk III"];const gname=k=>GEAR[k].n+(gLv(k)>1?" "+MK[gLv(k)]:"");const upCost=k=>Math.round(GEAR[k].price*.8*gLv(k)),TREAT=20;
function fx(){const o={atk:0,def:0,crit:0,cash:0,xp:0,time:0,block:0,find:0,cap:0,res:0};const add=(d,lv)=>{if(!d||!d.fx)return;const s=1+.5*(lv-1);Object.entries(d.fx).forEach(([a,v])=>o[a]+=a==="block"?lv:a==="def"||a==="find"||a==="time"?Math.round(v*s):v*s)};
  Object.values(st.gear.eq).forEach(k=>GEAR[k]&&add(GEAR[k],gLv(k)));if(PETS[st.pets.on])add(PETS[st.pets.on],pLv(st.pets.on));return o}`,
  useItem: cut('function useItem(k){', '\nfunction startQTimer')
};

/* ---- the stub game ---- */
const FISH = [
  { id: 'mojarra', es: 'la mojarra', en: 'mojarra', t: 1, k: 'pez', ic: '🐟', p: 8 }, { id: 'lebranche', es: 'el lebranche', en: 'mullet', t: 1, k: 'pez', ic: '🐟', p: 8 },
  { id: 'chancleta', es: 'una chancleta', en: 'a flip-flop', t: 1, k: 'cosa', ic: '🩴', p: 1 },
  { id: 'jurel', es: 'el jurel', en: 'jack', t: 2, k: 'pez', ic: '🐟', p: 18 }, { id: 'sierra', es: 'la sierra', en: 'mackerel', t: 2, k: 'pez', ic: '🐟', p: 20 },
  { id: 'pargo', es: 'el pargo rojo', en: 'red snapper', t: 3, k: 'pez', ic: '🐠', p: 35 }, { id: 'botella', es: 'una botella', en: 'a bottle', t: 3, k: 'cosa', ic: '🍾', p: 30 },
  { id: 'sabalo', es: 'el sábalo', en: 'tarpon', t: 4, k: 'pez', ic: '🐋', p: 90 }];
const baseSt = () => ({ cash: 1000, hp: 40, xp: 100, items: { coffee: 9, intel: 9, hook: 9, wingman: 9, net: 0 }, pets: { own: [], on: '', xp: {} },
  gear: { eq: { weapon: 'pen' }, lv: {}, own: ['pen', 'laser', 'exo'] }, dex: {}, fr: {} });
function makeCtx(opt) {
  opt = opt || {};
  const log = { toasts: [], pops: [], saves: 0, rb: 0, play: [], br: [], bus: [], shop: 0, world: 0, menu: 0 };
  const tq = []; const nodes = {};
  const view = { hidden: false, html: '', set innerHTML(h) { this.html = h; }, get innerHTML() { return this.html; },
    querySelector(sel) { if (sel === '#s132ptRoot') return this.html.includes('id="s132ptRoot"') ? { id: 's132ptRoot' } : null; if (sel === '#s133Root') return this.html.includes('id="s133Root"') ? { id: 's133Root' } : null; return nodes[sel] || null; },
    querySelectorAll(sel) { return nodes['ALL:' + sel] || []; } };
  const listeners = {};
  const s129 = { bag: Object.assign({ mojarra: 1, lebranche: 1, jurel: 0, sierra: 0, pargo: 0, sabalo: 0 }, opt.bag || {}), don: Object.assign({}, opt.don || {}) };
  const sellable = id => { const f = FISH.find(x => x.id === id); if (!f || f.k !== 'pez') return 0; return Math.max(0, (s129.bag[id] | 0) - 1 - (s129.don[id] ? 0 : 1)); };
  const BY = { canafibra: { id: 'canafibra', d: ['old', 'old'] }, canaespigon: { id: 'canaespigon', d: ['old', 'old'] } };
  const ctx = {
    console, Date, Math, JSON, Set, Map, Array, Object, String, RegExp, Error, Number, isFinite, Symbol, Promise,
    setTimeout: f => { tq.push(f); return tq.length; }, clearTimeout() {},
    addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); },
    MutationObserver: class { constructor() {} observe() {} },
    document: { head: { insertAdjacentHTML(p, h) { log.css = (log.css || '') + h; } }, body: { dataset: {} },
      addEventListener(t, f, c) { (listeners['doc:' + t] = listeners['doc:' + t] || []).push(f); },
      getElementById: id => id === 'view' ? view : (id === 's132ptcss' || id === 's133css') ? (log.css && log.css.includes('id="' + id + '"') ? {} : null) : null,
      createElement: () => ({ setAttribute() {}, addEventListener() {} }) },
    HZvm88: { 'Pregunta con audio': 1 },
    HZplaySeq: a => { log.play.push(a); return true; },
    HZbr90: { ans: (...a) => log.br.push(a) },
    HZpesca129_test: { F: { par: null }, FISH, BY: Object.fromEntries(FISH.map(f => [f.id, f])), S: () => s129, sellableS: sellable },
    HZpesca129: { state: () => s129 },
    HZshop132_test: { s132shSellable: sellable, S132SH_BY: BY },
    HZshop132: { sell() { log.sell = (log.sell | 0) + 1; } },
    view, __L: log, __DAY: opt.day || '2026-12-12', __nodes: nodes, __tq: tq, __s129: s129, __BY: BY, __listeners: listeners
  };
  const bus = {};
  ctx.HZbus = { on: (e, f) => { (bus[e] = bus[e] || []).push(f); }, emit: (e, p) => { log.bus.push([e, p]); (bus[e] || []).forEach(f => f(p)); } };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`
    var st=${JSON.stringify(opt.st || baseSt())};
    let screen=null;var mode="world";var battle=null;var P={x:10,y:10,dir:"down"};let shopTab="gear";
    const GEAR={pen:{n:"Red Pen",slot:"weapon",price:120,fx:{atk:.15}},laser:{n:"Laser Pointer",slot:"weapon",price:600,fx:{atk:.4}},exo:{n:"Exo",slot:"armor",price:1200,fx:{def:4}},mid:{n:"Mid",slot:"charm",price:300,fx:{xp:.1}}};
    const LBY={L1:{mn:"un truco"},L2:{}};
    const PETQ={};
    const PETS={rex:{n:"Rex",price:450,d:"",fx:{block:1}},whiskers:{n:"Don Bigotes",price:300,d:"",fx:{find:2}},falcon:{n:"Halcón",price:800,d:"",fx:{atk:.1}},bot:{n:"Robot",price:550,d:"",fx:{block:1}}};
    ${SRC.fx}
    const level=x=>1+Math.floor(Math.sqrt(x/25));
    const odMax=()=>5;
    const maxHP=()=>24+level(st.xp)*3;
    function today(){return __DAY}
    function save(){__L.saves++} function toast(t){__L.toasts.push(t)} function popText(t){__L.pops.push(t)} function updHud(){} function tone(){} function clearTimers(){}
    var sfx={ok(){},tap(){},cash(){},rank(){},no(){}};
    function gainXP(n){st.xp+=n} function gainCash(n){st.cash+=n}
    function shuffle(a){return a.slice()}
    function makeQ(it){const src=((battle&&battle.queue)||[]).find(x=>x.it&&x.it.id===it.id)||{q:"",opts:[]};return {it,q:src.q,opts:src.opts.map(o=>Object.assign({},o))}}
    function openScreen(fn){mode="screen";screen=fn;view.hidden=false;fn()}
    function toWorld(){mode="world";screen=null;view.hidden=true;__L.world++}
    function renderMenu(){__L.menu++} function renderLocker(){}
    function renderShop(){__L.shop++}
    function toggleEquip(code){const[t,k]=code.split(":");if(t==="p"){st.pets.on=st.pets.on===k?"":k}save()}
    function renderBattle(){__L.rb++}
    function startBattle(cfg){clearTimers();battle=Object.assign({active:true,i:0,phase:"q",queue:[],removed:[],hook:false,combo:0,od:0,cash:0,xp:0,correct:0,wrong:0,mode:"wild",atk:3,firstTry:{}},cfg);renderBattle()}
    function endBattle(){const b=battle;if(!b||!b.active)return;b.active=false;b.phase="end"}
    function nextQ(){const b=battle;b.i++;b.phase="q";b.pick=null;b.removed=[];b.hook=false;renderBattle()}
    function answer(k){const b=battle;if(!b||b.phase!=="q")return;const q=b.queue[b.i];const ok=k>=0&&q.opts[k].ok;b.pick=k;b.lastOk=ok;
      if(ok&&b.mode!=="medic"){const fd=fx().find;if(fd){st.cash+=fd;b.cash+=fd}}
      if(ok&&b.mode!=="medic")b.od=Math.min(odMax(),(b.od||0)+1);
      b.lastAtk=fx().atk;
      if(ok){b.correct++;b.combo++;b.phase="timing";return}
      b.wrong++;b.combo=0;b.phase="result"}
    ${SRC.useItem || 'function useItem(k){const b=battle;if(!st.items[k])return;st.items[k]--;if(k==="coffee"){st.hp=Math.min(maxHP(),st.hp+15)}if(k==="intel"){const q=b.queue[b.i];const wrong=q.opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0);b.removed=shuffle(wrong).slice(0,2)}if(k==="hook"){b.hook=true}if(k==="wingman"){const q=b.queue[b.i];b.queue.push(makeQ(q.it));b.i++;b.removed=[];b.hook=false;clearTimers()}save();renderBattle()}'}
  `, ctx);
  if (opt.pre) vm.runInContext(opt.pre, ctx);
  vm.runInContext(ptRt, ctx);
  vm.runInContext(rt, ctx);
  const run = code => vm.runInContext(code, ctx);
  const flush = () => { let n = 0; while (tq.length && n++ < 200) tq.shift()(); };
  return { ctx, log, T: ctx.HZup133_test, PT: ctx.HZpets132_test, run, flush, view, nodes, s129 };
}
const Q = (n, extra) => Array.from({ length: n }, (_, i) => Object.assign({ it: { id: 'q' + i, lid: 'L1' }, q: 'Pregunta ' + i, opts: [{ t: 'buena ' + i, ok: true }, { t: 'mala A' + i, ok: false }, { t: 'mala B' + i, ok: false }, { t: 'mala C' + i, ok: false }] }, extra || {}));
const ownSt = (k, on, car) => Object.assign(baseSt(), { gear: { eq: {}, lv: {}, own: ['pen', 'laser', 'exo'] }, pets: { own: [].concat(k), on: on || [].concat(k)[0], xp: {} }, s132pets: { car: car || {} } });

/* ---- 1. La tabla de Lucho ---- */
{
  const { T, PT, run } = makeCtx();
  eq(T.S133_T, [2, 4, 7, 11, 16, 22], 'the table');
  eq([0, 1, 2, 3, 4, 5].map(T.s133Price), [60, 120, 210, 330, 480, 660], 'prices = $30 × fights');
  for (const k of Object.keys(PT.S132PT_ITEMS)) { eq(PT.S132PT_ITEMS[k].tiers.map(t => t.pr), [60, 120, 210], 'taller tiers ' + k);
    PT.S132PT_ITEMS[k].tiers.forEach((t, i) => ok(!t.fish || (i === 2 && t.fishT === 2), 'tier-3 fish is tier 2+ ' + k)); }
  eq(T.s133Tag(210)[0], '$210 · ≈ 7 peleas', 'tag'); eq(T.s133Tag(30)[0], '$30 · ≈ 1 pelea', 'tag singular');
  run('st.cash=100'); eq(T.s133Short(210)[0], 'Te faltan $110 · ≈ 4 peleas', 'short'); ok(T.s133Short(60) === null, 'affordable');
  eq(['pen', 'mid', 'laser', 'exo'].map(k => T.s133UpCost(k)), [60, 120, 330, 330], 'Mk II by band');
  run('st.gear.lv={pen:2,mid:2,laser:2,exo:2}'); eq(['pen', 'mid', 'laser', 'exo'].map(k => T.s133UpCost(k)), [120, 210, 480, 480], 'Mk III by band');
  ok(run('upCost("exo")') === 1920, 'base upCost untouched (wrapped, not rewritten)');
  ok(T.s133Fights(480) === 16, 'Exo Mk III: 64 fights → 16');
  console.log('price table ok: 60/120/210 taller, Mk bands 60-120 / 120-210 / 330-480');
}

/* ---- 2. Las mañas: 24 pets × 4, distinct, no removal ---- */
{
  const { T, PT } = makeCtx();
  const R = PT.S132PT_ROSTER; const sigs = new Set(), names = new Set();
  for (const c of R) {
    const S = T.S133_MANA[c.id]; ok(S && S.length === 4, 'four mañas: ' + c.id);
    for (const m of S) {
      ok(T.S133_CTX[m.ctx], 'context ' + m.ctx); ok(['mul', 'add', 'every', 'pay', 'xp', 'od', 'heal'].includes(m.op), 'op ' + m.op);
      ok(m.n > 0, 'amount'); ok(m.es && m.en && m.es !== m.en, 'names es/en ' + m.es);
      const sig = T.s133Sig(c.ab, m); ok(!sigs.has(sig), 'no two alike: ' + c.id + ' ' + sig); sigs.add(sig);
      ok(!names.has(m.es), 'unique name ' + m.es); names.add(m.es);
      if (m.op === 'every') ok(c.every, 'every-N only on every-N pets: ' + c.id);
    }
    ok(T.s133Sig(c.ab, S[0]) !== T.s133Sig(c.ab, S[1]) && T.s133Sig(c.ab, S[2]) !== T.s133Sig(c.ab, S[3]), 'A ≠ B ' + c.id);
    ok(S[2].ctx === 'oido' || S[2].ctx === 'memoria', 'C5 A ties to learning ' + c.id); ok(S[3].ctx === 'oido' || S[3].ctx === 'memoria', 'C5 B ties to learning ' + c.id);
    ok(S[2].ctx !== S[3].ctx || S[2].op !== S[3].op, 'C5 choices differ ' + c.id);
    if (c.ab === 'pista') for (const m of S) ok(T.S133_EXTRA[m.op], 'the tití never removes more options');
    if (['mandado'].includes(c.ab)) for (const m of S) ok(T.S133_EXTRA[m.op], 'level-list abilities use extras only');
  }
  eq(sigs.size, R.length * 4, '96 different effects');
  console.log('mañas ok:', sigs.size, 'effects, none alike, A ≠ B, C5 ties to listening or recall, no removal');
}

/* ---- 3. mañas at work: value in context, extras, pending, pick, swap ---- */
{
  const { T, PT, run, log, flush, view } = makeCtx({ st: ownSt(['falcon', 'rex'], 'falcon', { falcon: 10 }) });
  eq(T.s133Pend('falcon'), [3], 'C3 waiting on an old save');
  ok(/Escoger maña · Cariño 3/.test(T.s133PetCard('<div><div></div></div>', 'falcon')), 'the card offers the pick');
  ok(T.s133Pick('falcon', 3, 0), 'pick «Picada callejera»'); eq(T.s133Pend('falcon'), [], 'nothing waiting');
  ok(!T.s133Pick('falcon', 5, 0), 'C5 locked at Cariño 3');
  run('startBattle({mode:"wild",queue:' + JSON.stringify(Q(3)) + '})'); ok(Math.abs(run('fx().atk') - .22) < 1e-9, 'street: 16% → 22%');
  run('battle.mode="boss"'); ok(Math.abs(run('fx().atk') - .16) < 1e-9, 'boss: plain 16%');
  run('endBattle();battle=null'); ok(Math.abs(run('fx().atk') - .16) < 1e-9, 'out of battle: plain');
  /* C5 by ear on a voiced question, never after help */
  run('st.s132pets.car.falcon=30'); ok(T.s133Pick('falcon', 5, 0), 'C5 «Oído de halcón»');
  const qa = Q(2).map(q => Object.assign(q, { q: 'Pregunta con audio' }));
  run('startBattle({mode:"boss",queue:' + JSON.stringify(qa) + '})'); ok(Math.abs(run('fx().atk') - .38) < 1e-9, 'by ear: 25% → 38%');
  run('battle.hook=true'); ok(Math.abs(run('fx().atk') - .25) < 1e-9, 'help on: no bonus');
  /* an extra: Rex «Oreja parada» +1 tumbao per right answer by ear */
  run('st.pets.on="rex";st.s132pets.car.rex=30;endBattle()'); T.s133Pick('rex', 5, 0);
  run('startBattle({mode:"wild",queue:' + JSON.stringify(qa) + '});answer(0)'); eq(run('battle.od'), 2, 'base +1, Oreja parada +1');
  run('startBattle({mode:"wild",queue:' + JSON.stringify(Q(2)) + '});answer(0)'); eq(run('battle.od'), 1, 'no clip: no extra');
  /* level-up toast */
  run('st.s132pets.car.whiskers=0;st.pets.own.push("whiskers")'); PT.s132ptAdd('whiskers', 10, 'x'); ok(log.toasts.some(t => /ya puede aprender una maña/.test(t)), 'C3 toast');
  /* the two-card view and a swap */
  ok(T.s133ManaOpen('falcon', 3), 'open the choice'); ok(/class="s133two"/.test(view.html) && (view.html.match(/data-s133="pick"/g) || []).length === 2, 'two cards side by side');
  ok(/disabled aria-label="A: Picada callejera/.test(view.html), 'the current one is marked and disabled'); ok(/Cambiarla: gratis/.test(view.html), 'first swap is free');
  ok(/◀ Volver/.test(view.html) && /class="hz-b b s133pad"/.test(view.html), 'Ⓑ back');
  const c0 = run('st.cash');
  T.s133ManaPick(1); ok(/id="s133Root"/.test(view.html) && /data-s133="opt"/.test(view.html), 'the exchange');
  T.s133Back(); eq(run('st.cash'), c0, 'Ⓑ before answering costs nothing'); eq(T.s133Picks('falcon')[0].i, 0, 'still A');
  T.s133ManaPick(1); const E = T.S133.ex; const wrong = E.fr.opts.findIndex(o => !o.ok); T.s133ExPick(wrong);
  eq(T.s133Picks('falcon')[0].i, 1, 'a miss still completes the swap'); ok(/Tranquilo, mijo. Mejor así/.test(view.html), 'gentle recast'); eq(run('st.cash'), c0, 'first swap free');
  ok(log.br.some(a => /^s133:/.test(a[0]) && a[3] === 'cold'), 'reported to the coach');
  T.s133ExBack(); T.s133ManaOpen('falcon', 3); T.s133ManaPick(0); T.s133ExPick(T.S133.ex.fr.opts.findIndex(o => o.ok)); eq(run('st.cash'), c0 - 30, 'second swap $30');
  flush();
  console.log('mañas at work ok: context values, extras, pending, two cards, swaps');
}

/* ---- 4. Ponerse al día and the cookie ---- */
{
  const { T, PT, run } = makeCtx({ st: ownSt(['rex', 'whiskers'], 'whiskers', { rex: 30 }) });
  ok(T.s133Behind('whiskers'), 'C1 vs C5: behind');
  run('startBattle({mode:"wild",queue:[]});endBattle()'); eq(PT.s132ptPts('whiskers'), 2, 'a fight gives 2 while catching up');
  eq(T.s133Pts(3, 'whiskers', 'treat'), 4, 'a cookie gives 4 while catching up');
  run('st.s132pets.car.whiskers=18'); ok(!T.s133Behind('whiskers'), 'C4 vs C5: caught up'); eq(T.s133Pts(1, 'whiskers', 'fight'), 1, 'back to 1');
  ok(/Se está poniendo al día/.test(T.s133PetCard('<div><div></div></div>', 'whiskers')) === false, 'no catch-up line when caught up');
  run('st.s132pets.car.whiskers=0'); ok(/Se está poniendo al día/.test(T.s133PetCard('<div><div></div></div>', 'whiskers')), 'catch-up line');
  ok(/Cariño: <b>1<\/b> ▶ <b>2<\/b>.*1 galleta o 4 peleas/.test(T.s133PetCard('<div><div></div></div>', 'whiskers')), 'cookie preview');
  run('st.s133.obra.vitrina="2026-12-01"'); eq(T.s133Pts(3, 'whiskers', 'treat'), 5, 'vitrina: +1 more');
  console.log('catch-up ok: ×2 per fight, cookie 3 → 4 (5 with the vitrina)');
}

/* ---- 5. Callo and the cap ---- */
{
  const { T, run, log, nodes, flush } = makeCtx({ st: ownSt(['rex'], 'rex') });
  run('st.items.coffee=50;st.hp=10;startBattle({mode:"wild",queue:' + JSON.stringify(Q(3)) + '})');
  for (let i = 0; i < 9; i++) run('useItem("coffee")'); eq(T.s133Callo('coffee'), 0, '9 uses: no callo');
  run('st.hp=1;useItem("coffee")'); eq(T.s133Callo('coffee'), 1, '10 uses: callo 1'); ok(log.toasts.some(t => /Ya le cogiste el tiro al Tinto/.test(t)), 'callo toast');
  eq(run('st.hp'), 21, 'base +15, callo +5');
  run('st.hp=1;useItem("coffee")'); eq(run('st.hp'), 21, 'callo 1 keeps paying');
  run('st.s133.callo.coffee=34;battle.od=0;useItem("coffee")'); eq(T.s133Callo('coffee'), 2, '35: callo 2'); eq(run('battle.od'), 1, 'callo 2: +1 tumbao');
  /* Pista callo plays the question clip, never the answer */
  run('st.s133.callo.intel=10;battle.queue[battle.i].q="Pregunta con audio";battle.queue[battle.i].opts[0].t="Pregunta con audio X";useItem("intel")'); flush();
  ok(log.play.some(a => a[0] === 'Pregunta con audio'), 'callo: Pista plays the question clip'); ok(!log.play.some(a => /X$/.test(a[0])), 'never the answer');
  /* the cap: 3 options (2 wrong) → base Pista leaves one wrong */
  const q3 = [{ it: { id: 'x', lid: 'L2' }, q: 'P', opts: [{ t: 'a', ok: true }, { t: 'b', ok: false }, { t: 'c', ok: false }] }];
  run('startBattle({mode:"wild",queue:' + JSON.stringify(q3) + '});useItem("intel")'); eq(run('battle.removed.length'), 1, '3 options: Pista leaves 1 wrong');
  eq(T.s133RoomMax(q3[0]), 1, 'room 1 for 3 options'); eq(T.s133RoomMax(Q(1)[0]), 2, 'room 2 for 4 options');
  const foc = { disabled: false }, pis = { disabled: false }; nodes['#bfocus'] = foc; nodes['[data-it="intel"]'] = pis;
  run('renderBattle()'); ok(foc.disabled && pis.disabled, 'no room: Focus and Pista greyed');
  run('battle.removed=[1,2,3];battle.queue[0].opts.push({t:"d",ok:false},{t:"e",ok:false});renderBattle()'); eq(run('battle.removed.length'), 2, 'never more than 2 removed');
  eq(T.s133Room({ removed: [1] }, Q(1)[0]), 1, 'room left');
  console.log('callo ok (10 / 35, HP / tumbao / clip / trick), cap ok (2 max, 1 wrong always left)');
}

/* ---- 6. Rodaje ---- */
{
  const { T, run, ctx, log } = makeCtx();
  const R = T.S133_ROD;
  for (const t of Object.keys(R)) { eq(T.s133RodAmt(99, { t, w: 0 }), 99, t + ' join keeps the base');
    eq(T.s133RodAmt(99, { t, w: 15 }), R[t][1], t + ' Curtido'); eq(T.s133RodAmt(99, { t, w: 40 }), R[t][2], t + ' Rodao');
    ok(R[t][2] >= R[t][1] && R[t][1] >= R[t][0], t + ' grows'); }
  eq(T.s133RodAmt(1, { t: 'bullero', w: 99, pelao: 1 }), 1, 'El Pelao keeps his own track');
  ok(/primer fallo no te rompe el combo/.test(T.s133RodPerk(['a', 'b'], { t: 'vacilon', w: 40 })[0]), 'Vacilón Rodao text');
  ok(/primer tinto del día es gratis/.test(T.s133RodPerk(['a', 'b'], { t: 'mamador', w: 15 })[0]), 'Mamador Curtido text');
  /* bench learning: +1 per 3 partner wins, never El Pelao */
  const crew = [{ id: 'pelao', pelao: 1, t: 'bullero', w: 5 }, { id: 'm1', t: 'chismoso', w: 1 }, { id: 'm2', t: 'sereno', w: 14 }];
  const s = { crew, act: 'm1' };
  ctx.HZpandilla129 = { active: () => crew.find(m => m.id === s.act), state: () => s }; ctx.HZpandilla129_test = { p129mName: m => m.n || m.id, p129perk: m => ['perk', 'perk'] };
  for (let i = 0; i < 3; i++) { crew[1].w++; T.s133RodWin(null, crew[1], s); }
  eq(crew[2].w, 15, 'benched: +1 after 3 partner wins'); eq(crew[0].w, 5, 'El Pelao does not learn by watching'); ok(log.toasts.some(t => /m2 ya está Curtido/.test(t)), 'tier-up toast');
  ok(/Aprende mirando/.test(T.s133RodCard('', crew[2])) && /Rodaje: 15\/40/.test(T.s133RodCard('', crew[2])), 'card bar');
  /* Mamador: first tinto of the day free, Rodao +2 */
  crew.push({ id: 'm3', t: 'mamador', w: 40 }); s.act = 'm3';
  eq(T.s133RodTinto({ pr: 5, add: 1 }, {}, false), { pr: 0, add: 2 }, 'free and +2'); T.s133RodTinto({ pr: 5, add: 1 }, {}, true);
  eq(T.s133RodTinto({ pr: 5, add: 1 }, {}, false), { pr: 5, add: 2 }, 'free once a day');
  /* Vacilón Rodao keeps the combo on the first miss */
  crew.push({ id: 'm4', t: 'vacilon', w: 40 }); s.act = 'm4';
  run('startBattle({mode:"wild",p129m:"m4",combo:4,queue:' + JSON.stringify(Q(3)) + '});answer(1)'); eq(run('battle.combo'), 4, 'first miss keeps the combo');
  run('battle.phase="q";battle.i=1;answer(1)'); eq(run('battle.combo'), 0, 'the second one does not');
  console.log('rodaje ok: 15 / 40, bench +1 per 3, Vacilón combo, Mamador tinto');
}

/* ---- 7. fish tiers, Cambalache ---- */
{
  const { T, PT, run, s129, view, log } = makeCtx({ bag: { mojarra: 6, lebranche: 2 } });
  eq(T.s133SpareT(1), 4, 'spare: keep 1 + the vitrina one');
  ok(T.s133CanSwap(1) && !T.s133CanSwap(2), 'swap 1 → 2 only');
  const r = T.s133SwapFish(1); eq(r.got.id, 'jurel', 'fewest of the next tier'); eq(s129.bag.mojarra, 3, 'took 3 from the biggest pile'); eq(s129.bag.lebranche, 2, 'never the last ones');
  eq(s129.bag.jurel, 1, 'got one'); ok(!T.s133CanSwap(1), '1 spare left'); eq(T.s133SpareT(1), 1, 'one left');
  /* the taller's top tier needs a tier-2+ fish */
  run('st.s132pets.it={coffee:2}'); s129.bag.mojarra = 9;
  const c = PT.s132ptCheckUp('coffee'); ok(!c.ok && /nivel 2 o más · en el espigón, o cambalache con Don Chepe/.test(c.why[0]), 'tier 1 fish do not count');
  s129.bag.jurel = 3; ok(PT.s132ptCheckUp('coffee').ok, 'a spare jurel does');
  ok(/data-s133="fishv"/.test(T.s133SwapBtn()) && /data-pd130b="1"/.test(T.s133SwapBtn()), 'the button at Don Chepe');
  ok(run('HZshop132_ext.sellExtra("")').includes('Cambalache'), 'through the shop extension');
  T.s133FishView(); ok(/Cambalache con Don Chepe/.test(view.html) && /Trato fijo, siempre/.test(view.html), 'the view');
  T.s133Back(); eq(log.sell, 1, 'Ⓑ back to the sell view');
  s129.bag.pargo = 5; const r4 = T.s133SwapFish(3); eq(r4.got.id, 'sabalo', 'tier 3 → the sábalo');
  console.log('fish ok: tier materials, 3-for-1 swap, deterministic, keeps the last and the vitrina one');
}

/* ---- 8. El taller crece ---- */
{
  const { T, run, s129, view } = makeCtx({ st: Object.assign(ownSt(['rex'], 'rex', { rex: 10 }), { cash: 5000 }), bag: { jurel: 9, sierra: 9, pargo: 9 } });
  eq(T.S133_OBRA.map(o => T.s133Price(o.n)), [210, 330, 480, 660], 'stage prices on the table');
  ok(!T.s133OCheck('vitrina').ok, 'the workbench first'); ok(T.s133OCheck('meson').ok, 'the workbench is ready');
  ok(/El local|Obra: 0\/4/.test(T.s133ObraTab()), 'the tab');
  run('st.s133.swaps.rex=1'); eq(T.s133SwapPr('rex'), 30, 'swap costs $30');
  T.s133ExStart('obra', { id: 'meson' }); T.s133ExPick(T.S133.ex.fr.opts.findIndex(o => !o.ok)); ok(T.s133Obra('meson'), 'a miss still builds');
  eq(run('st.cash'), 5000 - 210, 'paid'); eq(s129.bag.jurel, 8, 'one tier-2 fish'); eq(T.s133SwapPr('rex'), 0, 'meson: swaps free');
  for (const id of ['vitrina', 'piso', 'letrero']) { ok(T.s133ODo(id), 'built ' + id); }
  run('st.s133.callo.coffee=0'); T.s133CalloAdd('coffee'); eq(run('st.s133.callo.coffee'), 2, 'piso: callo counts 2');
  ok(/maestro/.test(T.s133Head132('<h1></h1>')), 'letrero: Lucho calls you maestro');
  ok(!T.s133ODo('meson'), 'never twice');
  console.log('taller crece ok: 4 stages, any order after the first, perks live');
}

/* ---- 9. previews and gear Mk ---- */
{
  const { T, PT, run, log, nodes, flush } = makeCtx({ st: Object.assign(ownSt(['rex'], 'rex'), { cash: 100 }) });
  const h = T.s133ItemCard('<div><div></div></div>', 'coffee'); ok(/<b>\+15 de vida<\/b> ▶ <b>\+25 de vida<\/b>/.test(h) && /≈ 2 peleas/.test(h) && /Callo 0\/10/.test(h), 'taller preview: numbers, fights, callo');
  ok(/<b>0<\/b> ▶ <b>1<\/b> <span class="s133up">\(▲ \+1\)<\/span>/.test(h), 'arrow and sign, never colour alone');
  run('st.s132pets.it.intel=1'); ok(/<b>2<\/b> ▶ <b>3<\/b>/.test(T.s133ItemCard('<div><div></div></div>', 'intel')) && /Te faltan \$20 · ≈ 1 pelea/.test(T.s133ItemCard('<div><div></div></div>', 'intel')), 'short tag');
  const btn = { attrs: { 'data-buy': 'u:pen' }, getAttribute(k) { return this.attrs[k]; }, setAttribute(k, v) { this.attrs[k] = v; }, classList: { toggle() {} }, innerHTML: '', disabled: false };
  nodes['ALL:[data-buy^="u:"]'] = [btn]; run('renderShop()');
  ok(/Mk II · daño \+15% ▶ \+23% · \$60 · ≈ 2 peleas/.test(btn.innerHTML), 'gear: ' + btn.innerHTML.slice(0, 60)); ok(!btn.disabled, 'affordable');
  btn.onclick(); eq(run('st.gear.lv.pen'), 2, 'bought Mk II'); eq(run('st.cash'), 40, 'at the table price');
  ok(T.s133GearPrev('exo')[0] === 'defensa +4 ▶ +6', 'defence preview');
  /* rods */
  ok(/\+0 ▶ \+150 ms/.test(run('__BY.canafibra.d[0]')) && /\+150 ▶ \+300 ms/.test(run('__BY.canaespigon.d[0]')), 'rods: before ▶ after');
  /* level-up: Vida máx. */
  run('st.xp=99;gainXP(5)'); flush(); ok(log.toasts.some(t => /Vida máx\. 30 ▶ 33/.test(t)), 'max HP toast');
  /* the gear tab inside El taller asks the table too */
  ok(run('HZpets132_ext.upCost(999,"exo")') === 330, 'taller gear tab price');
  console.log('previews ok: taller, cookie, gear Mk, rods, max HP');
}

/* ---- 10. old saves, pad markup, Spanish ---- */
{
  const old = makeCtx({ st: { cash: 50, hp: 10, xp: 0, items: { coffee: 0, intel: 0, hook: 0, wingman: 0 }, pets: { own: ['rex'], on: 'rex', xp: { rex: 3 } }, gear: { eq: {}, lv: {}, own: [] }, dex: {}, fr: {} } });
  ok(old.run('typeof st.s133==="object"'), 'state created lazily'); eq(old.T.s133Pend('rex'), [], 'old treats (6 pts) = C2: nothing waiting');
  old.run('st.s132pets={car:{rex:20}}'); eq(old.T.s133Pend('rex'), [3], 'old C4 pet: C3 pick waiting, no modal');
  const { T, view } = makeCtx({ st: ownSt(['rex'], 'rex', { rex: 30 }) });
  T.s133ManaOpen('rex', 5); const h = view.html;
  for (const m of h.matchAll(/<button([^>]*)>/g)) { ok(/type="button"/.test(m[1]) && /aria-label="/.test(m[1]), 'real button with aria-label'); }
  ok(/class="hz-b a s133pad"|class="hz-b b s133pad"/.test(h), 'glyph chips');
  /* the exchange: Spanish-only replies; Lucho and the player use usted */
  for (const kind of Object.keys(T.S133_FR)) for (const f of T.S133_FR[kind]) {
    for (const o of [f[3]].concat(f[4])) ok(!/\b(the|you|yes|please|thanks)\b/i.test(o), 'Spanish-only reply: ' + o);
    ok(!/\b(tú|tienes|dame|cámbiala|arranca)\b/i.test(f[3]), 'the right reply uses usted: ' + f[3]);
    ok(!/\b(tú|tienes|quieres)\b/i.test(f[1]), 'Lucho uses usted: ' + f[1]); }
  const BAN = [/vosotros/i, /\bvale\b/i, /\bzumo\b/i, /\bparce\b/i, /qué más, pues/i, /\bhágale\b/i, /\bpulsa\b/i, /\bseñora\b/i, /\bdoña\b/i, /\bpresiona\b/i];
  const spanish = [...rt.matchAll(/"([^"]*[áéíóúñ¿¡][^"]*)"/g)].map(m => m[1]).concat([...rt.matchAll(/`([^`]*[áéíóúñ¿¡][^`]*)`/g)].map(m => m[1]));
  for (const t of spanish) for (const b of BAN) ok(!b.test(t), 'banned word ' + b + ' in ' + t.slice(0, 60));
  ok(spanish.length > 60, 'Spanish lines checked: ' + spanish.length);
  console.log('old saves ok, pad markup ok, Spanish ok:', spanish.length, 'strings checked');
}

/* ---- 11. inside El taller: the 🏗 tab, clicks routed to fx133 only from its own buttons ---- */
{
  const { T, PT, view, run } = makeCtx({ st: ownSt(['rex'], 'rex', { rex: 10 }) });
  ok(PT.S132PT_TABS.some(t => t[0] === 'obra'), 'the 🏗 tab is listed');
  PT.s132ptOpenTaller(null, 'obra'); ok(/role="tab"[^>]*data-s132v="obra"/.test(view.html) && /Obra: 0\/4/.test(view.html), 'the tab renders through the extension');
  PT.s132ptOpenTaller(null, 'pets'); ok(/data-s133="mana" data-s133v="rex\|3"/.test(view.html), 'the pick button sits on the pet card');
  ok(/data-s133v="rex\|3" aria-label=/.test(view.html), 'aria-label on the pick button');
  const btn = { disabled: false, getAttribute: k => ({ 'data-s133': 'mana', 'data-s133v': 'rex|3' })[k], closest: sel => sel === '[data-s133]' ? btn : sel === '#s132ptRoot' ? {} : null };
  let stopped = 0; T.s133Click({ target: btn, preventDefault() {}, stopPropagation() { stopped++; } });
  ok(stopped && /s133two/.test(view.html), 'click opens the two cards');
  const stray = { disabled: false, getAttribute: () => 'mana', closest: sel => sel === '[data-s133]' ? stray : null };
  stopped = 0; T.s133Click({ target: stray, preventDefault() {}, stopPropagation() { stopped++; } }); ok(!stopped, 'a stray data-s133 outside our screens is ignored');
  T.s133Back(); ok(/id="s132ptRoot"/.test(view.html), 'Ⓑ goes back to El taller');
  console.log('taller tab and clicks ok');
}

console.log('fx133up test: all ' + checks + ' checks passed');
