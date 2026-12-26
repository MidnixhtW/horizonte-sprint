/* fx177f_test (s177): La escalera v3 misión tick, Bayesian mastery + same-item delayed retention (out/briefs/fx177f.md).
   U  unit (pure core): posterior is exact for a pure guesser, monotone in rights; one vote per item per day; retention needs the SAME item,
      >= gap_h apart, previous exposure >= ret_h; patch applies once, refuses a second run, a duplicate anchor throws.
   S  simulation (pure node): rb172a's REAL runtime (with fx177f's two anchors) + fx177f's runtime run in a vm with a sim clock; each simulated
      learner (known forgetting curve per item) plays 30 days; v3 (window.HZoff177f=1) and fx177f decide on the SAME answer stream.
      Metrics: tick rate, tick day, over-claim (ticked while true next-day recall < bar), latency from true mastery to tick, under-claim,
      answers to tick, next-vote prediction error (Brier), guesser tick probability over 30 days (must stay < 1 %).
   H  honesty: fx177f never ticks where v3 would not (paired, every answer); guesser < 1 %; weak / crammer / partial never more flattering.
   C  save compat: an old v3 save loads, nothing in st.rb172r.m changes, ticked misiones stay ticked, half-done ones need a fresh delayed right,
      the new field is additive and JSON-clean; kill switch gives v3's exact answers.
   P  page (optional file arg): fx177f once, both anchors replaced.   B browser (optional port arg): the function runs in the page.
   Usage: node tools/fx177f_test.js [page.html] [port] [--runs N] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const fx = require('./fx177f.js');
const CORE = require('./fx177f_rt.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx177f_rt.js'), 'utf8');
const RB = fs.readFileSync(path.join(__dirname, 'rb172a_rt.js'), 'utf8');
const TBL = JSON.parse(fs.readFileSync(path.join(__dirname, 'rb172a_rubric.json'), 'utf8'));
const ARGS = process.argv.slice(2), opt = k => { const i = ARGS.indexOf('--' + k); return i >= 0 ? ARGS[i + 1] : null };
const POS = ARGS.filter((a, i) => !a.startsWith('--') && !(i > 0 && ARGS[i - 1].startsWith('--')));
const NOSIM = ARGS.includes('--nosim'), RUNS = +(opt('runs') || 600), GRUNS = +(opt('gruns') || 3000);
const ok = [], fail = [], OUT = {};
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const H = 36e5, DAY = 24 * H;

/* ================= U: pure core ================= */
(() => {
  const C = CORE, cf = C.CF;
  /* exact check against direct integration for a small case */
  const P = C.post({ 3: [5, 1] }, .6, cf).P;
  let Z = 0, A = 0; for (let i = 0; i < 20000; i++) { const p = (i + .5) / 20000, pc = p * .9 + (1 - p) / 3, w = pc ** 5 * (1 - pc); Z += w; if (p >= .6) A += w }
  check('U1 grid posterior matches direct integration (5 right, 1 wrong, 3 options, bar .6)', Math.abs(P - A / Z) < .01, { grid: +P.toFixed(4), exact: +(A / Z).toFixed(4) });
  let mono = true, prev = 0; for (let n = 0; n < 20; n++) { const v = C.post({ 3: [n, 2] }, .6, cf).P; if (v < prev - 1e-12) mono = false; prev = v }
  let mono2 = true; prev = 1; for (let n = 0; n < 20; n++) { const v = C.post({ 3: [5, n] }, .6, cf).P; if (v > prev + 1e-12) mono2 = false; prev = v }
  check('U2 P(mastery) rises with every right and falls with every wrong', mono && mono2);
  const g2 = C.post({ 2: [6, 0] }, .6, cf).P, g3 = C.post({ 3: [6, 0] }, .6, cf).P, g4 = C.post({ 4: [6, 0] }, .6, cf).P;
  check('U3 a 2-option right proves less than a 3-option right, which proves less than a 4-option right', g2 < g3 && g3 < g4, { g2, g3, g4 });
  const E = C.E0(), t0 = Date.UTC(2026, 0, 5, 18);
  const a = (id, ok, t, td, prev) => C.rec(E, {}, { id, ok, opts: 3, t, td, elig: true, prev }, { gap: 20 });
  const r1 = a('x', true, t0, 'd1', 0), r2 = a('x', true, t0 + 6e5, 'd1', t0), r3 = a('x', false, t0 + 12e5, 'd1', t0 + 6e5);
  check('U4 one vote per item per day: same-day repeats (right or wrong) are dropped', r1 === 'vote' && r2 === 'dup' && r3 === 'dup' && E.nv === 1 && E.nr === 1, { r1, r2, r3, nv: E.nv });
  a('y', true, t0 + 21 * H, 'd2', 0);   /* another item next day: practice on two days, NOT retention */
  const noRet = !E.ret;
  a('x', true, t0 + 21 * H + 6e5, 'd2', t0 + 21 * H);   /* same item, but seen 10 minutes ago: not a delayed retrieval */
  const E2 = C.E0(); C.rec(E2, {}, { id: 'x', ok: true, opts: 3, t: t0, td: 'd1', elig: true, prev: 0 }, { gap: 20 });
  C.rec(E2, {}, { id: 'x', ok: true, opts: 3, t: t0 + 22 * H, td: 'd2', elig: true, prev: t0 + 2e5 }, { gap: 20 });
  check('U5 retention needs the same item right >= gap_h later AND its previous exposure >= ret_h earlier', noRet && !E.ret && !!E2.ret, { otherItem: noRet, tenMin: !E.ret, sameItem22h: !!E2.ret });
  const D = C.dec(E2, { cc: .5, k: 1, days: 2 });
  check('U6 two votes are never mastery (P < 0.9), however clean', !D.postOK && D.P < .9, D);
  const rt = RT; let thr = '';
  try { fx.check(rt + '\nMath.random()'); } catch (e) { thr = e.message }
  check('U7 runtime parses; no chance, no network, no band-scale names', (() => { try { fx.check(rt); return /chance/.test(thr) } catch (e) { return false } })());
  const mk = extra => '<html><head></head><body><script id="rb172a_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</body></html>';
  check('U8 patch needs rb172a, applies once, refuses a second run, a duplicate anchor throws', (() => {
    try { fx.patch('<html><head></head><body></body></html>', rt); return false } catch (e) { if (!/after rb172a/.test(e.message)) return false }
    const p = fx.patch(mk(), rt); if (!p.includes(fx.MARK) || !p.includes('HZev177f(X_177f)') || !p.includes('x.pr177f')) return false;
    try { fx.patch(p, rt); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk(fx.EDITS[1][0]), rt); return false } catch (e) { return /more than once/.test(e.message) } })());
})();

