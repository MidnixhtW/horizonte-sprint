/* fx158b_test (s144 Dre agent B): unit checks of tools/fx158b.js, and with a page argument live checks in headless Edge
   (fake Xbox pad, throwaway profile, never the real save): strike bar has no timer and no weak hit, battle end screens fit 1280x800
   at default and Large text, the net is not thrown below the mark, COMBO chip only in battles, hub shoulders turn the module list,
   Sin red option chips hidden on the pad, boss-conversation replies all run long, no 🎙 left.
   Usage: node tools/fx158b_test.js [page.html]   (page = a build with fx158b applied) */
const fs = require('fs'), path = require('path');
const fx = require('./fx158b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx158b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ ]/g, ' ').split(/\s+/).filter(Boolean);
(async () => {
  check('U1 runtime parses and has no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS));
  check('U3 strike bar: no auto strike, no x0.8 hit', fx.PAIRS.some(p => /period\*4/.test(p[0]) && p[1] === '') && fx.PAIRS.some(p => /mult=\.8/.test(p[0]) && !/mult=\.8/.test(p[1])));
  const odd = fx.DATA.filter(([okr, ds]) => { const w = new Set(norm(okr)); const nw = ds.map(d => new Set(norm(d[1]))); return [...w].some(x => nw.every(s => !s.has(x))) && ds.every(d => okr.length > d[1].length + 6) });
  check('U4 boss replies: the right one is never the only long one with its own words', !odd.length, odd.map(o => o[0]));
  check('U5 boss replies: every new wrong reply differs from the right one', fx.DATA.every(([okr, ds]) => ds.every(d => d[1] !== okr)));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ158b)';
    const C = await launch(+(process.argv[3] || 9502));
    try {
      await C.load(file, { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) }, { ready: READY }); await sleep(1200);
      const calm = async () => { for (let i = 0; i < 8 && await C.ev('typeof dlgOpen!=="undefined"&&!!dlgOpen'); i++) { await C.ev('__press(0,250)'); await sleep(500) } };
      const meas = `(()=>{const de=document.scrollingElement;const sc=[...document.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.getClientRects().length}).length;
        const off=[...document.querySelectorAll('button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;const v=document.getElementById('view');const low=de.scrollHeight>800&&v?[...v.querySelectorAll('.z158e1>*,.z158L>*,.z158R>*')].filter(e=>e.getClientRects().length).map(e=>(e.id||e.className||e.tagName).toString().slice(0,18)+':'+Math.round(e.getBoundingClientRect().top)+'-'+Math.round(e.getBoundingClientRect().bottom)+':'+(e.innerText||'').slice(0,30)):undefined;return {h:de.scrollHeight,sc,off,low}})()`;
      const fight = miss => `(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let g=0;g<60&&battle&&battle.active;g++){if(battle.phase==="result"){nextQ();await w(450);continue}
        const a98=[...document.querySelectorAll("#view button.a98o")];if(a98.length){(a98.find(b=>b.classList.contains("good"))||a98[0]).click();await w(450);const s=[...document.querySelectorAll("#view button")].find(b=>/^Seguir/.test(b.textContent));s&&s.click();await w(450);continue}
        if(battle.phase==="q"){const q=battle.queue[battle.i];const m=${miss ? 'battle.i%2===0' : 'false'};answer(q.opts.findIndex(o=>m?!o.ok:o.ok));await w(400);continue}
        if(battle.phase==="timing"){battle._hit&&battle._hit();await w(300);continue}await w(300)}await w(1500);return battle&&battle.phase})()`;
      const wild = async () => { await C.ev('(async()=>{toWorld();await new Promise(r=>setTimeout(r,700))})()'); await calm(); await C.ev('wildEncounter()'); await sleep(1800) };
      /* L1 strike bar */
      await calm(); await wild();
      const t = await C.ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const q=battle.queue[battle.i];answer(q.opts.findIndex(o=>o.ok));await w(400);const p1=battle.phase;await w(6500);const p2=battle.phase;await __press(0,250);await w(500);return [p1,p2,battle.phase,battle.strikeMsg]})()`);
      check('L1 strike bar waits for the player (still waiting after 6.9 s; was an auto strike at ~4.4 s)', t[0] === 'timing' && t[1] === 'timing' && t[2] === 'result', t);
      const weak = await C.ev(`(()=>{const b=battle;const out=[];for(const p of [0,.05,.95,1]){b.phase="timing";b.active=true;strike(p);out.push(b.strikeMsg.split(" ")[0]+" "+b.strikeMsg.split(" ")[1])}b.phase="result";return out})()`);
      check('L2 a mistimed press is still «¡Golpe!» (no «Golpe de refilón»)', weak.every(m => !/refil/.test(m)), weak);
      await C.ev(fight(false));
      for (const ts of ['', 'ts1']) { await C.ev(`document.body.classList.remove('ts1','ts2');${ts ? `document.body.classList.add('${ts}')` : ''}`); await sleep(1800); const m = await C.ev(meas);
        check(`L3 wild win end screen with the net choice fits (${ts || 'default'})`, m.h <= 800 && !m.sc && !m.off, m) }
      await C.ev(`document.body.classList.remove('ts1','ts2')`);
      for (const ts of ['', 'ts1']) { await C.ev(`document.body.classList.remove('ts1','ts2');${ts ? `document.body.classList.add('${ts}')` : ''}`); await wild(); await C.ev(fight(true)); await sleep(1500); const m = await C.ev(meas);
        check(`L4 end screen with misses fits (${ts || 'default'})`, m.h <= 800 && !m.sc && !m.off, m);
        if (!ts) { const cap = await C.ev(`(()=>{const b=document.querySelector('#view [data-act=cap]');const acc=HZcapAcc(battle),need=HZcapNeed(battle);return {acc,need,has:!!b,dis:!!(b&&b.disabled)}})()`);
          check('L5 below the first-try mark the net button is off (no lost net)', cap.acc >= cap.need || cap.dis || !cap.has, cap) } }
      await C.ev(`document.body.classList.remove('ts1','ts2')`);
      /* L6 combo chip */
      const cb = await C.ev(`(async()=>{toWorld();await new Promise(r=>setTimeout(r,700));let b=document.querySelector('.combo-badge');if(!b){b=document.createElement('div');b.className='combo-badge';b.textContent='COMBO x3';document.body.appendChild(b)}return getComputedStyle(b).display})()`);
      check('L6 COMBO chip hidden outside battles', cb === 'none', cb);
      /* L7 hub shoulders */
      await calm();
      const hub = await C.ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));await __press(13,250);await w(300);HZparcheHub();await w(1400);const camp=document.getElementById('p122camp');if(camp){if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(camp);else camp.focus()}await w(300);const bar=()=>{const m=document.querySelector('#view button[data-mod]:not(#p122camp)');for(let a=m;a;a=a.parentElement)if(a.__hz157)return a.__hz157.page+'/'+a.__hz157.pages;return 'none'};const b0=bar();await __press(5,250);await w(700);if(bar()===b0){await __press(5,250);await w(900)}const b1=bar();await __press(4,250);await w(700);if(bar()===b1){await __press(4,250);await w(900)}return [b0,bar(),b1]})()`);
      check('L7 hub: RB / LB turn the module list (ring on «Hoy»)', hub[0] === 'none' || (hub[0] !== hub[2] && hub[0] === hub[1]), hub);
      const dub = await C.ev(`(()=>{const b=document.querySelector('#view button[data-mod=dub]');return b?(b.disabled?b.textContent:'open'):'none'})()`);
      check('L8 Doblaje locked row says how it opens', dub === 'open' || /Termina un lugar/.test(dub), dub);
      /* L9 Sin red chips */
      /* s165: fx164e1 opens Sin red at Parche rank 1 (Fix plan: advanced tiles by rank); this fresh save is rank 0, so lend it rank 1 for this check */
      const sr = await C.ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const S0=HZparche122.state;HZparche122.state=function(){const s=S0.apply(this,arguments);if(s&&s.rank<1)s.rank=1;return s};HZparcheHub();await w(1500);const b=[...document.querySelectorAll('#view button')].find(b=>/Sin red/.test(b.textContent));for(let a=b;a;a=a.parentElement)if(a.__hz157){const p=a.__hz157.pageOf(b);if(p>=0)a.__hz157.go(p)}b.click();await w(1200);document.getElementById('sr-spar').click();await w(1500);const s=document.getElementById('sr-see');s&&s.click();await w(1000);
        HZparche122.state=S0;const o=[...document.querySelectorAll('#view button[data-sr]')];return {input:document.body.dataset.input,n:o.length,vis:o.map(b=>getComputedStyle(b.querySelector('.k')).visibility),w:o.map(b=>Math.round(b.querySelector('.c108').getBoundingClientRect().width)),bar:(document.querySelector('#view .sr-hp i')||{style:{}}).style.width}})()`);
      check('L9 Sin red: no face-button glyphs on the options with a pad, text keeps its width, boss bar full at the start', sr.n >= 2 && sr.vis.every(v => v === 'hidden') && sr.w.every(x => x > 300) && sr.bar === '100%', sr);
      const mic = await C.ev(`(()=>{let m=0;for(const s of document.scripts)for(const ch of s.textContent)if(ch.codePointAt(0)===0x1F399)m++;return m})()`);
      check('L10 no 🎙 left in the code but the emoji-picture key', mic === 1, mic);
      check('L11 no page errors', !C.exc.length, C.exc.slice(0, 3));
    } finally { C.close() }
  }
  console.log(`\nfx158b_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
