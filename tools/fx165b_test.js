/* fx165b_test (s165): unit checks of tools/fx165b.js, and with a page argument live checks in headless Edge on port 9672:
   the ☰ quest log (renamed by fx164d) is Spanish first with English sub-lines, no doubled «tall grass», no page errors.
   Usage: node tools/fx165b_test.js [page.html]   (page = a chain165 copy with fx165b applied) */
const fs = require('fs'), path = require('path');
const fx = require('./fx165b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx165b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  let threw = 0; try { fx.patch('<html><head></head><body></body></html>', RT) } catch (e) { threw = 1 }
  check('U1 patch refuses a page without fx164d', threw);
  check('U2 runtime parses, no chance, stays local', (() => { try { new Function(RT); return !/Math\.random|fetch\s*\(|XMLHttpRequest/.test(RT) } catch (e) { return false } })());
  const once = fx.patch('<html><head></head><body><script id="fx164d_rt">\n</script></body></html>', RT);
  let twice = 0; try { fx.patch(once, RT) } catch (e) { twice = 1 }
  check('U3 patch applies once and refuses a second time', once.includes(fx.MARK) && twice);
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ165bok&&window.HZ164dok)';
    const C = await launch(9672);
    try {
      await C.load(file, { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) }, { ready: READY }); await sleep(1500);
      const A = await C.ev('(()=>{const a=HZ165b.alias()||{};return {n:Object.keys(a).length,q1:a["Beat El Eco at La Caseta."]||null,q2:a["Win 5 battles in the tall grass of the tall grass."]||null}})()');
      check('L1 alias map knows the renamed quest lines', A.n > 0 && A.q1 && /^Gánale a El Eco en La Caseta\.$/.test(A.q1[0]) && A.q2 && !/potrero/.test(A.q2[0]) && !/tall grass of the tall grass/.test(A.q2[1] || ''), A);
      for (let k = 0; k < 2; k++) { await C.ev('toWorld();openScreen(renderMenu)'); await sleep(2200) }
      const q = await C.ev(`(()=>{const v=document.getElementById("view");const h=[...v.querySelectorAll("h2")].find(x=>/Quest log|Misiones/.test(x.textContent));if(!h)return null;const box=h.parentElement;
        const rows=[...box.querySelectorAll(".item div.small.muted")].filter(d=>!d.closest(".chip"));const lead=rows.map(d=>{let t="";d.childNodes.forEach(c=>{if(c.nodeType===3)t+=c.nodeValue});return t.trim()});
        return {n:rows.length,lead,sub:rows.filter(d=>d.querySelector(".en154")).length,en:lead.filter(t=>/^(Beat|Win|Earn|Score|Clear|Get|Adopt|Capture|Fill|Equip)\\b/.test(t)),tc:box.textContent}})()`);
      check('L2 ☰ quest log: every quest line leads in Spanish', q && q.n >= 10 && !q.en.length, q && { n: q.n, en: q.en });
      check('L3 the first quest reads «Gánale a El Eco en La Caseta.»', q && q.lead.includes('Gánale a El Eco en La Caseta.'), q && q.lead.slice(0, 3));
      check('L4 quest lines keep their English as en154 sub-lines', q && q.sub >= q.n - 1, q && { n: q.n, sub: q.sub });
      check('L5 no «the tall grass of the tall grass», no «del potrero» left in the quest log', q && !/tall grass of the tall grass|del potrero/.test(q.tc), q && (q.tc.match(/.{0,60}(tall grass of the tall grass|del potrero).{0,40}/) || [''])[0]);
      check('L6 no page errors', !C.exc.length && !(await C.ev('window.HZ165berr||""')), C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx165b_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
