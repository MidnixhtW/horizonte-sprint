/* fx177d_test (s177, fight length: hits-to-kill budget). Pure node, no browser (the machine is shared).
   U  step hygiene (applies once, refuses twice, needs cr170a, works before or after fx176c's edit on the same fight line),
      the wiring (cr170a_rt with this step's edit, in a vm: CR170core.battle re-budgets through HZbattle177d), the kill switch.
   G  grid: every partner x partner Nv 1-10 x player Nv 1-20 x route foe x foe Nv 2-6, perfect accuracy, no kits:
      answers needed to win, old (16 + 5 Nv) vs new (budget).
   S  a 30-day learner simulation (3 learners x 3 starters x 12 seeds), the real cr170a core + fx176c's foe turns (if present):
      answers per fight by week, one-answer wins, KO rate, catch windows, kit relevance, reps per session minute, ease ablation.
   C  save compat: st.fx177d is additive, a bad value is rebuilt, an old save keeps every key.
   H  honesty: the runtime never writes the record / marks / rank / pesos / pxp; it changes only the foes' Vida; T in 2..5.
   Usage: node tools/fx177d_test.js [--json out.json] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'creatures170.json'), 'utf8'));
const CR = fs.readFileSync(path.join(__dirname, 'cr170a_rt.js'), 'utf8');
const RT = fs.readFileSync(path.join(__dirname, 'fx177d_rt.js'), 'utf8');
const F176c = path.join(__dirname, 'fx176c_rt.js'), RT176c = fs.existsSync(F176c) ? fs.readFileSync(F176c, 'utf8') : null;
const step = require('./fx177d.js');
const OUT = {};

/* ---------- U0 step hygiene ---------- */
{
  const FIGHT = 'CR170a.S=battle170a({mode,kind,title,who,team:[member170a(s.partner)],foes,hp:st.hp|0,mh,esc,D,base,odMax:odm});';
  const base = '<html><head></head><body><script id="cr170a_rt">' + step.EDITS.map(e => e[0]).join('\n') + '\n' + FIGHT + '</script></body></html>';
  let r1 = false, r2 = false, r3 = false;
  try { step.patch('<html><head></head><body></body></html>') } catch (e) { r1 = /after cr170a/.test(e.message) }
  const p = step.patch(base);
  try { step.patch(p) } catch (e) { r2 = /already/.test(e.message) }
  try { step.patch(base.replace('</script>', step.EDITS[0][0] + '</script>')) } catch (e) { r3 = /matched 2x/.test(e.message) }
  /* fx176c's fight-line edit (not anchored here) and this step's battle edit are independent: either order applies */
  const e176 = [FIGHT, FIGHT + 'try{if(W170a.HZinit176c)CR170a.S=W170a.HZinit176c(CR170a.S)||CR170a.S}catch(_){}'];
  const a = step.patch(base.split(e176[0]).join(e176[1])), b = step.patch(base).split(e176[0]).join(e176[1]);
  check('U0 patch applies once, refuses a second run and a doubled anchor, needs cr170a; independent of fx176c\'s edit order; marker + runtime in',
    r1 && r2 && r3 && p.includes(step.MARK) && p.includes('<script id="fx177d_rt">') && p.includes('function battle1170a(o)') && a === b);
  check('U0b runtime: no Math.random, no network, parses, kill switch constant present', !/Math\.random|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(RT) && /const ON177d=true;/.test(RT) && (() => { try { new Function(RT); return true } catch (_) { return false } })());
}

/* ---------- vm contexts ---------- */
function ctxWith(crSrc, rt177, opts) {
  opts = opts || {};
  const c = { window: { CR170DATA: D }, console, setTimeout, Math, JSON }; c.window.window = c.window; c.globalThis = c.window;
  vm.createContext(c);
  const run = src => vm.runInContext('(function(window,globalThis){' + src + '\n}).call(window,window,window)', c);
  /* with fx176c, its build edit retires cr170a's hidden foe truco (the announced «firme» replaces it): apply that one edit here too */
  if (opts.with176c && RT176c) { const E = require('./fx176c.js').EDITS.find(e => /act==="truco"&&F\.truco/.test(e[0])); if (E) crSrc = crSrc.split(E[0]).join(E[1]) }
  run(crSrc);
  if (opts.st) { c.st = opts.st; c.window.st = opts.st }
  if (opts.with176c && RT176c) run(RT176c);
  if (rt177) run(rt177);
  return c.window;
}
const W = ctxWith(CR, RT, { with176c: true });
const K = W.CR170core, X = W.HZfx177d.core, X6 = W.HZfx176c ? W.HZfx176c.core : null;
if (process.env.FX177D_TUNE) Object.assign(X.tune, JSON.parse(process.env.FX177D_TUNE));   /* exploration only: the shipped tune is the runtime's */
check('U1 cr170a core + fx177d core load without a page' + (X6 ? ' (+ fx176c foe turns)' : ' (fx176c runtime not found: foe turns off)'), !!(K && X && X.scale && X.target));

