/* fx159c_test (s145, Dre agent C): unit checks of tools/fx159c.js, and with a page argument live checks in headless Edge on port 9513
   (fake Xbox pad, seeded save in a throwaway profile): chance mods pay on fixed turns and the odds-only mods are off the shelf,
   Relicario / Casillero / Dex / ☰ quests are Spanish first, those screens and a stall fit 1280x800 at default and Large text,
   stall pictures show, no doubled inline pad chips, no doubled stall price, no page errors.
   Usage: node tools/fx159c_test.js [page.html]   (page = a build with fx159c applied, e.g. a copy of cur/emp.html run through fx159c.js) */
const fs = require('fs'), path = require('path');
const fx = require('./fx159c.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx159c_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  let threw = 0; try { fx.patch('<html><head></head><body></body></html>', RT) } catch (e) { threw = 1 }
  check('U1 patch refuses a page without its anchors', threw);
  check('U2 runtime parses and never calls Math.random', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U3 CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS));
  check('U4 no banned forms in the new Spanish', !/\b(parce|vosotros|vale|zumo|señora Rina|doña Rina)\b/i.test(RT));
  check('U5 the source edits remove both random calls they target', fx.SRC.every(([a, b]) => !/Math\.random|pick\(/.test(b)));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZfx159c)';
    const C = await launch(9513);
    try {
      await C.load(file, { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) }, { ready: READY }); await sleep(1000);
      await C.ev(`(()=>{ITEMS.forEach((it,i)=>{st.seen[it.id]={r:2+(i%4),w:i%3}});st.xp=48000;st.cash=5000;st.prog.placed=5;st.dex={0:2,3:1};st.partner=0;st.gear.own=["pen"];st.gear.eq.weapon="pen";st.relics.own=["rosario"];st.relics.on=["rosario"];save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500);
      /* chance never sold */
      const ch = await C.ev(`(()=>{const k=Object.keys(MODS);const h=[];for(let i=0;i<20;i++)h.push(HZprd("clover",.1)?1:0);const a=[];for(let i=0;i<10;i++)a.push(HZevery159c("autoaim",.3)?1:0);
        return {off:["treasure","luckystreak","chestluck","treasure2","chestluck5"].filter(x=>k.includes(x)),stillThere:!!MODS.treasure,clover:k.includes("clover"),hits:h.join(""),aa:a.join(""),rot:[1,2,3,4,5,6].map(()=>HZrot159c("t159",["a","b","c"])).join("")}})()`);
      check('L1 odds-only mods are off the shelf (kept in MODS for owners)', !ch.off.length && ch.stillThere && ch.clover, ch);
      check('L2 Four-Leaf Clover pays on fixed turns: every 10th call at p=.1', ch.hits === '00000000010000000001', ch.hits);
      check('L3 Auto Aim Mk II: exactly 3 of every 10, fixed', ch.aa.split('1').length - 1 === 3, ch.aa);
      check('L4 the clover supply rotates instead of a random pick', ch.rot === 'abcabc', ch.rot);
      const ts = async t => { await C.ev(`document.body.classList.remove('ts1','ts2');${t ? `document.body.classList.add('${t}')` : ''}`); await sleep(2200) };
      const fit = () => C.ev(`(()=>{const v=document.getElementById('view');const sc=[...v.querySelectorAll('*')].filter(e=>{if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2}).length;
        const off=[...v.querySelectorAll('button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:document.scrollingElement.scrollHeight,w:document.scrollingElement.scrollWidth,sc,off}})()`);
      const good = m => m.h <= 800 && m.w <= 1280 && !m.sc && !m.off;
      const SCR = [['Relicario', 'openScreen(renderRelics)', ['Puedes llevar dos', 'Cada 10 aciertos te regalan una Pista', 'Quitar']],
        ['Casillero', 'openScreen(renderLocker)', ['Arma: Lapicero rojo', 'Protección: nada', 'Título', 'Todos empiezan aquí']],
        ['Dex', 'openScreen(renderDex)', ['Atrapados:', 'Premios de colección', 'El del día:', 'Nivel 1 · atrapado 2 veces']],
        ['Nelly', 'HZshop132.stall("nelly")', []]];
      for (const [n, js, words] of SCR) {
        /* s165: a late world pass sometimes closes a screen opened 0.5 s after toWorld(); reopen until it shows (max 3 tries) */
        for (let k = 0; k < 3; k++) { await C.ev('toWorld()'); await sleep(900); await C.ev(js); await sleep(3000); if (await C.ev('mode!=="world"&&document.getElementById("view").innerText.trim().length>20')) break }
        if (words.length) { const t = await C.ev(`document.getElementById('view').innerText`); const miss = words.filter(w => !t.includes(w)); check(`L5 ${n} is Spanish first`, !miss.length, miss) }
        for (const t of ['', 'ts1']) { await ts(t); const m = await fit(); check(`L6 ${n} fits ${t || 'default'} with no scroll`, good(m), m) }
        await ts('');
      }
      const st = await C.ev(`(()=>{const v=document.getElementById('view');const pics=[...v.querySelectorAll('.s132shic .em76')].filter(e=>e.closest('.s132shcard')&&e.closest('.s132shcard').getClientRects().length);
        return {pics:pics.length,shown:pics.filter(e=>e.getBoundingClientRect().width>8).length,chips:[...v.querySelectorAll('button>.s132shpad,.s132shtabs>.s132shpad')].filter(e=>e.getClientRects().length).length,
        price:/\\$\\d+ · ≈/.test(v.innerText)}})()`);
      check('L7 stall item pictures show', st.pics > 0 && st.shown === st.pics, st);
      check('L8 no doubled inline pad chips on stall buttons and tabs', st.chips === 0, st);
      check('L9 a stall card prints its price once', !st.price, st);
      await C.ev('toWorld()'); await sleep(400); await C.ev('openScreen(renderMenu)'); await sleep(3000);
      /* s165: fx164d renamed La Escuelita → La Caseta (no school flavour); the line stays Spanish first */
      check('L10 ☰ quest list is Spanish first', await C.ev(`(t=>/Gánale a El Eco en La (Escuelita|Caseta)\\./.test(t))(document.getElementById('view').textContent)`));
      check('L11 no page errors', !C.exc.length && !(await C.ev('window.HZ159cerr||""')), C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx159c_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
