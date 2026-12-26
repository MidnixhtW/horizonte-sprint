/* fx158c_test (s144, Dre agent C): unit checks of tools/fx158c.js, and with a page argument live checks in headless Edge on port 9503
   (fake Xbox pad, seeded late-game save in a throwaway profile): Ajustes Spanish-first with Spanish values, Copia de seguridad
   and Esta semana fit 1280x800 at default / Large / Larger with no inner scroll, the backup code preview never scrolls and
   «Copiar código» still copies the whole code, B backs out of the backup screen, Dominó is Spanish first, no page errors.
   Usage: node tools/fx158c_test.js [page.html]   (page = a build with fx158c applied) */
const fs = require('fs'), path = require('path');
const fx = require('./fx158c.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx158c_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  let threw = 0; try { fx.patch('<html><head></head><body></body></html>', RT) } catch (e) { threw = 1 }
  check('U1 patch refuses a page without its anchors (loud, never a silent no-op)', threw);
  check('U2 runtime parses and has no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U3 CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS));
  check('U5 never wraps a back button (B finds Volver by its text)', !/getElementById\("bkb"\)/.test(RT));
  check('U4 no banned forms in the new Spanish', !/\b(parce|vosotros|vale|zumo|señora Rina|doña Rina)\b/i.test(RT + fs.readFileSync(path.join(__dirname, 'fx158c.js'), 'utf8')));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZfx158c)';
    const C = await launch(9503);
    try {
      await C.load(file, { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) }, { ready: READY }); await sleep(1000);
      await C.ev(`(()=>{ITEMS.forEach((it,i)=>{st.seen[it.id]={r:2+(i%4),w:i%3}});st.xp=48000;st.cash=2500;st.prog.placed=5;save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500);
      check('L0 the first-run text-size tip is Spanish first', await C.ev(`document.documentElement.innerHTML.includes("Consejo: agranda la letra")`));
      const ts = async t => { await C.ev(`document.body.classList.remove('ts1','ts2');${t ? `document.body.classList.add('${t}')` : ''}`); await sleep(2200) };
      const fit = () => C.ev(`(()=>{const v=document.getElementById('view');const sc=[...v.querySelectorAll('*')].filter(e=>{if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2}).length;
        const off=[...v.querySelectorAll('button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;
        const bot=Math.max(0,...[...v.querySelectorAll('.win')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().bottom));return {h:document.scrollingElement.scrollHeight,sc,off,bot:Math.round(bot)}})()`);
      const good = m => m.h <= 800 && !m.sc && !m.off && m.bot <= 800;
      /* Ajustes */
      await C.ev('openScreen(renderMenu)'); await sleep(1500);
      /* under a loaded machine (many headless tests at once) the menu can take longer to draw: wait for its controls, up to 15 s */
      for (let i = 0; i < 30 && !(await C.ev(`!!(document.getElementById('snd')&&document.getElementById('sndChk')&&document.getElementById('tsBtn'))`)); i++) await sleep(500);
      const aj = await C.ev(`(()=>{const t=document.getElementById('view').textContent;return {es:["Tamaño de letra","Estilo visual","Sonido","Copia de seguridad","Prueba de sonido"].filter(x=>!t.includes(x)),snd:document.getElementById('snd').textContent,sndChk:document.getElementById('sndChk').textContent,ts:document.getElementById('tsBtn').textContent}})()`);
      check('L1 Ajustes labels are Spanish first', !!(aj && aj.es) && !aj.es.length, aj);
      check('L2 Ajustes values are Spanish (Sí / No, Probar)', /^(Sí|No)$/.test(aj.snd) && aj.sndChk === 'Probar', aj);
      await C.ev(`document.getElementById('snd').click()`); await sleep(400);
      check('L3 a toggled value stays Spanish after the menu re-renders', /^(Sí|No)$/.test(await C.ev(`document.getElementById('snd').textContent`)));
      await C.ev(`document.getElementById('snd').click()`); await sleep(300);
      /* Copia de seguridad */
      await C.ev(`document.getElementById('bkp').click()`); await sleep(1500);
      for (const t of ['', 'ts1', 'ts2']) { await ts(t); const m = await fit(); check(`L4 Copia de seguridad fits ${t || 'default'} with no inner scroll`, good(m), m) }
      await ts('');
      const bk = await C.ev(`(()=>{const ta=document.getElementById('bkout');const cs=getComputedStyle(ta);return {ov:cs.overflowY,tab:ta.tabIndex,full:(()=>{try{return JSON.parse(ta.value).xp===st.xp}catch(e){return false}})(),h1:document.querySelector('#view h1').textContent}})()`);
      check('L5 the code preview never scrolls, the pad skips it, and it still holds the whole code', bk.ov === 'hidden' && bk.tab === -1 && bk.full, bk);
      check('L6 backup title is Spanish first', /^Copia de seguridad/.test(bk.h1), bk.h1);
      await C.ev(`window.__cp158=null;try{navigator.clipboard.writeText=async t=>{window.__cp158=t}}catch(e){}`);
      await C.ev(`document.getElementById('bkcopy').click()`); await sleep(500);
      check('L7 «Copiar código» copies the whole save code', await C.ev(`!!window.__cp158&&window.__cp158.length>1000&&JSON.parse(window.__cp158).xp===st.xp`));
      /* one retry: headless Edge can drop a press after many text-size switches (seen without fx158c too) */
      await C.ev('__press(1,250)'); await sleep(1200); if (await C.ev(`!!document.getElementById('bkout')`)) { await C.ev('__press(1,250)'); await sleep(1200) }
      check('L8 B backs out of Copia de seguridad', !(await C.ev(`!!document.getElementById('bkout')`)));
      /* Esta semana */
      await C.ev('openScreen(renderWeek)'); await sleep(1500);
      for (const t of ['', 'ts1', 'ts2']) { await ts(t); const m = await fit(); check(`L9 Esta semana fits ${t || 'default'}`, good(m), m) }
      await ts('');
      /* Dominó */
      await C.ev('startDom()'); await sleep(1500);
      const dm = await C.ev(`document.getElementById('view').textContent`);
      check('L10 Dominó is Spanish first (fichas, montón, cómo se juega)', /Jairo tiene \d+ fichas/.test(dm) && /Montón: \d+/.test(dm) && /Cómo se juega/.test(dm), dm.slice(0, 120));
      await C.ev(`document.getElementById('dmx').click()`); await sleep(600);
      check('L11 no page errors', !C.exc.length && !(await C.ev('window.HZ158cerr||""')), C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx158c_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
