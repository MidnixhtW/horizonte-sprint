/* tools/fx177e_test.js — pure node, no browser. Usage: node tools/fx177e_test.js [seeds=20] [--quiet]
   1 FSRS parity: the review() used here is fx120's (same weights, same body).
   2 30-day learner simulation, old grade vs fx177e (and two rejected alternatives), over 6 learner scenarios + 2 diagnostics:
     true memory follows FSRS-4.5 dynamics with a per-learner growth factor m (0.7 / 1.0 / 1.3) and per-item difficulty (the model's
     own first D ± 1); a pick is right when the learner recalls it (minus a 3 % slip: a misclick still strengthens the memory, the
     model grades it Again) or, when not, by a guess (uniform 1/k, or «partial knowledge» 1/(k−1)); a lucky guess is a failed
     retrieval followed by feedback, so the TRUE memory takes the Again path. Diagnostics: m 1 with no slip (a perfectly specified
     learner) and m 1 with no guessing at all (what the correction costs when it is not needed). Scheduling is the game's:
     Repaso of cards below RET 0.85 (size 6..15 by due pile), new items 12·f by due load, a 25-min check, then battles (4 options),
     listening (3, audio) and fishing (2) on random known items. Only the FSRS grade differs between arms.
     Arms: old (Good on every right pick) · fx177e (posterior-mean expectation over {Good, Again}) · collapseR (the same mixture
     collapsed to match its recall curve at RET) · thrHard (Good if q ≥ 0.9, else Hard).
   3 Honesty grid: the new card is never above plain Good; misses / helped / no-option production are untouched; kill switch = old.
   4 Save compatibility: an old save loads, st.g177e is added with defaults, nothing else changes, cards keep their schema.
   5 Hook end-to-end: fx120_rt.js + fx164c's fx120 edits + fx177e's anchors run in a vm with stubs; old / new / switched-off. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const C = require('./fx177e_rt.js');
const { review, Rof } = require('./fx164c_sim.js');
const DAY = 864e5, W = [0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
const QUIET = process.argv.includes('--quiet'), NSEED = +(process.argv.find(a => /^\d+$/.test(a)) || 20);
let pass = 0, fail = 0; const out = [];
const check = (n, c, info) => { if (c) pass++; else fail++; out.push((c ? 'ok   ' : 'FAIL ') + n + (info ? '  :: ' + info : '')); };
const log = s => { out.push(s); };

/* ---------- 1 parity ---------- */
const src120 = fs.readFileSync(path.join(__dirname, 'fx120_rt.js'), 'utf8');
check('1 FSRS weights equal fx120', src120.includes('const W=[' + W.join(',') + '];'));
{ const a = src120.slice(src120.indexOf('function review(c,g,now){'), src120.indexOf('const FS=')).replace(/\s+/g, '');
  const b = review.toString().replace(/\s+/g, ''); check('1 review() body equals fx120', a.startsWith(b), a.slice(0, 60)); }

/* ---------- 2 simulation ---------- */
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const Rm = (c, now) => c && c.S ? Rof((now - c.t) / DAY, c.S) : .5;
const MODES = {
  old: (c0, ok, now) => review(c0, ok ? 3 : 1, now),
  fx177e: (c0, ok, now, k, kind) => (ok && C.grade(c0, 3, now, kind, k, review)) || review(c0, ok ? 3 : 1, now),
  /* rejected alternatives, for comparison */
  collapseR: (c0, ok, now, k, kind) => (ok && C.grade(c0, 3, now, kind, k, review, { collapse: 'R' })) || review(c0, ok ? 3 : 1, now),
  thrHard: (c0, ok, now, k) => ok ? review(c0, C.post(Rm(c0, now), k) >= .9 ? 3 : 2, now) : review(c0, 1, now),
};
function tReview(T, retr, now, m) { const R = Rof((now - T.t) / DAY, T.S); let D = T.D, S;
  if (retr) S = T.S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(T.S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * m);
  else { S = Math.max(.1, Math.min(T.S, W[11] * Math.pow(D, -W[12]) * (Math.pow(T.S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)))); D = Math.min(10, D + 2 * W[6]); }
  D = W[7] * W[4] + (1 - W[7]) * D; return { S, D, t: now }; }
