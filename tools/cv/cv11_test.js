/* cv11 on the real page.
   node tools/cv/cv11_test.js [page] [port]      SHOTS=folder for pictures
   The title is skipped under a headless browser, so every load that looks at it carries hz_title174d=1.
   Text size, the story switch and the screen under test are set by script; what is judged is done with the pad,
   the keyboard or the mouse.

   Assertion of tools/arte/arteMenu_test.js that this build changes on purpose:
     old  full menu, A on Más, B: back on the full menu, where left and A open its Ajustes ("from Más" walk)
     new  B on any older pane opens the pause menu; no row leads to the full menu */
const fs = require('fs'), path = require('path');
const { start, sleep, ROOT } = require('./t.js');
const A = 0, B = 1, MENU = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const FLAG = { hz_title174d: '1' };
const ALMA = { home: 'Menú', adventure: 'Aventura', practice: 'Practicar', settings: 'Ajustes', character: 'Personaje' };

const TITLE = `(()=>{const t=window.T174d,e=document.getElementById("title174d");if(!t||!e||!e.querySelector(".pr"))return {on:!!(t&&t.on),up:false,rows:[],text:[]};
const rows=[...e.querySelectorAll("[data-cv11]")],sel=rows.find(r=>r.classList.contains("on")),a=e.querySelector(".hzcv11-art"),q=e.querySelector(".hzcv11-ask");
let px=999;for(const n of e.querySelectorAll(".pr *")){if(![...n.childNodes].some(c=>c.nodeType===3&&c.nodeValue.trim()))continue;const c=getComputedStyle(n);if(c.visibility!=="hidden")px=Math.min(px,parseFloat(c.fontSize))}
const b=e.querySelector(".pr").getBoundingClientRect();
return {on:t.on,up:true,rows:rows.map(r=>r.dataset.cv11),text:rows.map(r=>r.querySelector("span").textContent),sel:sel?sel.dataset.cv11:"",ask:q?q.firstChild.textContent:"",art:!!a&&a.classList.contains("on")&&a.naturalWidth>0,px:px===999?0:px,inside:b.top>=0&&b.bottom<=800&&b.left>=0&&b.right<=1280&&b.height>0}})()`;
const TITLE_UP = '!!(window.T174d&&T174d.on&&T174d.ready&&document.querySelector("#title174d [data-cv11]"))';
const LOOK = `({mode,sig:HZcv11.sig(),focus:(document.querySelector("#hzr .hzr-focus")||{dataset:{}}).dataset.hzr||(document.activeElement&&document.activeElement.id)||""})`;
/* window.close and save in the order they are called; a save is marked when it was the quit that asked for it */
const SPY = `(()=>{if(window.__q)return 1;window.__q=[];window.close=()=>{__q.push("close")};const s0=save;save=function(){__q.push(/\\bquit\\b/.test(new Error().stack||"")?"quit save":"save");return s0.apply(this,arguments)};return 1})()`;
const QUIT = `({closes:__q.filter(x=>x==="close").length,saved:__q.indexOf("quit save")>=0&&__q.indexOf("quit save")<__q.indexOf("close")})`;
const SEEN = 'mode+"|"+HZcv11.sig()';
/* smallest text of a box as it reaches the glass: the text-size setting zooms the screen */
const GLASS = sel => `(()=>{const root=document.querySelector(${JSON.stringify(sel)});if(!root)return {px:0,where:"no ${sel}"};const z=parseFloat(getComputedStyle(document.body).getPropertyValue("--hzcv-z"))||1;let m=999,w="";const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
while(n=tw.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||!e.getClientRects().length)continue;const c=getComputedStyle(e);if(c.visibility==="hidden"||+c.opacity===0)continue;const f=parseFloat(c.fontSize)*z;if(f<m){m=f;w=(String(e.className).split(" ")[0]||e.tagName)+": "+n.nodeValue.trim().slice(0,24)}}return {px:m===999?0:Math.round(m*10)/10,where:w}})()`;
const GUIDE = `(()=>{const g=document.querySelector("#hzr .hzcv11-guide");if(!g)return null;const o={heads:[...g.querySelectorAll("h3")].map(h=>h.firstChild.textContent.trim()),rows:{}};
for(const s of g.querySelectorAll("section")){const h=s.querySelector("h3").firstChild.textContent.trim(),dt=[...s.querySelectorAll("dt")],dd=[...s.querySelectorAll("dd")];o.rows[h]=dt.map((d,i)=>[d.textContent.trim(),dd[i].firstChild.textContent.trim()])}
return o})()`;

