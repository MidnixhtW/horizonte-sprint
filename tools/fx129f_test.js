/* fx129f test: applies tools/fx129f.js to cur/emp.html in memory (anchors, single apply, runtime parses), then runs tools/fx129f_rt.js
   in a vm with stub game globals and the real data/mi_espanol.json.
   Checks: rank thresholds; trust from La Campaña events (speaker from the open turn, else the tree index; +2 right, +1 miss; other mods
   ignored); Rina's d108 scenes once a day; trust never goes down; perk gating by rank and once per fight (Tari combo, Tachi heal, Rina pesos,
   Emily hint, Fredo skip, Baye follow-up), nothing in Clínica; duo finisher on the «¡Remate!» only in a battle and only at rank 5+;
   gifts (once a day, keepsake on the first loved gift, cash checks); dish + abrazo once a day; heart scenes (unlock, play, one trust reward);
   screens render with Spanish-first text, back button, Spanish-only reply options; El Parche registration; banned APIs absent.
   Usage: node tools/fx129f_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx129f_rt.js'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/mi_espanol.json'), 'utf8'));

/* ---- 0. the build step, in memory, on the current page ---- */
{
  const { patch, ANCHORS } = require('./fx129f.js');
  const page = path.join(root, 'cur/emp.html');
  if (fs.existsSync(page)) {
    let s = fs.readFileSync(page, 'utf8');
    if (s.includes('<script id="fx129f">')) { console.log('page already has fx129f: anchor check skipped'); }
    else {
      const out = patch(s, rt);
      assert(out.includes('<script id="fx129f">') && out.includes('<meta name="fx129f" content="applied">'), 'injected');
      assert(out.lastIndexOf('<script id="fx129f">') > out.lastIndexOf('<script id="fx128w">'), 'after fx128w');
      assert.throws(() => patch(out, rt), /already applied/);
      console.log('patch ok:', ANCHORS.length, 'anchors');
      s = null;
    }
  } else console.log('no cur/emp.html: anchor check skipped');
  new Function(rt);
  assert(!/<\/script/i.test(rt));
  for (const bad of [/speechSynthesis/, /SpeechRecognition/, /getUserMedia/, /\bILR\b/, /<input/i, /<textarea/i, /CEFR/])
    assert(!bad.test(rt), 'banned in runtime: ' + bad);
  console.log('runtime parses, no banned APIs');
}

