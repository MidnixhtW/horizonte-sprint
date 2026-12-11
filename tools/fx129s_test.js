/* fx129s test: 🎣 Pesca + 🏺 La vitrina de Tía Tachi.
   1. Build step on the real cur/emp.html in memory: every anchor once, runtime injected once, refuses twice; the fish clips named
      in the runtime are real VMAP keys; El espigón (66,53) is beach sand over the sea and no building, sign, chest, tree or coffee
      cart sits on it or on the sign tile.
   2. Runtime in a vm with stub game globals: catch table (15 kinds, rarities sum sanely at every hour, every kind reachable),
      minigame rules (beginner windows, escape rules, spooking), a full cast → bite → reel → catch → donate flow, a missed bite,
      a slipped reel, Ⓑ reels in, the d-pad never walks while fishing, donation pays once per kind, milestones at 5 / 10 / 15 once,
      sell prices never negative and the last undonated one is kept, the «¿Qué sacaste?» pick reports to HZbr90 with 2 options,
      the Vitrina screen renders 15 cells, the hub module registers, the frame hook and interact chain to what was there.
   Usage: node tools/fx129s_test.js [page.html] (default cur/emp.html) */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx129s_rt.js'), 'utf8');
const { patch, ANCHORS } = require('./fx129s.js');
let ok = 0; const t = (name, fn) => { fn(); ok++; console.log('  ok ' + name); };

/* ---------------- 0. house rules on the runtime text ---------------- */
t('runtime parses, no TTS / mic / typing / ILR', () => {
  new Function(rt);
  assert(!/speechSynthesis|SpeechRecognition|getUserMedia|<input|<textarea|contenteditable/i.test(rt), 'forbidden API or typing');
  assert(!/\bILR\b|CEFR/.test(rt), 'no ILR/CEFR labels');
  assert(!/<\/script/i.test(rt));
});