const repN = d => d <= 8 ? 6 : Math.min(15, 6 + Math.ceil((d - 8) / 2)), frac = d => d <= 20 ? 1 : Math.max(1 / 6, 1 - (d - 20) / 36);
function run(mode, o) {
  const r = rng(o.seed), m = o.m, slip = o.slip ?? .03, G = MODES[mode], RET = .85;
  const pg = k => o.guess === 'none' ? 0 : o.guess === 'partial' ? (k >= 3 ? 1 / (k - 1) : .6) : 1 / k;
  const items = []; let nNew = 0;
  const L = { rev: 0, rep: 0, repRt: 0, repOk: 0, e2: 0, bias: 0, nP: 0, brier: 0, brierT: 0, overDays: 0, newTot: 0, picks: 0, okPicks: 0 };
  function ans(it, now, k, kind, src) {
    const rm = Rm(it.M, now), rt = Rof((now - it.T.t) / DAY, it.T.S), retr = r() < rt, ok = retr ? r() >= slip : r() < pg(k);
    L.nP++; L.e2 += (rm - rt) ** 2; L.bias += rm - rt; const y = ok ? 1 : 0;
    L.brier += (rm + (1 - rm) / k - y) ** 2; L.brierT += (rt + (1 - rt) / k - y) ** 2;   /* brierT: the floor (true R) */
    if (src === 'rep') { L.rep++; L.repRt += rt; if (ok) L.repOk++; }
    L.rev++; L.picks++; if (ok) L.okPicks++;
    it.M = G(it.M, ok, now, k, kind); it.T = tReview(it.T, retr, now, m); return ok; }
  const pick = arr => arr[Math.floor(r() * arr.length)];
  for (let day = 0; day < 30; day++) {
    const d0 = Date.UTC(2027, 0, 1) + day * DAY; let now = d0 + 9 * 3600e3;
    const due = () => items.filter(it => Rm(it.M, now) < RET).sort((a, b) => Rm(a.M, now) - Rm(b.M, now));
    const dl = due(), take = Math.min(dl.length, repN(dl.length));
    for (let i = 0; i < take; i++) { ans(dl[i], now, 3, 'cold', 'rep'); now += 20e3; }
    const cap = Math.round(12 * frac(due().length)), fresh = [];
    for (let i = 0; i < cap && nNew < 600; i++) {
      const it = { id: nNew++, day, T: null, M: null, claim: -1, real: -1 };
      /* first sight (Brújula: «recent»): Hard, or Again then requeued until right — identical in every arm */
      let ok; do { ok = r() >= slip; it.M = review(it.M, ok ? 2 : 1, now); now += 15e3; } while (!ok);
      /* true memory: starts where the model starts (S of a first Hard, the model's D ± 1 per item), then grows by m */
      it.T = { S: W[1] * m, D: Math.max(1, Math.min(10, it.M.D + (r() - .5) * (o.dSpread ?? 2))), t: now };
      items.push(it); fresh.push(it); L.newTot++; }
    now += 25 * 60e3; fresh.forEach(it => { ans(it, now, 3, 'cold', 'chk'); now += 15e3; });
    now = d0 + 18 * 3600e3;
    if (items.length) { for (let i = 0; i < 12; i++) { ans(pick(items), now, 4, 'cold', 'bat'); now += 30e3; }
      for (let i = 0; i < 8; i++) { ans(pick(items), now, 3, 'audio', 'ear'); now += 30e3; }
      for (let i = 0; i < 4; i++) { ans(pick(items), now, 2, 'cold', 'fish'); now += 30e3; } }
    now = d0 + 23 * 3600e3;
    items.forEach(it => { if (it.claim < 0 && it.M.S >= 7) it.claim = day; if (it.real < 0 && it.T.S >= 7) it.real = day; if (it.M.S >= 7 && it.T.S < 7) L.overDays++; });
  }
  const now = Date.UTC(2027, 0, 30, 23);
  const claimed = items.filter(it => it.M.S >= 7).length, real = items.filter(it => it.T.S >= 7).length;
  const over = items.filter(it => it.M.S >= 7 && it.T.S < 7).length, under = items.filter(it => it.T.S >= 7 && it.M.S < 7).length;
  const knowM = items.filter(it => Rm(it.M, now) >= RET).length, knowT = items.filter(it => Rof((now - it.T.t) / DAY, it.T.S) >= RET).length;
  const early = items.filter(it => it.day < 10), reached = early.filter(it => it.real >= 0);
  const both = items.filter(it => it.claim >= 0), premature = both.filter(it => it.real < 0 || it.claim < it.real).length;
  const endBias = items.reduce((a, it) => a + Rm(it.M, now) - Rof((now - it.T.t) / DAY, it.T.S), 0) / Math.max(1, items.length);
  return { cntErr: claimed - real, miscls: over + under, rmse: Math.sqrt(L.e2 / L.nP), bias: L.bias / L.nP, brier: L.brier / L.nP, brierT: L.brierT / L.nP, retRep: L.repRt / Math.max(1, L.rep),
    repAcc: L.repOk / Math.max(1, L.rep), repPerDay: L.rep / 30, rev: L.rev, newTot: L.newTot, claimed, real, over, under, knowM, knowT, endBias,
    revPerLearned: L.rev / Math.max(1, real), ttm: reached.length ? reached.reduce((a, it) => a + it.real - it.day, 0) / reached.length : 99,
    reachFrac: reached.length / Math.max(1, early.length), premature, overDays: L.overDays / 30, pickAcc: L.okPicks / L.picks };
}
const SCEN = [];[.7, 1, 1.3].forEach(m => ['uniform', 'partial'].forEach(g => SCEN.push({ m, guess: g })));
const DIAG = [{ m: 1, guess: 'uniform', slip: 0, diag: 1 }, { m: 1, guess: 'none', slip: 0, diag: 1 }];   /* perfectly specified learner; and no guessing at all */
const KEYS = ['cntErr', 'miscls', 'rmse','bias', 'brier', 'brierT', 'retRep', 'repAcc', 'repPerDay', 'rev', 'newTot', 'claimed', 'real', 'over', 'under', 'premature', 'overDays', 'knowM', 'knowT', 'endBias', 'revPerLearned', 'ttm', 'reachFrac', 'pickAcc'];
const RES = {};
for (const sc of SCEN.concat(DIAG)) { const tag = 'm' + sc.m + '/' + sc.guess + (sc.diag ? '/slip0' : ''); RES[tag] = {};
  for (const mode of Object.keys(MODES)) { const acc = {}; KEYS.forEach(k => acc[k] = 0);
    for (let s = 1; s <= NSEED; s++) { const x = run(mode, Object.assign({ seed: 977 + s * 7919 }, sc)); KEYS.forEach(k => acc[k] += x[k] / NSEED); }
    RES[tag][mode] = acc; } }