/* ---------- U2 the wiring: cr170a_rt with this step's edit ---------- */
{
  const patched = step.rep(CR, step.EDITS[0][0], step.EDITS[0][1]);
  const W2 = ctxWith(patched, RT), K2 = W2.CR170core;
  const S = K2.battle({ mode: 'wild', kind: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'cangrejo', lv: 3 }], hp: 0, mh: 27, D: 4, base: 11 });   /* hp 0: the design budget (no Vida cap) */
  const Sc = K2.battle({ mode: 'wild', kind: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'cangrejo', lv: 3 }], hp: 9, mh: 27, D: 4, base: 11 });   /* hurt: the cap shortens it */
  const S0 = W.CR170core.battle({ mode: 'wild', kind: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'cangrejo', lv: 3 }], hp: 27, mh: 27, D: 4, base: 11 });
  /* the kill switch: the same runtime with ON177d=false leaves cr170a's Vida exactly */
  const W3 = ctxWith(patched, RT.replace('const ON177d=true;', 'const ON177d=false;')), S3 = W3.CR170core.battle({ mode: 'wild', kind: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'cangrejo', lv: 3 }], hp: 27, mh: 27, D: 4, base: 11 });
  /* the joiner: CR170core.foeMax is wrapped, passes through without a fx177d fight on screen */
  const fm = K2.foeMax(3, K2.sp.tucan);
  check('U2 wiring: the patched battle170a re-budgets through HZbattle177d (cangrejo Nv3 vs Tucán Nv2: 31 -> 3 answers); at 9/27 Vida the cap shortens it; kill switch = cr170a exactly; foeMax passes through off-fight',
    S.s177d && S.s177d.T[0] === 3 && S.foes[0].max === Math.round(2.65 * 12) && Sc.s177d.T[0] < 3 && /safe-/.test(Sc.s177d.why[0]) && S.foes[0].hp === S.foes[0].max && S3.foes[0].max === S0.foes[0].max && !S3.s177d && fm === 31 && K2.foeMax.__z177d === 1,
    { new: S.foes[0].max, T: S.s177d && S.s177d.T, hurtT: Sc.s177d && Sc.s177d.T, old: S0.foes[0].max, off: S3.foes[0].max, fm });
}

/* ---------- shared formulas ---------- */
const level = xp => 1 + Math.floor(Math.sqrt(xp / 25));
const baseOf = xp => 10 + Math.min(20, level(xp));
const mhOf = xp => 24 + level(xp) * 3;
const ROUTE = D.routes.monte_popa;
const SP = K.sp;
const plainHit = (m, fid, base) => { const s = SP[m.id], f = K.fit(s.type, SP[fid].type); return Math.max(1, Math.round(base * f * (1 + .05 * (m.lv - 1)) * (K.tier[s.r] || 1))) };

