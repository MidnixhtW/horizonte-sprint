/* un174c_test (s150 un-AI pass, interface copy). Usage:
     node tools/un174c_test.js                      unit checks only
     node tools/un174c_test.js out/u174c.html [port] [shots|before] [dump]
   port defaults to 9403 (this step's port). «shots» writes out/un174/c_after_*.png; «before» writes c_before_*.png and skips the
   page checks (run it on an unpatched copy). «dump» prints the visible chrome text of each sample screen. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const un = require('./un174c.js');
const ok = [], fail = [];
const check = (n, c, d) => { (c ? ok : fail).push(n); console.log((c ? 'ok   ' : 'FAIL ') + n + (c || d === undefined ? '' : '  ' + JSON.stringify(d).slice(0, 600))) };
(async () => {
  /* ---------- U: the step itself ---------- */
  const COPY = un.COPY;
  check('U1 the copy table loads, every entry has old/new/where, no entry repeats', Array.isArray(COPY) && COPY.length > 20 &&
    COPY.every(e => e && typeof e.old === 'string' && typeof e.new === 'string' && e.old && e.old !== e.new && /^(src|rt)$/.test(e.where)) &&
    new Set(COPY.map(e => e.where + '|' + e.old)).size === COPY.length);
  const neu = COPY.map(e => e.new).join('\n');
  check('U2 no new string carries an exclamation mark, a banned form or a hype word', !/!/.test(neu.replace(/«[^»]*»/g, '')) &&
    !/\bparc(e|ero)\b|vosotros|\bvale\b|zumo|h[áa]gale|¿Qué más,? pues|\b(awesome|amazing|unlock(ed)?|supercharge|epic|great job|you've got this|let's go)\b/i.test(neu),
    COPY.filter(e => /!/.test(e.new.replace(/«[^»]*»/g, ''))).map(e => e.new).slice(0, 4));
  check('U3 no chance or network in the step', !/Math\.random|\bfetch\s*\(|XMLHttpRequest/.test(fs.readFileSync(path.join(__dirname, 'un174c.js'), 'utf8') + fs.readFileSync(path.join(__dirname, 'un174c_rt.js'), 'utf8')));
  const R = un.rules;
  const cases = [
    ['¡Pelea perfecta! En tu próxima pelea sale un duende.', 'Pelea perfecta. En tu próxima pelea sale un duende.'],
    ['Heart restored! ', 'Heart restored '],
    ['🗺️ ¡Misión cumplida! «¡Dale!» · Quest complete!', '🗺️ Misión cumplida. «¡Dale!» · Quest complete'],
    ['¿Listo?', '¿Listo?'],
    ['Nice! +3 XP', 'Nice. +3 XP'],
    ['¡Eso!', 'Eso'],
  ];
  const bad = cases.filter(([a, b]) => R.clean174c(a) !== b).map(([a, b]) => [a, R.clean174c(a), b]);
  check('U4 the chrome cleaner drops «!» and «¡…!» outside «quotes», keeps ¿…? and quoted speech, and is idempotent',
    !bad.length && cases.every(([, b]) => R.clean174c(b) === b), bad);
  const mk = extra => '<html><head></head><body>' + COPY.filter(e => e.where === 'src').map(e => e.old).join('\n') + (extra || '') + '</body></html>';
  check('U5 patch applies once, refuses a second run, a duplicate anchor throws', (() => {
    const p = un.patch(mk(), { counts: Object.fromEntries(COPY.filter(e => e.where === 'src').map(e => [e.old, 1])) });
    if (!p.includes(un.MARK) || !p.includes('<script id="un174c_rt">')) return false;
    try { un.patch(p); return false } catch (e) { if (!/already/.test(e.message)) return false }
    const first = COPY.find(e => e.where === 'src');
    try { un.patch(mk(first.old), { counts: {} }); return false } catch (e) { return /matched 2x/.test(e.message) } })());

  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) return done();
  const mode = process.argv[4] || '', before = mode === 'before', shots = mode === 'shots' || before, dump = process.argv.includes('dump');
  const html = fs.readFileSync(file, 'utf8');
  const n = t => html.split(t).length - 1;
  if (!before) {
    check('P1 the built page carries un174c once', n(un.MARK) === 1 && n('<script id="un174c_rt">') === 1);
    const src = COPY.filter(e => e.where === 'src');
    const left = src.filter(e => html.includes(e.old) && !e.new.includes(e.old));
    check('P2 every source swap is in: old strings gone, new strings present', !left.length && src.every(e => html.includes(e.new)),
      { left: left.map(e => e.old.slice(0, 60)).slice(0, 5), miss: src.filter(e => !html.includes(e.new)).map(e => e.new.slice(0, 60)).slice(0, 5) });
  }
  const { launch } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9403));
  const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
  const outDir = path.join(ROOT, 'out', 'un174'); fs.mkdirSync(outDir, { recursive: true });
  const shot = async nm => { if (!shots) return; const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(outDir, 'c_' + (before ? 'before' : 'after') + '_' + nm + '.png'), Buffer.from(s.result.data, 'base64')) };
  /* the chrome of a screen: visible toasts, buttons, headings, labels, English sub-lines that sit in chrome; never #dlg or quiz options */
  const CHROME = `(()=>{const vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden";
    const sel=".toast,#toast126 > *,button,.btn,h1,h2,h3,.lbl,.pix,.kk162a,[role=status]";
    const skip="#dlg,#dlgTxt,#dlgEn,.opts,.opt,.q,.crq,[data-cr=pick],.old164d,script,style";
    const enP=".en154,.hz-gl,.s129en,.en71,.b129en,[lang=en]";const out=[];for(const e of document.querySelectorAll(sel)){if(!vis(e)||e.closest(skip))continue;if(e.matches("button,.btn")&&!e.closest(".toast,h1,h2,h3")&&!e.querySelector(enP)&&!/ · [A-Za-z]/.test(e.textContent))continue;const t=(e.innerText||"").trim();if(t)out.push(t.replace(/\\s+/g," ").slice(0,160))}
    return [...new Set(out)]})()`;
  const W = 'const w=ms=>new Promise(r=>setTimeout(r,ms));';
  const screens = [
    ['opening', ''],
    ['menu', 'HZmenu164.open()'],
    ['shop', 'HZshop132.open()'],
    ['escalera', 'HZescalera()'],
    ['reward', '(()=>{const v=Object.assign({},HZnivel());v.n=Math.max(2,v.n|0);HZcele172r(v)})()'],
    ['fight', `(async()=>{${W}document.querySelectorAll(".overlay,[role=dialog]").forEach(e=>{if(!e.closest("#view"))e.remove()});HZcr170.open();await w(400);try{HZcr170._t.click({dataset:{cr:"pick",id:"tucan"}})}catch(_){}await w(300);HZcr170.fight("wild");await w(500);
      const q=s=>document.querySelector('#cr170root '+s);for(let n=0;n<24;n++){const S=HZcr170.state().S;if(!S||["win","lose"].includes(S.phase))break;if(S.phase==="ask"){const k=S.q.opts.findIndex(o=>o.ok);const b=q('[data-cr="pick"][data-k="'+k+'"]');if(b)b.click()}else{const b=q('[data-cr="frase"]');if(b)b.click()}await w(220)}await w(700)})()`],
  ];
  const all = {};
  try {
    await C.load(file, {});
    await C.sleep(6000);
    for (const [nm, js] of screens) {
      if (js) { const r = await J(`(async()=>{try{await (${js})}catch(e){return JSON.stringify({err:String(e&&e.message||e)})}return "1"})()`); if (r && r.err) console.log('  ' + nm + ': ' + r.err) }
      await C.sleep(900);
      all[nm] = await J(`JSON.stringify(${CHROME})`);
      if (dump) console.log('--- ' + nm + '\n  ' + (all[nm] || []).join('\n  '));
      await shot(nm);
    }
    if (!before) {
      /* the cleaner only touches chrome: «!» inside «quotes» (spoken Spanish) may stay, and the speech marks ¡…! of a line with a clip */
      const bang = Object.entries(all).flatMap(([nm, L]) => (L || []).filter(t => /!/.test(t.replace(/«[^»]*»/g, ''))).map(t => nm + ': ' + t));
      check('S1 sample screens (opening, menu, shop, La escalera, a reward, a fight result) show no «!» in their chrome', !bang.length, bang.slice(0, 8));
      const t = await J(`(async()=>{${W}toast("¡Pelea perfecta! Perfect fight!");let e=null;for(let i=0;i<20&&!e;i++){await w(250);e=[...document.querySelectorAll(".toast,#toast126 > *")].find(x=>/Pelea perfecta/.test(x.textContent))}await w(400);return JSON.stringify(e?e.innerText:"none")})()`);
      check('S2 a live toast is cleaned: «¡Pelea perfecta! Perfect fight!» shows without exclamation marks', typeof t === 'string' && /Pelea perfecta/.test(t) && !/!/.test(t), t);
      const rt = COPY.filter(e => e.where === 'rt').slice(0, 1)[0];
      const r2 = rt ? await J(`(async()=>{${W}const b=document.createElement("button");b.className="btn";b.textContent=${JSON.stringify(rt.old)};document.body.appendChild(b);await w(600);const t=b.textContent;b.remove();return JSON.stringify(t)})()`) : null;
      check('S3 a runtime copy swap reaches a button: «' + (rt && rt.old) + '» → «' + (rt && rt.new) + '»', !rt || r2 === rt.new, r2);
      /* a recorded-clip line keeps its text: dialogue is never touched, and a chrome element whose text has a clip is skipped */
      const c = await J(`(async()=>{${W}const M=window.HZvm88||(typeof VMAP!=="undefined"?VMAP:{});const k=Object.keys(M).find(x=>/!/.test(x)&&x.length<60);if(!k)return JSON.stringify({none:1});
        const h=document.createElement("h2");h.textContent=k;document.body.appendChild(h);const d=document.getElementById("dlgTxt");let dk=null;if(d){dk=d.textContent;d.textContent=k}await w(700);
        const out={k,h:h.textContent,d:d?d.textContent:k};h.remove();if(d)d.textContent=dk;return JSON.stringify(out)})()`);
      check('S4 a line with a recorded clip is unchanged (in a heading and in the dialogue box)', c && (c.none || (c.h === c.k && c.d === c.k)), c);
      check('S5 no page errors', !C.exc.length, C.exc.slice(0, 3));
    }
  } finally { C.close() }
  done();
})().catch(e => { console.error(e); process.exit(1) });
function done() { console.log('\nun174c_test: ' + ok.length + ' ok, ' + fail.length + ' failed'); if (fail.length) process.exit(1) }