/* ================= the vm: rb172a's real runtime (+ fx177f anchors) and fx177f's runtime ================= */
function mkVM() {
  const ctx = { console, toast() { }, sfx: { rank() { } }, confetti() { }, save() { }, __now: Date.UTC(2026, 0, 5, 12) };
  ctx.setTimeout = () => 0; ctx.window = ctx; ctx.st = {};
  ctx.HZescalera = function () { }; ctx.HZescalera._t = { dirty() { } }; ctx.HZnivel = () => null; ctx.HZrubric172r = TBL;
  vm.createContext(ctx);
  vm.runInContext('Date.now=()=>__now;', ctx);
  vm.runInContext(fx.patchRuntime(RB), ctx, { filename: 'rb172a_rt+fx177f.js' });
  vm.runInContext(RT, ctx, { filename: 'fx177f_rt.js' });
  return ctx;
}

/* ================= S: learners with a known forgetting curve ================= */
/* recall of item i at time t: R = 2^(-(t - last)/h). After a retrieval with feedback: known -> h *= 1 + A(1-R) + b (spacing gain);
   not known -> h = max(h0, 0.7 h). True mastery at t = mean over items of recall 24 h later (no practice): what a tick claims. */
const TYPES = {
  guesser: { learn: false },
  crammer: { h0: 1.5, A: .15, b: 0, slip: .1 },
  weak: { h0: 3, A: 1, b: .05, slip: .1 },
  partial: { h0: 24, A: 3, b: .2, slip: .05, half: true },
  average: { h0: 8, A: 2, b: .1, slip: .1 },
  strong: { h0: 24, A: 3, b: .2, slip: .05 },
};
const LEVELS = { N1: { nivel: 1, mis: '1b', step0: 2 }, N6: { nivel: 6, mis: '6b', step0: 20 }, N9: { nivel: 9, mis: '9b', step0: 34 } };
const local0 = new Date(2026, 0, 5, 0, 0, 0).getTime();
function dayStr(t) { const d = new Date(t), z = n => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) }
function run(ctx, type, lev, seed, M, pat) {
  const R = rng(seed), T = TYPES[type], L = LEVELS[lev], q = ctx.HZrub172._t.need(L.mis), bar = CORE.bar(q.cc);
  ctx.st = {}; ctx.HZoff177f = 0;
  const it = []; for (let i = 0; i < M; i++) it.push({ id: 'm:' + lev + '_' + i, h: 0, L: 0, f: 0, la: 0, learn: T.learn !== false && !(T.half && i % 2) });
  /* true mastery: mean next-day recall over the items the game has shown so far (what it can claim) */
  const seen = [], ptrue = () => seen.length < 3 ? 0 : seen.reduce((s, x) => s + (x.h > 0 ? Math.pow(2, -24 / x.h) : 0), 0) / seen.length;
  const o = { tickOld: 0, tickNew: 0, pOld: null, pNew: null, ansOld: 0, ansNew: 0, mastT: 0, n: 0, newNotOld: 0, brN: [], brO: [], win: [] };
  for (let d = 0; d < 30; d++) {
    const play = pat === 'heavy' ? true : R() < .8; if (!play) continue;
    const ses = [local0 + d * DAY + (19 + (R() * 4 - 2)) * H]; if (pat === 'heavy' || R() < .3) ses.unshift(local0 + d * DAY + (12 + R() * 2 - 1) * H);
    for (const s0 of ses) {
      let t = s0, last = null; const Q = pat === 'heavy' ? 12 : 6 + Math.floor(R() * 7);
      for (let k = 0; k < Q; k++) {
        t += (1.5 + R() * 2.5) * 6e4;
        /* the game: a new item 40 % of the time while some are left, else a review of a seen item not asked in the last 2 min */
        let x = null; if (seen.length < M && (!seen.length || R() < .4)) { x = it[seen.length]; seen.push(x) }
        else for (let tr = 0; tr < 6 && (!x || (x.la && t - x.la < 12e4) || x === last); tr++) x = seen[Math.floor(R() * seen.length)];
        last = x;
        const r = R(), opts = r < .2 ? 2 : r < .8 ? 3 : 4;
        const Rc = x.h > 0 && x.L ? Math.pow(2, -(t - x.L) / (x.h * H)) : 0, known = x.learn && R() < Rc;
        const right = known ? R() > T.slip : R() < 1 / opts;
        /* fx169f: first seen < 20 min or asked < 2 min ago -> «recent» (never counts) */
        if (!x.f) x.f = t;
        const kind = (t - x.f < 12e5 || (x.la && t - x.la < 12e4)) ? 'recent' : 'cold';
        ctx.__now = t; const td = dayStr(t);
        /* prediction before the answer: fx177f's posterior predictive vs v3's window accuracy (Laplace) */
        const E = ctx.HZ177f.ev(L.mis), I = E && E.it[x.id], isVote = kind === 'cold' && !(I && I.d === td) && !(x.la && t - x.la < ctx.HZcore177f.CF.vh * H);
        if (isVote) { const pn = CORE.pred(E, opts); const W = o.win.slice(-12), a = (W.filter(Boolean).length + 1) / (W.length + 2); o.brN.push((pn - (right ? 1 : 0)) ** 2); o.brO.push((a - (right ? 1 : 0)) ** 2) }
        if (kind === 'cold') o.win.push(right ? 1 : 0);
        ctx.HZans172r(x.id, kind, right, opts, t, td, [L.step0], { la: x.la, l: L.nivel });
        x.la = t; o.n++;
        /* the learner's memory after feedback */
        if (x.learn) { if (!x.h) x.h = T.h0; else if (known) x.h = Math.min(x.h * (1 + T.A * (1 - Rc) + T.b), 24 * 365); else x.h = Math.max(T.h0, x.h * .7); x.L = t }
        const pt = ptrue(); if (pt >= bar) { if (!o.mastT) o.mastT = t } else o.mastT = 0;   /* start of the final mastered stretch */
        ctx.HZoff177f = 1; const xo = ctx.HZrub172._t.eval(L.mis); ctx.HZoff177f = 0; const xn = ctx.HZrub172._t.eval(L.mis);
        if (xn.raw && !xo.raw) o.newNotOld++;
        if (!o.tickOld && xo.raw) { o.tickOld = t; o.pOld = pt; o.ansOld = o.n }
        if (!o.tickNew && xn.raw) { o.tickNew = t; o.pNew = pt; o.ansNew = o.n }
      }
    }
  }
  o.bar = bar; o.pEnd = ptrue(); if (o.pEnd < bar) o.mastT = 0; return o;
}
const med = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return +b[Math.floor(b.length / 2)].toFixed(1) };
const mean = a => a.length ? +(a.reduce((s, x) => s + x, 0) / a.length).toFixed(4) : null;
const pct = (a, n) => +(100 * a / Math.max(1, n)).toFixed(2);
function summarize(rs) {
  const n = rs.length, tO = rs.filter(r => r.tickOld), tN = rs.filter(r => r.tickNew), day = t => (t - local0) / DAY;
  const real = rs.filter(r => r.mastT && day(r.mastT) <= 20);   /* mastered (and still mastered on day 30) by day 20 */
  return {
    runs: n,
    tick_pct: [pct(tO.length, n), pct(tN.length, n)],
    tick_day_med: [med(tO.map(r => day(r.tickOld))), med(tN.map(r => day(r.tickNew)))],
    answers_to_tick_med: [med(tO.map(r => r.ansOld)), med(tN.map(r => r.ansNew))],
    overclaim_pct_of_runs: [pct(tO.filter(r => r.pOld < r.bar).length, n), pct(tN.filter(r => r.pNew < r.bar).length, n)],
    overclaim_pct_of_ticks: [pct(tO.filter(r => r.pOld < r.bar).length, tO.length), pct(tN.filter(r => r.pNew < r.bar).length, tN.length)],
    true_p_at_tick_med: [med(tO.map(r => r.pOld)), med(tN.map(r => r.pNew))],
    real_mastery_by_d20_pct: pct(real.length, n),
    latency_days_after_real_mastery_med: [med(real.filter(r => r.tickOld).map(r => day(r.tickOld) - day(r.mastT))), med(real.filter(r => r.tickNew).map(r => day(r.tickNew) - day(r.mastT)))],
    underclaim_pct: [pct(real.filter(r => !r.tickOld).length, real.length), pct(real.filter(r => !r.tickNew).length, real.length)],
    brier_votes: [mean([].concat(...rs.map(r => r.brO))), mean([].concat(...rs.map(r => r.brN)))],
    new_not_old_answers: rs.reduce((s, r) => s + r.newNotOld, 0),
  };
}
const t0 = Date.now();
const ctx = mkVM();
/* --wo / --a0 / --b0 / --conf / --ret_h: try other model settings (the shipped ones are the runtime's CF_177f) */
['wo', 'dz', 'mb', 'vh', 'a0', 'b0', 'conf', 'ret_h', 's'].forEach(k => { if (opt(k) != null) ctx.HZcore177f.CF[k] = +opt(k) });
OUT.cf = Object.assign({}, ctx.HZcore177f.CF);
const ONLY = opt('only') ? new RegExp(opt('only')) : null;
check('S0 rb172a runtime + fx177f anchors + fx177f runtime load in a vm; HZans172r is wrapped; the eval hook is live',
  !!(ctx.HZrub172 && ctx.HZ177f && ctx.HZans172r.__177f && ctx.HZev177f));
