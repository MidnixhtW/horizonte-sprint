/* fx175a_test (s175 «Islas» + «Frases marco»).
   U  unit, no page: step hygiene (needs un174d, applies once, refuses a second run), runtime parses, no chance / network / device voice /
      typing, data shape (4 islands of 6-8 lines, 2 wrong options per player line, frames with one slot and 4-6 fillers), no banned forms,
      tú/usted per speaker.
   L  live (headless Edge, fresh profile, 1280x800, fake Xbox pad, port 9410): the «Islas» door on the ☰ menu reached and opened by the pad;
      every island's Escucha / Ensayo / Dilo by pad only; a miss costs nothing (pesos and health unchanged, the right line shown, the
      talk goes on); the reward once per day; «Isla dominada» only after two different days; frame slot swap by D-pad Left/Right (focus
      stays put), ¿Qué dice? by pad; B backs out frame -> Islas -> menu; answers logged honestly (pick-from-3 = recent/3; Dilo = prod/0
      only after the hidden line, «Casi» not graded); every screen fits 1280x800 with no scroll at default / ts1 / ts2; text >= 12 px;
      no text inputs; quiz options are the Spanish lines from the data; no page errors. Saves 3 screenshots.
   Usage: node tools/fx175a_test.js [page.html] [port] [shots-dir]   (port default 9410; shots default out/isl175) */