const f3 = v => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(3));
log('\n2 SIMULATION (' + NSEED + ' seeds x 6 scenarios, 30 days). Columns per arm.');
for (const tag of Object.keys(RES)) { log(' scenario ' + tag);
  for (const k of KEYS) log('   ' + k.padEnd(14) + Object.keys(MODES).map(md => (md + ' ' + f3(RES[tag][md][k])).padEnd(18)).join('')); }
const REAL = Object.keys(RES).filter(t => !/slip0/.test(t));
const avgOver = (md, k, abs) => REAL.reduce((a, t) => a + (abs ? Math.abs(RES[t][md][k]) : RES[t][md][k]), 0) / REAL.length;
log('\n MEAN over the 6 learner scenarios (old -> fx177e):');
KEYS.forEach(k => log('   ' + k.padEnd(14) + Object.keys(MODES).map(md => (md + ' ' + f3(avgOver(md, k))).padEnd(18)).join('')));
log('   |cntErr|      ' + Object.keys(MODES).map(md => (md + ' ' + f3(avgOver(md, 'cntErr', 1))).padEnd(18)).join(''));
log('   |retRep-.85|  ' + Object.keys(MODES).map(md => (md + ' ' + f3(REAL.reduce((a, t) => a + Math.abs(RES[t][md].retRep - .85), 0) / REAL.length)).padEnd(18)).join(''));
/* decision checks. Per scenario: honesty must improve everywhere and the fun / learning costs must stay small.
   Accuracy: better on average over the 6 scenarios, and better (or equal) for the perfectly specified learner. */