const RES = {};
if (!NOSIM) for (const lev of Object.keys(LEVELS)) for (const M of [12, 40]) for (const type of Object.keys(TYPES)) {
  if (ONLY && !ONLY.test(lev + ' M' + M + ' ' + type)) continue;
  const N = type === 'guesser' ? Math.round(RUNS / 2) : RUNS, rs = [];
  for (let k = 0; k < N; k++) rs.push(run(ctx, type, lev, 1000 * k + 7 * M + lev.charCodeAt(1), M, 'normal'));
  RES[lev + ' M' + M + ' ' + type] = summarize(rs);
}
/* guessers who play every day, twice, 12 answers a session (the most tries a player can give in 30 days) */
if (!NOSIM) for (const lev of Object.keys(LEVELS)) for (const M of [4, 12, 40]) {
  if (ONLY && !ONLY.test(lev + ' M' + M + ' guesser-heavy')) continue;
  const rs = []; for (let k = 0; k < GRUNS; k++) rs.push(run(ctx, 'guesser', lev, 77777 + 31 * k + M, M, 'heavy'));
  RES[lev + ' M' + M + ' guesser-heavy'] = summarize(rs);
}
OUT.sim = RES; OUT.sim_ms = Date.now() - t0;
console.log('  [old, new] per row:');
for (const k of Object.keys(RES)) { const r = RES[k]; console.log('   ' + k.padEnd(24) + ' tick% ' + JSON.stringify(r.tick_pct) + ' day ' + JSON.stringify(r.tick_day_med) + ' ans ' + JSON.stringify(r.answers_to_tick_med) + ' over%runs ' + JSON.stringify(r.overclaim_pct_of_runs) + ' p@tick ' + JSON.stringify(r.true_p_at_tick_med) + ' real20 ' + r.real_mastery_by_d20_pct + ' lat ' + JSON.stringify(r.latency_days_after_real_mastery_med) + ' under% ' + JSON.stringify(r.underclaim_pct) + ' brier ' + JSON.stringify(r.brier_votes) + ' nNo ' + r.new_not_old_answers) }

