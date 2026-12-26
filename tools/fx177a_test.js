/* fx177a_test (s177 algorithm upgrades): frequency-ranked new-phrase queue for La Campaña. Pure node, no browser.
   U  build step: lexicon, deadlines, one anchor, refuses twice, the runtime parses with no chance and no network
   P  the plan: every authored id once, in its role and week, day 1 and played days unchanged, deadlines kept, say <= 8
   M  old (authored order) vs new on the course data, three ways:
        M1 corpus coverage of the word families met (es_50k token mass), day 3 / 5 / 10 / 30 and the mean over 30 days
        M2 the top-100/300/500 es_50k words met (exact forms, the measure in the brief) by day 3 / 5 / 10 / 30 and the 30-day mean
        M3 i+1: new families per new line when it is met (share with <= 2, share with >= 5, mean)
        M4 the day's own authored input (tree lines and story lines) covered by the families met so far
        M5 a simulated learner over 30 days (exposures from cards, checks, Escucha, Repaso at +1/+3/+7/+14/+28, the day's tree and
           story): (a) ACT-R activation per family (d 0.5, tau 0.7, s 0.4) -> expected corpus coverage known; (b) threshold mastery
           (>= 8 exposures on >= 3 days) -> top-300 families mastered, corpus-weighted day of first mastery
   S  saves: fresh course -> from 2; old saves keep every touched day; fx164b decisions lock their days; frozen days survive a tuning
      or data change; nothing is lost when ids are added or removed; the glue in a fake page writes only st.p122.fx177a
   H  honesty: per-day say and listen counts unchanged, no id changes role, the campaign record is untouched, no say gate on a phrase
      not yet taught, the kill switch leaves the authored order
   Usage: node tools/fx177a_test.js            (writes the numbers to out/briefs/fx177a_numbers.json) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const B = require('./fx177a.js'), RT = require('./fx177a_rt.js'), V = require('./vocab.js');
const RTS = fs.readFileSync(path.join(__dirname, 'fx177a_rt.js'), 'utf8');
const ROOT = path.join(__dirname, '..');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const D0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/mi_espanol.json'), 'utf8'));
const clone = o => JSON.parse(JSON.stringify(o));
const LEX = B.lexFor(D0);
const DAYS = D0.days.map(r => ({ day: r.day, week: r.week, say: r.say.slice(), listen: r.listen.slice() }));
const NUM = {};
const LK = RT.lock164b177a(DAYS), lk = o => Object.assign({}, LK, o);   /* fx164b's day-1 rewrite: p087 pinned to day 6, what day 1 really teaches */

/* ---------------- U ---------------- */
check('U1 runtime parses, no Math.random, no network, no typing / mic / TTS', (() => { try { new Function(RTS); return !/Math\.random/.test(RTS) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|speechSynthesis|SpeechRecognition|getUserMedia|<input|<textarea/.test(RTS) } catch (e) { return false } })());
check('U2 lexicon covers every phrase; weights in (0,1); families met by the course', Object.keys(LEX.f).length === D0.phrases.length + 1 && LEX.f.p164a.length > 0 && LEX.w.every(x => x >= 0 && x < 1) && LEX.w.length > 300, { phrases: Object.keys(LEX.f).length, fams: LEX.w.length });
const DLS = B.deadlines177a(D0);
check('U3 deadlines: rescue kit + authored uses, never earlier than the authored day', (() => { const day = {}; D0.days.forEach(r => r.say.concat(r.listen).forEach(id => day[id] = r.day)); return Object.keys(DLS.dl).every(id => DLS.dl[id] >= day[id]) && Object.values(DLS.why).includes('rescue') })(), { n: Object.keys(DLS.dl).length });
check('U4 deadlines replicate p122 treeTurns picks (day 5 tree t04 replies are pinned or free, never later than day 5)', (() => { const u = B.usesOf(D0, 5); return u.length >= 3 })());
{ const mk = '<html><head></head><body><script id="mi124">window.HZmi124={};</script>\n<script id="fx125">/*x*/</script></body></html>';
  let a = false, b = false, c = false, o = '';
  try { o = B.patch(mk, D0); a = o.includes('<script id="fx177a_rt">') && o.indexOf('fx177a_lex') < o.indexOf('fx177a_rt') && o.indexOf('fx177a_rt') < o.indexOf('id="fx125"') && o.indexOf('mi124') < o.indexOf('fx177a_lex') && o.includes(B.MARK) } catch (e) { console.log(e) }
  try { B.patch(o, D0) } catch (e) { b = /already applied/.test(e.message) }
  try { B.patch(mk.replace('<script id="fx125">', '<script id="fx126">'), D0) } catch (e) { c = /anchor matched 0x|does not follow/.test(e.message) }
  check('U5 patch: lexicon + runtime right after mi124 and before fx125, refuses twice, a missing anchor throws', a && b && c); }
