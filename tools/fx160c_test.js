/* fx160c_test (s146, Dre agent C): unit checks of tools/fx160c.js, and with a page argument live checks in headless Edge on port 9523
   (fake Xbox pad, seeded throwaway save, fresh profile): chance never sold (El chance / Raspa y gana extras free, Dominó a prize Baye
   pays, 3 a day, a loss costs nothing), Baye's taunts have English sub-lines, the empty Doblaje booth has a focused «Vamos» button that
   opens a scene on A, «Tu gente» and the Libreta read Spanish first (no developer text), Repaso answers are 16 px and the answered
   state fits 1280x800 at default, Large and Larger text, the touched screens fit too, no page errors.
   Usage: node tools/fx160c_test.js [page.html]   (page = a copy of cur/emp.html run through tools/fx160c.js) */
const fs = require('fs'), path = require('path');
const fx = require('./fx160c.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx160c_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let threw = 0; try { fx.patch('<html><head></head><body></body></html>', RT) } catch (e) { threw = 1 }
  check('U1 patch refuses a page without its anchors', threw);
  check('U2 runtime parses and never calls Math.random', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U3 CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + JSON.stringify(fx.SRC)));
  check('U4 no banned forms in the new Spanish', !/\b(parce|vosotros|vale|zumo|señora Rina|doña Rina)\b/i.test(RT + fx.SRC.map(x => x[1]).join('\n')));
  check('U5 no coin is taken by a luck game any more', fx.SRC.every(([, b]) => !/suCash\(-|CH_COST=[1-9]|SC_COST=[1-9]/.test(b)));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZfx160c)';
    const SEED = { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) };
    const C = await launch(9523);
    try {
      await C.load(file, SEED, { ready: READY }); await sleep(1200);
      const ts = async t => { await C.ev(`document.body.classList.remove('ts1','ts2');${t ? `document.body.classList.add('${t}')` : ''}`); await sleep(1800) };
      const fit = () => C.ev(`(()=>{const v=document.getElementById('view');const sc=[...v.querySelectorAll('*')].filter(e=>{if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2}).length;
        const off=[...v.querySelectorAll('button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:document.scrollingElement.scrollHeight,w:document.scrollingElement.scrollWidth,sc,off}})()`);
      const good = m => m.h <= 800 && m.w <= 1280 && !m.sc && !m.off;
      const fits = async (n) => { for (const t of ['', 'ts1', 'ts2']) { await ts(t); const m = await fit(); check(`${n} fits ${t || 'default'} with no scroll`, good(m), m) } await ts('') };
      /* Doblaje, fresh save: a way out of the empty booth, by pad */
      await C.ev('HZparcheMods.find(m=>m.id==="dub").open()'); await sleep(1500);
      const dj = await C.ev(`(()=>{const b=document.getElementById('dj160c');return {btn:!!b,txt:b&&b.textContent.trim(),focus:document.activeElement===b}})()`);
      check('L1 empty Doblaje booth offers «Vamos» to the first scene, focused', dj.btn && /Vamos: El kiosco/.test(dj.txt) && dj.focus, dj);
      await fits('L2 Doblaje (empty)');
      await C.ev('document.getElementById("dj160c").focus()'); await sleep(200);
      await C.ev('__press(13,250)'); await sleep(300); await C.ev('document.getElementById("dj160c").focus()');
      await C.ev('__press(0,250)'); await sleep(1500);
      check('L3 pad A on «Vamos» opens the kiosco scene', await C.ev(`document.getElementById('view').innerText.includes('El kiosco de arepas')&&!document.getElementById('dj122')`));
      /* Tu gente: no developer text */
      await C.ev('toWorld();HZparcheMods.find(m=>m.id==="gente").open()'); await sleep(1500);
      const g1 = await C.ev(`document.getElementById('view').innerText`);
      check('L4 «Tu gente» legend is plain Spanish (no «generada al azar con una mezcla de rasgos»)', /vecinos con los que te cruzas/.test(g1) && !/mezcla de rasgos|randomly generated/.test(g1));
      await C.ev(`document.querySelector('[data-gact=out]').click()`); await sleep(1500);
      const g2 = await C.ev(`document.getElementById('view').innerText`);
      check('L5 a neighbour reads «🎲 Del barrio» and «Lo que hace por ti» (no «al azar · random», «Función»)', /Del barrio/.test(g2) && /Lo que hace por ti/.test(g2) && !/al azar|random|Función/.test(g2));
      await fits('L6 La gente chat');
      /* luck games: chance never sold */
      const luck = await C.ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>document.querySelector('#view '+s);let drop=0,coins=[],dm=[],en=0;
        /* s173: find the menu button by label and report a missing one instead of throwing (dz172a removed «Raspa y gana») */
        const home=async n=>{toWorld();await w(200);HZsuerte123.open();await w(400);const b=[...document.querySelectorAll('#view button')].find(b=>new RegExp(n).test(b.textContent));if(b){b.click();await w(400)}return !!b};
        let menu='';{toWorld();await w(200);HZsuerte123.open();await w(400);menu=document.getElementById('view').innerText}
        const raspa=/Raspa y gana/.test(menu);
        await home('El chance');for(let g=0;g<3;g++){const c0=st.cash;const b=q('#suBuy');if(!b||b.disabled)break;coins.push(b.textContent.trim());b.click();await w(250);
          for(let k=0;k<8;k++){const o=q('.opt'),ok=q('#suOk');if(ok&&/Seguir/.test(ok.textContent)){ok.click();await w(250);break}if(st.cash<c0)drop++;if(ok)ok.click();else if(o)o.click();await w(250)}}
        const hasDm=await home('Dominó');if(!hasDm)return {drop,coins,dm,en,title:'',win:0,left:-1,raspa,noDomino:1};const title=document.querySelector('#view h1').textContent;
        for(let g=0;g<4;g++){const t=q('[data-t="1"]');if(!t||t.disabled){dm.push('off:'+(t&&t.textContent.trim()));break}const c0=st.cash;t.click();await w(250);if(st.cash<c0)drop++;
          for(let k=0;k<14;k++){const o=q('.opt'),ok=q('#suOk');if(!en&&[...document.querySelectorAll('#view .en154')].some(e=>/you hear|scared|clean you out|turtle|stare|taught|dishes|both ends|blocked|even know/.test(e.textContent)))en=1;
            if(ok&&/Otra partida/.test(ok.textContent)){dm.push(st.cash-c0);ok.click();await w(250);break}if(ok)ok.click();else if(o)o.click();await w(250)}}
        let win=10;try{win=Math.max.apply(null,DM_TIERS)}catch(e){}return {drop,coins,dm,en,title,win,left:HZdmLeft160c(),raspa}})()`);
      /* s173: the lead removed «Raspa y gana» (dz172a); El chance alone: 3 a day, the extras free, and no Raspa entry in the menu */
      check('L7 El chance: 3 a day, every try free; no «Raspa y gana» in the luck menu', luck.drop === 0 && luck.coins.length === 3 && luck.coins.slice(1, 3).every(x => /gratis/.test(x)) && !luck.raspa, luck);
      /* s165: fx164f cut the ~10x earning inflation (DM_TIERS 10 -> 2): a win pays the capped tier, a loss still costs nothing */
      check('L8 Dominó con Baye: 3 prize games a day, a win pays the capped prize, a loss costs nothing, then the prize is off', /Dominó con Baye/.test(luck.title) && luck.dm.length === 4 && luck.dm.slice(0, 3).every(d => d === 0 || (d > 0 && d <= luck.win && d === Math.max.apply(null, luck.dm.slice(0, 3)))) && /no le quedan/.test(luck.dm[3]) && luck.left === 0, luck);
      check('L9 Baye\'s taunts show an English sub-line', luck.en === 1);
      await C.ev('toWorld();HZsuerte123.open()'); await sleep(500);
      await C.ev(`[...document.querySelectorAll('#view button')].find(b=>/Dominó/.test(b.textContent)).click()`); await sleep(800);
      await fits('L10 Dominó con Baye');
      /* later day: Libreta with many words, Repaso with many cards due (dates moved back on this throwaway save only) */
      await C.ev(`(()=>{const D=864e5,now=Date.now(),iso=n=>new Date(now-n*D).toISOString().slice(0,10);st.mem=st.mem||{};st.fs120=st.fs120||{};
        ITEMS.filter(it=>it.kind==='m'&&(typeof itemOpen!=='function'||itemOpen(it))).slice(0,60).forEach((it,i)=>{st.seen[it.id]={r:2,w:i%2};st.mem[it.id]={h:20,t:now-3*D};st.fs120[it.id]={D:5,S:1.2,t:now-3*D,n:2,l:0}});
        const e=HZs108();Object.keys(HZd108().words).forEach((k,i)=>{e.used[k]=1+(i%4);e.w[k]={g:1,n:2,d:[iso(3),iso(2)]}});e.done={kiosco:iso(3),casa:iso(3)};save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500);
      await C.ev('HZlibreta()'); await sleep(1200);
      check('L11 Libreta stage legend is Spanish first', await C.ev(`(()=>{const p=[...document.querySelectorAll('#view button')].find(b=>/RB/.test(b.textContent));for(let i=0;i<6;i++){if(document.getElementById('view').innerText.includes('la escogiste bien'))return true;p&&p.click()}return document.getElementById('view').innerText.includes('la escogiste bien')})()`));
      await fits('L12 Libreta (many words)');
      await C.ev('toWorld();HZrepaso()'); await sleep(1500);
      const fs16 = await C.ev(`parseFloat(getComputedStyle(document.querySelector('#view button[data-c48]')).fontSize)`);
      check('L13 Repaso answers are 16 px', fs16 >= 16, fs16);
      await C.ev(`document.querySelector('#view button[data-c48]').click()`); await sleep(1000);
      await fits('L14 Repaso answered state');
      check('L15 no page errors', !C.exc.length, C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx160c_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
