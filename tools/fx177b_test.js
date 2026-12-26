/* fx177b test. Usage: node tools/fx177b_test.js [page.html] [--browser] [--seeds=N] [--json=out.json]
   Pure node, in this order:
   R  FSRS-6 against an independent line-by-line transcription of py-fsrs 6 (scheduler.py), integer-day timestamps
   S  30-day learner simulation (ground truth NOT an FSRS curve: per-item exponential forgetting, item difficulty spread,
      a spacing gain that grows with how hard the recall was and is ~0 for massed repeats, guessing on 2- and 3-option picks),
      three learner profiles x N seeds, four arms with the same player behaviour (Repaso first, then La escalera's «Repaso de hoy»):
        A old      Repaso = FSRS-4.5, La escalera = its own half-life ladder (what ships now)
        B unify45  both queues read FSRS-4.5 (the unification alone)
        C new      both queues read FSRS-6, per-player weights once the log allows (fx177b)
        D new0     both queues read FSRS-6 with the default weights only (the fit's share)
      Every model is also run as an observer in every arm, so prediction quality is compared on the same answers.
   H  honesty: massed same-day rights, same-day misses and lapses, a pure guesser, the fit never predicts more right answers than
      were given, help answers never scored, luck never touches a card
   C  save compatibility and wiring in a sandbox (old save loads, nothing lost, kill switch, log trimming)
   P  the patch on [page.html] (if given): anchors once each, refuses twice, patched scripts parse
   B  (--browser, port 9441) one short check on the patched copy: an answer goes through FSRS-6, the log, La escalera's Repaso */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ARGS = process.argv.slice(2), PAGE = ARGS.find(a => !a.startsWith('--'));
const opt = k => { const a = ARGS.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : null };
const SEEDS = +(opt('seeds') || 6), BROWSER = ARGS.includes('--browser');
const RT = fs.readFileSync(path.join(__dirname, 'fx177b_rt.js'), 'utf8');
const core = (() => { const m = { exports: {} }; new Function('module', 'window', RT)(m, undefined); return m.exports })();
let fails = 0; const results = [];
function check(name, ok, info) { results.push({ name, ok: !!ok, info }); if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')) }
const DAY = 864e5, MIN = 6e4, cl = (x, a, b) => Math.max(a, Math.min(b, x));

/* ============ R: FSRS-6 reference transcription (py-fsrs 6 scheduler.py, integer days, review order: S from the old D) ============ */
function refReview(p, c, g, now) {
  const DEC = -p[20], FAC = Math.pow(.9, 1 / DEC) - 1, Rr = (t, S) => Math.pow(1 + FAC * t / S, DEC);
  const iD = (r) => p[4] - Math.exp(p[5] * (r - 1)) + 1, clampD = d => Math.min(10, Math.max(1, d)), clampS = s => Math.max(.001, s);
  if (!c) return { S: clampS(p[g - 1]), D: clampD(iD(g)), t: now };
  const days = Math.floor((now - c.t) / DAY);
  const nd = () => { const dd = -(p[6] * (g - 3)); const a2 = c.D + (10 - c.D) * dd / 9; return clampD(p[7] * iD(4) + (1 - p[7]) * a2) };
  let S;
  if (days < 1) { let inc = Math.exp(p[17] * (g - 3 + p[18])) * Math.pow(c.S, -p[19]); if (g >= 2) inc = Math.max(inc, 1); S = clampS(c.S * inc) }
  else { const r = Rr(days, c.S);
    if (g === 1) { const lt = p[11] * Math.pow(c.D, -p[12]) * (Math.pow(c.S + 1, p[13]) - 1) * Math.exp((1 - r) * p[14]); S = clampS(Math.min(lt, c.S / Math.exp(p[17] * p[18]))) }
    else { const hp = g === 2 ? p[15] : 1, eb = g === 4 ? p[16] : 1; S = clampS(c.S * (1 + Math.exp(p[8]) * (11 - c.D) * Math.pow(c.S, -p[9]) * (Math.exp((1 - r) * p[10]) - 1) * hp * eb)) } }
  return { S, D: nd(), t: now };
}
(function refTests() {
  const M = core.model(null), W = core.W6; let worst = 0, n = 0; let s = 7;
  const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 };
  for (let k = 0; k < 300; k++) { let a = null, b = null, t = Date.UTC(2027, 0, 1);
    for (let j = 0; j < 12; j++) { const g = 1 + Math.floor(r() * 4); t += Math.floor(r() * 4) === 0 ? 0 : Math.floor(r() * 30) * DAY;
      b = refReview(W, a && { S: a.S, D: a.D, t: a.t }, g, t); a = M.review(a, g, t); n++;
      worst = Math.max(worst, Math.abs(a.S - b.S) / Math.max(.05, b.S), Math.abs(a.D - b.D)) } }
  check('R1 FSRS-6 matches the py-fsrs 6 transcription step by step on 3600 random reviews (S rel. error, D abs. error < 1e-3; the game stores S to 4 and D to 3 decimals)', worst < 1e-3, { worst: +worst.toExponential(2), n });
  check('R2 R(S days) = 0.9 and ivl(S, 0.9) = S (S keeps its meaning: days to 90 %)', Math.abs(M.R(7, 7) - .9) < 1e-9 && Math.abs(M.ivl(7, .9) - 7) < 1e-9);
  const c1 = M.review(null, 3, 0);
  check('R3 a new card answered Good starts at S = w2 = 2.3065 d, D = w4 - e^(2 w5) + 1', Math.abs(c1.S - 2.3065) < 1e-4 && Math.abs(c1.D - (W[4] - Math.exp(2 * W[5]) + 1)) < 1e-3, c1);
  check('R4 the decay is a weight: w20 = 0.1542 by default (FSRS-4.5 fixed it at 0.5)', Math.abs(M.DEC + .1542) < 1e-9);
})();