/* ================= H: honesty ================= */
const rows = Object.keys(RES);
if (!NOSIM) {
check('H1 fx177f never ticks where v3 would not (paired, after every simulated answer)', rows.every(k => RES[k].new_not_old_answers === 0));
const gh = rows.filter(k => /guesser/.test(k)), gmax = Math.max(...gh.map(k => RES[k].tick_pct[1]));
check('H2 a 1/opts guesser ticks a misión in < 1 % of 30-day runs (incl. every-day, two-session, 12-answer play)', gmax < 1, gh.map(k => k + ': ' + RES[k].tick_pct.join(' -> ')));
const weakRows = rows.filter(k => /crammer|weak|partial|guesser/.test(k));
check('H3 never more flattering for weak evidence: weak / crammer / partial / guesser tick rate and over-claims never go up',
  weakRows.every(k => RES[k].tick_pct[1] <= RES[k].tick_pct[0] && RES[k].overclaim_pct_of_runs[1] <= RES[k].overclaim_pct_of_runs[0]), weakRows.map(k => k + ' ' + RES[k].tick_pct.join('->')));
const allO = rows.reduce((s, k) => s + RES[k].overclaim_pct_of_runs[0], 0), allN = rows.reduce((s, k) => s + RES[k].overclaim_pct_of_runs[1], 0);
check('H4 over-claims (ticked while true next-day recall < bar) fall overall', allN < allO * .5, { old: +allO.toFixed(1), new: +allN.toFixed(1) });
const strong = rows.filter(k => /M12 strong/.test(k));
check('H5 strong learners who really master it (sustained by day 20) still get the tick by day 30 in >= 85 % of runs (12-item misión)', strong.every(k => RES[k].underclaim_pct[1] <= 15), strong.map(k => k + ' ' + RES[k].underclaim_pct.join('->')));
}

