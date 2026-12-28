/* arteMenu_test: the page before the step and the page after it, in headless Edge (throwaway profile, fake pad).
   Usage: node tools/arte/arteMenu_test.js [page before the step] [port]   (default out/arte_t3.html, 9451). SHOTS=<dir> writes screenshots.
   READY=<page> uses a page that has the step already; otherwise out/arte_menu_t.html is built and deleted again. QUICK=1 runs only parts 8 to 10 */
const fs = require('fs'), path = require('path'), M = require('./arteMenu.js');
const ROOT = path.dirname(path.dirname(__dirname)), { launch, sleep } = require(path.join(ROOT, 'tools/cdp150.js'));
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const LIB = `window.MT={
 vis:e=>!!(e&&e.getClientRects().length&&e.checkVisibility()),
 wait:ms=>new Promise(r=>setTimeout(r,ms)),
 map(){try{HZCasa.exitForRoute()}catch(_){}autoWalk=false;held=null;dlgOpen=false;document.getElementById("dlg").hidden=true;toWorld()},
 pane(){const p=document.querySelector("#m164>.p164.on"),b=[...document.querySelectorAll("#view .hz157bar")].filter(MT.vis),o=[...document.querySelectorAll("#view button")].filter(e=>MT.vis(e)&&!e.closest(".hz157bar,.ph164")&&e.id!=="hzr-menu");
  const low=[...document.querySelectorAll("#view button,#view .item")].filter(MT.vis).reduce((m,e)=>Math.max(m,e.getBoundingClientRect().bottom),0),f=document.activeElement;
  return {p:p&&p.dataset.p,bars:b.map(e=>e.querySelector(".hz157l b").textContent),rows:o.map(e=>e.id||e.textContent.trim().slice(0,20)),h:document.documentElement.scrollHeight,low:Math.round(low),ver:[...document.querySelectorAll("#view .item")].some(e=>MT.vis(e)&&/Versi[oó]n/.test(e.textContent)),f:f&&f.id,story:MT.vis(document.getElementById("hzr-menu"))}},
 heads(){return [...document.querySelectorAll("#view h1,#view h2,#view h3,#view .pix,#view .hz157l b,#dlgWho")].filter(MT.vis).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {t:e.textContent.trim().slice(0,30),pix:/^"?(Pixelify|Press)/.test(c.fontFamily),out:r.right>innerWidth+1||r.left<-1||(c.display!=="inline"&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+2)}})},
 sure(b){__pb[b].pressed=true;__pb[b].value=1},off(b){__pb[b].pressed=false;__pb[b].value=0},
 async tap(b){MT.sure(b);await MT.wait(45);MT.off(b);await MT.wait(45)},
 cur(){const f=document.querySelectorAll("#hzr .hzr-focus");return f.length===1?f[0].dataset.hzr:f.length+" rings"},
 at(k){document.querySelectorAll(".hzr-focus").forEach(e=>e.classList.remove("hzr-focus"));HZBarrioRebuild.focus(k)},
 async graph(){const L=[...document.querySelectorAll("#hzr button:not([disabled])")].filter(MT.vis).map(b=>b.dataset.hzr),first=MT.cur(),g={};
  for(const k of L){g[k]=[];for(const b of [12,13,14,15]){MT.at(k);await MT.tap(b);g[k].push(MT.cur())}}
  const far={[first]:0},q=[first];while(q.length){const k=q.shift();for(const n of g[k]||[])if(!(n in far)&&g[n]){far[n]=far[k]+1;q.push(n)}}
  return {n:L.length,first,miss:L.filter(k=>!(k in far)),far:Math.max(...Object.values(far)),g}},
 badge(){const c=[...document.querySelectorAll(".hz-chip")].find(e=>MT.vis(e)&&e.textContent.trim()==="A"),f=document.querySelector("#hzr .hzr-focus");if(!f)return "no ring";if(!c)return "none";const a=c.getBoundingClientRect(),b=f.getBoundingClientRect();return Math.abs(a.left+a.width*.62-b.left)<3&&Math.abs(a.top+a.height*.62-b.top)<3?"on the ring":"elsewhere"},
 old:(f)=>{HZVida.debug.S().enabled=false;const s=st.barrioRebuild;s.enabled=true;s.ch=0;s.step=0;s.pending=false;talkTo(NPCS.find(n=>n.id==="boone"))},
 cafe(){const s=HZVida.debug.S();s.enabled=true;s.activity=null;HZVida.debug.startCafe();s.activity.tray.push("tinto");HZVida.debug.startCafe()}
};1`;
const READY = 'document.readyState==="complete"&&!!(window.HZArte&&window.HZCasa&&window.HZ81ok)&&!HZArte.missing().length';
const LAYERS = [['café', 'MT.cafe()'], ['market', 'HZVida.debug.S().activity=null;HZVida.debug.startMarket()'], ['recipes', 'HZCasa.debug.cooking()'], ['chat', 'HZCasa.debug.openChat("bell")'], ['menu', 'HZAlma.home()'], ['Vida settings', 'HZVida.settings()'], ['Barrio scene', 'MT.old()']];
const OLD = [['backup', 'openScreen(renderBackup)'], ['orders', 'openScreen(renderOrders)'], ['campaign', 'HZcampana124()'], ['ladder', 'HZescalera()'], ['parche', 'HZparcheHub()'], ['shop', 'HZshop132.open()'], ['pets', 'HZpets132.open()'], ['route', 'HZruta()'], ['welcome', 'HZPLACE()'], ['progress', 'HZprog()'], ['life', 'HZlife("fam")'], ['caza', 'HZcaza()']];
/* 8 switches, 9 delete boxes and Vida text, 10 first focus and the secret card */
const NEW = `Object.assign(MT,{
 act(){const a=document.activeElement,h=document.querySelector("#m164 .p164.on .b164")?.__hz157;return {id:a&&a.id,seen:MT.vis(a),pf:(document.querySelector(".hz-pf")||{}).id||"",page:h?h.page:-1,at:h?h.pageOf(a):-1}},
 read(){const R=document.getElementById("hzr");if(!R)return null;const t=[...R.querySelectorAll("*")].filter(e=>MT.vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()));const own=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data.trim()).join(" ").trim();
  const EN=/\\b(the|order|remove|select|confirm|back|next|customer|reward|keep|exploring|fill|within|budget|ready|serve|listen|happy|damage|current|progress|checkpoint|journal|basket)\\b/i;
  return {h:Math.round(Math.max(document.documentElement.scrollHeight,R.getBoundingClientRect().bottom+scrollY)),small:t.filter(e=>parseFloat(getComputedStyle(e).fontSize)<12).map(own),wide:t.filter(e=>e.getBoundingClientRect().right>innerWidth+1||(getComputedStyle(e).display!=="inline"&&e.clientWidth&&e.scrollWidth>e.clientWidth+2)).map(own),
   bare:t.filter(e=>EN.test(own(e))&&!e.closest("small,[lang=en],.vida-hint,.vida-en")&&!/Escuchar · Listen$/.test(own(e))).map(own),en:[...R.querySelectorAll(".en186,.vida-btn small")].filter(MT.vis).map(e=>e.textContent),ring:MT.cur(),txt:R.textContent}},
 pic(sel,k){const i=document.querySelector(sel);return !!i&&i.getAttribute("src")===PIXART[k]},
 box(){const b=document.getElementById("hzReset");if(!b)return null;const g=q=>{const e=b.querySelector(q),c=e.cloneNode(true),m=c.querySelector("small");const en=m?m.textContent:"";m&&m.remove();return [c.textContent.trim(),en,m?parseFloat(getComputedStyle(e.querySelector("small")).fontSize):0]};return {t:g("h2"),p:g(".win>div"),no:g("#rsNo"),yes:g("#rsYes"),f:document.activeElement.id,h:Math.round(b.querySelector(".win").getBoundingClientRect().bottom)}}
});1`;
async function parts(C, { ev, js, shot, size, page }) {
  await C.load(page, {}, { ready: READY }); await ev(LIB); await ev(NEW); await sleep(600); await ev('st.prog.asked=1;st.prog.placed=1;st.cash=500;save();toWorld();1'); await sleep(1500);
  console.log('\n8 switches in Ajustes');
  /* RB to the page that holds it, then down (volume and on/off sit side by side) */
  const to = async id => { for (let i = 0; i < 9; i++) await C.press(4); for (let i = 0; i < 9 && !(await ev('MT.vis(document.getElementById("' + id + '"))')); i++) { await C.press(5); await sleep(120) } for (let i = 0; i < 14; i++) { const a = await ev('document.activeElement.id'); if (a === id) break; await C.press(a === 'musOn' ? 14 : a === 'musVol' ? 15 : 13) } };
  const state = '({snd:st.sound,on:st.music,vol:st.musicVol,ts:st.textSize})', val = { snd: 'snd', musOn: 'on', musVol: 'vol', tsBtn: 'ts' };
  for (const ts of [0, 1, 2]) for (const id of Object.keys(val)) {
    await ev('st.textSize=' + ts + ';document.body.classList.remove("ts1","ts2");' + (ts ? 'document.body.classList.add("ts' + ts + '");' : '') + 'MT.map();HZAlma.oldPane("aj");1'); await sleep(1500);
    await to(id);
    const seen = [(await js(state))[val[id]]], at = []; for (let i = 0; i < 4; i++) { await C.press(0); await sleep(i < 2 ? 260 : 1500); at.push(await js('MT.act()')); seen.push((await js(state))[val[id]]) }
    if (id === 'musVol' && !ts) await shot('volume'); if (id === 'tsBtn' && !ts) await shot('text_size');
    check(id + ' at size ' + ts + ': four presses of A, four changes, ring on the same button on its page', seen.slice(1).every((v, i) => v !== seen[i]) && at.every(a => a.id === id && a.seen && a.page === a.at && (!a.pf || a.pf === id)), { seen, at });
  }
  await ev('st.textSize=0;st.sound=true;1'); await size('');
  /* the player goes on after a switch: the ring is not pulled back */
  await ev('MT.map();HZAlma.oldPane("aj");1'); await sleep(1500); await to('musVol'); await C.press(0); await sleep(200); await C.press(13); const next = await ev('document.activeElement.outerHTML.slice(0,80)'); await sleep(1300);
  check('moving on straight after a press is not undone', next === await ev('document.activeElement.outerHTML.slice(0,80)') && !/musVol/.test(next), next);
  console.log('9 Vida text, 10 first focus');
  const seenV = {}, V = async (n, x, all) => { for (const ts of all === false ? [''] : ['', 'ts1', 'ts2']) { await size(ts); await ev('(async()=>{' + x + ';1})()'); await sleep(350); seenV[n + (ts && ' ' + ts)] = await js('MT.read()'); await shot('vida_' + n.replace(/\W+/g, '_') + (ts && '_' + ts)) } await size('') };
  const hit = k => 'document.querySelector(\'#hzr [data-hzr="' + k + '"]\').click();', cafe = 'MT.map();HZVida.debug.S().enabled=true;HZVida.debug.S().step=1;HZVida.debug.S().side=null;HZVida.debug.S().activity=null;HZVida.debug.startCafe();await MT.wait(200);';
  await V('cafe', cafe); const cafePic = await ev('MT.pic("#hzr .vida-scene-art img","bg_cafe")');
  await V('cafe tray', cafe + hit('item-tinto') + hit('item-arepa')); await V('cafe hint', cafe + hit('item-tinto') + hit('hint')); await V('cafe right', cafe + hit('item-tinto') + hit('item-arepa') + hit('serve')); await V('cafe wrong', cafe + hit('item-pan') + hit('serve'));
  /* the whole job by pad: the ring starts on the first product for each customer */
  await ev('(async()=>{' + cafe + '})()'); const starts = [], ends = []; for (let o = 0; o < 3; o++) { starts.push(await ev('MT.cur()')); await C.press(0); await ev('MT.at("serve");1'); await C.press(0); await sleep(120); ends.push(await ev('MT.cur()')); await C.press(0); await sleep(250) }
  check('café: every customer starts on the first product, then the ring is on the next customer', starts.every(x => x === 'item-tinto') && ends.every(x => x === 'next'), { starts, ends });
  await ev('(async()=>{' + cafe + '})()'); await sleep(900); const held = [await ev('MT.cur()')]; for (const b of [0, 0, 3, 3, 2]) { await C.press(b); await sleep(250); held.push(await ev('MT.cur()')) }
  check('café: A twice, Y twice and X leave the ring on the product', held.every(x => x === 'item-tinto') && await ev('HZVida.debug.S().activity.tray.length') === 2, held);
  await ev('(async()=>{' + cafe + hit('item-pan') + hit('serve') + 'for(let i=0;i<2;i++){' + hit('next') + hit('item-pan') + hit('serve') + '}' + hit('next') + '})()'); await sleep(300);
  await V('cafe reward', '', false); check('the café and its reward show the café', cafePic && await ev('MT.pic("#hzr .vida-result-art img","bg_cafe")'), cafePic);
  const market = 'MT.map();HZVida.debug.S().step=4;HZVida.debug.S().activity=null;HZVida.debug.startMarket();await MT.wait(200);';
  await V('market', market); await V('market ready', market + hit('buy-vela') + hit('buy-vela') + hit('buy-cuerda') + hit('polite')); await V('market hint', market + hit('hint'), false);
  const rings = Object.keys(seenV).filter(n => /^(cafe|market)/.test(n)).map(n => [n, seenV[n].ring]), want = n => /right|wrong/.test(n) ? 'next' : /reward/.test(n) ? 'world' : /market/.test(n) ? 'buy-vela' : 'item-tinto';
  check('café and market: the ring is on the first product at every size, on the gold button when there is one', rings.every(([n, x]) => x === want(n)), rings.filter(([n, x]) => x !== want(n)));
  await V('no damage', 'MT.map();HZVida.debug.S().step=7;HZVida.debug.S().activity=null;HZVida.debug.startFight();const b=HZVida.debug.S().activity;b.intent="open";b.planned=b.turn;' + hit('strike'));
  await V('reward', 'MT.map();HZVida.debug.S().activity=null;HZVida.debug.S().step=0;HZVida.talkInside("boone");await MT.wait(150);' + hit('choice0')); check('another reward shows Cartagena, not the mountains', await ev('MT.pic("#hzr .vida-result-art img","bg_casa_menu")'));
  await V('saves', 'MT.map();HZVida.debug.autoSnapshot();HZVida.settings();await MT.wait(150);' + hit('backup')); await V('restore', hit('restore0'), false); await V('settings', 'MT.map();HZVida.settings()', false);
  const N = Object.keys(seenV), bad = k => N.filter(n => !seenV[n] || seenV[n][k].length).map(n => [n, seenV[n] && seenV[n][k]]);
  check('no English without Spanish on ' + N.length + ' Vida screens', !bad('bare').length, bad('bare')); check('no text under 12 px', !bad('small').length, bad('small')); check('nothing too wide', !bad('wide').length, bad('wide'));
  check('nothing past 800 px', N.every(n => seenV[n].h <= 800), N.map(n => [n, seenV[n].h]).filter(x => x[1] > 760));
  const has = (n, ...a) => a.every(x => seenV[n].en.includes(x)); check('the English is there, small', has('cafe', 'Serve order', 'Remove last', 'Select items', 'Back') && has('cafe right', 'Next customer', 'Happy customer') && has('cafe reward', 'Keep exploring', 'Reward') && has('market', 'Fill the requested quantities within budget.') && has('no damage', 'No damage taken'), seenV['no damage'].en);
  await ev('HZBarrioRebuild.state();st.barrioRebuild.assist="spanish";1'); await V('immersion', cafe + hit('item-tinto'), false); check('immersion stays Spanish only', !seenV.immersion.en.length && !/Listen|Serve/.test(seenV.immersion.txt), seenV.immersion.en); await ev('st.barrioRebuild.assist="context";1');
  const line = await ev('(async()=>{' + cafe + 'return HZvoz.can(document.querySelector("#hzr .vida-line").textContent,"Andrés")+" "+!!document.querySelector("#hzr [data-hzr=listen]")})()'); check('an order keeps its voice and its Escuchar button', line === 'true true' || line === 'false false', line);
  const mute = await ev('(async()=>{const was=st.prog.voice;st.prog.voice=false;' + cafe + 'const t=document.querySelector("#hzr footer").textContent;st.prog.voice=was;return t+" "+!!document.querySelector("#hzr [data-hzr=listen]")})()'); check('without a voice the LB hint and Escuchar go away whole', !/LB|Escuchar|Listen/.test(mute) && mute.endsWith('false'), mute);
  const plaza = await js('(async()=>{const o=[];for(const f of [()=>HZAlma.show("settings"),()=>HZAlma.show("controls"),()=>{HZVida.debug.S().step=9;HZVida.open()},()=>{HZVida.debug.S().enabled=false;st.barrioRebuild.enabled=true;st.barrioRebuild.ch=99;HZBarrioRebuild.open()}]){MT.map();try{f()}catch(e){o.push(String(e));continue}await MT.wait(300);const h=document.getElementById("view").innerHTML;o.push([h.includes(PIXART.bg_plaza),h.includes(PIXART.bg_casa_menu)])}st.barrioRebuild.ch=0;HZVida.debug.S().enabled=true;return o})()');
  check('no layer shows the plaza picture', plaza.every(x => x[0] === false && x[1]), plaza);
  /* the secret card */
  const card = await js('(async()=>{MT.map();const T=HZbarrio129_test;T.openSecret(T.SECB[0]);await MT.wait(1600);const b=document.querySelector("#b129ov [data-b129=next]");return {n:(b.textContent.match(/Continue/g)||[]).length,t:b.textContent,f:document.activeElement===b}})()'); await shot('secret'); check('the secret card says Continue once', card.n === 1 && /Seguir/.test(card.t), card); await C.press(0); await sleep(700);
  console.log('9 delete boxes');
  for (const ts of ['ts2', 'ts1', '']) { await size(ts); await ev('MT.map();HZAlma.oldPane("aj");1'); await sleep(1500); await to('delSave'); await C.press(0); await sleep(250); const one = await js('MT.box()'); await shot('delete_1' + (ts && '_' + ts)); await C.press(15); await C.press(0); await sleep(250); const two = await js('MT.box()'); await shot('delete_2' + (ts && '_' + ts));
    check('boxes ' + (ts || 'default') + ': Spanish with small English, Cancelar focused, in the page', [one, two].every(b => b.f === 'rsNo' && b.h <= 800 && [b.t, b.p, b.no, b.yes].every(x => x[0] && x[1] && x[2] >= 12 && x[2] <= 16)) && two.yes[0] === 'Borrar todo' && one.yes[0] === 'Sí, borrar', [one, two]);
    await C.press(0); await sleep(300); check('A on Cancelar closes the last box and keeps the save', await ev('!document.getElementById("hzReset")&&!!localStorage.getItem("horizonteSprint1")')) }
  check('no page errors', !C.exc.length, C.exc);
  await ev('st.cash=4321;save();1'); await sleep(300); await to('delSave'); await C.press(0); await sleep(250); await C.press(15); await C.press(0); await sleep(300); const second = await js('MT.box()'); await C.press(15); await C.press(0); await sleep(1500);
  for (let i = 0; i < 120; i++) { await sleep(500); try { if (await C.ev(READY) === true) break } catch (e) { } } check('by pad: yes, then Borrar todo, starts a new game', second && second.yes[0] === 'Borrar todo' && await C.ev('(st.cash||0)<4321') === true, second && second.f);
}
const PANES = ['hoy', 'mapa', 'pal', 'moch', 'alb', 'mas', 'aj', 'top'], NEED = ['snd', 'tsBtn', 'bkp', 'delSave'];
(async () => {
  const before = path.resolve(process.argv[2] || path.join(ROOT, 'out/arte_t3.html')), own = !process.env.READY, after = own ? path.join(ROOT, 'out/arte_menu_t.html') : path.resolve(process.env.READY);
  if (own) { const o = M.patch(fs.readFileSync(before, 'utf8')); let twice = ''; try { M.patch(o) } catch (e) { twice = e.message } check('refuses to apply twice', /already applied/.test(twice)); fs.writeFileSync(after, o) }
  const C = await launch(+process.argv[3] || 9451);
  const ev = async x => { const r = await C.ev(x); if (typeof r === 'string' && r.startsWith('ERR')) throw new Error(r + ' in ' + x.slice(0, 120)); return r };
  const js = async x => JSON.parse(await ev('(async()=>JSON.stringify(await (' + x + ')))()'));
  const shot = async n => { if (!process.env.SHOTS) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, 'menu3_' + n + '.png'), Buffer.from(r.result.data, 'base64')) };
  const size = ts => ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}1`);
  /* Menu, Ajustes, Sonido y pantalla: as a player, from the map */
  const go = async id => { for (let i = 0; i < 9 && await ev('MT.cur()') !== id; i++) await ev('MT.tap(13)'); await C.press(0); await sleep(150) };
  const audio = async () => { await ev('MT.map();1'); await sleep(200); await C.press(9); for (let i = 0; i < 20 && !(await ev('!!document.querySelector("#hzr.alma-shell .hzr-focus")')); i++) await sleep(60); await sleep(120); await go('settings'); await sleep(150); await go('audio') };
  /* every page through RB; what can be reached and pressed */
  const walk = async () => {
    const r = { ids: [], ver: false, pages: 0, tall: 0, bars: 1, blank: 0, reach: {} }; let last = '';
    for (let i = 0; i < 12; i++) {
      const s = await js('MT.pane()'), at = s.bars[0] || 'one'; if (i && at === last) break; last = at; r.pages++; r.ids.push(...s.rows); r.ver = r.ver || s.ver; r.tall = Math.max(r.tall, s.h, s.low); r.bars = Math.max(r.bars, s.bars.length); if (!s.rows.length) r.blank++;
      for (const n of s.rows.filter(x => NEED.includes(x))) { let k = 0; for (; k < 14 && await ev('(document.activeElement||{}).id') !== n; k++) await C.press(13); r.reach[n] = k < 14 && (await js('MT.pane()')).bars[0] === s.bars[0] }
      await C.press(5); await sleep(120)
    }
    for (let i = 0; i < r.pages; i++) await C.press(4); await sleep(150); r.home = /1\//.test((await js('MT.pane()')).bars[0] || ''); return r };
  const good = r => r.blank === 0 && r.bars === 1 && r.tall <= 800 && r.ver && r.home && NEED.every(n => r.reach[n]);
  const card = `(()=>{const b=[...document.querySelectorAll('#view img[alt="You"]')][0],w=b&&b.closest(".row,.win,.stack").parentElement;return b?{src:[...b.parentElement.querySelectorAll("img")].map(i=>i.getAttribute("src")).join("|"),t:[...b.parentElement.parentElement.querySelectorAll("div,span,b")].filter(e=>!e.children.length).map(e=>e.textContent.trim()).filter(Boolean).slice(0,5)}:null})()`;
  const R = {};
  try {
    if (process.env.QUICK) return void await parts(C, { ev, js, shot, size, page: after });
    for (const [k, page] of [['before', before], ['after', after]]) {
      const q = R[k] = { opens: [], pane: {}, layer: {}, old: {} }; console.log(k + ': ' + path.basename(page));
      await C.load(page, {}, { ready: READY }); await ev(LIB); for (let i = 0; i < 40 && !(await ev('!!document.querySelector(".pt171a")')); i++) await sleep(150); await sleep(300);
      q.open = await js(`(()=>{const i=document.querySelector(".pt171a");return {src:i.getAttribute("src").length,same:!!window.HZface186&&i.getAttribute("src")===HZface186.face("boone"),soft:getComputedStyle(i).imageRendering}})()`); await shot(k + '_opening');
      await ev('st.prog.asked=1;st.prog.placed=1;st.cash=500;save();toWorld();1'); await sleep(1500);
      /* 1 */
      for (let i = 0; i < 10; i++) { await audio(); await sleep(1700); const s = await js('MT.pane()'); q.opens.push([s.p, s.rows.length, s.bars.length]) }
      await shot(k + '_ajustes');
      if (k === 'after') {
        q.walk = {};
        for (const save of ['fresh', 'long']) {
          if (save === 'long') { /* the state of somebody who has opened everything and has weeks behind them */
            await ev(`(async()=>{for(const f of [()=>HZshop132.open(),()=>HZpets132.open(),()=>HZgear134.open(),()=>HZcampana124(),()=>HZVida.open(),()=>HZCasa.places()]){try{f()}catch(e){}await MT.wait(200)}toWorld();st.xp=24000;st.cash=9000;st.t60=1;st.hoy=Object.assign(st.hoy||{},{streak:21});for(const n of NPCS)st.fr[n.id]=Object.assign(st.fr[n.id]||{},{h:7});for(let i=0;i<300;i++)st.mem["q"+i]={h:9,t:Date.now()-i*36e5};save();return 1})()`);
            await sleep(500); const sv = await ev('JSON.stringify(st)'); await C.load(page, { horizonteSprint1: sv }, { ready: READY }); await ev(LIB); await sleep(1500); q.kept = await ev('st.cash>=9000&&st.xp>=24000') }
          for (const ts of ['', 'ts1', 'ts2']) {
            await size(ts); await audio(); await sleep(1700); q.walk[save + ts] = await walk(); await shot('ajustes_' + save + (ts ? '_' + ts : ''));
            await ev('MT.map();HZAlma.oldPane("top");1'); await sleep(900); await ev('document.querySelector("[data-pane164=mas]").focus();1'); await C.press(0); await sleep(1200); await C.press(1); await sleep(900);
            await C.press(14); await sleep(150); await C.press(0); await sleep(1500); q.walk[save + ts + ' from Más'] = await walk();
            for (const p of PANES) { await ev('MT.map();HZAlma.oldPane("' + p + '");1'); await sleep(1500); q.pane[p + '/' + save + ts] = await js('MT.pane()'); if (save === 'fresh') await shot('page_' + p + (ts ? '_' + ts : '')) }
          }
          await size('')
        }
        /* the text size changed on the page itself */
        await ev('MT.map();HZAlma.oldPane("aj");1'); await sleep(1500); for (let i = 0; i < 6 && await ev('(document.activeElement||{}).id') !== 'tsBtn'; i++) await C.press(13); await C.press(0); await sleep(1900); q.sized = Object.assign(await js('MT.pane()'), { ts: await ev('/\\bts[12]\\b/.test(document.body.className)') }); await size('');
      }
      /* the long fold on Más, opened */
      if (k === 'after') { q.fold = {}; for (const ts of ['', 'ts2']) { await size(ts); await ev('MT.map();HZAlma.oldPane("mas");1'); await sleep(1500); await ev('document.querySelector("#progFold>summary").click();1'); await sleep(2600); for (let i = 0; i < 10; i++) await C.press(4); let tall = 0, n = 0, last = '', ids = [];
        for (; n < 14; n++) { const s = await js('MT.pane()'); if (s.bars[0] === last) break; last = s.bars[0]; tall = Math.max(tall, s.h, s.low); ids.push(...s.rows); await C.press(5); await sleep(200) } q.fold['size ' + ts] = { n, tall, all: ['ptAgain', 'exTake', 'hrsStory', 'evGo'].every(x => ids.includes(x)) }; await shot('mas_fold' + (ts ? '_' + ts : '')); await ev('document.querySelector("#progFold").open=false;1') } await size('') }
      /* 2 */
      await ev('MT.map();HZAlma.oldPane("mas");1'); await sleep(1500);
      for (let i = 0; i < 6 && !(await js(card)); i++) { await C.press(5); await sleep(250) }
      for (let i = 0; i < 6 && !(await ev('MT.vis(document.querySelector(\'#view img[alt="You"]\'))')); i++) { await C.press(5); await sleep(250) }
      q.card = await js(card); await shot(k + '_mas_card');
      for (const [n, id] of [['Emily', 'boone'], ['Baye', 'okafor']]) { await ev(`MT.map();dialog([{who:"${n}",t:"Hola."}],()=>{});1`); await sleep(400); q['dlg' + id] = await js(`(()=>{const i=document.querySelector(".dlg-port");return {on:MT.vis(i),same:!!window.HZface186&&i.getAttribute("src")===HZface186.face("${id}"),soft:getComputedStyle(i).imageRendering}})()`); await shot(k + '_talk_' + n.toLowerCase()) }
      if (k === 'after') q.faces = await js(`(async()=>{const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s}),out={n:0,bad:[]};
        for(const key of Object.keys(PIXART).filter(x=>/^p_/.test(x))){const id=key.slice(2),c=document.createElement("canvas");c.width=c.height=240;c.dataset.flat="true";HZArte.portrait(c,id);out.n++;if(id!=="okafor"&&PIXART[key]!==c.toDataURL("image/webp",.92))out.bad.push(id)}
        const i=await load(PIXART.p_okafor),c=document.createElement("canvas");c.width=c.height=240;const g=c.getContext("2d");g.drawImage(i,0,0);const px=(x,y)=>[...g.getImageData(x,y,1,1).data];out.phone=[px(33,120),px(120,232),px(44,30)];return out})()`);
      /* 3, 4, 6 */
      await ev('MT.map();1'); await sleep(200); await C.press(14); await sleep(200);
      for (const [n, x] of LAYERS) { await ev('MT.map();' + x + ';1'); await sleep(500); for (let i = 0; i < 40 && await ev('MT.badge()') === 'no ring'; i++) await sleep(100); const l = q.layer[n] = { badge: await ev('MT.badge()') }; if (k === 'after' || n === 'café') Object.assign(l, await js('MT.graph()')); await ev('MT.at();1'); await sleep(200); await shot(k + '_layer_' + n.replace(/\W+/g, '_')) }
      q.art = await js(`(async()=>{const o=[];const seen=()=>[...document.querySelectorAll("#hzr img")].map(i=>i.getAttribute("src")).concat([...document.querySelectorAll("#hzr [style]")].map(e=>e.getAttribute("style")));
        for(const f of [()=>MT.old(),()=>{HZVida.debug.S().enabled=true;HZVida.debug.S().activity=null;HZVida.talkInside("boone")},()=>{HZAlma.home();HZAlma.show("adventure")}]){MT.map();f();await MT.wait(300);const a=seen();o.push([a.some(s=>s&&s.includes(PIXART.bg_street)),a.some(s=>s&&s.includes(PIXART.bg_casa_menu))])}return o})()`);
      /* 5 */
      for (const ts of ['', 'ts1', 'ts2']) { await size(ts); for (const [n, x] of OLD) { await ev('MT.map();try{' + x + '}catch(e){}1'); await sleep(k === 'after' ? 900 : 250); q.old[n + ts] = await js('MT.heads()'); if (k === 'after' && !ts) await shot('old_' + n) } } await size('');
      /* 7 */
      for (const one of [true, false]) q[one ? "toast" : "toast2"] = await js(`(async()=>{const one=${one};MT.map();document.querySelectorAll(".toast").forEach(e=>e.remove());await MT.wait(9000);if(one)toast("Word gets around: Andrés noticed, Paola -1 (jealous).");else{toast("Word gets around: Andrés noticed.");toast("Listo.")}for(let i=0;i<150;i++){await MT.wait(100);const e=[...document.querySelectorAll(".toast")].find(x=>/Andrés/.test(x.textContent));if(e){await MT.wait(350);const s=e.querySelector(".en154");return {es:e.firstChild.textContent,en:s?s.textContent:""}}}return null})()`); await shot(k + '_toast');
      q.exc = C.exc.slice();
    }
    const a = R.after, b = R.before, names = Object.keys(a.walk);
    console.log('\n1 Ajustes');
    check('before: opens blank or with two pagers', b.opens.filter(o => o[1] === 0).length >= 5, b.opens);
    check('after: 10 of 10 opens show rows and one pager', a.opens.every(o => o[0] === 'aj' && o[1] > 0 && o[2] === 1), a.opens);
    check('the played save was loaded', a.kept === true);
    for (const n of names) check(n + ': sound, text size, version, backup and delete reached by pad, nothing past 800', good(a.walk[n]), good(a.walk[n]) ? a.walk[n].pages + ' pages' : a.walk[n]);
    const off = Object.keys(a.pane).filter(n => { const s = a.pane[n]; return s.p !== n.split('/')[0] || !s.rows.length || s.bars.length > 1 || s.h > 800 || s.low > 800 || s.story !== (s.p === 'top') });
    check('every menu page (' + Object.keys(a.pane).length + '): rows, at most one pager, 800 px, story button on the first page only', !off.length, off.map(n => [n, a.pane[n]]));
    check('changing the text size on the page keeps it whole', a.sized.ts && a.sized.p === 'aj' && a.sized.rows.length > 0 && a.sized.bars.length === 1 && a.sized.h <= 800 && a.sized.low <= 800, a.sized);
    check('Más with its long fold open pages through all of it', Object.values(a.fold).every(x => x.all && x.tall <= 800), a.fold);
    console.log('2 faces');
    check('opening: old picture before, painted after', !b.open.same && a.open.same && a.open.soft === 'auto', [b.open, a.open]);
    check('talk box: Emily and Baye painted', a.dlgboone.on && a.dlgboone.same && a.dlgokafor.on && a.dlgokafor.same && a.dlgboone.soft === 'auto', [a.dlgboone, a.dlgokafor]);
    check('every old portrait (' + a.faces.n + ') is the art layer\'s own', a.faces.n > 20 && !a.faces.bad.length, a.faces.bad);
    check('Baye is drawn inside a phone', a.faces.phone[0].slice(0, 3).every(v => v < 40) && a.faces.phone[1].slice(0, 3).every(v => v < 40) && a.faces.phone[2][1] > 70, a.faces.phone);
    check('the photo card keeps its two photos', !!a.card && !!b.card && a.card.src === b.card.src && a.card.src.split('|').length === 2);
    check('its English line is English', !!a.card && a.card.t.includes('Cada respuesta te acerca a Cartagena.') && a.card.t.includes('Every answer gets you closer to Cartagena.') && a.card.t.includes('Emily and you'), a.card && a.card.t);
    console.log('3 badge');
    check('before: the A badge is not on the ring in a Barrio scene', b.layer['Barrio scene'].badge === 'elsewhere', b.layer['Barrio scene'].badge);
    check('after: on the ring wherever it is shown', ['Barrio scene', 'recipes', 'chat'].every(n => a.layer[n].badge === 'on the ring') && Object.values(a.layer).every(l => l.badge !== 'elsewhere' && l.badge !== 'no ring'), Object.keys(a.layer).map(n => [n, a.layer[n].badge]));
    console.log('4 focus');
    check('before: right of "Quitar último" jumps to the arepa', b.layer['café'].g.undo[3] === 'item-arepa', b.layer['café'].g.undo);
    const g = a.layer['café'].g;
    check('after: right to "Servir", left back; the grid moves by rows and columns', g.undo[3] === 'serve' && g.serve[2] === 'undo' && g['item-arepa'][1] === 'undo' && g['item-agua'][1] === 'serve' && g['item-pan'][1] === 'serve' && g['item-tinto'][3] === 'item-leche' && g['item-leche'][1] === 'item-agua', g);
    for (const n in a.layer) check(n + ': every button within 4 presses', !a.layer[n].miss.length && a.layer[n].far <= 4, [a.layer[n].n, a.layer[n].far, a.layer[n].miss]);
    const m = a.layer.menu.g; check('the menu goes up and down in order', m.resume[1] === 'adventure' && m.adventure[1] === 'character' && m.character[1] === 'practice' && m.practice[1] === 'settings' && m.settings[0] === 'practice', m);
    console.log('5 titles');
    check('before: pixel titles', Object.values(b.old).some(l => l.some(x => x.pix)));
    const pix = Object.keys(a.old).filter(n => a.old[n].some(x => x.pix)), out = Object.keys(a.old).filter(n => a.old[n].filter(x => x.out).length > b.old[n].filter(x => x.out).length);
    check('after: none on ' + Object.keys(a.old).length + ' screens, all with titles', !pix.length && Object.values(a.old).filter(l => l.length).length >= 30, pix);
    check('no title runs out of its place', !out.length, out.map(n => [n, a.old[n].filter(x => x.out)]));
    console.log('6 street, 7 toast');
    check('before: the mountain street; after: Cartagena', b.art.every(x => x[0]) && a.art.every(x => !x[0] && x[1]), [b.art, a.art]);
    check('toast in Spanish with English under it', !!a.toast && a.toast.es === 'Se regó la bola: Andrés se dio cuenta, a Paola le dieron celos (−1).' && a.toast.en === 'Word gets around: Andrés noticed, Paola -1 (jealous).', a.toast);
    check('merged with another note it keeps its English', !!a.toast2 && a.toast2.es.startsWith('Se regó la bola: Andrés se dio cuenta') && a.toast2.es.includes('Listo') && a.toast2.en.includes('Word gets around: Andrés noticed.'), a.toast2);
    check('no new page errors', a.exc.length <= b.exc.length, a.exc);
    await parts(C, { ev, js, shot, size, page: after });
  } catch (e) { check('run', false, e.stack) } finally { C.close(); if (own) try { fs.unlinkSync(after) } catch (_) { } finish() }
  function finish() { console.log(`\narteMenu_test: ${ok.length} ok, ${fail.length} fail`); setTimeout(() => process.exit(fail.length ? 1 : 0), 5000) }
})();