/* ============ the old models (copied from the page) ============ */
const W45 = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const FA = 19 / 81, DE = -0.5, R45 = (t, S) => S > 0 ? Math.pow(1 + FA * Math.max(0, t) / S, DE) : 0;
function rev45(c, g, now) { g = cl(g | 0, 1, 4); const W = W45;
  if (!c || !c.S) return { D: +cl(W[4] - (g - 3) * W[5], 1, 10).toFixed(3), S: W[g - 1], t: now, n: 1, l: g === 1 ? 1 : 0 };
  const R = R45((now - c.t) / DAY, c.S); let D = c.D - W[6] * (g - 3); D = cl(W[7] * W[4] + (1 - W[7]) * D, 1, 10); let S;
  if (g === 1) { S = W[11] * Math.pow(D, -W[12]) * (Math.pow(c.S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)); S = cl(S, .1, c.S) }
  else { const hp = g === 2 ? W[15] : 1, eb = g === 4 ? W[16] : 1; S = c.S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(c.S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * hp * eb) }
  return { D: +D.toFixed(3), S: +Math.min(36500, S).toFixed(4), t: now, n: (c.n || 0) + 1, l: (c.l || 0) + (g === 1 ? 1 : 0) } }
/* fx169f's escalera half-life + Babbel ladder (rubric v2 numbers) */
const ST = [1, 1, 4, 7, 14, 60, 180];
const ymd = t => new Date(t).toISOString().slice(0, 10);
function hlrAns(rec, t, ok, k) { const td = ymd(t);
  const recent = (t - rec.f < 12e5) || (rec.la && t - rec.la < 12e4); if (recent && (k === 'cold' || k === 'audio' || k === 'prod')) k = 'recent';
  const stg = k === 'cold' || k === 'audio' || k === 'prod';
  if (ok && stg) { rec.h = Math.min(rec.h * 2.5, 365); const since = t - (rec.tm || 0), need = (ST[rec.s] || 1) * DAY * .8;
    if (rec.s === 0) { rec.s = 1; rec.tm = t; rec.d1 = td } else if (rec.s === 1) { if (td !== rec.d1 && since >= 20 * 36e5) { rec.s = 2; rec.tm = t } } else if (rec.s < 6 && since >= need) { rec.s++; rec.tm = t }
    rec.nx = rec.tm + (ST[rec.s] || 1) * DAY }
  else if (!ok) { rec.h = Math.max(rec.h / 2, .5); rec.nx = t + DAY }
  if (!rec.nx) rec.nx = t + DAY; rec.tl = t; rec.la = t }
const pHLR = (rec, t) => (!rec || !rec.tl) ? 1 : Math.pow(2, -(t - rec.tl) / DAY / Math.max(.5, rec.h || 1));
const repN164 = d => d <= 8 ? 6 : Math.min(15, 6 + Math.ceil((d - 8) / 2));

/* ============ S: the learner simulation ============ */
/* tau0 = days for recall to fall to 1/e after a line is shown and asked twice: recall one day later about 72 % (typical), 43 % (forgetter),
   85 % (strong), 14 % (struggling: a stress case where every scheduler is buried in backlog) */
