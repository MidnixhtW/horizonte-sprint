/* fx134gear test: strips any fx134gear block from a copy of cur/emp.html, swaps in the current fx129p / fx132spice / fx132shop / fx132pets /
   fx133up runtimes from tools/ (so the copy matches what build79 would produce), applies tools/fx134gear.js in memory (anchors, single apply,
   order after fx133up), parse-checks tools/fx134gear_rt.js, then runs fx132shop_rt.js + fx134gear_rt.js in a vm with stub game globals.
   Checks: Don Ruperto is the 5th stall (picker, LB / RB tabs, greetings, Charlar, his own exchange frames, usted), the price table and its
   «≈ N peleas» tags, every item's hook (Bici through HZrun116, Mototaxi through arrive98 and HZarr112 visits, the four Ajíes in start / answer /
   useItem / renderBattle / end, Silbato, Parlante, Cámara and Álbum caps, Mapa markers through HZmap112, Dominó deal / AI / pay cap), heat
   off by default and pesos + XP only, old saves, pad markup and the Spanish rules. Usage: node tools/fx134gear_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx134gear_rt.js'), 'utf8');
const shRt = fs.readFileSync(path.join(__dirname, 'fx132shop_rt.js'), 'utf8');
const pagePath = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'cur/emp.html');   /* s167: optional page argument */
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };
const eq = (a, b, m) => { assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m); checks++; };

