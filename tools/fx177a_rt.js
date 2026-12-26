/* fx177a runtime: frequency-ranked new-phrase queue for La Campaña (window.HZmi124 days[].say / days[].listen, phrase.day).
   Runs right after the course data script (mi124), before fx125 and before fx164b takes its ORIG snapshot, so every reader
   (p122 NP/LP/batches/isSay/laterDay152, fx164b carry/cut, fx167e, the Islas) sees one consistent schedule.
   Method: greedy coverage set cover with an i+1 tier, inside each week, on the days the player has not reached yet.
     For each open day, in order, pick the next phrase among the week's not-yet-placed phrases of the same role (say / listen):
       U = its word families not yet met (es_50k families, tools/vocab.js fam()), gain = sum of corpus weights of U.
       Tier 0: |U| <= UMAX177a (i+1: at most 2 new families in the line). Tier 1: the rest.
       Inside a tier: best gain / |U|^ALPHA177a first (coverage per new family), then more gain, then the authored order.
     A day keeps its number of say and listen slots (same minutes per day, at most 8 to say), a say phrase stays a say phrase.
     Deadlines (built from the data): a phrase used by the authored content of a day (that day's tree reply, curveball and ask-back,
     story lines, the Emily card and the weekly mission quotes) and rescue-kit lines never move LATER than that day; moving earlier
     is always allowed. Day 1 (Parte 1 / Parte 2, D1P1) never changes.
   Save: st.p122.fx177a = {v, from, fz, at} (additive). from = first day reordered (old saves: the day after the last day the
     course or fx164b touched; a fresh course: 2). fz = frozen lists of the days played under this order ({n:{s,l}}), so a later
     data or tuning change never reshuffles a day already met. Nothing else in the save is read or written.
   Kill switch: ON177a = false leaves the authored order untouched on a save with no record; a save that already played days under
     this order keeps those days and gets the authored order for the rest (keep mode), so turning it off never skips or repeats a line.
   Pure parts (plan177a, check177a, from177a) are exported for node tests. */