/* ---------- G grid ---------- */
{
  const partners = ['tucan', 'cangrejo', 'titi', 'falso', 'tilde', 'trancon'], foes = ROUTE.table.map(r => r.sp);
  const rows = { old: {}, new: {} }, all = { old: [], new: [] };let exact = 0, tot = 0;
  for (const pid of partners) for (let lv = 1; lv <= 10; lv++) for (const nv of [1, 5, 10, 15, 20]) for (const fid of foes) for (let fl = 2; fl <= 6; fl++) {
    const xp = 25 * (nv - 1) * (nv - 1), base = baseOf(xp), m = { id: pid, lv };
    const S = K.battle({ mode: 'wild', kind: 'wild', team: [{ id: pid, lv }], foes: [{ id: fid, lv: fl }], hp: 0, mh: 27, D: 4, base });   /* hp 0: the design budget, before the Vida cap */
    const e = plainHit(m, fid, base), oldN = Math.ceil(S.foes[0].max / e);
    X.scale(S, null); const newN = Math.ceil(S.foes[0].max / e); tot++; if (newN === S.s177d.T[0]) exact++;
    (rows.old[nv] = rows.old[nv] || []).push(oldN); (rows.new[nv] = rows.new[nv] || []).push(newN); all.old.push(oldN); all.new.push(newN);
  }
  const st = a => { const s = a.slice().sort((x, y) => x - y), m = a.reduce((x, y) => x + y, 0) / a.length; return { mean: +m.toFixed(2), med: s[s.length >> 1], min: s[0], max: s[s.length - 1], one: +(a.filter(x => x === 1).length / a.length * 100).toFixed(1) } };
  const byNv = k => Object.fromEntries(Object.keys(rows[k]).map(nv => [nv, st(rows[k][nv])]));
  OUT.grid = { old: st(all.old), new: st(all.new), oldByNv: byNv('old'), newByNv: byNv('new'), exact: exact + '/' + tot };
  console.log('  grid old', JSON.stringify(OUT.grid.old), '\n  grid new', JSON.stringify(OUT.grid.new));
  console.log('  old by player Nv', JSON.stringify(Object.fromEntries(Object.entries(OUT.grid.oldByNv).map(([k, v]) => [k, v.mean + ' (1-answer ' + v.one + '%)']))));
  console.log('  new by player Nv', JSON.stringify(Object.fromEntries(Object.entries(OUT.grid.newByNv).map(([k, v]) => [k, v.mean + ' (1-answer ' + v.one + '%)']))));
  const nvMeansNew = Object.values(OUT.grid.newByNv).map(v => v.mean), nvMeansOld = Object.values(OUT.grid.oldByNv).map(v => v.mean);
  check('G1 grid: new needs T plain hits in every matchup (T hits win, T-1 do not)', exact === tot, OUT.grid.exact);
  check('G2 grid: no 1-answer matchup in the new model (old: ' + OUT.grid.old.one + '%); answers stay in 2..5', OUT.grid.new.one === 0 && OUT.grid.new.min >= 2 && OUT.grid.new.max <= 5);
  check('G3 grid: answers no longer fall with the player level (new mean spread across Nv 1-20 = ' + (Math.max(...nvMeansNew) - Math.min(...nvMeansNew)).toFixed(2) + ', old ' + (Math.max(...nvMeansOld) - Math.min(...nvMeansOld)).toFixed(2) + ')',
    Math.max(...nvMeansNew) - Math.min(...nvMeansNew) < .01 && Math.max(...nvMeansOld) - Math.min(...nvMeansOld) > 1);
  /* type fit is ±1 answer, not a multiple; level is ±1 */
  const cmp = (pid, fid, lv, fl) => { const S = K.battle({ mode: 'wild', team: [{ id: pid, lv }], foes: [{ id: fid, lv: fl }], base: 15 }); X.scale(S, null); return S.s177d.T[0] };
  const fitAdv = cmp('tucan', 'titi', 3, 3), fitNeu = cmp('tucan', 'tucan', 3, 3) /* casa vs casa = 2 */, neutral = cmp('tucan', 'falso', 3, 3), clash = cmp('cangrejo', 'tucan', 3, 3);
  check('G4 type and level move it by one: fit 2 -> ' + fitAdv + ', neutral ' + neutral + ', clash -> ' + clash + '; partner 3 above -> ' + cmp('tucan', 'falso', 6, 3) + ', 2 below -> ' + cmp('tucan', 'falso', 2, 4) + '; Trancón ' + cmp('tucan', 'trancon', 3, 3),
    fitAdv === 2 && neutral === 3 && clash === 4 && cmp('tucan', 'falso', 6, 3) === 2 && cmp('tucan', 'falso', 2, 4) === 4 && cmp('tucan', 'trancon', 3, 3) === 4 && fitNeu === 2);
  /* trainers: El Pelao 5, El Pelao vuelve 7, Seño Yolanda 8 (neutral partner, same level) */
  const tr = (kind, team) => { const S = K.battle({ mode: 'trainer', kind, team: [{ id: 'tilde', lv: 5 }], foes: team.map(([id, lv, form]) => ({ id, lv: 5, form: form || 1 })), base: 15 }); X.scale(S, null); return S.s177d.T };
  const pel = tr('rival', D.trainers.rival1.team), yol = tr('leader', D.trainers.yolanda.team), pel2 = tr('rival', [['titi', 6, 2], ['trancon', 5], ['falso', 5]]);
  const sum = a => a.reduce((x, y) => x + y, 0);
  check('G5 trainer budgets (neutral partner): El Pelao ' + sum(pel) + ' [' + pel + '], El Pelao vuelve ' + sum(pel2) + ' [' + pel2 + '], Seño Yolanda ' + sum(yol) + ' [' + yol + ']',
    sum(pel) >= 4 && sum(pel) <= 6 && sum(yol) >= 6 && sum(yol) <= 9 && sum(pel2) >= 6 && sum(pel2) <= 8, { pel, pel2, yol });
}