/* ---- 0. the build step, in memory, on a copy of the current page ---- */
function swapBlock(s, id, file) {
  const tag = '<script id="' + id + '">'; const a = s.indexOf(tag); if (a < 0) return s;
  const b = s.indexOf('</script>', a); const src = fs.readFileSync(path.join(__dirname, file), 'utf8');
  return s.slice(0, a) + tag + '\n' + src + '\n' + s.slice(b);
}
{
  const { patch, ANCHORS } = require('./fx134gear.js');
  if (fs.existsSync(pagePath)) {
    let s = fs.readFileSync(pagePath, 'utf8');
    const a = s.indexOf('<script id="fx134gear">');
    if (a >= 0) { const b = s.indexOf('</script>', a); s = s.slice(0, a) + s.slice(b + '</script>'.length).replace(/^\n/, ''); }
    s = s.replace('<meta name="fx134gear" content="applied">\n', '');
    for (const [id, f] of [['fx129p', 'fx129p_rt.js'], ['fx132spice', 'fx132spice_rt.js'], ['fx132shop', 'fx132shop_rt.js'], ['fx132pets', 'fx132pets_rt.js'], ['fx133up', 'fx133up_rt.js']]) s = swapBlock(s, id, f);
    ok(!s.includes('<script id="fx134gear">'), 'stripped');
    /* s167 (class A): fx134gear's anchors are dependency checks at its own place in build79. A later step that deliberately rewrote an
       anchored line (fx163a: «no worse outcome» damage via HZdmg163a) makes the in-memory re-apply on the finished page fail although
       the build is fine. For each such line: assert the rewritten form still has what fx134gear needs, then re-apply without it. */
    const LATER167 = [['else if(b.atk){const dmg=Math.max(1,Math.round((b.atk+1-gf.def)', 'fx163a', ['else if(b.atk&&!b.safe){const dmg=', '(b.atk+1-gf.def)']]];
    const held167 = [];
    for (const [a, by, still] of LATER167) {
      const i = ANCHORS.indexOf(a); if (i < 0 || s.includes(a)) continue;
      for (const t of still) ok(s.split(t).length === 2, 'rewritten by ' + by + ' and still exactly once: ' + t);
      held167.push([i, a]);
    }
    for (const [i] of held167.slice().reverse()) ANCHORS.splice(i, 1);
    try {
    const out = patch(s, rt);
    if (held167.length) console.log('s167: ' + held167.length + ' anchor(s) rewritten by a later step, checked in their new form');
    ok(out.includes('<script id="fx134gear">') && out.includes('<meta name="fx134gear" content="applied">'), 'injected');
    for (const id of ['fx129p', 'fx130pad', 'fx132spice', 'fx132shop', 'fx132pets', 'fx133up']) ok(out.lastIndexOf('<script id="fx134gear">') > out.lastIndexOf('<script id="' + id + '">'), 'after ' + id);
    assert.throws(() => patch(out, rt), /already applied/); checks++;
    assert.throws(() => patch(s.replace('<script id="fx133up">', '<script id="fx133upX">'), rt), /anchor count 0 \(want 1\) for <script id="fx133up">/); checks++;   /* s167: the right anchor */
    assert.throws(() => patch(s, rt + '\nMath.random()'), /Math\.random/); checks++;
    } finally { for (const [i, a] of held167) ANCHORS.splice(i, 0, a); }   /* s167 */
    console.log('patch ok:', ANCHORS.length, 'anchors, each exactly once; refuses twice, without fx133up, with Math.random');
    s = null;
  } else console.log('no cur/emp.html: anchor check skipped');
  new Function(rt);
  ok(!/<\/script/i.test(rt), 'no closing script tag');
  ok(!/Math\.random/.test(rt), 'no Math.random in the runtime');
  for (const bad of [/speechSynthesis/, /SpeechSynthesisUtterance/, /SpeechRecognition/, /getUserMedia/, /<input/i, /<textarea/i, /\beval\(/, /setInterval\(/, /\bILR\b/, /contenteditable/i, /countdown/i, /localStorage/])
    ok(!bad.test(rt), 'banned in runtime: ' + bad);
  for (const m of rt.matchAll(/font-size:(\d+)px/g)) ok(+m[1] >= 12, 'font-size ' + m[1] + 'px');
  for (const m of rt.matchAll(/font:\d+ (\d+)px/g)) ok(+m[1] >= 12, 'font ' + m[1] + 'px');
  ok(/body:not\(\[data-input=pad\]\) \.s134pad\{display:none!important\}/.test(rt), 'glyph chips only in pad mode');
  for (const m of rt.matchAll(/\n(?:function|const|let) ([A-Za-z_$][\w$]*)/g)) ok(/^(s134|S134)/.test(m[1]), 'prefix: ' + m[1]);
  const wins = [...rt.matchAll(/window\.([A-Za-z0-9_$]+)\s*=/g)].map(m => m[1]);
  for (const w of wins) ok(/^(HZgear134|HZgear134_test|HZrun116|HZarr112|HZmap112)$/.test(w), 'window name ' + w);
  for (const n of ['"frames"', '"cardExtra"', '"rinconExtra"']) ok(shRt.includes('s132shExt(' + n), 'fx132shop calls ext ' + n);
  console.log('runtime parses, no Math.random, no TTS / mic / typing / timers, 12 px minimum, s134 prefix, extension points wired');
}

/* ---- the stub game ---- */
const STOPS = [{ id: 'st98_0', k: 'bus', n: 'Barrio', x: 17, y: 27 }, { id: 'st98_1', k: 'bus', n: 'Manga', x: 20, y: 37 }, { id: 'st98_2', k: 'bus', n: 'Bazurto', x: 50, y: 37 },
  { id: 'st98_7', k: 'lan', n: 'Manga', x: 14, y: 52 }];
function makeCtx(opt) {
  opt = opt || {};
  const log = { toasts: [], pops: [], saves: 0, world: 0, arrive: [], tones: [], draws: 0, rincon: 0, menu: 0, xp: [] };
  const nodes = { focus: { disabled: false, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, classList: { add() {} } }, intel: { disabled: false, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, classList: { add() {} } } };
  const view = { hidden: false, html: '', set innerHTML(h) { this.html = h; }, get innerHTML() { return this.html; },
    querySelector(sel) { if (sel === '#s132shRoot') return this.html.includes('id="s132shRoot"') ? { contains: () => true, querySelectorAll: () => [] } : null;
      if (sel === '#s134Root') return this.html.includes('id="s134Root"') ? {} : null; return null; },
    querySelectorAll(sel) { return sel.includes('bfocus') ? [nodes.focus, nodes.intel] : []; } };
  const body = { attrs: {}, setAttribute(k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { delete this.attrs[k]; } };
  const cv = { width: 480, height: 352 };
  const ctx = {
    console: { log: console.log, warn: (...a) => { log.warn = (log.warn || []).concat([a.join(' ')]); } }, Date, Math, JSON, Set, Map, Array, Object, String, RegExp, Error, Number, isFinite, Symbol, Promise,
    setTimeout: f => 0, clearTimeout() {}, requestAnimationFrame: f => f(),
    addEventListener() {},
    document: { head: { insertAdjacentHTML(p, h) { log.css = (log.css || '') + h; } }, body, hidden: false,
      addEventListener() {}, activeElement: null,
      getElementById: id => id === 'view' ? view : id === 'cv' ? (opt.noCanvas ? null : cv) : id === 'loc' ? { textContent: 'EL POTRERO' } : (id === 's134css' && log.css && log.css.includes('s134css')) ? {} : null,
      createElement: () => ({ width: 0, height: 0, getContext: () => ({ drawImage() { log.draws++; } }), toDataURL: (t, q) => 'data:image/jpeg;base64,' + 'A'.repeat(Math.round(q * 30000)) }) },
    HZvm88: {}, HZbr90: { ans() {} }, HZbus: { emit() {} },
    HZconfianza129: { gain() {}, state: () => ({ p: {} }) },
    HZpesca129: { give() { return true; }, state: () => ({ bag: {}, don: {}, n: 0 }) },
    HZpesca129_test: { F: { par: null }, paramsS: () => ({}), FISH: [], BY: {} },
    HZspice132: { state: () => ({ style: true }), shop: { breakOne() { return null; }, setWin(b, ms) { return ms; } },
      locks: { pick: (q, i, n, look, avoid) => ['comida', 'fe', 'familia', 'musica'].filter(t => !(avoid || []).includes(t)).slice(0, n) } },
    HZpandilla129: { active: () => ctx.__partner },
    HZbarrio129_test: { SECB: [{ id: 'kola', x: 12, y: 10 }, { id: 'cangrejo', x: 52, y: 47 }, { id: 'chancleta', x: 31, y: 44 }], S: () => ({ sec: { chancleta: '2026-12-01' } }) },
    HZbarrio129: { next: () => 'b129_t2' },
    HZup133: { price: n => 30 * [2, 4, 7, 11, 16, 22][Math.max(0, Math.min(5, n | 0))] },
    HZAUDIO: { battle: 'data:audio/mp3;base64,AAAA', town: 'data:audio/mp3;base64,BBBB' },
    view, __L: log, __partner: null, __DAY: opt.day || '2026-12-12', __nodes: nodes, __cv: cv, __body: body
  };
  if (opt.noShop) ctx.HZshop132_noop = 1;
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`
    var st=${JSON.stringify(opt.st || { cash: 2000, hp: 40, xp: 100, items: { coffee: 2, intel: 3, hook: 0, wingman: 0, mre: 0, net: 0 }, boost: { revive: 0 }, look: { own: [] }, sound: true, music: true, musicVol: .5, garage: { on: 'walk' } })};
    let screen=null;var mode="world";var battle=null;var P={x:10,y:10,dir:"down"};var MAP=["..."];let shopTab="gear";let actx=null;
    const ST98=${JSON.stringify(STOPS)};
    const NPCS=[{id:"b129_t2",x:30,y:30}];
    const maxHP=()=>40;const odMax=()=>5;
    function today(){return __DAY}
    function save(){__L.saves++} function toast(t){__L.toasts.push(t)} function popText(t){__L.pops.push(t)} function updHud(){}
    var sfx={ok(){},tap(){},cash(){},no(){}};
    function tone(f,d,ty,v,w){if(!st.sound)return;__L.tones.push([f,d,ty,v,w])}
    function gainCash(n){st.cash+=n} function gainXP(n){__L.xp.push(n);st.xp+=n}
    function openScreen(fn){mode="screen";screen=fn;view.hidden=false;fn()}
    function toWorld(){mode="world";screen=null;view.hidden=true;__L.world++}
    function renderShop(){view.innerHTML='<div class="stack"><h1 class="pix">La Tienda</h1></div>'}
    function dealCode(){return ""}
    function wildEncounter(){}
    function tryMove(d){}
    function arrive98(to,fast){__L.arrive.push([to.id,fast]);P.x=to.x;P.y=to.y+1;toWorld()}
    function startBattle(cfg){battle=Object.assign({i:0,correct:0,wrong:0,combo:0,od:0,cash:0,xp:0,active:true,phase:"q",removed:[],queue:[{},{},{},{}]},cfg);if(battle.mode==="boss"){battle.foeHP=cfg.bossHP||150;battle.foeMax=battle.foeHP;battle.s132={locks:[{t:"mar",broken:false}]}}renderBattle()}
    function endBattle(){const b=battle;if(!b||!b.active)return;b.active=false;b.phase="end";if(b.mode!=="boss"&&b.correct>=2&&st.hp>0)gainCash(8)}
    function answer(k){const b=battle;if(!b||b.phase!=="q")return;const ok=k===0;b.lastOk=ok;if(ok){b.correct++;b.combo++;st.cash+=10;b.cash+=10;b.phase="timing"}else{b.wrong++;b.combo=0;b.phase="result"}}
    function useItem(k){const b=battle;if(!st.items[k])return;st.items[k]--;if(k==="intel")b.removed=[1,2]}
    function renderBattle(){__L.rb=(__L.rb||0)+1}
    function renderMenu(){__L.menu++}
    window.HZrun116=d=>typeof d==="number"&&window.__running?Math.round(d*.58):d;
    window.HZarr112=function(){__L.arr112=(__L.arr112||0)+1};
    window.HZmap112=function(){__L.map112=(__L.map112||0)+1};
  `, ctx);
  if (opt.pre) vm.runInContext(opt.pre, ctx);
  if (!opt.noShop) vm.runInContext(shRt, ctx);
  vm.runInContext(rt, ctx);
  const run = code => vm.runInContext(code, ctx);
  return { ctx, log, T: ctx.HZgear134_test, SH: ctx.HZshop132_test, run, view, nodes, body };
}
const buy = (c, id) => { const SH = c.SH; ok(SH.s132shStartEx(id), 'start ' + id); const E = SH.S132SH.ex; const wrong = E.fr.opts.findIndex(o => !o.ok); SH.s132shPick(wrong >= 0 ? wrong : 0); SH.s132shExDone(); };
const own = (c, ids) => c.run(`st.s132shop=st.s132shop||{};st.s132shop.own=(st.s132shop.own||[]).concat(${JSON.stringify(ids)})`);

/* ---- 1. Don Ruperto: the 5th stall ---- */
{
  const c = makeCtx(), { T, SH, view } = c;
  eq(SH.S132SH_STALLS, ['nelly', 'chepe', 'yeison', 'dionisia', 'ruperto'], 'five stalls, Ruperto last');
  const V = SH.S132SH_V.ruperto; ok(V && V.who === 'Don Ruperto' && V.place === 'Bazurto' && V.talk.length >= 6 && V.hi.length === 2 && V.talk2 && V.talk3, 'vendor data');
  eq(T.S134_ITEMS.length, 11, '11 items'); eq(T.S134.items.length, 11, 'all 11 have their hooks in the stub');
  const mine = SH.S132SH_ITEMS.filter(it => it.st === 'ruperto'); eq(mine.length, 11, 'in the shop list');
  const table = [60, 120, 210, 330, 480, 660];
  for (const it of mine) { ok(table.includes(it.pr), 'price on the table: ' + it.id); ok(it.one && it.k === 'gear134' && it.stock === 'always', 'one-time ' + it.id);
    const g = T.S134_BY[it.id]; ok(g.d[0] && g.d[1] && g.d[0] !== g.d[1] && g.fan[0] && g.fan[1], 'texts ' + it.id); }
  eq(T.s134Tag(330), ['$330 · ≈ 11 peleas', '$330 · about 11 fights'], 'tag'); eq(T.s134Tag(30)[0], '$30 · ≈ 1 pelea', 'singular');
  eq(mine.reduce((a, it) => a + it.pr, 0), 2460, 'all of it: $2460 ≈ 82 fights');
  /* picker and tabs */
  SH.s132shPicker(); ok(/data-s132a="stall" data-s132v="ruperto"/.test(view.html) && view.html.includes('La cacharrería de Don Ruperto'), 'picker row');
  SH.S132SH.stall = 'ruperto'; SH.s132shStallView(); const h = view.html;
  ok(/role="tab" aria-selected="true" data-s132a="tab" data-s132v="ruperto"/.test(h), 'his tab is a [role=tab], selected');
  ok((h.match(/role="tab"/g) || []).length === 6, '6 tabs: 5 stalls + Tu rincón');
  ok(h.includes('¡Buenas, joven!') || h.includes('Bienvenido a mi cacharrería'), 'greeting'); ok(h.includes('≈ 11 peleas') && h.includes('≈ 16 peleas'), 'tags on cards');
  ok(h.includes('cada paso por el mapa dura 30% menos'), 'the exact effect on the card'); ok(h.includes('Cliente fijo: nivel 1 de 3'), 'cliente fijo');
  ok(/🔒/.test(h) && h.includes('Bloqueado: Pase de mototaxi'), 'cl:2 items locked at first');
  const t1 = SH.s132shTalk(); ok(t1 && V.talk.some(L => L[0] === t1[0]), 'Charlar');
  console.log('vendor ok: 5th stall, tab, picker, 11 items on La tabla de Lucho ($2460), tags and effects on the cards');
}

/* ---- 2. buying: Ruperto's frames, a miss still completes, usted ---- */
{
  const c = makeCtx(), { T, SH, run } = c;
  const seen = new Set(); let last = null;
  for (let k = 0; k < 6; k++) { const F = SH.s132shFrame('bici'); ok(F && /^r_/.test(F.fid), 'Ruperto frame ' + (F && F.fid)); ok(F.fid !== last, 'never twice in a row'); last = F.fid; seen.add(F.fid);
    run(`st.s132shop.fr.last.ruperto=${JSON.stringify(F.fid)}`); }
  ok(seen.size >= 3, 'frames rotate: ' + [...seen]);
  const F = T.s134Frames([], { st: 'ruperto', ask: 'un silbato' }, 210, false, 'doscientos diez');
  eq(F.map(f => f.fid), ['r_ask', 'r_invent', 'r_price', 'r_garantia'], 'four frames');
  for (const f of F) { ok(f.opts.filter(o => o.ok).length === 1 && f.opts.length >= 2, 'one right reply ' + f.fid);
    ok(/Don Ruperto/.test(f.right) || f.fid === 'r_ask', 'the right reply names him (usted register)');
    for (const o of f.opts) ok(!/\b(the|you|yes|please|thanks)\b/i.test(o.t), 'Spanish-only reply: ' + o.t); }
  ok(F[0].opts.some(o => !o.ok && /^Dame /.test(o.t)) && F[2].opts.some(o => !o.ok && /mi llave/.test(o.t)), 'wrong replies are the tú / street register');
  ok(F[2].line.includes('doscientos diez'), 'price in words');
  ok(T.s134Frames([1], { st: 'nelly' }, 10, false, 'diez').length === 1, 'other stalls untouched');
  const c0 = run('st.cash'); buy(c, 'bici'); ok(T.s134Owned('bici'), 'owned after a missed reply'); eq(run('st.cash'), c0 - 330, 'paid $330');
  ok(T.s134On('bici'), 'the bike is on once bought'); ok(SH.s132shCheck('bici').why === 'own', 'Ya es tuyo');
  buy(c, 'aji_bravo'); ok(T.s134Owned('aji_bravo') && !T.s134On('aji_bravo'), 'a chili is OFF by default');
  eq(run('st.s132shop.buy.ruperto'), 2, 'counts for Cliente fijo');
  console.log('buying ok: his frames rotate, Spanish-only replies, a miss still completes, bike on, chilis off');
}

/* ---- 3. Tu rincón → Mis cacharros: real buttons, Ⓑ back ---- */
{
  const c = makeCtx(), { T, SH, run, view } = c;
  SH.s132shRinconView(); ok(!view.html.includes('data-s134a="gear"'), 'no button before owning any');
  own(c, ['bici', 'aji_bravo', 'aji_pista', 'aji_puro', 'aji_jefe', 'silbato', 'parlante', 'camara', 'mapa134', 'domino', 'mototaxi']);
  SH.s132shRinconView(); ok(/<button class="btn wide" type="button" data-s134a="gear"/.test(view.html), 'Mis cacharros button in Tu rincón');
  T.s134Act('gear'); const h = view.html; ok(h.includes('id="s134Root"') && h.includes('🧰 Mis cacharros'), 'gear view');
  ok(/data-s134a="back" data-pd130b="1" aria-label="Volver · back"/.test(h), 'Ⓑ Volver button'); ok(/class="hz-b b s134pad"/.test(h), 'glyph chip');
  const btns = h.match(/<button[^>]*>/g) || []; ok(btns.length >= 16, 'many real buttons: ' + btns.length);
  for (const b of btns) ok(/type="button"/.test(b) && /aria-label="/.test(b), 'button type + aria-label');
  ok((h.match(/aria-pressed="false"/g) || []).length >= 4, 'chilis show as off toggles');
  ok(h.includes('Si ganas: +0% de pesos y de progreso'), 'reward total shown');
  T.s134Act('tog', 'aji_bravo'); T.s134Act('tog', 'aji_jefe'); ok(view.html.includes('Si ganas: +20% de pesos y de progreso · contra jefes: +45%'), 'totals update');
  T.s134Act('back'); ok(view.html.includes('id="s132shRoot"') && view.html.includes('Tu rincón'), 'Ⓑ back to Tu rincón');
  T.s134Act('gear'); T.s134Act('dom'); T.s134Back(); ok(view.html.includes('🧰 Mis cacharros'), 'Ⓑ from dominoes to Mis cacharros');
  console.log('Mis cacharros ok: from Tu rincón, toggles are buttons with aria-pressed, Ⓑ back');
}

/* ---- 4. 🚲 Bici through window.HZrun116 ---- */
{
  const c = makeCtx(), { T, run } = c;
  eq(run('window.HZrun116(200)'), 200, 'not owned: unchanged');
  own(c, ['bici']); ok(T.s134On('bici'), 'auto on');
  eq(run('window.HZrun116(200)'), 140, 'on foot: 30% less');
  run('window.__running=true'); eq(run('window.HZrun116(200)'), 81, 'chained after running (200 × .58 × .7)'); run('window.__running=false');
  run('st.garage.on="moto"'); eq(run('window.HZrun116(200)'), 200, 'not on a vehicle'); run('st.garage.on="walk"');
  run('mode="screen"'); eq(run('window.HZrun116(200)'), 200, 'only on the map'); run('mode="world"');
  T.s134Set('bici', false); eq(run('window.HZrun116(200)'), 200, 'toggle off');
  ok(run('window.HZrun116.__s134') === 1, 'wrapped once');
  console.log('bici ok: 200 ms → 140 ms on foot, chained with running, off on vehicles and screens');
}

/* ---- 5. 🌶️ Ajíes ---- */
{
  const c = makeCtx(), { T, run, log, nodes, body } = c;
  own(c, ['aji_bravo', 'aji_pista', 'aji_puro', 'aji_jefe']);
  for (const k of ['aji_bravo', 'aji_pista', 'aji_puro', 'aji_jefe']) ok(!T.s134On(k), 'off by default: ' + k);
  run('startBattle({mode:"wild",atk:4})'); eq(run('battle.atk'), 4, 'off: atk unchanged'); eq(run('battle.s134.pct'), 0, 'no bonus');
  T.s134Set('aji_bravo', true); run('startBattle({mode:"wild",atk:4})'); eq(run('battle.atk'), 6, 'bravo: atk 4 → 6'); eq(run('battle.s134.pct'), .2, '+20%');
  ok(log.pops.some(p => p.includes('+20% de pesos y de progreso si ganas')), 'start pop shows the bonus');
  run('startBattle({mode:"train",atk:0,lid:"L1"})'); eq(run('battle.s134.pct'), 0, 'never in practice rooms');
  run('startBattle({mode:"medic"})'); eq(run('battle.s134.pct'), 0, 'never in the clinic');
  run('startBattle({mode:"wild",atk:4,ig:true})'); eq(run('battle.atk'), 4, 'never in the suegra practice round');
  /* win: + 20% of what the fight paid */
  run('st.cash=1000;st.xp=100;startBattle({mode:"wild",atk:4})'); run('answer(0);battle.phase="q";battle.i=1;answer(0);st.xp+=20');
  run('endBattle()'); /* fight paid 10 + 10 + 8 = $28, 20 XP */
  eq(run('st.cash'), 1000 + 28 + Math.round(28 * .2), 'pesos bonus = 20% of $28'); ok(log.xp.includes(4), 'XP bonus = 20% of 20 through gainXP');
  ok(log.toasts.some(t => t.includes('Ganaste con ajíes: +$6 y más progreso')), 'bonus toast');
  run('endBattle()'); ok(run('st.cash') === 1034, 'paid once');
  /* loss / no answers: nothing */
  run('st.cash=500;startBattle({mode:"wild",atk:4});answer(1);battle.phase="q";answer(1);endBattle()'); eq(run('st.cash'), 500, 'a loss pays no bonus');
  run('st.cash=500;startBattle({mode:"wild",atk:4});st.cash+=40;battle.correct=4;endBattle()'); eq(run('st.cash'), 548, 'no answers (pa\' fuera): no bonus on the $48');
  /* sin pista */
  T.s134Set('aji_pista', true); run('startBattle({mode:"wild",atk:4})'); eq(run('battle.s134.pct'), .35, 'bravo + pista');
  run('useItem("intel")'); eq(run('st.items.intel'), 3, 'Pista not spent'); eq(run('battle.removed'), [], 'nothing removed');
  ok(log.toasts.some(t => t.includes('Ají sin pista')), 'told why'); run('renderBattle()'); ok(nodes.focus.disabled && nodes.intel.disabled, 'Focus and Pista greyed out');
  run('useItem("coffee")'); eq(run('st.items.coffee'), 1, 'other items still work');
  /* puro */
  T.s134Set('aji_puro', true); eq(body.attrs['data-s134puro'], '1', 'English sub-lines hidden (body flag)'); ok(/body\[data-s134puro="1"\] \.bt \.hz-gl\{display:none!important\}/.test(c.log.css), 'only inside the battle (.bt)');
  T.s134Set('aji_puro', false); ok(!('data-s134puro' in body.attrs), 'flag removed');
  /* jefe */
  T.s134Set('aji_jefe', true); run('startBattle({mode:"boss",atk:8,bossHP:150})'); eq(run('battle.foeHP'), 188, 'boss HP 150 → 188'); eq(run('battle.foeMax'), 188, 'max too');
  eq(run('battle.s132.locks.map(l=>l.t)'), ['mar', 'comida'], 'one more lock on a topic the boss uses'); eq(run('battle.s134.pct'), .6, 'bravo + pista + jefe = 60%');
  run('battle.s132.locks=[{t:"a"},{t:"b"},{t:"c"}];battle.s134=null;battle.active=true'); T.s134Start(); eq(run('battle.s132.locks.length'), 3, 'never more than 3 locks');
  run('startBattle({mode:"wild",atk:4})'); eq(run('battle.s134.pct'), .35, 'jefe only counts against bosses');
  T.s134Set('aji_puro', true); run('startBattle({mode:"boss",atk:8,bossHP:150})'); eq(run('battle.s134.pct'), .75, 'all four: 75% (the cap)');
  ok(T.s134PctAll(true) === .75, 'cap');
  /* learning credit: answer() is the stub's own, untouched */
  ok(!/HZbr90|p122|record\(|learned\(/.test(rt.replace(/\/\*[\s\S]*?\*\//g, '')), 'the runtime never reports or changes learning credit');
  ok(!/\bfp\b|Parche FP|HZfp/i.test(rt.replace(/\/\*[\s\S]*?\*\//g, '')), 'no Parche FP');
  console.log('ajíes ok: off by default, bravo ×1.5 hits, sin pista blocks Pista / Focus, puro hides English in fights, jefe +25% HP and a lock, bonus only on wins with answers, cap 75%');
}

/* ---- 6. 📣 Silbato ---- */
{
  const c = makeCtx(), { T, run, log } = c;
  own(c, ['silbato']); ok(T.s134On('silbato'), 'on once bought');
  run('startBattle({mode:"boss",atk:8,bossHP:100})'); run('answer(0);battle.phase="q";answer(0);battle.phase="q";answer(0)'); eq(run('battle.foeHP'), 100, 'no partner: nothing');
  c.ctx.__partner = { id: 'pelao', n: 'El Pelao', t: 'bullero' };
  run('startBattle({mode:"boss",atk:8,bossHP:100})'); run('answer(0);battle.phase="q";answer(0)'); eq(run('battle.foeHP'), 100, 'combo 2: not yet');
  run('battle.phase="q";answer(0)'); eq(run('battle.foeHP'), 90, 'combo 3: −10'); ok(log.pops.some(p => p.includes('¡Combinación con El Pelao! −10 al jefe')), 'pop');
  run('battle.phase="q";answer(0);battle.phase="q";answer(0);battle.phase="q";answer(0)'); eq(run('battle.foeHP'), 90, 'once per fight');
  run('startBattle({mode:"boss",atk:8,bossHP:6});battle.combo=2;answer(0)'); eq(run('battle.foeHP'), 1, 'never finishes the boss by itself');
  run('st.cash=100;startBattle({mode:"wild",atk:4});battle.combo=2;answer(0)'); eq(run('st.cash'), 115, 'street: +$10 answer, +$5 tag'); eq(run('battle.od'), 1, '+1 racha');
  run('startBattle({mode:"train",atk:0});battle.combo=2;answer(0)'); ok(!run('battle.s134tag'), 'not in practice rooms');
  T.s134Set('silbato', false); run('startBattle({mode:"boss",atk:8,bossHP:100});battle.combo=2;answer(0)'); eq(run('battle.foeHP'), 100, 'toggle off');
  console.log('silbato ok: at a 3 combo once per fight, −10 boss HP (never the last point) or +$5 +1 racha, needs an active partner');
}

/* ---- 7. 🛵 Mototaxi ---- */
{
  const c = makeCtx(), { T, run, log, view } = c;
  own(c, ['mototaxi']);
  run('P.x=18;P.y=28;window.HZarr112()'); ok(run('st.s134.vis.st98_0') === 1, 'walking near a stop marks it'); ok(log.arr112 >= 1, 'chained to the old HZarr112');
  ok(!T.s134Taxi('st98_0'), 'not to the stop you are at'); ok(!T.s134Taxi('st98_1'), 'not to an unvisited stop'); ok(!T.s134Taxi('st98_7'), 'not to a boat dock');
  T.s134TaxiView(); ok(view.html.includes('«¿Pa\' dónde lo llevo, joven?»') && view.html.includes('Pa\' Barrio · aquí estás') && /disabled/.test(view.html), 'taxi view: here is disabled');
  run('arrive98({id:"st98_1",x:20,y:37},false)'); ok(run('st.s134.vis.st98_1') === 1, 'a bus ride marks the destination');
  ok(T.s134Taxi('st98_0'), 'ride back to Barrio'); eq(log.arrive.slice(-1)[0], ['st98_0', true], 'through arrive98(stop, true)');
  T.s134TaxiView(); ok(view.html.includes('Pa\' Manga'), 'Manga listed');
  console.log('mototaxi ok: visits through HZarr112 and arrive98, rides only to visited bus stops, never where you are');
}

/* ---- 8. 📻 Parlante ---- */
{
  const c = makeCtx(), { T, run, log } = c;
  ok(!T.s134SetMus('cumbia'), 'not owned: refused'); own(c, ['parlante']);
  ok(T.s134SetMus('cumbia'), 'cumbia'); eq(run('st.music'), false, 'the game loop is silenced'); eq(run('st.s134.musPrev'), true, 'remembers it was on'); eq(c.T.S134.want, 'cumbia', 'wants the battle loop');
  ok(T.s134SetMus('pico'), 'picó'); eq(run('st.s134.musPrev'), true, 'still remembers');
  const n = T.s134BeatBar(0); ok(n === 4 + 4 + 2 + 3 + 8 && log.tones.length === n, 'one bar of champeta: ' + n + ' tones');
  const bar0 = log.tones.map(x => x.join()).join('|'); log.tones.length = 0; T.s134BeatBar(0); eq(log.tones.map(x => x.join()).join('|'), bar0, 'deterministic');
  ok(log.tones.every(t => t[4] >= 0 && t[4] < 8 * .268), 'inside the bar');
  run('st.sound=false'); log.tones.length = 0; T.s134BeatBar(1); eq(log.tones.length, 0, 'sound off: silent'); run('st.sound=true');
  ok(T.s134SetMus('juego'), 'back to the game'); eq(run('st.music'), true, 'restored'); eq(run('st.s134.musPrev'), null, 'cleared');
  run('st.music=false'); T.s134SetMus('calma'); eq(run('st.s134.musPrev'), false, 'a player who had music off'); T.s134SetMus('juego'); eq(run('st.music'), false, 'stays off');
  run('st.music=true'); T.s134SetMus('pico'); run('st.music=true'); T.s134Audio(); eq(run('st.s134.mus'), 'juego', 'turning the game music back on in Settings wins');
  ok(!/new Audio\(|\.mp3|\.ogg|\.wav/.test(rt), 'no new audio files');
  console.log('parlante ok: 4 modes, the game loop off and restored, picó is a deterministic tone() bar, Settings win');
}

/* ---- 9. 📷 Cámara and the Álbum ---- */
{
  const c = makeCtx(), { T, run, log, view } = c;
  ok(!T.s134Shot().ok, 'no camera: nothing'); own(c, ['camara']);
  const r = T.s134Shot(); ok(r.ok, 'a photo'); ok(r.p.img.length <= 16000, 'one photo ≤ 16 KB: ' + r.p.img.length); eq(r.p.cap, 'El Potrero', 'caption from the place'); eq(r.p.d, '2026-12-12', 'date');
  for (let i = 1; i < 12; i++) ok(T.s134Shot().ok, 'photo ' + (i + 1));
  eq(T.s134Shot().why, 'full', '12 at most'); ok(T.s134AlbumBytes(run('st.s134')) <= 200000, 'album ≤ 200 KB');
  T.s134AlbumView(); ok((view.html.match(/<img /g) || []).length === 12 && /alt="Foto 1: El Potrero"/.test(view.html), 'album with alt text');
  T.s134Act('del', '0'); ok(view.html.includes('Sí, botarla') && view.html.includes('Mejor no'), 'asks before throwing out');
  T.s134Act('delno'); eq(run('st.s134.album.length'), 12, 'kept'); T.s134Act('del', '0'); T.s134Act('delok', '0'); eq(run('st.s134.album.length'), 11, 'thrown out');
  T.s134ShotGo(); ok(log.toasts.some(t => t.includes('quedó en tu Álbum (12/12)')), 'from the panel: back to the map, snap, toast'); ok(log.world >= 1, 'went to the map first');
  /* a huge canvas that never fits: refused, nothing stored */
  run('st.s134.album=[]'); c.ctx.document.createElement = () => ({ getContext: () => ({ drawImage() {} }), toDataURL: () => 'data:image/jpeg;base64,' + 'A'.repeat(20000) });
  eq(T.s134Shot().why, 'big', 'too big: refused'); eq(run('st.s134.album.length'), 0, 'nothing stored');
  run('st.s134.album=[{img:"javascript:x"},{img:"data:image/jpeg;base64,AA",cap:"x",d:"d",n:1},null]'); T.s134S(); eq(run('st.s134.album.length'), 1, 'bad entries dropped on load');
  console.log('cámara ok: 160 px JPEG ≤ 16 KB, 12 photos ≤ 200 KB, captions, two-step throw-out');
}

/* ---- 10. 🗺️ Mapa ---- */
{
  const c = makeCtx(), { T, run, log } = c;
  const calls = []; const cx = { canvas: { width: 480, height: 352 }, save() {}, restore() {}, beginPath() {}, arc() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {}, closePath() {},
    fillText(t, x, y) { calls.push([t, Math.round(x), Math.round(y)]); }, set font(v) { calls.font = v; }, set fillStyle(v) {}, set strokeStyle(v) {}, set lineWidth(v) {}, set globalAlpha(v) {}, set textAlign(v) {}, set textBaseline(v) {} };
  eq(T.s134Marks(cx, 0, 0, 2, 0, 16), 0, 'not owned: nothing'); own(c, ['mapa134']); ok(T.s134On('mapa134'), 'on once bought');
  const L = T.s134Targets(); eq(L.filter(m => m.k === 'sec').length, 2, 'two secrets not found (one already found)'); eq(L.filter(m => m.k === 'trader').length, 1, 'the next trader');
  eq(L.filter(m => m.k === 'stop').length, 4, 'four stops not visited');
  const n = T.s134Marks(cx, 0, 0, 2, 0, 16); ok(n >= 2, 'drawn: ' + n); ok(calls.some(x => x[0] === '❔'), 'a ❔ on screen'); ok(calls.some(x => x[0] === '🚏' || x[0] === '❗'), 'far ones as edge badges');
  ok(calls.every(x => x[1] >= 0 && x[1] <= 480 && x[2] >= -40 && x[2] <= 352), 'inside the canvas');
  run('window.HZmap112(cx0,0,0,2,0,16)'.replace('cx0', 'null')); ok(log.map112 >= 1, 'chained to the old HZmap112');
  run('mode="screen"'); eq(T.s134Marks(cx, 0, 0, 2, 0, 16), 0, 'only on the map'); run('mode="world"');
  T.s134Set('mapa134', false); eq(T.s134Marks(cx, 0, 0, 2, 0, 16), 0, 'toggle off');
  console.log('mapa ok: ❔ secrets, ❗ next trader, 🚏 unvisited stops, edge arrows, toggle');
}

/* ---- 11. 🧓🏽 Dominó ---- */
{
  const c = makeCtx(), { T, run, view } = c;
  const a = T.s134Deal('dom:2026-12-12:0'), b = T.s134Deal('dom:2026-12-12:0'), d = T.s134Deal('dom:2026-12-12:1');
  eq(a, b, 'same seed, same deal'); ok(JSON.stringify(a) !== JSON.stringify(d), 'next game, new deal');
  const all = a.yo.concat(a.el).map(t => t.join()); eq(new Set(all).size, 14, '14 different tiles dealt'); ok(a.yo.concat(a.el).every(t => t[0] >= t[1] && t[0] <= 6 && t[1] >= 0), 'real tiles');
  eq(T.s134TileEs([6, 6]), 'doble seis', 'doble'); eq(T.s134TileEs([5, 0]), 'cinco con blanca', 'blanca'); eq(T.s134TileEs([2, 4]), 'cuatro con dos', 'bigger first');
  const D0 = { line: [[3, 5], [5, 5], [5, 1]] }; eq(T.s134Fits(D0, [3, 2]), ['L'], 'fits left'); eq(T.s134Fits(D0, [1, 1]), ['R'], 'fits right'); eq(T.s134Fits(D0, [6, 6]), [], 'no fit');
  eq(T.s134Fits({ line: [[4, 4]] }, [4, 2]), ['L'], 'a lone double: one side only');
  own(c, ['domino']);
  /* play many games with a simple player: first fitting tile, else pass; every game ends; pay cap */
  let wins = 0, losses = 0, ties = 0;
  for (let g = 0; g < 14; g++) {
    c.T.S134.dom = null; const D = T.s134DomNew(); ok(D.yo.length + D.el.length + D.line.length === 14, 'tiles conserved');
    let guard = 0; while (!D.over && guard++ < 60) { const i = D.yo.findIndex(t => T.s134Fits(D, t).length); if (i >= 0) ok(T.s134DomPlay(i, T.s134Fits(D, D.yo[i])[0]), 'play'); else ok(T.s134DomPass(), 'pass'); }
    ok(D.over, 'the game ends'); if (D.over === 'yo') wins++; else if (D.over === 'el') losses++; else ties++;
    for (let k = 1; k < D.line.length; k++) ok(D.line[k - 1][1] === D.line[k][0], 'the line matches end to end');
  }
  eq(run('st.s134.dom.n'), 14, '14 games counted'); eq(run('st.s134.dom.w'), wins, 'wins'); ok(wins + losses + ties === 14, 'all ended');
  eq(run('st.s134.dom.paid.n'), Math.min(5, wins), 'paid at most 5 a day'); ok(wins > 0 && losses > 0, 'both sides win sometimes: ' + wins + '/' + losses + '/' + ties);
  const before = run('st.cash'); c.T.S134.dom = null; const D = T.s134DomNew(); let guard = 0; while (!D.over && guard++ < 60) { const i = D.yo.findIndex(t => T.s134Fits(D, t).length); if (i >= 0) T.s134DomPlay(i, T.s134Fits(D, D.yo[i])[0]); else T.s134DomPass(); }
  ok(run('st.cash') >= before, 'losing never costs pesos');
  ok(!T.s134DomPlay(0, 'L'), 'no move after the end'); ok(!T.s134DomPass(), 'no pass after the end');
  c.T.S134.dom = null; T.s134DomView(); const h = view.html; ok(h.includes('Siéntese, joven') && h.includes('🪑 La mesa'), 'table view');
  ok(/data-s134a="dplay" data-s134v="\d+:[LR]"/.test(h) || /Ahí le va el/.test(h), 'tile buttons or his opening');
  ok(!/apuesta|apostar|\bbet\b/i.test(h.replace(/Sin apuestas|No betting/g, '')), 'no betting');
  /* a fresh day pays again */
  const c2 = makeCtx({ day: '2026-12-13', st: Object.assign(JSON.parse(JSON.stringify(run('st'))), {}) }); eq(c2.T.s134S().dom.paid.d, '2026-12-12', 'carried over');
  console.log('dominó ok: deterministic deal and AI, Spanish tile names, lines match, ' + wins + ' wins / ' + losses + ' losses / ' + ties + ' ties in 14, $12 up to 5 a day, no betting');
}

/* ---- 12. old saves and missing hooks ---- */
{
  const c = makeCtx({ st: { cash: 50, hp: 10, xp: 0, items: {} } }), { T, run } = c;
  const s = T.s134S(); ok(s && s.v === 1 && s.mus === 'juego' && Array.isArray(s.album), 'fresh state');
  run('st.s134={on:"x",vis:3,album:"no",dom:{n:"a",paid:7},mus:"rock"}'); const s2 = T.s134S(); ok(typeof s2.on === 'object' && s2.mus === 'juego' && s2.dom.n === 0 && s2.dom.paid.n === 0, 'garbage repaired');
  run('st.s134.on.aji_bravo=true'); ok(!T.s134On('aji_bravo'), 'a toggle without the item does nothing');
  run('startBattle({mode:"wild",atk:4})'); eq(run('battle.atk'), 4, 'old save fights as before');
  const c3 = makeCtx({ noCanvas: true }); ok(!c3.T.S134.items.some(it => it.id === 'camara'), 'no #cv: the camera is not sold'); ok((c3.log.warn || []).some(w => /camara/.test(w)), 'logged once');
  const c4 = makeCtx({ noShop: true }); ok(!c4.T.S134.vendor && (c4.log.warn || []).some(w => /shop data missing/.test(w)), 'no shop: degrades and logs');
  ok(c4.ctx.HZgear134 && typeof c4.ctx.HZgear134.open === 'function', 'API still there');
  console.log('old saves ok: repaired state, toggles need the item, missing hooks degrade with one log line');
}

/* ---- 13. Spanish rules ---- */
{
  const strip = rt.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const bad of [/\bvosotros\b/i, /\bvale\b/i, /\bzumo\b/i, /\bparce\b/i, /qué más, pues/i, /\bhágale\b/i, /\bpulsa\b/i, /señora Rina|doña Rina/i, /\bRina\b/])
    ok(!bad.test(strip), 'banned: ' + bad);
  const c = makeCtx(), { T } = c; const V = T.S134_V;
  for (const L of [].concat(V.hi, V.talk, [V.of, V.ok, V.talk2, V.talk3])) { ok(!/\b(tú|te|tienes|quieres|mira|toma)\b/i.test(L[0]), 'Ruperto uses usted: ' + L[0]); ok(L[1] && L[1] !== L[0], 'English sub-line'); }
  for (const it of T.S134_ITEMS) ok(/^[A-ZÁÉÍÓÚÑ¿¡]/.test(it.d[0]) && !/\b(the|you)\b/.test(it.d[0]), 'Spanish first: ' + it.id);
  ok(T.S134_ITEMS.filter(it => it.kind === 'mut').every(it => /Viene apagado/.test(it.d[0])), 'every chili says it starts off');
  ok(!/\b(timer|countdown|segundos restantes|se acaba|last chance)\b/i.test(strip), 'no timers or loss framing');
  console.log('Spanish ok: banned words, usted, English sub-lines, Spanish first');
}
console.log('fx134gear test: all ' + checks + ' checks passed');
