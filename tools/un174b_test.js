/* un174b_test (s150 un-AI pass, icons and button prompts): unit checks of tools/un174b.js + un174b_rt.js, and with a page argument
   live checks in headless Edge (fake Xbox pad, fresh save in a throwaway profile; never the real save):
   applied once; no chrome emoji left in the menu, the HUD, the objective card, La escalera or the shop tabs; the pixel icons render
   (non-zero size); pad prompts are keycaps (floating chips, «· X», «Toca X», the dialogue's A); only one gold prompt per screen;
   picture emoji in content (dialogue line, quiz option, question, shop item pictures) stay; labels keep their words; pad navigation
   still moves the ring and opens a door; every screen fits 1280x800 at default / ts1 / ts2; C1 counts every emoji glyph or picture
   emoji still drawn in chrome across the main screens and their pages (target 0).
   Usage: node tools/un174b_test.js [page.html] [port] [shotPrefix]   (default port 9402; shotPrefix e.g. out/un174/b_after_) */
const fs = require('fs'), path = require('path');
const un = require('./un174b.js');
const RT = fs.readFileSync(path.join(__dirname, 'un174b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined && !p ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses; no network, no Math.random; test handle HZun174b', (() => { try { new Function(RT); return !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|Math\.random/.test(RT) && /window\.HZun174b\s*=/.test(RT) } catch (e) { return false } })());
  check('U2 CSS: no text under 12 px, no transition:all, no gradients, no glow, no animation', !/font(?:-size)?:[^;}]*?\b(?:[0-9]|1[01])(?:\.\d+)?px/.test(un.CSS.replace(/font:600 1[23]px/g, '')) && !/transition:\s*all|gradient\(|drop-shadow|@keyframes/.test(un.CSS));
  const ctx = {}; try { new Function('window', 'document', 'addEventListener', 'requestAnimationFrame', 'MutationObserver', 'getComputedStyle', RT)(ctx, { body: null }, () => { }, () => { }, function () { this.observe = () => { }; this.takeRecords = () => [] }, () => ({})) } catch (e) { ctx.err = e.message }
  const H = ctx.HZun174b || {};
  const icons = H.icons || {}, map = H.map || {};
  check('U3 every icon is a 16x16 bitmap of # and . only', Object.keys(icons).length >= 40 && Object.values(icons).every(r => r.length === 16 && r.every(x => /^[#.]{16}$/.test(x))), Object.keys(icons).filter(k => !(icons[k].length === 16 && icons[k].every(x => /^[#.]{16}$/.test(x)))));
  check('U4 every mapped emoji points at a drawn icon (or "" = drop); every tile has an icon', Object.values(map).every(v => v === '' || icons[v]) && Object.values(H.mapc || {}).every(v => icons[v]) && Object.values(H.tiles || {}).every(v => icons[v]), ctx.err);
  check('U5 the SVG is crisp, one colour (currentColor), no text', /crispEdges/.test(H.svg ? H.svg('lock') : '') && /fill="currentColor"/.test(H.svg('lock')) && !/<text/.test(H.svg('lock')));
  check('U6 patch refuses a second run', (() => { const h = '<html><head></head><body><span class="hz-b a">A</span></body></html>'; const p = un.patch(h); try { un.patch(p); return false } catch (e) { return /already/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) return done();
  const SHOT = process.argv[4] || '';
  const src = fs.readFileSync(file, 'utf8');
  check('S1 built page: un174b applied once (CSS + runtime + mark)', src.split('<script id="un174b_rt">').length === 2 && src.split('<style id="un174b">').length === 2 && src.split(un.MARK).length === 2);
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9402));
  const E = (js, ms) => C.ev(js, ms);
  const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
  const shot = async n => { if (!SHOT) return; await sleep(400); const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(SHOT + n + '.png', Buffer.from(s.result.data, 'base64')) };
  const ts = c => E(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
  const FIT = `(()=>{const de=document.scrollingElement;return {h:de.scrollHeight,w:de.scrollWidth}})()`;
  /* chrome emoji left: visible text in chrome roots, outside content */
  const LEFT = `window.__left174=(sel)=>{const EM=/\\p{Extended_Pictographic}|[\\u2190-\\u21FF\\u25B6\\u25C0\\u2605\\u2606\\u2713-\\u2716\\u2600-\\u26FF]/u;
    const KEEP=(window.HZun174b&&HZun174b.KEEP)||'.opt,.q,#dlg';const out=[];
    for(const r of document.querySelectorAll(sel)){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;
      while((n=w.nextNode())){if(!EM.test(n.nodeValue))continue;const e=n.parentElement;if(!e||e.closest(KEEP)||e.closest('.kp174b,.gone174b,.s132shic,.crart'))continue;
        const rc=e.getBoundingClientRect();if(!rc.width||!rc.height)continue;let hid=false;for(let x=e;x;x=x.parentElement){const cs=getComputedStyle(x);if(cs.display==='none'||cs.visibility==='hidden'){hid=true;break}}if(hid)continue;
        const s164=e.closest('#sr164 .st164.ok164');if(s164&&getComputedStyle(s164,'::first-letter').fontSize==='0px'&&getComputedStyle(s164,'::before').width==='16px')continue; /* CSS-drawn check */
        const M=(window.HZun174b&&HZun174b.map)||{};const g=[...n.nodeValue.matchAll(/(?:\\p{Extended_Pictographic}|[\\u2190-\\u21FF\\u25A0-\\u27BF])/gu)].map(x=>x[0]);if(window.HZun174b&&!g.some(c=>Object.prototype.hasOwnProperty.call(M,c)))continue; /* item/creature/people pictures are content */
        out.push(n.nodeValue.trim().slice(0,24)+' @'+(e.id||String(e.className)).slice(0,30))}}return out};
    window.__icons174=(sel)=>[...document.querySelectorAll(sel+' .ico174b')].filter(i=>i.getClientRects().length).map(i=>{const r=i.getBoundingClientRect();return [i.dataset.i,Math.round(r.width),Math.round(r.height)]});
    window.__gold174=()=>[...document.querySelectorAll('.hz-b,kbd.key174b,#obj72 .g72')].filter(k=>{const r=k.getBoundingClientRect();return r.width&&r.height&&r.bottom>0&&r.top<800&&getComputedStyle(k).display!=='none'}).filter(k=>/230, 180, 80|240, 180, 41|e6b450/.test(getComputedStyle(k).backgroundColor)).length;
    window.__W=ms=>new Promise(r=>setTimeout(r,ms));
    window.__strict174=()=>{const EM=/(?:\\p{Extended_Pictographic}|[\\u2190-\\u21FF\\u2300-\\u23FF\\u25A0-\\u25FF\\u2600-\\u27BF\\u2B00-\\u2BFF])/gu;
      const H=window.HZun174b||{};const KEEP=(H.KEEP||'.opt,.q,#dlg')+',.kp174b,.gone174b,'+(H.pics||'.s132shic,.s132ptic,.cr172z-ic,.crart');const out=[];
      const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
      while((n=w.nextNode())){EM.lastIndex=0;if(!EM.test(n.nodeValue))continue;const e=n.parentElement;if(!e||e.closest(KEEP))continue;
        const rc=e.getBoundingClientRect();if(!rc.width||!rc.height||rc.bottom<0||rc.top>800)continue;let hid=false;
        for(let x=e;x;x=x.parentElement){const cs=getComputedStyle(x);if(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0'){hid=true;break}}if(hid)continue;
        const ce=getComputedStyle(e);if(ce.color==='rgba(0, 0, 0, 0)'||ce.fontSize==='0px')continue;
        const s164=e.closest('#sr164 .st164.ok164');if(s164&&getComputedStyle(s164,'::first-letter').fontSize==='0px')continue;
        out.push([...n.nodeValue.matchAll(EM)].map(x=>x[0]).join('')+' '+n.nodeValue.trim().slice(0,22)+' @'+(e.id||String(e.className)).slice(0,24))}
      /* picture-emoji spans (pics76 .em76: the glyph is transparent, a colour picture is drawn) used as icons in chrome count too */
      for(const e of document.querySelectorAll(H.ROOT||'#view')){for(const i of e.querySelectorAll('i.em76')){if(i.closest(KEEP))continue;const rc=i.getBoundingClientRect();if(!rc.width||!rc.height||rc.bottom<0||rc.top>800)continue;
        let hid=false;for(let x=i;x;x=x.parentElement){const cs=getComputedStyle(x);if(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0'){hid=true;break}}if(hid)continue;
        const p=i.parentElement;out.push('pic '+(i.textContent||'').trim()+' @'+(p&&(p.id||String(p.className))||'').slice(0,24)+' «'+((p&&p.textContent)||'').trim().slice(0,24)+'»')}}
      return [...new Set(out)]};true`;
  try {
    await C.load(file, {}, { ready: 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function")' }).catch(async e => { for (let i = 0; i < 300; i++) { await sleep(1000); if (await E('!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function")') === true) return } throw e });
    await sleep(1500); await E(LEFT);
    const applied = await E('!!window.HZun174b');
    /* the opening line: a dialogue with Emily (its picture emoji must stay) */
    await shot('dialog');
    const d0 = await J(`JSON.stringify({dlg:typeof dlgOpen!=='undefined'&&dlgOpen,pic:[...document.querySelectorAll('#dlg i.em76')].filter(e=>e.getClientRects().length).map(e=>e.textContent.trim()),nxt:(()=>{const n=document.querySelector('#dlg .nxt');return n?getComputedStyle(n,'::after').content:''})(),inp:document.body.dataset.input})`);
    if (applied) {
      check('L1 the dialogue keeps its picture emoji (content) untouched', !d0.dlg || d0.pic.length > 0, d0);
    }
    for (let i = 0; i < 8 && await E('mode') !== 'world'; i++) { await E('__press(0,250)'); await sleep(900) }
    check('L0 the opening reaches the barrio', await E('mode') === 'world');
    await E('__press(0,250)'); await sleep(900);
    const d1 = await J(`JSON.stringify({dlg:typeof dlgOpen!=='undefined'&&dlgOpen,inp:document.body.dataset.input,nxt:(()=>{const n=document.querySelector('#dlg .nxt');return n?getComputedStyle(n,'::after').content:''})()})`);
    if (applied) check('L2 with the pad, the dialogue advance mark is an A keycap', !d1.dlg || d1.inp !== 'pad' || /"A"/.test(d1.nxt), d1);
    for (let i = 0; i < 8 && await E('typeof dlgOpen!=="undefined"&&dlgOpen'); i++) { await E('__press(0,220)'); await sleep(800) }
    await sleep(1200); await shot('hud');
    const h = await J(`JSON.stringify({left:__left174('#world .hud,#obj72'),ic:__icons174('#obj72'),keys:[...document.querySelectorAll('#obj72 kbd.key174b')].map(k=>[k.textContent,Math.round(k.getBoundingClientRect().height)]),
      txt:(document.querySelector('#obj72 .h96')||{}).textContent||'',g72:(()=>{const g=document.querySelector('#obj72 .g72');return g?getComputedStyle(g).borderRadius:''})(),gold:__gold174()})`);
    if (applied) {
      check('L3 HUD + objective card: no chrome emoji left', h.left.length === 0, h.left);
      check('L4 the objective card: «Toca X» is a keycap, the line keeps its words (textContent unchanged)', h.keys.length >= 1 && h.keys.every(k => /^(A|B|X|Y|LB|RB)$/.test(k[0]) && k[1] >= 14) && (!h.txt || h.txt.indexOf('Toca X y te llevo hasta allá.') === 0 || /Toca X para hablar con/.test(h.txt)), h);
      check('L5 the map has one gold prompt (the X keycap of the next step, square, not a pill)', h.gold <= 1 && h.g72 === '4px', h);
    }
    /* menu */
    await E(`try{toWorld()}catch(_){}`); await sleep(500); await E(`document.getElementById('menuBtn').click()`); await sleep(1500);
    /* s174 (fix186): on a loaded machine the menu's late re-renders (fx169c, fx164e) can land after 1.5 s; give the walker up to 4 s more before judging */
    for (let i = 0; i < 8 && await E(`__left174('#view').length>0`); i++) await sleep(500);
    await shot('menu');
    const m = await J(`JSON.stringify({left:__left174('#view'),ic:__icons174('#view'),tiles:[...document.querySelectorAll('#view .btn.t164.tile174b')].filter(b=>b.getClientRects().length).map(b=>[b.textContent.trim().slice(0,12),b.querySelector('.ico174b').dataset.i,Math.round(b.querySelector('.ico174b').getBoundingClientRect().width)]),
      before:[...document.querySelectorAll('#view .btn.t164')].filter(b=>b.getClientRects().length).map(b=>getComputedStyle(b,'::before').content).filter(c=>c&&c!=='none'&&c!=='normal'),
      chips:[...document.querySelectorAll('.hz-chip .hz-b')].map(b=>[b.textContent.trim(),b.classList.contains('key174b'),Math.round(b.getBoundingClientRect().height),getComputedStyle(b).borderRadius]),
      nxt:(()=>{const b=document.querySelector('#view .btn.gold.c164');return b?{t:b.textContent,k:[...b.querySelectorAll('kbd.key174b')].map(k=>k.textContent)}:null})(),gold:__gold174(),fit:${FIT},inp:document.body.dataset.input})`);
    if (applied) {
      check('M1 menu: no chrome emoji or glyph left (✓ ★ ▶ ◀ …)', m.left.length === 0, { left: m.left, hot: await E(`[...document.querySelectorAll('#view [data-hot174b]')].map(e=>e.tagName+'.'+e.className).slice(0,4).join('|')`) });
      /* 10 doors: the 8 originals, then Islas and Criaturas */
      check('M2 menu: pixel icons render (non-zero, 16 or 32 px) and the 10 door tiles carry an icon instead of a letter badge', m.ic.length >= 10 && m.ic.every(i => (i[1] === 16 || i[1] === 32) && i[1] === i[2]) && m.tiles.length === 10 && /^Islas/.test(m.tiles[8][0]) && /^Criaturas/.test(m.tiles[9][0]) && m.tiles.every(t => t[2] === 32) && m.before.length === 0, m);
      check('M3 pad chips are keycaps (square-ish, radius 4, 18-20 px), the floating A is the one gold prompt', m.inp !== 'pad' || (m.chips.length >= 2 && m.chips.every(c => c[1] && c[2] >= 18 && c[2] <= 22 && c[3] === '4px') && m.gold === 1), m);
      check('M4 «Siguiente paso · X»: the X is a keycap and the label keeps its words', !m.nxt || (m.nxt.k.includes('X') && /Siguiente paso/.test(m.nxt.t) && /X/.test(m.nxt.t)), m.nxt);
    }
    const idle = await J(`(async()=>{const e0=HZun174b.edits;await __W(3000);return JSON.stringify({d:HZun174b.edits-e0,hot:document.querySelectorAll('[data-hot174b]').length,strip:typeof window.strip164e1==='function'&&!!window.strip164e1.u174b})})()`);
    if (applied) check('M6 no tug-of-war: an idle menu makes almost no edits in 3 s (no re-render loop)', idle.d <= 6, idle);
    /* pad navigation in the menu: the ring moves and A opens a door. The ring starts on the full-width «Siguiente paso» card, which
       has nothing to its right (the ring stays there by design), so the move is Down, onto the door row */
    const pn = await J(`(async()=>{const f0=document.querySelector('.hz-pf');await __press(13,150);await __W(400);const f1=document.querySelector('.hz-pf');
      const h0=(document.querySelector('#view h1:not([hidden])')||{}).textContent,m0=mode;await __press(0,150);await __W(1500);
      const h1=[...document.querySelectorAll('#view h1')].filter(x=>x.getClientRects().length).map(x=>x.textContent).join('|');const opened=mode!==m0||h1!==h0;
      const ds=e=>e?(e.textContent||'').trim().slice(0,14)+'@'+String(e.className).slice(0,30):null;
      return JSON.stringify({moved:!!f1&&f1!==f0,opened,f0:ds(f0),f1:ds(f1)})})()`);
    if (applied) check('M5 pad navigation still works: the ring moves on the d-pad, a door opens', pn.moved && pn.opened, pn);
    /* a quiz option and a question with picture emoji (content) stay as they are */
    const q = await J(`(async()=>{const v=document.getElementById('view');const d=document.createElement('div');d.innerHTML='<div class="q" id="q174t">¿Qué ves? ⭐ 🔒</div><button class="opt" id="o174t">🎧 audífonos</button><div class="small" id="c174t">🔒 Nivel 4 · Menú (X)</div>';v.appendChild(d);await __W(400);
      const r={q:document.getElementById('q174t').textContent,qi:document.querySelectorAll('#q174t .ico174b').length,o:document.getElementById('o174t').textContent,oi:document.querySelectorAll('#o174t .ico174b').length,c:document.querySelectorAll('#c174t .ico174b').length,ck:document.querySelectorAll('#c174t kbd.key174b').length,ct:document.getElementById('c174t').textContent};d.remove();return JSON.stringify(r)})()`);
    if (applied) {
      check('Q1 quiz/lesson picture emoji stay (question and option untouched)', /⭐/.test(q.q) && /🔒/.test(q.q) && q.qi === 0 && /🎧/.test(q.o) && q.oi === 0, q);
      check('Q2 the same emoji in chrome becomes an icon and «(X)» a keycap, textContent kept', q.c === 1 && q.ck === 1 && q.ct === '🔒 Nivel 4 · Menú (X)', q);
    }
    /* La escalera */
    await E(`try{toWorld()}catch(_){}`); await sleep(500); await E('HZescalera()'); await sleep(1600);
    await shot('escalera');
    const es = await J(`JSON.stringify({left:__left174('#view'),ic:__icons174('#view'),gold:__gold174(),fit:${FIT}})`);
    if (applied) check('E1 La escalera: no chrome emoji left; mission and lock icons render', es.left.length === 0 && es.ic.length >= 4 && es.ic.every(i => i[1] > 0 && i[1] === i[2]) && es.ic.some(i => i[1] === 32), es);
    /* the shop */
    await E(`try{toWorld()}catch(_){}`); await sleep(500);
    await E(`(()=>{const T=HZshop132_test;st.cash=500;T.S132SH.stall=T.S132SH_STALLS[0];openScreen(T.s132shStallView)})()`); await sleep(1600);
    await shot('shop');
    const sh = await J(`JSON.stringify({left:__left174('#view'),tabs:[...document.querySelectorAll('#view .s132shtab')].map(t=>t.innerText.trim()),pics:[...document.querySelectorAll('#view .s132shic')].filter(e=>e.getClientRects().length).map(e=>e.textContent.trim()),ic:__icons174('#view').length,fit:${FIT}})`);
    if (applied) {
      check('P1 shop: tab labels carry no emoji; no chrome emoji left', sh.left.length === 0 && sh.tabs.length >= 5 && sh.tabs.every(t => !/\p{Extended_Pictographic}/u.test(t)), sh);
      check('P2 shop: the item pictures (content) are still there', sh.pics.length >= 2 && sh.pics.every(t => /\p{Extended_Pictographic}/u.test(t)), sh.pics);
    }
    /* the creature team screen (pick the first starter if none) */
    await E(`try{toWorld()}catch(_){}`); await sleep(500);
    await E(`(async()=>{try{const s=HZcr170.state&&HZcr170.state();if(!HZcr170.partner||!HZcr170.partner()){HZcr170.starter();await __W(1200);const b=document.querySelector('#view .crpick');if(b){b.click();await __W(1500)}for(let i=0;i<5&&dlgOpen;i++){await __press(0,200);await __W(700)}}}catch(_){}try{toWorld()}catch(_){}await __W(500);HZcr170.team();return 1})()`); await sleep(1600);
    await shot('team');
    const tm = await J(`JSON.stringify({left:__left174('#view'),ic:__icons174('#view'),keys:[...document.querySelectorAll('#view kbd.key174b')].map(k=>k.textContent),fit:${FIT}})`);
    if (applied) check('T1 team screen: no chrome emoji left (rarity stars are icons)', tm.left.length === 0, tm);
    /* C1: every emoji glyph still drawn as an emoji in chrome, on the main screens and their pages (target 0). Counted strictly: any
       pictograph or symbol glyph, mapped or not. Left out on purpose: content (dialogue, quiz options and questions, Spanish lines, picture
       cues, the battle arena), creature art, and the item pictures on shop / workshop / crate cards (each item's own picture). */
    if (applied) {
      const seen = {}, cnt = { screens: 0 };
      const grab = async k => { await sleep(350); const r = await J('JSON.stringify(__strict174())'); cnt.screens++; if (Array.isArray(r) && r.length) seen[k] = r };
      const pages = async k => { for (let p = 1; p < 7; p++) { const mv = await E(`(()=>{const b=[...document.querySelectorAll('#view button,#view .btn')].filter(x=>x.getClientRects().length&&!x.disabled&&/^\\s*RB\\b/.test(x.textContent.replace(/[^\\x20-\\x7e]/g,' ').trim()));if(!b.length)return false;b[b.length-1].click();return true})()`); if (!mv) break; await sleep(800); await grab(k + '/p' + p) } };
      const door = async i => { await E(`try{toWorld()}catch(_){}`); await sleep(400); await E(`document.getElementById('menuBtn').click()`); await sleep(1500); await E(`(()=>{const b=[...document.querySelectorAll('#view .btn.t164')][${i}];b&&b.click()})()`); await sleep(1500) };
      const sub = async t => E(`(()=>{const b=[...document.querySelectorAll('#view button,#view .btn')].filter(x=>x.getClientRects().length).find(x=>x.textContent.indexOf(${JSON.stringify(t)})>=0);if(!b)return false;b.click();return true})()`);
      await E(`try{toWorld()}catch(_){}`); await sleep(400); await grab('hud');
      await E(`document.getElementById('menuBtn').click()`); await sleep(1800); await grab('menu');
      const tiles = await J(`JSON.stringify([...document.querySelectorAll('#view .btn.t164')].map(b=>b.textContent.trim().slice(0,14)))`);
      for (let i = 0; i < tiles.length; i++) { await door(i); await grab(tiles[i]); await pages(tiles[i]) }
      for (const [i, t] of [[2, 'Libreta'], [2, 'Oído costeño'], [3, 'El taller'], [3, 'Casillero'], [0, 'El Parche'], [0, 'Mandados']]) { const ti = tiles.findIndex(x => x.indexOf(['Hoy', 'Mapa', 'Mis palabras', 'Mochila'][i]) === 0); if (ti < 0) continue; await door(ti); if (await sub(t)) { await sleep(1600); await grab(tiles[ti] + '>' + t); await pages(tiles[ti] + '>' + t) } for (let d = 0; d < 5 && await E('typeof dlgOpen!=="undefined"&&dlgOpen'); d++) { await E('__press(1,200)'); await sleep(500) } }
      await E(`try{toWorld()}catch(_){}`); await sleep(400); await E('HZescalera()'); await sleep(1500); await grab('escalera');
      const nst = await E('HZshop132_test.S132SH_STALLS.length');
      for (let s = 0; s < nst; s++) { await E(`try{toWorld()}catch(_){}`); await sleep(300); await E(`(()=>{const T=HZshop132_test;T.S132SH.stall=T.S132SH_STALLS[${s}];openScreen(T.s132shStallView)})()`); await sleep(1200); await grab('shop' + s) }
      for (const [k, js] of [['team', 'HZcr170.team()'], ['dex', 'HZcr170.dex()'], ['route', 'HZcr170.route()'], ['fight', 'HZcr170.fight("wild")']]) { await E(`try{toWorld()}catch(_){}`); await sleep(400); await E(`try{${js}}catch(_){}`); await sleep(1600); await grab(k) }
      await E(`(()=>{const b=document.querySelector('[data-cr="frase"]');b&&b.click()})()`); await sleep(900); await grab('fight question');
      for (let d = 0; d < 3; d++) { await E('__press(1,200)'); await sleep(500) }
      await E(`try{toWorld()}catch(_){}`); await sleep(600);
      const left = Object.entries(seen);
      check(`C1 chrome emoji glyphs left on ${cnt.screens} screens (menu, every door and its pages, Libreta, Oído costeño, El taller, Casillero, El Parche, Mandados, La escalera, every shop stall, team, Barriodex, route, a fight): 0 (kept on purpose: shop/workshop/crate item pictures, creature art, content)`, left.length === 0, Object.fromEntries(left));
    }
    /* fits at default / ts1 / ts2 */
    const screens = { menu: `document.getElementById('menuBtn').click()`, escalera: `HZescalera()`, shop: `(()=>{const T=HZshop132_test;T.S132SH.stall=T.S132SH_STALLS[0];openScreen(T.s132shStallView)})()`, team: `HZcr170.team()` };
    for (const c of ['', 'ts1', 'ts2']) {
      await ts(c); const res = {};
      for (const [k, js] of Object.entries(screens)) { await E(`try{toWorld()}catch(_){}`); await sleep(400); await E(js); await sleep(1200); res[k] = await J(FIT); if (SHOT && c === 'ts2' && k === 'menu') await shot('menu_ts2') }
      check(`F ${c || 'default'}: menu, La escalera, shop and team fit 1280x800 with no scroll`, Object.values(res).every(f => f.h <= 800 && f.w <= 1280), res);
    }
    await ts('');
    const ex = C.exc.filter(x => /174b|ico174|key174/.test(x));
    check('X no runtime errors from un174b', applied ? ex.length === 0 && !(await E('HZun174b.err')) : true, ex);
  } catch (e) { check('live run', false, e.message) }
  finally { C.close(); await sleep(1500) }
  done();
})();
function done() { console.log(`\nun174b_test: ${ok.length} ok, ${fail.length} failed`); process.exitCode = fail.length ? 1 : 0 }
