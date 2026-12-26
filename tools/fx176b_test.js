/* fx176b_test (s176, Dre S9 fix #2: battle questions input-first, Spanish-first).
   U  unit, no page: the step applies once, refuses a second run, needs cr170a; every anchor is in EDITS once; the runtime has no
      Math.random / network; the pool: 4 Spanish options each, one right, Spanish lines, banned forms none, no Baye, no Rina;
      the generator in a vm (stub IBY / st / HZnivel): 40 questions at Nivel 1 and 2 are all pool items (no blanks, no English);
      at Nivel 4 old items come back turned Spanish-first, rule prompts and English options are dropped, blanks are allowed.
   L  live (headless Edge, fresh profile, 1280x800): pick a starter, then 24+ Frase questions at Nivel 1 and 24+ at Nivel 4
      (HZnivel stubbed): Spanish line first in the DOM, no English option, honest logging (opts count, kind never prod, the card
      id), the ask panel fits 800 px at default / ts1 / ts2 with nothing under 12 px, no page errors; shots out/s176/b_*.png.
   Usage: node tools/fx176b_test.js [page.html] [port]   (default port 9421) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const ROOT = path.join(__dirname, '..');
const RT = fs.readFileSync(path.join(__dirname, 'fx176b_rt.js'), 'utf8');
const step = require('./fx176b.js');
const ENW = /\b(the|and|you|your|is|are|what|it|it's|i'm|my|of|to|for|with|this|that|yes|she|they|we|means|in|at|on|was|were|do|does|how)\b/i;
const enOpt = t => /^[A-Za-z]+\s*:/.test(t) || /[()]/.test(t) || /^(yes|no)\.?$/i.test(t) || ENW.test(String(t).replace(/«[^»]*»/g, ' '));
(async () => {
  /* an edit is applied when its replacement is there and the anchor only survives inside it (the refit edit keeps its anchor) */
  const cnt = (s, a) => s.split(a).length - 1;
  let P_ = ''; const swapped = ([a, b]) => P_.includes(b) && cnt(P_, a) === cnt(b, a);
  /* ---------- U0 step hygiene ---------- */
  check('U0 patch applies once, refuses a second run, needs cr170a; every anchor replaced; runtime has no Math.random, no network', (() => {
    const base = '<html><head></head><body><script id="cr170a_rt"></script>' + step.EDITS.map(e => e[0]).join('\n') + '</body></html>';
    try { step.patch('<html><head></head><body></body></html>'); return false } catch (e) { if (!/after cr170a/.test(e.message)) return false }
    const p = step.patch(base); P_ = p; if (!p.includes(step.MARK) || !step.EDITS.every(swapped) ||!p.includes('<script id="fx176b_rt">')) return false;
    try { step.patch(p); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { step.patch(base + step.EDITS[1][0]); return false } catch (e) { if (!/matched 2x/.test(e.message)) return false }
    try { step.patch(base.replace(step.EDITS[2][0], '')); return false } catch (e) { if (!/matched 0x/.test(e.message)) return false }
    return !/Math\.random|\bfetch\s*\(|XMLHttpRequest|speechSynthesis|SpeechRecognition|getUserMedia|<input|<textarea/.test(RT) &&!/Math\.random/.test(step.EDITS.map(e => e[1]).join(''));
  })());
  /* ---------- the runtime in a vm ---------- */
  /* a few of the game's card shapes, so the English lexicon (LEX176b) has something to learn from */
  const ITEMS0 = [{ kind: 'c', q: '«mesa» means?', a: 'table' }, { kind: 'c', q: '«por favor» means?', a: 'please' }, { kind: 'c', q: '«año» means?', a: 'year' },
    { kind: 'c', q: 'Hello', a: 'Hola' }, { kind: 'c', q: 'Thank you', a: 'Gracias' }, { kind: 'c', q: 'Can I get a coffee, please?', a: '¿Me regala un tinto, por favor?' },
    { kind: 'c', q: 'white', a: 'blanco' }, { kind: 'c', q: 'chair', a: 'silla' }, { kind: 'c', q: 'window', a: 'ventana' }, { kind: 'c', q: 'door', a: 'puerta' }];
  const mkCtx = () => { const ctx = { console, st: { seen: {} }, IBY: {}, ITEMS: ITEMS0 }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(RT, ctx); return ctx };
  const ctx = mkCtx(), H = ctx.HZq176b, POOL = H._t.POOL;
  POOL.forEach(it => ctx.IBY[it.id] = { id: it.id });
  const bad = [];
  for (const it of POOL) {
    const o = [it.a, ...it.w];
    if (o.length !== 4 || new Set(o).size !== 4) bad.push(it.key + ': not 4 distinct options');
    if (o.some(enOpt) || !o.every(H._t.esOpt)) bad.push(it.key + ': English option');
    if (enOpt(it.line) || H._t.isEn(it.line) || H._t.RULE.test(it.line)) bad.push(it.key + ': English line');
    /* cr170b's result panel takes an accent-free prompt with «a» / «it» / «do» ... as English: no pool line may trip it */
    if (/\b(the|you|what|how|do|does|is|are|say|which|word|means?|would|like|your|my|it|an?|when|where|who|can)\b/i.test(it.line) && !/[¿¡áéíóúñ]/i.test(it.line)) bad.push(it.key + ': cr170b would read the line as English');
    if (!it.ask || H._t.isEn(it.ask[0]) || !it.ask[1]) bad.push(it.key + ': ask');
    if (it.f === 'r' && !it.en) bad.push(it.key + ': reply without en');
    if (!it.aen || /[áéíóúñ¿¡«]/i.test(it.aen)) bad.push(it.key + ': no English for the right answer (the result panel sub-line)');
    if (/Baye|Rina/.test(JSON.stringify(it))) bad.push(it.key + ': family name');
    if (!/^c:/.test(it.id)) bad.push(it.key + ': id');
  }
  const lint = require('./lint_banned.js').lint(RT);
  check('U1 pool: ' + POOL.length + ' items, each 4 distinct Spanish options (one right), a Spanish line and question, a card id; no Baye / Rina; lint_banned clean; lv-1 items >= 15',
    !bad.length && !lint.length && POOL.filter(i => i.lv === 1).length >= 15 && new Set(POOL.map(i => i.key)).size === POOL.length, { bad, lint: lint.length });
  /* generator: Nivel 1, 2, 4 */
  const rngOf = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } };
  const OLD = [
    { q: 'Imperfect use: time and age', opts: [{ t: 'Imperfect: clock time and age in the past (era la una, tenía veinte años).', ok: true }, { t: 'Imperfect: a repeated action', ok: false }, { t: 'Imperfect: describing people', ok: false }, { t: 'Imperfect: two at once', ok: false }], id: 'c:8B:2', kind: 'cold' },
    { q: 'Todos los días, ellos ___ ocho horas. (dormir)', opts: [{ t: 'duermen', ok: true }, { t: 'duermo', ok: false }, { t: 'dormirían', ok: false }, { t: 'duerman', ok: false }], id: 'm:9B:2', kind: 'cold' },
    { q: '«¿Para tomar aquí o para llevar?» You want it to go:', opts: [{ t: 'Para llevar, por favor.', ok: true }, { t: 'Sin azúcar, gracias.', ok: false }, { t: 'Mucho gusto.', ok: false }, { t: 'Hola.', ok: false }], id: 'm:0:5', kind: 'cold' },
    { q: 'How do you say "white"?', opts: [{ t: 'blanco', ok: true }, { t: 'negro', ok: false }, { t: 'blando', ok: false }, { t: 'banco', ok: false }], id: 'm:5E:6', kind: 'cold' },
    { q: "Which 'you' do you use with Emily's dad?", opts: [{ t: 'usted', ok: true }, { t: 'tú', ok: false }, { t: 'vos', ok: false }, { t: 'ustedes', ok: false }], id: 'm:0:0', kind: 'cold' },
    { q: 'You were at Playa Blanca all day: ___ todo el día en la playa.', opts: [{ t: 'Pasamos', ok: true }, { t: 'Gastamos', ok: false }, { t: 'Tomamos', ok: false }, { t: 'Llevamos', ok: false }], id: 'm:9G:6', kind: 'cold' },
    { q: 'Is this yes?', opts: [{ t: 'Yes', ok: true }, { t: 'No', ok: false }], id: 'm:x', kind: 'cold' },
    { q: '«mesa» means?', opts: [{ t: 'table', ok: true }, { t: 'chair', ok: false }, { t: 'window', ok: false }, { t: 'door', ok: false }], id: 'c:0:x1', kind: 'cold' },
    { q: 'Hello', opts: [{ t: 'Hola', ok: true }, { t: 'Gracias', ok: false }, { t: 'Por favor', ok: false }, { t: '¿Qué más?', ok: false }], id: 'c:0:0', kind: 'cold' },
    { q: 'red', opts: [{ t: 'rojo', ok: true }, { t: 'verde', ok: false }, { t: 'negro', ok: false }, { t: 'blanco', ok: false }], id: 'c:5E:8', kind: 'cold' },
    { q: '«por favor» es...', opts: [{ t: 'please', ok: true }, { t: 'year', ok: false }, { t: 'table', ok: false }, { t: 'Thank you', ok: false }], id: 'c:0:x2', kind: 'cold' },
  ];
  let oi = 0; const env = { qStep: s => s, mark: () => 1, orig: () => JSON.parse(JSON.stringify(OLD[oi++ % OLD.length])) };
  const run = (n, k, seed) => { ctx.HZnivel = () => ({ n }); const r = rngOf(seed), out = []; for (let i = 0; i < k; i++) out.push(H.gen({ type: 'mercado', step: 3 }, r, env)); return out };
  const qok = q => q && q.v176b && Array.isArray(q.opts) && q.opts.length >= 3 && q.opts.length <= 4 &&q.opts.filter(o => o.ok).length === 1 && q.opts.every(o => !enOpt(o.t)) && !H._t.RULE.test(q.q);
  const n1 = run(1, 40, 7), n2 = run(2, 40, 8), n4 = run(4, 60, 9);
  const n1bad = n1.filter(q => !qok(q) || q.fmt176b === 'o' || H._t.blank(q) || q.kind === 'prod' || POOL.find(i => i.key === q.k176b).lv > 1);
  const n2bad = n2.filter(q => !qok(q) || q.fmt176b === 'o' || H._t.blank(q) || POOL.find(i => i.key === q.k176b).lv > 2);
  check('U2 Nivel 1: 40 questions, all pool items of lv 1 (no blank, no old item), 4 Spanish options; replies show the English sub-line (kind help), «¿Qué dice?» items do not; >= 10 different items; the partner theme (mercado) leads',
    !n1bad.length && n1.filter(q => q.fmt176b === 'r').every(q => q.en176b && q.kind === 'help') && n1.filter(q => q.fmt176b === 'd').every(q => !q.en176b) && new Set(n1.map(q => q.k176b)).size >= 10 && n1.filter(q => q.ty176b === 'mercado').length >= 8,
    { bad: n1bad.slice(0, 2), kinds: [...new Set(n1.map(q => q.fmt176b + '/' + q.kind))], distinct: new Set(n1.map(q => q.k176b)).size, mercado: n1.filter(q => q.ty176b === 'mercado').length });
  check('U3 Nivel 2: 40 questions, pool items of lv <= 2, no blank; no English sub-line on the line (only the question gloss)', !n2bad.length && n2.every(q => !q.en176b), { bad: n2bad.slice(0, 2) });
  const olds = n4.filter(q => q.fmt176b === 'o'), n4bad = n4.filter(q => !qok(q));
  check('U4 Nivel 4: old items come back turned Spanish-first (a «line» leads, the English is the sub-line), rule prompts / English options / 2-option items never; a blank appears; mixed with pool items',
    !n4bad.length && olds.length >= 10 && n4.length - olds.length >= 10 && olds.some(q => H._t.blank(q)) && !olds.some(q => /Imperfect|Which 'you'|Yes|"table"|"please"|mesa/.test(JSON.stringify(q))) &&
    olds.some(q => q.q === '¿Cómo se dice?' && q.en176b === 'Hello') && !olds.some(q => q.q === 'Hello') &&
    olds.some(q => q.q === '¿Cómo se dice?' && q.en176b === 'red') && !olds.some(q => q.q === 'red') &&
    olds.some(q => q.q === '¿Para tomar aquí o para llevar?' && /want it to go/.test(q.en176b)) && olds.some(q => q.q === '___ todo el día en la playa.' && /Playa Blanca/.test(q.en176b)) && olds.some(q => q.noq176b && q.en176b === 'white'),
    { bad: n4bad.slice(0, 2), olds: olds.length, sample: [...new Set(olds.map(q => q.q + ' | ' + q.en176b))] });
  /* the slab: Spanish first in the markup */
  const sl = H.slab(n1.find(q => q.fmt176b === 'r'), s => String(s), en => '<span class="en154 cren">' + en + '</span>');
  check('U5 the slab puts who + the «Spanish line» before the English sub-line and the question', /^<div class="crslab crq176b" lang="es"><span class="crrow176b"><span class="crwho176b">[^<]+ te dice:<\/span><span class="crline176b">«[^<]+»<\/span><\/span><span class="en154 cren">[^<]+<\/span><span class="crask176b">¿Qué le contestas\?<span class="en154 cren">What do you answer\?<\/span><\/span><\/div>$/.test(sl), sl);
  /* a missing card id drops the item (nothing logs to an id the game does not have) */
  { const c2 = mkCtx(); POOL.filter(i => i.lv === 1).slice(0, 3).forEach(it => c2.IBY[it.id] = { id: it.id }); c2.HZnivel = () => ({ n: 1 }); const r = rngOf(3); const qs = []; for (let i = 0; i < 12; i++) qs.push(c2.HZq176b.gen({ type: 'casa', step: 1 }, r, env));
    check('U6 only items whose card id exists in the game are asked', qs.every(q => q && c2.IBY[q.id]), [...new Set(qs.map(q => q && q.id))]) }

  /* echo items (the right answer only repeats words of the line) log as help at every Nivel; real comprehension items stay cold */
  { const E = H._t.echo, echoKeys = POOL.filter(it => E(it.line, it.a, it.w)).map(it => it.key).sort();
    const want = ['bano', 'banano', 'caliente', 'corozo', 'media', 'pelaos', 'roja', 'veinte', 'zapatos'].sort();
    const n2d = n2.filter(q => q.fmt176b === 'd'), n4p = n4.filter(q => q.fmt176b !== 'o');
    const kOk = q => q.kind === (q.echo176b ? 'help' : 'cold');
    check('U7 echo items (answer words already in the line) log as help, never cold; others at Nivel 2+ stay cold', JSON.stringify(echoKeys) === JSON.stringify(want) &&
      n2d.length > 5 && n2.every(kOk) && n2d.some(q => q.echo176b) && n2d.some(q => !q.echo176b) && n4p.every(kOk) &&
      n1.filter(q => q.fmt176b === 'd').every(q => q.kind === (q.echo176b ? 'help' : 'cold')), { echoKeys, n2: n2d.map(q => q.k176b + '/' + q.kind) }) }

  /* ---------- live ---------- */
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    check('P1 the built page carries fx176b once, after cr170a_rt; the three anchors are replaced', html.split(step.MARK).length === 2 && html.split('<script id="fx176b_rt">').length === 2 && html.indexOf('<script id="fx176b_rt">') > html.indexOf('<script id="cr170a_rt">') && (P_ = html, step.EDITS.every(swapped)));
    const { launch } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9421));
    const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
    const shot = async n => { const d = path.join(ROOT, 'out', 's176'); fs.mkdirSync(d, { recursive: true }); const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(d, 'b_' + n + '.png'), Buffer.from(s.result.data, 'base64')) };
    try {
      await C.load(file, {});
      for (let i = 0; i < 80; i++) { if (await C.ev('!!(window.HZ169fok&&window.HZcr170&&window.HZ176bok)')) break; await C.sleep(500) }
      await C.sleep(1500);
      const nv0 = await J('JSON.stringify(HZnivel().n)');
      /* L0: with the real game lexicon every pool item survives (its card exists, its options read as Spanish); the game's English card
         answers («x» means? cards) and English card prompts, an independent list, for the option check below */
      const L0 = await J(`JSON.stringify((()=>{const T=HZq176b._t,P=T.POOL;const drop=P.filter(it=>!IBY[it.id]||!T.esOpt(it.a)||!it.w.every(T.esOpt)).map(it=>it.key);
        const en=new Set();ITEMS.forEach(it=>{if(it.kind!=="c")return;if(/means\\??\\s*$/i.test(it.q))en.add(String(it.a).toLowerCase().replace(/[.!?¡¿]/g,"").trim());else if(!/[«áéíóúñ¿¡]/.test(it.q))en.add(String(it.q).toLowerCase().replace(/[.!?]/g,"").trim())});
        const mean=ITEMS.filter(it=>it.kind==="c"&&/means\\??\\s*$/i.test(it.q)).map(it=>String(it.a));const lexEn=mean.filter(w=>T.esOpt(w)).slice(0,12);const nMean=mean.length;const vo=P.filter(it=>{try{return !!HZvoiced(it.line)}catch(_){return false}}).map(it=>it.key);return {n:P.length,drop,en:[...en],lexEn,nMean,vo,hello:T.esOpt("Hello"),thanks:T.esOpt("Thank you")}})())`);
      console.log('  info pool lines with a recorded clip: ' + (L0.vo || []).length + '/' + L0.n + ' ' + JSON.stringify(L0.vo || []));
      const ENSET = new Set(L0.en || []);
      const enAns = t => ENSET.has(String(t).toLowerCase().replace(/[.!?¡¿]/g, '').trim());
      check('L0 live: all ' + L0.n + ' pool items survive the game lexicon (card id exists, options Spanish); the English answers of the ' + L0.nMean + ' «x» means? cards and «Hello» / «Thank you» are caught as English',
        !L0.drop.length && !L0.lexEn.length && !L0.hello && !L0.thanks && ENSET.size > 50, { drop: L0.drop, lexEn: L0.lexEn, hello: L0.hello, thanks: L0.thanks, en: ENSET.size });
      await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));window.__ans=[];const B=HZbr90,a0=B.ans;B.ans=function(id,L,ok,kind,n){if(document.getElementById("cr170root"))__ans.push([String(id),L,ok,kind,n]);return a0.apply(this,arguments)};
        HZcr170.open();await w(400);HZcr170._t.click({dataset:{cr:"pick",id:"tucan"}});await w(400);return "1"})()`);
      /* one run: k questions; every 3rd pick is wrong (so a miss is logged too); a finished fight starts a new wild one */
      const runLive = (k, tag, shoot) => J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>document.querySelector('#cr170root '+s);const out=[];let shotDone=0;
        const fresh=async()=>{try{st.hp=maxHP()}catch(_){}const d=document.getElementById("tw172aDlg");if(d){const b=d.querySelector('[data-tw="later"],[data-tw="close"],[data-tw="ans"]');if(b)b.click();await w(300)}HZcr170.fight("wild");await w(500)};
        await fresh();
        for(let n=0;n<${k}*6&&out.length<${k};n++){const S=HZcr170.state().S;
          if(!S||["win","lose","caught","flee","ran"].includes(S.phase)||HZcr170.state().scr!=="battle"){const e=document.getElementById("crEvoOk");if(e)e.click();await fresh();continue}
          if(S.phase==="ask"){const Q=S.q,sl=q(".crpanel .crslab"),ln=sl&&sl.querySelector(".crline176b"),en=sl&&sl.querySelector(".en154");
            const first=sl?[...sl.querySelectorAll("*")].find(e=>e.childNodes.length&&[...e.childNodes].some(x=>x.nodeType===3&&x.nodeValue.trim())):null;
            const okK=Q.opts.findIndex(o=>o.ok),k=out.length%3===2?(okK+1)%Q.opts.length:okK;const a0=__ans.length;
            const rec={q:Q.q,en:Q.en176b||"",ask:Q.ask176b?Q.ask176b[0]:"",who:Q.who176b||"",fmt:Q.fmt176b||(Q.ev172?"ev":"none"),id:Q.id,kind:Q.kind,echo:Q.echo176b|0,opts:Q.opts.map(o=>o.t),ev:Q.ev172||"",
              dom:{line:ln?ln.textContent:"",lineFs:ln?parseFloat(getComputedStyle(ln).fontSize):0,enFs:en?parseFloat(getComputedStyle(en).fontSize):0,firstEs:!!first&&first.lang!=="en"&&!(first.classList.contains("en154")),
                btn:[...document.querySelectorAll('#cr170root [data-cr="pick"]')].map(b=>b.textContent.replace(/^\\s*\\d\\s*/,"").trim())}};
            if(${shoot ? 1 : 0}&&!shotDone&&Q.v176b&&${tag === 'n1' ? 'Q.fmt176b==="r"' : 'Q.fmt176b==="o"&&/_{2,}/.test(Q.q)'}){window.__shotNow=1;shotDone=1;out.push(rec);return JSON.stringify({pause:1,out})}
            const b=q('[data-cr="pick"][data-k="'+k+'"]');if(b&&!b.disabled)b.click();await w(250);rec.ok=k===okK;rec.log=__ans.slice(a0);out.push(rec);continue}
          if(S.phase==="resolve"&&S.nextFoe!=null){const b=q('[data-cr="next"]');if(b)b.click();await w(250);continue}
          if(S.phase==="choose"||S.phase==="resolve"){const b=q('[data-cr="frase"]');if(b&&!b.disabled)b.click();else await fresh();await w(250);continue}
          await w(300)}
        return JSON.stringify({out})})()`);
      /* the paused question gets its screenshot, then the run goes on (the paused pick is answered first) */
      const live = async (k, tag) => { let r = await runLive(k, tag, true); const all = [];
        while (r && r.pause) { await C.sleep(300); await shot(tag); const last = r.out.pop(); all.push(...r.out);
          const res = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const S=HZcr170.state().S,Q=S.q,okK=Q.opts.findIndex(o=>o.ok),a0=__ans.length;document.querySelector('#cr170root [data-cr="pick"][data-k="'+okK+'"]').click();await w(250);return JSON.stringify({log:__ans.slice(a0)})})()`);
          last.ok = true; last.log = res.log; all.push(last); r = await runLive(k - all.length, tag, false) }
        return all.concat((r && r.out) || []) };
      const L1 = await live(26, 'n1');
      await C.ev('window.__nv176=HZnivel;window.HZnivel=()=>Object.assign(__nv176(),{n:4,label:"Nivel 4"});1');
      const L4 = await live(26, 'n4');
      await C.ev('window.HZnivel=__nv176;1');
      const mine = a => a.filter(r => r.fmt !== 'ev');
      const domOk = r => r.dom.firstEs && r.dom.btn.length >= 3 && r.dom.btn.length <= 4 && r.dom.btn.length === r.opts.length &&r.dom.btn.every((t, i) => t === r.opts[i]) && (r.fmt === 'o' && r.q === '¿Cómo se dice?' ? true : r.dom.line && r.dom.lineFs >= 20) && (!r.dom.enFs || r.dom.enFs < r.dom.lineFs);
      const b1 = mine(L1).filter(r => !['r', 'd'].includes(r.fmt) || /_{2,}/.test(r.q) || r.opts.some(enOpt) || r.opts.some(enAns) || !domOk(r));
      check('L1 Nivel ' + nv0 + ' (fresh save): ' + mine(L1).length + ' battle questions, all «¿Qué le contestas?» / «¿Qué dice?» items: the Spanish line first and big (>= 20 px), the English smaller, 4 Spanish options on the buttons, no blank',
        nv0 === 1 && mine(L1).length >= 20 && !b1.length, { bad: b1.slice(0, 2), n: mine(L1).length, sample: mine(L1).slice(0, 4).map(r => [r.who, r.q, r.en, r.ask, r.opts]) });
      const b4 = mine(L4).filter(r => r.opts.some(enOpt) || r.opts.some(enAns) || !domOk(r) || /Imperfect|Preterite|rule/i.test(r.q) || (r.fmt === 'o' && r.q !== '¿Cómo se dice?' && enAns(r.q)) ||
        (r.fmt === 'o' && /^c:/.test(r.id) && r.q !== '¿Cómo se dice?' && !/[áéíóúñ¿¡_]/.test(r.q)));
      check('L2 Nivel 4 (stubbed): ' + mine(L4).length + ' questions, no English option, the Spanish line first; pool items and old step items (Spanish-first) both appear',
        mine(L4).length >= 20 && !b4.length && mine(L4).some(r => r.fmt === 'o') && mine(L4).some(r => ['r', 'd'].includes(r.fmt)),
        { bad: b4.slice(0, 2), fmts: mine(L4).reduce((o, r) => (o[r.fmt] = (o[r.fmt] | 0) + 1, o), {}), olds: mine(L4).filter(r => r.fmt === 'o').slice(0, 5).map(r => [r.q, r.en, r.opts.join(' / ')]) });
      const ev = L1.concat(L4).filter(r => r.fmt === 'ev');
      const logBad = mine(L1).concat(mine(L4)).filter(r => { const g = (r.log || []).filter(a => /^m:/.test(a[0])); return g.length !== 1 || g[0][0] !== 'm:' + r.id || g[0][4] !== r.opts.length || g[0][2] !== r.ok || g[0][3] === 'prod' || !['cold', 'help'].includes(g[0][3]) || (r.echo && g[0][3] !== 'help') });
      check('L3 logging: every pick reaches HZbr90.ans once as m:<card id> with the real option count, the right ok, kind cold / help (never prod); misses logged too',
        !logBad.length && L1.concat(L4).some(r => !r.ok) && L1.filter(r => r.fmt === 'r').every(r => r.kind === 'help'), { bad: logBad.slice(0, 3).map(r => [r.id, r.ok, r.log]), events: ev.length });
      check('L3b tw172a route events (not built here) keep Spanish options', ev.every(r => !r.opts.some(enOpt)), ev.map(r => r.opts));
      /* fit: the ask panel with a Nivel-1 reply and a Nivel-4 old item, default / ts1 / ts2 */
      const probe = `new Promise(r=>setTimeout(()=>{const de=document.scrollingElement,v=document.getElementById("view"),R=document.getElementById("cr170root");
        const small=[...(R?R.querySelectorAll("*"):[])].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&/[A-Za-z0-9áéíóúñ]/.test(n.nodeValue))&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,20));
        const z=parseFloat(getComputedStyle(v).zoom)||1,vis=R?Math.abs(R.getBoundingClientRect().height-R.offsetHeight*z)<2:true;const rb=R?R.getBoundingClientRect().bottom*(vis?1:z):9999;
        const S=HZcr170.state().S;r({over:de.scrollHeight>innerHeight+1||rb>innerHeight+1||(R&&R.scrollHeight>R.clientHeight+2),rb:Math.round(rb),small:small.slice(0,4),slab:!!document.querySelector("#cr170root .crq176b")&&!!S&&S.phase==="ask",fmt:S&&S.q&&S.q.fmt176b})},700))`;
      /* a wild fight (on a fresh save fight("leader") shows the route screen, not a battle); the probe needs a real ask phase */
      const ask = n => `(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));window.HZnivel=()=>Object.assign(__nv176(),{n:${n}});try{st.hp=maxHP()}catch(_){}
        const d=document.getElementById("tw172aDlg");if(d){const b=d.querySelector('[data-tw="later"],[data-tw="close"]');if(b)b.click();await w(300)}
        HZcr170.fight("wild");for(let i=0;i<20&&!HZcr170.state().S;i++)await w(200);await w(300);
        for(let i=0;i<12;i++){const S=HZcr170.state().S;if(S&&S.phase==="ask"&&S.q.v176b&&(${n}>2?S.q.fmt176b==="o":S.q.fmt176b==="r"))break;
          if(S&&S.phase==="ask"){document.querySelector('#cr170root [data-cr="pick"][data-k="'+S.q.opts.findIndex(o=>o.ok)+'"]').click();await w(300);continue}
          if(S&&["win","lose","caught","flee"].includes(S.phase)){try{st.hp=maxHP()}catch(_){}HZcr170.fight("wild");await w(500);continue}
          const b=document.querySelector('#cr170root [data-cr="frase"]');if(b){b.click();await w(400)}else await w(300)}window.HZnivel=__nv176})()`;
      const vbad = [];
      for (const ts of ['', 'ts1', 'ts2']) {
        await C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}")` : ''}`);
        for (const n of [1, 4]) { const r = await J(`(async()=>{try{await ${ask(n)}}catch(e){return JSON.stringify({err:e.message})}return JSON.stringify(await ${probe})})()`); if (r.err || r.over || r.small.length || !r.slab) vbad.push([ts || 'default', n, r]) }
      }
      /* L6: the top HUD (ui96 stage 2) appears in the middle of a fight at ts2: the stage refits, nothing runs past 800 px */
      const hudR = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const B=document.body.classList;const had=[...B].filter(c=>/^(ob96-\\d|top\\d+)$/.test(c));
        B.remove("ts1");B.add("ts2");B.add("ob96-0");B.remove("ob96-1","ob96-2","top115");await ${ask(1)};await w(300);const before=await ${probe};
        B.remove("ob96-0");B.add("ob96-2","top115");await w(500);const after=await ${probe};after.top=B.contains("top115")&&!B.contains("ob96-0");
        B.remove("ob96-2","top115","ts2");had.forEach(c=>B.add(c));return JSON.stringify({before,after,hook:typeof HZrefit176b})})()`);
      check('L6 the top HUD revealed mid-fight (ts2): the stage refits (HZrefit176b), no scroll', hudR.hook === 'function' && !hudR.before.over && !hudR.after.over && hudR.after.slab && hudR.after.top, hudR);
      await C.ev('document.body.classList.remove("ts1","ts2")');
      check('L4 fit: the battle question (Nivel 1 reply, Nivel 4 item) fits 1280x800 at default / ts1 / ts2, no scroll, nothing under 12 px', !vbad.length, vbad.slice(0, 4));
      check('L5 no page errors', !C.exc.length, C.exc.slice(0, 3));
      fs.writeFileSync(path.join(ROOT, 'out', 's176', 'fx176b_live.json'), JSON.stringify({ L1, L4 }, null, 1));
    } finally { C.close() }
  }
  console.log('\nfx176b_test: ' + ok.length + ' ok, ' + fail.length + ' failed');
  if (fail.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1) });