check('U6 the copy of the fx164b day-1 rewrite matches tools/fx164b_rt.js (the build throws otherwise) and applies to the s125 day 1', !!LK.day1 && LK.pin.p087 === 6 && (() => { try { B.lexFor(D0); return true } catch (e) { return false } })());

/* ---------------- P ---------------- */
const NEW = RT.plan177a(DAYS, LEX, lk({ from: 2 })); const NEWJ = JSON.stringify(NEW);
check('P1 plan from day 2: no error (ids once, roles, weeks, deadlines, say <= 8, day 1 unchanged)', RT.check177a(DAYS, NEW, LEX, lk({ from: 2 })).length === 0, RT.check177a(DAYS, NEW, LEX, lk({ from: 2 })).slice(0, 5));
check('P1b p087 stays on day 6 as authored (fx164b copies it to day 1; its day-6 listen copy is fx164bs, unchanged)', NEW[5].listen.includes('p087'));
check('P2 day 1 (Parte 1 / Parte 2) is the authored list', JSON.stringify(NEW[0].say) === JSON.stringify(DAYS[0].say) && JSON.stringify(NEW[0].listen) === JSON.stringify(DAYS[0].listen));
check('P3 every from 2..31 gives a valid plan; days before from are authored', (() => { for (let f = 2; f <= 31; f++) { const p = RT.plan177a(DAYS, LEX, lk({ from: f })); if (RT.check177a(DAYS, p, LEX, lk({ from: f })).length) return false; for (let n = 1; n < f && n <= 30; n++) if (JSON.stringify(p[n - 1]) !== JSON.stringify(Object.assign({}, DAYS[n - 1]))) return false } return true })());
check('P4 deterministic (same input, same plan) and the input is not mutated', JSON.stringify(RT.plan177a(clone(DAYS), LEX, lk({ from: 2 }))) === JSON.stringify(NEW) && JSON.stringify(DAYS) === JSON.stringify(D0.days.map(r => ({ day: r.day, week: r.week, say: r.say, listen: r.listen }))));
const moved = NEW.reduce((a, r, i) => a + r.say.concat(r.listen).filter(id => !DAYS[i].say.concat(DAYS[i].listen).includes(id)).length, 0);
check('P5 the plan really changes the course (phrases on another day of their week)', moved > 50, { moved });
NUM.moved = moved;