/* ---- the stub game ---- */
function makeCtx() {
  const log = { app: [], toasts: [], pops: [], fin: 0, saves: 0, nextQ: 0, ends: 0, bus: [] };
  const els = [];
  const LS = {};
  const view = { hidden: true, html: '', extra: '', btns: {},
    set innerHTML(h) { this.html = h; this.extra = ''; this.btns = {}; }, get innerHTML() { return this.html; },
    querySelector(sel) {
      if (sel === '#qtxt') return this.html.includes('id="qtxt"') ? { insertAdjacentHTML: (_, h) => { this.extra += h; } } : null;
      if (sel === '.f129bb') return this.extra.includes('f129bb') ? {} : null;
      const m = /^#(f129\w+)$/.exec(sel); if (m && (this.extra.includes('id="' + m[1] + '"'))) return this.btns[m[1]] || (this.btns[m[1]] = { onclick: null });
      return null; },
    querySelectorAll: () => [] };
  const ctx = {
    console, Date, Math, JSON, Set, Array, Object, String, RegExp, Error, Number,
    setTimeout: f => { try { f(); } catch (e) { throw e; } }, clearTimeout() {}, setInterval: () => 0,
    addEventListener() {},
    document: { head: { insertAdjacentHTML() {} }, body: { appendChild(e) { els.push(e); log.app.push(e); } },
      createElement: () => { const e = { innerHTML: '', className: '', setAttribute() {}, remove() { const i = els.indexOf(e); if (i >= 0) els.splice(i, 1); } }; return e; },
      getElementById: id => id === 'view' ? view : null, querySelector: () => null },
    HZmi124: data, HZvm88: {},
    HZbus: { on: (e, f) => { (LS[e] = LS[e] || []).push(f); }, emit: (e, p) => { log.bus.push([e, p]); (LS[e] || []).forEach(f => f(p)); } },
    HZp122_campana_test: { CP: { turns: [], i: 0 } },
    HZs108: () => ctx.__e108,
    __e108: { done: {} },
    HZparche122: Object.assign(() => {}, { open: () => { log.hub = (log.hub || 0) + 1; } }),
    view, __L: log
  };
  ctx.window = ctx;
  ctx.HZfin128 = function () { log.fin++; return '¡Bacano!'; };
  vm.createContext(ctx);
  vm.runInContext(`
    var st={cash:100,hp:30,xp:100,items:{}};var TODAY="2026-12-11";
    let screen=null;var mode="world";
    const level=x=>1+Math.floor(Math.sqrt(x/25));
    const maxHP=()=>30;
    var battle=null;
    function today(){return TODAY}
    function save(){__L.saves++} function toast(t){__L.toasts.push(t)} function popText(t){__L.pops.push(t)} function updHud(){}
    var sfx={ok(){},tap(){},rank(){},crit(){}};
    function gainCash(n){st.cash+=n} function gainXP(n){st.xp+=n}
    function openScreen(fn){mode=fn===renderBattle?"battle":"screen";screen=fn;view.hidden=false;fn()}
    function toWorld(){mode="world";screen=null;view.hidden=true;__L.world=(__L.world||0)+1}
    function clearTimers(){}
    function makeQ(it){return {it,q:it.q,opts:[{t:it.a,ok:true},{t:"no",ok:false},{t:"tampoco",ok:false},{t:"nunca",ok:false}]}}
    function startBattle(cfg){clearTimers();battle=Object.assign({i:0,correct:0,wrong:0,combo:0,maxCombo:0,firstTry:{},misses:[],phase:"q",active:true,xp:0,cash:0,removed:[]},cfg);
      battle.queue=battle.items.map(makeQ);battle.foeHP=battle.mode==="boss"?100:100;battle.foeMax=battle.foeHP;openScreen(renderBattle)}
    function renderBattle(){const b=battle;if(!b)return;view.innerHTML='<div class="slab" id="qtxt">Q</div>'}
    function answer(k){const b=battle;if(!b||b.phase!=="q")return;const q=b.queue[b.i];const ok=k>=0&&q.opts[k].ok;b.pick=k;b.lastOk=ok;
      if(ok){b.correct++;b.combo++;b.phase="timing";renderBattle();return}
      b.wrong++;if(b.atk)st.hp=Math.max(0,st.hp-b.atk);b.phase="result";b.over=st.hp<=0||(b.mode!=="boss"&&b.i>=b.queue.length-1&&!b.requeue);renderBattle()}
    function strike(p){const b=battle;if(!b||!b.active)return;let msg="";
      if(b.mode!=="medic"&&(b.combo||0)>0&&b.combo%5===0){msg=(window.HZfin128?HZfin128():"¡Bacano!")}
      if(b.mode==="boss")b.foeHP-=10;b.lastMsg=msg;b.phase="result";b.over=b.mode==="boss"?b.foeHP<=0:b.i>=b.queue.length-1;renderBattle()}
    function nextQ(){const b=battle;if(!b)return;__L.nextQ++;if(b.over||st.hp<=0){__L.ends++;b.active=false;return}b.i++;b.phase="q";b.pick=null;b.removed=[];renderBattle()}
  `, ctx);
  vm.runInContext(rt, ctx);
  return { ctx, log, els, T: ctx.HZf129_test, view };
}
const items = n => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, q: 'Q' + i, a: 'A' + i }));
const setRank = (T, w, r) => { T.S().p[w].pts = T.THR[r]; };

/* ---- 1. ranks ---- */
{
  const { T } = makeCtx();
  assert.deepStrictEqual([0, 3, 4, 9, 10, 17, 18, 28, 40, 54, 70, 87, 88, 5000].map(T.rankOf), [0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 7, 7, 8, 8]);
  assert.strictEqual(T.THR.length, 9, 'ranks 0-8');
  for (let i = 1; i < T.THR.length; i++) assert(T.THR[i] > T.THR[i - 1], 'thresholds rise');
  assert.deepStrictEqual([...T.ORDER].sort(), ['baye', 'emily', 'fredo', 'rina', 'tachi', 'tari']);
  console.log('ranks ok');
}