/* ---------- S the 30-day learner ---------- */
function mul(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const LEARNERS = { struggling: [.42, .68], typical: [.5, .88], strong: [.68, .95] };
const pTrue = (L, d) => L[0] + (L[1] - L[0]) * (1 - Math.exp(-(d - 1) / 8));
const SEC_FIGHT = 25, SEC_ANSWER = 9, KO_SLACK = 3, KO_TR = 10;   /* encounter intro + result screen; one question read, heard and answered */
function sim(model, learner, starter, seed, opt) {
  opt = opt || {};
  const r = mul(seed), L = LEARNERS[learner];
  let xp = 0, pxp = 0, wins = 0, routeN = 0, cleared = false, yolanda = false, rival2 = false, winsAfter = 0, hic = false;
  let hist = { v: 1, h: [] };
  const F = [];   /* one row per fight */
  for (let d = 1; d <= 30; d++) {
    xp += 300 * (d % 4 === 0 ? 2 : 1);   /* every activity feeds the player level; happy hour doubles it every 4th day */
    const mark = d >= 12 ? 3 : d >= 4 ? 2 : 1;
    const nv = level(xp), mh = mhOf(xp), base = baseOf(xp), ease = d <= 7 ? .4 : 1, Dm = Math.max(1, Math.round(mh * .15 * ease));
    let hp = mh;
    const plan = [];
    for (let i = 0; i < 6; i++) plan.push('wild');
    if (routeN >= 4 && !cleared) plan.splice(3, 0, 'rival');
    if (cleared && !yolanda) plan.push('leader');
    if (cleared && !rival2 && winsAfter >= 2) plan.push('rival2');
    if (cleared) plan.push('noche');
    if (d === 10 && !hic) plan.push('hicotea');
    for (const kind of plan) {
      let form = 1; const raw = 2 + Math.floor(pxp / 3);
      if (raw >= 4 && mark >= 2) form = 2; if (raw >= 7 && mark >= 3) form = 3;
      const lv = Math.min(raw, K.capLv(form));
      let foes, mode = 'wild', k2 = kind;
      if (kind === 'wild') { const w = K.spawn(ROUTE, 8, { tucan: 1, cangrejo: 1, titi: 1, falso: 1, trancon: 1, tilde: 1 }, r); if (K.repel(w.lv, lv, false, false)) { F.push({ d, kind, repel: 1 }); pxp++; wins++; if (!cleared) routeN = Math.min(4, routeN + 1); else winsAfter++; continue } foes = [{ id: w.sp, lv: w.lv }] }
      else if (kind === 'rival') { mode = 'trainer'; foes = D.trainers.rival1.team.map(([id, l, f]) => ({ id, lv: l, form: f || 1 })) }
      else if (kind === 'leader') { mode = 'trainer'; foes = D.trainers.yolanda.team.map(([id, l, f]) => ({ id, lv: l, form: f || 1 })) }
      else if (kind === 'rival2') { mode = 'trainer'; k2 = 'rival'; foes = [['titi', 6, 2], ['trancon', 5, 1], ['falso', 5, 1]].map(([id, l, f]) => ({ id, lv: l, form: f })) }
      else if (kind === 'noche') { foes = [{ id: 'caimancito', lv: Math.max(5, lv - 2) }]; k2 = 'wild' }
      else if (kind === 'hicotea') { foes = [{ id: 'hicotea', lv: Math.max(4, lv - 2) }]; k2 = 'wild' }
      if (hp <= 0) hp = Math.ceil(mh / 2);
      if (opt.fullHp) hp = mh;
      const sp = SP[starter], hp0 = hp / mh;
      let S = K.battle({ mode, kind: k2, team: [{ id: starter, lv, form, skill: sp.skill || 'remove1', uses: 1 + Math.floor(lv / 5) }], foes, hp, mh, esc: 0, D: Dm, base, odMax: 5 });
      if (model === 'new') { const h0 = S.hp; if (opt.noCap) S.hp = 0; X.scale(S, opt.noAcc ? null : X.acc(hist), { ease }); S.hp = h0 }
      if (X6) S = X6.init(S, (seed * 7919 + d * 131 + F.length) >>> 0, ease);
      const stepf = (S0, inp) => X6 ? X6.wrap(K.step, S0, inp, r, K.env0) : K.step(S0, inp, r, K.env0);
      let pred = null, predT = null; if (model === 'new' && S.s177d && X6) { const Ns = S.foes.map(f => X6.dmg(S, f, ease)); pred = X.koP(S.s177d.T, S.s177d.p, S.D, Ns, S.hp + S.esc, X6.tune.golpe, X6.tune.carga); predT = X.koP(S.s177d.T, pTrue(L, d), S.D, Ns, S.hp + S.esc, X6.tune.golpe, X6.tune.carga) }
      const e = foes.map(f => plainHit({ id: starter, lv }, f.id, base)), plain = S.foes.reduce((a, f, i) => a + Math.ceil(f.max / e[i]), 0);
      let answers = 0, windowHit = 0, guard = 0;
      const p = pTrue(L, d);
      while (['win', 'lose'].indexOf(S.phase) < 0 && guard++ < 80) {
        if (S.phase === 'resolve') { S = stepf(S, { t: 'next' }); continue }
        if (S.phase !== 'choose') break;
        const m = S.team[0], kOk = Math.floor(r() * 4), q = { opts: [0, 1, 2, 3].map(i => ({ t: 'o' + i, ok: i === kOk })) };
        const act = (S.turn === 0 && m.used < m.uses) ? 'truco' : (m.sig && m.sigUsed < m.sigUses && S.turn >= 1) ? 'firma' : 'frase';
        S = stepf(S, { t: act, q }); if (S.phase !== 'ask') S = stepf(S, { t: 'frase', q });
        const left = [0, 1, 2, 3].filter(i => i !== kOk && S.removed.indexOf(i) < 0);
        const pe = 1 - (1 - p) * (left.length / 3), right = r() < pe;
        const k = right ? kOk : left[Math.floor(r() * left.length)];
        S = stepf(S, { t: 'pick', k }); answers++;
        if (model === 'new') hist = X.push(hist, right);
        const Fo = S.foes[S.f];
        if (S.mode === 'wild' && Fo && Fo.hp > 0 && Fo.hp <= Fo.max * .6) windowHit = 1;   /* weakened and still there: «invite it now?» */
      }
      if (model === 'old') hist = { v: 1, h: [] };
      hp = S.phase === 'lose' ? Math.ceil(mh * .7) : S.hp;
      const won = S.phase === 'win';
      F.push({ d, kind, hp0, pred, predT, answers, right: S.right, wrong: S.wrong, won, lost: S.phase === 'lose', plain, kit: plain - S.right, window: windowHit, foes: S.foes.length, T: S.s177d ? S.s177d.T : null });
      if (won) { pxp++; wins++; if (kind === 'wild') { if (!cleared) routeN = Math.min(4, routeN + 1); else winsAfter++ }
        if (kind === 'rival') cleared = true; if (kind === 'leader') yolanda = true; if (kind === 'rival2') rival2 = true; if (kind === 'hicotea') hic = true }
    }
  }
  return F;
}
function summarize(rows) {
  const fought = rows.filter(x => !x.repel), wild = fought.filter(x => x.kind === 'wild' || x.kind === 'noche' || x.kind === 'hicotea'), tr = fought.filter(x => x.kind === 'rival' || x.kind === 'leader' || x.kind === 'rival2');
  const mean = (a, f) => a.length ? a.reduce((s, x) => s + f(x), 0) / a.length : 0;
  const byWeek = [1, 2, 3, 4].map(w => { const a = wild.filter(x => Math.min(4, Math.ceil(x.d / 7.5)) === w); return +mean(a.filter(x => x.won), x => x.right).toFixed(2) });
  const ans = fought.reduce((s, x) => s + x.answers, 0), secs = fought.length * SEC_FIGHT + ans * SEC_ANSWER;
  const rw = wild.filter(x => x.won).map(x => x.right), mu = mean(rw.map(v => ({ v })), o => o.v), sd = Math.sqrt(mean(rw.map(v => ({ v })), o => (o.v - mu) * (o.v - mu)));
  return {
    fights: fought.length, repelled: rows.length - fought.length,
    wildRightByWeek: byWeek,
    wildOneAnswerWins: +(wild.filter(x => x.won && x.right === 1).length / Math.max(1, wild.filter(x => x.won).length) * 100).toFixed(1),
    wildAnswers: +mean(wild, x => x.answers).toFixed(2), trainerAnswers: +mean(tr, x => x.answers).toFixed(2),
    koPct: +(fought.filter(x => x.lost).length / Math.max(1, fought.length) * 100).toFixed(1),
    wildKoPct: +(wild.filter(x => x.lost).length / Math.max(1, wild.length) * 100).toFixed(1),
    koLowStartPct: +(fought.filter(x => x.lost && x.hp0 < .5).length / Math.max(1, fought.filter(x => x.lost).length) * 100).toFixed(1),
    trainerKoPct: +(tr.filter(x => x.lost).length / Math.max(1, tr.length) * 100).toFixed(1),
    catchWindowPct: +(wild.filter(x => x.window).length / Math.max(1, wild.length) * 100).toFixed(1),
    kitMattersPct: +(fought.filter(x => x.won && x.kit >= 1).length / Math.max(1, fought.filter(x => x.won).length) * 100).toFixed(1),
    cvWild: +(sd / Math.max(1e-9, mu)).toFixed(2),
    calib: (() => { const a = wild.filter(x => x.pred != null); return a.length ? [+(mean(a, x => x.pred) * 100).toFixed(1), +(mean(a, x => x.predT) * 100).toFixed(1), +(mean(a, x => x.lost ? 1 : 0) * 100).toFixed(1)] : [0, 0, 0] })(),
    repsPerFight: +(ans / Math.max(1, fought.length)).toFixed(2), repsPerMin: +(ans / (secs / 60)).toFixed(2), reps30d: Math.round(ans)
  };
}
function agg(list) { const k = Object.keys(list[0]); const o = {}; for (const key of k) { const v = list.map(x => x[key]); o[key] = Array.isArray(v[0]) ? v[0].map((_, i) => +(v.reduce((s, a) => s + a[i], 0) / v.length).toFixed(2)) : +(v.reduce((s, a) => s + a, 0) / v.length).toFixed(2) } return o }
{
  OUT.sim = {};
  const SEEDS = 12, starters = ['tucan', 'cangrejo', 'titi'];
  for (const L of Object.keys(LEARNERS)) {
    const res = { old: [], new: [], noAcc: [], noCap: [], oldFull: [], newFull: [] };
    for (const s0 of starters) for (let s = 1; s <= SEEDS; s++) {
      const seed = s * 1000 + starters.indexOf(s0) * 17 + L.length;
      res.old.push(summarize(sim('old', L, s0, seed))); res.new.push(summarize(sim('new', L, s0, seed))); res.noAcc.push(summarize(sim('new', L, s0, seed, { noAcc: 1 }))); res.noCap.push(summarize(sim('new', L, s0, seed, { noCap: 1 })));
      res.oldFull.push(summarize(sim('old', L, s0, seed, { fullHp: 1 }))); res.newFull.push(summarize(sim('new', L, s0, seed, { fullHp: 1 })));
    }
    OUT.sim[L] = { old: agg(res.old), new: agg(res.new), newNoAcc: agg(res.noAcc), newNoCap: agg(res.noCap), oldFullHp: agg(res.oldFull), newFullHp: agg(res.newFull) };
    console.log('  [' + L + '] old ', JSON.stringify(OUT.sim[L].old));
    console.log('  [' + L + '] new ', JSON.stringify(OUT.sim[L].new));
    console.log('  [' + L + '] new, no trailing accuracy', JSON.stringify(OUT.sim[L].newNoAcc));
    console.log('  [' + L + '] new, no survivability cap', JSON.stringify(OUT.sim[L].newNoCap));
    console.log('  [' + L + '] full Vida at every fight: KO old ' + OUT.sim[L].oldFullHp.koPct + '% (wild ' + OUT.sim[L].oldFullHp.wildKoPct + '%, trainers ' + OUT.sim[L].oldFullHp.trainerKoPct + '%) -> new ' + OUT.sim[L].newFullHp.koPct + '% (wild ' + OUT.sim[L].newFullHp.wildKoPct + '%, trainers ' + OUT.sim[L].newFullHp.trainerKoPct + '%)');
  }
  const T = OUT.sim.typical, Sg = OUT.sim.struggling, Sr = OUT.sim.strong;
  check('S1 typical learner: right answers per wild win hold steady over the month (new ' + T.new.wildRightByWeek + ', week 4 >= week 1 - 0.3) instead of falling toward 1 (old ' + T.old.wildRightByWeek + ')',
    T.new.wildRightByWeek.every(v => v >= 2) && T.new.wildRightByWeek[3] >= T.new.wildRightByWeek[0] - .3 && T.new.wildRightByWeek[3] > T.old.wildRightByWeek[3] + .8);
  check('S2 one-answer wild wins: typical ' + T.old.wildOneAnswerWins + '% -> ' + T.new.wildOneAnswerWins + '%, strong ' + Sr.old.wildOneAnswerWins + '% -> ' + Sr.new.wildOneAnswerWins + '%',
    T.new.wildOneAnswerWins < T.old.wildOneAnswerWins / 2 && Sr.new.wildOneAnswerWins < Sr.old.wildOneAnswerWins / 2);
  check('S3 retrieval reps per fight up (typical ' + T.old.repsPerFight + ' -> ' + T.new.repsPerFight + '), reps per session minute up (' + T.old.repsPerMin + ' -> ' + T.new.repsPerMin + ')',
    T.new.repsPerFight > T.old.repsPerFight && T.new.repsPerMin > T.old.repsPerMin);
  const koOk = ['struggling', 'typical', 'strong'].every(L => OUT.sim[L].new.wildKoPct <= OUT.sim[L].old.wildKoPct + KO_SLACK && OUT.sim[L].new.wildKoPct <= 12 && OUT.sim[L].new.trainerKoPct <= OUT.sim[L].old.trainerKoPct + KO_TR && OUT.sim[L].new.koPct <= OUT.sim[L].newNoCap.koPct);
  check('S4 longer fights, knockouts held near the old rate: wild KO struggling ' + Sg.old.wildKoPct + '% -> ' + Sg.new.wildKoPct + '% (no cap ' + Sg.newNoCap.wildKoPct + '%), typical ' + T.old.wildKoPct + '% -> ' + T.new.wildKoPct + '% (no cap ' + T.newNoCap.wildKoPct + '%), strong ' + Sr.old.wildKoPct + '% -> ' + Sr.new.wildKoPct + '%; trainers (first try, carried Vida) struggling ' + Sg.old.trainerKoPct + '% -> ' + Sg.new.trainerKoPct + '%, typical ' + T.old.trainerKoPct + '% -> ' + T.new.trainerKoPct + '%, strong ' + Sr.old.trainerKoPct + '% -> ' + Sr.new.trainerKoPct + '% (bars: wild within ' + KO_SLACK + ' points of old and at most 12%; trainers within ' + KO_TR + '; the cap lowers it; a KO costs only the fight, Reintentar is at full Vida)',
    koOk);
  check('S5 «weaken it, then invite it» window in wild fights: typical ' + T.old.catchWindowPct + '% -> ' + T.new.catchWindowPct + '%', T.new.catchWindowPct > T.old.catchWindowPct + 20);
  check('S6 kits matter (Truco / Firma / Racha / picado saved at least one answer): typical ' + T.old.kitMattersPct + '% -> ' + T.new.kitMattersPct + '% of wins', T.new.kitMattersPct > T.old.kitMattersPct);
  check('S7 time-to-kill steadier across the 30 days (CV of right answers per wild win): typical ' + T.old.cvWild + ' -> ' + T.new.cvWild, T.new.cvWild < T.old.cvWild);
  check('S8 the adaptive part is bounded and points the right way: struggling learners get shorter fights than without it (' + Sg.newNoCap.wildAnswers + ' -> ' + Sg.new.wildAnswers + ' answers), strong ones longer than without trailing accuracy (' + Sr.newNoAcc.wildAnswers + ' -> ' + Sr.new.wildAnswers + ')',
    Sg.new.wildAnswers <= Sg.newNoCap.wildAnswers && Sr.new.wildAnswers >= Sr.newNoAcc.wildAnswers);
}

/* ---------- C save compat ---------- */
{
  const a = X.mig(undefined), b = X.mig({ h: 'bad', extra: 5 }), c = X.mig({ v: 1, h: [1, 0, 2, 1, 'x', 1] }), dd = X.mig([1, 2]);
  const old = { xp: 1234, cash: 50, hp: 20, cr170: { v: 1, starter: 'tucan', own: { tucan: { form: 2 } }, seen: { tucan: 1 }, routes: { monte_popa: { n: 3 } } }, br90: { th: .2 }, rb169f: { mk: { 1: 2 } } };
  const before = JSON.stringify(old);
  const W4 = ctxWith(CR, RT, { st: old }); W4.HZbattle177d(W4.CR170core.battle({ mode: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'falso', lv: 3 }], base: 11 }));
  const after = JSON.parse(JSON.stringify(W4.st)); const fx = after.fx177d; delete after.fx177d;
  let h = { v: 1, h: [] }; for (let i = 0; i < 30; i++) h = X.push(h, i % 3 > 0);
  check('C1 save: st.fx177d is additive ({v:1,h:[]} on an old save), every old key and value kept, a bad value is rebuilt (other keys kept), history capped at 12',
    JSON.stringify(after) === before && fx && fx.v === 1 && Array.isArray(fx.h) && fx.h.length === 0 && Array.isArray(a.h) && b.extra === 5 && Array.isArray(b.h) && c.h.join() === '1,0,1,1' && Array.isArray(dd.h) && h.h.length === 12,
    { fx, b, c: c.h });
  /* a fight state from before fx177d (no s177d) still steps; a state already budgeted is never re-budgeted */
  const S = K.battle({ mode: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'falso', lv: 3 }], base: 11 }); X.scale(S, null); const m1 = S.foes[0].max; S.foes[0].hp = 5; X.scale(S, { ok: 12, n: 12 });
  const S2 = K.step(K.battle({ mode: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'falso', lv: 3 }], base: 11 }), { t: 'frase', q: { opts: [{ ok: true }, {}, {}, {}] } });
  check('C2 idempotent: a budgeted fight is not re-budgeted (hp 5 stays); an unbudgeted state still steps', S.foes[0].max === m1 && S.foes[0].hp === 5 && S2.phase === 'ask');
}