(function () {
"use strict";
const ON177a = true;
const UMAX177a = 2, ALPHA177a = 1, V177a = 1;

/* fx164b (runs after this step) rewrites day 1 when it still has the s125 shape: day 1 becomes D1 below, p087 leaves day 6 for
   day 1, and the other day-1 lines are appended as listen lines to days 2-7. The planner must (a) keep p087 on day 6, where fx164b
   takes it from, and (b) count what the player really meets: D1 on day 1, the moved lines on their days. fx177a.js checks at build
   time that these literals are still the ones in tools/fx164b_rt.js. */
const S125D1_177a = 'p001,p002,p003,p004,p006,p007,p113,p480';
const D1_177a = ['p009', 'p164a', 'p087', 'p011', 'p010', 'p001', 'p003', 'p004', 'p007', 'p480', 'p017', 'p015'];
const MOVED_177a = { p012: 2, p002: 2, p006: 3, p013: 3, p005: 4, p014: 4, p008: 5, p016: 5, p113: 6, p481: 6, p482: 7 };
function lock164b177a(days) {
  const r1 = days.find(r => r.day === 1);
  if (!r1 || (r1.say || []).join() !== S125D1_177a) return {};
  const extra = {}; Object.keys(MOVED_177a).forEach(id => (extra[MOVED_177a[id]] = extra[MOVED_177a[id]] || []).push(id));
  return { pin: { p087: 6 }, extra, day1: D1_177a.slice() };
}
/* what the player meets once fx164b has run (for the metrics and the live check) */
function as164b177a(plan) {
  const L = lock164b177a(plan); if (!L.day1) return plan;
  return plan.map(r => {
    if (r.day === 1) return { day: 1, week: r.week, say: D1_177a.slice(0, 10), listen: D1_177a.slice(10) };
    const say = r.say.filter(id => id !== 'p087' || r.day !== 6), listen = r.listen.filter(id => !(id in MOVED_177a)).concat(L.extra[r.day] || []);
    return { day: r.day, week: r.week, say, listen } });
}

/* days: [{day, week, say:[], listen:[]}] in authored order. lex: {w:[weights], f:{id:[family idx]}, dl:{id:day}}.
   lock: {from, fz:{n:{s,l}}, pin:{id:day}, extra:{n:[ids met that day besides]}, day1:[ids met on day 1]}.
   Returns [{day, week, say, listen}] (new arrays; ids kept, roles kept). */
function plan177a(days, lex, lock, opt) {
  opt = opt || {}; lock = lock || {};
  const umax = opt.umax != null ? opt.umax : UMAX177a, alpha = opt.alpha != null ? opt.alpha : ALPHA177a;
  /* keep: authored order for every open day (no frequency ranking), frozen days still honoured. With no frozen day it gives the
     authored lists exactly; with frozen days it re-deals the rest of the week in authored order, so nothing played is lost or doubled */
  const keep = !!opt.keep;
  const from = Math.max(2, lock.from || 2), fz = lock.fz || {}, pin = lock.pin || {}, extra = lock.extra || {}, day1 = lock.day1;
  const W = lex.w, F = lex.f, DL = Object.assign({}, lex.dl || {}); for (const id in pin) DL[id] = Math.min(DL[id] == null ? 99 : DL[id], pin[id]);
  const known = new Set(), learn = id => (F[id] || []).forEach(f => known.add(f));
  const out = days.map(r => ({ day: r.day, week: r.week, say: (r.say || []).slice(), listen: (r.listen || []).slice() }));
  const byDay = {}; out.forEach(r => byDay[r.day] = r);
  const all = new Set(); days.forEach(r => (r.say || []).concat(r.listen || []).forEach(id => all.add(id)));
  /* frozen ids belong to their frozen day wherever they were authored */
  const frozenIds = new Set();
  for (const k in fz) { const r = byDay[+k]; if (!r || +k < from) continue;
    const s = (fz[k].s || []).filter(id => all.has(id)), l = (fz[k].l || []).filter(id => all.has(id));
    r.say = s; r.listen = l; r.fz = true; s.concat(l).forEach(id => frozenIds.add(id)); }
  const weeks = [...new Set(days.map(r => r.week))].sort((a, b) => a - b);
  let carry = { say: [], listen: [] };   /* only under data drift: phrases with no open slot left in their week */
  for (const w of weeks) {
    const wd = days.filter(r => r.week === w).map(r => r.day).sort((a, b) => a - b);
    const open = wd.filter(n => n !== 1 && n >= from && !byDay[n].fz);
    const pool = { say: carry.say.slice(), listen: carry.listen.slice() }; carry = { say: [], listen: [] };
    const slots = {};
    /* the week's movable phrases: authored on any day >= from of this week (frozen days included), minus the frozen ones */
    days.filter(r => r.week === w && r.day !== 1 && r.day >= from).forEach(r => {
      if (open.includes(r.day)) slots[r.day] = { say: (r.say || []).length, listen: (r.listen || []).length };
      (r.say || []).forEach(id => { if (!frozenIds.has(id)) pool.say.push(id) });
      (r.listen || []).forEach(id => { if (!frozenIds.has(id)) pool.listen.push(id) }); });
    /* authored order breaks ties: pool order = original order */
    const ord = {}; pool.say.concat(pool.listen).forEach((id, i) => { if (!(id in ord)) ord[id] = i });
    ['say', 'listen'].forEach(k => { pool[k] = pool[k].filter((id, i, a) => a.indexOf(id) === i) });
    for (const n of wd) {
      const r = byDay[n];
      (extra[n] || []).forEach(learn);
      if (!open.includes(n)) { (n === 1 && day1 ? day1 : r.say.concat(r.listen)).forEach(learn); continue }
      r.say = []; r.listen = [];
      const left = { say: slots[n].say, listen: slots[n].listen };
      /* a pinned phrase sits on its day, first */
      if (!keep) ['say', 'listen'].forEach(k => pool[k].filter(id => pin[id] === n).forEach(id => { r[k].push(id); left[k]--; pool[k] = pool[k].filter(x => x !== id); learn(id) }));
      const rest = open.filter(e => e >= n);
      /* Hall check per role: taking a phrase whose deadline is after day e uses a slot that a deadline <= e may need.
         lim = the first day e where need(e) == cap(e) - 1 would break; only phrases due by then may take the slot. */
      const dl = id => { const x = DL[id]; return x == null ? 99 : Math.max(x, n) };
      const limOf = k => {
        let cap = 0; for (const e of rest) {
          cap += e === n ? left[k] - 1 : slots[e][k];
          let need = 0; for (const x of pool[k]) if (dl(x) <= e) need++;
          if (need > cap) return e; }
        return 99 };
      while (left.say > 0 || left.listen > 0) {
        let best = null;
        for (const k of ['say', 'listen']) {
          if (left[k] <= 0) continue;
          const lim = limOf(k);
          for (const id of pool[k]) {
            if (dl(id) > lim || (pin[id] && pin[id] !== n)) continue;
            const fs = keep ? [] : (F[id] || []).filter(f => !known.has(f)), u = fs.length;
            const gain = fs.reduce((a, f) => a + (W[f] || 0), 0);
            const c = { k, id, tier: keep || u <= umax ? 0 : 1, sc: u ? gain / Math.pow(u, alpha) : 0, gain, o: ord[id] };
            if (!best || c.tier < best.tier || (c.tier === best.tier && (c.sc > best.sc + 1e-12 ||
                (Math.abs(c.sc - best.sc) <= 1e-12 && (c.gain > best.gain + 1e-12 || (Math.abs(c.gain - best.gain) <= 1e-12 && c.o < best.o)))))) best = c; } }
        if (!best) break;
        r[best.k].push(best.id); left[best.k]--; pool[best.k] = pool[best.k].filter(x => x !== best.id); learn(best.id); }
    }
    /* anything left (only when the data changed under a frozen save): the next open day takes it, never dropped */
    carry = { say: pool.say, listen: pool.listen };
  }
  if (carry.say.length || carry.listen.length) { const last = out[out.length - 1]; last.say = last.say.concat(carry.say); last.listen = last.listen.concat(carry.listen); }
  out.forEach(r => delete r.fz);
  return out;
}

/* the new plan must hold exactly the authored ids, each once, in its authored role; locked days unchanged; deadlines kept */
function check177a(days, plan, lex, lock) {
  const err = [], from = Math.max(2, (lock && lock.from) || 2), fz = (lock && lock.fz) || {};
  const role = {}, seen = {};
  days.forEach(r => { (r.say || []).forEach(id => role[id] = 'say'); (r.listen || []).forEach(id => role[id] = 'listen') });
  plan.forEach(r => { ['say', 'listen'].forEach(k => r[k].forEach(id => {
    if (seen[id]) err.push('dup ' + id); seen[id] = r.day;
    if (role[id] !== k) err.push('role ' + id);
    const dl = lex.dl && lex.dl[id]; if (dl != null && r.day > dl && !(fz[r.day])) err.push('deadline ' + id + ' d' + r.day + '>' + dl);
    const pn = lock && lock.pin && lock.pin[id]; if (pn && r.day !== pn && r.day >= from && pn >= from && !fz[r.day] && !fz[pn]) err.push('pin ' + id); })) });
  Object.keys(role).forEach(id => { if (!seen[id]) err.push('lost ' + id) });
  days.forEach((r, i) => { const p = plan[i]; if (r.day === 1 || r.day < from) {
    if (JSON.stringify(r.say) !== JSON.stringify(p.say) || JSON.stringify(r.listen) !== JSON.stringify(p.listen)) err.push('locked day changed ' + r.day) }
    const wk = r.week; if (p.week !== wk) err.push('week ' + r.day);
    if (p.say.length > Math.max(8, (r.say || []).length)) err.push('say>8 d' + r.day); });
  /* a phrase only moves inside its week */
  const wkOf = {}; days.forEach(r => (r.say || []).concat(r.listen || []).forEach(id => wkOf[id] = r.week));
  plan.forEach(r => r.say.concat(r.listen).forEach(id => { if (wkOf[id] !== r.week && !fz[r.day]) err.push('week move ' + id) }));
  return err;
}

/* a day record the player has really used (p122 DR(n) also makes empty {st:{},sown:[],log:[],res:0} records for days only looked at) */
function touched177a(R) {
  return !!(R && typeof R === 'object' && (R.done || R.p1 || R.rec || (R.st && typeof R.st === 'object' && Object.keys(R.st).length) || (R.log && R.log.length) || (R.sown && R.sown.length) || R.res));
}
/* the days a save has used: course day records with content, and every day fx164b decided for or carried into */
function touchedDays177a(save) {
  const c = save && save.p122 && save.p122.campana, cp = save && save.fx164b && save.fx164b.cp, out = new Set();
  const ok = n => n >= 1 && n <= 30;
  if (c && c.days && typeof c.days === 'object') Object.keys(c.days).forEach(k => { if (ok(+k) && touched177a(c.days[k])) out.add(+k) });
  if (cp) [cp.dec, cp.cut, cp.carry].forEach(o => { if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (ok(+k)) out.add(+k) }) });
  if (cp && cp.now && cp.now.ids && cp.now.ids.length) out.add(30);
  return [...out].sort((a, b) => a - b);
}
/* first day the new order may change, from an old save: after the last day it has used (a fresh course: 2) */
function from177a(save) {
  const t = touchedDays177a(save);
  return Math.min(31, Math.max(2, (t.length ? t[t.length - 1] : 1) + 1));
}