for (const t of REAL) { const o = RES[t].old, n = RES[t].fx177e;
  check('2 ' + t + ' over-claimed «S≥7» cards at day 30 fewer', n.over < o.over, f3(o.over) + ' -> ' + f3(n.over));
  check('2 ' + t + ' premature mastery claims fewer', n.premature < o.premature, f3(o.premature) + ' -> ' + f3(n.premature));
  check('2 ' + t + ' Brier (P(right) at each pick) not worse', n.brier <= o.brier + 5e-4, f3(o.brier) + ' -> ' + f3(n.brier));
  check('2 ' + t + ' RMSE of model R vs true R not worse by more than 0.003', n.rmse <= o.rmse + .003, f3(o.rmse) + ' -> ' + f3(n.rmse));
  check('2 ' + t + ' really learned items within 2 %', n.real >= o.real * .98, f3(o.real) + ' -> ' + f3(n.real));
  check('2 ' + t + ' new items cut by at most 3 %', n.newTot >= o.newTot * .97, f3(o.newTot) + ' -> ' + f3(n.newTot));
  check('2 ' + t + ' Repaso size up by at most 3 %', n.repPerDay <= o.repPerDay * 1.03, f3(o.repPerDay) + ' -> ' + f3(n.repPerDay));
  check('2 ' + t + ' reviews per really-learned item up by at most 2 %', n.revPerLearned <= o.revPerLearned * 1.02, f3(o.revPerLearned) + ' -> ' + f3(n.revPerLearned)); }
const mean = (md, k) => avgOver(md, k), A = (k, abs) => [avgOver('old', k, abs), avgOver('fx177e', k, abs)];
{ const [o1, n1] = A('rmse'); check('2 mean RMSE (model R vs true R) not worse by more than 0.002 (it is not lower: the fast learner m1.3 was already under-estimated)', n1 <= o1 + .002, o1.toFixed(4) + ' -> ' + n1.toFixed(4)); }
{ const [o1, n1] = A('brier'); check('2 mean Brier lower', n1 < o1, f3(o1) + ' -> ' + f3(n1)); }
{ const [o1, n1] = A('cntErr', 1); check('2 mean |claimed − real| «S≥7» count error lower', n1 < o1, f3(o1) + ' -> ' + f3(n1)); }
{ const [o1, n1] = A('miscls'); check('2 mean misclassified items (over + under) lower', n1 < o1, f3(o1) + ' -> ' + f3(n1)); }
{ const o = RES['m1/uniform/slip0'].old, n = RES['m1/uniform/slip0'].fx177e;
  check('2 perfectly specified learner: RMSE not worse', n.rmse <= o.rmse + 5e-4, f3(o.rmse) + ' -> ' + f3(n.rmse));
  check('2 perfectly specified learner: Brier lower', n.brier < o.brier, f3(o.brier) + ' -> ' + f3(n.brier));
  check('2 perfectly specified learner: count error and misclassification lower', Math.abs(n.cntErr) < Math.abs(o.cntErr) && n.miscls <= o.miscls, f3(o.cntErr) + '/' + f3(o.miscls) + ' -> ' + f3(n.cntErr) + '/' + f3(n.miscls)); }
{ const o = RES['m1/none/slip0'].old, n = RES['m1/none/slip0'].fx177e;
  check('2 no guessing at all (correction not needed): the cost stays small (RMSE +≤ 0.002, count error ≤ 10)', n.rmse <= o.rmse + .002 && Math.abs(n.cntErr) <= 10, f3(o.rmse) + ' -> ' + f3(n.rmse) + ', count ' + f3(o.cntErr) + ' -> ' + f3(n.cntErr)); }
