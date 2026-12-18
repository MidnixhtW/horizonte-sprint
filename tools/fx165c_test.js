/* fx165c_test (s165 integration: menus, navigation, map and campaign flow). The fixes live in the fx164 files fx165c owns
   (fx164b_rt, fx164e1_rt, fx164e2_rt); this test checks the seams between packages on a combined build:
   C  ONE family video-call path: the map / Hoy family talk (fx164e2) and La Campaña's Escucha / Árbol (fx164b) open the same card,
      Spanish first, Rina and Tachi in Florida, Baye placed nowhere.
   F  after day 30 the flow's «1 paso» is fx164b's Semana libre talk; once done, Las Tierras is the bonus.
   H  El Parche hub: never a pager hidden by the Larger-text layout (fx159b); RB turns the page and the page stays.
   Usage: node tools/fx165c_test.js [page.html] [port]   (default port 9673) */
const fs = require('fs'), path = require('path');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 400) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  for (const f of ['fx164b_rt', 'fx164e1_rt', 'fx164e2_rt']) { const t = fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8');
    check(`U1 ${f} parses, no Math.random`, (() => { try { new Function(t); return !/Math\.random/.test(t) } catch (e) { return false } })()) }
  const b = fs.readFileSync(path.join(__dirname, 'fx164b_rt.js'), 'utf8');
  check('U2 one call card: fx164b exposes callCard, fx164e2 family calls use it', /callCard:callCard164b/.test(b) && /B\.callCard\(k,/.test(fs.readFileSync(path.join(__dirname, 'fx164e2_rt.js'), 'utf8')));
  check('U3 Rina / Tachi in Florida, Baye and Tari not placed', /rina:\["La señorita Rina","Miss Rina","ella","her",1\]/.test(b) && /tachi:\[[^\]]*,1\]/.test(b) && /baye:\[[^\]]*,0\]/.test(b) && /tari:\[[^\]]*,0\]/.test(b) && !/(señora|doña) Rina|Líbano/.test(b.slice(b.indexOf('CALLW164b'))));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9673));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ164e1ok&&window.HZ164e2ok&&window.HZ164b)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 900) };
    const card = () => C.ev('(e=>e?{who:e.dataset.who,t:e.innerText.replace(/\\s+/g," "),en:!!e.querySelector(".en154"),f:document.activeElement&&document.activeElement.id}:null)(document.getElementById("call164b"))');
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 10 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      /* C: one call path */
      /* s168 (class C): the opening's brStart fires HZnext at +350 ms and again at +1250 ms (it walks you to the first step, closing any
         screen); a call opened before that was closed under the test. Let the opening finish first; the check itself is unchanged. */
      await sleep(1600);
      await C.ev('try{clearNav()}catch(_){}'); await C.ev('HZanchor164e2.family("tachi")'); await sleep(1200); const a = await card();
      check('C1 family talk with Tía Tachi: the call card, Spanish first, from Florida, A on «Contestar»', !!a && a.who === 'tachi' && /Tía Tachi te llama desde la Florida/.test(a.t) && a.en && a.f === 'ca164b' && await C.ev('!st.nav'), a);
      await C.ev('toWorld()'); await sleep(500); await C.ev('HZ164b.call(1,"arbol","rina")'); await sleep(1200); const c = await card();
      check('C2 La Campaña Día 1 Árbol (señorita Rina) opens the same card', !!c && c.who === 'rina' && /Día 1/.test(c.t) && /señorita Rina te llama desde la Florida/.test(c.t), c);
      await C.ev('toWorld()'); await sleep(500); await C.ev('HZanchor164e2.family("tari")'); await sleep(1200); const t = await card();
      check('C3 Tari: a call, not placed anywhere', !!t && /Tari te llama\./.test(t.t) && !/Florida|Líbano/.test(t.t), t);
      await C.ev('toWorld()'); await sleep(500);
      /* F: after day 30 */
      await C.ev('(()=>{const c=st.p122.campana;const d=new Date(Date.now()-40*864e5);c.d0=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");for(let n=1;n<=30;n++){c.days[n]=c.days[n]||{st:{},sown:[]};c.days[n].done=true}st.flow164=null;save()})()');
      const s1 = await C.ev('JSON.stringify(HZstep())');
      check('F1 after day 30 «Siguiente paso» is the Semana libre talk (one source: HZstep = the flow)', /f164:paso/.test(s1) && /Semana libre/.test(s1), s1);
      await C.ev('(()=>{st.fx164b=st.fx164b||{};st.fx164b.fw=st.fx164b.fw||{};st.fx164b.fw[today()]=HZ164b.fw().tid;st.hoy=st.hoy||{};st.hoy.review=today();save()})()');
      const s2 = await C.ev('HZflow164.label().es');
      check('F2 Semana libre talk done (it counts as the family talk), Repaso done: Las Tierras is the bonus', /Las Tierras/.test(s2), s2);
      /* H: El Parche hub pager */
      const hub = async cls => { await C.ev(`document.body.classList.remove('ts1','ts2');${cls ? `document.body.classList.add('${cls}')` : ''}`); await C.ev('toWorld();HZparcheHub();1'); await sleep(2600);
        return C.ev(`(()=>{const all=[...document.querySelectorAll('#view .opts>button[data-mod]')].filter(b=>!b.classList.contains('x164e1'));const off=b=>b.classList.contains('hz157off')||!!b.closest('.hz157off');const bars=[...document.querySelectorAll('#view .hz157bar')];return {n:all.length,off:all.filter(off).length,vis:all.filter(b=>b.getClientRects().length&&!off(b)).length,bars:bars.length,visBars:bars.filter(b=>b.getClientRects().length).length,h:document.scrollingElement.scrollHeight}})()`) };
      for (const cls of ['ts1', 'ts2']) { const h = await hub(cls);
        check(`H1 hub at ${cls}: no module behind a hidden pager, at least 3 modules a page, fits`, h.n > 3 && (h.off === 0 || h.visBars === 1) && h.bars === h.visBars && h.vis >= 3 && h.h <= 801, h) }
      await hub('');
      const pg = () => C.ev(`(()=>{const m=document.querySelector('#view button[data-mod]:not(#p122camp)');for(let a=m;a;a=a.parentElement)if(a.__hz157)return a.__hz157.page+'/'+a.__hz157.pages;return 'none'})()`);
      await C.ev(`(()=>{const c=document.getElementById('p122camp');if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(c);else c.focus()})()`); await sleep(300);
      const p0 = await pg();
      if (p0 === 'none') check('H2 default text: the hub fits without a pager', true);
      else { for (let k = 0; k < 2 && await pg() === p0; k++) await hold(5, 900);
        const p1 = await pg(); await sleep(2000); const p2 = await pg();
        check('H2 RB turns the hub pager and the page stays (not rebuilt back to page 1)', p1 !== p0 && p2 === p1, [p0, p1, p2]) }
      await C.ev(`document.body.classList.remove('ts1','ts2')`);
      check('L99 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, String(e && e.stack || e)) } finally { C.close() }
  }
  console.log(fail.length ? 'FX165C FAILED: ' + fail.length : 'FX165C OK: ' + ok.length + ' checks');
  process.exit(fail.length ? 1 : 0);
})();