/* a save that has already met days under this step (its record) */
function hasRec177a(S) { const r = S && S.p122 && S.p122.fx177a; return !!(r && typeof r === 'object' && r.from >= 2) }
const API177a = { plan177a, check177a, from177a, touched177a, touchedDays177a, hasRec177a, lock164b177a, as164b177a, ON177a, UMAX177a, ALPHA177a, V177a, S125D1_177a, D1_177a, MOVED_177a };
if (typeof module !== 'undefined' && module && module.exports) module.exports = API177a;
if (typeof window === 'undefined' || !window) return;
window.HZfx177a = API177a;
/* kill switch (review fix): off and no record = the authored order, nothing written. Off on a save that already played days under
   this order = keep mode: played (frozen) days stay as played and the rest goes back to the authored order, so no line is skipped
   or dealt twice */
let ST0_177a = null; try { ST0_177a = st } catch (_) {}
if (!ON177a && !hasRec177a(ST0_177a)) return;
const KEEP177a = !ON177a;

/* ---------- page glue ---------- */
const LEX177a = window.HZlex177a; const LOG177a = { applied: false, from: null, moved: 0, frozen: 0, err: null, mode: KEEP177a ? 'keep' : 'rank' };
API177a.log = LOG177a;
const td177a = () => { try { return today() } catch (_) { return new Date().toISOString().slice(0, 10) } };
function rec177a() {
  const S = st; S.p122 = S.p122 || {};
  let r = S.p122.fx177a;
  if (!r || typeof r !== 'object' || !(r.from >= 2)) { r = S.p122.fx177a = { v: V177a, from: Math.max(2, from177a(S)), fz: {}, at: td177a() } }
  if (!r.fz || typeof r.fz !== 'object') r.fz = {};
  return r }