(async () => {
  const T = await start('cv11', 9562), C = T.C, K = T.KEY;
  /* the page of this build alone is built and played only when no other page was asked for */
  const alone = !process.argv[2];
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(80) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  const map = async () => { for (let i = 0; i < 14; i++) { const s = await T.state(); if (s.dlg) await T.tap(A); else if (s.mode !== 'world') await T.ev('try{toWorld()}catch(e){}1'); else return true; await sleep(250) } return false };
  const title = () => T.J(TITLE), look = () => T.J(LOOK);
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);
  const has = id => T.J('HZcv.has(' + JSON.stringify(id) + ')');
  const key = async (k, code) => { for (const type of ['keyDown', 'keyUp']) await C.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: code }); await sleep(180) };
  const mouse = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await C.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await sleep(250) };
  const size = ts => T.ev('st.textSize=' + ts + ';document.body.classList.remove("ts1","ts2");' + (ts ? 'document.body.classList.add("ts' + ts + '");' : '') + '1');
  /* moves the pad focus towards a button by where the two are on screen; a press that goes nowhere turns to the other axis */
  const aim = async id => {
    const sel = '#hzr [data-hzr="' + id + '"]';
    let was = '', across = false; const went = [];
    for (let i = 0; i < 26; i++) {
      const d = await T.J(`(()=>{const a=document.querySelector("#hzr .hzr-focus")||document.activeElement,b=document.querySelector(${JSON.stringify(sel)});if(!b||b.disabled)return null;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();return {on:a===b,id:a.dataset.hzr||a.tagName,x:Math.round(q.left+q.width/2-p.left-p.width/2),y:Math.round(q.top+q.height/2-p.top-p.height/2)}})()`);
      if (!d) return false;
      if (d.on) return true;
      across = d.id === was ? !across : Math.abs(d.y) < 20;
      if (across && !d.x) across = false;
      was = d.id; went.push(d.id);
      await T.tap(across ? d.x > 0 ? RIGHT : LEFT : d.y > 0 ? DOWN : UP); await sleep(130);
    }
    T.note('aim ' + id + ' went ' + went.join(' '));
    return false;
  };
  const pick = async id => { const on = await aim(id); await T.tap(A); await sleep(1000); return on };
  /* the pause menu from the map, on one of its pages */
  const pause = async page => {
    await T.ev('try{toWorld()}catch(e){}1'); await sleep(350); await map();
    await T.tap(MENU); await until('HZcv11.sig()==="alma|Menú"', 4000); await sleep(250);
    if (page && page !== 'home') await pick(page);
  };
  /* a title that is up and ready */
  const boot = async (file, seed) => { await T.load(file, seed); return until(TITLE_UP, 20000) };
  /* holds a button on the title until the game is entered and for 0.8 s more: when the title let go, when it was gone,
     and whether the screen under it changed while the button stayed down */
  const enter = btn => T.J(`(async()=>{const el=document.getElementById("title174d"),nap=ms=>new Promise(r=>setTimeout(r,ms)),seen=()=>mode+"|"+HZcv11.sig()+"|"+(view.hidden?"":view.innerText.slice(0,200));
const before=seen(),t0=performance.now();__hold(${btn},1);let off=-1,gone=-1;while(performance.now()-t0<3000&&gone<0){await nap(8);if(off<0&&!T174d.on)off=Math.round(performance.now()-t0);if(!el.isConnected)gone=Math.round(performance.now()-t0)}
await nap(800);const held=seen();__hold(${btn},0);await nap(300);return {off,gone,same:before===held&&held===seen(),before:before.slice(0,70),held:held.slice(0,70)}})()`);

  let solo = '';
  try {
    /* ---- a save made in the previous release ---- */
    T.chk('the previous release reaches the map on a new save', await T.fresh(T.BASE));
    const oldSave = await T.saved();

    /* ---- the title on a new game ---- */
    T.chk('the title comes up ready', await boot(T.page, FLAG) >= 0);
    await T.ev(SPY);
    let t = await title();
    T.chk('new game: the title is a menu of three rows, Empezar first and chosen', t.on && t.rows.join() === 'play,settings,quit' && t.text.join() === 'Empezar,Ajustes,Salir' && t.sel === 'play', t);
    T.chk('its text is at least 15 px and inside the screen', t.px >= 15 && t.inside, t);
    T.chk('the painted town comes in over the drawn skyline', await until('(' + TITLE + ').art', 9000) >= 0, await title());
    await T.shot('cv11_title_new');
    const under0 = await T.J('({mode,text:view.hidden?"":view.innerText.slice(0,160)})');
    await T.stick(0, 1); await sleep(160); await T.stick(0, 0); await sleep(120);
    const s1 = (await title()).sel;
    await T.tap(DOWN); await sleep(120); const s2 = (await title()).sel;
    await T.tap(DOWN); await sleep(120); const s3 = (await title()).sel;
    T.chk('the stick moves down one row, the D-pad the next, and the list stops at Salir', s1 === 'settings' && s2 === 'quit' && s3 === 'quit', [s1, s2, s3]);
    await T.tap(A); await sleep(200); t = await title();
    T.chk('A on Salir asks once, with No chosen', t.on && t.ask === '¿Salir del juego?' && t.rows.join() === 'stay,leave' && t.sel === 'stay', t);
    await T.shot('cv11_title_ask');
    await T.tap(B); await sleep(200); t = await title();
    T.chk('B cancels and Salir is chosen again', t.on && !t.ask && t.rows.length === 3 && t.sel === 'quit', t);
    await T.tap(A); await sleep(150); await T.tap(A); await sleep(200); t = await title();
    T.chk('A on No cancels too', t.on && !t.ask && t.sel === 'quit', t);
    await T.tap(A); await sleep(150); await T.tap(DOWN); await sleep(150); await T.ev('__q.length=0;1'); await T.tap(A); await sleep(900);
    let q = await T.J(QUIT); t = await title();
    T.chk('A on Sí closes the game; a player who never started has nothing saved for them', q.closes === 1 && !q.saved, q);
    T.chk('where the window stays open the title says it can be closed, and a press brings the menu back', t.on && /cerrar esta ventana/.test(t.ask) && !t.rows.length, t);
    await T.tap(A); await sleep(200); t = await title();
    T.chk('the menu is back', t.on && t.rows.length === 3 && t.sel === 'play', t);

    await T.tap(DOWN); await sleep(150);
    await T.hold(A); const inAt = await until('!T174d.on&&HZcv11.sig()==="alma|Ajustes"', 3000); await sleep(800);
    let v = await look(); await T.release(A); await sleep(250);
    T.chk('Ajustes on the title lands on the settings page, and the held A presses nothing there', inAt >= 0 && v.sig === 'alma|Ajustes' && v.focus === 'vida-settings' && (await look()).sig === 'alma|Ajustes', { inAt, v });
    await T.tap(A); await sleep(900); v = await look();
    T.chk('that watch can fail: a new A press opens the row under the focus', v.sig === 'vida|Ajustes de Vida', v);
    await T.tap(B); await sleep(900); v = await look();
    T.chk('B there returns to the settings page', v.sig === 'alma|Ajustes' && v.focus === 'vida-settings', v);
    await T.tap(B); const again = await until(TITLE_UP, 4000); await sleep(300); t = await title();
    const under1 = await T.J('({mode,text:view.hidden?"":view.innerText.slice(0,160)})');
    T.chk('B on the settings returns to the title, on Ajustes, still a new game', again >= 0 && t.on && t.sel === 'settings' && t.text[0] === 'Empezar', t);
    T.chk('and the screen that was under the title is under it again', under1.mode === under0.mode && under1.text === under0.text && under0.text.length > 10, { under0, under1 });
    await T.tap(UP); await sleep(150);
    let e = await enter(A);
    T.chk('A on Empezar enters within 300 ms (let go ' + e.off + ' ms, gone ' + e.gone + ' ms) and the held A does nothing in the game', e.off >= 0 && e.gone >= 0 && e.gone <= 300 && e.same, e);
    const seen0 = await T.J('view.hidden?"":view.innerText.slice(0,200)');
    await T.tap(A); await sleep(700);
    T.chk('that watch can fail: a new A press moves the opening on', await T.J('view.hidden?"":view.innerText.slice(0,200)') !== seen0);
    errors('on the title of a new game');
    T.chk('the opening plays to the map', await T.toMap());
    await map();

    /* ---- the pause menu ---- */
    await pause();
    const rows = await T.J('[...document.querySelectorAll("#hzr .alma-nav [data-hzr]")].map(b=>b.dataset.hzr)');
    T.chk('the pause menu has La Tienda', rows.join() === 'resume,adventure,character,practice,shop,settings' && await T.J('/La Tienda/.test(document.querySelector(\'#hzr [data-hzr="shop"]\').innerText)'), rows);
    await T.shot('cv11_pause');
    let on = await pick('shop'); v = await look();
    T.chk('A on it opens the shop', on && v.sig === 'casa|shop', v);
    await T.tap(B); await sleep(900); v = await look();
    T.chk('B in the shop returns to the pause menu, on La Tienda', v.sig === 'alma|Menú' && v.focus === 'shop', v);
    on = await pick('character'); const opened = await look();
    await T.tap(B); await sleep(900); v = await look();
    T.chk('B from Personaje opened from the pause menu returns to the pause menu', on && opened.sig === 'vida|Personaje' && v.sig === 'alma|Menú' && v.focus === 'character', { opened, v });
    await T.ev('try{toWorld()}catch(e){}HZVida.open();1'); await sleep(900);
    on = await pick('character'); await T.tap(B); await sleep(900); v = await look();
    T.chk('that watch can fail: Personaje opened from Bitácora returns to Bitácora', on && v.sig === 'vida|Bitácora', v);

    /* every row that leaves the pause menu comes back to its own page and row */
    const SWEEP = [['adventure', 'story'], ['adventure', 'campaign'], ['adventure', 'casa'], ['adventure', 'travel'], ['practice', 'review'], ['practice', 'training'], ['practice', 'missions'], ['settings', 'vida-settings'], ['settings', 'audio'], ['settings', 'saves']];
    const lost = [], went = [];
    for (const [page, row] of SWEEP) {
      await pause(page);
      const ok = await pick(row), a = await look();
      await T.tap(B); await sleep(1000);
      const b = await look();
      went.push(row + ' ' + a.sig);
      if (!ok || a.sig.indexOf('alma|') === 0 || a.mode !== 'screen' || b.sig !== 'alma|' + ALMA[page] || b.focus !== row) lost.push({ page, row, ok, opened: a, after: b });
    }
    T.chk('B on each of the ' + SWEEP.length + ' screens opened from Aventura, Practicar and Ajustes returns to that page with the row chosen', !lost.length, lost);
    T.note(went.join(' · '));

    /* ---- the two settings lists ---- */
    await pause('settings');
    const list = await T.J('({rows:[...document.querySelectorAll("#hzr .alma-nav [data-hzr]")].map(b=>b.dataset.hzr),text:document.getElementById("hzr").innerText})');
    const wantRows = ['vida-settings', 'language', 'audio', 'saves'].concat(await has('cv10') ? ['deck-check'] : [], ['quit']);
    T.chk('Ajustes: no "Menú completo", Salir del juego in its place, every other row still there', list.rows.join() === wantRows.join() && !/Menú completo/.test(list.text) && /Salir del juego/.test(list.text), list.rows);
    const reach = [];
    for (const id of wantRows) if (!(await aim(id))) reach.push(id);
    T.chk('the pad reaches each of its ' + wantRows.length + ' rows', !reach.length, reach);
    T.chk('nothing of it is cut and nothing scrolls', !(await T.rings()).bad.length && (f => !f.scrollers.length && !f.off.length)(await T.fit()), [await T.rings(), await T.fit()]);
    if (await has('cv10')) {
      on = await pick('deck-check'); const d = await look();
      await T.tap(B); await sleep(1000); v = await look();
      T.chk('Prueba del Deck opens from its row and B returns to the row', on && d.sig === 'hzr|Prueba del Deck' && v.sig === 'alma|Ajustes' && v.focus === 'deck-check', { d, v });
    }
    on = await pick('audio');
    const aj = await T.J('({sig:HZcv11.sig(),exit:!!document.getElementById("exitBtn"),size:!!document.getElementById("tsBtn")})');
    T.chk('Sonido y pantalla still opens the older settings, with text size and the quit button', on && aj.sig === 'm164|aj' && aj.exit && aj.size, aj);
    await T.tap(B); await sleep(1000);

    await pause('settings'); await pick('vida-settings');
    const vs = await T.J('({sig:HZcv11.sig(),ids:[...document.querySelectorAll("#hzr .vida-settings [data-hzr]")].map(b=>b.dataset.hzr),text:document.getElementById("hzr").innerText})');
    const mine01 = await has('cv01') ? ['stick-cv01', 'rum-cv01', 'fx-cv01'] : [];
    T.chk('Ajustes de Vida: no "Menú completo", and its other ' + (vs.ids.length) + ' buttons are there', vs.sig === 'vida|Ajustes de Vida' && !vs.ids.includes('classic') && !/Menú completo/.test(vs.text) && ['enable', 'language', 'adaptive', 'music', 'eco', 'ab', 'xy', 'guide', 'backup'].concat(mine01).every(id => vs.ids.includes(id)), vs.ids);
    reach.length = 0;
    for (const id of vs.ids) if (!(await aim(id))) reach.push(id);
    T.chk('the pad reaches every one of them', !reach.length, reach);
    T.chk('none is cut and nothing scrolls', !(await T.rings()).bad.length && (f => !f.scrollers.length && !f.off.length)(await T.fit()), [await T.rings(), await T.fit()]);
    if (mine01.length) {
      const label = () => T.J('document.querySelector(\'#hzr [data-hzr="stick-cv01"]\').innerText.split("\\n")[0]');
      await aim('stick-cv01'); const l0 = await label(); await T.tap(A); await sleep(500); const l1 = await label();
      let turns = 1; while (await label() !== l0 && turns < 5) { await aim('stick-cv01'); await T.tap(A); await sleep(500); turns++ }
      T.chk('the stick setting still changes there (' + l0 + ' / ' + l1 + ')', l1 !== l0 && await label() === l0, { l0, l1, turns });
    }
    await T.shot('cv11_vida_settings');
    on = await pick('guide'); const g0 = await look();
    await T.shot('cv11_guide');
    await T.tap(B); await sleep(900); const g1 = await look();
    T.chk('Guía del control opens from Ajustes de Vida and B returns there, on its button', on && g0.sig === 'alma|Controles' && g1.sig === 'vida|Ajustes de Vida' && g1.focus === 'guide', { g0, g1 });
    on = await pick('language'); const l0 = await look();
    await T.tap(B); await sleep(900); const l1 = await look();
    T.chk('Idioma the same', on && l0.sig === 'alma|Idioma' && l1.sig === 'vida|Ajustes de Vida' && l1.focus === 'language', { l0, l1 });
    await T.tap(B); await sleep(900); v = await look();
    T.chk('and one more B is back on Ajustes of the pause menu', v.sig === 'alma|Ajustes' && v.focus === 'vida-settings', v);
    on = await pick('language'); await T.tap(B); await sleep(900); v = await look();
    T.chk('Idioma opened from the pause menu still returns to its Ajustes', on && v.sig === 'alma|Ajustes', v);
    await T.ev('try{toWorld()}catch(e){}HZVida.settings();1'); await sleep(900);
    await pick('guide'); await T.tap(B); await sleep(900); const b1 = await look(); await T.tap(B); await sleep(900); v = await look();
    T.chk('Ajustes de Vida opened from Bitácora: the guide returns to it and it returns to Bitácora', b1.sig === 'vida|Ajustes de Vida' && v.sig === 'vida|Bitácora', { b1, v });

    /* ---- Salir in the pause menu ---- */
    await pause('settings'); await T.ev(SPY);
    on = await pick('quit'); v = await look();
    T.chk('Salir del juego asks once, with No chosen', on && v.sig === 'alma|¿Salir del juego?' && v.focus === 'quit-no', v);
    await T.fits('the question'); await T.shot('cv11_quit');
    await T.tap(B); await sleep(700); v = await look();
    T.chk('B cancels, back on its row', v.sig === 'alma|Ajustes' && v.focus === 'quit', v);
    await T.tap(A); await sleep(700); await T.tap(A); await sleep(700); v = await look();
    T.chk('A on No cancels too', v.sig === 'alma|Ajustes' && v.focus === 'quit', v);
    await T.tap(A); await sleep(700); await T.tap(DOWN); await sleep(200); await T.ev('__q.length=0;1'); await T.tap(A); await sleep(500);
    q = await T.J(QUIT);
    T.chk('A on Sí saves and then closes the game', q.closes === 1 && q.saved, q);

    /* ---- the full menu has no way in ---- */
    await T.ev('try{toWorld()}catch(e){}HZAlma.oldPane("top");1'); await sleep(900);
    await T.ev('document.querySelector("[data-pane164=mas]").focus();1'); await T.tap(A); await sleep(1200); const m0 = await look();
    await T.tap(B); await sleep(1000); v = await look();
    T.chk('B on an older pane opens the pause menu, not the full menu', m0.sig === 'm164|mas' && v.sig === 'alma|Menú', { m0, v });
    await T.ev('try{toWorld()}catch(e){}HZVida.debug.S().enabled=false;1'); await sleep(300);
    await pause('character'); const c0 = await look();
    on = await pick('locker'); const c1 = await look();
    await T.tap(B); await sleep(1000); v = await look();
    await T.ev('HZVida.debug.S().enabled=true;try{toWorld()}catch(e){}1'); await sleep(300);
    T.chk('with the story off Mochila keeps its row under Personaje, and B returns to it', c0.sig === 'alma|Personaje' && on && c1.sig === 'm164|moch' && v.sig === 'alma|Personaje' && v.focus === 'locker', { c0, c1, v });

    /* a house is left through its door: Lugares opened inside it does not lead back to the pause menu */
    await pause('adventure'); await pick('casa');
    await T.ev('HZCasa.debug.enterRoom("casa_hogar");1'); await sleep(1200);
    await T.ev('HZCasa.places();1'); await sleep(900); const r0 = await look();
    await T.tap(B); await sleep(1000);
    const r1 = await T.J('({sig:HZcv11.sig(),room:!!document.querySelector("#hzr.casa-explore")})');
    T.chk('Lugares opened from inside a house returns to the house', r0.sig === 'casa|Lugares del barrio' && r1.room, { r0, r1 });
    await T.ev('try{toWorld()}catch(e){}1'); await sleep(400); await map();

    /* ---- the controller guide ---- */
    await T.ev('HZAlma.home();HZAlma.show("controls");1'); await sleep(600);
    let g = await T.J(GUIDE);
    const town = g && g.rows['En el barrio'] || [], row = (list, k) => (list.find(r => r[0] === k) || [])[1] || '';
    const cv01 = await has('cv01'), cv02 = await has('cv02'), cv07 = await has('cv07');
    T.chk('the guide lists the map buttons: stick, D-pad, A, B, X, Y, LB, Menu', ['LS', 'D-pad', 'A', 'B', 'X', 'Y', 'LB', 'Menu'].every(k => row(town, k)) && /Inglés pequeño/.test(row(town, 'Y')), town);
    T.chk(cv01 ? 'the stick is eight ways and a full tilt runs; the D-pad is four ways' : 'without the free stick the guide only says it walks',
      cv01 ? /ocho direcciones/.test(row(town, 'LS')) && /a fondo, correr/.test(row(town, 'LS')) && /cuatro direcciones/.test(row(town, 'D-pad')) : row(town, 'LS') === 'Caminar', town);
    if (cv01) {
      /* the guide against the stick itself: a light tilt walks, a full tilt runs */
      await T.ev('try{toWorld()}catch(e){}1'); await sleep(400); await map();
      const pad = x => '!!HZcv01.tilt({axes:[' + x + ',0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))})';
      const light = await T.J(pad(.5)), full = await T.J(pad(1)); await T.J(pad(0));
      T.chk('and that is what the stick does: light tilt walks, full tilt runs', light === false && full === true, { light, full });
    }
    const fight = g && g.rows['En una pelea'] || [];
    if (cv02) {
      const WANT = { A: 'Atacar', B: 'Esquivar', RB: 'Defender', RT: 'Concentrarse', LT: 'Dialogar', Menu: 'Salir de la pelea' };
      T.chk('the fight buttons are listed: A Atacar, B Esquivar, RB Defender, RT Concentrarse, LT Dialogar, Menu leaves', fight.length === 6 && Object.keys(WANT).every(k => row(fight, k) === WANT[k]), fight);
      await T.open('fight');
      const moves = await T.J('[...document.querySelectorAll("#hzr button.has02")].map(b=>[b.querySelector("kbd").textContent.trim(),b.dataset.hzr])');
      const NAME = { strike: 'Atacar', dodge: 'Esquivar', guard: 'Defender', focus: 'Concentrarse', parley: 'Dialogar' };
      T.chk('and they are the buttons the fight screen itself shows', moves.length >= 5 && Object.keys(NAME).every(m => { const b = moves.find(x => x[1] === m); return b && row(fight, b[0]) === NAME[m] }), moves);
      await T.ev('(()=>{HZVida.debug.S().activity=null;toWorld()})();1'); await sleep(500); await map();
    } else T.chk('without the fight build the guide has no fight list', !fight.length, g);
    T.chk(cv07 ? 'the café ring is listed' : 'the café ring is not listed while its build is not in the page', cv07 === !!(g && g.rows['En el café']), g && g.heads);
    if (!cv07) {
      await T.ev('window.__has=HZcv.has;HZcv.has=id=>id==="cv07"||__has(id);HZAlma.home();HZAlma.show("controls");1'); await sleep(500);
      g = await T.J(GUIDE);
      const cafe = g && g.rows['En el café'] || [];
      T.chk('once HZcv.has("cv07") is true it is: stick points, A onto the tray, RT takes back, RB serves', cafe.length === 4 && ['LS', 'A', 'RT', 'RB'].every(k => row(cafe, k)), g && g.rows);
    }
    /* sizes: the guide with every list it can have, the pause menu with its sixth row, its Ajustes and the question */
    const tight = [];
    for (const ts of [0, 1, 2]) {
      await size(ts);
      for (const page of ['controls', 'home', 'settings', 'quit']) {
        await T.ev('HZAlma.home();HZAlma.show(' + JSON.stringify(page) + ');1'); await sleep(450);
        const f = await T.fit(), m = await T.J(GLASS('#hzr')), r = page === 'controls' ? { bad: [] } : await T.rings();
        if (f.w > 1281 || f.h > 801 || f.scrollers.length || f.off.length || m.px < 15 || r.bad.length) tight.push({ ts, page, f, m, rings: r.bad });
        if (page === 'controls' || (page === 'home' && ts === 2)) await T.shot('cv11_' + page + '_ts' + ts);
      }
    }
    T.chk('at all three text sizes the guide, the pause menu, Ajustes and the question fit 1280x800, nothing scrolls, no ring is cut, text on the glass at least 15 px', !tight.length, tight);
    await T.ev('if(window.__has){HZcv.has=__has;delete window.__has}1');
    await size(0);
    await T.ev('st.vida.config.swapAB=true;HZAlma.home();HZAlma.show("controls");1'); await sleep(450);
    g = await T.J(GUIDE);
    await T.ev('st.vida.config.swapAB=false;try{toWorld()}catch(e){}1'); await sleep(400);
    T.chk('with A and B swapped in the settings the guide swaps them too', row(g.rows['En el barrio'], 'B') === 'Hablar y aceptar' && /^Volver/.test(row(g.rows['En el barrio'], 'A')), g.rows['En el barrio']);
    errors('in the menus');
    await map();
    const mine = await T.saved();

    /* ---- the title with a save ---- */
    T.chk('the title comes up over a save made in the previous release', await boot(T.page, Object.assign({ [K]: oldSave }, FLAG)) >= 0);
    await T.ev(SPY);
    t = await title();
    T.chk('with a save the first row is Continuar and there is no "Nueva partida"', t.rows.join() === 'play,settings,quit' && t.text.join() === 'Continuar,Ajustes,Salir' && t.sel === 'play' && !(await T.J('/nueva/i.test(document.getElementById("title174d").innerText)')), t);
    await T.shot('cv11_title_save');
    await key('ArrowDown', 40); const k1 = (await title()).sel; await key('ArrowDown', 40); const k2 = (await title()).sel;
    await key('Enter', 13); const k3 = await title();
    await key('Escape', 27); const k4 = await title();
    T.chk('keys: the arrows move, Enter picks, Escape cancels', k1 === 'settings' && k2 === 'quit' && k3.ask === '¿Salir del juego?' && k3.sel === 'stay' && !k4.ask && k4.sel === 'quit' && k4.on, { k1, k2, k3, k4 });
    await key('Enter', 13); await key('ArrowDown', 40); await T.ev('__q.length=0;1'); await key('Enter', 13); await sleep(800);
    q = await T.J(QUIT);
    T.chk('Sí on the title of a saved game saves, then closes', q.closes === 1 && q.saved, q);
    await key('Enter', 13); t = await title();
    T.chk('the menu is back after it', t.on && t.rows.length === 3, t);
    const under = await T.J(SEEN);
    await mouse(200, 300); t = await title();
    T.chk('a click beside the rows does nothing', t.on && t.rows.length === 3 && await T.J(SEEN) === under, [t, under]);
    const at = await T.J('(r=>[Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)])(document.querySelector(\'#title174d [data-cv11="settings"]\').getBoundingClientRect())');
    await mouse(at[0], at[1]); const mAt = await until('!T174d.on&&HZcv11.sig()==="alma|Ajustes"', 3000); await sleep(700); v = await look();
    T.chk('a click on Ajustes picks it, and the click does not reach the page under the title', mAt >= 0 && v.sig === 'alma|Ajustes', { at, mAt, v });
    await T.tap(B); const back = await until(TITLE_UP, 4000); await sleep(300); t = await title();
    T.chk('B returns to the title, on Ajustes, still Continuar, over the screen that was under it (' + under + ')', back >= 0 && t.sel === 'settings' && t.text[0] === 'Continuar' && await T.J(SEEN) === under, [t, await T.J(SEEN)]);
    await T.tap(UP); await sleep(150);
    e = await enter(MENU);
    T.chk('Menu continues within 300 ms (gone ' + e.gone + ' ms), and held it does nothing in the game', e.off >= 0 && e.gone >= 0 && e.gone <= 300 && e.same, e);
    await T.tap(MENU); await sleep(800);
    T.chk('that watch can fail: a new Menu press acts there', await T.J(SEEN) !== under, [under, await T.J(SEEN)]);
    await map();
    const o0 = JSON.parse(oldSave), o1 = await T.J('st');
    T.chk('the save from the previous release is whole here: same story step, money and keys', !C.exc.length && o1.vida.step === o0.vida.step && o1.cash === o0.cash && Object.keys(o0).every(k => k in o1), { exc: C.exc, step: [o0.vida.step, o1.vida.step], cash: [o0.cash, o1.cash] });
    errors('on the title of a saved game');

    /* ---- this build on its own ---- */
    if (alone) {
      solo = path.join(ROOT, 'out', 'cv11_solo.html');
      require('./chain.js').build({ ids: ['cv11'], out: solo, quiet: true });
      T.chk('alone on the base the title comes up', await boot(solo, FLAG) >= 0);
      t = await title();
      T.chk('alone: three rows, Empezar first', t.rows.join() === 'play,settings,quit' && t.text[0] === 'Empezar' && t.px >= 15 && t.inside, t);
      e = await enter(A);
      T.chk('alone: A enters within 300 ms and does not leak', e.gone >= 0 && e.gone <= 300 && e.same, e);
      T.chk('alone: the opening plays to the map', await T.toMap()); await map();
      await pause();
      const sr = await T.J('[...document.querySelectorAll("#hzr .alma-nav [data-hzr]")].map(b=>b.dataset.hzr)');
      on = await pick('character'); const p0 = await look(); await T.tap(B); await sleep(900); v = await look();
      T.chk('alone: La Tienda is in the pause menu and B from Personaje returns to it', sr.includes('shop') && on && p0.sig === 'vida|Personaje' && v.sig === 'alma|Menú' && v.focus === 'character', { sr, p0, v });
      await pick('settings');
      const st0 = await T.J('[...document.querySelectorAll("#hzr .alma-nav [data-hzr]")].map(b=>b.dataset.hzr)');
      await pick('vida-settings');
      const st1 = await T.J('[...document.querySelectorAll("#hzr .vida-settings [data-hzr]")].map(b=>b.dataset.hzr)');
      T.chk('alone: neither settings list has the full menu, Salir is there', st0.join() === 'vida-settings,language,audio,saves,quit' && st1.length >= 9 && !st1.includes('classic'), { st0, st1 });
      on = await pick('guide'); g = await T.J(GUIDE);
      const fit = await T.fit(), px = await T.J(GLASS('#hzr .hzcv11-guide'));
      T.chk('alone: the guide lists the map buttons only, says the stick walks, fits, text at least 15 px', on && g && g.heads.join() === 'En el barrio' && row(g.rows['En el barrio'], 'LS') === 'Caminar' && !fit.scrollers.length && !fit.off.length && px.px >= 15, { g, fit, px });
      await T.tap(B); await sleep(900); v = await look();
      T.chk('alone: B on the guide returns to Ajustes de Vida', v.sig === 'vida|Ajustes de Vida', v);
      await T.ev('try{toWorld()}catch(e){}1'); await map();
      errors('alone on the base');
    }

    await T.load(T.page, { [K]: mine }); await sleep(2600); await map(); await sleep(300); await map();
  } catch (err) { T.fail(err) }
  if (solo) try { fs.unlinkSync(solo) } catch (_) {}
  await T.finish();
})();
