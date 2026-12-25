/* fx164c_test (s164 learning algorithms). Unit + simulation checks, and with a page argument live checks in headless Edge.
   U  runtime parses, no chance; patch refuses a second run; new text clean (banned words, ILR, señora/doña Rina).
   S  tools/fx164c_sim.js (8 seeds): day-30 rank median 3/4/5 at 60/75/90 %; FP below the old rule; lesson due pile flat (d30 ≤ 80
      and ≤ d20 + 15); Repaso at most 15.
   P  static checks on the patched page: esc91 accent edges, coach73 no Easy and 1/3 floor, e108 display no longer resets decay,
      Director target clamp, one recall target in dueAll49 / Campaña / Director.
   L  live: helped right answer → Hard (S 1.4003), kind help, not owned; first sight → recent; later day → Good + owned;
      same item again < 2 min → recent; later-day miss → guess mass ½; RET 0.85 reaches HZK120.due and dueAll49 (R .83 is due);
      Repaso size rule; t: line gets a shared FSRS card and coach73 mirrors it; smoothed θ; FP drop toast once a day;
      2 rated rank-boss tries a day; the new-item gate before a lesson (fits default / Large / Larger, A starts the Repaso).
   Usage: node tools/fx164c_test.js [page.html] [port]   (page = a build with fx164c applied; default port 9663) */