const PROF = { typical: { tau0: 3, A: 4 }, forgetter: { tau0: 1.2, A: 2.5 }, strong: { tau0: 6, A: 6 }, struggling: { tau0: .5, A: 2.5 } };
const TAU_M = 7 / Math.log(1 / .8);   /* true mastery: still >= 80 % recall after a week without practice */
function hash(a, b, c) { let h = (a * 2654435761) ^ (b * 40503) ^ (c * 2246822519); h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296 }
function gauss(u1, u2) { return Math.sqrt(-2 * Math.log(Math.max(1e-12, u1))) * Math.cos(2 * Math.PI * u2) }
function simulate(profName, seed, arm, o = {}) {
  const P = PROF[profName], DAYS = 30, NEW = 7, BUDGET = 24, guesser = !!o.guesser;
  const items = []; let draws = 0;
  const M0 = core.model(null); let Mf = core.model(null); let wf = null;
  const log = [], KL = new Map();
  const ev = { A: [], B: [], C: [], D: [] };   /* [predicted p(ok) by model, observed, true p(ok)] at graded memory answers; A=4.5 B=HLR C=FSRS-6 fitted D=FSRS-6 default */
  const stat = { revAns: 0, introAns: 0, dbl: 0, retTrue: [], disagree: 0, qdays: 0, fits: [] };
  const t0 = Date.UTC(2027, 0, 1, 0, 0);
  const tp = (it, t) => it.last == null ? 0 : Math.exp(-(t - it.last) / DAY / it.tau);
  function answer(it, t, kind, opts) {
    /* kind relabel as Brújula does (first sight < 20 min, or the same item < 2 min ago -> recent) */
    if ((kind === 'cold' || kind === 'audio') && ((t - it.first < 12e5) || (it.la && t - it.la < 12e4))) kind = 'recent';
    it.la = t;
    const ptrue = guesser ? 0 : tp(it, t), u = hash(seed * 7 + 1, it.i, it.n++), retrieved = u < ptrue;
    const g0 = opts >= 2 ? 1 / opts : 0, okGuess = !retrieved && hash(seed * 7 + 2, it.i, it.n) < g0, ok = retrieved || okGuess;
    /* truth update */
    if (!guesser) { if (retrieved) it.tau = it.tau * (1 + P.A * Math.exp(-it.b) * Math.pow(1 - ptrue, .9) * Math.pow(it.tau, -.15));
      else it.tau = Math.max(it.tau0, it.tau * .5);
      it.last = t; if (it.tau >= TAU_M && it.mastT == null) it.mastT = (t - it.intro) / DAY }
    /* predictions before the update (graded memory answers on known cards) */
    if (kind !== 'help' && it.c45) { const pt = g0 + (1 - g0) * ptrue, el = (t - it.c45.t) / DAY;
      ev.A.push([core.pc(R45((t - it.c45.t) / DAY, it.c45.S), opts), ok ? 1 : 0, pt, el, (t - t0) / DAY]);
      ev.B.push([core.pc(pHLR(it.hl, t), opts), ok ? 1 : 0, pt, el, (t - t0) / DAY]);
      ev.C.push([core.pc(Mf.R((t - it.cF.t) / DAY, it.cF.S), opts), ok ? 1 : 0, pt, el, (t - t0) / DAY]);
      ev.D.push([core.pc(M0.R((t - it.c6.t) / DAY, it.c6.S), opts), ok ? 1 : 0, pt, el, (t - t0) / DAY]);
      if (kind === 'cold' || kind === 'prod') stat.retTrue.push(ptrue) }
    const g = !ok ? 1 : (kind === 'help' || kind === 'recent') ? 2 : 3;
    const pre = it.cF; it.c45 = rev45(it.c45, g, t); it.c6 = M0.review(it.c6, g, t); it.cF = Mf.review(it.cF, g, t);
    hlrAns(it.hl, t, ok, kind);
    let ki = KL.get(it.i); const e = [0, Math.round(t / MIN), g, kind === 'prod' ? 0 : Math.max(2, opts), kind === 'help' ? 2 : kind === 'recent' ? 1 : 0];
    if (ki == null) { ki = KL.size; KL.set(it.i, ki); e.push(0) } e[0] = ki; log.push(e);
    return ok }
  const Rcur = (it, t) => arm === 'A' || arm === 'B' ? R45((t - it.c45.t) / DAY, it.c45.S) : arm === 'D' ? M0.R((t - it.c6.t) / DAY, it.c6.S) : Mf.R((t - it.cF.t) / DAY, it.cF.S);
  const RET = .85, RET2 = arm === 'E' ? .9 : RET;   /* E: La escalera's list uses a higher target on the same card */
  const optsOf = (it, k) => { const u = hash(seed * 7 + 3, it.i, k); return u < .1 ? 0 : u < .2 ? 2 : 3 };
  for (let d = 0; d < DAYS; d++) {
    if (d > 0 && hash(seed, 99, d) < .15) continue;   /* some days off */
    let t = t0 + d * DAY + 18 * 36e5 + Math.round((hash(seed, 98, d) - .5) * 4 * 36e5);
    /* new items: fx164c's cap (12 a day, shrinking once more than 20 lesson items are due, by the arm's own due count), at most 7 a session */
    const due0 = items.filter(it => it.c45 && (arm === 'F' ? R45((t - it.c45.t) / DAY, it.c45.S) : Rcur(it, t)) < RET).length, nNew = Math.min(NEW, Math.round(12 * (due0 <= 20 ? 1 : Math.max(1 / 6, 1 - (due0 - 20) / 36))));
    for (let j = 0; j < nNew; j++) { const i = items.length, b = .6 * gauss(hash(seed, 1, i), hash(seed, 2, i));
      const it = { i, b, tau0: P.tau0 * Math.exp(-b), tau: P.tau0 * Math.exp(-b), last: t, intro: t, first: t, n: 0, la: 0, c45: null, c6: null, cF: null, hl: { f: t, la: 0, s: 0, tm: 0, h: 1, tl: 0 }, mastT: null };
      items.push(it); t += 30e3; answer(it, t, 'cold', 3); stat.introAns++; t += 40e3 }
    for (const it of items.slice(-nNew)) { t += 20e3; answer(it, t, 'cold', 3); stat.introAns++ }
    t += 5 * MIN;
    /* Repaso (dueAll49 core): due items lowest recall first, repN164 of them; fewer than 4 due -> topped up to 6 */
    const known = items.filter(it => it.c45 && t - it.intro > 3 * 36e5);
    const due1 = known.filter(it => Rcur(it, t) < RET).sort((a, b) => Rcur(a, t) - Rcur(b, t));
    /* how often the two old views disagree on «due» (A only, before playing) */
    if (arm === 'A') { stat.qdays++; known.forEach(it => { const a = R45((t - it.c45.t) / DAY, it.c45.S) < RET, b = it.hl.tl && it.hl.nx <= t; if (a !== !!b) stat.disagree++ }) }
    let q1 = due1.slice(0, repN164(due1.length));
    if (q1.length < 4) { const rest = known.filter(x => !q1.includes(x)).sort((a, b) => Rcur(a, t) - Rcur(b, t)); while (q1.length < 6 && rest.length) q1.push(rest.shift()) }
    q1 = q1.slice(0, BUDGET);
    const today = new Set(), miss = [];
    for (const it of q1) { t += 20e3; const k = optsOf(it, d * 2); const ok = answer(it, t, k === 0 ? 'prod' : (hash(seed, it.i, d * 5) < .05 ? 'help' : 'cold'), k); stat.revAns++; today.add(it.i); if (!ok) miss.push(it) }
    /* La escalera «Repaso de hoy»: up to 12, lowest p first, mixed to about 80 % predicted right */
    const left = BUDGET - q1.length;
    if (left > 0) { const pv = it => arm === 'A' ? pHLR(it.hl, t) : Rcur(it, t);
      const dueE = known.filter(it => arm === 'A' ? (it.hl.tl && it.hl.nx <= t) : Rcur(it, t) < RET2).sort((a, b) => pv(a) - pv(b));
      let pick = dueE.slice(0, 12); const rest = dueE.slice(12).reverse(), mean = a => a.reduce((s, x) => s + pv(x), 0) / Math.max(1, a.length);
      while (pick.length >= 2 && rest.length && mean(pick) < .8) { pick.splice(Math.floor(pick.length / 2), 1); pick.push(rest.shift()) }
      for (const it of pick.slice(0, left)) { t += 20e3; if (today.has(it.i)) stat.dbl++; const k = optsOf(it, d * 2 + 1); const ok = answer(it, t, k === 0 ? 'prod' : 'cold', k); stat.revAns++; today.add(it.i); if (!ok) miss.push(it) } }
    /* misses come back once at the end */
    t += 3 * MIN; for (const it of miss) { t += 20e3; answer(it, t, 'cold', 3); stat.revAns++ }
    /* per-player weights: the page fits once a day; the sim refits every 2nd day (same rule and data) */
    if (o.fitAll !== false && d >= 5 && d % 2 === 1) { const r = core.fit(log, {}); stat.fits.push({ d, ok: r.ok, why: r.why || '', n: r.n, val: r.val });
      if (r.ok) { wf = r.w; Mf = core.model(wf) } }
  }
  const tEnd = t0 + DAYS * DAY, t37 = t0 + 37 * DAY;
  const fin = items.map(it => ({ p30: tp(it, tEnd), p37: tp(it, t37), R45: R45((tEnd - it.c45.t) / DAY, it.c45.S), RH: pHLR(it.hl, tEnd), RF: Mf.R((tEnd - it.cF.t) / DAY, it.cF.S), R6: M0.R((tEnd - it.c6.t) / DAY, it.c6.S), mastT: it.mastT }));
  return { items: items.length, ev, stat, fin, wf };
}
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const median = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)] };
function predStats(E, all) { if (!all) E = E.filter(x => x[3] >= core.MINE); if (!E.length) return null; let ll = 0, se = 0; for (const [p, y, pt] of E) { const q = cl(p, 1e-4, 1 - 1e-4); ll -= y ? Math.log(q) : Math.log(1 - q); se += (p - pt) * (p - pt) }
  /* binned calibration RMSE (10 bins of predicted p) against observed */
  const bins = Array.from({ length: 10 }, () => [0, 0, 0]); for (const [p, y] of E) { const b = Math.min(9, Math.floor(p * 10)); bins[b][0] += p; bins[b][1] += y; bins[b][2]++ }
  let cs = 0, cn = 0; bins.forEach(([sp, sy, n]) => { if (n) { cs += n * Math.pow((sp - sy) / n, 2); cn += n } });
  return { n: E.length, logloss: +(ll / E.length).toFixed(4), rmseTrue: +Math.sqrt(se / E.length).toFixed(4), calRMSE: +Math.sqrt(cs / cn).toFixed(4), meanPred: +mean(E.map(x => x[0])).toFixed(3), meanObs: +mean(E.map(x => x[1])).toFixed(3) } }