/* ================= C: save compat ================= */
(() => {
  const c = mkVM(); const T = c.HZrub172._t;
  /* an old v3 save: one ticked misión, one with every v3 condition met but not yet ticked, one half-done */
  const d1 = new Date(2026, 0, 10, 19).getTime();
  c.st = { rb172r: { v: 3, mig: 1, ann: { '1a': 1 }, td: {}, m: {
    '1a': { r: 6, it: { 'm:a': 1, 'm:b': 1 }, d: { '2026-01-09': 1, '2026-01-10': 1 }, t1: d1 - 24 * H, tl: d1, w: [[1, 3], [1, 3], [1, 3], [1, 3], [1, 3], [1, 3]], ok: 1, okT: d1, seen: 8 },
    '1b': { r: 5, it: { 'm:c': 1, 'm:d': 1 }, d: { '2026-01-09': 1, '2026-01-10': 1 }, t1: d1 - 23 * H, tl: d1, w: [[1, 3], [1, 3], [0, 3], [1, 3], [1, 3], [1, 3]], ok: 0, seen: 7 },
    '2a': { r: 1.5, it: { 'm:e': 1 }, d: { '2026-01-10': 1 }, t1: d1, tl: d1, w: [[1, 2], [0, 3], [1, 3]], ok: 0, seen: 3 } } } };
  const before = JSON.stringify(c.st.rb172r.m);
  c.__now = d1 + H; c.HZoff177f = 1; const v3b = T.eval('1b'); c.HZoff177f = 0;
  const x1a = T.eval('1a'), x1b = T.eval('1b'), x2a = T.eval('2a');
  const B = c.st.rb172r.b177f;
  check('C1 an old v3 save loads: b177f is added, every v3 field is unchanged', !!B && B.mig === 1 && JSON.stringify(c.st.rb172r.m) === before && B.migN === 3, { migN: B && B.migN });
  check('C2 a ticked misión stays ticked (ticks are permanent)', x1a.e.ok === 1 && c.st.rb172r.m['1a'].ok === 1);
  check('C3 a misión v3 was about to tick waits for a fresh delayed right (old evidence seeds the votes at half weight, never a tick)', v3b.raw === true && x1b.raw === false && x2a.raw === false, { v3: v3b.raw, new: x1b.raw, p: x1b.p177f });
  /* the same player comes back: three days of first-try rights on both items, once a day each, 20+ h apart */
  const ids = ['m:c', 'm:d'], la = { 'm:c': d1, 'm:d': d1 }; let tk = 0, day = 0;
  for (day = 1; day <= 6 && !tk; day++) for (const id of ids) { const t = d1 + day * 24 * H + (id === 'm:d' ? 6e5 : 0); c.__now = t; c.HZans172r(id, 'cold', true, 3, t, dayStr(t), [2], { la: la[id], l: 1 }); la[id] = t; if (T.eval('1b').raw) { tk = day; break } }
  check('C4 ... and then ticks once fresh votes prove it', tk > 0 && tk <= 4, { day: tk });
  const js = JSON.stringify(c.st.rb172r.b177f), back = JSON.parse(js);
  check('C5 the new field is JSON-clean and small (no functions, no NaN, < 4 KB here)', js.length < 4096 && !/NaN|Infinity|function/.test(js) && JSON.stringify(back) === js, { bytes: js.length });
  /* a save with no rb172r at all (v2 or fresh) */
  const c2 = mkVM(); c2.st = {}; const y = c2.HZrub172._t.eval('1a'); c2.HZrub172._t.MIS.forEach(m => c2.HZrub172._t.eval(m.id));
  const c2b = mkVM(); c2b.st = JSON.parse(JSON.stringify(c2.st)); delete c2b.st.rb172r.b177f; c2b.HZrub172._t.MIS.forEach(m => c2b.HZrub172._t.eval(m.id));
  const nb = JSON.stringify(c2.st.rb172r.b177f).length, nb2 = JSON.stringify(c2b.st.rb172r.b177f).length;
  check('C6 a fresh / pre-v3 save works (no throw, nothing ticked); reading every misión adds no save entries (also after migrating empty v3 records)', y && y.raw === false && !y.e.ok && nb < 80 && nb2 < 80, { bytes: nb, migrated: nb2 });
  /* kill switch: the hook returns v3's exact object */
  const c3 = mkVM(); const T3 = c3.HZrub172._t; c3.st = JSON.parse(JSON.stringify({ rb172r: { v: 3, mig: 1, ann: {}, td: {}, m: { '1b': { r: 5, it: { 'm:c': 1, 'm:d': 1 }, d: { a: 1, b: 1 }, t1: 1, tl: 1 + 30 * H, w: [[1, 3], [1, 3], [1, 3], [1, 3], [1, 3]], ok: 0, seen: 5 } } } }));
  c3.HZoff177f = 1; const k1 = T3.eval('1b'); const strip = x => JSON.stringify({ today: x.today, raw: x.raw, nIt: x.nIt, nD: x.nD, gapOk: x.gapOk, c: x.c, n: x.q.n, pr: x.pr177f });
  const c4 = mkVM(); c4.st = JSON.parse(JSON.stringify(c3.st)); c4.HZoff177f = 1;
  vm.runInContext('window.HZev177f=null', c4); const k0 = c4.HZrub172._t.eval('1b');
  check('C7 kill switch (window.HZoff177f=1) gives exactly v3\'s answer', strip(k1) === strip(k0) && k1.raw === true, { on: strip(k1), v3: strip(k0) });
  /* a miss never removes a filled pip */
  const c5 = mkVM(); c5.st = {}; const T5 = c5.HZrub172._t; let t = new Date(2026, 1, 2, 19).getTime(), pr = [];
  const seq = [1, 1, 0, 1, 0, 0, 1, 1, 0, 1]; seq.forEach((r, i) => { t += 25 * H; c5.__now = t; c5.HZans172r('m:z' + (i % 3), 'cold', !!r, 3, t, dayStr(t), [2], { la: t - 25 * H, l: 1 }); pr.push(T5.eval('1b').pr177f) });
  check('C8 a miss never removes a filled «Golpes» pip (display is the vote-right count)', pr.every((v, i) => i === 0 || v >= pr[i - 1]), pr);
})();

