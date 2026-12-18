/* fx160b_test (s146, Dre agent B): unit checks of tools/fx160b.js, and with a page argument live checks in headless Edge on port 9522
   (fake Xbox pad, seeded save in a throwaway profile): mods shelf Spanish first and fits, every mod / Mk line bilingual, every drill
   item gets a Spanish-first frame or keeps a Spanish stem, no English answer options anywhere in ITEMS, drill screens Spanish first and
   fitting 1280x800 at default / Large / Larger text, toasts Spanish first, no page errors.
   Usage: node tools/fx160b_test.js [page.html]   (page = a copy of cur/emp.html run through fx160b.js) */
const fs = require('fs'), path = require('path');
const fx = require('./fx160b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx160b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  let threw = 0; try { fx.patch('<html><head></head><body></body></html>', RT) } catch (e) { threw = 1 }
  check('U1 patch refuses a page that is not after fx159b', threw);
  const once = fx.patch('<html><head><meta name="fx159b" content="applied"></head><body></body></html>', RT);
  threw = 0; try { fx.patch(once, RT) } catch (e) { threw = 1 }
  check('U2 patch applies once and refuses twice', threw && once.includes('id="fx160b_rt"'));
  check('U3 runtime parses and never calls Math.random', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U4 CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS));
  check('U5 no banned forms in the new Spanish', !/\b(parce|parcero|vosotros|zumo|señora Rina|doña Rina)\b|¿qué más, pues\?|\bvale\b(?! [0-9$])/i.test(RT.replace(/¿Cuánto vale\?/g, '')));
  check('U6 never writes the old mic glyph', !/\u{1F399}/u.test(RT + fx.CSS));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZfx160b)';
    const C = await launch(+(process.argv[3] || 9522));
    try {
      await C.load(file, { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) }, { ready: READY }); await sleep(1000);
      await C.ev(`(()=>{ITEMS.slice(0,160).forEach(it=>{st.seen[it.id]={r:1,w:0}});st.xp=48000;st.cash=20000;save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500);
      const ts = async t => { await C.ev(`document.body.classList.remove('ts1','ts2');${t ? `document.body.classList.add('${t}')` : ''}`); await sleep(1800) };
      const fit = () => C.ev(`(()=>{const v=document.getElementById('view');const sc=[...v.querySelectorAll('*')].filter(e=>{if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2}).length;
        const off=[...v.querySelectorAll('button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:document.scrollingElement.scrollHeight,w:document.scrollingElement.scrollWidth,sc,off}})()`);
      const good = m => m && m.h <= 800 && m.w <= 1280 && !m.sc && !m.off;
      const fits = async name => { for (const t of ['', 'ts1', 'ts2']) { await ts(t); const m = await fit(); check(`${name} fits ${t || 'default'} with no scroll`, good(m), m) } await ts('') };
      /* 1. mods data */
      const md = await C.ev(`(()=>{const bad=[],same=[];Object.getOwnPropertyNames(MODS).forEach(k=>{const b=k.replace(/\\d+$/,""),m=MODS[k];if(!HZfx160b.MN[b])return bad.push(k+":nofamily");
        if(!/ · /.test(m.d))bad.push(k+":"+m.d);if(/\\d$/.test(k)&&!/^Mejora: /.test(m.d))bad.push(k+":"+m.d)});return {n:Object.getOwnPropertyNames(MODS).length,bad:bad.slice(0,8),nb:bad.length,h3:MODS.extraheart3.d,mo:MODS.momentum2.d}})()`);
      check('L1 every mod and Mk line reads «es · en» (Mk lines «Mejora: … · Upgrade: …»)', md.nb === 0 && md.n > 180, md);
      /* 2. mods shelf */
      await C.ev('toWorld()'); await sleep(400); await C.ev('openScreen(renderShop)'); await sleep(2000);
      await C.ev(`[...document.querySelectorAll('#view button')].find(b=>/Equipo y estilo/.test(b.textContent)).click()`); await sleep(2000);
      await C.ev(`[...document.querySelectorAll('#view [role=tab]')].find(b=>/^Mejoras/.test(b.textContent.trim())).click()`); await sleep(2500);
      const sh = await C.ev(`(()=>{const v=document.getElementById('view');const cs=[...v.querySelectorAll('.prod.m160b')].filter(e=>e.getClientRects().length);
        return {cards:cs.length,sub:cs.filter(c=>c.querySelector('.pn+.en154,.pn .hz-gl,.pn+.hz-gl')).length,split:cs.filter(c=>c.querySelector('.pd .en154')).length,txt:v.innerText.slice(0,400),eng:/Second Wind|Overcharge Core\\n|more coming/.test(v.innerText.replace(/\\n(Second Wind|Overcharge Core|Quick Draw)\\n/g,''))}})()`);
      check('L2 mod cards: Spanish name with English sub-line, Spanish description with English sub-line', sh.cards >= 4 && sh.sub === sh.cards && sh.split === sh.cards, sh);
      await fits('L3 Mejoras shelf');
      /* 3. drill prompts and options over all ITEMS */
      const cov = await C.ev(`(()=>{const F=HZfx160b.frame;let fr=0,es=0,left=[];const strip=s=>s.replace(/«[^»]*»|"[^"]*"|“[^”]*”|\\([^)]*\\)/g,"");const EN=/\\b(the|you|your|is|are|what|which|how|do|does|to|of|and|it|in|for|with|my|say|means?|word)\\b/i;
        ITEMS.forEach(it=>{if(HZfx160b.SKIP[it.id])return;const f=F(it);if(f)fr++;else if(!EN.test(strip(it.q)))es++;else left.push(it.id+" "+it.q)});
        let eopt=[];ITEMS.forEach(it=>{if(HZfx160b.SKIP[it.id])return;const q=makeQ(it,true,true);if(q&&q.opts)q.opts.forEach(o=>{if(HZfx160b.isEn(o.t))eopt.push(it.id+": "+o.t)})});
        return {n:ITEMS.length,fr,es,left:left.length,ex:left.slice(0,4),eopt:eopt.length,eex:eopt.slice(0,4)}})()`, 120000);
      check('L4 every drill item gets a Spanish-first frame or already has a Spanish stem', cov.left === 0, cov);
      check('L5 no English answer options on any drill item', cov.eopt === 0, cov);
      /* 4. live Power Drill */
      await C.ev('toWorld()'); await sleep(400); await C.ev('startDrill("pd")'); await sleep(2500);
      const d1 = await C.ev(`(()=>{const s=document.querySelector('#view .slab');return {f:!!(s&&s.querySelector('.f160b')),t:s&&s.innerText}})()`);
      check('L6 drill slab shows the Spanish situation line first', d1.f, d1);
      await fits('L7 drill (think phase)');
      await C.ev(`(()=>{const b=document.getElementById('drRev');b.disabled=false;b.click()})()`); await sleep(1200);
      await C.ev(`(()=>{const e=drl.q[drl.i];const k=e.qq.opts.findIndex(o=>!o.ok);document.querySelector('[data-pk="'+k+'"]').click()})()`); await sleep(1500);
      const d2 = await C.ev(`(()=>{const b=document.querySelector('#view .why>b');return b&&b.textContent})()`);
      check('L8 drill feedback line is Spanish first', !!d2 && !/^(Not quite|Scout miss|SHOCK)/.test(d2), d2);
      await fits('L9 drill (answered, with the why box)');
      /* 5. toasts */
      const tt = await C.ev(`JSON.stringify(["No misses today. Sleep easy.","❤ Vida máx. 30 ▶ 33 · Max HP up","🎉 ¡Nuevo en el barrio! Drill Hall y The Spire abrieron","🎁 4 Capture nets.","🎁 2 Tinto and 1 Pista.","Care packages: 3 Capture nets / A Master net!"].map(HZfx160b.tt))`);
      const T = JSON.parse(tt);
      check('L10 toasts are Spanish first (no ▶, building names in Spanish)', /^Hoy no fallaste/.test(T[0]) && /30 → 33/.test(T[1]) && /Abrieron la Sala de práctica y la Torre/.test(T[2]) && /^🎁 4 redes de captura/.test(T[3]) && /^🎁 Tinto x2 y Pista x1/.test(T[4]) && /^Paquetes/.test(T[5]), T);
      /* 6. drill end, night review */
      await C.ev(`drl=null;toWorld()`); await sleep(400);
      await C.ev(`startDrill("lo",ITEMS.slice(0,1))`); await sleep(1500);
      await C.ev(`(()=>{const b=document.getElementById('drRev');b.disabled=false;b.click()})()`); await sleep(1000);
      await C.ev(`(()=>{const e=drl.q[drl.i];const k=e.qq.opts.findIndex(o=>o.ok);document.querySelector('[data-pk="'+k+'"]').click()})()`); await sleep(1000);
      await C.ev(`document.getElementById('drN').click()`); await sleep(2000);
      const end = await C.ev(`document.getElementById('view').innerText`);
      check('L11 drill end: night note and «Días de práctica» Spanish first', /Ahora suelta el celular/.test(end) && /Días de práctica/.test(end) && !/Now put the phone down and sleep\. Sleep locks/.test(end), end.slice(0, 200));
      await fits('L12 drill end');
      /* pad: the three end buttons now sit on one row; the d-pad still reaches the next one */
      let pad = '';
      for (let i = 0; i < 2 && pad !== 'drKm' && pad !== 'drOrd'; i++) { /* headless Edge sometimes drops a press: retry once */
        await C.ev(`document.getElementById('drAgain').focus()`); await sleep(500);
        await C.ev('__press(15,250)'); await sleep(700);
        pad = await C.ev(`document.activeElement&&document.activeElement.id`);
        if (pad === 'drAgain') { await C.ev('__press(13,250)'); await sleep(700); pad = await C.ev(`document.activeElement&&document.activeElement.id`) } }
      check('L14 pad d-pad moves off «Otra práctica rápida» to the next end button', pad === 'drKm' || pad === 'drOrd', pad);
      check('L13 no page errors', !C.exc.length && !(await C.ev('window.HZ160berr||""')), C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx160b_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