function claims(fin, key) { let over = 0, under = 0, err = 0; fin.forEach(f => { const r = f[key]; if (r >= .85 && f.p30 < .6) over++; if (r < .5 && f.p30 > .85) under++; err += Math.abs(r - f.p30) }); return { over, under, maeR: +(err / Math.max(1, fin.length)).toFixed(3) } }
function outcome(runs) { const fin = runs.flatMap(r => r.fin), st = runs.map(r => r.stat);
  const mast = fin.filter(f => f.p37 >= .8).length, rev = st.reduce((s, x) => s + x.revAns, 0);
  const mt = fin.filter(f => f.mastT != null).map(f => f.mastT);
  return { items: fin.length, reviews: rev, retAtReview: +mean(st.flatMap(x => x.retTrue)).toFixed(3), recallDay37: +mean(fin.map(f => f.p37)).toFixed(3), mastered: mast,
    reviewsPerMastered: +(rev / Math.max(1, mast)).toFixed(2), daysToMastery: mt.length ? +median(mt).toFixed(1) : null, reachedMastery: +(mt.length / fin.length).toFixed(3),
    sameDayDouble: st.reduce((s, x) => s + x.dbl, 0), knownDay37: +fin.reduce((s, f) => s + f.p37, 0).toFixed(1), knownPer100Answers: +(100 * fin.reduce((s, f) => s + f.p37, 0) / Math.max(1, rev + st.reduce((s, x) => s + x.introAns, 0))).toFixed(2) }
}
console.log('\n=== S: 30-day simulation, ' + SEEDS + ' seeds x 3 profiles x 4 arms ===');
const SIM = {}; const t0s = Date.now();
for (const prof of Object.keys(PROF)) { SIM[prof] = {};
  for (const arm of (process.env.ARMS || 'A,B,C,D,E,F').split(',')) { const runs = []; for (let s = 1; s <= SEEDS; s++) runs.push(simulate(prof, s, arm, { fitAll: arm !== 'B' && arm !== 'D' })); SIM[prof][arm] = runs } }