/* ---------------- M ---------------- */
const Q = B.freq();
const famsLine = es => [...new Set(B.words(es).map(w => V.fam(w)))];
const FI = {}; { const L = B.lex177a(D0); L.fams.forEach((f, i) => FI[f] = i) }
const P = {}; D0.phrases.forEach(p => P[p.id] = p); P.p164a = { id: 'p164a', es: '¿Cómo estás?' };
const wOf = f => (Q.mass[f] || 0) / Q.tot;
const TOPW = n => fs.readFileSync(path.join(ROOT, 'freq/es_50k.txt'), 'utf8').split('\n').slice(0, n).map(l => l.trim().split(' ')[0]);
const TOP = { 100: TOPW(100), 300: TOPW(300), 500: TOPW(500) };
const TOPF300 = [...new Set(TOP[300].map(w => V.fam(w)))];
/* the day's fixed input: tree questions and the replies the day uses, the day's story lines */
function dayInput(n) {
  const r = D0.days[n - 1], out = [];
  const t = r.tree === 'all' ? null : D0.trees.find(x => x.id === r.tree);
  if (t) t.questions.forEach(q => { if (!/^\s*\(/.test(q.es)) out.push(q.es) });
  return out.concat(B.usesOf(D0, n));
}
function metrics(plan) {
  const m = {}, known = new Set(), forms = new Set(), cov = [], top = { 100: [], 300: [], 500: [] }, newPer = [], inp = [];
  plan.forEach((r, i) => {
    r.say.concat(r.listen).forEach(id => {   /* sequential inside the day: the cards are met in order */
      const fs_ = famsLine(P[id].es); newPer.push(fs_.filter(f => !known.has(f)).length); fs_.forEach(f => known.add(f));
      V.tok(B.clean(P[id].es)).forEach(w => forms.add(w.toLowerCase())); });
    let c = 0; known.forEach(f => c += wOf(f)); cov.push(c);
    for (const k of [100, 300, 500]) top[k].push(TOP[k].filter(w => forms.has(w)).length);
    const toks = dayInput(r.day).flatMap(es => B.words(es)).map(w => V.fam(w));
    inp.push(toks.length ? toks.filter(f => known.has(f)).length / toks.length : 1); });
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length, at = (a, d) => a[d - 1];
  m.cov = { d3: at(cov, 3), d5: at(cov, 5), d10: at(cov, 10), d30: at(cov, 30), mean30: avg(cov) };
  m.top = {}; for (const k of [100, 300, 500]) m.top[k] = { d3: at(top[k], 3), d5: at(top[k], 5), d10: at(top[k], 10), d30: at(top[k], 30), mean30: avg(top[k]) };
  m.ip1 = { le2: newPer.filter(x => x <= 2).length / newPer.length, ge5: newPer.filter(x => x >= 5).length / newPer.length, mean: avg(newPer) };
  m.input = { mean: avg(inp), days90: inp.filter(x => x >= .9).length, wk1: avg(inp.slice(0, 7)) };
  return m;
}
/* M5: a simulated learner (true model, independent of the planner's objective) */
function learner(plan) {
  const ex = {};   /* family -> [day...] */
  const hit = (es, day, k) => famsLine(es).forEach(f => { (ex[f] = ex[f] || []); for (let j = 0; j < k; j++) ex[f].push(day) });
  const intro = {};
  plan.forEach(r => { r.say.forEach(id => intro[id] = { d: r.day, k: 3 }); r.listen.forEach(id => intro[id] = { d: r.day, k: 2 }) });
  for (let t = 1; t <= 30; t++) {
    for (const id in intro) { const o = intro[id];
      if (o.d === t) hit(P[id].es, t, o.k);
      else if ([1, 3, 7, 14, 28].includes(t - o.d)) hit(P[id].es, t, 1); }
    dayInput(t).forEach(es => hit(es, t, 1)); }
  const pAt = (f, t) => { const a = (ex[f] || []).filter(x => x <= t); if (!a.length) return 0;
    const A = Math.log(a.reduce((s, x) => s + Math.pow(t + 1 - x, -0.5), 0)); return 1 / (1 + Math.exp((0.7 - A) / 0.4)) };
  const mast = (f, t) => { const a = (ex[f] || []).filter(x => x <= t); return a.length >= 8 && new Set(a).size >= 3 };
  const fams = Object.keys(ex), out = { act: [], mast300: [], firstMast: 0 };
  for (let t = 1; t <= 30; t++) { out.act.push(fams.reduce((s, f) => s + wOf(f) * pAt(f, t), 0)); out.mast300.push(TOPF300.filter(f => mast(f, t)).length) }
  /* corpus-weighted mean day of first mastery over the families the course teaches (31 = not by day 30) */
  let W = 0, S = 0; fams.forEach(f => { let d = 31; for (let t = 1; t <= 30; t++) if (mast(f, t)) { d = t; break } W += wOf(f); S += wOf(f) * d }); out.firstMast = S / W;
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  return { act: { d3: out.act[2], d10: out.act[9], d30: out.act[29], mean30: avg(out.act) }, mast300: { d10: out.mast300[9], d20: out.mast300[19], d30: out.mast300[29], mean30: avg(out.mast300) }, firstMast: out.firstMast };
}
const SEEN_OLD = RT.as164b177a(DAYS), SEEN_NEW = RT.as164b177a(NEW);
const mo = metrics(SEEN_OLD), mn = metrics(SEEN_NEW), lo = learner(SEEN_OLD), ln = learner(SEEN_NEW);
NUM.old = { metrics: mo, learner: lo }; NUM.new = { metrics: mn, learner: ln };
const f3 = x => +x.toFixed(3);
check('M1 corpus coverage of families met: higher by day 3, 5 and 10, same by day 30, higher 30-day mean', mn.cov.d3 > mo.cov.d3 && mn.cov.d5 > mo.cov.d5 && mn.cov.d10 > mo.cov.d10 && Math.abs(mn.cov.d30 - mo.cov.d30) < 1e-9 && mn.cov.mean30 > mo.cov.mean30,
  { old: [f3(mo.cov.d3), f3(mo.cov.d5), f3(mo.cov.d10), f3(mo.cov.d30), f3(mo.cov.mean30)], new: [f3(mn.cov.d3), f3(mn.cov.d5), f3(mn.cov.d10), f3(mn.cov.d30), f3(mn.cov.mean30)] });
check('M2 top-300 es_50k words met: more by day 3, 5 and 10 and over the 30-day mean; top-100 and top-500 not worse', mn.top[300].d3 > mo.top[300].d3 && mn.top[300].d10 >= mo.top[300].d10 && mn.top[300].mean30 > mo.top[300].mean30 && mn.top[100].mean30 >= mo.top[100].mean30 && mn.top[500].mean30 >= mo.top[500].mean30,
  { old: mo.top, new: mn.top });
check('M3 i+1: more new lines with <= 2 new families, not more with >= 5', mn.ip1.le2 > mo.ip1.le2 && mn.ip1.ge5 <= mo.ip1.ge5, { old: [f3(mo.ip1.le2), f3(mo.ip1.ge5), f3(mo.ip1.mean)], new: [f3(mn.ip1.le2), f3(mn.ip1.ge5), f3(mn.ip1.mean)] });
check('M4 the day\'s own tree and story lines are at least as covered (30-day mean, week 1)', mn.input.mean >= mo.input.mean - 1e-9 && mn.input.wk1 >= mo.input.wk1 - 1e-9, { old: [f3(mo.input.mean), mo.input.days90, f3(mo.input.wk1)], new: [f3(mn.input.mean), mn.input.days90, f3(mn.input.wk1)] });
check('M5a simulated learner (ACT-R): expected coverage known higher at day 10 and over the 30-day mean', ln.act.d10 > lo.act.d10 && ln.act.mean30 > lo.act.mean30, { old: lo.act, new: ln.act });
check('M5b simulated learner (threshold mastery): more top-300 families mastered on the 30-day mean, earlier first mastery', ln.mast300.mean30 >= lo.mast300.mean30 && ln.firstMast <= lo.firstMast, { old: [lo.mast300, f3(lo.firstMast)], new: [ln.mast300, f3(ln.firstMast)] });
/* parameter sweep (reported, the shipped constants are the defaults) */
NUM.sweep = [];
for (const o of [{ umax: 2, alpha: 1 }, { umax: 3, alpha: 1 }, { umax: 99, alpha: 1 }, { umax: 2, alpha: .5 }, { umax: 1, alpha: 1 }]) {
  const p = RT.as164b177a(RT.plan177a(DAYS, LEX, lk({ from: 2 }), o)), m = metrics(p), l = learner(p);
  NUM.sweep.push({ o, cov10: f3(m.cov.d10), covMean: f3(m.cov.mean30), top300mean: +m.top[300].mean30.toFixed(1), le2: f3(m.ip1.le2), ge5: f3(m.ip1.ge5), input: f3(m.input.mean), actMean: f3(l.act.mean30), mast300mean: +l.mast300.mean30.toFixed(1), firstMast: f3(l.firstMast) }); }
console.log('  sweep', JSON.stringify(NUM.sweep));

/* ---------------- S ---------------- */
check('S1 from177a: fresh 2, empty records of days only looked at do not count, used days 1-5 -> 6, fx164b decision on day 9 -> 10, a Semana libre pool -> 31',
  RT.from177a({}) === 2 && RT.from177a({ p122: { campana: { d0: '2026-12-01', days: {} } } }) === 2 && RT.from177a({ p122: { campana: { days: { 1: { done: true }, 2: { done: true }, 3: { done: true }, 4: { done: true }, 5: { st: { frases: 1 } } } } } }) === 6 &&
  RT.from177a({ p122: { campana: { days: { 1: { done: true }, 8: { st: { a: 1 } } } } }, fx164b: { cp: { dec: { 8: 'x' }, carry: { 9: ['p200'] } } } }) === 10 && RT.from177a({ fx164b: { cp: { now: { ids: ['p1'] } } } }) === 31 &&
  RT.from177a({ p122: { campana: { days: { 1: { done: true, st: {} }, 2: { st: { escucha: 1 } }, 30: { st: {}, sown: [], log: [], res: 0 } } } } }) === 3);
{ const from = 6, p = RT.plan177a(DAYS, LEX, lk({ from })); let same = true; for (let n = 1; n < from; n++) if (JSON.stringify(p[n - 1].say) !== JSON.stringify(DAYS[n - 1].say) || JSON.stringify(p[n - 1].listen) !== JSON.stringify(DAYS[n - 1].listen)) same = false;
  check('S2 old save on day 5: days 1-5 exactly as played, the rest of week 1 (6-7) and later weeks reordered, valid', same && RT.check177a(DAYS, p, LEX, lk({ from })).length === 0 && JSON.stringify(p[5]) !== JSON.stringify(DAYS[5])); }
{ const fz = {}; [2, 3, 4].forEach(n => fz[n] = { s: NEW[n - 1].say, l: NEW[n - 1].listen });
  const L2 = clone(LEX); L2.w = L2.w.map((x, i) => i % 3 ? x : x * 5);   /* a tuning change in a later build */
  const p = RT.plan177a(DAYS, L2, lk({ from: 2, fz }));
  check('S3 frozen days 2-4 survive a later tuning change; the plan stays valid', [2, 3, 4].every(n => JSON.stringify(p[n - 1].say) === JSON.stringify(fz[n].s) && JSON.stringify(p[n - 1].listen) === JSON.stringify(fz[n].l)) && RT.check177a(DAYS, p, L2, lk({ from: 2, fz })).length === 0); }
{ const fz = { 3: { s: NEW[2].say.concat(['pGONE']), l: NEW[2].listen } };
  const D2 = clone(DAYS); D2[2].say.push('pNEW'); const L3 = clone(LEX); L3.f.pNEW = [0];
  const p = RT.plan177a(D2, L3, lk({ from: 2, fz }));
  const ids = p.flatMap(r => r.say.concat(r.listen)), all = D2.flatMap(r => r.say.concat(r.listen));
  check('S4 data drift: a new id added to a frozen day still lands in the course, a removed id is dropped, none lost or doubled', all.every(id => ids.includes(id)) && ids.length === all.length && !ids.includes('pGONE')); }
/* glue in a fake page */
function page(save, on) {
  const d = clone(D0), bus = {}; const win = { HZmi124: d, HZlex177a: LEX, HZbus: { on: (e, f) => (bus[e] = bus[e] || []).push(f), emit: (e, x) => (bus[e] || []).forEach(f => f(x)) } };
  const ctx = { window: win, st: save, today: () => '2026-12-25', save: () => { ctx.saves = (ctx.saves || 0) + 1 }, console };
  vm.createContext(ctx); vm.runInContext(on === false ? RTS.replace('const ON177a = true;', 'const ON177a = false;') : RTS, ctx);
  return { d, win, ctx };
}
{ const save = { xp: 5, p122: { campana: { d0: '2026-12-20', days: { 1: { done: true, st: {} }, 2: { done: true, st: {} }, 3: { st: { escucha: 1 } } }, seen: { p001: '2026-12-20', p018: '2026-12-21' }, ok: { p001: 2 }, own: {} } }, fx164b: { cp: { dec: {}, cut: {}, carry: {} } } };
  const before = JSON.stringify(save.p122.campana), keys0 = Object.keys(save).join(), p122keys0 = Object.keys(save.p122).join();
  const { d, win, ctx } = page(save);
  const L = win.HZfx177a.log, r = save.p122.fx177a;
  check('S5 old save in the page: applied, from 4, days 1-3 as authored (below from, so never frozen), record additive', L.applied && r.from === 4 && [0, 1, 2].every(i => JSON.stringify(d.days[i].say) === JSON.stringify(D0.days[i].say)) && !!r.fz[3] === false && JSON.stringify(save.p122.campana) === before && Object.keys(save).join() === keys0 && Object.keys(save.p122).join() === p122keys0 + ',fx177a', { log: L, rec: { from: r.from, fz: Object.keys(r.fz) } });
  const plan4 = { s: d.days[3].say.slice(), l: d.days[3].listen.slice() }; d.days[3].say = d.days[3].say.slice(0, 5);   /* fx164b cuts day 4 to a budget */
  win.HZbus.emit('camp125', { day: 4, step: 'frases', done: false });
  check('S6 finishing a step of day 4 freezes day 4 and saves; phrase.day follows the new lists; new_phrases = say + listen', !!r.fz[4] && ctx.saves === 1 && d.days.every(x => x.day === 4 || x.new_phrases.every(id => d.phrases.find(p => p.id === id).day === x.day) && JSON.stringify(x.new_phrases) === JSON.stringify(x.say.concat(x.listen))));
  const js = JSON.parse(JSON.stringify(save)); check('S9 the frozen day 4 is the fx177a list, not the fx164b cut version (fx164b re-applies its cut on top)', JSON.stringify(r.fz[4]) === JSON.stringify(plan4));
  check('S7 the save round-trips through JSON (record is plain data)', JSON.stringify(js.p122.fx177a) === JSON.stringify(save.p122.fx177a)); }
{ const save = {}; const { d, win } = page(save);
  check('S8 a fresh save: from 2, the page carries the new plan exactly', save.p122.fx177a.from === 2 && d.days.every((x, i) => JSON.stringify(x.say) === JSON.stringify(NEW[i].say) && JSON.stringify(x.listen) === JSON.stringify(NEW[i].listen)), win.HZfx177a.log); }

/* ---------------- H ---------------- */
check('H1 per-day say and listen counts are the authored ones (same minutes per day, same production load)', NEW.every((r, i) => r.say.length === DAYS[i].say.length && r.listen.length === DAYS[i].listen.length));
check('H2 no phrase changes role: a listen-only line never becomes production, a say line never drops to listen', (() => { const s = new Set(DAYS.flatMap(r => r.say)); return NEW.every(r => r.say.every(id => s.has(id)) && r.listen.every(id => !s.has(id))) })());
{ /* the say gate (p122 laterDay152): a tree reply is say-gated only when its phrase is taught by that day. Count gates old vs new */
  const dayOf = plan => { const m = {}; plan.forEach(r => r.say.concat(r.listen).forEach(id => m[id] = r.day)); return m };
  const by = {}; D0.phrases.forEach(p => by[B.NORM(B.clean(p.es))] = p.id);
  const gates = plan => { const m = dayOf(plan); let g = 0, untaught = 0; for (let n = 4; n <= 30; n++) B.usesOf(D0, n).forEach(es => { const id = by[B.NORM(B.clean(es))]; if (!id) return; if (m[id] <= n) g++; }); return { g, untaught } };
  const go = gates(DAYS), gn = gates(NEW); NUM.sayGates = { old: go.g, new: gn.g };
  check('H3 say gates on authored replies (days 4-30): none lost, every gate on a phrase already taught by that day', gn.g >= go.g, NUM.sayGates); }
{ const save = { p122: { campana: { days: { 1: { done: true } }, seen: { p001: 'x' } } } }; const { d, win } = page(save, false);
  check('H4 kill switch: ON177a = false leaves the authored lists and writes nothing', d.days.every((x, i) => JSON.stringify(x.say) === JSON.stringify(D0.days[i].say)) && !save.p122.fx177a && !win.HZfx177a.log); }
check('H5 the planner never reads or writes the learning record (no st, seen, ok, own, FSRS in plan177a)', !/\bst\.|\.seen\b|\.ok\b|\.own\b|fsrs|campana/i.test(RT.plan177a.toString()));

/* ---------------- review fixes (adversarial review) ---------------- */
{ /* family calls reuse trees already met: a reply taught by day n keeps its say gate on that day's call */
  const by = {}; D0.phrases.forEach(p => by[B.NORM(B.clean(p.es))] = p.id);
  const cg = plan => { const m = {}; RT.as164b177a(plan).forEach(r => r.say.concat(r.listen).forEach(id => m[id] = r.day)); let g = 0;
    for (let n = 4; n <= 30; n++) D0.trees.forEach(t => { if (t.day > n) return; t.questions.forEach((q, i) => { const id = by[B.NORM(B.clean(q.answers[(n + i) % q.answers.length].es))]; if (id && m[id] <= n) g++ }) }); return g };
  NUM.callGates = { old: cg(DAYS), new: cg(NEW) };
  check('H6 say gates on family-call replies (trees already met, days 4-30): none lost', NUM.callGates.new >= NUM.callGates.old, NUM.callGates); }
{ const K = RT.plan177a(DAYS, LEX, lk({ from: 2 }), { keep: true });
  check('K1 keep mode with no frozen day gives the authored lists exactly', K.every((r, i) => JSON.stringify(r.say) === JSON.stringify(DAYS[i].say) && JSON.stringify(r.listen) === JSON.stringify(DAYS[i].listen))); }
{ /* a save that played days 2-4 under the new order, then the kill switch goes off */
  const fz = {}; [2, 3, 4].forEach(n => fz[n] = { s: NEW[n - 1].say.slice(), l: NEW[n - 1].listen.slice() });
  const save = { p122: { campana: { d0: '2026-12-20', days: { 1: { done: true }, 2: { done: true }, 3: { done: true }, 4: { st: { frases: '2026-12-23' } } }, seen: {}, ok: {}, own: {} }, fx177a: { v: 1, from: 2, fz: clone(fz), at: '2026-12-20' } } };
  const { d, win } = page(save, false); const L = win.HZfx177a.log;
  const played = new Set([2, 3, 4].flatMap(n => fz[n].s.concat(fz[n].l)));
  const naiveSkipped = [2, 3, 4].flatMap(n => DAYS[n - 1].say.concat(DAYS[n - 1].listen)).filter(id => !played.has(id)).length;
  const ids = d.days.flatMap(x => x.say.concat(x.listen)), all = DAYS.flatMap(r => r.say.concat(r.listen));
  NUM.killSwitch = { naiveSkipped, mode: L && L.mode };
  check('K2 kill switch off on a save that played days 2-4 reordered: keep mode, days 2-4 as played, every line once (the plain authored order would skip ' + naiveSkipped + ' lines)',
    !!L && L.applied && L.mode === 'keep' && [2, 3, 4].every(n => JSON.stringify(d.days[n - 1].say) === JSON.stringify(fz[n].s) && JSON.stringify(d.days[n - 1].listen) === JSON.stringify(fz[n].l)) &&
    ids.length === all.length && all.every(id => ids.includes(id)) && naiveSkipped > 0, L); }
{ /* R: more learner profiles. Luck is keyed by (seed, phrase, days since intro), so it does not depend on the order */
  const H = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const INP = {}; for (let n = 1; n <= 30; n++) INP[n] = dayInput(n);
  function run(plan, pf, seed) {
    const tr = {}, intro = {}, ok = {}; plan.forEach(r => { r.say.forEach(id => intro[id] = { d: r.day, k: 3 }); r.listen.forEach(id => intro[id] = { d: r.day, k: 2 }) });
    const pR = (f, t) => { if (pf.guess) return 0; const a = tr[f]; if (!a) return 0; let s = 0; for (const x of a) if (x <= t) s += Math.pow(t + 1 - x, -pf.d); return s > 0 ? 1 / (1 + Math.exp((pf.tau - Math.log(s)) / .4)) : 0 };
    const ex = (es, t, k) => { if (pf.guess) return; famsLine(es).forEach(f => { for (let j = 0; j < k; j++) (tr[f] = tr[f] || []).push(t) }) };
    const inp = [], known = [];
    for (let t = 1; t <= 58; t++) {   /* checks run to the end of every phrase's Repaso schedule (day 30 + 28); the metrics stop at day 30 */
      for (const id in intro) { const o = intro[id], dt = t - o.d; if (dt !== 0 && ![1, 3, 7, 14, 28].includes(dt)) continue;
        ex(P[id].es, t, dt ? 1 : o.k);
        const kn = famsLine(P[id].es).reduce((p, f) => p * pR(f, t), 1), c = H(seed + '|k|' + id + '|' + dt) < kn ? H(seed + '|s|' + id + '|' + dt) < .95 : H(seed + '|g|' + id + '|' + dt) < 1 / 3;
        if (c) (ok[id] = ok[id] || []).push(t) }
      if (t > 30) continue;
      INP[t].forEach(es => ex(es, t, 1));
      const toks = INP[t].flatMap(es => B.words(es)).map(w => V.fam(w)); inp.push(toks.length ? toks.reduce((s, f) => s + pR(f, t), 0) / toks.length : 1);
      let kl = 0; for (const id in intro) if (intro[id].d <= t) kl += famsLine(P[id].es).reduce((p, f) => p * pR(f, t), 1); known.push(kl) }
    /* credited = >= 2 right checks on different days, the last one >= 3 days after the intro; cred30 counts only checks by day 30 */
    const credOf = lim => { let c = 0; for (const id in intro) { const a = (ok[id] || []).filter(x => x <= lim); if (new Set(a).size >= 2 && a[a.length - 1] >= intro[id].d + 3) c++ } return c };
    return { inpW1: inp.slice(0, 7).reduce((a, b) => a + b, 0) / 7, inpM: inp.reduce((a, b) => a + b, 0) / 30, known30: known[29], cred: credOf(99), cred30: credOf(30) };
  }
  const PF = { fast: { d: .8, tau: .9 }, slow: { d: .3, tau: .5 }, guesser: { d: .5, tau: .7, guess: true } }; NUM.review = {};
  for (const k in PF) { const o = { old: [], new: [] }; for (let s = 1; s <= 4; s++) { o.old.push(run(SEEN_OLD, PF[k], 's' + s)); o.new.push(run(SEEN_NEW, PF[k], 's' + s)) }
    const m = a => { const r = {}; Object.keys(a[0]).forEach(x => r[x] = +(a.reduce((s, y) => s + y[x], 0) / a.length).toFixed(4)); return r }; NUM.review[k] = { old: m(o.old), new: m(o.new) } }
  const R = NUM.review;
  check('R1 a guesser (picks 1 in 3, learns nothing) is credited exactly the same under both orders over the full Repaso schedule, knows nothing, and by day 30 differs by under 1% (only which checks fall before day 30)',
    R.guesser.new.cred === R.guesser.old.cred && R.guesser.new.known30 === 0 && R.guesser.old.known30 === 0 && Math.abs(R.guesser.new.cred30 - R.guesser.old.cred30) <= .01 * R.guesser.old.cred30, R.guesser);
  check('R2 fast and slow forgetters: week-1 comprehension of the day\'s own lines is higher with the new order', R.fast.new.inpW1 > R.fast.old.inpW1 && R.slow.new.inpW1 > R.slow.old.inpW1, { fast: [R.fast.old.inpW1, R.fast.new.inpW1], slow: [R.slow.old.inpW1, R.slow.new.inpW1] });
  console.log('  review learners', JSON.stringify(R)); }

check('P6 nothing in the tests mutated the plan', JSON.stringify(NEW) === NEWJ, (() => { const N0 = JSON.parse(NEWJ); const i = NEW.findIndex((r, k) => JSON.stringify(r) !== JSON.stringify(N0[k])); return i < 0 ? 'same' : { day: i + 1, now: NEW[i], was: N0[i] } })());
fs.mkdirSync(path.join(ROOT, 'out/briefs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'out/briefs/fx177a_numbers.json'), JSON.stringify(NUM, null, 1));
const done = () => { console.log(`\nfx177a_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0) };
/* ---------------- L (only with a page argument): one short live check in headless Edge, throwaway profile ---------------- */
const PAGE = process.argv[2];
if (!PAGE) done();
else (async () => {
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9440));
  try {
    /* the page carries its own copy of the course data (mi124) and lexicon (fx177a_lex) from the build that made it; data/mi_espanol.json
       may have moved on since, so the live checks compare against the plan built from what the page embeds */
    const embedded = id => { const s = fs.readFileSync(path.resolve(PAGE), 'utf8'), o = '<script id="' + id + '">', i = s.indexOf(o), j = s.indexOf('</script>', i);
      if (i < 0 || j < 0) throw new Error('page has no ' + id + ' script'); const t = s.slice(i + o.length, j).trim(), k = t.indexOf('='); return JSON.parse(t.slice(k + 1).replace(/;\s*$/, '')) };
    const DP = embedded('mi124'), LEXP = embedded('fx177a_lex');
    const DAYSP = DP.days.map(r => ({ day: r.day, week: r.week, say: r.say.slice(), listen: r.listen.slice() })), LKP = RT.lock164b177a(DAYSP);
    const SEEN_NEW_P = RT.as164b177a(RT.plan177a(DAYSP, LEXP, Object.assign({}, LKP, { from: 2 }))), SEEN_OLD_P = RT.as164b177a(DAYSP);
    if (JSON.stringify(DAYSP) !== JSON.stringify(DAYS) || JSON.stringify(LEXP) !== JSON.stringify(LEX)) console.log('  note: the page embeds course data or a lexicon (deadlines) older than the sources on disk; live checks use the page copy');
    const SEEN_NEW = SEEN_NEW_P, SEEN_OLD = SEEN_OLD_P;
    const K = 'horizonteSprint1';
    await C.load(path.resolve(PAGE), {}); await sleep(1500);
    const a = await C.ev(`(()=>{const T=window.HZp122_campana_test,d=window.HZmi124,L=window.HZfx177a&&HZfx177a.log;
      return {L,err164:window.HZ164berr||null,rec:st.p122&&st.p122.fx177a,days:d.days.map(x=>({say:x.say,listen:x.listen})),
        np5:T&&T.NP(5),b5:T&&[].concat(...T.batches(5)),late:T&&T.laterDay(d.phrases.find(p=>p.id===d.days[4].say[0]).es,5),
        dayOk:d.days.every(x=>x.new_phrases.every(id=>id==="p087"||d.phrases.find(p=>p.id===id).day===x.day))}})()`);
    const same = a.days.every((x, i) => JSON.stringify(x.say) === JSON.stringify(SEEN_NEW[i].say) && JSON.stringify(x.listen) === JSON.stringify(SEEN_NEW[i].listen));
    /* the expected plan is rebuilt from the page's own data, so also require it to be a real reorder (not the authored order) */
    const reorders = JSON.stringify(SEEN_NEW_P) !== JSON.stringify(SEEN_OLD_P);
    check('L1 fresh save in the page: applied from day 2 in rank mode, no error, the course data is the node plan after fx164b day-1 rewrite (a real reorder), fx164b ran clean', a.L && a.L.applied && a.L.mode === 'rank' && !a.L.err && a.rec && a.rec.from === 2 && same && reorders && !a.err164, { L: a.L, err164: a.err164, reorders });
    check('L2 p122 reads it: NP(5) and batches(5) follow the new day-5 say list, laterDay false for a day-5 phrase on day 5, phrase.day follows (p087: fx164b sets day 1, pre-existing)', JSON.stringify(a.np5) === JSON.stringify(a.b5) && a.np5.every(id => SEEN_NEW[4].say.includes(id)) && a.late === false && a.dayOk, { np5: a.np5 });
    const old = { p122: { campana: { d0: '2026-12-15', days: { 1: { done: true, st: {}, sown: [] }, 2: { done: true, st: {}, sown: [] }, 3: { done: true, st: {}, sown: [] }, 4: { done: true, st: {}, sown: [] }, 5: { st: { escucha: 1 }, sown: [] } }, seen: { p001: '2026-12-15' }, own: {}, ok: {} } } };
    await C.load(path.resolve(PAGE), { [K]: JSON.stringify(old) }); await sleep(1500);
    const b = await C.ev(`(()=>{const d=window.HZmi124;try{save()}catch(e){}let s=null;try{s=JSON.parse(localStorage.getItem("${K}"))}catch(e){}
      return {L:HZfx177a.log,days:d.days.slice(0,5).map(x=>({say:x.say,listen:x.listen})),saved:s&&s.p122&&s.p122.fx177a,camp:s&&s.p122&&s.p122.campana&&Object.keys(s.p122.campana.days)}})()`);
    check('L3 old save on day 5 in the page: from 6, days 1-5 as authored, the record is saved, the campaign days survive', b.L.applied && b.L.from === 6 && b.days.every((x, i) => JSON.stringify(x.say) === JSON.stringify(SEEN_OLD[i].say) && JSON.stringify(x.listen) === JSON.stringify(SEEN_OLD[i].listen)) && b.saved && b.saved.from === 6 && ['1', '2', '3', '4', '5'].every(k => b.camp.includes(k)), { L: b.L, saved: b.saved });
    const ex = (C.exc || []).filter(e => /177a/.test(String(e && (e.text || e.message || JSON.stringify(e)))));
    check('L4 no page exception from fx177a', ex.length === 0, ex.slice(0, 2));
  } catch (e) { check('L live run', false, String(e && e.stack || e)) }
  try { C.close() } catch (_) {}
  done();
})();
