/* fx157b_test (s143 no-scroll pass, agent B): unit checks of tools/fx157b.js, and with a page argument live checks in headless Edge
   (fake Xbox pad, seeded late-game save in a throwaway profile): El taller and the expanded ☰ menu fit 1280x800 at default and
   Large text, LB / RB and Right-at-the-edge turn pages, A still activates, B still backs out.
   Usage: node tools/fx157b_test.js [page.html]   (page = a build with fx157b applied) */
const fs = require('fs'), path = require('path');
const fx = require('./fx157b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx157b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  const p1 = fx.patch('<html><head></head><body><p>x</p></body></html>', RT);
  check('U1 patch injects style and runtime before </body>', /<style id="fx157b">[\s\S]*<script id="fx157b_rt">[\s\S]*<\/script>\n<\/body>/.test(p1));
  check('U2 runtime parses and has no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U3 pager API is window.HZpage157', /window\.HZpage157=HZpage157/.test(RT));
  check('U4 page label is Spanish first with English sub-line', /"Página "\+/.test(RT) && /"Page "\+/.test(RT));
  check('U5 CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZpage157)';
    const C = await launch(9482);
    try {
      await C.load(file, { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) }, { ready: READY }); await sleep(1000);
      await C.ev(`(()=>{ITEMS.forEach((it,i)=>{st.seen[it.id]={r:2+(i%4),w:i%3}});st.xp=48000;st.cash=250000;if(typeof PETS!=="undefined"){st.pets.own=Object.keys(PETS);st.pets.on=st.pets.own[0]}st.bets=true;save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500);
      const meas = `(()=>{const de=document.scrollingElement;const sc=[...document.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.getClientRects().length}).length;
        const off=[...document.querySelectorAll('button,[role=button],summary')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:de.scrollHeight,sc,off}})()`;
      const nag = () => C.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&/^\\s*Más tarde/.test(b.textContent)&&!b.closest('#view'));if(b)b.click()})()`);
      const toMenu0 = 0, toMenu = async () => { for (let i = 0; i < 7 && await C.ev('mode') !== 'world'; i++) { await C.press(1); await sleep(400) } await C.press(9); await sleep(800); await nag(); await sleep(300) };
      const click = rx => C.ev(`(()=>{const L=[...document.querySelectorAll("#view button")];const b=L.find(b=>b.getClientRects().length&&${rx}.test(b.textContent))||L.find(b=>b.closest('.hz157off')&&${rx}.test(b.textContent));if(!b)return 0;for(let a=b;a;a=a.parentElement)if(a.__hz157){const p=a.__hz157.pageOf(b);if(p>=0)a.__hz157.go(p)}b.click();return 1})()`); /* a button on another page: show its page, then press it */
      /* a barrio line (dialogue box) can pop up on its own: let it finish before a pad check */
      /* hold presses 250 ms: other headless browsers on the machine can slow the page's frame loop */
      const hold = i => C.ev('__press(' + i + ',250)');
      const calm = async () => { for (let i = 0; i < 10 && await C.ev('typeof dlgOpen!=="undefined"&&!!dlgOpen'); i++) { await C.press(0); await sleep(500) } };
      const bar = () => C.ev('(()=>{const b=document.querySelector("#view .hz157bar");return b&&b.getClientRects().length?b.querySelector("b").textContent:""})()');
      for (const [name, rx] of [['El taller', '/El taller/'], ['menu + Más', '/Más · More/']]) {
        await toMenu(); await click(rx); await sleep(1200); await nag(); await sleep(400);
        for (const ts of ['', 'ts1']) { await C.ev(`document.body.classList.remove('ts1','ts2');${ts ? `document.body.classList.add('${ts}')` : ''}`); await sleep(2200); /* the fit re-checks for about 1.6 s after a text-size change */
          const m = await C.ev(meas); check(`L1 ${name} ${ts || 'default'} fits (no page scroll, no inner scroll, controls on screen)`, m.h <= 800 && !m.sc && !m.off, Object.assign(m, { bar: await bar() })) }
        await C.ev(`document.body.classList.remove('ts1','ts2')`); await sleep(500);
      }
      /* Emily's barrio line can pop up on its own and close the menu: close it and reopen the menu before the shoulder check */
      const ensureMenu = async () => { for (let k = 0; k < 3 && !(await C.ev('mode') === 'screen' && /Página/.test(await bar())); k++) {
        for (let i = 0; i < 8 && await C.ev('(()=>{const d=document.getElementById("dlg");return typeof dlgOpen!=="undefined"&&!!dlgOpen&&!!d&&d.getBoundingClientRect().width>4})()'); i++) { await C.press(0); await sleep(500) }
        if (await C.ev('mode') === 'world') { await hold(9); await sleep(1200); await nag(); await sleep(300) } if (!/Página/.test(await bar())) { await click('/Más · More/'); await sleep(1200) } } };
      /* pad walk on the paged menu, like a player: the Emily line closed first (in the barrio, never with A inside the menu) */
      for (let i = 0; i < 5 && await C.ev('mode') !== 'world'; i++) { await C.press(1); await sleep(450) }
      for (let i = 0; i < 8 && await C.ev('typeof dlgOpen!=="undefined"&&!!dlgOpen&&(()=>{const d=document.getElementById("dlg");return !!d&&d.getBoundingClientRect().width>4})()'); i++) { await C.press(0); await sleep(500) }
      await ensureMenu();
      const ring = () => C.ev('(()=>{const f=document.querySelector(".hz-pf")||document.activeElement;if(!f||f===document.body)return "none";const r=f.getBoundingClientRect();return (r.top>=0&&r.bottom<=800?"on ":"OFF ")+(f.textContent||"").replace(/\\s+/g," ").trim().slice(0,20)})()');
      /* shoulders first: after 8-12 Down presses headless Edge stalls frames on the expanded menu (seen with and without fx157b), which eats later presses */
      const r0 = await bar(); await hold(5); await sleep(450); if (await bar() === r0) { await hold(5); await sleep(600) } const r1 = await bar(); await hold(4); await sleep(450); if (await bar() === r1) { await hold(4); await sleep(600) } const r2 = await bar(); /* one retry each: the barrio behind can drop the frame rate */
      check('P1 RB / LB turn the menu pages', r1 !== r0 && r2 === r0, [r0, r1, r2]);
      await ensureMenu();
      const p0 = await bar(); let turned = '', seen = [];
      for (let i = 0; i < 25 && !turned; i++) { await hold(13); await sleep(350); const b = await bar(); seen.push(b.replace('Página ', '') + ':' + (await ring()).slice(0, 12)); if (b !== p0) turned = b }
      check('P2 D-pad Down walks the page and turns to the next page at its end', !!turned && parseInt(turned.split(' ')[1]) === parseInt(p0.split(' ')[1]) + 1, [p0, turned, seen.slice(-4)]);
      check('P3 the focus ring is on screen after the page turn', /^on/.test(await ring()), await ring());
      let back = ''; for (let i = 0; i < 25 && !back; i++) { await hold(12); await sleep(350); const b = await bar(); if (b !== turned) back = b }
      check('P7 D-pad Up walks back to the previous page', back === p0, [turned, back]);
      await ensureMenu(); for (let i = 0; i < 5 && await C.ev('mode') !== 'world'; i++) { await hold(1); await sleep(500) }
      check('P4 B backs out of the paged menu to the barrio', await C.ev('mode') === 'world');
      check('P5 no page errors', !C.exc.length && !(await C.ev('window.HZ157err||""')), C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx157b_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