const fs = require('fs'), path = require('path');
const fx = require('./fx164c.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx164c_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(RT) } catch (e) { return false } })());
  check('U2 new text avoids banned words, ILR, señora/doña Rina, mic glyph', !fx.EDITS.map(e => e[1]).concat([RT]).some(b => /(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|\u{1F399}/iu.test(b)));
  check('U3 patch refuses a second run', (() => { const h = '<html><head></head><body>' + fx.EDITS.map(e => Array(e[2] || 1).fill(e[0]).join('\n')).join('\n') + '</body></html>'; const p = fx.patch(h, RT); try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U4 runtime text is Spanish first with en154 sub-lines', /Primero, un repaso/.test(RT) && /en154/.test(RT) && /Tu Fluidez se ajustó/.test(RT));
  /* ---- simulation ---- */
  const { run } = require('./fx164c_sim.js');
  const N = 8, med = a => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)] }, mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const want = { .6: 3, .75: 4, .9: 5 };
  for (const p of [.6, .75, .9]) {
    const A = [], B = []; for (let s = 1; s <= N; s++) { A.push(run(p, { fix: true, seed: 1000 + s * 7919 })); B.push(run(p, { fix: false, seed: 1000 + s * 7919 })) }
    const r30 = med(A.map(R => R.rows[29].rank)), fpA = mean(A.map(R => R.rows[29].FP)), fpB = mean(B.map(R => R.rows[29].FP));
    const l20 = mean(A.map(R => R.rows[19].dueLes)), l30 = mean(A.map(R => R.rows[29].dueLes)), rmax = Math.max(...A.map(R => Math.max(...R.rows.map(x => x.reviews))));
    check(`S1 p=${p} day-30 rank median ${want[p]}`, r30 === want[p], { r30, fp: Math.round(fpA), fpOld: Math.round(fpB) });
    check(`S2 p=${p} FP under the honest rule is lower than before`, fpA < fpB - 50, { after: Math.round(fpA), before: Math.round(fpB) });
    check(`S3 p=${p} lesson due pile stays flat (d30 ≤ 80, ≤ d20 + 15), Repaso ≤ 15`, l30 <= 80 && l30 <= l20 + 15 && rmax <= 15, { d20: Math.round(l20), d30: Math.round(l30), rmax });
  }
  /* ---- static checks on the patched page ---- */
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log(`\nfx164c_test: ${ok.length} ok, ${fail.length} fail (unit + sim only)`); process.exit(fail.length ? 1 : 0) }
  const s = fs.readFileSync(file, 'utf8');
  check('P0 page has fx164c', s.includes(fx.MARK) && s.includes('<script id="fx164c_rt">'));
  {
    const a = s.indexOf('const ESC=['), b = s.indexOf('const ESC_B=', a), e = s.indexOf('\n', b), m = {};
    new Function('module', s.slice(a, e) + ';module.exports={ESC};')(m);
    const ESC = m.exports.ESC, T = [['familia', 'Mi mamá y mi papá'], ['Dónde', 'El baño está aquí'], ['Hablaré', 'Mañana hablaré con Baye'], ['cayó', 'Se me cayó el vaso'], ['vengas', 'Ojalá que vengas'], ['Comer', 'Un café, por favor'], ['Es y', 'Es mi casa y está limpia']];
    const miss = T.filter(([k, t]) => { const r = ESC.find(x => x[0].includes(k)); return !(r && r[2] && r[2].test(t.toLowerCase())) }).map(x => x[1]);
    check('P1 La escalera patterns match accented words (escR Unicode edges)', !miss.length, miss);
  }
  check('P2 coach73: no FSRS Easy, guess floor 1/3, fs73 mirrors the shared card', !s.includes('isP?4:3') && s.includes('const pc73=v=>1/3+2/3*pk73(v);') && s.includes('if(window.HZfs164&&HZfs164(x,v,g,did))return;'));
  check('P3 e108: showing a word does not reset its decay clock; a good use does; «Reconocida» no lift', !s.includes('o.g++;o.l=Date.now();') && s.includes('o.h=Math.min(60,o.h*2);o.l=Date.now()}') && s.includes('sp=[.3,.3,.72,.9][m]'));
  check('P4 Director target clamped to [.75,.9]; K.due = the one target', s.includes('const tg=Math.max(.75,Math.min(.9,tgFor()));') && s.includes('due:window.HZret164?HZret164():.85') && !s.includes('const ret=bl>40?.85:bl<10?.92:.9,'));
  check('P5 Repaso, gear and Campaña due lists use the one target', !s.includes('p<.8).sort((a,b)=>a[1]-b[1]).forEach(([id])=>add(IBY[id]))') && !s.includes('x[0]!=null&&x[0]<.9)') && (s.match(/HZret164\(\):\.85\)/g) || []).length >= 3);
  check('P6 Brújula returns the resolved kind; fx120 grades with it', s.includes('save();return kind}\nfunction brPromote(') && s.includes('kind=(typeof r==="string"&&r)||kind||"cold";'));
  /* ---- live ---- */
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9663));
  const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ164c&&window.HZ122ok&&window.HZ120ok)';
  const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 700) };
  const FITS = `(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:de.scrollHeight,w:de.scrollWidth,off}})()`;
  const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
  try {
    await C.load(file, {}, { ready: READY }); await sleep(1500);
    for (let i = 0; i < 8 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
    check('L0 the opening reaches the barrio', await C.ev('mode') === 'world');
    await C.ev(`(()=>{window.__err164=[];addEventListener("error",e=>__err164.push(String(e.message)));window.__ev=[];HZbus.on("answer",e=>__ev.push(e));window.__t=[];const t0=toast;toast=function(m){__t.push(String(m));return t0.apply(this,arguments)};
      const ids=Object.keys(IBY).filter(id=>!(st.fs120||{})[id]&&IBY[id].kind==="m");window.__ids=ids.slice(0,8);window.__own=()=>Object.keys(st.p122.pl.reflejo.own).length;return 1})()`);
    /* L1 helped */
    const L1 = await C.ev(`(()=>{const id=__ids[0];const M0=HZbr90.state();M0.fs=M0.fs||{};M0.fs["m:"+id]=Date.now()-2*864e5;document.body.classList.add("hz-showen");const o0=__own();const r=HZbr90.ans("m:"+id,1,true,"cold",3);document.body.classList.remove("hz-showen");
      return {r,S:st.fs120[id].S,kind:__ev[__ev.length-1].kind,owned:__own()-o0}})()`);
    check('L1 English on: right answer is help, FSRS Hard (S 1.4003), not owned', L1.r === 'help' && L1.kind === 'help' && L1.S === 1.4003 && L1.owned === 0, L1);
    const L2 = await C.ev(`(()=>{const id=__ids[1];const o0=__own();const r=HZbr90.ans("m:"+id,1,true,"cold",3);return {r,S:st.fs120[id].S,owned:__own()-o0}})()`);
    check('L2 first sight: recent, Hard, not owned', L2.r === 'recent' && L2.S === 1.4003 && L2.owned === 0, L2);
    const L3 = await C.ev(`(()=>{const id=__ids[2];HZbr90.state().fs["m:"+id]=Date.now()-2*864e5;const o0=__own(),cd0=st.p122.cd.n;const r=HZbr90.ans("m:"+id,1,true,"cold",3);
      const o1=__own();const r2=HZbr90.ans("m:"+id,1,true,"cold",3);return {r,S:st.fs120[id].S,owned:o1-o0,cd:st.p122.cd.n-cd0,r2,prev:__ev[__ev.length-1].prev!=null,nopt:__ev[__ev.length-1].nopt}})()`);
    check('L3 later day: cold, Good, owned and counted from memory', L3.r === 'cold' && L3.owned === 1 && L3.cd >= 1, L3);
    check('L4 same item again within 2 min: recent; bus carries prev review time and option count', L3.r2 === 'recent' && L3.prev && L3.nopt === 3, L3);
    const L5 = await C.ev(`(()=>{const id=__ids[3];HZbr90.state().fs["m:"+id]=Date.now()-2*864e5;const g0=st.p122.pl.reflejo.gm164||0;HZbr90.ans("m:"+id,1,false,"cold",3);return +((st.p122.pl.reflejo.gm164||0)-g0).toFixed(3)})()`);
    check('L5 later-day miss on a 3-option item adds guess mass ½', L5 === .5, L5);
    await sleep(2500);
    const L6 = await C.ev(`(()=>{const id=__ids[4],now=Date.now();window.__d0=HZdue();st.mem=st.mem||{};st.mem[id]=st.mem[id]||{h:3,t:now-4*864e5};st.fs120[id]={D:5,S:2,t:now-3.85*864e5,n:2,l:0};st.seen[id]={r:2,w:0};
      return {ret:HZret164(),due:HZK120.due,R:+recallP(id).toFixed(3),inRepaso:HZdue()-window.__d0===1,n:[0,8,10,26,99].map(HZrepN164)}})()`);
    check('L6 one target 0.85: HZK120.due, an item at R .83 is due', L6.ret === .85 && L6.due === .85 && L6.R > .8 && L6.R < .85 && L6.inRepaso, L6);
    check('L7 Repaso size 6 → 15 with the due pile', JSON.stringify(L6.n) === '[6,6,7,15,15]', L6.n);
    const L8 = await C.ev(`(()=>{const v="¿Y usted de dónde es?";HZbr90.ans("t:"+v,1,true,"audio",3);const c=st.fs120[("t:"+v).slice(0,120)];const x={};const did=HZfs164(x,v,3,true);
      return {card:!!c,S:c&&c.S,xs:x.s,due:x.due>Date.now()+864e5,did}})()`);
    check('L8 Las Tierras line has a shared FSRS card; coach73 mirrors it (no second model)', L8.card && L8.did && L8.xs === L8.S && L8.due, L8);
    const L9 = await C.ev(`(()=>{const M=HZbr90.state();for(let i=0;i<25;i++)HZbr90.ans("m:"+__ids[5+(i%3)],1,i%2===0,"cold",3);return {ths:M.ths,th:M.th,api:HZbr90.th()}})()`);
    check('L9 Brújula keeps a smoothed θ and HZbr90.th() reads it', typeof L9.ths === 'number' && L9.api === L9.ths, L9);
    /* s172t: fx169f (La escalera v2, window.HZnv169f) and rb172a (rubric v3, window.HZrub172) took FP off the screen on purpose: the
       player sees only Nivel, so an FP drop must raise no toast at all; without them the old «Tu Fluidez se ajustó» once a day stands. */
    const L10 = await C.ev(`(()=>{const p=st.p122;__t.length=0;p.fp164=p.fp164==null?500:p.fp164;p.fpN164=null;HZfpAdj164({fp:p.fp164-40},p);HZfpAdj164({fp:p.fp164-80},p);return JSON.stringify({n:__t.filter(t=>/Tu Fluidez se ajustó/.test(t)).length,fp:__t.filter(t=>/\\bFP\\b/.test(t)).length,v3:!!(window.HZrub172||window.HZnv169f)})})()`);
    const L10o = typeof L10 === 'string' ? JSON.parse(L10) : L10;
    if (L10o.v3) check('L10 (s172t, Nivel shown, FP hidden) FP going down raises no FP toast', L10o.n === 0 && L10o.fp === 0, L10o);
    else check('L10 FP going down shows one calm «Tu Fluidez se ajustó» a day', L10o.n === 1, L10o);
    const L11 = await C.ev(`(()=>{__t.length=0;HZbossTry164(3);const a=HZbossCap164(3);HZbossTry164(3);const b=HZbossCap164(3),c=HZbossCap164(4);return {a,b,c,toast:__t.some(t=>/práctica/.test(t))}})()`);
    check('L11 rank boss: 2 rated tries a day, then Práctica', !L11.a && L11.b && !L11.c && L11.toast, L11);
    /* L12 gate */
    const g = await C.ev(`(()=>{const now=Date.now(),M=HZbr90.state();for(let i=0;i<14;i++)M.fs["m:zz164_"+i]=now;
      const ids=Object.keys(IBY).filter(id=>IBY[id].kind==="m").slice(40,80);ids.forEach(id=>{st.mem[id]={h:1,t:now-5*864e5};st.fs120[id]={D:5,S:1,t:now-5*864e5,n:2,l:0};st.seen[id]=st.seen[id]||{r:1,w:0}});
      const it=ITEMS.find(it=>it&&it.lid&&LBY[it.lid]&&!st.seen[it.id]&&ITEMS.filter(x=>x.lid===it.lid).length>2);if(!it)return null;const c=HZnewCap164("m");openBrief(it.lid);
      return {lid:it.lid,cap:c.cap,load:c.load,nt:HZ164c.newToday(),gate:!!document.getElementById("gate164")}})()`);
    check('L12 too many new items today and a high due pile: the lesson asks for a Repaso first', g && g.gate && g.nt >= g.cap, g);
    if (g && g.gate) {
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(700); const f = await C.ev(FITS); check(`L13 gate fits (${c || 'default'})`, f.h <= 800 && f.w <= 1280 && !f.off, f) }
      await ts(''); await sleep(400);
      const fe = await C.ev('document.activeElement&&(document.activeElement.id||document.activeElement.outerHTML.slice(0,90))');
      check('L14 focus is on «Repasar ahora»', fe === 'g164go', fe);
      await hold(0, 1500);
      check('L15 A starts the Repaso', await C.ev('!document.getElementById("gate164")&&mode==="screen"&&/Repaso/.test(document.getElementById("view").textContent)'), await C.ev('mode+" "+document.getElementById("view").textContent.slice(0,80)'));
    }
    const errs = await C.ev('window.__err164||[]');
    check('L16 no page errors during the run', !errs.length, errs);
  } catch (e) { check('live run threw', false, e.message) } finally { try { await C.close() } catch (_) { } }
  console.log(`\nfx164c_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0);
})();