/* ---------------- 1. build step on the real page ---------------- */
const pageF = process.argv[2] || path.join(root, 'cur/emp.html');
if (fs.existsSync(pageF)) {
  let s = fs.readFileSync(pageF, 'utf8');
  { const a = s.indexOf('<script id="fx129s">');   /* a page that already has the step: test against it without our block */
  if (a >= 0) { const b = s.indexOf('</script>', a); s = s.slice(0, a) + s.slice(b + '</script>\n'.length); s = s.replace('<meta name="fx129s" content="applied">\n', ''); } }
  t('patch applies once, anchors present', () => {
    const out = patch(s, rt);
    assert.strictEqual(out.split('<script id="fx129s">').length, 2);
    assert(out.includes('<meta name="fx129s" content="applied">'));
    assert(out.indexOf('<script id="fx129s">') > out.indexOf('<script id="fx128w">'), 'runs after fx128w');
    for (const id of ['fx129p', 'fx129f', 'fx129b']) { const i = out.indexOf('<script id="' + id + '">'); if (i >= 0) assert(out.indexOf('<script id="fx129s">') > i, 'runs after ' + id); }
    assert.throws(() => patch(out, rt), /already applied/);
    assert.strictEqual(ANCHORS.length, new Set(ANCHORS).size);
  });
  t('fish clips are real VMAP keys', () => {
    const lines = [...rt.matchAll(/hear:"([^"]+)"/g)].map(m => m[1]);
    assert(lines.length >= 2);
    for (const l of lines) assert(s.includes(JSON.stringify(l) + ':["'), 'no clip for ' + l);
  });
  t('El espigón (66,53) is clear beach over the sea', () => {
    const code = s.slice(0, 125261857) + s.slice(130688804);   /* skip the big audio blob */
    assert(code.includes('for(let y=50;y<MH-1;y++)for(let x=1;x<MW-1;x++){const t=MAP[y][x];if(t==="B"||t==="D"||t==="S"||t==="C"||t==="T")continue;set(x,y,y>=54?"~":":")}'), 'beach rule moved');
    for (const m of code.matchAll(/\{id:"[^"]+",n:"[^"]*",x:(\d+),y:(\d+),w:(\d+),h:(\d+)/g)) {
      const [x, y, w, h] = m.slice(1).map(Number);
      for (const [px, py] of [[66, 53], [65, 53], [66, 52]]) assert(!(px >= x && px < x + w && py >= y && py < y + h), 'building over the spot ' + m[0]);
    }
    assert(!/\[6[56],5[0-3]\]/.test(code), 'tree or prop listed on the spot');
    assert(!/\{x:6[56],y:5[0-3]\b/.test(code), 'sign / coffee / chest on the spot');
    assert(!/\bid:"c\d+",x:6[56],y:5[0-3]\b/.test(code), 'chest on the spot');
  });
} else console.log('  (skipped build checks: no ' + pageF + ')');

/* ---------------- 2. runtime in a vm ---------------- */
function makeCtx(o) {
  o = o || {};
  const log = { br: [], bus: [], played: [], toasts: [], inter: 0, moves: 0, keys: [], map112: 0, hour: o.hour == null ? 12 : o.hour, rnd: [] };
  const els = [];
  const mkEl = () => { const e = { id: '', className: '', innerHTML: '', attrs: {}, style: {}, setAttribute(k, v) { e.attrs[k] = v; }, getAttribute(k) { return e.attrs[k]; },
    remove() { const i = els.indexOf(e); if (i >= 0) els.splice(i, 1); }, querySelector: () => null, addEventListener() {} }; return e; };
  let clock = 1000;
  const M = Object.create(Math); M.random = () => (log.rnd.length ? log.rnd.shift() : 0.5);
  const viewEl = { hidden: true, _h: '', set innerHTML(v) { this._h = v; }, get innerHTML() { return this._h; }, querySelector: () => null, querySelectorAll: () => [] };
  const ctx = {
    console, Date, Math: M, JSON, Set, Array, Object, String, RegExp, Error, Number, Infinity,
    setTimeout: f => { try { f(); } catch (e) { throw e; } }, clearTimeout() {},
    performance: { now: () => clock }, requestAnimationFrame: () => 0,
    addEventListener: (ty, f) => { if (ty === 'keydown') log.keys.push(f); },
    document: { head: { insertAdjacentHTML() {} }, body: { appendChild(e) { els.push(e); } }, createElement: mkEl,
      getElementById: id => id === 'view' ? viewEl : els.find(e => e.id === id) || null, querySelector: () => null },
    HZvm88: { 'Hoy salió buena la pesca: pargo y mojarra.': ['x.mp3', 0, 1] },
    HZplaySeq: l => { log.played.push(l[0]); return true; },
    HZbr90: { ans: (...a) => log.br.push(a) }, HZbus: { emit: (e, p) => log.bus.push([e, p]) },
    HZmap112: () => { log.map112++; }, HZpadM: null, __L: log, __view: viewEl
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`
    var st={cash:100,pos:{},sound:true};
    var mode="world",dlgOpen=false,view=__view;
    var P={x:66,y:53,dir:"down",fx:0,fy:0,moving:false};
    var MAP=[];for(let y=0;y<58;y++){MAP.push(Array(108).fill(y===0||y===57?"~":y>=54?"~":y>=50?":":"."))}
    for(let y=0;y<58;y++){MAP[y][0]="#";MAP[y][107]="#"}
    function solid(t){return "#BSCTFW~".includes(t)}
    function npcAt(x,y){return null}
    function today(){return "2026-12-11"} function hourNow(){return __L.hour}
    function save(){} function toast(t){__L.toasts.push(t)} function updHud(){}
    function gainCash(n){st.cash+=n}
    var sfx={ok(){},hit(){},cash(){},no(){},talk(){}}; function tone(){}
    function interact(){__L.inter++} function tryMove(d){__L.moves++}
    function navTarget(go){return null} function navRefresh(){}
    function openScreen(fn){mode="screen";fn()} function toWorld(){mode="world"} function placePet(){}
  `, ctx);
  vm.runInContext(rt, ctx);
  return { ctx, log, T: ctx.HZpesca129_test, tick: ms => { clock += ms; return clock; }, now: () => clock, els };
}

t('catch table: 15 kinds, sane rarities at every hour', () => {
  const { T } = makeCtx();
  assert.strictEqual(T.FISH.length, 15);
  assert.strictEqual(new Set(T.FISH.map(f => f.id)).size, 15);
  const reach = new Set();
  for (const fresh of [true, false]) {
    const s = fresh ? { n: 0, got: {}, gift: {} } : { n: 50, got: Object.fromEntries(T.FISH.map(f => [f.id, 1])), gift: { 10: 'x' } };
    for (let h = 0; h < 24; h += 0.5) {
      const P = T.poolS(h, s), sum = P.reduce((a, x) => a + x.w, 0);
      assert(P.length >= 6 && sum > 0, 'pool at ' + h);
      P.forEach(x => { assert(x.w > 0 && isFinite(x.w)); reach.add(x.f.id); });
      const rare = P.filter(x => x.f.t >= 3).reduce((a, x) => a + x.w, 0) / sum, leg = P.filter(x => x.f.t === 4).reduce((a, x) => a + x.w, 0) / sum;
      assert(rare >= 0.03 && rare <= 0.3, 'rare share ' + rare.toFixed(3) + ' at ' + h);
      assert(leg < 0.08, 'legendary share ' + leg.toFixed(3));
      const common = P.filter(x => x.f.t === 1).reduce((a, x) => a + x.w, 0) / sum;
      assert(common > 0.45, 'commons are most of the catch: ' + common.toFixed(2));
    }
  }
  assert.strictEqual(reach.size, 15, 'every kind can bite at some hour');
  T.FISH.forEach(f => {
    assert(f.es && f.en && f.q[0] && f.q[1] && f.ta[0] && f.ta[1] && f.ic, 'lines for ' + f.id);
    assert(T.priceS(f.id) >= 0 && Number.isInteger(T.priceS(f.id)));
    assert(T.TIER[f.t] && T.TIER[f.t].don > 0);
  });
  assert.strictEqual(T.pickS(12, 0, { got: {}, gift: {} }).id, T.poolS(12, { got: {}, gift: {} })[0].f.id);
  assert.strictEqual(T.pickS(12, 0.999999, { got: {}, gift: {} }).id, T.poolS(12, { got: {}, gift: {} }).slice(-1)[0].f.id);
  assert(!T.poolS(12, {}).some(x => ['robalo', 'langosta', 'sabalo'].includes(x.f.id)), 'no night / dusk fish at noon');
  assert(T.poolS(22, {}).some(x => x.f.id === 'langosta') && T.poolS(6, {}).some(x => x.f.id === 'sabalo'));
});

t('minigame rules: beginner, escapes, spooking, rod', () => {
  const { T } = makeCtx();
  const sab = T.BY.sabalo, moj = T.BY.mojarra, par = T.BY.pargo;
  const beg = T.paramsS(sab, { n: 0, gift: {} });
  assert(beg.win >= 2200 && beg.pulls === 1 && beg.slack === Infinity && !beg.spook);
  assert(!T.escapesS(50, beg), 'a beginner never loses a fish while reeling');
  const v4 = T.paramsS(sab, { n: 9, gift: {} }), v1 = T.paramsS(moj, { n: 9, gift: {} }), v3 = T.paramsS(par, { n: 9, gift: {} });
  assert(v4.win >= 1000 && v4.win < v1.win && v4.zone < v1.zone && v4.pulls > v1.pulls, 'rare fish are harder');
  assert(!T.escapesS(10, v1), 'commons never slip off');
  assert(!T.escapesS(1, v3) && T.escapesS(2, v3), 'a rare one slips after its second miss');
  assert(v3.spook && !v1.spook);
  const rod = T.paramsS(sab, { n: 9, gift: { 5: 'x' } });
  assert(rod.win > v4.win && rod.zone > v4.zone, 'bamboo rod helps');
  assert.deepStrictEqual([0, 0.5, 1, 1.5, 2].map(T.ppS), [0, 0.5, 1, 0.5, 0]);
});

/* hit the green: needle = ppS((t - tR)/per); inside the first pass that is just the fraction */
function hitGreen(env) { const F = env.T.F, mid = (F.zA + F.zB) / 2; env.tick(F.tR + mid * F.par.per - env.now()); env.ctx.interact(); }
function missGreen(env) { const F = env.T.F; env.tick(F.tR - env.now() + 1); env.ctx.interact(); }   /* needle ≈ 0, the zone starts at 0.12+ */

t('full flow: cast, bite, reel, catch, donate', () => {
  const env = makeCtx(), { ctx, log, T } = env;
  log.rnd.push(0.0);   /* pickS: first kind in the noon pool (mojarra) */
  ctx.interact();
  assert.strictEqual(T.F.ph, 'wait'); assert.strictEqual(log.inter, 0, 'facing the sea, A casts instead of the old interact');
  assert.strictEqual(T.F.f.id, 'mojarra');
  ctx.tryMove('left'); ctx.tryMove('up'); assert.strictEqual(log.moves, 0, 'the d-pad does not walk while fishing');
  ctx.interact(); assert.strictEqual(T.F.ph, 'wait', 'early press on a common: nothing lost'); assert(T.F.msg);
  T.stepS(env.tick(T.F.biteAt - env.now() + 1)); assert.strictEqual(T.F.ph, 'bite');
  env.tick(500); ctx.interact(); assert.strictEqual(T.F.ph, 'reel');
  const pulls = T.F.par.pulls; for (let i = 0; i < pulls; i++) hitGreen(env);
  assert.strictEqual(T.F.ph, 'show'); assert(T.F.first);
  const s = ctx.st.s129; assert.strictEqual(s.got.mojarra, 1); assert.strictEqual(s.bag.mojarra, 1); assert.strictEqual(s.n, 1);
  assert.strictEqual(T.F.opts[0].a, 'don'); assert(!T.F.opts.some(o => o.a === 'sell'), 'the only undonated one is not offered for sale');
  const card = env.els.find(e => e.id === 's129card'); assert(card && /la mojarra/.test(card.innerHTML) && /mojarra \(small/.test(card.innerHTML));
  const c0 = ctx.st.cash; ctx.interact();
  assert.strictEqual(T.F.ph, 'tachi'); assert.strictEqual(ctx.st.cash - c0, T.TIER[1].don); assert(s.don.mojarra); assert.strictEqual(s.bag.mojarra, 0);
  assert(/rapidísimo/.test(card.innerHTML) && /mojarrita/.test(card.innerHTML));
  ctx.interact(); assert.strictEqual(T.F.ph, null); assert(!env.els.find(e => e.id === 's129card'), 'card removed');
  ctx.interact(); assert.strictEqual(T.F.ph, 'wait', 'cast again'); T.pressB(); assert.strictEqual(T.F.ph, null);
  assert(log.toasts.some(x => /Recogiste la línea/.test(x)), 'Ⓑ reels in');
});

t('a missed bite gets away; A casts again', () => {
  const env = makeCtx(), { ctx, T } = env;
  ctx.interact(); T.stepS(env.tick(T.F.biteAt - env.now() + 1)); assert.strictEqual(T.F.ph, 'bite');
  T.stepS(env.tick(T.F.par.win + 5)); assert.strictEqual(T.F.ph, 'gone'); assert.strictEqual(T.F.why, 'late');
  assert.strictEqual(ctx.st.s129.n, 0, 'nothing caught');
  ctx.interact(); assert.strictEqual(T.F.ph, 'wait');
});

t('rare fish: early press spooks it, two reel misses slip it (veterans only)', () => {
  const env = makeCtx(), { ctx, T } = env;
  ctx.st.s129 = { n: 10 };
  ctx.interact(); T.F.f = T.BY.pargo; T.F.par = T.paramsS(T.BY.pargo);
  ctx.interact(); assert.strictEqual(T.F.ph, 'gone'); assert.strictEqual(T.F.why, 'spook');
  ctx.interact(); T.F.f = T.BY.pargo; T.F.par = T.paramsS(T.BY.pargo);
  T.stepS(env.tick(T.F.biteAt - env.now() + 1)); ctx.interact(); assert.strictEqual(T.F.ph, 'reel');
  missGreen(env); assert.strictEqual(T.F.ph, 'reel', 'one miss is fine');
  missGreen(env); assert.strictEqual(T.F.ph, 'gone'); assert.strictEqual(T.F.why, 'slip');
  /* a beginner with the same fish never loses it while reeling */
  ctx.st.s129.n = 0; T.closeS();
  ctx.interact(); T.F.f = T.BY.pargo; T.F.par = T.paramsS(T.BY.pargo);
  ctx.interact(); assert.strictEqual(T.F.ph, 'wait', 'beginners are never spooked');
  T.stepS(env.tick(T.F.biteAt - env.now() + 1)); ctx.interact();
  for (let i = 0; i < 6; i++) missGreen(env); assert.strictEqual(T.F.ph, 'reel');
  hitGreen(env); assert.strictEqual(T.F.ph, 'show');
});

t('leaves quietly when the world stops being calm; not facing the sea passes through', () => {
  const env = makeCtx(), { ctx, log, T } = env;
  ctx.interact(); assert.strictEqual(T.F.ph, 'wait');
  vm.runInContext('dlgOpen=true', ctx); T.stepS(env.tick(10)); assert.strictEqual(T.F.ph, null);
  vm.runInContext('dlgOpen=false;P.dir="up"', ctx);
  ctx.interact(); assert.strictEqual(T.F.ph, null); assert.strictEqual(log.inter, 1, 'old interact still runs away from the water');
  ctx.tryMove('left'); assert.strictEqual(log.moves, 1);
});

t('donation pays once per kind; selling keeps the last undonated one; prices never negative', () => {
  const { ctx, T } = makeCtx();
  T.giveS('jurel', 3);
  assert.strictEqual(T.sellableS('jurel'), 2);
  const c0 = ctx.st.cash; assert.strictEqual(T.sellS('jurel', 5), 2 * T.priceS('jurel')); assert.strictEqual(ctx.st.cash - c0, 2 * T.priceS('jurel'));
  assert.strictEqual(T.sellS('jurel', 1), 0, 'the last undonated jurel stays for Tachi');
  const r = T.donateS('jurel'); assert(r && r.pay === T.TIER[2].don);
  assert.strictEqual(T.donateS('jurel'), null, 'no second donation');
  T.giveS('jurel', 1); assert.strictEqual(T.donateS('jurel'), null, 'still once per kind');
  assert.strictEqual(T.sellableS('jurel'), 1, 'once donated, every one sells');
  assert.strictEqual(T.donateS('sabalo'), null, 'cannot donate what you do not have');
  assert.strictEqual(T.sellS('sabalo', 1), 0); assert.strictEqual(T.sellS('nope', 1), 0); assert.strictEqual(T.sellS('jurel', -4), 0);
  T.FISH.forEach(f => assert(T.priceS(f.id) >= 0));
  assert(T.cashS(-50) === 0 && T.cashS(0) === 0, 'never takes money');
});

t('milestones at 5 / 10 / 15, once each', () => {
  const { ctx, T } = makeCtx();
  const got = [];
  T.FISH.forEach((f, i) => { T.giveS(f.id, 1); const r = T.donateS(f.id); assert(r); r.ms.forEach(m => got.push([i + 1, m.m, m.pay])); });
  assert.deepStrictEqual(got.map(g => [g[0], g[1]]), [[5, 5], [10, 10], [15, 15]]);
  assert.deepStrictEqual(got.map(g => g[2]), [100, 200, 500]);
  assert.strictEqual(T.milestonesS().length, 0);
  assert.strictEqual(T.nDon(), 15);
  const s = ctx.st.s129; assert(s.gift[5] && s.gift[10] && s.gift[15]);
  assert.strictEqual(s.earn, T.FISH.reduce((a, f) => a + T.TIER[f.t].don, 0));
});

t('«¿Qué sacaste?» pick: Spanish-only, 2 options, reported to the coach', () => {
  const env = makeCtx(), { ctx, log, T } = env;
  T.giveS('mojarra', 1);
  log.rnd.push(0.0);
  ctx.interact(); assert.strictEqual(T.F.f.id, 'mojarra');
  T.stepS(env.tick(T.F.biteAt - env.now() + 1)); ctx.interact();
  log.rnd.push(0.1, 0.0, 0.9);   /* quiz chance, distractor, order */
  for (let i = 0; i < T.F.par.pulls; i++) hitGreen(env);
  assert.strictEqual(T.F.ph, 'quiz');
  const Q = T.F.quiz; assert.strictEqual(Q.opts.length, 2); assert.strictEqual(Q.opts.filter(o => o.ok).length, 1);
  const es = new Set(T.FISH.map(f => f.es)); Q.opts.forEach(o => assert(es.has(o.t), 'option is a Spanish name: ' + o.t));
  const right = Q.opts.findIndex(o => o.ok); ctx.tryMove(right ? 'down' : 'up'); if (T.F.hi !== right) T.F.hi = right;
  const c0 = ctx.st.cash; ctx.interact();
  assert.strictEqual(T.F.ph, 'show');
  assert.deepStrictEqual([...log.br[0]], ['s129:mojarra', 1, true, 'cold', 2]);
  assert(log.bus.some(([e, p]) => e === 'p122' && p.mod === 'pesca' && p.ok === true && p.chunk === 'la mojarra'));
  assert.strictEqual(ctx.st.cash - c0, 5);
  assert(T.F.opts.some(o => o.a === 'sell'), 'a second mojarra can be sold');
  ctx.st.s129.don.mojarra = '2026-12-11'; T.F.opts = null;
});

t('keyboard: Escape reels in, 1/2 pick in the quiz', () => {
  const env = makeCtx(), { ctx, log, T } = env;
  ctx.interact(); const ev = { key: 'Escape', preventDefault() {}, stopImmediatePropagation() {} };
  log.keys.forEach(f => f(ev)); assert.strictEqual(T.F.ph, null);
  T.giveS('lebranche', 1); log.rnd.push(0.0); vm.runInContext('P.dir="down"', ctx);
  ctx.interact(); T.F.f = T.BY.lebranche; T.F.par = T.paramsS(T.BY.lebranche);
  T.stepS(env.tick(T.F.biteAt - env.now() + 1)); ctx.interact(); log.rnd.push(0.1, 0.0, 0.1);
  for (let i = 0; i < T.F.par.pulls; i++) hitGreen(env);
  assert.strictEqual(T.F.ph, 'quiz'); const wrong = T.F.quiz.opts.findIndex(o => !o.ok);
  log.keys.forEach(f => f({ key: String(wrong + 1), preventDefault() {}, stopImmediatePropagation() {} }));
  assert.strictEqual(T.F.ph, 'show'); assert.strictEqual(log.br.slice(-1)[0][2], false, 'a wrong pick is reported');
  assert(T.F.res && T.F.res.bonus === 0 && T.F.res.quiz === false, 'no bonus, and the catch is still yours');
  assert.strictEqual(ctx.st.s129.bag.lebranche, 2);
});

t('vitrina screen, hub module, frame hook and nav chain', () => {
  const env = makeCtx(), { ctx, log, T } = env;
  T.giveS('pargo', 1); T.giveS('chancleta', 3); T.donateS('chancleta');
  ctx.HZpesca129.open('pargo');
  const h = ctx.__view.innerHTML;
  assert.strictEqual((h.match(/data-s129c="/g) || []).length, 15);
  assert(/Donados: 1\/15/.test(h) && /el pargo rojo/.test(h) && /Donar a la vitrina/.test(h) && /aria-label="Volver · Back"/.test(h));
  assert(/Vender los repetidos · \$2/.test(h), 'two spare flip-flops at $1');
  assert(/🔊/.test(h), 'voiced pargo line offers a replay');
  T.actV('don'); assert(ctx.st.s129.don.pargo); assert(/Ave María/.test(ctx.__view.innerHTML), 'Tachi reacts on the screen');
  const mod = ctx.HZparcheMods.find(m => m.id === 's129pesca'); assert(mod && mod.es && mod.en && /2\/15/.test(mod.badge()));
  ctx.HZmap112({ canvas: { width: 0, height: 0 } }, 0, 0, 2, 0, 16); assert.strictEqual(log.map112, 1, 'chains to the earlier frame hook');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.navTarget({ s129: 1 }))), { x: 66, y: 53, name: 'El espigón' });
  assert.strictEqual(ctx.navTarget({ b: 'x' }), null);
  vm.runInContext('P.x=5;P.y=5;P.dir="left";mode="screen"', ctx); ctx.HZpesca129.go();
  assert.strictEqual(ctx.P.x, 66); assert.strictEqual(ctx.P.y, 53); assert.strictEqual(ctx.P.dir, 'down'); assert.strictEqual(ctx.mode, 'world');
  assert(ctx.HZpesca129.bite()); assert.strictEqual(T.F.ph, 'bite');
  assert(log.played.length === 0 || log.played.every(l => ctx.HZvm88[l]), 'only recorded clips are played');
});

t('Steam Deck: buttons only, Ⓑ buttons labelled Close, pad chips, the grid keeps the ring', () => {
  const env = makeCtx(), { ctx, log, T } = env;
  const buttonsOnly = h => { assert(!/<(?!button)[a-z]+[^>]*\sdata-s129[ac]?=/.test(h), 'every action is a <button>'); assert(!/\sonclick=/.test(h), 'no inline onclick'); };
  const bOk = h => [...h.matchAll(/<button[^>]*data-s129="b"[^>]*>/g)].forEach(m => assert(/aria-label="[^"]*Close"/.test(m[0]), 'Ⓑ button labelled Close: ' + m[0]));
  assert(/body:not\(\[data-input=pad\]\) \.s129pad\{display:none!important\}/.test(rt) && /body\[data-input=pad\] \.s129o \.k\{display:none\}/.test(rt), 'chips only in pad mode, digits hidden there');
  ctx.interact(); const card = env.els.find(e => e.id === 's129card'); assert(card && !card.onclick, 'the card itself is not a click target');
  let h = card.innerHTML; buttonsOnly(h); bOk(h); assert(/<span class="hz-b a s129pad" aria-hidden="true">A<\/span>/.test(h) && /<span class="hz-b b s129pad" aria-hidden="true">B<\/span>/.test(h), 'A / B chips');
  assert(/<span class="s129kb">Ⓐ<\/span>/.test(h), 'the plain Ⓐ stays for keyboard and touch');
  T.stepS(env.tick(T.F.biteAt - env.now() + 1)); env.tick(100); ctx.interact(); h = card.innerHTML; buttonsOnly(h); bOk(h);
  for (let i = 0; i < T.F.par.pulls; i++) { env.tick(1); const per = T.F.par.per, mid = (T.F.zA + T.F.zB) / 2; T.F.tR = env.now() - mid * per; ctx.interact(); }
  assert.strictEqual(T.F.ph, 'show'); h = card.innerHTML; buttonsOnly(h); assert(/>✚<\/span> elegir/.test(h), 'D-pad hint');
  T.moveS('right'); h = card.innerHTML; assert(/data-s129="o1"[^>]*><span class="s129kb">/.test(h), 'the A glyph follows the highlight');
  /* B from the pad layer (✕/Close button or a synthetic Escape) right after padS's own B: handled once */
  T.F.bT = env.now(); const ph = T.F.ph; log.keys.forEach(f => f({ key: 'Escape', isTrusted: false, preventDefault() {}, stopImmediatePropagation() {} })); assert.strictEqual(T.F.ph, ph, 'no double Ⓑ');
  T.closeS(); T.giveS('pargo', 1); ctx.HZpesca129.open('pargo'); h = ctx.__view.innerHTML; buttonsOnly(h);
  assert(/class="s129cell on s129goldf"[^>]*data-s129c="pargo"/.test(h), 'first focus on the chosen cell');
  assert(/id="s129back" type="button" aria-label="Volver · Back">Volver <span class="hz-b b s129pad"/.test(h), 'back: aria-label + B chip');
  assert(/class="s129hint s129pad"/.test(h), 'pad hint under the grid');
});

console.log('fx129s_test: ' + ok + ' checks passed');
