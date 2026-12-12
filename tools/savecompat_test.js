/* savecompat_test (s138 Phase 0.3): old and odd saves must load, render and reach the map with zero errors.
   Usage: node tools/savecompat_test.js [page.html] [--baseline] [--each]
     page         default cur/emp.html (built, with fx150safe). --baseline = a page WITHOUT fx150safe (shows what the shallow loader breaks).
     --each       also one seed per top-level key (that key emptied), about 4 s each; the default run does the named seeds and the all-keys-emptied seed.
   Seeds (each written into localStorage.horizonteSprint1 before the page's scripts run, in a fresh headless Edge profile; never a real save):
     the plan's list: {} | {xp:99999} | old keys only | {p122:{}} | {p122:{pl:{}}} | {hp:"36"}
     shapes by release, derived from the page's own fresh save so the test follows the build:
       pre-s132 = a full save minus what s132 added (s132, s132shop, s132pets, s133, s134, garage, nav, lessMotion147, err150)
       pre-s134 = minus what s134 and later added;  s137 = the full save as it is now
     emptied   = every top-level object in the full save replaced by {} and every array by []   (the nested-defaults case)
     broken    = text that is not JSON; a JSON array; the string "5"   (must start a fresh game; the raw text is kept as .bad)
   A seed passes when: the page becomes ready, no uncaught exception, no console error, HZerr150.n is 0, the menu, Backup, Tienda, mascotas, equipo, mejoras
   and the map open, mode is "world" afterwards, xp/hp/cash/pos are finite, and no visible text says undefined or NaN. */
const path = require('path'), fs = require('fs'), { launch, sleep } = require('./cdp150.js');
const args = process.argv.slice(2), file = path.resolve(args.find(a => !a.startsWith('--')) || path.join(__dirname, '../cur/emp.html'));
const baseline = args.includes('--baseline'), each = args.includes('--each');
const K = 'horizonteSprint1';
const READY = baseline ? undefined : '!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ150)';
const EXER = `(async()=>{const R={},sl=ms=>new Promise(r=>setTimeout(r,ms));const t=(n,f)=>{try{f()}catch(e){R[n]=String(e&&e.message||e)}};
 await sl(1200);t('toWorld0',()=>toWorld());await sl(500);
 t('menu',()=>openScreen(renderMenu));await sl(400);t('backup',()=>openScreen(renderBackup));await sl(300);
 t('shop',()=>HZshop132.open());await sl(300);t('pets',()=>HZpets132.open());await sl(300);t('gear',()=>HZgear134.open());await sl(300);
 t('mejoras',()=>HZup133.openMana&&HZup133.openMana());await sl(300);t('toWorld1',()=>toWorld());await sl(900);
 R.mode=mode;R.fin=['xp','hp','cash'].filter(k=>st[k]!=null&&!Number.isFinite(+st[k]));if(!st.pos||!Number.isFinite(st.pos.x)||!Number.isFinite(st.pos.y))R.fin.push('pos');
 R.bad=(document.body.innerText.match(/.{0,30}\\b(undefined|NaN)\\b.{0,30}/)||[''])[0];R.errs=window.HZerr150?HZerr150.n:null;R.frame=performance.now()-(window.HZrlT||0)<1500;R.dbg=JSON.stringify({age:Math.round(performance.now()-(window.HZrlT||0)),rl:window.HZrl,wh:document.getElementById('world').hidden,hid:document.hidden,sc:typeof SC!=='undefined'?SC:-1});return R})()`;
