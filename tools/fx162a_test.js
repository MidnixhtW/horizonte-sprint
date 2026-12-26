/* fx162a_test (s148, package A «Sentir el acierto»): unit checks of tools/fx162a.js + fx162a_rt.js, and with a page argument live checks in
   headless Edge (fake Xbox pad, fresh save in a throwaway profile): answer tiers (cold → gold stamp, recent/audio → «✔ Bien», help/context/luck →
   nothing, miss → nothing), «Hoy: N de memoria» counts and survives a reload the same day, the stamp yields to the stop card, no layout shift,
   the fiero banner for a boss win (once per rank and day) and a rank-up (one banner when both land together), pad A / B close it, it fits at
   default / Large / Larger text, less-motion mode, no page exceptions.
   Usage: node tools/fx162a_test.js [page.html] [port]   (page = a build with fx162a applied; default port 9551) */
const fs = require('fs'), path = require('path');
const fx = require('./fx162a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx162a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px and has no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS) && !/transition:\s*all/.test(fx.CSS));
  check('U3 new text avoids banned words, señora/doña Rina, 🎙, loss words', !/(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|vosotros|vale(?! (más|la pena))|zumo)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|🎙|perdiste|pierdes|olvidaste/i.test(RT));
  check('U4 patch refuses a second run', (() => { const p = fx.patch('<html><body></body></html>', RT); try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U5 names in the shared scope end in 162a', (() => { const m = RT.match(/^(?:const|let|function)\s+([A-Za-z_$][\w$]*)/gm) || []; return m.every(x => /162a$/.test(x.split(/\s+/)[1])) })());
  /* kind → tier map, run in a sandbox with stub globals */
  const T = (() => { const w = {}; const doc = { getElementById: () => null, addEventListener() { }, body: { classList: { contains: () => false }, appendChild() { } }, createElement: () => ({ setAttribute() { }, classList: { add() { }, remove() { } } }) };
    new Function('window', 'document', 'requestAnimationFrame', 'setInterval', 'setTimeout', 'localStorage', 'matchMedia', RT)(w, doc, () => 0, () => 0, () => 0, { getItem: () => null, setItem() { } }, () => ({ matches: false })); return w.HZtier162a })();
  const tc = [[{ ok: true, kind: 'cold', id: 'cp:x' }, 'gold'], [{ ok: true, kind: 'prod', id: 'p:x' }, 'gold'], [{ ok: true, id: 'm:x' }, 'gold'], [{ ok: true, kind: 'recent', id: 'cp:x' }, 'ok'], [{ ok: true, kind: 'audio', id: 'sr:1:x' }, 'ok'],
    [{ ok: true, kind: 'help', id: 'cp:x' }, 'none'], [{ ok: true, kind: 'context', id: 'e108:k:1' }, 'none'], [{ ok: true, kind: 'cold', id: 'su:num:5' }, 'none'], [{ ok: false, kind: 'cold', id: 'cp:x' }, 'none']];
  check('U6 kind → tier: cold/prod gold, recent/audio small, help/context/luck/miss nothing', T && tc.every(([e, t]) => T(e) === t), T ? tc.map(([e]) => T(e)) : 'no HZtier162a');
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9551));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ162aok)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 700) };
    const S = () => C.ev('HZ162a.state()');
    const ans = (id, k, okk) => C.ev(`HZbr90.ans(${JSON.stringify(id)},1,${okk === false ? 'false' : 'true'},${JSON.stringify(k)},3);1`);
    const FITB = `(()=>{const r=document.querySelector("#fi162a .bd162a").getBoundingClientRect(),b=document.getElementById("fi162aOk").getBoundingClientRect();const de=document.scrollingElement;return {top:Math.round(r.top),bottom:Math.round(r.bottom),btn:Math.round(b.bottom),h:de.scrollHeight,w:de.scrollWidth}})()`;
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const padUntil = async (i, cond) => { for (let k = 0; k < 3; k++) { await hold(i, 1100); if (await C.ev(cond)) return true } return false };
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 8 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      /* s165: fx164c is honest about «from memory»: an item first seen < 20 min ago is «recent», whatever the caller says. Real cold recall
         is an item met on an earlier day, so the test items get a first sight three days back (as a returning player's would). */
      await C.ev('(()=>{if(!st.br90)HZbr90.ans("x:seed",1,true,"help",3);const M=st.br90;M.fs=M.fs||{};const t=Date.now()-3*864e5;["x:c1","x:c2","x:c3","x:c4","x:c5","x:c9","x:m1","x:r1","x:a1","x:h1","su:num:7"].forEach(id=>{M.fs[id]=t});save();return 1})()');
      await C.ev('HZparcheMods.find(m=>m.id==="campana").open();1'); await sleep(1200);
      const box0 = await C.ev('JSON.stringify([...document.querySelectorAll("#view button")].slice(0,6).map(b=>{const r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}))');
      await ans('x:c1', 'cold'); await sleep(250);
      let s = await S();
      check('L2 a cold right shows the gold «¡De memoria!» stamp with «Hoy: 1 de memoria»', s.stamp && /g162a/.test(s.stamp) && /¡De memoria!/.test(await C.ev('document.getElementById("st162a").innerText')) && /Hoy: 1 de memoria/.test(await C.ev('document.getElementById("st162a").innerText')), s);
      const box1 = await C.ev('JSON.stringify([...document.querySelectorAll("#view button")].slice(0,6).map(b=>{const r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}))');
      check('L3 no layout shift under the stamp', box0 === box1);
      check('L4 the stamp text is >= 12 px and sits on screen', await C.ev('(()=>{const L=[...document.querySelectorAll("#st162a *")].filter(e=>e.childNodes.length&&e.innerText);const r=document.querySelector("#st162a .in162a").getBoundingClientRect();return L.every(e=>parseFloat(getComputedStyle(e).fontSize)>=12)&&r.top>=0&&r.bottom<=800&&r.left>=0&&r.right<=1280})()'));
      await sleep(1900); await ans('x:r1', 'recent'); await sleep(250); s = await S();
      check('L5 a recent right shows the small «✔ Bien»', s.stamp && /k162a/.test(s.stamp) && /✔ Bien/.test(await C.ev('document.getElementById("st162a").innerText')), s);
      await sleep(1300); await ans('x:a1', 'audio'); await sleep(250); s = await S();
      check('L6 a right picked by ear (audio) shows the small «✔ Bien»', s.stamp && /k162a/.test(s.stamp), s);
      await sleep(1300); await ans('x:h1', 'help'); await sleep(250); s = await S();
      check('L7 an assisted right (help) shows no stamp', !s.stamp && s.last.tier === 'none', s);
      await ans('x:m1', 'cold', false); await sleep(250); s = await S();
      check('L8 a miss shows no stamp and adds nothing', !s.stamp && s.hoy === 1, s);
      await ans('su:num:7', 'cold'); await sleep(250); s = await S();
      check('L9 a luck-game round shows no stamp', !s.stamp && s.hoy === 1, s);
      await ans('x:c2', 'cold'); await sleep(1800); await ans('x:c3', 'cold'); await sleep(250);
      check('L10 three cold rights: «Hoy: 3 de memoria»', /Hoy: 3 de memoria/.test(await C.ev('document.getElementById("st162a").innerText')));
      await C.ev('document.querySelectorAll("#stop114").forEach(e=>e.remove());HZstop114("X");1'); await sleep(800);
      await ans('x:c4', 'cold'); await sleep(250); s = await S();
      check('L11 the stamp yields to the stop card (counted, not shown)', !s.stamp && s.hoy === 4, s);
      await C.ev('document.querySelectorAll("#stop114").forEach(e=>e.remove());1');
      await C.ev('st.lessMotion147=true;document.body.classList.add("rm147");1'); await sleep(1800); await ans('x:c5', 'cold'); await sleep(200);
      const rm = await C.ev('(()=>{const L=document.getElementById("st162a"),f=document.getElementById("fl162a");return {c:L.className,hid:L.hidden,f:f?getComputedStyle(f).display:"none",rm:document.body.classList.contains("rm147")}})()');
      check('L12 less motion: the stamp shows without motion or flash', /calm162a/.test(rm.c) && /on162a/.test(rm.c) && rm.f === 'none', rm);
      await C.ev('st.lessMotion147=false;document.body.classList.remove("rm147");1');
      /* fiero */
      await C.ev('toWorld();1'); await sleep(800);
      await C.ev('HZbus.emit("p122boss",{rank:1,won:true});1'); await sleep(900);
      check('L13 a boss win opens the fiero banner', /Superaste «El tinto del aeropuerto»/.test(await C.ev('(document.getElementById("fi162a")||{}).innerText||""')));
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(400); const f = await C.ev(FITB); check(`L14 banner fits (${c || 'default'})`, f.top >= 0 && f.bottom <= 800 && f.btn <= 800 && f.h <= 800 && f.w <= 1280, f) } await ts('');
      check('L15 pad A closes the banner', await padUntil(0, '!document.getElementById("fi162a")'));
      await C.ev('HZbus.emit("p122boss",{rank:1,won:true});1'); await sleep(900);
      check('L16 a second emit of the same boss win shows no banner', !(await C.ev('!!document.getElementById("fi162a")')), await C.ev('(document.getElementById("fi162a")||{}).innerText||""'));
      await C.ev('st.p122.rank=(st.p122.rank||0)+1;HZbus.emit("p122",{});1'); await sleep(900);
      /* s172t: with La escalera v2 (fx169f) / rubric v3 (rb172a) the same banner opens for a boss Nivel and says «¡Subiste de nivel!» (no «rango» on screen) */
      const V3 = await C.ev('!!(window.HZrub172||window.HZnv169f)'), UP = V3 ? /Subiste de nivel/ : /Subiste de rango/;
      const t17 = await C.ev('(document.getElementById("fi162a")||{}).innerText||""');
      check(V3 ? 'L17 (s172t) a boss-Nivel rise opens the banner («¡Subiste de nivel!», no «rango»)' : 'L17 a rank-up opens the banner («¡Subiste de rango!»)', UP.test(t17) && (!V3 || !/rango/i.test(t17)), t17.slice(0, 160));
      check('L18 pad B closes it too', await padUntil(1, '!document.getElementById("fi162a")'));
      await C.ev('st.p122.rank=(st.p122.rank||0)+1;HZbus.emit("p122boss",{rank:3,won:true});1'); await sleep(1200);
      check('L19 boss win + rank-up together: one banner with both', await C.ev('document.querySelectorAll("#fi162a").length') === 1 && /Superaste/.test(await C.ev('document.getElementById("fi162a").innerText')) && UP.test(await C.ev('document.getElementById("fi162a").innerText')));   /* s172t: UP = «Subiste de nivel» on v2 / v3 */
      await C.ev('document.getElementById("fi162aOk").click();1'); await sleep(400);
      check('L20 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
      /* same day, new launch: the count goes on (it is today's count, kept outside the save) */
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500);
      await ans('x:c9', 'cold'); await sleep(250);
      check('L21 after a relaunch the same day «Hoy» keeps counting (6)', /Hoy: 6 de memoria/.test(await C.ev('document.getElementById("st162a").innerText')), await C.ev('document.getElementById("st162a").innerText'));
    } catch (e) { check('live run', false, e.message) }
    C.close();
  }
  console.log(`\nfx162a_test: ${ok.length} ok, ${fail.length} fail`); setTimeout(() => process.exit(fail.length ? 1 : 0), 1500);
})();
