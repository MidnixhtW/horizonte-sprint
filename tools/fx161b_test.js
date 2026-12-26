/* fx161b_test (s147, Dre agent B): unit checks of tools/fx161b.js, and with a page argument live checks in headless Edge on port 9532
   (fake Xbox pad, seeded throwaway save): every explanation and memory aid over all ITEMS is Spanish first, drill and battle answer
   screens Spanish first and fitting 1280x800 at default / Large / Larger text, HUD next goal, closed building line, Lock-in card,
   no page errors.
   Usage: node tools/fx161b_test.js [page.html]   (page = a copy of cur/emp.html run through fx161b.js) */
const fs = require('fs'), path = require('path');
const fx = require('./fx161b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx161b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  let threw = 0; try { fx.patch('<html><head></head><body></body></html>', RT) } catch (e) { threw = 1 }
  check('U1 patch refuses a page that is not after fx160b', threw);
  const once = fx.patch('<html><head><meta name="fx160b" content="applied"></head><body></body></html>', RT);
  threw = 0; try { fx.patch(once, RT) } catch (e) { threw = 1 }
  check('U2 patch applies once and refuses twice', threw && once.includes('id="fx161b_rt"'));
  check('U3 runtime parses and never calls Math.random', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U4 CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS));
  /* the Spanish side of the table, quoted forms («…») and ¿Cuánto vale? aside */
  const t0 = RT.indexOf('var EX161b=') + 11, tbl = JSON.parse(RT.slice(t0, RT.indexOf('\n}', t0) + 2));
  const es = Object.values(tbl).map(v => v[0]).join('\n').replace(/«[^»]*»/g, '').replace(/¿Cuánto vale\?/g, '');
  check('U5 no banned forms in the new Spanish', !/\b(parce|parcero|vosotros|zumo|señora Rina|doña Rina)\b|¿qué más, pues\?|\bvale\b/i.test(es));
  check('U6 never writes the old mic glyph', !/\u{1F399}/u.test(RT + fx.CSS));
  check('U7 table lines are short (Spanish <= 150, English <= 100 chars)', Object.values(tbl).every(v => v[0].length <= 150 && (!v[1] || v[1].length <= 100)), Object.keys(tbl).length);
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZfx161b)';
    const C = await launch(+(process.argv[3] || 9532));
    try {
      await C.load(file, { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) }, { ready: READY }); await sleep(1000);
      await C.ev(`(()=>{ITEMS.slice(0,160).forEach(it=>{st.seen[it.id]={r:1,w:0}});st.xp=48000;st.cash=20000;save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500);
      const ts = async t => { await C.ev(`document.body.classList.remove('ts1','ts2');${t ? `document.body.classList.add('${t}')` : ''}`); await sleep(1800) };
      const fit = () => C.ev(`(()=>{const v=document.getElementById('view');const sc=[...v.querySelectorAll('*')].filter(e=>{if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2}).length;
        const off=[...v.querySelectorAll('button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;
        const tiny=[...v.querySelectorAll('.s161b')].filter(e=>e.getClientRects().length&&parseFloat(getComputedStyle(e).fontSize)<12).length;return {h:document.scrollingElement.scrollHeight,w:document.scrollingElement.scrollWidth,sc,off,tiny}})()`);
      const good = m => m && m.h <= 800 && m.w <= 1280 && !m.sc && !m.off && !m.tiny;
      const fits = async name => { for (const t of ['', 'ts1', 'ts2']) { await ts(t); const m = await fit(); check(`${name} fits ${t || 'default'} with no scroll`, good(m), m) } await ts('') };
      /* 1. coverage over every item and every wrong pick */
      const cov = await C.ev(`(()=>{const EN=/\\b(the|is|are|you|your|means|for|with|this|that|it's|takes|form|uses|when|say|of)\\b/i;const strip=s=>s.replace(/«[^»]*»|"[^"]*"|“[^”]*”|\\([^)]*\\)/g,"");
        let n=0,en=0,ex=[];const look=(h)=>{const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('.xw,.xr,.memx').forEach(x=>{let t="";x.childNodes.forEach(c=>{if(c.nodeType===3)t+=c.nodeValue});t=t.trim();if(!t)return;n++;if(EN.test(strip(t))){en++;if(ex.length<6)ex.push(t.slice(0,120))}})};
        ITEMS.forEach(it=>{if(it.kind==="r")return;let q;try{q=makeQ(it,true,true)}catch(e){return}if(!q||!q.opts)return;q.opts.forEach((o,k)=>{if(!o.ok)look(explainHTML(q,k))});look(explainHTML({it,opts:[{t:it.a,ok:true}]},null))});
        return {n,en,pct:Math.round(en/Math.max(1,n)*1000)/10,ex}})()`, 600000);
      check('L1 explanations and memory aids over all items: under 2% still English-only', cov.pct < 2, cov);
      /* 2. drill, wrong pick */
      await C.ev('toWorld()'); await sleep(400); await C.ev('startDrill("pd")'); await sleep(2500);
      await C.ev(`(()=>{const b=document.getElementById('drRev');if(b){b.disabled=false;b.click()}})()`); await sleep(1200);
      await C.ev(`(()=>{const e=drl.q[drl.i];const k=e.qq.opts.findIndex(o=>!o.ok);document.querySelector('[data-pk="'+k+'"]').click()})()`); await sleep(1500);
      const d = await C.ev(`(()=>{const w=document.querySelector('#view .why');return {sub:w?w.querySelectorAll('.s161b').length:0,t:w&&w.innerText.slice(0,300)}})()`);
      check('L2 drill answer box is Spanish first with English sub-lines', d.sub >= 1 && !/Why “/.test(d.t), d);
      await fits('L3 drill (wrong pick, why box)');
      /* 3. battle, wrong pick */
      await C.ev('drl=null;toWorld()'); await sleep(500);
      await C.ev(`startBattle({mode:"wild",title:"T",items:ITEMS.filter(i=>i.kind!=="r").slice(40,48),requeue:false,atk:6,foe:{n:"El Simulacro",seed:9177,col:"#DC2626",boss:false}})`); await sleep(2500);
      await C.ev(`(()=>{const q=battle.q||(battle.queue&&battle.queue[battle.i]);const opts=[...document.querySelectorAll('#view [data-k]')];const okk=q&&q.opts?q.opts.findIndex(o=>o.ok):-1;const b=opts.find(b=>+b.dataset.k!==okk)||opts[0];b.click()})()`); await sleep(2500);
      /* s165: fx164a replaced the battle's long .expl with a short Spanish «why» box whose English is an en154 sub-line */
      const b = await C.ev(`(()=>{const w=document.querySelector('#view .expl')||document.querySelector('#view .why');return {sub:w?w.querySelectorAll('.s161b,.en154').length:0,t:w&&w.innerText.slice(0,300),es:!!w&&/^(No es esa|¡|Era|Bien|Eso)/.test(w.innerText.trim())}})()`);
      check('L4 battle answer box is Spanish first with English sub-lines', b.sub >= 1 && !/Why “/.test(b.t), b);
      await fits('L5 battle (wrong pick, explanation)');
      /* 4. HUD goal, closed building, Lock-in card */
      await C.ev('battle=null;toWorld()'); await sleep(500);
      const g = await C.ev(`JSON.stringify([HZfx161b.goal("25 right answers until your next care package."),HZfx161b.closed("Cerrado por ahora. This opens at level 5. You're level 3. Keep practicing in the chapter buildings."),HZGL.line(HZfx161b.closed("Cerrado por ahora. This opens at level 5. You're level 3. Keep practicing in the chapter buildings."))])`);
      const G = JSON.parse(g);
      check('L6 next goal and closed building line Spanish first (English gloss kept)', /^Te faltan 25 aciertos/.test(G[0][0]) && /^Cerrado por ahora\. Abre en el rango 5/.test(G[1]) && /^Closed for now/.test(G[2] || ''), G);
      await C.ev('openScreen(renderOrders)'); await sleep(2000);
      const mx = await C.ev(`(()=>{const c=document.getElementById('pdGo');const w=c&&c.closest('.win');if(!w)return '';const k=w.cloneNode(true);k.querySelectorAll('.en154,.hz-gl').forEach(e=>e.remove());return k.innerText.replace(/\\n+/g,' | ').slice(0,500)})()`);
      /* s165: the fix plan (s164) cut the PFE Lock-in plan card from Mandados; it must stay gone, and no old Lock-in English is left on the page */
      const mv = await C.ev(`(()=>{const v=document.getElementById('view').cloneNode(true);v.querySelectorAll('.en154,.hz-gl,[hidden],#o164').forEach(e=>e.remove());return v.innerText.replace(/\\n+/g,' | ').slice(0,800)})()`);
      check('L7 Lock-in plan card is gone from Mandados (no old Lock-in English left)', !mx && !(await C.ev('!!document.getElementById("pdGo")&&document.getElementById("pdGo").getClientRects().length>0')) && !/Green: locked|Lock in \d+ more|Power Drill: 15/.test(mv), mv.slice(0, 200));
      check('L8 no page errors', !C.exc.length && !(await C.ev('window.HZ161berr||""')), C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx161b_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