/* ================= P / B: the built page and one short browser check ================= */
(async () => {
  const file = POS[0] && path.resolve(POS[0]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8'), n = s => html.split(s).length - 1;
    check('P1 the built page carries fx177f once, both anchors replaced', n('<script id="fx177f_rt">') === 1 && n(fx.MARK) === 1 && n('HZev177f(X_177f)') === 1 && n('x.pr177f!=null') === 1 && n(fx.EDITS[0][0]) === 0);
    if (POS[1]) {
      const { launch, sleep } = require('./cdp150.js');
      const C = await launch(+POS[1]);
      try {
        await C.load(file, {}, { ready: 'document.readyState==="complete"&&!!(window.HZrub172ok&&window.HZ177fok&&window.HZ169fok)' }); await sleep(2500);
        const r = await C.ev(`(()=>{const o={};try{o.wrapped=!!HZans172r.__177f;o.hook=typeof HZev177f;const T=HZrub172._t;
          o.auth=T.MIS.map(m=>m.id+":"+T.auth(m.id)).join(" ");const x=T.eval("1a");o.p=x.p177f;o.raw=x.raw;o.pips=x.pr177f;o.n=x.q.n;
          o.B=!!(st.rb172r&&st.rb172r.b177f);const v=HZnivel();o.nivel=v&&v.label;o.mis=(HZrub172.misiones(1)||[]).map(c=>c.id+":"+c.txt).join(" | ");
          HZoff177f=1;const y=T.eval("1a");HZoff177f=0;o.off_raw=y.raw;o.off_has=y.p177f===undefined;
          /* the real logger: three old items of step 3 answered right today, then again 25 h later (sim clock) */
          const ids=((HZesc91.ixFull()[2]||{}).ids||[]).slice(0,3).map(id=>"m:"+id),R2=HZescalera._t.S();ids.forEach(id=>{R2.it[id]={l:1,f:0,la:0,s:0,tm:0,h:1,tl:0}});
          const d0=Date.now;let now=Date.now();Date.now=()=>now;try{ids.forEach(id=>{HZescalera.ans(id,1,true,"cold",3);now+=180000});o.v1=HZ177f.ev("1b").nv;T.dirty();o.t1=HZrub172.misiones(1).find(c=>c.id==="1b").txt;
            now+=25*36e5;ids.forEach(id=>{HZescalera.ans(id,1,true,"cold",3);now+=180000});const E=HZ177f.ev("1b");o.v2=E.nv;o.ret=!!E.ret;
            T.dirty();const m=HZrub172.misiones(1).find(c=>c.id==="1b");o.txt=m.txt;o.pips=m.pips;o.P=T.eval("1b").p177f}finally{Date.now=d0}
          o.bytes=JSON.stringify(st.rb172r.b177f).length}catch(e){o.err=String(e&&e.stack||e)}return JSON.stringify(o)})()`);
        const o = JSON.parse(r); OUT.browser = o;
        check('B1 in the page: HZans172r is wrapped, the eval hook runs, the save gains b177f, La escalera still renders Nivel and misiones; kill switch works',
          o.wrapped && o.hook === 'function' && typeof o.p === 'number' && o.B && /^Nivel \d/.test(o.nivel || '') && !!o.mis && o.off_has && !o.err, o);
        check('B2 the real answer logger feeds votes: 3 old items right today = 3 votes and the misión stays open (one day); the same 3 again 25 h later = 6 votes, same-item retention, and it ticks',
          o.v1 === 3 && !/Cumplida/.test(o.t1 || '') && o.v2 === 6 && o.ret === true && /Cumplida/.test(o.txt || '') && o.P >= .9, { v1: o.v1, t1: o.t1, v2: o.v2, ret: o.ret, txt: o.txt, P: o.P, bytes: o.bytes });
        check('B3 no page exceptions', !C.exc.length, C.exc.slice(0, 5));
      } finally { try { await C.close() } catch (_) { } }
    }
  }
  fs.mkdirSync(path.join(__dirname, '..', 'out', 'briefs'), { recursive: true });
  if (!NOSIM) fs.writeFileSync(path.join(__dirname, '..', 'out', 'briefs', 'fx177f_sim.json'), JSON.stringify(OUT, null, 1));
  console.log(fail.length ? 'FAIL ' + fail.length : 'ALL OK ' + ok.length);
  process.exit(fail.length ? 1 : 0);
})();
