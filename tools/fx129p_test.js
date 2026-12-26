/* fx129p test: applies tools/fx129p.js to cur/emp.html in memory (anchors, parse, unique names), then runs tools/fx129p_rt.js in a vm
   with stub game globals and the real HZd108 encounter data taken from the page.
   Checks: theft never makes pesos negative and stays $5-15, temperaments seeded (no chance) and their perks per tier, colores de feria
   cosmetic, El Pelao given once and evolving at exactly 30 wins, partner perks in wild battles only, ¿Hablamos? only in wild non-golden
   battles, a full talk recruits (3 right) and reports every answer to HZbr90 (e108: ids, kind audio/help/cold), two misses → it
   swipes pesos and runs, tinto costs $5 and adds +1, Spanish-only options, no backing out of a started talk, hub registration.
   Usage: node tools/fx129p_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx129p_rt.js'), 'utf8');
const step = require('./fx129p.js');

/* ---- 0. the build step on the real page ---- */
let page = fs.readFileSync(path.join(root, 'cur/emp.html'), 'utf8');
/* the name check looks only at what was in the page before the step: on a full build every later step lands after our block */
const before129 = (() => { const a = page.indexOf('<script id="fx129p">'); return a >= 0 ? page.slice(0, a) : page })();
{ const a = page.indexOf('<script id="fx129p">');   /* a page that already has the step: test against it without our block */
  if (a >= 0) { const b = page.indexOf('</script>', a); page = page.slice(0, a) + page.slice(b + '</script>\n'.length); page = page.replace('<meta name="fx129p" content="applied">\n', ''); } }