const top = o => Object.fromEntries(Object.entries(o));
(async () => {
  const C = await launch(9352), out = [], bad = [];
  const T0 = Date.now();
  try {
    /* base: the page's own fresh save after the new-system screens have been opened once, so every section has written its state */
    await C.load(file, {}, { ready: READY }); await sleep(1500);
    await C.ev(`(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));for(const f of [()=>HZshop132.open(),()=>HZpets132.open(),()=>HZgear134.open(),()=>HZup133.openMana&&HZup133.openMana()]){try{f()}catch(e){}await sl(250)}try{toWorld()}catch(e){}save();return 1})()`);
    const full = JSON.parse(await C.ev('JSON.stringify(st)'));
    const cold = C.loadMs;
    const drop = (o, ks) => { const c = JSON.parse(JSON.stringify(o)); ks.forEach(k => delete c[k]); return c };
    const S134 = ['s134', 'garage', 'ruperto', 'nav', 'lessMotion147', 'err150'], S132 = ['s132', 's132shop', 's132pets', 's133'].concat(S134);
    const emptied = {}; for (const k in full) { const v = full[k]; emptied[k] = Array.isArray(v) ? [] : (v && typeof v === 'object') ? {} : v }
    const old = {}; ['xp', 'stars', 'seen', 'items', 'pos', 'best', 'seq', 'day', 'streak', 'sjt', 'cash'].forEach(k => { if (full[k] !== undefined) old[k] = full[k] }); old.xp = 1200;
    const seeds = [
      ['empty object {}', '{}'], ['{xp:99999}', '{"xp":99999}'], ['old keys only (items,pos,best,seq,day,streak,sjt)', JSON.stringify(old)],
      ['{p122:{}}', '{"p122":{}}'], ['{p122:{pl:{}}}', '{"p122":{"pl":{}}}'], ['{hp:"36"}', '{"hp":"36"}'],
      ['pre-s132 shape', JSON.stringify(drop(full, S132))], ['pre-s134 shape', JSON.stringify(drop(full, S134))], ['s137 shape (full)', JSON.stringify(full)],
      ['every top-level object emptied', JSON.stringify(emptied)], ['nested emptied one level down', JSON.stringify(Object.fromEntries(Object.entries(full).map(([k, v]) => [k, (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, (b && typeof b === 'object') ? (Array.isArray(b) ? [] : {}) : b])) : v])))],
      ['broken: not JSON', '{broken'], ['broken: JSON array', '[1,2]'], ['broken: the string "5"', '"5"']
    ];
    if (each) for (const k of Object.keys(full)) if (full[k] && typeof full[k] === 'object') seeds.push(['only ' + k + ' emptied', JSON.stringify(Object.assign({}, full, { [k]: Array.isArray(full[k]) ? [] : {} }))]);
    for (const [name, text] of seeds) {
      let r, ok = true, why = [];
      try {
        await C.load(file, { [K]: text }, { ready: READY });
        r = await C.ev(EXER);
      } catch (e) { r = null; ok = false; why.push('load: ' + e.message) }
      if (r && typeof r === 'string') { ok = false; why.push(r) }
      else if (r) {
        const ex = Object.entries(r).filter(([k, v]) => !/^(mode|fin|bad|errs|frame|dbg)$/.test(k)).map(([k, v]) => k + '=' + v);
        if (ex.length) { ok = false; why.push('threw ' + ex.join('; ')) }
        if (r.mode !== 'world') { ok = false; why.push('mode ' + r.mode) }
        if (r.fin && r.fin.length) { ok = false; why.push('not finite: ' + r.fin) }
        if (r.bad) { ok = false; why.push('text: ' + r.bad) }
        if (r.errs) { ok = false; why.push('HZerr150.n=' + r.errs) }
        if (!r.frame) { ok = false; why.push('map not drawing '+r.dbg) }
      }
      if (C.exc.length) { ok = false; why.push('exceptions: ' + C.exc.slice(0, 2).join(' | ')) }
      if (C.cons.length) { ok = false; why.push('console.error: ' + C.cons.slice(0, 2).join(' | ')) }
      const broken = /^broken/.test(name);
      if (broken && !baseline) { const bad = await C.ev('localStorage.getItem("' + K + '.bad")'); if (bad !== text) { ok = false; why.push('.bad copy missing or different') } }
      (ok ? out : bad).push(name + (why.length ? ' -> ' + why.join(' / ') : ''));
      console.log((ok ? '  ok   ' : '  FAIL ') + name + (why.length ? ' -> ' + why.join(' / ') : ''));
    }
    console.log('cold load of the page: ' + cold + ' ms (first launch, fresh profile)');
  } catch (e) { bad.push('harness: ' + e.stack) } finally { C.close() }
  console.log(bad.length ? 'SAVECOMPAT FAILED: ' + bad.length + ' of ' + (out.length + bad.length) + ' seeds' : 'SAVECOMPAT OK: ' + out.length + ' seeds, ' + ((Date.now() - T0) / 1000).toFixed(0) + ' s');
  process.exit(bad.length ? 1 : 0);
})();
