/* fx177h test (pure node, no browser): node tools/fx177h_test.js [--learners N] [--quick]
   1 acceptability: on the real course data every new wrong option passes the «also correct here» table (the old picker is
     judged by the same table for comparison)
   2 a learner simulation, old vs new pickers, 30 course days, known true memory (FSRS-shaped, per-item difficulty), the game's
     own FSRS, Repaso plan, check batches, 🔁 Otra oportunidad and one 💭 Recuerdo a day. Only the pickers differ.
   3 save compatibility, kill switch, patch contract (anchors once, refuses twice). */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'mi_espanol.json'), 'utf8'));
const ACC = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'fx177h_acc.json'), 'utf8'));
const { make177h, N177h, near177h, sim177h } = require('./fx177h_rt.js');
const SRC = fs.readFileSync(path.join(__dirname, 'p122_campana.js'), 'utf8');
const lit = (re) => { const m = SRC.match(re); if (!m) throw new Error('literal not found ' + re); return (0, eval)('(' + m[1] + ')') };
const FNSIT = lit(/const FNSIT=(\{[\s\S]*?\]\});/), SITPH = lit(/const SITPH=(\{[\s\S]*?\]\});/), SIT2 = lit(/const SIT2=(\{[\s\S]*?\]\});/);
const K159 = (0, eval)('(' + fs.readFileSync(path.join(__dirname, 'fx159a_rt.js'), 'utf8').match(/const K159a=(\[[\s\S]*?\n\]);/)[1] + ')');
const SITFIX = { "¿Cómo estás?": ["Ves a Fredo en la puerta. ¿Qué le preguntas?"], "O sea...": ["Fredo te pregunta algo y necesitas un segundo para pensar. ¿Qué dices?"], "Ajá, ajá.": ["Fredo te cuenta una historia larga. ¿Cómo le muestras que lo escuchas?"], "Tengo veinticuatro años.": ["La tía Tachi te pregunta cuántos años tienes."] };
const A = process.argv.slice(2), QUICK = A.includes('--quick');
const NL = +(A[A.indexOf('--learners') + 1] || 0) || (QUICK ? 40 : 200);
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m) } else console.log('ok   ' + m) };