let D108;
{
  /* later steps (fx132spice / fx132shop / fx132pets / fx133up / fx134gear / cr170a / fx176a ...) read the HZpandilla129 API:
     they all sit after our block, so only the page before it is checked */
  const scan = before129;
  for (const n of ['HZpandilla129', 'id="p129', 'p129css', 'data-p129', '"pandilla"']) assert(!scan.includes(n), 'name already in the page: ' + n);
  const out = step.patch(page, rt);
  assert(out.includes('<script id="fx129p">') && out.includes('<meta name="fx129p" content="applied">'), 'injected');
  assert(out.lastIndexOf('<script id="fx129p">') > out.lastIndexOf('<script id="fx128w">'), 'after fx128w');
  assert.throws(() => step.patch(out, rt), /already applied/);
  assert.throws(() => step.patch(page.replace('function startBattle(cfg){clearTimers();', 'function startBattle(cfg){ clearTimers();'), rt), /anchor/);
  const i = page.indexOf('const D108=') + 11; D108 = JSON.parse(page.slice(i, page.indexOf(';\n', i)));
  console.log('step ok:', step.ANCHORS.length, 'anchors');
}
/* runtime hygiene: parses, unique function names, only HZpandilla129* / HZparcheMods on window, no banned APIs */
{
  new Function(rt);
  const fn = [...rt.matchAll(/function\s+([A-Za-z0-9_$]+)\s*\(/g)].map(m => m[1]);
  const dup = fn.filter((n, i) => fn.indexOf(n) !== i); assert.deepStrictEqual(dup, [], 'duplicate function names');
  fn.forEach(n => assert(/^p129/.test(n), 'unprefixed function ' + n));
  const consts = [...rt.matchAll(/^const\s+([A-Za-z0-9_$]+)\s*=/gm)].map(m => m[1]);   /* the IIFE's top level */
  consts.forEach(n => assert(/^(p129|P129)/.test(n), 'unprefixed const ' + n));
  const wins = [...rt.matchAll(/window\.([A-Za-z0-9_$]+)\s*=/g)].map(m => m[1]);
  wins.forEach(n => assert(/^(HZpandilla129|HZpandilla129_test|HZparcheMods|HZx|HZy)$/.test(n), 'window name ' + n));
  [...rt.matchAll(/id="([^"$]+)"/g)].map(m => m[1]).forEach(id => assert(/^p129/.test(id), 'DOM id ' + id));
  for (const bad of ['speechSynthesis', 'getUserMedia', 'SpeechRecognition', '<input', 'setInterval', 'ILR', 'CEFR']) assert(!rt.includes(bad), 'banned: ' + bad);
  console.log('runtime hygiene ok:', fn.length, 'functions');
}

/* ---- vm ---- */
const VM = {}; Object.values(D108.enc).forEach(e => e.beats.forEach(b => { if (b.say) VM[b.say] = 'clip'; (b.ch || []).forEach(c => { if (c.re && c.re.say) VM[c.re.say] = 'clip'; }); }));
function makeCtx(opt) {
  opt = opt || {};
  const log = { br: [], bus: [], played: [], toasts: [], xp: 0 };
  const el = () => { const e = { innerHTML: '', className: '', id: '', querySelector: () => null, querySelectorAll: () => [], remove() {}, focus() {} }; return e; };
  const ctx = {
    console, Date, Math, JSON, Object, Array, String, Number, RegExp, Error, Set,
    setTimeout: f => { f(); return 0; }, clearTimeout() {}, addEventListener: (t, f) => { if (t === 'keydown') log.key = f; },
    document: { head: { insertAdjacentHTML() {} }, body: { appendChild() {} }, createElement: el, getElementById: () => null },
    HZvm88: VM, HZplaySeq: l => { log.played.push(l[0]); return true; },
    HZbr90: { ans: (...a) => log.br.push(a) }, HZbus: { emit: (e, p) => log.bus.push([e, p]) },
    HZd108: () => D108, HZs108: () => ({ done: { kiosco: '2026-12-10' } }),
    HZx: () => { log.x0 = (log.x0 || 0) + 1; }, HZy: () => { log.y0 = (log.y0 || 0) + 1; }   /* the pad layer's X / Y chain */
  };
  if (opt.cp) {   /* a met, voiced La Campaña line through HZw128.item */
    ctx.HZmi124 = { phrases: [{ id: 'p1', es: 'Bien, gracias a Dios.' }] };
    ctx.HZcampana124 = { met: () => true, queue: id => { log.queued = id; } };
    ctx.HZw128 = { item: (pid) => ({ pid, mode: 'cue', line: '¿Y cómo estás, mijo?', cue: { who: 'tachi', es: '¿Y cómo estás, mijo?', en: 'And how are you, dear?' }, right: 'Bien, gracias a Dios.', en: 'Fine, thank God.', L: 1,
      recast: null, pillar: 'oido', opts: [{ t: 'Bien, gracias a Dios.', ok: true }, { t: 'Dos, por favor.', ok: false }, { t: 'Sin azúcar.', ok: false }] }) };
    VM['¿Y cómo estás, mijo?'] = 'clip';
  }
  ctx.window = ctx;
  vm.createContext(ctx);
  ctx.__L = log;
  vm.runInContext(`
    var st={cash:${opt.cash == null ? 40 : opt.cash},hp:20,xp:0};
    var battle=null,mode="world",screen=null,view={innerHTML:"",hidden:true,querySelector:()=>null,querySelectorAll:()=>[]};
    const SPECIES=[{n:"Chisme",r:"C",col:"#7FB2FF"},{n:"La Duda",r:"U",col:"#5CE1E6"},{n:"Hidra del Subjuntivo",r:"E",col:"#2ECC71"},{n:"Duende Dorado",r:"L",col:"#FFC93C"}];
    const GOLD_SP=SPECIES.length-1;const spSeed=i=>i*97+11;
    function today(){return "2026-12-11"} function save(){} function toast(t){__L.toasts.push(t)} function updHud(){} function confetti(){}
    const sfx={ok(){},no(){},rank(){},tap(){}};
    function maxHP(){return 30} function gainXP(n){__L.xp+=n;st.xp+=n} function gainCash(n){st.cash+=n}
    function clearTimers(){} function drawMonster(){}
    function openScreen(fn){mode=fn===renderBattle?"battle":"screen";screen=fn;fn()}
    function toWorld(){mode="world";screen=null;battle=null}
    function renderMenu(){view.innerHTML="menu"}
    function startBattle(cfg){battle=Object.assign({i:0,phase:"q",active:true,combo:0,correct:0,wrong:0,firstTry:{},misses:[]},cfg);
      battle.queue=cfg.items.map(t=>({it:{id:t},q:t,opts:[{t:"sí",ok:true},{t:"no",ok:false}]}));battle.foe={n:SPECIES[cfg.sp||0].n,sp:cfg.sp||0};openScreen(renderBattle)}
    function renderBattle(){__L.renders=(__L.renders||0)+1}
    function answer(k){const b=battle;if(!b||b.phase!=="q")return;const ok=b.queue[b.i].opts[k].ok;b.lastOk=ok;if(ok)b.correct++;else{b.wrong++;st.hp-=3}b.phase="result";renderBattle()}
    function endBattle(){const b=battle;if(!b||!b.active)return;b.active=false;b.phase="end"}
  `, ctx);
  vm.runInContext(rt, ctx);
  return { ctx, log, T: ctx.HZpandilla129_test };
}
const wild = (ctx, extra) => ctx.startBattle(Object.assign({ mode: 'wild', items: ['a', 'b', 'c', 'd'], sp: 0 }, extra || {}));
const optsHTML = h => { const m = h.match(/<div class="opts">([\s\S]*?)<\/div>/); return m ? m[1] : ''; };

/* ---- 1. pure logic ---- */
{
  const { ctx, T } = makeCtx();
  /* theft: $5-15, halved by Juicioso, never more than you carry, never negative */
  for (let sp = 0; sp < 3; sp++) for (let lv = 0; lv < 8; lv++) for (let cash = -5; cash <= 30; cash++) for (const g of [false, true]) {
    const a = T.p129steal(cash, sp, lv, g);
    assert(a >= 0 && a <= Math.max(0, cash), 'steal within cash: ' + [cash, sp, lv, g, a]);
    assert(cash - a >= 0 || cash < 0, 'pesos never negative');
    if (cash >= 15) { assert(a >= (g ? 3 : 5) && a <= 15, 'range ' + a); }
  }
  assert.strictEqual(T.p129steal(3, 2, 5, false), 3, 'takes only what you carry');
  assert.strictEqual(T.p129steal(0, 0, 0, false), 0);
  assert(T.p129steal(100, 2, 4, false) > T.p129steal(100, 0, 0, false), 'rarer foes take more');
  /* temperament perks per tier */
  const fx = m => T.p129fx(m);
  assert.strictEqual(fx({ pelao: 1, t: 'bullero' }).cash, 1, 'El Pelao is weak');
  assert.deepStrictEqual([fx({ pelao: 1, ley: 1, t: 'bullero' }).cash, fx({ pelao: 1, ley: 1, t: 'bullero' }).combo], [12, 2], 'Leyenda glow-up');
  assert.strictEqual(fx({ t: 'sereno' }).heal, 4); assert.strictEqual(fx({ t: 'vacilon' }).combo, 1); assert.strictEqual(fx({ t: 'chismoso' }).xp, 5);
  assert.strictEqual(fx({ t: 'juicioso' }).refund, 2); assert(fx({ t: 'juicioso' }).guard); assert.strictEqual(fx({ t: 'mamador' }).conf, 1);
  assert(Object.keys(T.TEMPS).length >= 4 && Object.keys(T.TEMPS).length <= 6, '4-6 temperaments');
  Object.values(T.TEMPS).forEach(t => { const d = t.d(1); assert(d[0] && d[1] && d[0] !== d[1], 'es + en perk text'); });
  /* recruits: seeded temperament (same seq + species + day → same), variant only from the coin roll */
  T.P129.rng = () => 0.5;
  const r1 = T.p129recruit(0); assert(r1.pelao && r1.pelao.pelao, 'El Pelao comes with the first recruit');
  assert.strictEqual(ctx.st.p129.act, 'pelao', 'El Pelao is active first');
  assert.strictEqual(r1.m.v, 0, 'no variant at 0.5');
  const s0 = JSON.parse(JSON.stringify(ctx.st.p129)); const r2 = T.p129recruit(1);
  ctx.st.p129 = s0; const r2b = T.p129recruit(1); assert.strictEqual(r2.m.t, r2b.m.t, 'seeded temperament');
  T.P129.rng = () => 0.01; const r3 = T.p129recruit(2); assert.strictEqual(r3.m.v, 1, 'colores de feria at < 1/20');
  assert(/de feria$/.test(T.p129mName(r3.m))); assert.strictEqual(r3.pelao, null, 'El Pelao only once');
  assert.strictEqual(T.p129fx(r3.m)[T.TEMPS[r3.m.t].fx], T.p129fx(Object.assign({}, r3.m, { v: 0 }))[T.TEMPS[r3.m.t].fx], 'variant is cosmetic');
  assert.strictEqual(ctx.st.p129.crew.filter(m => m.pelao).length, 1);
  assert.strictEqual(T.p129name('Chisme'), 'El Chisme'); assert.strictEqual(T.p129name('La Duda'), 'La Duda'); assert.strictEqual(T.p129name('Hidra del Subjuntivo'), 'La Hidra del Subjuntivo');
  console.log('logic ok');
}

/* ---- 2. partner in battle + evolution at 30 ---- */
{
  const { ctx, log, T } = makeCtx();
  T.p129givePelao(); const s = ctx.st.p129, pel = s.crew[0];
  /* El Pelao (Bullero): +$1 a win */
  for (let k = 0; k < 29; k++) { wild(ctx); ctx.battle.correct = 3; ctx.endBattle(); }
  assert.strictEqual(pel.w, 29); assert(!pel.ley, 'not yet at 29'); const c0 = ctx.st.cash;
  wild(ctx); ctx.battle.correct = 1; ctx.endBattle(); assert.strictEqual(pel.w, 29, 'a lost fight is not a win');
  ctx.st.hp = 0; wild(ctx); ctx.battle.correct = 4; ctx.endBattle(); ctx.st.hp = 20; assert.strictEqual(pel.w, 29, 'KO is not a win');
  ctx.startBattle({ mode: 'boss', items: ['a'], sp: 0 }); ctx.battle.correct = 1; ctx.endBattle(); assert.strictEqual(pel.w, 29, 'boss fights do not count');
  wild(ctx); ctx.battle.correct = 3; ctx.endBattle();
  assert.strictEqual(pel.w, 30); assert.strictEqual(pel.ley, 1, 'Leyenda at 30'); assert.strictEqual(T.p129mName(pel), 'Leyenda del Barrio');
  assert.strictEqual(ctx.st.cash - c0, 1, 'the evolving win still paid the old perk');
  wild(ctx); ctx.battle.correct = 3; const c1 = ctx.st.cash; ctx.endBattle(); assert.strictEqual(ctx.st.cash - c1, 12, 'Leyenda pays more');
  wild(ctx); assert.strictEqual(ctx.battle.combo, 2, 'Leyenda +2 combo at the start');
  /* Sereno heals at the start (capped), Juicioso gives HP back on a miss, perks only in wild fights */
  s.crew.push({ id: 'x1', sp: 0, n: 'Chisme', t: 'sereno', w: 0 }, { id: 'x2', sp: 0, n: 'Chisme', t: 'juicioso', w: 0 });
  s.act = 'x1'; ctx.st.hp = 20; wild(ctx); assert.strictEqual(ctx.st.hp, 24); ctx.st.hp = 29; wild(ctx); assert.strictEqual(ctx.st.hp, 30, 'heal capped');
  ctx.st.hp = 20; ctx.startBattle({ mode: 'boss', items: ['a'] }); assert.strictEqual(ctx.st.hp, 20, 'no perk in a boss fight');
  s.act = 'x2'; ctx.st.hp = 20; wild(ctx); ctx.answer(1); assert.strictEqual(ctx.st.hp, 19, 'miss -3, Juicioso +2');
  console.log('partner ok');
}

/* ---- 3. ¿Hablamos? → joins ---- */
{
  const { ctx, log, T } = makeCtx({ cp: true });
  ctx.startBattle({ mode: 'boss', items: ['a'], sp: 0 }); assert(!T.p129talkable(ctx.battle), 'never in a boss fight');
  wild(ctx, { golden: true }); assert(!T.p129talkable(ctx.battle), 'never with the golden gremlin');
  wild(ctx, { ig: true }); assert(!T.p129talkable(ctx.battle), 'never in the practice round');
  wild(ctx, { sp: 3 }); assert(!T.p129talkable(ctx.battle), 'never with Duende Dorado');
  wild(ctx); assert(T.p129talkable(ctx.battle));
  assert.strictEqual(ctx.st.p129.seen[0] >= 1, true, 'Barriodex seen');
  assert(T.p129open()); assert.strictEqual(ctx.screen, T.p129talkView); assert.strictEqual(ctx.mode, 'screen');
  const P = T.P129, t = P.talk; assert(t.qs.length >= 3 && t.qs.length <= 4);
  assert(t.qs.some(q => q.src === 'cp'), 'one La Campaña family line'); assert(t.qs.filter(q => q.src === 'enc').every(q => q.voiced), 'voiced beats first');
  let h = ctx.view.innerHTML;
  assert(/¿Hablamos\?/.test(h) && /Confianza/.test(h) && /Mejor peleamos/.test(h), 'talk screen');
  assert(!/hz-gl/.test(optsHTML(h)), 'options are Spanish-only (no English sub-line)');
  assert(/🔊 …/.test(h), 'voiced line hidden first');
  assert.strictEqual(log.played[log.played.length - 1], t.qs[0].line, 'the foe line plays');
  /* back out before answering: allowed, no penalty, button comes back */
  T.p129backToFight(); assert.strictEqual(P.talk, null); assert.strictEqual(ctx.mode, 'battle'); assert(!ctx.battle.p129done);
  T.p129open(); const t2 = P.talk;
  for (let k = 0; k < 3; k++) { const q = t2.qs[t2.qi]; if (k === 1) { t2.eye = true; } T.p129pickOpt(q.opts.findIndex(o => o.ok)); assert.strictEqual(t2.phase, 'res');
    if (k === 0) assert(!/Mejor peleamos/.test(ctx.view.innerHTML), 'no backing out once started');
    T.p129next(); }
  assert.strictEqual(t2.phase, 'join'); assert.strictEqual(ctx.battle.active, false, 'battle over');
  assert(/se une a La Pandilla/.test(ctx.view.innerHTML) && /Temperamento/.test(ctx.view.innerHTML));
  assert.strictEqual(log.br.length, 3, 'three graded answers');
  log.br.forEach(a => { assert(/^(e108:[a-z]+:\d+|cp:p1)$/.test(a[0]), a[0]); assert(a[2] === true); assert(['audio', 'help', 'cold'].includes(a[3])); assert.strictEqual(a[4], t2.qs.find(q => q.id === a[0]).opts.length); });
  assert.strictEqual(log.br[1][3], 'help', '👁 makes it a helped answer'); assert.strictEqual(log.br[0][3], 'audio');
  const s = ctx.st.p129; assert.strictEqual(s.crew.length, 2, 'recruit + El Pelao'); assert.strictEqual(s.rec[0], 1); assert.strictEqual(log.xp, 10);
  assert.strictEqual(s.crew.find(m => m.pelao).w, 1, 'a talk win counts for the active partner');
  T.p129next(); assert.strictEqual(P.talk, null); assert.strictEqual(ctx.mode, 'world');
  console.log('talk join ok');
}

/* ---- 4. fumble: two misses → pesos swiped, never below 0; tinto ---- */
{
  for (const cash of [40, 3, 0]) {
    const { ctx, log, T } = makeCtx({ cash });
    wild(ctx, { sp: 2, wildLv: 3 }); T.p129open(); const t = T.P129.talk;
    if (cash >= 5) { assert(T.p129tinto()); assert.strictEqual(ctx.st.cash, cash - 5); assert.strictEqual(t.conf, 1); assert(!T.p129tinto(), 'one tinto per talk'); }
    else { assert(!T.p129tinto(), 'no tinto without $5'); assert(/id="p129tinto" type="button" disabled/.test(ctx.view.innerHTML)); }
    const c0 = ctx.st.cash;
    for (let k = 0; k < 2; k++) { const q = t.qs[t.qi]; T.p129pickOpt(q.opts.findIndex(o => !o.ok)); assert(/Así se dice/.test(ctx.view.innerHTML), 'the right line after a miss'); T.p129next(); }
    assert.strictEqual(t.phase, 'run'); assert(ctx.st.cash >= 0, 'never negative');
    assert.strictEqual(c0 - ctx.st.cash, t.steal); assert(t.steal <= 15 && t.steal <= c0);
    if (c0 >= 15) assert(t.steal >= 5);
    assert(t.steal > 0 ? /te tumbó \$\d+ y se voló/.test(ctx.view.innerHTML) : /se voló/.test(ctx.view.innerHTML));
    assert.strictEqual(ctx.battle.active, false); assert.strictEqual(log.br.filter(a => a[2] === false).length, 2);
    assert.strictEqual(ctx.st.p129.crew.length, 0, 'nobody joined');
    T.p129next(); assert.strictEqual(ctx.mode, 'world');
  }
  /* Juicioso halves the theft */
  const { ctx, T } = makeCtx({ cash: 40 }); T.p129givePelao(); ctx.st.p129.crew.push({ id: 'j', sp: 0, n: 'Chisme', t: 'juicioso', w: 0 }); ctx.st.p129.act = 'j';
  wild(ctx, { sp: 2 }); T.p129open(); const t = T.P129.talk;
  for (let k = 0; k < 2; k++) { T.p129pickOpt(t.qs[t.qi].opts.findIndex(o => !o.ok)); T.p129next(); }
  assert.strictEqual(t.steal, T.p129steal(40, 2, 0, true)); assert(t.steal < T.p129steal(40, 2, 0, false));
  /* one miss is not the end: right, miss, right, right → joins */
  const B = makeCtx(); wild(B.ctx); B.T.p129open(); const tb = B.T.P129.talk; const seq = [1, 0, 1, 1];
  for (const ok of seq) { const q = tb.qs[tb.qi]; B.T.p129pickOpt(q.opts.findIndex(o => !!o.ok === !!ok)); if (tb.phase !== 'res') break; B.T.p129next(); if (tb.phase !== 'ask') break; }
  assert.strictEqual(tb.phase, 'join', 'recovers from one miss');
  console.log('fumble + tinto ok');
}

/* ---- 5. screens, keys, hub ---- */
{
  const { ctx, log, T } = makeCtx();
  const mods = ctx.HZparcheMods; assert(mods && mods.some(m => m.id === 'pandilla' && m.es === 'La Pandilla'), 'registered in El Parche');
  mods.find(m => m.id === 'pandilla').open();
  assert.strictEqual(ctx.screen, T.p129crewView); assert(/La Pandilla/.test(ctx.view.innerHTML) && /El Pelao se pegó/.test(ctx.view.innerHTML), 'El Pelao on first visit');
  assert(/aria-label="Volver · Back"/.test(ctx.view.innerHTML), 'B finds the back button');
  assert.strictEqual(ctx.st.p129.crew.length, 1); T.p129openCrew(null); assert.strictEqual(ctx.st.p129.crew.length, 1, 'only once');
  T.p129setAct('pelao'); assert.strictEqual(ctx.st.p129.act, null, 'press again to rest'); T.p129setAct('pelao'); assert.strictEqual(ctx.st.p129.act, 'pelao');
  ctx.openScreen(T.p129dexView); const h = ctx.view.innerHTML;
  assert(/Barriodex/.test(h) && /Temperamentos 1\/6/.test(h) && /Colores de feria/.test(h)); assert(!/Duende Dorado/.test(h), 'golden gremlin not listed');
  /* keys: Escape backs out of the dex, a/b/c pick in a talk, Escape is swallowed once a talk has started */
  let stopped = 0; const key = k => log.key({ key: k, preventDefault() {}, stopImmediatePropagation() { stopped++; } });
  key('Escape'); assert.strictEqual(ctx.screen, T.p129crewView);
  wild(ctx); T.p129open(); const t = T.P129.talk; key('a'); assert.strictEqual(t.pick, 0); assert.strictEqual(t.phase, 'res');
  const n = stopped; key('Escape'); assert.strictEqual(stopped, n + 1); assert(T.P129.talk === t && ctx.screen === T.p129talkView, 'Escape never abandons a started talk');
  console.log('screens ok');
}
/* ---- 6. Steam Deck: buttons only, glyph chips in pad mode, B / X / Y / LB / RB ---- */
{
  const { ctx, log, T } = makeCtx();
  const buttonsOnly = h => { assert(!/<(?!button)[a-z]+[^>]*\sdata-p129(o|m)=/.test(h), 'every action is a <button>'); assert(!/\sonclick=/.test(h), 'no inline onclick'); };
  const backsLabelled = h => { const bs = [...h.matchAll(/<button[^>]*>[^<]*(◀|Mejor peleamos)/g)]; assert(bs.length, 'a back button');
    bs.forEach(m => assert(/aria-label="[^"]*(Back|Close)/i.test(m[0]), 'back button has aria-label back/close: ' + m[0].slice(0, 80))); };
  const padChips = (h, ks) => ks.forEach(k => assert(new RegExp('<span class="hz-b [a-z]* ?p129pad" aria-hidden="true">' + k + '</span>').test(h), 'pad glyph ' + k));
  wild(ctx); T.p129open(); const t = T.P129.talk; let h = ctx.view.innerHTML;
  buttonsOnly(h); backsLabelled(h); padChips(h, ['A', 'B', 'X', 'Y', '✚']);
  assert(/class="p129hint p129pad"/.test(h) && /oír otra vez/.test(h) && /ver texto/.test(h), 'pad hint line');
  assert(/body:not\(\[data-input=pad\]\) \.p129pad\{display:none!important\}/.test(rt) && /body\[data-input=pad\] \.p129opt \.k\{display:none\}/.test(rt), 'chips only in pad mode, A/B/C letters hidden there');
  /* X = the recorded line again (never the inner HZx's device voice); Y = 👁 while the words are hidden, then passes through */
  const p0 = log.played.length; ctx.HZx(); assert.strictEqual(log.played.length, p0 + 1); assert.strictEqual(log.played[p0], t.qs[0].line); assert(!log.x0, 'X swallowed on the talk screen');
  assert(!t.eye); ctx.HZy(); assert(t.eye && !log.y0 && /«/.test(ctx.view.innerHTML), 'Y shows the words'); ctx.HZy(); assert.strictEqual(log.y0, 1, 'Y passes through once the words show');
  /* B before the first answer = back to the fight; mid-talk it explains; after the outcome it continues */
  const key = k => log.key({ key: k, preventDefault() {}, stopImmediatePropagation() {} });
  T.p129pickOpt(0); key('Escape'); assert(T.P129.talk === t && /mid-talk/.test(log.toasts[log.toasts.length - 1]), 'B says why it stays');
  assert(!/Mejor peleamos/.test(ctx.view.innerHTML)); padChips(ctx.view.innerHTML, ['A']);
  while (['ask', 'res'].includes(t.phase)) { if (t.phase === 'res') T.p129next(); else T.p129pickOpt(t.qs[t.qi].opts.findIndex(o => !o.ok)); }
  assert(['run', 'bye', 'join'].includes(t.phase)); key('Escape'); assert.strictEqual(T.P129.talk, null, 'B continues after the outcome');
  ctx.toWorld(); ctx.HZx(); assert.strictEqual(log.x0, 1, 'X passes through elsewhere');
  /* crew + dex: LB / RB tabs, B chips, buttons only */
  T.p129openCrew(null); h = ctx.view.innerHTML; buttonsOnly(h); backsLabelled(h); padChips(h, ['B', 'LB', 'RB']);
  assert.strictEqual((h.match(/role="tab"/g) || []).length, 2); assert(/id="p129tabc"[^>]*aria-selected="true"/.test(h), 'crew tab selected');
  assert(/p129card on p129goldf/.test(h), 'first focus lands on the active buddy');
  ctx.openScreen(T.p129dexView); h = ctx.view.innerHTML; backsLabelled(h); assert(/id="p129tabd"[^>]*aria-selected="true"/.test(h), 'dex tab selected');
  console.log('deck ok');
}
console.log('fx129p_test: all ok');
