/* A save with progress made in the previous release opens in the new one, keeps everything, and the new store works live with a pad.
   node tools/arte/upgrade64_test.js <previous.html> <new.html> [port]   SHOTS=folder for pictures */
const fs = require('fs'), path = require('path'), { launch, sleep } = require('../cdp150.js');
const [oldP, newP, port] = process.argv.slice(2), K = 'horizonteSprint1';
(async () => {
  const C = await launch(+port || 9467); let ok = 0, bad = 0;
  const chk = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'ok   ' : 'FAIL ') + n + (v ? '' : '  ' + String(JSON.stringify(x)).slice(0, 700))) };
  const J = async e => { const r = await C.ev('(async()=>JSON.stringify(await(' + e + ')))()'); try { return JSON.parse(r) } catch (_) { throw new Error(String(r) + ' <- ' + e.slice(0, 90)) } };
  const shot = async n => { if (!process.env.SHOTS) return; const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, n + '.png'), Buffer.from(s.result.data, 'base64')) };
  const fit = () => J(`(()=>{const e=document.querySelector('#hzr')||document.body,o=[...document.querySelectorAll('#hzr *')].filter(x=>/auto|scroll/.test(getComputedStyle(x).overflowY)&&x.scrollHeight>x.clientHeight+2).map(x=>x.className+':'+x.scrollHeight+'>'+x.clientHeight);const r=[...document.querySelectorAll('#hzr button')].map(b=>b.getBoundingClientRect()).filter(b=>b.width&&(b.bottom>801||b.right>1281)).length;return {page:document.documentElement.scrollHeight,scrollers:o,off:r}})()`);
  try {
    await C.load(oldP, {}); await sleep(4000);
    const seed = await C.ev(`(()=>{try{HZshop132.open()}catch(e){}st.xp=4200;st.cash=600;st.hp=30;st.seen=st.seen||{};st.seen.hola=3;HZCasa&&(st.casa&&(st.casa.inv.corn=9));try{HZVida.debug.S()}catch(e){}try{HZBarrioRebuild.state().ch=2}catch(e){}try{toWorld()}catch(e){}save();return localStorage.getItem('${K}')})()`);
    const before = JSON.parse(seed);
    chk('the previous release made a save with progress', before.xp === 4200 && before.cash === 600, before.xp);
    await C.load(newP, { [K]: seed }); await sleep(5000);
    const after = await J('st');
    const lost = Object.keys(before).filter(k => !(k in after)), changed = Object.keys(before).filter(k => k in after && JSON.stringify(before[k]) !== JSON.stringify(after[k]));
    chk('nothing in the save is dropped', !lost.length, lost); console.log('     changed on load: ' + (changed.join(', ') || 'none'));
    chk('level points, money, chapter and pantry kept', after.xp === 4200 && after.cash === 600 && (after.barrioRebuild || {}).ch === (before.barrioRebuild || {}).ch && JSON.stringify((after.casa || {}).inv) === JSON.stringify((before.casa || {}).inv), [after.xp, after.cash, after.barrioRebuild && after.barrioRebuild.ch]);
    await shot('u_map');
    const pics = await J(`Promise.all(['shopHoodie','shopFeria','shopPets','shopGear','shopPetWalk'].map(async k=>{const i=new Image();i.src=HZArteAssets[k].src;try{await i.decode()}catch(e){}return [k,i.naturalWidth]}))`);
    chk('all five new pictures load', pics.length === 5 && pics.every(p => p[1] > 0), pics);
    console.log('     store entry points: ' + JSON.stringify(await J('Object.keys(HZCasa)')));
    const open = await C.ev(`(()=>{const f=HZCasa.shop||HZCasa.openShop||HZCasa.store||(HZCasa.debug&&(HZCasa.debug.openShop||HZCasa.debug.shop));if(!f)return 'no entry';f();return 1})()`);
    chk('the store opens', open === 1, open); await sleep(1500);
    const tabs = await J(`[...document.querySelectorAll('#hzr .shop-tab')].map(b=>b.dataset.hzr)`); chk('five departments', tabs.length === 5, tabs);
    for (const t of tabs) { await C.ev(`document.querySelector('#hzr [data-hzr="${t}"]').click();1`); await sleep(900); await shot('u_' + t); const f = await fit(); chk(t + ' fits the screen', f.page <= 801 && !f.off && !f.scrollers.length, f) }
    await C.ev(`document.querySelector('#hzr [data-hzr="tab-fits"]').click();1`); await sleep(700); for (let i = 0; i < 5; i++) { await C.press(13); await sleep(250) }
    const low = await J(`(()=>{const e=document.activeElement,b=e.getBoundingClientRect();return [e.dataset.hzr,b.top,b.bottom,scrollY]})()`); chk('pad scrolls to the last wardrobe row and keeps it in view', low[1] >= 0 && low[2] <= 800 && low[3] > 0, low); await shot('u_low');
    await C.ev(`document.querySelector('#hzr [data-hzr="tab-pets"]').click();1`); await sleep(700);
    const btn = await J(`[...document.querySelectorAll('#hzr button')].map(b=>b.dataset.hzr+'|'+b.innerText.replace(/\\s+/g,' ').slice(0,40))`); console.log('     pets page buttons: ' + btn.join(' ; '));
    const A = async want => { for (let i = 0; i < 30; i++) { if (await C.ev(`(document.activeElement&&document.activeElement.dataset.hzr||'').match(${want})?1:0`)) { await C.press(0); await sleep(900); return true } await C.press(i >= 24 ? 14 : i % 7 === 6 ? 13 : 15); await sleep(120) } return false };
    chk('pad reaches Milo the cat', await A('/cat/'), await C.ev('document.activeElement.outerHTML.slice(0,200)')); await shot('u_detail');
    console.log('     detail buttons: ' + (await J(`[...document.querySelectorAll('#hzr button')].map(b=>b.dataset.hzr+'|'+b.innerText.replace(/\\s+/g,' ').slice(0,40))`)).join(' ; '));
    await A('/^buy$/'); chk('confirm starts on Cancel', await C.ev('document.activeElement.dataset.hzr') === 'no', await C.ev('document.activeElement.outerHTML.slice(0,160)')); await C.press(14); await sleep(250); await A('/^yes$/');
    const c = await J('({own:st.comercio.owned,cash:st.cash,saved:JSON.parse(localStorage.' + K + ').comercio.owned})');
    chk('bought with the pad for 70 pesos and saved', c.own.includes('cat') && c.cash === 530 && c.saved.includes('cat'), c); await shot('u_bought');
    const s2 = await C.ev(`localStorage.getItem('${K}')`); await C.load(newP, { [K]: s2 }); await sleep(4000);
    const d = await J('({own:HZShopCore.state(st).owned,cash:st.cash,xp:st.xp})'); chk('still owned after a restart', d.own.includes('cat') && d.cash === 530 && d.xp === 4200, d);
    chk('no page errors', !C.exc.length, C.exc); console.log('     console errors: ' + JSON.stringify(C.cons.slice(0, 5)));
    const s3 = await C.ev(`localStorage.getItem('${K}')`); await C.load(oldP, { [K]: s3 }); await sleep(3000);
    const e = await J('({cash:st.cash,xp:st.xp})'); chk('the previous release can still open that save', e.xp === 4200 && e.cash === 530, e);
  } catch (e) { bad++; console.log('FAIL run ' + e.message) } finally { C.close() }
  console.log('upgrade64_test: ' + ok + ' ok, ' + bad + ' fail'); setTimeout(() => process.exit(bad ? 1 : 0), 3000);
})();