const REPORT = { seeds: SEEDS, profiles: {} };
for (const prof of Object.keys(PROF)) { const R = REPORT.profiles[prof] = { outcome: {}, predict: {}, claims: {}, fits: [] };
  for (const arm of Object.keys(SIM[prof])) R.outcome[arm] = outcome(SIM[prof][arm]);
  /* prediction quality: every model observing the shipped-now arm A and the new arm C (same answers per arm) */
  for (const arm of ['A', 'C']) { const runs = SIM[prof][arm]; R.predict[arm] = {};
    for (const [m, lab] of [['A', 'fsrs45'], ['B', 'hlr169f'], ['D', 'fsrs6def'], ['C', 'fsrs6fit']]) R.predict[arm][lab] = predStats(runs.flatMap(r => r.ev[m])) }
  R.predict2 = {}; for (const [m, lab] of [['A', 'fsrs45'], ['B', 'hlr169f'], ['D', 'fsrs6def'], ['C', 'fsrs6fit']]) R.predict2[lab] = predStats(SIM[prof].A.flatMap(r => r.ev[m].filter(x => x[4] >= 15)));
  const finA = SIM[prof].A.flatMap(r => r.fin), finC = SIM[prof].C.flatMap(r => r.fin);
  R.claims = { old_fsrs45: claims(finA, 'R45'), old_escalera_hlr: claims(finA, 'RH'), new_fsrs6: claims(finC, 'RF') };
  R.disagreePerDay = +(SIM[prof].A.reduce((s, r) => s + r.stat.disagree, 0) / Math.max(1, SIM[prof].A.reduce((s, r) => s + r.stat.qdays, 0))).toFixed(2);
  R.fits = SIM[prof].C.flatMap(r => r.stat.fits.map(f => ({ d: f.d, ok: f.ok, why: f.why, ll0: f.val && f.val.ll0, ll1: f.val && f.val.ll1, mp0: f.val && f.val.mp0, mp1: f.val && f.val.mp1, mo: f.val && f.val.mo })));
  console.log('\n-- ' + prof + ' --');
  for (const arm of Object.keys(SIM[prof])) console.log(arm, JSON.stringify(R.outcome[arm]));
  for (const arm of ['A', 'C']) for (const k in R.predict[arm]) console.log('pred on ' + arm + ' ' + k.padEnd(9), JSON.stringify(R.predict[arm][k]));
  for (const k in R.predict2) console.log('pred days 15-30 on A ' + k.padEnd(9), JSON.stringify(R.predict2[k]));
  console.log('claims', JSON.stringify(R.claims), 'old due disagreement/day', R.disagreePerDay);
  console.log('fits', R.fits.filter(f => f.ok).length + '/' + R.fits.length + ' accepted', JSON.stringify(R.fits.slice(0, 4)));
}
console.log('sim time ' + ((Date.now() - t0s) / 1000).toFixed(1) + ' s');
/* acceptance (the upgrade ships only if it is better): pooled over profiles */
{ const P = REPORT.profiles, profs = Object.keys(P);
  const sum = (arm, k) => profs.reduce((s, p) => s + P[p].outcome[arm][k], 0);
  const llOn = (arm, m) => mean(profs.map(p => P[p].predict[arm][m].logloss));
  const rmOn = (arm, m) => mean(profs.map(p => P[p].predict[arm][m].rmseTrue));
  REPORT.pooled = { ll_fsrs45_onA: +llOn('A', 'fsrs45').toFixed(4), ll_hlr_onA: +llOn('A', 'hlr169f').toFixed(4), ll_fsrs6fit_onA: +llOn('A', 'fsrs6fit').toFixed(4), ll_fsrs6def_onA: +llOn('A', 'fsrs6def').toFixed(4),
    rmse_fsrs45_onA: +rmOn('A', 'fsrs45').toFixed(4), rmse_hlr_onA: +rmOn('A', 'hlr169f').toFixed(4), rmse_fsrs6fit_onA: +rmOn('A', 'fsrs6fit').toFixed(4), rmse_fsrs6def_onA: +rmOn('A', 'fsrs6def').toFixed(4),
    ll_fsrs45_onC: +llOn('C', 'fsrs45').toFixed(4), ll_fsrs6fit_onC: +llOn('C', 'fsrs6fit').toFixed(4),
    mastered: { A: sum('A', 'mastered'), B: sum('B', 'mastered'), C: sum('C', 'mastered'), D: sum('D', 'mastered') },
    reviews: { A: sum('A', 'reviews'), B: sum('B', 'reviews'), C: sum('C', 'reviews'), D: sum('D', 'reviews') },
    recallDay37: { A: +mean(profs.map(p => P[p].outcome.A.recallDay37)).toFixed(3), C: +mean(profs.map(p => P[p].outcome.C.recallDay37)).toFixed(3) },
    over: { fsrs45: profs.reduce((s, p) => s + P[p].claims.old_fsrs45.over, 0), hlr: profs.reduce((s, p) => s + P[p].claims.old_escalera_hlr.over, 0), fsrs6: profs.reduce((s, p) => s + P[p].claims.new_fsrs6.over, 0) },
    under: { fsrs45: profs.reduce((s, p) => s + P[p].claims.old_fsrs45.under, 0), hlr: profs.reduce((s, p) => s + P[p].claims.old_escalera_hlr.under, 0), fsrs6: profs.reduce((s, p) => s + P[p].claims.new_fsrs6.under, 0) } };
  const Q = REPORT.pooled; console.log('\npooled', JSON.stringify(Q));
  check('S1 prediction: FSRS-6 (per-player) beats FSRS-4.5 and the escalera half-life on log loss, on the same answers (arm A stream)', Q.ll_fsrs6fit_onA < Q.ll_fsrs45_onA && Q.ll_fsrs6fit_onA < Q.ll_hlr_onA, Q);
  check('S2 prediction: FSRS-6 (per-player) is closer to the true recall than FSRS-4.5 (RMSE vs truth, arm A stream)', Q.rmse_fsrs6fit_onA < Q.rmse_fsrs45_onA);
  check('S3 learning: the new arm masters at least as many items per review as the shipped arm', Q.mastered.C / Q.reviews.C >= Q.mastered.A / Q.reviews.A, { A: +(Q.reviews.A / Q.mastered.A).toFixed(2), C: +(Q.reviews.C / Q.mastered.C).toFixed(2) });
  check('S4 learning: day-37 recall (a week after the last session) is not lower in the new arm', Q.recallDay37.C >= Q.recallDay37.A - .005, Q.recallDay37);
  check('S5 honesty: the new model over-claims (says >= 85 % while the truth is < 60 %) no more items than either old view', Q.over.fsrs6 <= Math.min(Q.over.fsrs45, Q.over.hlr), Q.over);
  check('S6 one queue: no item is reviewed twice on the same day by Repaso and La escalera in the new arm', profs.every(p => P[p].outcome.C.sameDayDouble === 0), profs.map(p => P[p].outcome.A.sameDayDouble + '->' + P[p].outcome.C.sameDayDouble));
}