for (const alt of ['collapseR', 'thrHard']) check('2 fx177e beats the rejected «' + alt + '» on mean misclassification and count error',
  mean('fx177e', 'miscls') < mean(alt, 'miscls') && avgOver('fx177e', 'cntErr', 1) < avgOver(alt, 'cntErr', 1), f3(mean(alt, 'miscls')) + '/' + f3(avgOver(alt, 'cntErr', 1)) + ' vs ' + f3(mean('fx177e', 'miscls')) + '/' + f3(avgOver('fx177e', 'cntErr', 1)));

/* ---------- 3 honesty grid ---------- */
{ let worse = 0, n = 0, untouched = 0, mono = 0, monoN = 0; const now = Date.UTC(2027, 3, 1);
  const cards = [null]; [.3, 1.4, 3.7, 10, 40, 200].forEach(S => [2, 5, 8].forEach(D => [0, .5, 1, 3, 10, 60].forEach(el => cards.push({ S, D, t: now - el * DAY, n: 3, l: 1 }))));
  for (const c0 of cards) { let prevS = -1;
    for (const k of [2, 3, 4, 5, 8]) for (const kind of ['cold', 'audio', 'context']) { const G = review(c0, 3, now), x = C.grade(c0, 3, now, kind, k, review) || G; n++;
      if (x.S > G.S + 1e-9 || x.D < G.D - 1e-9 || x.l !== G.l || x.n !== G.n || !['D', 'S', 't', 'n', 'l'].every(f => f in x)) worse++;
      if (kind === 'cold') { monoN++; if (x.S >= prevS - 1e-9) mono++; prevS = x.S; } }
    for (const [g, kind, k] of [[1, 'cold', 3], [2, 'help', 3], [2, 'recent', 3], [3, 'prod', 0], [3, 'prod', undefined]]) if (C.grade(c0, g, now, kind, k, review) === null) untouched++; }
  check('3 never above plain Good (S ≤ Good, D ≥ Good, same n / l, same fields) on ' + n + ' grid cases', worse === 0, worse + ' bad');
  check('3 more options = stronger evidence (S rises with k)', mono === monoN, mono + '/' + monoN);
  check('3 misses, helped, first-sight and no-option production keep their old grade', untouched === cards.length * 5, untouched + '/' + cards.length * 5);
  check('3 kill switch (o.off) returns null = old grade', C.grade(null, 3, now, 'cold', 3, review, { off: 1 }) === null);
  const g3 = C.grade(null, 3, now, 'cold', 3, review);
  check('3 lucky-guess case: a first cold right pick from 3 no longer gets S = 3.71 d', g3.S < 3.7145 && g3.S > .48, 'S ' + g3.S + ' (q ' + g3.q + ')');
  const due = { S: 10, D: 5, t: now - 10 * DAY * 1.637 / 1.637, n: 4, l: 0 }, gd = C.grade(due, 3, now, 'cold', 3, review), Gd = review(due, 3, now);
  check('3 a card answered at its due point keeps nearly all of Good (≥ 85 % of S)', gd.S >= .85 * Gd.S, gd.S + ' vs ' + Gd.S);
  check('3 posterior formula R/(R+(1−R)/k)', Math.abs(C.post(.5, 3) - .75) < 1e-12 && Math.abs(C.post(.85, 3) - .85 / (.85 + .05)) < 1e-12 && C.post(.2, 1) === 1);
  check('3 prod picks with options are guess-corrected (picking is never production)', C.grade(null, 3, now, 'prod', 3, review) !== null);
  check('3 production on a recognition key gets its own card', C.key('abc', 'prod', 0) === 'pr:abc' && C.key('p|x', 'prod', 0) === 'p|x' && C.key('cpa:x', 'prod', 0) === 'cpa:x' && C.key('abc', 'cold', 3) === 'abc' && C.key('t:x', 'prod', 3) === 't:x' && C.key(null, 'prod', 0) === null);
  const rt = fs.readFileSync(path.join(__dirname, 'fx177e_rt.js'), 'utf8');
  check('3 runtime has no chance and no network', !/Math\.random/.test(rt) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(rt));
}