/* ---- 2. trust from La Campaña, never down ---- */
{
  const { ctx, T } = makeCtx();
  const clean = es => String(es || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  /* a question asked by Baye, and one of its answers that no other family question claims first */
  const X = T.idx(); assert(X, 'index'); let bq = null;
  data.trees.forEach(t => t.questions.forEach(q => { if (!bq && q.who === 'baye' && !/^\s*\(/.test(q.es)) bq = q; }));
  assert(bq, 'a Baye question');
  assert.strictEqual(T.whoOf(bq.es), 'baye', 'question → baye');
  const emit = p => ctx.HZbus.emit('p122', Object.assign({ mod: 'campana', pillar: 'oido', ms: null, dialect: 'costeno', said: false }, p));
  emit({ ok: true, chunk: bq.es }); assert.strictEqual(T.S().p.baye.pts, 2, '+2 right');
  emit({ ok: false, chunk: bq.es }); assert.strictEqual(T.S().p.baye.pts, 3, '+1 a miss');
  emit({ ok: true, chunk: 'algo que nadie dijo nunca' }); emit({ mod: 'hk', ok: true, chunk: bq.es });
  assert.strictEqual(T.S().p.baye.pts, 3, 'unknown chunk and other mods ignored');
  /* the open Campaña turn wins over the index */
  ctx.HZp122_campana_test.CP.turns = [{ who: 'tachi', es: '', right: { es: clean(bq.answers[0].es) } }]; ctx.HZp122_campana_test.CP.i = 0;
  emit({ ok: true, chunk: bq.answers[0].es }); assert.strictEqual(T.S().p.tachi.pts, 2, 'speaker from the open turn');
  ctx.HZp122_campana_test.CP.turns = [];
  /* cousins and narrator lines credit nobody */
  let cq = null; data.trees.forEach(t => t.questions.forEach(q => { if (!cq && q.who === 'cousins' && !/^\s*\(/.test(q.es)) cq = q; }));
  if (cq) { const before = JSON.stringify(T.S().p); emit({ ok: true, chunk: cq.es }); assert.strictEqual(JSON.stringify(T.S().p), before, 'cousins: nobody'); }
  /* rank-up announces itself */
  const { log } = { log: ctx.__L }; const n0 = log.toasts.length; T.gain('fredo', 4);
  assert(log.toasts.slice(n0).some(t => /Confianza con Fredo: ¡rango 1!/.test(t)), 'rank-up toast');
  T.gain('fredo', 6); assert(log.toasts.some(t => /Escena nueva/.test(t)), 'scene unlock toast at rank 2');
  /* never down */
  const snap = ORDER => ORDER.map(w => T.S().p[w].pts);
  const s0 = snap(T.ORDER);
  T.gain('fredo', -50); T.gain('fredo', 0); ctx.TODAY = '2027-03-01'; vm.runInContext('TODAY="2027-03-01"', ctx); T.pollD108(); T.open('world'); T.S();
  assert.deepStrictEqual(snap(T.ORDER), s0, 'no decay, no negative gains');
  /* Rina's d108 scenes: once a day each */
  ctx.__e108.done = { casa: '2027-03-01', kiosco: '2027-03-01', regalo: '2027-02-01' };
  const r0 = T.S().p.rina.pts; T.pollD108(); T.pollD108();
  assert.strictEqual(T.S().p.rina.pts, r0 + 3, 'casa today: +3 once; kiosco is not family; regalo was another day');
  console.log('campaña trust ok');
}

/* ---- 3. perks ---- */
{
  const { ctx, log, T, view } = makeCtx();
  /* rank 0: nothing */
  ctx.startBattle({ mode: 'wild', items: items(4), atk: 20 });
  let b = ctx.battle; assert.strictEqual(b.combo, 0); assert(!view.extra.includes('f129bb'), 'no buttons at rank 0');
  ctx.answer(1); assert.strictEqual(ctx.st.hp, 10, 'no heal at rank 0');
  /* perks on */
  ['tari', 'tachi', 'rina'].forEach(w => setRank(T, w, 3)); ['emily', 'fredo'].forEach(w => setRank(T, w, 2)); setRank(T, 'baye', 4);
  ctx.st.hp = 30; ctx.st.cash = 100;
  ctx.startBattle({ mode: 'wild', items: items(5), atk: 20 }); b = ctx.battle;
  assert.strictEqual(b.combo, 1, 'Tari +1 combo');
  assert(view.extra.includes('id="f129hint"') && view.extra.includes('id="f129skip"'), 'hint and skip buttons');
  /* Emily: one wrong option out, once */
  view.btns.f129hint.onclick(); assert.strictEqual(b.removed.length, 1); assert(!b.queue[0].opts[b.removed[0]].ok, 'removed a wrong one');
  assert(!view.extra.includes('f129hint'), 'hint gone after use'); assert.strictEqual(T.hint(), false, 'hint once per fight');
  /* miss: Tachi heals (30 → 10 is under half), Rina pays the hit's pesos */
  const c0 = ctx.st.cash; ctx.answer(1);
  assert.strictEqual(ctx.st.hp, 10 + Math.max(6, Math.round(30 * .35)), 'Tachi heal');
  assert.strictEqual(ctx.st.cash, c0 + 4, 'Rina pays the wild hit pesos');
  assert(log.toasts.some(t => /¡Ay, mijo!/.test(t)) && log.toasts.some(t => /te guardo la plata/.test(t)));
  /* second miss in the same fight: nothing more */
  ctx.nextQ(); const hp1 = ctx.st.hp, c1 = ctx.st.cash; ctx.answer(1);
  assert.strictEqual(ctx.st.hp, Math.max(0, hp1 - 20), 'no second heal'); assert.strictEqual(ctx.st.cash, c1, 'no second Rina');
  /* Rina restores pesos a miss took */
  ctx.st.hp = 30; ctx.startBattle({ mode: 'wild', items: items(3), atk: 1 }); b = ctx.battle;
  const pre = { hp: 30, cash: ctx.st.cash }; ctx.st.cash -= 15; b.lastOk = false; T.afterMiss(b, pre);
  assert.strictEqual(ctx.st.cash, pre.cash + 4, 'pesos lost on a miss come back, plus the hit pesos');
  /* Tachi heal from 0 keeps you in a boss fight */
  ctx.st.hp = 5; ctx.startBattle({ mode: 'boss', items: items(6), atk: 9, requeue: true }); b = ctx.battle;
  ctx.answer(1); assert(ctx.st.hp > 0 && !b.over, 'healed from 0, fight goes on');
  /* Fredo: skip once, moves on; a boss asks it again later */
  const L0 = b.queue.length, i0 = b.i; b.phase = 'q'; ctx.renderBattle(); view.btns.f129skip.onclick();
  assert.strictEqual(b.i, i0 + 1, 'moved on'); assert.strictEqual(b.queue.length, L0 + 1, 'requeued in a boss');
  assert(log.toasts.some(t => /esa la contesto yo/.test(t) && /Era: «A/.test(t)), 'shows the right answer');
  assert.strictEqual(T.skip(), false, 'skip once per fight');
  /* Baye: follow-up on one strike */
  b.phase = 'q'; ctx.answer(0); const hpF = b.foeHP; ctx.strike(.5);
  const extra = Math.max(4, Math.round((10 + vm.runInContext('level(st.xp)', ctx)) * .5));
  assert.strictEqual(b.foeHP, hpF - 10 - extra, 'Baye extra damage'); ctx.nextQ(); ctx.answer(0); const hpG = b.foeHP; ctx.strike(.5);
  assert.strictEqual(b.foeHP, hpG - 10, 'Baye once per fight');
  /* Clínica: no perks at all */
  ctx.st.hp = 30; ctx.startBattle({ mode: 'medic', items: items(3), atk: 25 }); b = ctx.battle;
  assert.strictEqual(b.combo, 0); assert(!view.extra.includes('f129bb')); ctx.answer(1); assert.strictEqual(ctx.st.hp, 5, 'no Tachi in medic');
  /* a perk unlocked mid-way works from the next fight on, by live rank */
  assert.strictEqual(T.hasPerk('tari'), true); assert.strictEqual(T.hasPerk('baye'), true);
  console.log('perks ok');
}

/* ---- 4. duo finisher ---- */
{
  const { ctx, log, T, els } = makeCtx();
  ctx.startBattle({ mode: 'boss', items: items(6), atk: 1 }); let b = ctx.battle;
  b.combo = 4; ctx.answer(0); const h0 = b.foeHP; ctx.strike(.5);
  assert.strictEqual(b.lastMsg, '¡Bacano!', 'below rank 5: the plain remate'); assert.strictEqual(b.foeHP, h0 - 10);
  setRank(T, 'fredo', 5); ctx.nextQ(); b.combo = 9; ctx.answer(0); const h1 = b.foeHP, c1 = ctx.st.cash; ctx.strike(.5);
  assert.strictEqual(b.lastMsg, '¡Champeta Doble!'); assert.strictEqual(b.foeHP, h1 - 10 - 5, 'duo damage'); assert.strictEqual(ctx.st.cash, c1 + 5);
  assert(log.app.some(e => /Fredo y tú: Champeta Doble/.test(e.innerHTML)), 'duo popup');
  setRank(T, 'fredo', 8); ctx.nextQ(); b.combo = 14; ctx.answer(0); const h2 = b.foeHP; ctx.strike(.5); assert.strictEqual(b.foeHP, h2 - 10 - 10, 'stronger at 8');
  /* rotates among partners */
  setRank(T, 'tachi', 5); const seen = new Set(); for (let i = 0; i < 4; i++) seen.add(T.duoPick()); assert(seen.has('fredo') && seen.has('tachi'), 'rotation');
  /* outside a battle (drills, flight…) the original remate runs */
  ctx.battle = null; vm.runInContext('battle=null', ctx); const f0 = log.fin; assert.strictEqual(ctx.HZfin128(), '¡Bacano!'); assert.strictEqual(log.fin, f0 + 1);
  console.log('duo ok');
}

/* ---- 5. gifts, keepsakes, dish ---- */
{
  const { ctx, T } = makeCtx();
  ctx.st.cash = 100;
  const r = T.giveGift('rina', 'girasoles'); assert(r && r.tier === 'love' && r.ks, 'loved + keepsake');
  assert.strictEqual(ctx.st.cash, 65); assert.strictEqual(T.S().p.rina.pts, 8); assert(/Esto es para usted/.test(r.html), 'usted with Rina');
  assert.strictEqual(T.giveGift('rina', 'cocadas'), null, 'one gift a day');
  vm.runInContext('TODAY="2026-12-12"', ctx);
  const r2 = T.giveGift('rina', 'girasoles'); assert(r2.tier === 'love' && !r2.ks, 'keepsake only the first time');
  assert.strictEqual(T.S().p.rina.ks, '2026-12-11');
  const r3 = T.giveGift('fredo', 'jet'); assert.strictEqual(r3.tier, 'like'); assert(/Esto es para ti/.test(r3.html), 'tú with Fredo');
  const pts = T.S().p.tari.pts; ctx.st.cash = 10; assert.strictEqual(T.giveGift('tari', 'balon'), null, 'not enough pesos'); assert.strictEqual(T.S().p.tari.pts, pts);
  assert.strictEqual(T.eatTogether('tari'), null, 'dish needs $20');
  ctx.st.cash = 50; const d = T.eatTogether('baye'); assert(d && /Sahtein/.test(d.html)); assert.strictEqual(ctx.st.cash, 30); assert.strictEqual(T.S().p.baye.pts, 5);
  assert.strictEqual(T.eatTogether('baye'), null, 'once a day');
  vm.runInContext('TODAY="2026-12-13"', ctx); assert(T.eatTogether('baye'), 'again tomorrow');
  Object.keys(T.TASTE).forEach(w => { assert(T.GIFTS.some(g => g.k === T.TASTE[w].love)); assert(T.KEEP[w] && T.DISH[w]); });
  console.log('gifts ok');
}

/* ---- 6. heart scenes ---- */
{
  const { ctx, T } = makeCtx();
  for (const w of T.ORDER) for (const r of [2, 4]) {
    const sc = T.SCENES[w + r]; assert(sc && sc.who === w && sc.r === r, 'scene ' + w + r);
    assert(sc.lines.length >= 4 && sc.lines.length <= 8, w + r + ' 4-8 lines');
    sc.lines.forEach(L => { assert(L[0] === 'nar' || T.PPL[L[0]], 'speaker'); assert(L[1] && L[2], 'es + en'); });
    assert(sc.opts.length >= 2 && sc.opts.length <= 3 && sc.opts.filter(o => o[3]).length === 1, 'one loved reply');
    sc.opts.forEach(o => assert(o[0] && o[1] && o[2], 'reply + reaction es/en'));
    if (T.PPL[w].ud) sc.opts.forEach(o => assert(!/\b(tú|ti|tu)\b/i.test(o[0]), 'usted replies to ' + w + ': ' + o[0]));
  }
  /* Baye is never placed: each of his scenes is a video call from its title and first line, and no line puts him in a city, house,
     terrace, kitchen, church or table, or has him visiting */
  for (const r of [2, 4]) {
    const sc = T.SCENES['baye' + r], all = [sc.es, sc.en].concat(...sc.lines.map(L => [L[1], L[2]]), ...sc.opts.map(o => [o[0], o[1], o[2]])).join(' | ');
    assert(/videollamada/.test(sc.es) && /video call/.test(sc.en), 'baye' + r + ' title is a video call: ' + sc.es);
    assert(sc.lines[0][0] === 'nar' && /videollamada/i.test(sc.lines[0][1]) && /video/i.test(sc.lines[0][2]), 'baye' + r + ' opens on the call: ' + sc.lines[0][1]);
    assert(!/de visita|terraza|cocina|en la casa|mi casa|siéntate|después de misa|visiting|terrace|kitchen|after Mass|\bsit\b|Ven, mete|desde mi casa|aquí tengo|esta costa/i.test(all), 'baye' + r + ' places him nowhere: ' + all);
  }
  assert.strictEqual(T.playScene('tachi2'), false, 'locked at rank 0');
  setRank(T, 'tachi', 2); assert.deepStrictEqual([...T.newScenes('tachi')], [2]); assert.strictEqual(T.newScenesAll(), 1);
  assert.strictEqual(T.playScene('tachi4'), false, 'rank 4 scene locked at rank 2');
  assert(T.playScene('tachi2')); const sc = T.SCENES.tachi2;
  T.scenePick(0); assert.strictEqual(T.UI.sc.pick, null, 'no reply before the last line');
  for (let i = 1; i < sc.lines.length; i++) T.sceneNext();
  let h = T.sceneH(); assert(/¿Qué le dices\?/.test(h));
  const optHtml = h.split('data-f129o').slice(1); assert.strictEqual(optHtml.length, sc.opts.length);
  optHtml.forEach(o => assert(!/f129en/.test(o.split('</button>')[0]), 'reply options are Spanish-only'));
  const p0 = T.S().p.tachi.pts, loved = sc.opts.findIndex(o => o[3]); T.scenePick(loved);
  assert.strictEqual(T.S().p.tachi.pts, p0 + 2); h = T.sceneH(); assert(/A Tía Tachi le encantó eso\./.test(h) && /Aunt Tachi loved that\./.test(h));
  assert.strictEqual(T.newScenes('tachi').length, 0, 'seen');
  T.playScene('tachi2'); for (let i = 1; i < sc.lines.length; i++) T.sceneNext(); T.scenePick(1);
  assert.strictEqual(T.S().p.tachi.pts, p0 + 2, 'replay gives no more trust'); assert(/le gustó eso/.test(T.sceneH()));
  console.log('scenes ok');
}

/* ---- 7. screens and registration ---- */
{
  const { ctx, T, log, view } = makeCtx();
  const mod = (ctx.HZparcheMods || []).find(m => m.id === 'confianza'); assert(mod && mod.icon === '💞' && mod.available());
  setRank(T, 'emily', 2); assert.strictEqual(mod.badge(), '¡1 escena nueva!');
  mod.open(); assert.strictEqual(ctx.mode, 'screen'); let h = view.html;
  T.ORDER.forEach(w => assert(h.includes(T.PPL[w].es), 'list has ' + w));
  assert(/id="f129bk"/.test(h) && /aria-label="Volver al Parche · back"/.test(h), 'back button for the pad');
  assert(/¡Escena nueva!/.test(h) && /Nunca baja\./.test(h));
  T.UI.scr = 'person'; T.UI.who = 'baye'; T.render(); h = view.html;
  assert(/Rango 0 de 8/.test(h) && /Próximo \(rango 2\)/.test(h) && /Regalar/.test(h) && /quibbe/.test(h) && /Cedro y Palmera/.test(h), 'person screen');
  ctx.st.cash = 30; T.UI.scr = 'gift'; T.render(); h = view.html;
  assert(/data-f129g="boletas" disabled/.test(h) && !/data-f129g="jet" disabled/.test(h), 'gift prices vs cash');
  /* back: gift → person → list → hub */
  T.back(); assert.strictEqual(T.UI.scr, 'person'); T.back(); assert.strictEqual(T.UI.scr, 'list'); T.back(); assert.strictEqual(log.hub, 1, 'back to El Parche');
  T.open('world'); T.back(); assert.strictEqual(log.world, 1, 'from the world, back to the map');
  ctx.HZconfianza129('fredo'); assert.strictEqual(T.UI.scr, 'person'); assert.strictEqual(T.UI.who, 'fredo');
  /* every English sub-line in the screens is the small f129en span, inside an hz-nogl root */
  assert(/class="stack e108 f129 hz-nogl" id="f129root"/.test(view.html));
  console.log('screens ok');
}
/* ---- 8. Steam Deck: buttons only, back labelled, pad chips, LB / RB person tabs ---- */
{
  const { ctx, T, view } = makeCtx();
  const buttonsOnly = h => { assert(!/<(?!button)[a-z]+[^>]*\sdata-f129[a-z]=/.test(h), 'every action is a <button>'); assert(!/\sonclick=/.test(h), 'no inline onclick'); };
  const backOk = h => { const m = h.match(/<button[^>]*id="f129bk"[^>]*>/); assert(m && /aria-label="[^"]*(back|close)/i.test(m[0]), 'B finds the back button'); assert(/◀ Volver <span class="hz-b b f129pad" aria-hidden="true">B<\/span>/.test(h), 'B chip on back'); };
  assert(/body:not\(\[data-input=pad\]\) \.f129pad\{display:none!important\}/.test(rt), 'chips only in pad mode');
  T.open('hub'); let h = view.html; buttonsOnly(h); backOk(h); assert(/class="f129hint f129pad"/.test(h) && />✚<\/span> elige/.test(h), 'pad hint on the list');
  T.open('hub', 'rina'); h = view.html; buttonsOnly(h); backOk(h);
  assert.strictEqual((h.match(/role="tab"/g) || []).length, 6, 'six person tabs'); assert(/data-f129t="rina" aria-label="La señora Rina"/.test(h) || /aria-selected="true" data-f129t="rina"/.test(h), 'Rina selected');
  assert(/class="f129tab on" role="tab" aria-selected="true" data-f129t="rina"/.test(h)); assert(/>LB<\/span>/.test(h) && />RB<\/span>/.test(h), 'LB / RB chips');
  setRank(T, 'tachi', 2); T.playScene('tachi2'); h = view.html; buttonsOnly(h); assert(/Seguir ▶ <span class="hz-b a f129pad"/.test(h), 'A chip on Seguir');
  for (let i = 1; i < T.SCENES.tachi2.lines.length; i++) T.sceneNext(); h = T.sceneH(); assert(/class="k f129kl">A</.test(h) && />✚<\/span> elige/.test(h), 'reply letters are keyboard-only; pad hint');
  T.scenePick(0); h = T.sceneH(); assert(/data-f129a="endsc">Listo/.test(h) && !/>Cerrar</.test(h), 'the end button never reads as back');
  console.log('deck ok');
}
console.log('fx129f_test: all ok');