/* ============ H: honesty ============ */
{ const M = core.model(null); let c = M.review(null, 3, 0); const s1 = c.S; for (let i = 1; i < 10; i++) c = M.review(c, 3, i * 60e3);
  let o = rev45(null, 3, 0); for (let i = 1; i < 10; i++) o = rev45(o, 3, i * 60e3);
  check('H1 ten right answers in one session do not stretch stability (FSRS-6 short-term term, floor 1)', c.S <= s1 * 1.001, { first: s1, after10: c.S, fsrs45after10: o.S });
  let d = M.review(null, 3, 0); d = M.review(d, 3, 3 * DAY); const l0 = d.l; const sA = d.S;
  d = M.review(d, 1, 8 * DAY); d = M.review(d, 1, 8 * DAY + 60e3); d = M.review(d, 1, 8 * DAY + 120e3);
  let e = rev45(null, 3, 0); e = rev45(e, 3, 3 * DAY); e = rev45(e, 1, 8 * DAY); e = rev45(e, 1, 8 * DAY + 60e3); e = rev45(e, 1, 8 * DAY + 120e3);
  check('H2 three misses in one session count as one lapse (FSRS-4.5 counted three)', d.l - l0 === 1 && e.l === 3, { lapses6: d.l - l0, lapses45: e.l, S6: d.S, S45: e.S, before: sA });
  let h = M.review(null, 2, 0); const hS = h.S; h = M.review(h, 2, 60e3);
  check('H3 a right answer with help on screen (Hard) the same day never raises S above the first-sight value by more than the short-term term', h.S <= hS * Math.exp(.5425 * (-1 + .0912)) * Math.pow(hS, -.0658) * 1.001 || h.S === hS, { first: hS, after: h.S });
  /* a pure guesser: 3-option picks answered at chance for 30 days */
  const g = simulate('typical', 3, 'C', { guesser: true });
  const fits = g.stat.fits, acc = fits.filter(f => f.ok);
  check('H4 a pure guesser: every accepted fit flatters less than the defaults on its holdout (predicted right minus given right)', acc.length > 0 && acc.every(f => f.val.mp1 - f.val.mo <= Math.max(.02, f.val.mp0 - f.val.mo)), fits.map(f => ({ d: f.d, ok: f.ok, why: f.why, mp0: f.val && f.val.mp0, mp1: f.val && f.val.mp1, mo: f.val && f.val.mo })));
  const gP = predStats(g.ev.C), g0P = predStats(g.ev.D), g45 = predStats(g.ev.A);
  check('H5 a pure guesser (later-day answers): the per-player model predicts fewer right answers than the defaults and than FSRS-4.5', gP.meanPred < g0P.meanPred && gP.meanPred < g45.meanPred, { obs: gP.meanObs, fit: gP.meanPred, def6: g0P.meanPred, fsrs45: g45.meanPred });
  const all = Object.values(REPORT.profiles).flatMap(p => p.fits).filter(f => f.ok);
  check('H6 every accepted fit in the simulation flatters no more than the defaults on its holdout (or by <= 0.02)', all.every(f => f.mp1 - f.mo <= Math.max(.02, f.mp0 - f.mo)), { accepted: all.length, worst: Math.max(...all.map(f => f.mp1 - f.mo)) });
  /* help answers are replayed but never scored */
  const L = [[0, 0, 3, 3, 0, 0], [0, 1440 * 2, 3, 3, 2], [0, 1440 * 5, 3, 3, 0]];
  check('H7 help answers never enter the likelihood (2 later answers, 1 help: 1 scored)', core.events(core.seqs(L), core.W6).length === 1);
  check('H8 the review log needs a start marker per card (continuations without a start are not replayed)', core.events(core.seqs([[0, 10, 3, 3, 0], [0, 3000, 3, 3, 0]]), core.W6).length === 0);
  { const LL = []; let s = 11; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 }; const tk = {};
    for (let i = 0; i < 2500; i++) { const k = Math.floor(r() * 120); tk[k] = (tk[k] || Math.floor(r() * 1e4)) + Math.floor(r() * 3 * 1440); const e = [k, tk[k], 1 + Math.floor(r() * 4), [0, 2, 3, 3][Math.floor(r() * 4)], Math.floor(r() * 3)];
      if (!LL.some(x => x[0] === k)) e.push(r() < .3 ? [+(r() * 20 + .1).toFixed(4), +(1 + r() * 9).toFixed(3), tk[k] - 1440 * 3] : 0); LL.push(e) }
    LL.sort((a, b) => a[1] - b[1]); const S = core.seqs(LL), w = core.W6.map((x, i) => i === 20 ? .3 : x);
    const a = core.nll(S, w, -Infinity, Infinity), b = core.nllFast(core.prep(S), w, -Infinity, Infinity);
    check('H9 the fast replay the fit uses equals the reference replay (2500 random answers, decay 0.3)', a.n === b.n && Math.abs(a.s - b.s) < 1e-6 * Math.max(1, a.s), { a: a.s, b: b.s, n: a.n }) }
}