/* ---------- course helpers (same rules as p122_campana.js) ---------- */
const BY = {}; D.phrases.forEach(p => BY[p.id] = p);
const okP = id => BY[id] && String(BY[id].es).indexOf('[') < 0;
const clean = es => String(es || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const PN = {}; D.phrases.forEach(p => PN[N177h(p.es)] = p.id);
const CUE = {}; D.trees.forEach(t => t.questions.forEach(q => { if (/^\s*\(/.test(q.es)) return; q.answers.forEach(a => { const id = PN[N177h(clean(a.es))]; if (id && !CUE[id]) CUE[id] = { who: q.who, es: q.es, en: q.en } }) }));
const hsh = (s, k) => { let h = 2166136261 ^ k; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return (h >>> 0) / 4294967296 };
const voiced = id => hsh(id, 7) < .85, pic = id => hsh(id, 11) < .2;   /* stand-ins: most course lines have a clip; a fifth have a picture */
const sitFor = p => (SITFIX[p.es]) || SITPH[p.es] || FNSIT[p.fn] || FNSIT.react;
const sitAlt = (p, was) => { const w = was && was[0]; return [SIT2[p.fn], SITPH[p.es], FNSIT[p.fn], SIT2.react, FNSIT.react].find(x => x && x[0] !== w) || FNSIT.react };
const dayRec = n => D.days[n - 1];
const NP = n => (dayRec(n).say || dayRec(n).new_phrases || []).filter(okP);
const LP = n => { const r = dayRec(n), s = r.say || []; return (r.listen || (r.new_phrases || []).filter(id => s.indexOf(id) < 0)).filter(okP) };
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 } }
const shuf = (a, r) => a.map(x => [r(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const uniq = a => a.filter((x, i) => a.indexOf(x) === i);

/* ---------- pickers: OLD (copied from the shipped code) and NEW (fx177h with the old one as fallback) ---------- */
function oldMk(id, pool, avoid, r) {
  const p = BY[id]; pool = shuf(uniq(pool), r).filter(x => x !== id && okP(x) && !near177h(BY[x].es, p.es));
  const fresh = L => avoid ? L.filter(x => !avoid.has(x)).concat(L.filter(x => avoid.has(x))) : L;
  const diff = fresh(pool.filter(x => BY[x].fn !== p.fn)); const dd = (diff.length >= 2 ? diff : fresh(pool)).slice(0, 2); if (avoid) dd.forEach(x => avoid.add(x)); return dd
}
function newMk(E, id, pool, avoid, r, ctx) {
  const p = BY[id]; pool = shuf(uniq(pool), r).filter(x => x !== id && okP(x) && !near177h(BY[x].es, p.es));
  const fresh = L => avoid ? L.filter(x => !avoid.has(x)).concat(L.filter(x => avoid.has(x))) : L;
  let dd = E.pick(id, fresh(pool), Object.assign({ avoid }, ctx)); let fb = false;
  if (!dd || dd.length < 2) { fb = true; const diff = fresh(pool.filter(x => BY[x].fn !== p.fn)); dd = (diff.length >= 2 ? diff : fresh(pool)).slice(0, 2) }
  if (avoid) dd.forEach(x => avoid.add(x)); return { dd, fb }
}
function oldCp(P, r) { const pool = D.phrases.filter(x => x.id !== P.id && x.es && x.fn !== P.fn && String(x.es).indexOf('[') < 0); const o = [P.id]; for (let g = 0; g < 40 && o.length < 3; g++) { const x = pool[Math.floor(r() * pool.length)]; if (x && o.indexOf(x.id) < 0 && !o.some(y => BY[y].es === x.es)) o.push(x.id) } return o.slice(1) }
const modeOf = (id, audio) => CUE[id] ? 'cue' : audio && voiced(id) ? 'heard' : 'sit';
const ctxOf = (id, mode, sit) => ({ mode, cue: mode === 'cue' ? CUE[id] : null, sit: sit || sitFor(BY[id]) });

/* ===================== 1. acceptability on the real data ===================== */
function engine(r, met, day, conf, rnow) { return make177h({ phrases: D.phrases, trees: D.trees, acc: ACC, K: K159, rnd: r, met: met || (() => true), day: day || (() => 10), conf: conf || null, rnow: rnow || null }) }
{
  const r = rng(177), JUDGE = engine(rng(1));
  let qn = 0, oldBad = 0, newBad = 0, newFb = 0, oldSame = 0, newSame = 0, regN = 0;
  const modes = { cue: 0, heard: 0, sit: 0, gloss: 0 };
  for (let n = 1; n <= 30; n++) {
    const pool = []; for (let k = 1; k <= Math.min(30, n); k++) pool.push(...NP(k), ...LP(k));
    for (const id of NP(n)) for (const m of ['cue', 'heard', 'sit', 'gloss']) {
      if (m === 'cue' && !CUE[id]) continue;
      const E = engine(r, null, () => n), ctx = ctxOf(id, m);
      for (let rep = 0; rep < 3; rep++) {
        qn++; modes[m]++;
        const od = m === 'gloss' ? oldCp(BY[id], r) : oldMk(id, pool, null, r);
        const nn = m === 'gloss' ? { dd: (E.cpOpts(BY[id], false) || []).filter(o => !o.ok).map(o => PN[N177h(o.es)]), fb: false } : newMk(E, id, pool, null, r, ctx);
        if (m === 'gloss' && nn.dd.length < 2) { nn.fb = true; nn.dd = oldCp(BY[id], r) }
        const jc = Object.assign({}, ctx, { who: m === 'cue' ? CUE[id].who : m === 'sit' ? JUDGE.sitWho(ctx.sit) : null });
        const bad = dd => dd.some(x => JUDGE.accepts(BY[id], BY[x], m, jc));
        if (bad(od)) oldBad++;
        if (nn.fb) newFb++; else if (bad(nn.dd)) newBad++;
        oldSame += od.filter(x => BY[x].fn === BY[id].fn).length; newSame += nn.dd.filter(x => BY[x].fn === BY[id].fn).length;
        if (JUDGE.isEld(jc.who)) regN++;
      }
    }
  }
  console.log(`\n[1] ${qn} questions (${JSON.stringify(modes)}), ${regN} with an elder in front`);
  console.log(`    old: ${(100 * oldBad / qn).toFixed(1)}% had a wrong option that the table calls also right here; same-job wrong options ${(oldSame / qn).toFixed(2)}/question`);
  console.log(`    new: ${(100 * newBad / qn).toFixed(1)}% (fallback to the old picker on ${(100 * newFb / qn).toFixed(1)}%); same-job wrong options ${(newSame / qn).toFixed(2)}/question`);
  ok(newBad === 0, 'new picker never shows an also-right line as wrong (when it answers)');
  ok(newSame > oldSame * 1.5, 'new picker uses same-job (confusable) wrong options far more often');
  /* spot checks of the moments named in the brief */
  const E = engine(rng(5), null, () => 10), P = id => BY[id];
  const greet = E.pick('p009', ['p012', 'p013', 'p453', 'p130', 'p231', 'p054', 'p276'], { mode: 'sit', sit: FNSIT.greet });
  ok(greet && greet.indexOf('p012') < 0 && greet.indexOf('p013') < 0 && greet.indexOf('p054') < 0 && greet.indexOf('p276') < 0, '«¿Cómo saludas?»: no other greeting (Buenos días / Buenas noches / ¡Qué gusto verla! / ¡Bendición!) is ever a wrong option: ' + greet);
  ok(greet && greet[0] === 'p453', '«¿Cómo saludas?»: the goodbye «¡Chao!» comes first (arriving vs leaving)');
  const rp = E.pick('p001', ['p002', 'p003', 'p005', 'p130', 'p231', 'p088', 'p450'], { mode: 'sit', sit: SITPH['¿Me repite, por favor?'] });
  ok(rp && rp[0] === 'p002' && rp.every(x => P(x).reg === 'tú'), 'Rina did not hear: the tú twin «¿Me repites?» is the first wrong option, every wrong option is a tú line: ' + rp);
  const cue = E.pick('p087', ['p088', 'p089', 'p090', 'p446', 'p130', 'p231'], { mode: 'cue', cue: { who: 'rina', es: '¡Ay, mijo, llegaste! ¿Cómo estás?' } });
  ok(cue && cue[0] === 'p088' && cue.indexOf('p089') < 0 && cue.indexOf('p090') < 0 && cue.indexOf('p446') < 0, 'Rina asks ¿Cómo estás?: «Bien, bien. ¿Y tú?» is wrong by register; «Aquí, en la lucha» / «Todo bien por acá» never: ' + cue);
  const cueC = E.pick('p088', ['p087', 'p089', 'p090', 'p130', 'p231'], { mode: 'cue', cue: { who: 'cousins', es: '¿Qué más, primo? ¿Cómo estás?' } });
  ok(!cueC || (cueC.indexOf('p087') < 0 && cueC.indexOf('p089') < 0 && cueC.indexOf('p090') < 0), 'a cousin asks ¿Cómo estás?: no usted twin or other «bien» reply as wrong: ' + cueC);
  const Eb = engine(rng(5), null, () => 25);
  ok(!Eb.isEld('baye') && E.isEld('baye') && E.isEld('rina'), 'Baye stops being an usted elder from day 23 (he invites tú)');
  const heard = E.pick('p449', ['p450', 'p461', 'p130', 'p231', 'p009'], { mode: 'heard' });
  ok(heard && heard[0] === 'p450', '🎧 «Cuídese»: «Cuídate» is the first wrong option (hear the -se): ' + heard);
  const gl = E.pick('p449', ['p450', 'p461', 'p452', 'p130', 'p231'], { mode: 'gloss' });
  ok(gl && gl.indexOf('p450') < 0 && gl.indexOf('p461') < 0, '«¿Cómo se dice? Take care.»: neither «Cuídate» nor «Cuídate mucho» is a wrong option: ' + gl);
  const rights = D.trees.find(t => t.id === 't06').ask_back[2], others = []; D.trees.forEach(t => { if (t.id !== 't06') t.ask_back.forEach(b => others.push({ es: clean(b.es), en: b.en })) });
  const abw = E.ab({ es: clean(rights.es) }, others, 'cousins');
  ok(abw && abw.every(o => (ACC.abGeneric || []).map(N177h).indexOf(N177h(o.es)) < 0), 'ask-back: no generic ask-back is a wrong option');
  ok(abw && /favorit/.test(N177h(abw[0].es)), 'ask-back «¿Cuál es su comida favorita…?»: the most similar wrong one is another «… favorito?»: ' + (abw && abw[0].es));
  const abg = E.ab({ es: '¿Y usted cómo está?' }, others, 'rina'), abp = E.ab({ es: '¿Y qué más?' }, others, 'cousins');
  ok(abg && abg.every(o => D.phrases.some(p => p.es === o.es && p.reg === 'tú' && p.fn === 'ask-back')),'generic ask-back to Rina: only tú ask-backs from the course are wrong options: ' + (abg && abg.map(o => o.es)));
  ok(abp && abp.every(o => (ACC.abGeneric || []).map(N177h).indexOf(N177h(o.es)) < 0), 'generic ask-back to a cousin: another tree\'s topic question, never a generic one: ' + (abp && abp.map(o => o.es)));
  const sm = E.pick('p058', ['p067', 'p099', 'p035', 'p088', 'p009', 'p130'], { mode: 'sit', sit: ['Llega un señor mayor a la casa. ¿Qué le dices?'] });
  ok(sm && sm.every(x => P(x).reg === 'tú' || ['cousins', 'emily', 'tari'].indexOf(P(x).who) >= 0) && sm.indexOf('p067') < 0 && sm.indexOf('p009') < 0, '«Llega un señor mayor»: an elder; only tú or peer lines («¡Ajá, primo!») are wrong, never «¡Hola!» or a line you only hear: ' + sm);
  const nm = E.pick('p053', ['p055', 'p098', 'p099', 'p130', 'p231'], { mode: 'cue', cue: { who: 'rina', es: '¡Ay, mijo, llegaste! ¿Cómo estás?' } });
  ok(nm && nm.some(x => E.elderWrong('p053', x, 'rina')) && !nm.every(x => E.elderWrong('p053', x, 'rina')), 'Rina at the door: one wrong option is a line for someone else («¡Hola, tía Tachi!», «¡Ajá, primo!», «¡Qué gusto verlo, Baye!»), never both (the usted rule alone must not answer it): ' + nm);
  /* review fix: over every elder family line, the two wrong options are never BOTH register / addressee misses when another honest one exists */
  { let n2 = 0, both = 0; const Er = engine(rng(31), null, () => 10);
    for (const id of Object.keys(CUE)) { if (!okP(id) || !Er.isEld(CUE[id].who)) continue; const pool = D.phrases.map(p => p.id).filter(x => x !== id && okP(x));
      for (let k = 0; k < 3; k++) { const dd = Er.pick(id, shuf(pool, rng(k + 1)), { mode: 'cue', cue: CUE[id] }); if (!dd) continue; n2++; if (dd.every(d => Er.elderWrong(id, d, CUE[id].who))) both++ } }
    ok(n2 > 0 && both === 0, `elder family lines: knowing «usted» alone never answers a check (${both} of ${n2} had two register-only wrong options)`) }
  /* review fix: «¿Cómo te sientes?» answers and other cross-job fits are never wrong options */
  { const fe = []; for (let k = 0; k < 20; k++) { const x = engine(rng(50 + k)).pick('p092', ['p087', 'p088', 'p089', 'p090', 'p446', 'p215', 'p009', 'p453', 'p012'], { mode: 'sit', sit: FNSIT.feelings }); if (x) fe.push(...x) }
    ok(fe.length && fe.every(x => ['p087', 'p088', 'p089', 'p090', 'p446', 'p215'].indexOf(x) < 0), '«Te preguntan cómo te sientes»: «Todo bien por acá», «Aquí, en la lucha», «¡Qué calor!» … are never wrong options');
    const re = []; for (let k = 0; k < 20; k++) { const x = engine(rng(80 + k)).pick('p030', ['p011', 'p009', 'p453', 'p012', 'p166'], { mode: 'sit', sit: FNSIT.react }); if (x) re.push(...x) }
    ok(re.length && re.indexOf('p011') < 0, '«Tu primo te cuenta algo»: «¡Ajá! ¿Y entonces?» is never a wrong option') }
  const ask = E.pick('p113', ['p112', 'p115', 'p039', 'p231', 'p130', 'p009'], { mode: 'sit', sit: FNSIT['ask-back'] });
  ok(ask && ask.every(x => !/\?/.test(P(x).es)), '«Ahora pregunta tú»: no question is ever a wrong option: ' + ask);
  const vague = E.pick('p069', ['p130', 'p231', 'p009'], { mode: 'sit', sit: FNSIT.emily });
  ok(vague === null, '«Estás con Emily» (too vague to call anything wrong): the old picker runs');
  /* honesty guard: the new picker never makes a check easier — over every question it adds at least as many same-job options */
  const conf = es => es === BY.p001.es ? new Set([N177h(BY.p436.es)]) : null, Ec = engine(rng(9), null, () => 10, conf);
  const cf = Ec.pick('p001', ['p436', 'p002', 'p003', 'p130', 'p231'], { mode: 'heard' });
  ok(cf && cf.indexOf('p436') >= 0, 'his own past mix-up («¿Cómo?» picked for «¿Me repite, por favor?») is one of the two wrong options: ' + cf);
}

/* ===================== 2. learner simulation ===================== */
const FA = 19 / 81, DE = -0.5, W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const Rof = (t, S) => S > 0 ? Math.pow(1 + FA * Math.max(0, t) / S, DE) : 0;
function review(c, g, now) {   /* the game's FSRS (tools/fx120_rt.js), times in days */
  if (!c || !c.S) return { D: clamp(W[4] - (g - 3) * W[5], 1, 10), S: W[g - 1], t: now };
  const R = Rof(now - c.t, c.S); let Dd = c.D - W[6] * (g - 3); Dd = clamp(W[7] * W[4] + (1 - W[7]) * Dd, 1, 10); let S;
  if (g === 1) { S = W[11] * Math.pow(Dd, -W[12]) * (Math.pow(c.S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)); S = clamp(S, .1, c.S) }
  else { const hp = g === 2 ? W[15] : 1; S = c.S * (1 + Math.exp(W[8]) * (11 - Dd) * Math.pow(c.S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * hp) }
  return { D: Dd, S: Math.min(36500, S), t: now }
}
let IB = { old: {}, new: {} };
const SAYALL = []; for (let n = 1; n <= 30; n++) SAYALL.push(...NP(n));
function simulate(arm, seed, P) {
  const r = rng(seed), rr = rng(seed ^ 0x5bd1e995), rp = rng(seed ^ 0x27d4eb2f);   /* learner / picker / plan streams: the same learner in both arms */
  const T = {}, F = {}, c = { seen: {}, ok: {}, queue: {}, own: {} }, logs = [];
  const met = id => !!c.seen[id]; let today = 1;
  const conf = es => { const s = new Set(); logs.forEach(e => { if (e.es === es && !e.ok) s.add(N177h(e.pk)) }); return s.size ? s : null };
  const E = engine(rr, met, () => today, conf, id => F['cp:' + id] ? Rof(today + .4 - F['cp:' + id].t, F['cp:' + id].S) : null);
  const M = { rev: 0, revOK: 0, retr: 0, brier: 0, brN: 0, infl: [], atRev: [], fb: 0, q: 0, okAll: 0, good: 0, fgood: 0, capped: 0 };
  /* review fix: per-item traits come from a hash of (learner, item), not from the order items are first touched, so both arms get
     exactly the same learner even after their option sets differ */
  const truth = id => T[id] || (T[id] = { enc: false, S: .4, t: 0, del: Math.exp((hsh(id, seed) - .5) * .7) * P.abil, gist: hsh(id, seed ^ 0x9e37) < P.gist, mast: 0 });
  const Rt = (id, now) => { const x = truth(id); return x.enc ? Rof(now - x.t, x.S) : 0 };
  const expose = (id, now, pEnc) => { const x = truth(id); if (!x.enc) { if (r() < pEnc) { x.enc = true; x.S = .4 * x.del; x.t = now } } else { x.S = Math.max(x.S, .4 * x.del) } };
  function learnAfter(id, now, retrieved) { const x = truth(id), R = Rt(id, now);
    if (retrieved) x.S = x.S * (1 + Math.exp(1.6) * 6 * Math.pow(x.S, -.14) * (Math.exp(1 - R) - 1) * x.del);
    else if (x.enc) x.S = Math.max(.3 * x.del, Math.min(x.S, 2.1 * Math.pow(5, -.08) * (Math.pow(x.S + 1, .32) - 1) * Math.exp(1.6 * (1 - R))));
    else if (r() < .5) { x.enc = true; x.S = .4 * x.del }
    x.t = now; if (!x.mast && x.S >= 7) x.mast = now }
  /* the answer: recall the line, or else rule out wrong options by job (gist) or by knowing the other line well */
  function answer(id, dd, mode, now, who) {
    const x = truth(id), R = Rt(id, now), gz = P.guess && r() < P.guess, retrieved = !gz && r() < R;   /* a guesser skips some items: a blind pick */
    let pick; if (gz) { const all = [id].concat(dd); pick = all[Math.floor(r() * all.length)] } else if (retrieved) pick = r() < .98 ? id : dd[0];
    else { const left = [id]; const tg = mode === 'heard' ? x.gist && r() < .7 : true;
      for (const d of dd) { const y = truth(d), same = [BY[d].fn].concat(ACC.alt[d] || []).some(f => [BY[id].fn].concat(ACC.alt[id] || []).indexOf(f) >= 0);
        const regX = E.elderWrong(id, d, who);
        let pe = !met(d) ? P.nov : same ? Rt(d, now) * .8 : (tg ? (y.gist ? .9 : .3) : .25);   /* a never-met line is ruled out as new to him */
        pe *= 1 - (mode === 'heard' ? P.kh : P.kt) * sim177h(BY[id].es, BY[d].es);   /* lines that sound / read alike are harder to rule out */
        if (regX) pe = Math.max(pe, P.reg); if (r() >= pe) left.push(d) }
      pick = left[Math.floor(r() * left.length)] }
    learnAfter(id, now, retrieved); return { okk: pick === id, retrieved, pick }
  }
  function grade(id, okk, kind, now, retrieved, s) {
    const k = 'cp:' + id, pre = F[k] ? Rof(now - F[k].t, F[k].S) : null;
    if (kind === 'cold' || kind === 'audio') { M.rev++; if (okk) M.revOK++; if (retrieved) M.retr++; if (pre != null) { M.brier += (pre - (retrieved ? 1 : 0)) ** 2; M.brN++ } if (s === 'repaso') M.atRev.push(Rt(id, now)) }
    const g = !okk ? 1 : (kind === 'recent' || kind === 'help') ? 2 : 3; if (g === 3) { M.good++; if (!retrieved) M.fgood++ }
    F[k] = review(F[k], g, now);
    c.ok[id] = (c.ok[id] || 0) + (okk ? 1 : 0); if (okk && kind !== 'recent' && kind !== 'help') c.own[id] = c.own[id] || now;
  }
  const kindOf = id => c.seen[id] && c.seen[id] < today && c.ok[id] > 0 ? 'cold' : 'recent';
  const dueIds = (lim, now) => { const q = Object.keys(c.queue).filter(id => c.queue[id] < today).sort((a, b) => c.queue[a] - c.queue[b]);
    const ids = Object.keys(c.seen).filter(id => c.seen[id] < today && q.indexOf(id) < 0 && okP(id));
    const rs = ids.map(id => [F['cp:' + id] ? Rof(now - F['cp:' + id].t, F['cp:' + id].S) : null, id]);
    return q.concat(rs.filter(x => x[0] != null && x[0] < .9).sort((a, b) => a[0] - b[0]).map(x => x[1]), rs.filter(x => x[0] == null).map(x => x[1])).slice(0, lim) };
  function ask(id, pool, opt, now, s) {   /* one check / Repaso item, plus its 🔁 Otra oportunidad on a miss */
    const p = BY[id]; let mode = modeOf(id, opt.audio); if (opt.pic && pic(id) && !CUE[id]) mode = 'pic';
    let dd, fb = false;
    if (mode === 'pic') dd = shuf(pool.filter(x => x !== id && pic(x) && okP(x)), rp).slice(0, 2);
    else if (arm === 'old') dd = oldMk(id, pool, opt.avoid, rp); else { const o = newMk(E, id, pool, opt.avoid, rp, ctxOf(id, mode)); dd = o.dd; fb = o.fb }
    if (dd.length < 2) return; M.q++; if (fb) M.fb++;
    const who = mode === 'cue' ? CUE[id].who : mode === 'sit' ? E.sitWho(sitFor(p)) : null;
    const hide = opt.audio && (mode === 'heard' || (mode === 'cue' && voiced(id)));
    let kind = hide ? 'audio' : kindOf(id);
    if (arm === 'new' && P.cap && kind === 'cold' && (mode === 'sit' || mode === 'cue') && dd.every(d => !E.sameJob(id, d) && !E.elderWrong(id, d, who))) { kind = 'recent'; M.capped++ }   /* experiment only (not shipped): grade cap on topic-only questions */
    c.seen[id] = c.seen[id] || today;
    const a = answer(id, dd, mode, now, who); if (a.okk) M.okAll++;
    if (kind === 'cold' || kind === 'audio') { M.infl.push((a.okk ? 1 : 0) - (a.retrieved ? 1 : 0)); const b = IB[arm][mode] = IB[arm][mode] || [0, 0]; b[0] += (a.okk ? 1 : 0) - (a.retrieved ? 1 : 0); b[1]++ }
    grade(id, a.okk, kind, now, a.retrieved, s); logs.push({ es: p.es, pk: BY[a.pick].es, ok: a.okk });
    if (a.okk) { if (s === 'repaso') delete c.queue[id] } else {
      if (!c.queue[id]) c.queue[id] = today;
      const m2 = mode !== 'heard' && voiced(id) ? 'heard' : (mode !== 'cue' && mode !== 'sit' && CUE[id]) ? 'cue' : 'sit';
      const fresh = shuf(pool.filter(x => x !== id && okP(x) && !near177h(BY[x].es, p.es) && dd.indexOf(x) < 0), rp);
      let d2 = null; if (arm === 'new') d2 = E.pick(id, fresh, { mode: m2, cue: m2 === 'cue' ? CUE[id] : null, sit: m2 === 'sit' && mode === 'sit' ? sitAlt(p, sitFor(p)) : sitFor(p) });
      if (!d2) { const df = fresh.filter(x => BY[x].fn !== p.fn); d2 = (df.length >= 2 ? df : fresh).slice(0, 2) }
      if (d2.length === 2) { const w2 = m2 === 'cue' ? CUE[id].who : m2 === 'sit' ? E.sitWho(sitFor(p)) : null; const b = answer(id, d2, m2, now + .01, w2); grade(id, b.okk, 'recent', now + .01, b.retrieved, s); M.q++; if (b.okk) M.okAll++ }
    }
  }
  for (let n = 1; n <= 30; n++) {
    today = n; const t0 = n + .4;   /* one sitting a day */
    const pool = uniq(Object.keys(c.seen).concat(NP(n), LP(n))).filter(okP);
    if (n >= 2) dueIds(6, t0).forEach((id, k) => ask(id, pool, { audio: true }, t0 + k * .001, 'repaso'));
    NP(n).forEach(id => expose(id, t0 + .01, P.enc)); LP(n).forEach(id => { expose(id, t0 + .01, P.enc * .6); c.seen[id] = c.seen[id] || n });
    const bs = []; const np = NP(n); for (let i = 0; i < np.length; i += 6) bs.push(np.slice(i, i + 6));
    bs.forEach((b, bi) => { let pk = shuf(b, rp).slice(0, 3); const due = bi === 0 ? dueIds(4, t0).filter(x => np.indexOf(x) < 0) : [];
      if (due.length && pk.length >= 3) pk = pk.slice(0, 2).concat(due[0]); const av = new Set();
      pk.forEach((id, k) => ask(id, uniq(b.concat(pool)), { pic: true, avoid: av }, t0 + .02 + bi * .01 + k * .001, 'check')) });
    /* 💭 El Director brings back one due phrase */
    const dd = dueIds(3, t0 + .3).filter(okP)[0];
    if (dd) { const v = voiced(dd), mode = v ? 'heard' : 'gloss'; let w = null;
      if (arm === 'new') { const o = E.cpOpts(BY[dd], v); if (o) w = o.filter(x => !x.ok).map(x => PN[N177h(x.es)]).filter(Boolean) }
      if (!w || w.length < 2) w = oldCp(BY[dd], rp);
      if (w.length >= 2) { const a = answer(dd, w, mode, t0 + .3, null); M.q++; if (a.okk) M.okAll++; M.infl.push((a.okk ? 1 : 0) - (a.retrieved ? 1 : 0)); { const b = IB[arm]['dir-' + mode] = IB[arm]['dir-' + mode] || [0, 0]; b[0] += (a.okk ? 1 : 0) - (a.retrieved ? 1 : 0); b[1]++ } grade(dd, a.okk, v ? 'audio' : 'cold', t0 + .3, a.retrieved, 'director') } }
  }
  /* day 31 probe: what the game believes vs what he can really recall */
  const end = 31.4, ids = SAYALL.filter(id => c.seen[id]);
  let over = 0, claim = 0, under = 0, mae = 0, ret = 0, own = 0, ownBad = 0, learned = 0, mastT = [], mastN = 0;
  let bias = 0;
  ids.forEach(id => { const f = F['cp:' + id], pf = f ? Rof(end - f.t, f.S) : 0, pt = Rt(id, end); mae += Math.abs(pf - pt); bias += pf - pt; ret += pt;
    if (pf >= .9) { claim++; if (pt < .6) over++ } if (pf < .5 && pt >= .9) under++; if (pt >= .8) learned++;
    if (c.own[id]) { own++; if (pt < .5) ownBad++ } const x = T[id]; if (x && x.mast) { mastN++; mastT.push(x.mast - (c.seen[id] || 0)) } });
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  return { over, claim, under, mae: mae / ids.length, ret: ret / ids.length, own, ownBad, learned, reviews: Object.keys(F).length ? M.rev : 0, q: M.q,
    acc: M.okAll / M.q, infl: avg(M.infl), brier: M.brN ? M.brier / M.brN : 0, atRev: avg(M.atRev), revPerLearned: M.q / Math.max(1, learned), mastN, mastT: avg(mastT), fb: M.fb / Math.max(1, M.q), n: ids.length,
    belief: ids.reduce((a, id) => { const f = F['cp:' + id]; return a + (f ? Rof(end - f.t, f.S) : 0) }, 0) / ids.length, fgood: M.fgood, good: M.good, fgShare: M.good ? M.fgood / M.good : 0, capped: M.capped, bias: bias / ids.length }
}
function runArms(P, label) {
  P = Object.assign({ nov: .6, kh: .6, kt: .3 }, P);
  const keys = ['belief', 'acc', 'infl', 'brier', 'mae', 'over', 'claim', 'under', 'ownBad', 'own', 'ret', 'atRev', 'learned', 'q', 'revPerLearned', 'mastN', 'mastT', 'fb', 'fgood', 'good', 'fgShare', 'capped', 'bias'];
  const S = { old: {}, new: {} }; keys.forEach(k => { S.old[k] = 0; S.new[k] = 0 }); IB = { old: {}, new: {} };
  for (let i = 0; i < NL; i++) { const seed = 1000 + i * 7919; for (const arm of ['old', 'new']) { const R = simulate(arm, seed, P); keys.forEach(k => S[arm][k] += R[k] / NL) } }
  const f = (k, d) => `${S.old[k].toFixed(d)} -> ${S.new[k].toFixed(d)}`;
  console.log(`\n[2] ${label}: ${NL} learners x 30 days (gist ${P.gist}, first-sight encoding ${P.enc}, register rule known ${P.reg}, never-met line ruled out ${P.nov}, look-alike penalty heard ${P.kh} / text ${P.kt}, grade cap ${!!P.cap})`);
  console.log(`    game's belief: mean FSRS R on day 31    ${f('belief', 4)}  (true ${f('ret', 4)})`);
  console.log(`    observed accuracy (fun check)          ${f('acc', 3)}`);
  console.log(`    FSRS Good grades without real recall    ${f('fgood', 1)} of ${f('good', 1)} Goods = share ${f('fgShare', 3)}`);
  console.log(`    inflation: right picks without recall   ${f('infl', 3)}   (share of «from memory» answers that were right without recalling the line)`);
  console.log(`    right picks capped to Hard (gist-only)  ${S.new.capped.toFixed(1)} per learner`);
  console.log(`    Brier, FSRS R vs real recall at review  ${f('brier', 4)}`);
  console.log(`    MAE |FSRS R - true R| on day 31         ${f('mae', 4)}`);
  console.log(`    bias FSRS R - true R (+ = flattering)   ${f('bias', 4)}`);
  console.log(`    over-claimed (FSRS>=0.9, true<0.6)      ${f('over', 2)} of ${f('claim', 1)} claimed`);
  console.log(`    under-claimed (FSRS<0.5, true>=0.9)     ${f('under', 2)}`);
  console.log(`    «owned» but true recall < 0.5           ${f('ownBad', 2)} of ${f('own', 1)} owned`);
  console.log(`    true recall on day 31 (mean, say lines) ${f('ret', 4)}`);
  console.log(`    true recall at the moment of Repaso     ${f('atRev', 4)}`);
  console.log(`    lines really learned (true R>=0.8)      ${f('learned', 2)}`);
  console.log(`    questions answered / learned line       ${f('revPerLearned', 2)}  (questions ${f('q', 1)})`);
  console.log(`    lines reaching true S>=7 d (mastery)    ${f('mastN', 2)}, days after first sight ${f('mastT', 2)}`);
  console.log(`    new picker fell back to the old one     ${(100 * S.new.fb).toFixed(1)}% of questions`);
  console.log('    inflation by mode (old -> new, n):      ' + Object.keys(IB.old).map(m => `${m} ${(IB.old[m][0] / IB.old[m][1]).toFixed(3)}->${IB.new[m] ? (IB.new[m][0] / IB.new[m][1]).toFixed(3) : '-'} (${IB.old[m][1]})`).join(' · '));
  return S;
}
const base = runArms({ gist: .9, enc: .75, reg: .5, abil: 1 }, 'main');
ok(base.new.fgood < base.old.fgood * .75, 'FSRS Good grades given without real recall drop by over 25%');
ok(base.new.fgShare < base.old.fgShare, 'a smaller share of Goods is unbacked by recall');
ok(base.new.brier < base.old.brier, 'FSRS predicts real recall better (Brier)');
ok(base.new.mae < base.old.mae, 'day-31 memory estimates are closer to the truth (MAE)');
ok(base.new.over < base.old.over, 'fewer over-claimed lines');
ok(base.new.ownBad <= base.old.ownBad, 'no more «owned» lines that he cannot recall');
ok(base.new.ret >= base.old.ret - .005, 'true recall on day 31 is not worse');
ok(base.new.acc > .6, 'accuracy stays in a fun range (> 60%)');
const capx = runArms({ gist: .9, enc: .75, reg: .5, abil: 1, cap: true }, 'experiment (NOT shipped): + grade cap, topic-only right picks graded Hard');
console.log(`    -> the cap cuts more unbacked Goods but costs calibration (MAE ${base.new.mae.toFixed(4)} vs ${capx.new.mae.toFixed(4)}) and real recall (${base.new.ret.toFixed(4)} vs ${capx.new.ret.toFixed(4)}), so it is left out`);
const weak = runArms({ gist: .6, enc: .6, reg: .3, abil: .7 }, 'sensitivity: weaker learner, less gist');
ok(weak.new.mae < weak.old.mae && weak.new.over <= weak.old.over && weak.new.fgood < weak.old.fgood, 'sensitivity: still more honest with a weaker learner');
const strong = runArms({ gist: .95, enc: .9, reg: .7, abil: 1.4 }, 'sensitivity: strong learner');
ok(strong.new.mae <= strong.old.mae + .002 && strong.new.fgood < strong.old.fgood, 'sensitivity: no worse for a strong learner');
const flat = runArms({ gist: .9, enc: .75, reg: .5, abil: 1, kh: 0, kt: 0, nov: .25 }, 'sensitivity: look-alikes NOT harder, never-met lines NOT easier to rule out');
ok(flat.new.over <= flat.old.over && flat.new.mae <= flat.old.mae + .002 && flat.new.fgood < flat.old.fgood, 'sensitivity: without those two assumptions it is still no less honest');
/* review: other learner profiles */
const fastF = runArms({ gist: .9, enc: .75, reg: .5, abil: .5 }, 'review: fast forgetter (memory half as stable)');
ok(fastF.new.mae < fastF.old.mae && fastF.new.over < fastF.old.over && fastF.new.fgood < fastF.old.fgood, 'fast forgetter: more honest (MAE, over-claim, unbacked Goods)');
const slowF = runArms({ gist: .9, enc: .75, reg: .5, abil: 1.8 }, 'review: slow forgetter');
ok(slowF.new.mae <= slowF.old.mae && slowF.new.over <= slowF.old.over && slowF.new.ret >= slowF.old.ret - .005, 'slow forgetter: more honest, recall not worse');
const regK = runArms({ gist: .9, enc: .75, reg: .95, abil: 1 }, 'review: knows the usted rule almost always');
ok(regK.new.mae < regK.old.mae && regK.new.fgood < regK.old.fgood, 'a learner who always applies the usted rule is still rated more honestly');
const gsr = runArms({ gist: .9, enc: .75, reg: .5, abil: 1, guess: 1 / 3 }, 'review: guesser (a blind pick on 1 item in 3)');
console.log(`    guesser vs the same learner without guessing, game's belief: old ${base.old.belief.toFixed(4)} -> ${gsr.old.belief.toFixed(4)}, new ${base.new.belief.toFixed(4)} -> ${gsr.new.belief.toFixed(4)}`);
ok(gsr.new.belief < base.new.belief && gsr.new.claim < base.new.claim && gsr.new.own <= base.new.own, 'a guesser is never rated as knowing more than the same learner who tries (belief, claimed, owned)');
ok(gsr.new.belief <= gsr.old.belief && gsr.new.over <= gsr.old.over, 'the new pickers rate a guesser no higher than the old ones did');

/* ===================== 3. save compatibility, kill switch, patch contract ===================== */
{
  const RT = fs.readFileSync(path.join(__dirname, 'fx177h_rt.js'), 'utf8');
  const oldSave = { p122: { campana: { d0: '2026-12-01', days: { 1: { st: { frases: '2026-12-01' }, sown: ['p001'], log: [{ s: 'repaso', id: 'p001', pid: 'p001', es: BY.p001.es, pk: BY.p436.es, ok: false }] } }, seen: { p001: '2026-12-01', p002: '2026-12-01', p436: '2026-12-01', p130: '2026-12-01', p231: '2026-12-01' }, own: {}, ok: { p001: 0 }, tr: {}, sto: {}, res: 0, kit: {}, mis: {}, queue: { p001: '2026-12-01' }, tq: [] } }, fs120: { 'cp:p001': { D: 5, S: 1, t: 1, n: 1, l: 0 } }, cash: 12 };
  const before = JSON.parse(JSON.stringify(oldSave));
  const win = { document: {}, HZmi124: D, FX177H_ACC: ACC, HZaltKinds159a: K159, HZcampana124: { today: () => ({ day: 2 }) } };
  new Function('window', 'st', RT + '\n;return window')(win, oldSave);
  const H = win.HZfx177h; ok(!!H && H.on(), 'runtime installs and is on');
  const pk = H.pick('p001', ['p002', 'p436', 'p130', 'p231'], { mode: 'heard' });
  ok(pk && pk.indexOf('p436') >= 0, 'confusions are read from the old save\'s day logs (no new store): ' + pk);
  const c = oldSave.p122.campana; ok(c.f177h && c.f177h.v === 1, 'additive marker st.p122.campana.f177h = {v:1}');
  const strip = JSON.parse(JSON.stringify(oldSave)); delete strip.p122.campana.f177h;
  ok(JSON.stringify(strip) === JSON.stringify(before), 'nothing else in the save changed (old save loads, nothing lost)');
  c.f177h.off = 1; ok(!H.on() && H.pick('p001', ['p002', 'p436', 'p130'], { mode: 'heard' }) === null, 'kill switch in the save: off -> every caller uses its old picker');
  delete c.f177h.off;
  const win2 = { document: {}, FX177H_ACC: ACC }; new Function('window', 'st', RT + '\n;return window')(win2, {});
  ok(win2.HZfx177h.pick('p001', ['p002'], { mode: 'heard' }) === null && win2.HZfx177h.cpOpts({ id: 'p001', es: 'x' }, true) === null, 'no course data / new save: returns null (old picker), no throw');
  ok(/const ON177h=true;/.test(RT), 'kill switch constant ON177h present');
  ok(!/Math\.random/.test(RT.replace(/\/\*[\s\S]*?\*\//g, '')), 'no Math.random in the runtime');
  const X = require('./fx177h.js');
  const fixture = '<html><head></head><body>' + X.SWAPS.map(s => s[0]).join('\n') + '</body></html>';
  const out = X.patch(fixture); ok(out.includes(X.MARK) && X.SWAPS.every(s => out.includes(s[1])), 'patch applies every anchor once');
  let twice = false; try { X.patch(out) } catch (e) { twice = /already/.test(e.message) } ok(twice, 'refuses to apply twice');
  let miss = false; try { X.patch('<html><head></head><body>' + X.SWAPS.slice(1).map(s => s[0]).join('\n') + '</body></html>') } catch (e) { miss = /anchor matched 0x/.test(e.message) } ok(miss, 'throws on a missing anchor');
  /* the patched callers still parse as JavaScript */
  for (const [, b] of X.SWAPS) { try { new Function('cueFor,has,p,o,id,fresh,pool,av,sitFor,sh,ph,sitAlt,q,m,stale,L,NORM,right,others,RC,cpVoiced,c,cpOpts,base,kindOf,nw,n,seen', (/^q\.hide/.test(b) ? 'const kind=q.rv?1:' : '') + b + ';'); ok(true, 'patched code parses: ' + b.slice(0, 40)) } catch (e) { ok(false, 'parse ' + e.message + ' in ' + b.slice(0, 60)) } }
  ok(!X.SWAPS.some(s => /kindOf|report\(/.test(s[1])), 'grades are untouched: no swap changes kindOf or report()');
}
console.log(fails ? `\n${fails} FAILED` : '\nfx177h_test: all checks passed');
process.exit(fails ? 1 : 0);
