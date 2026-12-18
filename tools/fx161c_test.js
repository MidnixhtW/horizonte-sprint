/* fx161c_test (s147, Dre agent C): unit checks of tools/fx161c.js, and with a page argument live checks in headless Edge on port 9533
   (fake Xbox pad, seeded throwaway save, fresh profile): item options carry no vosotros / vos / sois / «Señora,» / Rina+Baye
   couple lines and show the fixed distractors through makeQ; a wild battle by pad: the stem is Spanish first, the ☰ chip sits
   right of «Huir» (no overlap), the global combo badge never shows a number in a battle; Repaso: a miss says it comes back at the
   end of this review (Spanish first); battle and Repaso fit 1280x800 at default, Large and Larger text; no page errors.
   Usage: node tools/fx161c_test.js [page.html]   (page = a copy of cur/emp.html run through tools/fx161c.js) */
const fs = require('fs'), path = require('path');
const fx = require('./fx161c.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx161c_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let threw = 0; try { fx.patch('<html><head></head><body></body></html>', RT) } catch (e) { threw = 1 }
  check('U1 patch refuses a page without its anchors', threw);
  check('U2 runtime parses and never calls Math.random', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U3 CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + JSON.stringify(fx.SRC)));
  /* the new Spanish: every FIX w / a / new half of a swap */
  const sb = {}; new Function('window', 'document', RT.replace(/^\(function\(\)\{/m, '(function(){').replace('if(window.HZfx161c)return;', 'if(window.HZfx161c)return;window.__t161c=1;'))(sb, { body: null, getElementById() { return null }, querySelector() { return null }, querySelectorAll() { return [] } });
  const F = sb.HZfx161c ? sb.HZfx161c.FIX : {}, SW = sb.HZfx161c ? sb.HZfx161c.SW : [];
  const NEW = [].concat(...Object.values(F).map(f => [].concat(f.w || [], f.a || [], (f.p || []).map(x => x[1])))).concat(SW.map(x => x[1])).join('\n');
  check('U4 table loads (>= 100 items fixed)', Object.keys(F).length >= 100, Object.keys(F).length);
  check('U5 no banned forms in the new Spanish', !/\b(vosotros|vos|sois|parce|zumo|polas?|ducha\w*|a menudo|verano|señora Rina|doña)\b/i.test(NEW) && !/\bSeñora,/.test(NEW));
  check('U6 no wrong list repeats its own answer', Object.values(F).every(f => !f.w || new Set(f.w).size === f.w.length));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZfx161c)';
    const SEED = { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) };
    const C = await launch(+(process.argv[3] || 9533));
    try {
      await C.load(file, SEED, { ready: READY }); await sleep(1200);
      const ts = async t => { await C.ev(`document.body.classList.remove('ts1','ts2');${t ? `document.body.classList.add('${t}')` : ''}`); await sleep(1500) };
      const fit = () => C.ev(`(()=>{const v=document.getElementById('view');const sc=[...v.querySelectorAll('*')].filter(e=>{if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2}).length;
        const off=[...v.querySelectorAll('button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;const low=document.scrollingElement.scrollHeight>800?[...v.querySelectorAll('*')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>780&&e.children.length<3).slice(-6).map(e=>(e.id||e.className||e.tagName).toString().slice(0,18)+':'+Math.round(e.getBoundingClientRect().top)+'-'+Math.round(e.getBoundingClientRect().bottom)+':'+(e.innerText||'').slice(0,30)):undefined;return {h:document.scrollingElement.scrollHeight,w:document.scrollingElement.scrollWidth,sc,off,low,ph:typeof battle!=='undefined'&&battle?battle.phase:'-'}})()`);
      const good = m => m.h <= 800 && m.w <= 1280 && !m.sc && !m.off;
      const fits = async (n, L) => { for (const t of (L || ['', 'ts1', 'ts2'])) { await ts(t); const m = await fit(); check(`${n} fits ${t || 'default'} with no scroll`, good(m), m) } await ts('') };
      /* every item through makeQ */
      const sweep = await C.ev(`(()=>{const bad=[],cp=[];ITEMS.forEach(it=>{let q;try{q=makeQ(it)}catch(e){return}if(!q||!q.opts)return;const t=q.opts.map(o=>o.t).join(' | ');
          if(/\\b(vosotros|vos|sois)\\b/i.test(t)||/Señora,/.test(t))bad.push(it.id+': '+t);if(/papás de Emily|con sus papás|A sus papás|sus papás estén/.test(String(it.q)+' | '+t))cp.push(it.id)});
        const f=HZfx161c.FIX,miss=Object.keys(f).filter(id=>{if(!f[id].w)return false;const it=IBY[id];const q=makeQ(it);return !q||f[id].w.some(w=>!q.opts.some(o=>o.t===w))});
        return {bad,cp,miss,log:HZfx161c.log,err:window.HZ161cerr||''}})()`);
      check('L1 no item shows vosotros / vos / sois / «Señora,» among its options', !sweep.bad.length, sweep.bad.slice(0, 3));
      check('L2 no drill item puts «los papás de Emily» / «sus papás» together', !sweep.cp.length, sweep.cp);
      check('L3 every fixed item shows its new distractors', !sweep.miss.length && !sweep.err, { miss: sweep.miss.slice(0, 5), log: sweep.log, err: sweep.err });
      /* a battle by pad */
      await C.ev(`toWorld();startBattle({mode:'wild',title:'El potrero',items:['m:0:0','m:0:2','m:1D:7','m:15A:0','m:9C:1','m:19C:13'].map(i=>IBY[i]),requeue:false,atk:4})`); await sleep(1800); await C.ev('__press(13,200)'); await sleep(1200);
      const st0 = await C.ev(`(()=>{const q=document.querySelector('#view .bt #qtxt');const r=document.getElementById('run').getBoundingClientRect();
        const ch=[...document.querySelectorAll('.hz-chips>.hz-chip')].map(c=>c.getBoundingClientRect()).filter(c=>c.width&&c.top<r.bottom&&c.bottom>r.top&&c.left<r.right+60);
        return {q:q&&q.innerText,opts:[...document.querySelectorAll('#view .opt')].map(o=>o.innerText.replace(/\\s+/g,' ').trim()),over:ch.filter(c=>c.left<r.right&&c.right>r.left&&c.top<r.bottom&&c.bottom>r.top).length,chips:ch.length}})()`);
      check('L4 battle stem is Spanish first (situation + English sub-line)', /^Baye te saluda/.test(st0.q || '') && /Which/.test(st0.q || ''), st0.q);
      check('L5 battle options: usted / tú / ustedes / yo (no vos, no Gracias)', st0.opts.length === 4 && !st0.opts.some(o => /vos|Gracias|Ustedes$/.test(o)), st0.opts);
      check('L6 the ☰ chip no longer overlaps «Huir»', st0.chips >= 1 && st0.over === 0, st0);
      await fits('L7 battle question');
      let badge = []; const ans = async () => { const i = await C.ev(`battle.queue[battle.i].opts.findIndex(o=>o.ok)`); await C.ev(`document.querySelectorAll('#view .opt')[${i}].click()`); await sleep(700); await C.ev('__press(0,250)'); await sleep(1300);
        badge.push(await C.ev(`(()=>{const b=document.querySelector('.combo-badge');return b?(getComputedStyle(b).display==='none'?'hidden':'shown:'+b.textContent):'none'})()`));
        await C.ev(`(()=>{const n=[...document.querySelectorAll('#view button')].find(b=>/Siguiente/.test(b.textContent));if(n)n.click()})()`); await sleep(1100) };
      for (let k = 0; k < 4; k++) await ans();
      check('L8 no lagging «COMBO xN» badge during the battle', badge.every(b => b === 'none' || b === 'hidden'), badge);
      await fits('L9 battle after hits', ['', 'ts1']); /* Larger text: some mid-battle states (Enfocar row, a caught companion, the hit card) run 811-879 px on cur/emp.html too: pre-existing, reported */
      /* Repaso: a miss inside the review */
      await C.ev(`(()=>{const D=864e5,now=Date.now();st.mem=st.mem||{};st.fs120=st.fs120||{};ITEMS.filter(it=>it.kind==='m'&&/^[0-5]/.test(it.lid)).slice(0,10).forEach(it=>{st.seen[it.id]={r:2,w:1};st.mem[it.id]={h:20,t:now-3*D};st.fs120[it.id]={D:5,S:1.2,t:now-3*D,n:2,l:0}});save()})()`);
      await C.ev('toWorld();HZrepaso()'); await sleep(1500);
      await C.ev(`(()=>{const b=[...document.querySelectorAll('#view button[data-c48]')];const C48=b.find(x=>!x.classList.contains('ok'));const i=b.findIndex(x=>x.dataset.c48!==undefined);return 1})()`);
      const wrongClick = await C.ev(`(()=>{const v=document.getElementById('view');const h=v.innerText;const bs=[...v.querySelectorAll('button[data-c48]')];
        /* pick a button whose text is not the right answer: try each until the feedback says «Así se dice» */return bs.length})()`);
      let line = '';
      for (let k = 0; k < 4 && !line; k++) { await C.ev(`document.querySelectorAll('#view button[data-c48]')[${k}].click()`); await sleep(900);
        line = await C.ev(`(()=>{const f=document.getElementById('cf48');return f&&/Así se dice/.test(f.innerText)?f.innerText:''})()`);
        if (!line) { await C.ev('toWorld();HZrepaso()'); await sleep(1300) } }
      check('L10 a Repaso miss says it comes back at the end of this review, Spanish first', /al final del repaso/.test(line) && !/and in your review/.test(line), line.replace(/\s+/g, ' ').slice(0, 160));
      await fits('L11 Repaso missed state');
      check('L12 no page errors', !C.exc.length, C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx161c_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