/* ============ C: save compatibility and wiring (sandbox) ============ */
function sandbox(stObj, rtSrc) { const win = { setTimeout: () => 0, requestIdleCallback: null, HZret164: () => .85 }; win.window = win;
  const ctx = vm.createContext(Object.assign(win, { st: stObj, save: () => { win.saved = (win.saved || 0) + 1 }, Date, Math, JSON, Object, Array, Map, Set, String, Number, isFinite, console }));
  vm.runInContext(rtSrc, ctx); return ctx }
{ const now = Date.now();
  const old = { fs120: { 'a1': { D: 5, S: 3.2, t: now - 5 * DAY, n: 1, l: 0, seed: 1 }, 'pb:kiosco:2': { D: 6.1, S: 12.5, t: now - 2 * DAY, n: 4, l: 1 }, 'weird': { D: 'x', S: 0 } },
    mem: { a1: { h: 2.1, t: now - 5 * DAY, f: now - 9 * DAY } }, rb169f: { v: 2, it: { 'm:a1': { l: 1, f: 0, la: 0, s: 3, tm: now - 6 * DAY, h: 9.8, tl: now - 5 * DAY, nx: now + 2 * DAY, v: 1 } }, mk: [3, 2] },
    ml169: { v: 1, c: { 'x': { g: 3, b: 3 } } }, w108: { hola: { h: 4, u: 2 } } };
  const snap = JSON.stringify({ mem: old.mem, rb169f: old.rb169f, ml169: old.ml169, w108: old.w108 }), fsSnap = JSON.stringify(old.fs120);
  const C = sandbox(old, RT);
  check('C1 an old save loads: st.fs177b is added with defaults (no weights, empty log) and nothing else changes', old.fs177b && old.fs177b.v === 1 && old.fs177b.w === null && old.fs177b.L.length === 0 && JSON.stringify(old.fs120) === fsSnap && JSON.stringify({ mem: old.mem, rb169f: old.rb169f, ml169: old.ml169, w108: old.w108 }) === snap);
  const c2 = C.HZ6V177b(old.fs120.a1, 3, now);
  check('C2 an old FSRS-4.5 card (seed:1) updates under FSRS-6 and keeps its other fields', c2.v === 6 && c2.seed === 1 && c2.S > old.fs120.a1.S && c2.n === 2, c2);
  const R1 = C.HZp177b('m:a1', old.rb169f.it['m:a1'], now), R2 = C.HZ6R177b(5, 3.2);
  check('C3 La escalera reads the FSRS card for an item that has one (same R as Repaso)', Math.abs(R1 - R2) < 1e-12, { R1, R2, hlr: Math.pow(2, -5 / 9.8) });
  check('C4 «due» is one rule: R below the target (0.85 recognition); an item without a card keeps the old nx rule', C.HZdue177b('m:a1', old.rb169f.it['m:a1'], now) === (R2 < .85) && C.HZdue177b('m:zz', { nx: now - 1 }, now) === true && C.HZdue177b('m:zz', { nx: now + 1e6 }, now) === false);
  const v = C.HZmem177b.view('e117:kiosco:2');
  check('C5 production cards use the 0.9 target; views are read-only (rb169f untouched)', v && v.ret === .9 && v.prod === true && JSON.stringify(old.rb169f) === JSON.stringify(JSON.parse(snap).rb169f), v);
  check('C6 a card with a broken S is treated as new, not a crash', C.HZ6V177b(old.fs120.weird, 1, now).S === core.W6[0]);
  for (let i = 0; i < 3500; i++) C.HZlog177b('k' + (i % 700), 3, now + i * 6e4, 'cold', 3, i < 700 ? null : { S: 2, D: 5, t: now });
  const X = old.fs177b, okIdx = X.L.every(e => e[0] >= 0 && e[0] < X.KL.length);
  check('C7 the log stays small (<= 3000 answers, key table pruned) and its key indices stay valid', X.L.length <= 3000 && X.KL.length <= 700 && okIdx, { L: X.L.length, KL: X.KL.length });
  check('C8 luck answers are skipped before any card update', C.HZskip177b('luck') === true && C.HZskip177b('cold') === false && C.HZskip177b('help') === false);
  const rt2 = JSON.parse(JSON.stringify(old)); check('C9 the save round-trips through JSON (no functions, no cycles)', rt2.fs177b.L.length === X.L.length);
  const bad = { fs177b: { v: 1, w: [1, 2], L: 'x' } }; sandbox(bad, RT);
  check('C10 a damaged fs177b (wrong weight count, log not a list) is repaired without losing other fields', bad.fs177b.w === null && Array.isArray(bad.fs177b.L) && bad.fs177b.v === 1);
  const off = {}; const C2 = sandbox(off, RT.replace('const ON177b=true;', 'const ON177b=false;'));
  check('C11 kill switch: ON177b=false defines no hooks (fx120 runs FSRS-4.5 unchanged) and adds nothing to the save', C2.HZ6V177b === undefined && C2.HZ6R177b === undefined && C2.HZp177b === undefined && off.fs177b === undefined && C2.HZ177b.on === false);
  check('C12 runtime: no Math.random, no network, no closing script tag', !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(RT) && !/<\/script/i.test(RT));
  const top = (RT.match(/^(?:const|let|function)\s+([A-Za-z_$][\w$]*)/gm) || []).map(x => x.split(/\s+/)[1]);
  check('C13 every top-level name in the runtime ends in 177b', top.every(n => /177b$/.test(n)), top.filter(n => !/177b$/.test(n)));
  /* a fit on a big log in the page costs how long? (the page runs it once a day, idle) */
  const big = []; for (let i = 0; i < 3000; i++) { const k = i % 300; big.push(i < 300 ? [k, i, 3, 3, 0, 0] : [k, i * 30, (i % 7) ? 3 : 1, 3, 0]) }
  const tf = Date.now(); core.fit(big, {}); const fitMs = Date.now() - tf;
  check('C14 the daily fit on a full 3000-answer log finishes in under 8 s in node on this (loaded) machine', fitMs < 8000, { ms: fitMs });
  REPORT.fitMs = fitMs;
}