const fs = require('fs'), path = require('path');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const step = require('./fx175a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx175a_rt.js'), 'utf8');
const DATA = fs.readFileSync(path.join(__dirname, '..', 'data', 'fx175a_islas.json'), 'utf8');
const D = JSON.parse(DATA);
(async () => {
  /* ---------- unit ---------- */
  check('U0 patch needs un174d, applies once (CSS + runtime before </body>, marker in <head>), refuses a second run', (() => {
    try { step.patch('<html><head></head><body></body></html>', RT, DATA); return false } catch (e) { if (!/after un174d/.test(e.message)) return false }
    const p = step.patch('<html><head></head><body><script id="un174d_rt"></script></body></html>', RT, DATA);
    if (p.split(step.MARK).length !== 2 || !p.includes('<script id="fx175a_rt">') || !p.includes('<style id="fx175a">') || !p.includes('window.ISL175A=')) return false;
    try { step.patch(p, RT, DATA); return false } catch (e) { return /already/.test(e.message) } })());
  check('U1 runtime parses; no Math.random, network, speechSynthesis, microphone, inputs', (() => { try { new Function(RT) } catch (e) { return false }
    return !/Math\.random|\bfetch\s*\(|XMLHttpRequest|speechSynthesis|SpeechRecognition|getUserMedia|<input|<textarea|contenteditable/.test(RT) })());
  const lines = []; D.islands.forEach(I => I.lines.forEach(l => { lines.push(l.es); (l.wrong || []).forEach(w => lines.push(w)) }));
  D.frames.forEach(F => { lines.push(F.es); F.fill.forEach(f => lines.push(f.es)) });
  check('U2 data: 4 islands of 6-8 lines, 4 player lines each with 2 wrong options; ~10 frames with one slot and 4-6 fillers',
    D.islands.length === 4 && D.islands.every(I => I.lines.length >= 6 && I.lines.length <= 8 && I.lines.filter(l => l.p).length === 4 && I.lines.every(l => !l.p || (l.wrong.length === 2 && l.wrong.every(w => w !== l.es)))) &&
    D.frames.length === 10 && D.frames.every(F => F.es.split('___').length === 2 && F.fill.length >= 4 && F.fill.length <= 6));
  const BAN = /\bvosotros\b|\bvale\b|\bzumo\b|\bparce\b|qué más,? pues|se[ñn]ora\s+Rina|doña Rina|\bBaye\b|computadora|h[áa]gale/i;
  check('U3 no banned forms (vosotros, vale, zumo, parce, ¿qué más, pues?, «señora Rina», Baye) in any line', !lines.some(l => BAN.test(l)) && !BAN.test(DATA.replace(/"_note"[^\n]*/, '')), lines.filter(l => BAN.test(l)));
  const rina = D.islands.find(I => I.id === 'presento'), tachi = D.islands.find(I => I.id === 'preguntas'), bros = D.islands.filter(I => /Tari|Fredo/.test(I.who));
  check('U4 register: usted with señorita Rina and Tía Tachi (no tú forms in their talks), tú with Tari and Fredo (no usted forms)',
    [rina, tachi].every(I => I.lines.every(l => !/\b(tú|estás|quieres|te gusta|eres)\b/i.test(l.es))) && bros.every(I => I.lines.every(l => !/\busted\b/i.test(l.es))));
  check('U5 every quiz option is Spanish (none equals its English sub-line, none is plain English)', D.islands.every(I => I.lines.every(l => !l.p || [l.es, ...l.wrong].every(o => o !== l.en && !/^(I |You |The |Yes\b|Hello)/.test(o)))));
  check('U6 frames: the 3 «¿Qué dice?» questions ask 3 different fillers; no English words inside the Spanish fillers', D.frames.every(F => { const m = F.fill.length; return new Set([0, 1, 2].map(q => [0, 2, m > 4 ? 4 : 1][q] % m)).size === 3 }) &&
    /ans = \[0, 2, m > 4 \? 4 : 1\]\[q\] % m/.test(RT) && !D.frames.some(F => F.fill.some(f => /\b(I'm|the|fork|tired|you)\b/i.test(f.es))));
  check('U7 audio only through the exact-line voice map (HZvoiced + HZplaySeq) and only for lines the data opts in (clip: true), never a device voice', /mine && window\.HZvoiced && HZvoiced\(t\)/.test(RT) && /HZplaySeq\(\[t\]\)/.test(RT) && /say175a\(l\.es, l\.clip === true\)/.test(RT) && !/speechSynthesis|SpeechSynthesisUtterance/.test(RT) &&
    D.islands.every(I => I.lines.every(l => l.clip === undefined || typeof l.clip === 'boolean')));
  check('U8 honest record in the runtime: one grade per item per day, «dominada» only from the first finished run of a day', /if \(s\.lg\.ids\[id\]\) \{/.test(RT) && /if \(well && first\)/.test(RT));
  /* ---------- live ---------- */
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log('\nfx175a_test: ' + ok.length + ' ok, ' + fail.length + ' failed (unit only)'); process.exit(fail.length ? 1 : 0) }
  const html = fs.readFileSync(file, 'utf8');
  check('P1 the built page carries fx175a once', html.split(step.MARK).length === 2 && html.split('<script id="fx175a_rt">').length === 2 && html.split('<style id="fx175a">').length === 2);
  const SHOTS = path.resolve(process.argv[4] || path.join(__dirname, '..', 'out', 'isl175')); fs.mkdirSync(SHOTS, { recursive: true });
  const { launch } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9410));
  const J = async (js, ms) => { try { await C.send('Page.bringToFront') } catch (e) { } const r = await C.ev(js, ms || 120000); try { return JSON.parse(r) } catch (e) { return r } };
  const shot = async n => { const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SHOTS, n), Buffer.from(r.result.data, 'base64')); return path.join(SHOTS, n) };
  const K = 'horizonteSprint1', SAVE = JSON.stringify({ xp: 400, stars: {}, seen: { a: { r: 1, w: 0 } }, savedAt: 1, intro: true, ftue: { done: true } });
  /* helpers in the page: a pad press, the focused element, a fit probe (default / ts1 / ts2), the answer log */
  const H = `const w=ms=>new Promise(r=>setTimeout(r,ms));const P=async(b,n)=>{for(let i=0;i<(n||1);i++){await __press(b,90);await w(140)}};
    const foc=()=>{const a=document.activeElement;return a?(a.id||a.dataset.a175a||a.dataset.pane164||a.className||a.tagName):null};
    const fit=()=>{const o={};for(const ts of ["","ts1","ts2"]){document.body.classList.remove("ts1","ts2");if(ts)document.body.classList.add(ts);const r=document.getElementById("isl175a");
      const els=r?[...r.querySelectorAll("*")].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())):[];
      o[ts||"d"]={sh:document.scrollingElement.scrollHeight,bot:r?Math.round(Math.max(...[...r.querySelectorAll("*")].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().bottom))):0,min:els.length?Math.min(...els.map(e=>parseFloat(getComputedStyle(e).fontSize))):0,inp:r?r.querySelectorAll("input,textarea,select,[contenteditable]").length:-1}}
      document.body.classList.remove("ts1","ts2");return o};`;
  const fitOk = o => o && ['d', 'ts1', 'ts2'].every(k => o[k] && o[k].sh <= 800 && o[k].bot <= 800 && o[k].min >= 12 && o[k].inp === 0);
  const fits = [];
  try {
    await C.load(file, { [K]: SAVE }); for (let i = 0; i < 80; i++) { if (await C.ev('!!(window.HZisl175a&&window.HZmenu164&&window.HZfx174d)')) break; await C.sleep(500) } await C.sleep(1500);
    await J(`(async()=>{${H}window.__ans=[];window.__gc=[];window.__play=[];const p0=window.HZplaySeq;if(typeof p0==="function")window.HZplaySeq=function(l){if(document.getElementById("isl175a"))__play.push([].concat(l));return p0.apply(this,arguments)};const g0=gainCash;gainCash=function(n){const c=st.cash;const r=g0.apply(this,arguments);__gc.push(st.cash-c);return r};const o=HZbr90.ans;HZbr90.ans=function(){__ans.push([...arguments]);return o.apply(this,arguments)};return 1})()`);
    /* ---------- L1 the menu door, by pad ---------- */
    const m1 = await J(`(async()=>{${H}for(let k=0;k<8&&typeof dlgOpen!=="undefined"&&dlgOpen;k++){await P(0);await w(300)}HZmenu164.open();await w(1500);
      const t=document.getElementById("tl175a"),g=t&&t.parentElement;const msh={};for(const ts of ["","ts1","ts2"]){document.body.classList.remove("ts1","ts2");if(ts)document.body.classList.add(ts);await w(120);msh[ts||"d"]=document.scrollingElement.scrollHeight}document.body.classList.remove("ts1","ts2");const path=[];const cols=g&&getComputedStyle(g).gridTemplateColumns.split(" ").length;
      for(let i=0;i<40&&document.activeElement!==t;i++){const a=document.activeElement,inG=g&&g.contains(a);const ka=inG?[...g.children].indexOf(a.closest?(a.closest("#m164 .g164 > *")||a):a):-1,kt=[...g.children].indexOf(t);/* s151: Criaturas sits right of Islas, so step Left when past it */await P(inG?(ka>kt?14:15):13);path.push(foc())}
      const at=document.activeElement===t;await P(0);await w(500);const r=document.getElementById("isl175a");
      return JSON.stringify({tile:!!t,cols,msh,at,path:path.slice(-6),open:!!r&&r.dataset.scr,sh:document.scrollingElement.scrollHeight})})()`);
    check('L1 the ☰ menu has a door «Islas» (9th; 10 columns once fx176a adds «Criaturas»); the D-pad reaches it and A opens the Islas screen', m1.tile && m1.cols >= 9 && m1.at && m1.open === 'hub' && m1.sh <= 800 && m1.msh && ['d', 'ts1', 'ts2'].every(k => m1.msh[k] <= 800), m1);
    const f0 = await J(`(async()=>{${H}return JSON.stringify(fit())})()`); fits.push(['hub', f0]);
    await C.sleep(900); await shot('islas_list.png');
    /* ---------- L2-L5 the four islands, pad only ---------- */
    const isl = [];
    for (let n = 0; n < 4; n++) {
      const r = await J(`(async()=>{${H}const v=()=>document.getElementById("isl175a");const out={n:${n},pre:document.activeElement.dataset.n};
        for(let i=0;i<6&&document.activeElement.dataset.n!=="${n}";i++)await P(+document.activeElement.dataset.n<${n}?15:14);out.foc=document.activeElement.dataset.n;await P(0);await w(250);out.scr=v().dataset.scr;out.title=v().querySelector("h1").textContent;
        /* Escucha: A through 8 lines */const seen=[];for(let i=0;i<8;i++){seen.push(v().querySelector(".big175a .ln175a").textContent);await P(0);await w(120)}
        out.listen=seen;out.ph1=v().dataset.ph;
        /* Ensayo */const cash0=st.cash,hp0=st.hp,gc0=__gc.length;out.picks=[];
        for(let k=0;k<4;k++){const opts=[...v().querySelectorAll(".op175a")].map(b=>b.textContent.replace(/^\\d/,""));
          if(${n}===0&&k===0){for(let d=0;d<3&&document.activeElement.dataset.o==="0";d++)await P(13)}
          const chosen=document.activeElement&&document.activeElement.dataset.o;await P(0);await w(150);
          const lc=v().querySelector(".lc175a.me175a .ln175a");out.picks.push({opts,chosen,shown:lc&&lc.textContent,dis:v().querySelectorAll(".op175a[disabled]").length,ok:!!v().querySelector(".op175a.ok175a")});
          if(${n}===0&&k===0){out.missFit=fit();out.cash1=st.cash;out.hp1=st.hp}
          await P(0);await w(150)}
        out.cash0=cash0;out.hp0=hp0;out.ph2=v().dataset.ph;
        /* Dilo: hidden line, A shows it, then rate (island 1: Casi on line 2, No me salió on line 3) */out.say=[];
        for(let k=0;k<4;k++){const hid=!!v().querySelector(".hid175a"),txtHidden=v().querySelector(".stg175a").textContent;const a0=__ans.length;
          if(${n}===0&&k===0)out.sayFit=fit();
          await P(0);await w(150);const shown=!!v().querySelector(".rt175a");const a1=__ans.length;if(${n}===0&&k===1)out.revFit=fit();
          if(${n}===1&&k===1)await P(15);if(${n}===1&&k===2)await P(15,2);const rate=document.activeElement&&document.activeElement.dataset.r;
          await P(0);await w(150);out.say.push({hid,shown,rate,before:a1-a0,logged:__ans.slice(a1).map(a=>a.slice(0,5)),txtHidden:txtHidden.slice(0,160)})}
        out.ph3=v().dataset.ph;await w(500);out.gc=__gc.slice(gc0);out.inj=document.querySelectorAll("#isl175a [data-hz-next-fixed]").length+[...v().querySelectorAll("button")].filter(b=>/Siguiente paso/.test(b.textContent)).length;out.endBtn=foc();out.end=v().querySelector(".en175a")&&v().querySelector(".en175a").textContent.replace(/\\s+/g," ");out.endFit=fit();out.cash2=st.cash;out.endFoc=foc();
        await P(0);await w(250);out.back=v()&&v().dataset.scr;out.after={mode:typeof mode!=="undefined"?mode:null,act:foc(),vw:(document.getElementById("view").textContent||"").slice(0,200)};return JSON.stringify(out)})()`, 240000);
      isl.push(r); if (process.env.DBG175) console.log(JSON.stringify({endFoc:r.endFoc,after:r.after,back:r.back}));
      const I = D.islands[n], mine = I.lines.filter(l => l.p);
      check(`L2.${n + 1} «${I.es}» by pad: Escucha shows the 8 lines in order with A, then Ensayo`, r.scr === 'isl' && r.title === I.es && JSON.stringify(r.listen) === JSON.stringify(I.lines.map(l => l.es)) && r.ph1 === 'rehearse', { foc: r.foc, listen: r.listen && r.listen.length, ph1: r.ph1 });
      check(`L3.${n + 1} «${I.es}» Ensayo: 3 Spanish options from the data each time, the picked one locks the set, the right line is shown in character, then Dilo`,
        r.picks.length === 4 && r.picks.every((p, k) => p.opts.length === 3 && p.opts.every(o => [mine[k].es, ...mine[k].wrong].includes(o)) && p.dis === 3 && p.ok && p.shown === mine[k].es) && r.ph2 === 'say', r.picks.map(p => p.chosen));
      check(`L4.${n + 1} «${I.es}» Dilo: the line is hidden until A, then the 3 self-ratings; the end card (focus on «Listo», no stray «Siguiente paso») and A goes back to the list`,
        r.say.every((s, k) => s.hid && s.shown && s.before === 0 && !s.txtHidden.includes(mine[k].es)) && r.ph3 === 'end' && /Isla completa/.test(r.end) && r.inj === 0 && r.endBtn === 'hub' && r.back === 'hub', { say: r.say.map(s => [s.hid, s.shown, s.rate]), inj: r.inj, endBtn: r.endBtn, back: r.back });
    }
    const i0 = isl[0], i1 = isl[1];
    check('L5 a miss costs nothing: the wrong pick is marked, the right line is shown, pesos and health unchanged, the talk goes on', i0.picks[0].chosen !== '0' && i0.cash1 === i0.cash0 && i0.hp1 === i0.hp0 && i0.picks[0].shown === D.islands[0].lines[1].es && i0.ph2 === 'say', { chosen: i0.picks[0].chosen, c: [i0.cash0, i0.cash1], hp: [i0.hp0, i0.hp1] });
    check('L6 finishing pays once today (the +$ on the card is what the payout really added); the end card tracks «dominada» honestly (not after one day)', isl.every(r => r.cash2 > r.cash0 && r.gc.includes(+((r.end.match(/\+\$(\d+)/) || [])[1])) && !/Isla dominada/.test(r.end)), isl.map(r => [r.cash0, r.cash2, r.gc, (r.end.match(/\+\$\d+/) || [])[0]]));
    /* ---------- L7 answers logged honestly ---------- */
    const lg = await J(`JSON.stringify(__ans.map(a=>a.slice(0,5)))`);
    const reh = lg.filter(a => /^isl175:/.test(a[0])), dilo = lg.filter(a => /^dilo175:/.test(a[0]));
    check('L7 Ensayo answers go to HZbr90.ans as recent / 3 options (never production); Dilo as prod / 0 only for «Lo dije bien» (ok) and «No me salió» (miss), «Casi» not graded',
      reh.length === 16 && reh.every(a => a[3] === 'recent' && a[4] === 3) && reh[0][2] === false && dilo.length === 15 && dilo.every(a => a[3] === 'prod' && a[4] === 0) &&
      i1.say[1].rate === '2' && i1.say[1].logged.length === 0 && i1.say[2].rate === '1' && i1.say[2].logged.length === 1 && i1.say[2].logged[0][2] === false && i1.say[0].logged[0][2] === true, { reh: reh.length, dilo: dilo.length, say1: i1.say.map(s => [s.rate, s.logged]) });
    fits.push(['ensayo miss', i0.missFit], ['dilo hidden', i0.sayFit], ['dilo ratings', i0.revFit], ['end card', i0.endFit]);
    /* reward once per day, mastery needs a 2nd day */
    /* island 3 («gusta») was finished once today (its good-run credit is cleared first, as if that run was weak). A perfect repeat minutes later pays nothing, is not
       graded again and does not count toward «dominada» (same-day repeat). Then "tomorrow" (yesterday's good run in the save, today's
       pay and log stamps aged): a perfect first run pays again, is graded again and makes it «Isla dominada» */
    const rp = await J(`(async()=>{${H}const v=()=>document.getElementById("isl175a");
      const run=async()=>{document.querySelector('[data-a175a=isl][data-n="2"]').click();await w(200);
        for(let i=0;i<8;i++){v().querySelector(".pr175a").click();await w(30)}for(let k=0;k<4;k++){v().querySelector('.op175a[data-o="0"]').click();await w(30);v().querySelector(".pr175a").click();await w(30)}
        for(let k=0;k<4;k++){v().querySelector('[data-a175a=reveal]').click();await w(30);v().querySelector('.rb175a[data-r="3"]').click();await w(30)}await w(400);return v().querySelector(".en175a").textContent.replace(/\\s+/g," ")};
      const wellT=()=>(st.isl175.well.gusta||[]).includes(st.isl175.pay.gusta);
      st.isl175.well.gusta=[];const c0=st.cash,a0=__ans.length,well0=JSON.stringify(st.isl175.well.gusta||[]);const e1=await run();const c1=st.cash,a1=__ans.length,dom1=HZisl175a.mastered("gusta"),well1=JSON.stringify(st.isl175.well.gusta||[]);
      HZisl175a.back();await w(200);
      st.isl175.pay.gusta="2000-01-02";st.isl175.well.gusta=["2000-01-02"];st.isl175.lg={};
      const e2=await run();const c2=st.cash,a2=__ans.length,dom2=HZisl175a.mastered("gusta"),new2=__ans.slice(a1).map(a=>a.slice(0,5));
      HZisl175a.back();await w(200);const mk=document.querySelector('[data-n="2"][data-a175a=isl] .dm175a');
      return JSON.stringify({c0,c1,c2,a0,a1,a2,e1,e2,dom1,dom2,well0,well1,new2,mk:!!mk})})()`);
    check('L8 a perfect repeat the same day pays nothing («Ya cobraste»), is not graded again and does not count toward «dominada»',
      rp.c1 === rp.c0 && /Ya cobraste/.test(rp.e1) && rp.a1 === rp.a0 && !rp.dom1 && rp.well1 === rp.well0 && /Repítela otro día/.test(rp.e1) && !/Isla dominada/.test(rp.e1), rp);
    check('L8b the next day: a perfect first run pays again, is graded again (8 answers: 4 recent/3, 4 prod/0) and, with yesterday\'s good run, makes the island «dominada» (card and list mark)',
      rp.c2 > rp.c1 && /\+\$\d+/.test(rp.e2) && rp.new2.length === 8 && rp.new2.filter(a => a[3] === 'recent' && a[4] === 3).length === 4 && rp.new2.filter(a => a[3] === 'prod' && a[4] === 0).length === 4 && rp.dom2 && /Isla dominada/.test(rp.e2) && rp.mk, { c: [rp.c1, rp.c2], e2: rp.e2, n: rp.new2.length, dom2: rp.dom2, mk: rp.mk });
    /* ---------- L9 frames: D-pad swaps, focus stays; ¿Qué dice? by pad; B backs out ---------- */
    const fr = await J(`(async()=>{${H}const v=()=>document.getElementById("isl175a");document.querySelector('[data-a175a=frm][data-n="7"]').click();await w(300);
      /* D-pad presses held 160 ms: a 137 MB page can pause a frame long enough to drop a 90 ms tap in headless runs */const PL=async b=>{await __press(b,160);await w(160)};
      const s0=v().querySelector("#sl175a").textContent,f0=foc();await PL(15);const s1=v().querySelector("#sl175a").textContent,e1=v().querySelector("#fe175a").textContent,f1=foc();
      await PL(15);const s2=v().querySelector("#sl175a").textContent;await PL(14);const s3=v().querySelector("#sl175a").textContent,f3=foc(),on=v().querySelector(".cp175a.on").textContent;
      const t0=performance.now();HZisl175a.swap(1);const an=document.getElementById("sl175a").getAnimations().map(a=>a.effect.getComputedTiming().duration);
      const fitSee=fit();return JSON.stringify({s0,s1,s2,s3,e1,f0,f1,f3,on,an,fitSee,scr:v().dataset.scr})})()`);
    const F7 = D.frames[7];
    check('L9 frame «¿Me regala …?»: D-pad Right / Right / Left swaps the slot filler (and its gloss and chip), focus stays on the gold button, 120 ms feedback',
      fr.s0 === F7.fill[0].es && fr.s1 === F7.fill[1].es && fr.s2 === F7.fill[2].es && fr.s3 === F7.fill[1].es && fr.e1 === F7.en.replace('___', F7.fill[1].en) && fr.f0 === fr.f1 && fr.f1 === fr.f3 && fr.f0 === 'check' && fr.on.startsWith(F7.fill[1].es) && fr.an.includes(120), fr);
    fits.push(['frame', fr.fitSee]);
    await C.sleep(900); await shot('frase_marco.png');
    const fq = await J(`(async()=>{${H}const v=()=>document.getElementById("isl175a");const a0=__ans.length;await P(0);await w(200);const scr=v().dataset.fph;const qs=[];
      for(let q=0;q<3;q++){const opts=[...v().querySelectorAll(".op175a")].map(b=>b.textContent.replace(/^\\d/,""));const en=v().querySelector(".ask175a .en154").textContent;if(q===0)window.__qfit=fit();await P(0);await w(150);qs.push({opts,en,right:!!v().querySelector(".op175a.ok175a")});await P(0);await w(150)}
      const end=v().dataset.fph,logged=__ans.slice(a0).map(a=>a.slice(0,5));const endFit=fit();
      await P(1);await w(250);const b1=v()&&v().dataset.scr+"/"+v().dataset.fph;await P(1);await w(250);const b2=v()&&v().dataset.scr;await P(1);await w(900);
      return JSON.stringify({scr,qs,end,logged,b1,b2,menu:!!document.querySelector("#m164"),isl:!!v(),qfit:__qfit,endFit})})()`);
    const sentences = F7.fill.map(f => F7.es.replace('___', f.es));
    check('L10 ¿Qué dice? by pad: 3 questions, the English meaning under the prompt, 3 Spanish sentences each; logged recent / 3',
      fq.scr === 'q' && fq.qs.length === 3 && fq.qs.every(q => q.opts.length === 3 && q.opts.every(o => sentences.includes(o)) && q.right && /^Can I have/.test(q.en)) && fq.end === 'end' && fq.logged.length === 3 && fq.logged.every(a => /^frm175:meregala:/.test(a[0]) && a[3] === 'recent' && a[4] === 3), fq);
    check('L11 B backs out one level at a time: frame result -> frame -> Islas -> the ☰ menu', fq.b1 === 'frm/see' && fq.b2 === 'hub' && fq.menu && !fq.isl, { b1: fq.b1, b2: fq.b2, menu: fq.menu });
    fits.push(['que dice', fq.qfit], ['frame end', fq.endFit]);
    /* ---------- L15-L18 same-day repeats, B mid-island, audio, day-turning order ---------- */
    const rq = await J(`(async()=>{${H}const v=()=>document.getElementById("isl175a");HZisl175a.open();await w(300);document.querySelector('[data-a175a=frm][data-n="7"]').click();await w(200);
      const hd=v().querySelector(".hd175a .en154").textContent;const a0=__ans.length,l0=HZisl175a.log.length;v().querySelector('[data-a175a=check]').click();await w(150);
      for(let q=0;q<3;q++){v().querySelector('.op175a[data-o="0"]').click();await w(60);v().querySelector(".pr175a").click();await w(60)}
      const res=v().querySelector(".lc175a .ln175a").textContent,skips=HZisl175a.log.slice(l0).map(x=>!!x.skip);
      return JSON.stringify({hd,res,newAns:__ans.length-a0,skips})})()`);
    check('L15 ¿Qué dice? again the same day: the result shows, but nothing is graded again (practice); the frame header has no raw «___»', rq.res === '3 de 3' && rq.newAns === 0 && rq.skips.length === 3 && rq.skips.every(Boolean) && !/___/.test(rq.hd), rq);
    const bm = await J(`(async()=>{${H}const v=()=>document.getElementById("isl175a");HZisl175a.open();await w(300);for(let i=0;i<6&&document.activeElement.dataset.n!=="0";i++)await P(14);await P(0);await w(250);
      await P(0);await P(0);const k=HZisl175a.state().k,s1=v().dataset.scr;await P(1);await w(300);const s2=v()&&v().dataset.scr,f2=document.activeElement&&document.activeElement.dataset.f175a;
      await P(1);await w(900);return JSON.stringify({k,s1,s2,f2,menu:!!document.querySelector("#m164"),isl:!!v()})})()`);
    check('L16 B in the middle of an island goes back to the Islas list (focus on that island), B again goes to the ☰ menu', bm.k === 2 && bm.s1 === 'isl' && bm.s2 === 'hub' && bm.f2 === 'i0' && bm.menu && !bm.isl, bm);
    const au = await J(`(async()=>{const all=[];HZisl175a.data.islands.forEach(I=>I.lines.forEach(l=>all.push([l.vk||l.es,!!l.clip,!!(window.HZvoiced&&HZvoiced(l.vk||l.es))])));
      return JSON.stringify({played:__play,voiced:all.filter(x=>x[2]).map(x=>x[0]),optIn:all.filter(x=>x[1]).map(x=>[x[0],x[2]])})})()`);
    check('L17 audio: Escucha played no clip that the data has not opted in (an exact-text clip in another speaker\'s voice stays silent); every opted-in line has a clip',
      Array.isArray(au.played) && au.played.every(l => au.optIn.some(o => o[0] === l[0])) && au.optIn.every(o => o[1]), au);
    const od = await J(`JSON.stringify((()=>{const O=HZisl175a.order;let diff=0,n=0;for(let i=0;i<4;i++)for(let k=0;k<4;k++){n++;if(JSON.stringify(O(i,k,700))!==JSON.stringify(O(i,k,701)))diff++}return{diff,n,today:O(0,0),same:JSON.stringify(O(0,0))===JSON.stringify(O(0,0))}})())`);
    check('L18 option order is fixed for a day and turns with the calendar day (no chance)', od.diff === od.n && od.same, od);
    /* Ensayo screenshot (island 4, an answer picked) */
    await J(`(async()=>{${H}HZisl175a.open();await w(300);document.querySelector('[data-a175a=isl][data-n="3"]').click();await w(200);for(let i=0;i<8;i++){document.querySelector(".pr175a").click();await w(30)}
      document.querySelector('.op175a[data-o="0"]').click();await w(300);return 1})()`);
    fits.push(['ensayo ok', await J(`(async()=>{${H}return JSON.stringify(fit())})()`)]);
    await C.sleep(900); await shot('isla_ensayo.png');
    /* the listen screen at its longest line */
    fits.push(['escucha long', await J(`(async()=>{${H}HZisl175a.open();await w(200);document.querySelector('[data-a175a=isl][data-n="1"]').click();await w(200);return JSON.stringify(fit())})()`)]);
    const bad = fits.filter(([n, o]) => !fitOk(o));
    check('L12 every Islas screen fits 1280x800 with no scroll at default / ts1 / ts2, all text >= 12 px, no text inputs', fits.length >= 10 && !bad.length, bad.length ? bad : fits.map(f => f[0]));
    const gl = await J(`JSON.stringify([...document.querySelectorAll("#isl175a .op175a,#isl175a .ln175a")].filter(e=>e.querySelector(".hz-gl,.gl48,[lang=en]")).length)`);
    check('L13 no English gloss injected into options or Spanish lines (the screen is hz-nogl)', gl === 0, gl);
    check('L14 no page errors', C.exc.length === 0, C.exc.slice(0, 4));
  } catch (e) { check('L live run threw', false, String(e && e.stack || e)) }
  finally { try { C.close() } catch (e) { } }
  console.log('\nfx175a_test: ' + ok.length + ' ok, ' + fail.length + ' failed');
  process.exit(fail.length ? 1 : 0);
})();