function apply177a() {
  const d = window.HZmi124; if (!d || !Array.isArray(d.days) || !Array.isArray(d.phrases) || !LEX177a) return false;
  const days = d.days.map(x => ({ day: x.day, week: x.week, say: (x.say || []).slice(), listen: (x.listen || []).slice() }));
  const r = rec177a(), lock = Object.assign({ from: r.from, fz: r.fz }, lock164b177a(days));
  const t0 = Date.now(); let plan = plan177a(days, LEX177a, lock, { keep: KEEP177a }), err = check177a(days, plan, LEX177a, lock);
  /* a ranked plan that fails its check falls back to keep mode (frozen days honoured), never straight to the authored lists */
  if (err.length && !KEEP177a) { LOG177a.fallback = err.slice(0, 8); LOG177a.mode = 'keep'; plan = plan177a(days, LEX177a, lock, { keep: true }); err = check177a(days, plan, LEX177a, lock) }
  LOG177a.ms = Date.now() - t0;
  if (err.length) { LOG177a.err = err.slice(0, 8); return false }
  const P = {}; d.phrases.forEach(p => P[p.id] = p);
  plan.forEach((p, i) => { const x = d.days[i]; ['say', 'listen'].forEach(k => p[k].forEach((id, j) => { if (x[k][j] !== id) LOG177a.moved++ }));
    x.say = p.say; x.listen = p.listen; x.new_phrases = p.say.concat(p.listen);
    x.new_phrases.forEach(id => { if (P[id]) P[id].day = x.day }) });
  PLAN177a = plan; LOG177a.applied = true; LOG177a.from = r.from; return true }
let PLAN177a = null;
/* a day the player has reached keeps its lists for good: this step's lists, before fx164b's cut / carry (fx164b re-applies those
   from its own save on top, so a cut phrase is never dealt twice) */
function freeze177a(n) {
  try { const r = rec177a(); n = +n; if (!PLAN177a || !(n >= r.from && n <= 30) || r.fz[n]) return false;
    const x = PLAN177a[n - 1]; if (!x) return false; r.fz[n] = { s: x.say.slice(), l: x.listen.slice() }; LOG177a.frozen++; return true } catch (_) { return false } }
function freezeTouched177a() { try { touchedDays177a(st).forEach(freeze177a) } catch (_) {} }
try {
  if (apply177a()) {
    freezeTouched177a();
    if (window.HZbus && window.HZbus.on) window.HZbus.on('camp125', e => { try { if (e && freeze177a(e.day)) { try { save() } catch (_) {} } } catch (_) {} });
  }
} catch (e) { LOG177a.err = [String(e && e.stack || e)] }
})();