/* ---------- H honesty ---------- */
{
  const code = RT.replace(/\/\*[\s\S]*?\*\//g, '');
  const writes = /\b(record|logQ170a|HZbr90|HZescalera|HZrub172|HZstep169f|gainCash|gainXP)\s*\(|st\.(xp|cash|pxp|dex|cr170|rb169f|br90|hp)\s*[=+-]|\.ans\s*\(|\.mark\s*\(/.test(code);
  const S0 = K.battle({ mode: 'wild', team: [{ id: 'titi', lv: 5, form: 2 }], foes: [{ id: 'falso', lv: 4 }], hp: 20, mh: 30, esc: 3, D: 5, base: 17 });
  const S1 = JSON.parse(JSON.stringify(S0)); X.scale(S1, { ok: 12, n: 12 });
  const strip = S => { const o = JSON.parse(JSON.stringify(S)); delete o.s177d; o.foes.forEach(f => { delete f.hp; delete f.max }); return JSON.stringify(o) };
  let minT = 9, maxT = 0;
  for (const mode of ['wild', 'trainer']) for (const kind of ['wild', 'rival', 'leader']) for (const fit of [.5, 1, 2]) for (let dl = -5; dl <= 5; dl++) for (const acc of [null, { ok: 0, n: 12 }, { ok: 12, n: 12 }]) for (const r of ['C', 'E']) for (const tw of ['', 'Trancón']) for (let slot = 0; slot < 3; slot++) {
    const t = X.target({ mode, kind, slot, n: 3, fit, mLv: 5 + dl, fLv: 5, r, twist: tw, acc }).T; minT = Math.min(minT, t); maxT = Math.max(maxT, t) }
  const ease = [X.target({ mode: 'wild', fit: 1, mLv: 3, fLv: 3, acc: { ok: 2, n: 5 } }).T, X.target({ mode: 'wild', fit: 1, mLv: 3, fLv: 3, acc: { ok: 9, n: 10 } }).T, X.target({ mode: 'wild', fit: 1, mLv: 3, fLv: 3, acc: { ok: 3, n: 8 } }).T];
  check('H1 the runtime writes nothing in the learning record, La escalera, Brújula, marks, pesos, XP, creature levels or Vida', !writes);
  check('H2 a budget changes only the foes\' Vida: your Vida, Escudo, miss damage, base hit, kit, odds inputs untouched', strip(S0) === strip(S1) && S1.hp === 20 && S1.esc === 3 && S1.D === 5 && S1.base === 17);
  check('H3 every budget is 2..5 answers per creature (min ' + minT + ', max ' + maxT + '); trailing accuracy only lengthens, and only after 10+ answers at 90%+ (' + ease + ')', minT === 2 && maxT === 5 && ease[0] === 3 && ease[1] === 4 && ease[2] === 3);
  check('H4 rewards do not read the Vida budget (cr170a gains / pay take no foe Vida), so longer fights pay the same per win', !/hp|max/.test(K.gains.toString().replace(/half|floor/g, '')));
}

if (process.argv.includes('--json')) { const f = process.argv[process.argv.indexOf('--json') + 1]; fs.writeFileSync(f, JSON.stringify(OUT, null, 1)); console.log('  wrote ' + f) }
/* ---------- L live (opt-in): node tools/fx177d_test.js --live out/fx177d.html [--port 9443]; fresh headless profile, never the real save ---------- */
(async () => {
  const li = process.argv.indexOf('--live');
  if (li >= 0) {
    const file = path.resolve(process.argv[li + 1]), pi = process.argv.indexOf('--port'), port = pi >= 0 ? +process.argv[pi + 1] : 9443;
    const { launch } = require('./cdp150.js'); const C = await launch(port);
    const J = async (js, ms) => { const r = await C.ev(js, ms || 300000); try { return JSON.parse(r) } catch (e) { return r } };
    try {
      await C.load(file, {});
      for (let i = 0; i < 120; i++) { if (await C.ev('!!(window.HZcr170&&window.HZfx177d&&window.HZbattle177d&&typeof st!=="undefined")')) break; await C.sleep(500) }
      await C.sleep(1500);
      const W = 'const w=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>document.querySelector("#cr170root "+s);const S_=()=>HZcr170.state().S;const notw=()=>{const X=HZcr170.state().ctx;if(X&&X.tw)X.tw.ev=null};';
      const r = await J(`(async()=>{${W}const keys0=Object.keys(st),had=("fx177d" in st);HZcr170.open();await w(300);HZcr170._t.click({dataset:{cr:"pick",id:"tucan"}});await w(300);st.hp=maxHP();
        HZcr170.fight("wild");await w(700);notw();const S0=S_();const info=S0&&S0.s177d?JSON.parse(JSON.stringify(S0.s177d)):null,foe=S0?{id:S0.foes[0].id,lv:S0.foes[0].lv,max:S0.foes[0].max,old:16+5*S0.foes[0].lv}:null;
        let right=0,n=0;for(;n<30;n++){const S=S_();if(!S||["win","lose","caught"].includes(S.phase))break;if(S.phase==="resolve"&&S.nextFoe!=null){q('[data-cr="next"]').click();await w(200);continue}
          q('[data-cr="frase"]').click();await w(250);const S2=S_();if(!S2||S2.phase!=="ask")continue;const k=S2.q.opts.findIndex((o,j)=>o.ok&&!S2.removed.includes(j));q('[data-cr="pick"][data-k="'+k+'"]').click();await w(400);right++}
        await w(300);const S=S_();return JSON.stringify({had,keys0,added:Object.keys(st).filter(k=>keys0.indexOf(k)<0),fx:st.fx177d,info,foe,right,end:S&&S.phase,bar:!!document.querySelector("#cr170root .crfoe"),foeMaxWrapped:!!(CR170core.foeMax&&CR170core.foeMax.__z177d)})})()`);
      console.log('  live', JSON.stringify(r));
      const plainOk = r && r.info && r.end === 'win' && r.right >= 1 && r.right <= r.info.T[0] + 1;
      check('L1 live: a wild fight is budgeted in the page (T ' + (r && r.info && r.info.T) + ', Vida ' + (r && r.foe && r.foe.old) + ' -> ' + (r && r.foe && r.foe.max) + '), won in ' + (r && r.right) + ' right answers; picks feed st.fx177d (' + (r && r.fx && r.fx.h) + '); st.fx177d made at boot (' + (r && r.had) + '), keys added by the fight: ' + (r && JSON.stringify(r.added)) + '; foeMax wrapped; no exceptions',
        plainOk && r.fx && Array.isArray(r.fx.h) && r.fx.h.length === r.right && r.had && r.added.indexOf('fx177d') < 0 && r.foeMaxWrapped && !C.exc.length, { exc: C.exc.slice(0, 3), cons: C.cons.slice(0, 3) });
    } catch (e) { check('L1 live run', false, e.message) } finally { try { C.close() } catch (_) { } }
  }
  console.log('\nfx177d_test: ' + ok.length + ' ok, ' + fail.length + ' failed');
  process.exit(fail.length ? 1 : 0);
})();
