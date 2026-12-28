/* arteFix_test: the page before the step and the page after it, in headless Edge (throwaway profile, fake pad).
   The faults must show on the page before (lines "before"), and be gone after.
   Usage: node tools/arte/arteFix_test.js [page before the step] [port]   (default out/arte_t1.html, 9415). SHOTS=<dir> writes screenshots.
   READY=<page> uses a page that has the step already; otherwise out/arte_fix.html is built and deleted again */
const fs = require('fs'), path = require('path'), F = require('./arteFix.js');
const ROOT = path.dirname(path.dirname(__dirname)), { launch, sleep } = require(path.join(ROOT, 'tools/cdp150.js'));
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const LIB = `window.FX={
 map(){try{HZCasa.exitForRoute()}catch(_){}try{clearNav()}catch(_){}autoWalk=false;held=null;dlgOpen=false;document.getElementById("dlg").hidden=true;toWorld();return mode},
 on(){return mode!=="world"&&!!document.querySelector("#view #hzr")},
 barrio(ch,k){HZVida.debug.S().enabled=false;const s=st.barrioRebuild;s.enabled=true;s.ch=ch;s.step=k;s.pending=false;const c=HZBarrioRebuild.debug.chapters[ch];talkTo(NPCS.find(n=>n.id===c.steps[k].npc))},
 vida(id){const s=HZVida.debug.S();s.enabled=true;s.activity=null;return HZVida.talkInside(id||"boone")},
 keep(tag){window.__cb=0;autoWalk=true;dialog([{who:"Emily",t:"Prueba "+tag+"."}],()=>{__cb++});autoWalk=false;return HZ164f.Q.filter(x=>x.k==="d").length},
 dlg(){return dlgOpen?document.getElementById("dlg").textContent:""}};1`;