/* ============ P: the patch ============ */
(async function () {
  if (PAGE && fs.existsSync(PAGE)) { const fx = require('./fx177b.js'); let s = fs.readFileSync(PAGE, 'utf8');
    if (s.includes(fx.MARK)) { console.log('page already patched: patch checks on the patched page only'); }
    else { for (const [a] of fx.EDITS) if (s.split(a).length - 1 !== 1) check('P0 anchor once: ' + a.slice(0, 50), false);
      s = fx.patch(s, RT); fs.writeFileSync(PAGE, s); console.log('patched ' + PAGE) }
    let twice = false; try { fx.patch(s, RT) } catch (e) { twice = /already applied/.test(e.message) }
    check('P1 the patch refuses to apply twice', twice);
    const blocks = []; const re = /<script(?: id="([^"]*)")?>([\s\S]*?)<\/script>/g; let m;
    for (const needle of ['window.HZfsrs120=', 'function repaso169f(', 'const ON177b=true;']) { const i = s.indexOf(needle); const a = s.lastIndexOf('<script', i), b = s.indexOf('</script>', i);
      const src = s.slice(s.indexOf('>', a) + 1, b); let ok = true, err = ''; try { new Function(src) } catch (e) { ok = false; err = e.message } blocks.push({ needle, ok, err, len: src.length }) }
    check('P2 the three patched scripts (fx120, fx169f, fx177b_rt) parse', blocks.every(x => x.ok), blocks);
    if (BROWSER) await browser(PAGE);
  }
  console.log('\n' + (fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + results.length + ' checks)');
  const J = opt('json'); if (J) fs.writeFileSync(J, JSON.stringify({ results, report: REPORT }, null, 1));
  process.exit(fails ? 1 : 0);
})();

/* ============ B: one short browser check (port 9441) ============ */
async function browser(file) {
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(9441);
  try {
    await C.load(file, {}, { ready: 'document.readyState==="complete"&&!!(window.HZ177bok&&window.HZ169fok&&window.HZfsrs120&&window.HZbr90&&typeof IBY!=="undefined")' }); await sleep(2500);
    const r = await C.ev(`(()=>{try{const ids=Object.keys(IBY).slice(0,3),out={};const c0=HZfsrs120.review(null,3,Date.now());out.v=c0.v;out.S0=c0.S;
      const L0=(st.fs177b&&st.fs177b.L.length)||0;ids.forEach(id=>{HZbr90.ans("m:"+id,1,true,"cold",3)});
      out.cards=ids.map(id=>st.fs120[id]&&st.fs120[id].v);out.log=st.fs177b.L.length-L0;out.view=HZmem177b.view("m:"+ids[0]);
      out.rep=HZescalera.repaso().length;out.rp=typeof recallP==="function"?recallP(ids[0]):null;out.nivel=HZnivel().label;out.R6=HZfsrs120.R(2.3065,2.3065);
      return JSON.stringify(out)}catch(e){return "ERR "+e.message}})()`);
    let o = null; try { o = JSON.parse(r) } catch (e) { o = { raw: r } }
    check('B1 in the page: review() is FSRS-6, answers update cards as FSRS-6 and reach the log', o && o.v === 6 && o.cards && o.cards.every(x => x === 6) && o.log >= 3, o);
    check('B2 in the page: recallP, the item view and La escalera\'s Repaso run on the FSRS-6 card; HZnivel still answers', o && o.rp > .9 && o.view && o.view.R > .9 && o.rep >= 0 && /^Nivel/.test(o.nivel) && Math.abs(o.R6 - .9) < 1e-6, o);
    check('B3 no page exceptions during the check', C.exc.length === 0, C.exc.slice(0, 3));
  } catch (e) { check('B0 browser check ran', false, String(e && e.message || e)) }
  finally { try { await C.close() } catch (_) { } }
}