/* ---------- 4 + 5: page runtime in a vm ---------- */
const rt177 = fs.readFileSync(path.join(__dirname, 'fx177e_rt.js'), 'utf8');
const { EDITS: E164 } = require('./fx164c.js'), { patch, EDITS: E177 } = require('./fx177e.js');
let code120 = src120, code164 = null; let n164 = 0;
for (const [a, b, n] of E164) if (code120.includes(a)) { code120 = code120.split(a).join(b); n164++; }
check('5 fx164c edits that target fx120 applied (4)', n164 === 4, n164); code164 = code120;
for (const [a, b] of E177) { const k = code120.split(a).length - 1; check('5 fx177e anchor found once in fx120+fx164c: ' + a.slice(0, 40), k === 1, k); code120 = code120.split(a).join(b); }
function page(save, withRt) {
  const ev = [], ctx = { st: save, console, Date, Math, JSON, Object, String, Number, Array, Set, RegExp, setTimeout: () => 0, save() {}, toast() {}, updHud() {}, IBY: {}, makeQ: () => null };
  ctx.HZbr90 = { ans: (id, L, ok, kind) => kind || 'cold', state: () => ({ it: {}, fs: {} }), lvOf: () => 1 };
  vm.createContext(ctx); ctx.window = ctx;
  vm.runInContext('window.HZret164=()=>.85;', ctx);
  vm.runInContext(code120, ctx); vm.runInContext('HZbus.on("answer",e=>__ev.push(e))', Object.assign(ctx, { __ev: ev }));
  if (withRt) vm.runInContext(rt177, ctx);
  return { ctx, ev, ans: (...a) => vm.runInContext('HZbr90.ans(' + a.map(x => JSON.stringify(x)).join(',') + ')', ctx) };
}
const T0 = Date.UTC(2027, 0, 1), oldSave = () => ({ cash: 40, seen: { x1: { r: 2 } }, fs120: { a: { D: 5, S: 2.5, t: T0 - 3 * DAY, n: 2, l: 0 }, 'p|q': { D: 4, S: 9, t: T0 - DAY, n: 5, l: 0 }, s1: { D: 5, S: .4, t: T0 - 9e8, n: 1, l: 0, seed: 1 } }, kc121: 1, kc120: {}, ab120: {}, mem: {} });
{ /* 4 save compatibility */
  const s0 = oldSave(), before = JSON.stringify(s0), P = page(s0, true), st = P.ctx.st;
  check('4 old save loads: st.g177e added with defaults', st.g177e && st.g177e.v === 1 && st.g177e.n === 0 && !st.g177e.off);
  const copy = JSON.parse(JSON.stringify(st)); delete copy.g177e;
  check('4 nothing else in the save changed at load', JSON.stringify(copy) === before);
  const s1 = oldSave(); s1.g177e = { v: 1, n: 7, good: 3, soft: 4, pr: 0, since: 1 }; const P1 = page(s1, true);
  check('4 a save that already has st.g177e keeps it', P1.ctx.st.g177e.n === 7 && P1.ctx.st.g177e.soft === 4);
  P.ans('m:s1', 1, true, 'cold', 3);
  const c = st.fs120.s1; check('4 an old seeded card is graded and keeps exactly the card schema D,S,t,n,l (no new card fields)', c && Object.keys(c).sort().join() === 'D,S,l,n,t' && c.S > 0, JSON.stringify(c));
  check('4 a saved card round-trips through JSON', JSON.stringify(JSON.parse(JSON.stringify(st))) === JSON.stringify(st));
}
{ /* 5 old vs new vs switched off, same calls */
  const calls = [['m:newA', 1, true, 'cold', 3], ['m:a', 1, true, 'cold', 3], ['m:a', 1, false, 'cold', 3], ['m:b', 1, true, 'help', 3], ['p:q', 1, true, 'prod', 0],
                 ['t:Hola', 1, true, 'audio', 3], ['m:zz', 1, true, 'prod', 0], ['cp:c1', 1, true, 'recent', 3], ['s:x', 1, true, 'cold', 2]];
  const Po = page(oldSave(), false), Pn = page(oldSave(), true), Pf = page(Object.assign(oldSave(), { g177e: { v: 1, n: 0, off: 1 } }), true);
  const fixT = P => { const t0 = Date.UTC(2027, 0, 1); let i = 0; P.ctx.Date = class extends Date { static now() { return t0 + (i++) * 1000; } }; };
  [Po, Pn, Pf].forEach(fixT);
  for (const c of calls) { Po.ans(...c); Pn.ans(...c); Pf.ans(...c); }
  const O = Po.ctx.st.fs120, N = Pn.ctx.st.fs120, F = Pf.ctx.st.fs120;
  check('5 switched off (st.g177e.off) = old grade exactly', JSON.stringify(O) === JSON.stringify(F), JSON.stringify(O).slice(0,400)+' VS '+JSON.stringify(F).slice(0,400));
  check('5 new card, cold right from 3: S below the old 3.71', N.newA.S < O.newA.S, O.newA.S + ' -> ' + N.newA.S);
  check('5 miss after it: Again path still applies (S below the right-answer S)', N.a.S <= O.a.S + 1e-9);
  check('5 helped answer: identical to old', JSON.stringify(N.b) === JSON.stringify(O.b));
  check('5 said-aloud production on its own card: identical to old', JSON.stringify(N['p|q']) === JSON.stringify(O['p|q']));
  check('5 listening pick (t:, audio) is guess-corrected', N['t:Hola'].S < O['t:Hola'].S, O['t:Hola'].S + ' -> ' + N['t:Hola'].S);
  check('5 production on a recognition id goes to its own «pr:» card; the recognition card is not touched', N['pr:zz'] && !N.zz && O.zz && !O['pr:zz']);
  check('5 first-sight («recent») Campaña answer identical to old', JSON.stringify(N['cp:c1']) === JSON.stringify(O['cp:c1']));
  const e = Pn.ev.find(x => x.id === 'm:zz'); check('5 the bus event carries the card key that was graded', e && e.key === 'pr:zz', e && e.key);
  check('5 counters: one grade per answered pick', Pn.ctx.st.g177e.n === 3 && Pn.ctx.st.g177e.pr === 1, JSON.stringify(Pn.ctx.st.g177e));
  check('5 every answer still emits exactly one bus event', Pn.ev.length === calls.length && Po.ev.length === calls.length);
}
{ /* step: patch on a synthetic page, refuse twice */
  const page0 = '<html><head></head><body><script>' + code164 + '</script></body></html>';
  let p1 = null, err = null; try { p1 = patch(page0, rt177); } catch (e) { err = e.message; }
  check('step patch applies on a page with the fx120+fx164c hook', !!p1 && p1.includes('<script id="fx177e_rt">') && p1.includes('<meta name="fx177e" content="applied">'), err);
  let twice = false; try { patch(p1, rt177); } catch (e) { twice = /already applied/.test(e.message); } check('step refuses to apply twice', twice);
}
/* ---------- 6 live (optional): node tools/fx177e_test.js [seeds] <page.html> [port=9444] — one short headless Edge check ---------- */
async function live(file, port) {
  const s = fs.readFileSync(file, 'utf8');
  check('6 page has the fx177e mark, runtime and both hook edits', s.includes('<meta name="fx177e" content="applied">') && s.includes('<script id="fx177e_rt">') && E177.every(([, b]) => s.includes(b)));
  const { launch, sleep } = require('./cdp150.js'); const Cd = await launch(port);
  const READY = 'document.readyState==="complete"&&!!(window.HZ120ok&&window.HZ177e&&window.HZbr90&&document.getElementById("view"))';
  try {
    await Cd.load(file, {}, { ready: READY }); await sleep(1500);
    const L = await Cd.ev(`(()=>{const ev=[];HZbus.on("answer",e=>ev.push(e));const ids=Object.keys(IBY).filter(id=>!(st.fs120||{})[id]&&IBY[id].kind==="m").slice(0,4);
      const M=HZbr90.state();M.fs=M.fs||{};ids.forEach(id=>M.fs["m:"+id]=Date.now()-2*864e5);document.body.classList.remove("hz-showen");
      const g0=JSON.parse(JSON.stringify(st.g177e||null));
      const r1=HZbr90.ans("m:"+ids[0],1,true,"cold",3),c1=st.fs120[ids[0]];
      st.g177e.off=1;const r2=HZbr90.ans("m:"+ids[1],1,true,"cold",3),c2=st.fs120[ids[1]];delete st.g177e.off;
      HZbr90.ans("m:"+ids[2],1,true,"prod",0);const pr=!!st.fs120["pr:"+ids[2]],rec=!!st.fs120[ids[2]];
      const e1=ev.find(e=>e.id==="m:"+ids[0]),e3=ev.find(e=>e.id==="m:"+ids[2]);return {id0:ids[0],id2:ids[2],g0,r1,c1,r2,c2,pr,rec,e1k:e1&&e1.key,e3k:e3&&e3.key,evn:ev.length,g:st.g177e}})()`);
    const excN = (Cd.exc || []).length;
    check('6 the save carries st.g177e (additive, v 1)', L.g0 && L.g0.v === 1, JSON.stringify(L.g0));
    check('6 a cold right pick from 3 on a fresh card is guess-weighed (S below 3.71, card schema unchanged)', L.c1 && L.c1.S < 3.7145 && L.c1.S > .48 && Object.keys(L.c1).sort().join() === 'D,S,l,n,t', JSON.stringify(L.c1) + ' kind ' + L.r1);
    check('6 kill switch st.g177e.off gives the old Good (S 3.7145)', L.c2 && L.c2.S === 3.7145, JSON.stringify(L.c2));
    check('6 production on a lesson id gets its own «pr:» card', L.pr && !L.rec);
    check('6 one bus event per answer, carrying the graded key', L.evn === 3 && L.e1k === L.id0 && L.e3k === 'pr:' + L.id2, JSON.stringify({ evn: L.evn, k1: L.e1k, k3: L.e3k }));
    await sleep(800); const exc = (Cd.exc || []).slice(0);
    check('6 no page exceptions (load + check)', !exc.length, excN + ' at check time; ' + JSON.stringify(exc.slice(0, 3)).slice(0, 300));
  } finally { Cd.close(); }
}
(async () => {
  const pageArg = process.argv.find(a => /\.html$/i.test(a)), nums = process.argv.slice(2).filter(a => /^\d+$/.test(a));
  if (pageArg) { try { await live(path.resolve(pageArg), +(nums[1] || 9444)); } catch (e) { check('6 live check ran', false, e.message); } }
  const summary = 'fx177e_test: ' + pass + ' ok, ' + fail + ' failed';
  if (QUIET) out.filter(l => /^FAIL|^ok   6/.test(l)).forEach(l => console.log(l)); else out.forEach(l => console.log(l));
  console.log(summary); process.exit(fail ? 1 : 0);
})();