const SCREENS = [['Barrio', 'FX.barrio(0,0)'], ['Vida', 'FX.vida()'], ['Casa talk', 'HZVida.debug.S().enabled=true;HZCasa.debug.openChat("bell")'], ['Casa room', 'HZCasa.debug.enterRoom("orderly")'], ['Alma menu', 'HZAlma.home()']];
(async () => {
  const before = path.resolve(process.argv[2] || path.join(ROOT, 'out/arte_t1.html')), own = !process.env.READY, after = own ? path.join(ROOT, 'out/arte_fix.html') : path.resolve(process.env.READY);
  if (own) {
    const o = F.patch(fs.readFileSync(before, 'utf8')); let twice = ''; try { F.patch(o) } catch (e) { twice = e.message }
    check('refuses to apply twice', /already applied/.test(twice)); fs.writeFileSync(after, o);
  }
  const C = await launch(+process.argv[3] || 9415);
  const ev = async x => { const r = await C.ev(x); if (typeof r === 'string' && r.startsWith('ERR')) throw new Error(r + ' in ' + x.slice(0, 120)); return r };
  const shot = async n => { if (!process.env.SHOTS) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, n + '.png'), Buffer.from(r.result.data, 'base64')) };
  const until = async (x, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(x)) return true; await sleep(40) } return false };
  /* a new save up to the moment the map opens: three answers to Emily */
  const start = async page => { await C.load(page, {}); await ev(LIB);
    await until('!!document.querySelector("[data-hzi]")', 8000); await sleep(700); /* past the timers of the page's own start */
    for (let i = 0; i < 6 && await ev('mode!=="world"'); i++) { await ev('(document.querySelector("[data-hzi]")||{click(){}}).click();1'); await sleep(60) } return ev('mode') };
  /* the small dialogue box is closed as a player would */
  const quiet = async ms => { const t = Date.now(); let last = 0; while (Date.now() - t < ms) { if (await ev('mode==="world"&&!!dlgOpen') && Date.now() - last > 500) { last = Date.now(); await C.press(0) } await sleep(100) } };
  const R = {};
  try {
    for (const [k, page] of [['before', before], ['after', after]]) {
      const q = R[k] = { held: {}, lay: {} }; console.log(k + ': ' + path.basename(page));
      /* a new save, nobody interferes */
      await start(page); await until('st.prog.asked===1', 6000); await quiet(1500);
      q.plain = JSON.parse(await ev('JSON.stringify({to:st.nav&&st.nav.npc,mode,asked:st.prog.asked})'));
      /* a new save, a conversation right after the map opens, and another when the start-up code runs */
      await start(page); await sleep(150); await ev('FX.vida();1'); q.on0 = await ev('FX.on()'); await sleep(1300); q.first = await ev('FX.on()&&!st.nav');
      await ev('FX.map();1'); if (k === 'after') q.back1 = await until('!!st.nav', 4000);
      await ev('dlgOpen=false;document.getElementById("dlg").hidden=true;1');
      if (k === 'before') await start(page); /* its start-up code has run by now: a new save again */
      let i = 0; for (; i < 120 && !(await ev('st.prog.asked===1')); i++) { if (await ev('mode!=="world"||!!dlgOpen')) await ev('FX.map();1'); await sleep(50) }
      await ev('FX.map();FX.vida();1'); await sleep(1600); q.second = await ev('FX.on()&&!st.nav'); q.asked = i < 120;
      if (k === 'after') { await ev('FX.map();1'); q.back2 = await until('!!st.nav', 4000) }
      /* dialogues kept back during a walk */
      await ev('window.HZnext=()=>{};HZ164f.Q.length=0;FX.map();1'); await sleep(700);
      for (const [n, js] of SCREENS) {
        await ev('FX.map();HZ164f.Q.length=0;1'); await sleep(k === 'after' ? 300 : 100);
        const kept = await ev('FX.keep(' + JSON.stringify(n) + ')'); const was = await ev(js + ';FX.on()'); await sleep(3000);
        const h = q.held[n] = { kept, was, open: await ev('FX.on()') };
        if (k === 'after') { h.box = await ev('dlgOpen'); await ev('FX.map();1'); h.then = await until('FX.dlg().includes(' + JSON.stringify('Prueba ' + n) + ')', 4000); for (let j = 0; j < 5 && !(await ev('__cb')); j++) { await C.press(0); await sleep(120) } h.cb = await ev('__cb') }
      }
      await ev('FX.map();HZ164f.Q.length=0;1'); await sleep(700); await ev('FX.keep("mapa")'); q.map = await until('FX.dlg().includes("Prueba mapa")', 4500) && await ev('mode') === 'world';
      /* portraits and layout of every Barrio conversation */
      const L = q.lay;
      for (const ts of ['', 'ts1', 'ts2']) {
        await ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}1`);
        const who = await ev('(()=>{const o={};HZBarrioRebuild.debug.chapters.forEach((c,i)=>c.steps.forEach((s,k)=>{o[s.npc]=o[s.npc]||[i,k]}));return o})()');
        for (const id in who) {
          await ev(`FX.map();FX.barrio(${who[id]});1`); await sleep(ts ? 90 : 160);
          L[id + ts] = JSON.parse(await ev(`JSON.stringify((()=>{const a=document.querySelector(".hzr-scene-art"),e=a.querySelector("img,canvas"),r=x=>{const q=x.getBoundingClientRect();return [q.left,q.top,q.width,q.height].map(Math.round)};let same=null;
            if(e.tagName==="CANVAS"){const c=document.createElement("canvas");c.width=e.width;c.height=e.height;c.dataset.flat="true";same=HZArte.portrait(c,${JSON.stringify(id)})&&c.toDataURL()===e.toDataURL()&&HZArte.debug.look(HZArte.debug.person(${JSON.stringify(id)}),"portrait")!==null}
            return {tag:e.tagName,same,h:document.documentElement.scrollHeight,w:document.documentElement.scrollWidth,art:r(a),pic:r(e),name:r(a.querySelector("span")),call:!!a.closest(".call186")}})())`));
          if (k === 'after' && (id === 'okafor' || id === 'boone')) await shot('barrio_' + (id === 'boone' ? 'emily' : 'baye') + (ts ? '_' + ts : ''));
        }
      }
      await ev('document.body.classList.remove("ts1","ts2");1');
      if (k === 'after') {
        q.far = JSON.parse(await ev('JSON.stringify((()=>{const n=NPCS.find(x=>x.id==="okafor");return {here:npcHere(n),x:n.x}})())'));
        await ev('FX.map();FX.vida("okafor");1'); await sleep(200); q.vida = await ev('(()=>{const e=document.querySelector("#hzr .vida-portrait canvas.arte-portrait");return !!e&&e.dataset.npc==="okafor"&&!!e.closest(".call186")})()'); await shot('vida_baye');
        /* a screen that waits because the stick is moving */
        await ev('FX.map();HZ164f.Q.length=0;1'); await sleep(1800); await ev('__gp.axes=[0,.6,0,0];1'); await sleep(250); await ev('FX.keep("camino");1'); await ev('HZCasa.debug.openChat("bell");1');
        q.soon = JSON.parse(await ev('JSON.stringify({on:FX.on(),busy:HZlayer186.busy()})')); await ev('__gp.axes=[0,0,0,0];1'); q.opens = await until('FX.on()', 3500); await sleep(3000); q.stays = await ev('FX.on()');
        await ev('FX.map();1'); q.clear = await until('!HZlayer186.busy()', 500);
      }
      q.exc = C.exc.slice();
    }
    const a = R.after, b = R.before, S = SCREENS.map(x => x[0]);
    console.log('\n1 portraits'); const ids = Object.keys(a.lay).filter(x => !/ts[12]$/.test(x));
    check('before: ' + ids.length + ' people, all with the old picture', ids.length >= 10 && ids.every(x => b.lay[x].tag === 'IMG'), ids);
    check('after: all with the painted portrait', Object.values(a.lay).every(x => x.tag === 'CANVAS' && x.same === true), Object.keys(a.lay).filter(x => a.lay[x].same !== true));
    const box = Object.keys(a.lay).filter(x => { const l = a.lay[x], o = b.lay[x]; return l.h > Math.max(800, o.h) || l.w > 1280 || Math.abs(l.art[3] - o.art[3]) > 12 || l.pic[1] < l.art[1] || (l.call && l.pic[1] < l.art[1] + 34) || l.pic[1] + l.pic[3] > l.name[1] + 7 });
    check('the screens are as tall as before; picture inside its panel, above the name, at three text sizes', !box.length, box.map(x => [x, a.lay[x], b.lay[x]]));
    check('Baye: phone frame in Barrio and Vida, not on the map', a.lay.okafor.call && a.vida === true && a.far.here === false && a.far.x < 0, a.far);
    console.log('2a kept dialogues');
    check('before: the kept dialogue closes ' + S.join(', '), S.every(n => b.held[n].kept === 1 && b.held[n].was && !b.held[n].open), b.held);
    check('after: every screen stays open, no box over it', S.every(n => a.held[n].kept === 1 && a.held[n].was && a.held[n].open && !a.held[n].box), a.held);
    check('after: the dialogue comes on the map afterwards and can be read to its end', S.every(n => a.held[n].then && a.held[n].cb === 1), a.held);
    check('on the map a kept dialogue still appears, before and after', b.map && a.map, [b.map, a.map]);
    check('a screen that waits for the stick counts as opening, opens and stays', !a.soon.on && a.soon.busy && a.opens && a.stays && a.clear, [a.soon, a.opens, a.stays, a.clear]);
    console.log('2b start-up');
    check('before: a conversation in the first second is closed (end of the welcome / start-up code)', b.on0 && b.asked && !b.first && !b.second, [b.on0, b.first, b.asked, b.second]);
    check('after: both conversations stay open', a.on0 && a.asked && a.first && a.second, [a.on0, a.first, a.asked, a.second]);
    check('after: the first step follows once back on the map, both times', a.back1 && a.back2, [a.back1, a.back2]);
    check('a new save left alone gets its first step as before', a.plain.asked === 1 && !!a.plain.to && a.plain.to === b.plain.to && a.plain.mode === b.plain.mode, [b.plain, a.plain]);
    check('no new page errors', a.exc.length <= b.exc.length, a.exc);
  } catch (e) { check('run', false, e.stack) } finally { C.close(); if (own) try { fs.unlinkSync(after) } catch (_) { } }
  console.log(`\narteFix_test: ${ok.length} ok, ${fail.length} fail`); setTimeout(() => process.exit(fail.length ? 1 : 0), 5000);
})();
