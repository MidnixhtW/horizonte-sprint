/* arteVoice_test: unit checks of tools/arte/arteVoice.js, then the built page in headless Edge (fresh save, fake pad), hearing what really plays.
   Clips for the test: three existing recordings under temporary texts in a throwaway folder in TEMP (built into the test page only), and,
   while the page runs, voice-map entries that lend other embedded recordings to lines that have none yet.
   Usage: node tools/arte/arteVoice_test.js [base.html] [port]   (default cur/arte_base.html 9413). SHOTS=<dir> also writes screenshots.
   READY=<page> tests a page that already has the step (built with FIX=<folder> as its audio folder). */
const fs = require('fs'), path = require('path'), os = require('os');
const TOOLS = path.dirname(__dirname), ROOT = path.dirname(TOOLS);
const V = require('./arteVoice.js'), { launch, sleep } = require(path.join(TOOLS, 'cdp150.js'));
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + JSON.stringify(info).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const PLAYER = 'Mj3DqkaO7pGoLz6e6049', A = 'SsO7anq9lnFq4QW8bfch', K = 'Y4HwpMNrBWN5dFKi5Lw8', J = 'heUagVbSyc7SphaYWFT3', BOX = 'Tranquilo, te hablo despacito.';
const OLD1 = 'Su acento es mejor de lo que cree. Siga hablando.', OLD2 = '¡Centro, Bazurto, Manga! ¡Súbase, que hay puesto!', OLD3 = "¿Pa' dónde vas, mi llave? Te llevo.", BUS = 'Ayudante de buseta · Bazurto';
const SRC = path.join(ROOT, 'audio', 'v184');

const FIX = process.env.FIX || fs.mkdtempSync(path.join(os.tmpdir(), 'arteVoiceFix_'));
const sizes = {};
for (const f of fs.readdirSync(SRC)) if (/\.mp3$/.test(f)) sizes[fs.statSync(path.join(SRC, f)).size] = (sizes[fs.statSync(path.join(SRC, f)).size] || []).concat(f);
/* recordings whose size names them */
const uniq = Object.keys(sizes).map(Number).filter(k => sizes[k].length === 1).sort((a, b) => a - b).map(k => sizes[k][0]);
const BASE = process.argv[2] || path.join(ROOT, 'cur', 'arte_base.html');
let html = fs.readFileSync(process.env.READY || BASE, 'utf8');
/* the steps that come before this one in the chain */
if (!process.env.READY) for (const k of ['arteUI', 'arteArt', 'arteLevel', 'arteLines']) if (!html.includes('<meta name="' + k + '"')) { const r = require('./' + k + '.js').patch(html, { log: {} }); html = typeof r === 'string' ? r : r.s || r.html }
const JUAN = (/\["(¿Cómo está (?:tu|su) familia\?)","How is your family\?"\]/.exec(html) || [])[1], TAKEN = html.includes(JSON.stringify(JUAN) + ':["');
const HAD = html.includes(JSON.stringify(BOX) + ':["');
const T3 = [
  { id: 'T1', file: 'TFIX_1.mp3', text: 'Un tinto sin azúcar y una arepa, por favor.', speaker: 'Andrés', voice_id: A, status: 'ok' },
  { id: 'T2', file: 'TFIX_2.mp3', text: 'No quiero pelear. Hablemos.', speaker: 'player', voice_id: PLAYER, status: 'ok' },
  { id: 'T3', file: 'TFIX_3.mp3', text: JUAN, speaker: 'Padre Juan', voice_id: K, status: 'ok' },
  /* one file for three women; one text for two people; a reply on the prize page; a town line two people say; a companion's remark */
  ...['Abuela Carmen', 'Doña Rosa', 'Doña Lucía'].map((speaker, i) => ({ id: 'T6' + i, file: 'TFIX_6.mp3', text: '¿Cómo le fue con mi encargo?', speaker, voice_id: J, status: 'ok' })),
  { id: 'T7', file: 'TFIX_7.mp3', text: 'Me alegra que pueda escribirle.', speaker: 'Narrador', voice_id: A, status: 'ok' },
  { id: 'T8', file: 'TFIX_8.mp3', text: 'Me alegra que pueda escribirle.', speaker: 'player', voice_id: PLAYER, status: 'ok' },
  { id: 'T9', file: 'TFIX_9.mp3', text: 'De nada', speaker: 'player', voice_id: PLAYER, status: 'ok' },
  { id: 'TA', file: 'TFIX_A.mp3', text: BOX, speaker: 'Andrés', voice_id: A, status: 'ok' },
  { id: 'TB', file: 'TFIX_B.mp3', text: BOX, speaker: 'Emily', voice_id: 'ZBwnRDv8bTJaHNXcXHiA', status: 'ok' },
  { id: 'TC', file: 'TFIX_C.mp3', text: 'Qué bonito está el barrio.', speaker: 'Emily', voice_id: 'ZBwnRDv8bTJaHNXcXHiA', status: 'ok' },
  /* two people with an older clip in another voice: the new one wins for them, and only for them */
  { id: 'TD', file: 'TFIX_D.mp3', text: OLD1, speaker: 'Piloto Mejía', voice_id: J, status: 'ok' },
  { id: 'TE', file: 'TFIX_E.mp3', text: OLD2, speaker: BUS, voice_id: J, status: 'ok' },
  { id: 'TF', file: 'TFIX_F.mp3', text: OLD3, speaker: BUS, voice_id: J, status: 'ok' }];
/* a file per recording, not per row */
const FILES = [...new Set(T3.map(e => e.file))], NF = FILES.length;
FILES.forEach((f, i) => fs.copyFileSync(path.join(SRC, uniq[i]), path.join(FIX, f)));
fs.writeFileSync(path.join(FIX, 'manifest.json'), JSON.stringify(T3.concat([
  { id: 'T4', file: 'TFIX_4.mp3', text: 'Esta frase no sale en ninguna pantalla.', speaker: 'Andrés', voice_id: A, status: 'ok' },
  { id: 'T5', file: 'TFIX_5.mp3', text: 'Solo un agua y un pan, gracias.', speaker: 'Baye', voice_id: 'x', status: 'failed' }])));
const name = {}; FILES.forEach(f => name[fs.statSync(path.join(FIX, f)).size] = f); uniq.slice(NF).forEach(f => name[fs.statSync(path.join(SRC, f)).size] = f);

const SPY = `(()=>{const N=${JSON.stringify(name)},U={},O=URL.createObjectURL;URL.createObjectURL=function(b){const u=O.apply(this,arguments);U[u]=N[b&&b.size]||("size "+(b&&b.size));return u};
  window.__log=[];window.__els=new Set();const P=HTMLMediaElement.prototype,pl=P.play,pa=P.pause,nm=a=>U[a.src]||"";
  P.play=function(){const n=nm(this);if(n){const over=[...__els].filter(a=>a!==this&&!a.paused&&!a.ended).map(nm);__log.push({e:"play",n,over,t:Math.round(performance.now())});if(!__els.has(this)){__els.add(this);this.addEventListener("ended",()=>__log.push({e:"end",n,t:Math.round(performance.now())}))}}return pl.apply(this,arguments)};
  P.pause=function(){const n=nm(this);if(n&&!this.paused&&!this.ended)__log.push({e:"cut",n,t:Math.round(performance.now())});return pa.apply(this,arguments)};
  window.__dev={speak:0,utter:0};SpeechSynthesis.prototype.speak=function(){__dev.speak++};const SU=window.SpeechSynthesisUtterance;window.SpeechSynthesisUtterance=function(t){__dev.utter++;return new SU(t)};
  window.__toasts=[];/* "size n": a neighbour on the map, not one of these lines */window.__plays=()=>__log.filter(x=>x.e==="play"&&!/^size/.test(x.n)).map(x=>x.n);window.__quiet=()=>[...__els].every(a=>a.paused||a.ended)})()`;

(async () => {
  let page = process.env.READY, own = false;
  if (!page) {
    let s = html; html = null;
    const l0 = {}; let o = V.patch(s, { dir: path.join(FIX, 'none'), log: l0 });
    check('no manifest: the step still applies, no clip', l0.tags === 0 && o.includes(V.MARK), l0);
    let twice = ''; try { V.patch(o, {}) } catch (e) { twice = e.message }
    check('refuses to apply twice', /already applied/.test(twice)); o = null;
    const log = {}; s = V.patch(s, { dir: FIX, log });
    check(NF + ' ok clips in, second speakers under their own key; the not-ok one ignored, the unshown one listed', log.tags === NF && log.own === 7 + (TAKEN ? 1 : 0) + (HAD ? 1 : 0) && log.unshown.length === 1 && /^T4/.test(log.unshown[0]), log);
    check('no device speech left in the Barrio, Vida and Casa layers', V.LAYERS.every(([id]) => { const i = s.indexOf('<script id="' + id + '">'); return i > 0 && !/SpeechSynthesisUtterance|getVoices|speechSynthesis/.test(s.slice(i, s.indexOf('</script>', i))) }));
    page = path.join(ROOT, 'out', 'arte_arteVoice.html'); own = true; fs.writeFileSync(page, s); s = null;
  }
  const C = await launch(+process.argv[3] || 9413);
  const ev = async x => { const r = await C.ev(x); if (typeof r === 'string' && r.startsWith('ERR')) throw new Error(r + ' in ' + x.slice(0, 120)); return r };
  const shot = async n => { if (!process.env.SHOTS) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, n + '.png'), Buffer.from(r.result.data, 'base64')) };
  const plays = () => ev('__plays()'), clear = () => ev('__log.length=0;1');
  const until = async (n, ms = 16000) => { const t = Date.now(); while (Date.now() - t < ms) { if ((await plays()).length >= n) break; await sleep(100) } return plays() };
  const quiet = async (ms = 16000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev('__quiet()')) return true; await sleep(120) } return false };
  const click = id => ev(`(()=>{const b=document.querySelector('#hzr [data-hzr="${id}"]:not([disabled])');if(!b)return false;b.click();return true})()`);
  const state = () => ev(`JSON.stringify([mode,!!dlgOpen,document.hidden,[...document.querySelectorAll('body>*')].filter(e=>e.getClientRects().length&&getComputedStyle(e).position==='fixed').map(e=>e.id+'.'+e.className).slice(0,9),(document.querySelector('#view').innerText||'').slice(0,160)])`);
  const has = id => ev(`!!document.querySelector('#hzr [data-hzr="${id}"]')`);
  const lend = async map => ev(`Object.assign(HZvm88,${JSON.stringify(Object.fromEntries(Object.entries(map).map(([t, f]) => [t, [f, 0, null]])))});1`);
  /* back on the map, no route running: arriving somewhere opens a dialogue of its own */
  const world = async () => { await ev('try{clearNav()}catch(_){}autoWalk=false;held=null;HZvoz.stop();toWorld();1'); await quiet(); await clear() };
  const LINE = '.vida-line,.hzr-line,.vida-intent b,.casa-dialogue h2', ANS = '.vida-feedback b,.vida-message,.hzr-reaction p,.vida-result h2';
  const text = sel => ev(`(()=>{const e=document.querySelector('#hzr')&&[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.closest('#hzr'));if(!e)return '';const c=e.cloneNode(true);c.querySelectorAll('small,kbd,.hzr-letter').forEach(x=>x.remove());return c.textContent.replace(/[«»]/g,'').replace(/\\s+/g,' ').trim()})()`);
  /* walk through once without a sound and read the words: line, reply, answer */
  const peek = async (open, id, answer) => { await ev('st.prog.voice=false;1'); await ev(open + ';1'); await sleep(150); const a = await text(LINE); if (!id) { await ev('st.prog.voice=true;1'); return [a] }
    const b = await text('[data-hzr="' + id + '"]' + (await ev(`!!document.querySelector('#hzr [data-hzr="${id}"] b')`) ? ' b' : '')); await click(id); await sleep(150); const c = await text(answer || ANS); await ev('try{clearNav()}catch(_){}autoWalk=false;toWorld();st.prog.voice=true;1'); return [a, b, c] };
  try {
    await C.load(page, {});
    await sleep(2500);
    /* a fresh save starts with Emily's first talk: play through it, so nothing opens by itself later */
    /* talks and notices raised while walking wait in a queue and come up one by one after the walk (flush164f), closing the screen that is open */
    const calm = 'try{clearNav()}catch(_){}autoWalk=false;held=null;';
    for (let i = 0, still = 0; i < 160 && still < 20; i++) { if (await ev(calm + 'mode!=="world"||!!dlgOpen')) { still = 0; await C.press(0) } else still++; await sleep(400) }
    check('the start is over', await ev('mode==="world"&&!dlgOpen')); 
    await ev(SPY);
    await ev('const _t=toast;toast=function(m){__toasts.push(String(m));return _t.apply(this,arguments)};1');
    /* recordings to lend: not a voice that belongs to one person */
    const L = await ev(`(()=>{const F=TZ72.FV,ok=${JSON.stringify(uniq.slice(NF))};return ok.filter(f=>/^[JAKM]$/.test(F[f]||"")).slice(0,14)})()`);
    check('recordings to lend', L.length === 14, L.length);
    const nolap = async n => { const l = await ev('__log'); check(n + ': one voice at a time', l.filter(x => x.e === 'play').every(x => !x.over.length), l.map(x => x.e + ' ' + x.n)) };

    console.log('Vida dialogue');
    const V0 = 'st.vida=null;HZVida.debug.S().enabled=true;HZVida.talkInside("boone")', w1 = await peek(V0, 'choice0');
    check('words of the dialogue', w1.every(Boolean), w1); await lend({ [w1[0]]: L[0], [w1[1]]: L[1], [w1[2]]: L[2] });
    await world(); await ev(V0 + ';1');
    check('the line is heard when the dialogue opens', JSON.stringify(await until(1)) === JSON.stringify([L[0]]), await plays());
    check('Escuchar is there', await has('listen')); await shot('vida_dialogue');
    await click('english'); await sleep(250); await click('english'); await click('hint'); await sleep(900);
    check('English and hint do not say it again', (await plays()).length === 1, await plays());
    await C.press(4); check('LB says it again', (await until(2)).length === 2, await plays());
    await sleep(700); await click('choice0');
    const p1 = await until(4);
    if (p1.length < 4) console.log('    after the choice:', await state());
    check('the reply, then the answer to it', JSON.stringify(p1.slice(2)) === JSON.stringify([L[1], L[2]]), p1);
    let lg = await ev('__log'); check('the reply is heard to its end first', lg.findIndex(x => x.e === 'end' && x.n === L[1]) >= 0 && lg.findIndex(x => x.e === 'end' && x.n === L[1]) < lg.findIndex(x => x.e === 'play' && x.n === L[2]));
    await nolap('dialogue');

    console.log('Leaving');
    await world(); await ev('HZVida.debug.S().step=0;HZVida.talkInside("boone");1'); const lv = await until(1, 5000); if (!lv.length) console.log('    nothing heard; on screen:', await ev('mode+" | "+document.body.innerText.slice(0,500)')); await sleep(600); await ev('__press(1,220)'); await sleep(400);
    if (!(await ev('mode==="world"'))) console.log('    B did not leave:', await state(), await ev('JSON.stringify(__gp.buttons.map(b=>+b.pressed))'));
    check('B ends the line', lv.length === 1 && await ev('mode==="world"&&__quiet()'), await ev('__log'));
    await clear(); await ev('HZVida.debug.S().step=0;HZVida.talkInside("boone");1'); check('opened again, heard again', (await until(1)).length === 1); await world();
    /* a reply that goes back to the map */
    const V1 = 'HZVida.debug.S().step=9;HZVida.debug.S().affinity={};HZVida.talkInside("boone")', w2 = await peek(V1, 'choice0'); await lend({ [w2[0]]: L[3], [w2[1]]: L[13] }); await world(); await ev(V1 + ';1'); await until(1); await sleep(400);
    const casual = await ev('[...document.querySelectorAll("#hzr .vida-option b")].map(b=>b.textContent)'); await click('choice0'); await sleep(900);
    const p2 = await ev('__log'); check('a reply that ends the talk is heard once on the map', await ev('mode') === 'world' && p2.filter(x => x.e === 'play').length === 2 && !(await ev('__quiet()')), [casual, p2.map(x => x.e + ' ' + x.n)]);

    console.log('Café');
    await quiet(); await world(); await ev('HZVida.debug.S().mem={};HZVida.debug.S().activity=null;HZVida.debug.startCafe(true);1');
    check('the order is heard (built-in clip)', (await until(1))[0] === 'TFIX_1.mp3', await plays());
    await click('item-tinto'); await click('item-arepa'); await click('english'); await sleep(900); check('filling the tray is silent', (await plays()).length === 1, await plays());
    await lend({ '¡Perfecto!': L[4] }); await click('serve'); check('the answer to the order is heard', (await until(2))[1] === L[4], await plays());
    await click('next'); await sleep(700);
    check('an order without a clip: no Escuchar, no LB hint, no message', !(await has('listen')) && !(await ev('/LB/.test(document.querySelector("#hzr footer").textContent)')) && !(await ev('__toasts.some(t=>/Audio no disponible/.test(t))')) && (await plays()).length === 2, await ev('document.querySelector("#hzr footer").textContent'));
    await C.press(4); await sleep(300); check('LB there says nothing and shows nothing', (await plays()).length === 2 && !(await ev('__toasts.some(t=>/udio/.test(t))'))); await shot('cafe_no_clip'); await nolap('café');

    console.log('Market');
    const w3 = await peek('HZVida.debug.S().activity=null;HZVida.debug.startMarket(true)', 'polite'); check('words of the market', w3.every(Boolean), w3); await world(); await lend({ [w3[0]]: L[5], [w3[1]]: L[6], [w3[2]]: L[7] });
    await ev('HZVida.debug.S().activity=null;HZVida.debug.startMarket(true);1'); await until(1); await click('buy-pan'); await sleep(800);
    check('the market line is heard once', JSON.stringify(await plays()) === JSON.stringify([L[5]]), await plays());
    await click('polite'); const p3 = await until(3); check('the haggle, then the answer', JSON.stringify(p3.slice(1)) === JSON.stringify([L[6], L[7]]), p3); await nolap('market');

    console.log('Fight');
    await world(); await lend({ 'Se prepara para embestir.': L[8], 'Se protege detrás de su escudo.': L[9], 'Baja la guardia y queda expuesto.': L[10], '¡Atacas!': L[11] });
    await ev('HZVida.debug.S().activity=null;HZVida.debug.startFight(true);1');
    const CH = { [L[8]]: 'guard', [L[9]]: 'focus' }; let turns = 0, heard = 0, parley = null, strike = null, same = 0, before = '';
    for (; turns < 14 && !(parley && strike); turns++) { const said = (await until(1, 4000))[0], want = { 'Se prep': L[8], 'Se prot': L[9], 'Baja la': L[10] }[(await text('.vida-intent b')).slice(0, 7)]; if (said === want) heard++; else console.log('    turn', turns + 1, 'said', said, 'want', want, await state()); if (said === before) same++; before = said;
      const mv = CH[want] || (parley ? 'strike' : 'parley'); await click(mv); if ((mv === 'parley' && !parley) || mv === 'strike') { const p = [(await until(2, 5000))[1], await ev('document.querySelector(".vida-feedback b").textContent')]; if (mv === 'parley') parley = p; else strike = p } else await sleep(500);
      if (mv === 'parley' || mv === 'strike') await nolap('fight turn ' + (turns + 1)); await ev('HZvoz.stop();1'); await clear(); if (!(await click('next'))) { if (parley && strike) { turns++; break } before = ''; await sleep(200); await ev('HZvoz.stop();HZVida.debug.S().side=null;HZVida.debug.S().activity=null;HZVida.debug.startFight(true);1') } }
    check('every turn says its intent once, also when it is the same as before', heard === turns, { turns, heard, same });
    check('«No quiero pelear. Hablemos.» is found without its quotes (built-in clip)', parley && parley[0] === 'TFIX_2.mp3', parley);
    check('«¡Atacas! −8 HP» is found without its number', strike && strike[0] === L[11], strike);

    console.log('Casa');
    const c0 = await ev('(()=>{const c=CasaData.chats,r=c.ruiz,z=r.choices[0];return [r.line[0],z[0],z[2],c.bell.line[0],CasaData.favors.find(f=>f.npc==="bell").line,CasaData.recipes[0].line]})()');
    await world(); await lend({ [c0[0]]: L[0], [c0[1]]: L[1], [c0[2]]: L[2], [c0[3]]: L[3], [c0[4]]: L[4], 'Claro, con gusto.': L[5], [c0[5]]: L[6] });
    await ev('HZCasa.debug.openChat("ruiz");1'); await until(1); await click('english'); await sleep(700); check('the chat line once', JSON.stringify(await plays()) === JSON.stringify([L[0]]), await plays()); await shot('casa_chat');
    await click('choice0'); const c1 = await until(3); check('the reply once, then the answer', JSON.stringify(c1.slice(1)) === JSON.stringify([L[1], L[2]]), c1);
    await quiet(); await click('next'); const c2 = await until(4); check(TAKEN ? 'a text another person already says: Padre Juan is heard in his own clip' : 'the next question of Padre Juan (built-in clip)', c2[3] === 'TFIX_3.mp3', c2); await nolap('chat');
    await world(); await ev('HZCasa.debug.openChat("bell");1'); await until(1); await click('favor'); const g1 = await until(2); check('the favour is heard', g1[1] === L[4], g1);
    await click('accept'); const g2 = await until(3); await sleep(900); check('the reply is heard; back in the chat its first line is not said again', g2[2] === L[5] && (await plays()).length === 3, await plays());
    await quiet(); await world(); await ev('HZCasa.debug.cooking();1'); await sleep(200); await click('arepa'); await until(1); await click('corn'); await click('cheese'); await sleep(700); check('the recipe is heard once', JSON.stringify(await plays()) === JSON.stringify([L[6]]), await plays());

    console.log('Barrio');
    await world(); const B = await ev('(()=>{const n=HZBarrioRebuild.debug.chapters[0].steps[0];return [n.line,n.options[0][0],n.options[0][1]]})()');
    await ev('for(const k in HZvm88)if(HZvm88[k][0]==='+JSON.stringify(L[7])+')delete HZvm88[k];1'); await lend({ [B[0]]: L[7], [B[1]]: L[8], [B[2]]: L[9], '¿Dónde está la carta?': L[10] });
    await ev('st.vida.enabled=false;st.barrioRebuild=null;HZBarrioRebuild.state();talkTo(NPCS.find(n=>n.id==="boone"));1');
    check('the scene line is heard', (await until(1))[0] === L[7], await plays()); check('Escuchar in the scene', await has('listen')); await click('english'); await sleep(600); await shot('barrio_scene');
    await ev(`(()=>{[...document.querySelectorAll("#hzr .hzr-options button")].find(b=>b.textContent.includes(${JSON.stringify(B[1])})).click()})();1`);
    const b1 = await until(3); check('the reply, then the answer', JSON.stringify(b1) === JSON.stringify([L[7], L[8], L[9]]), b1); await nolap('scene');
    await world(); await ev('Object.assign(st.barrioRebuild,{ch:1,step:2,pending:true});talkTo(NPCS.find(n=>n.id==="okafor"));1'); await sleep(400);
    check('choosing an action is silent', (await plays()).length === 0); await click('move-guard'); check('the duel line is heard, without its quotes', (await until(1))[0] === L[10], await plays());
    await click('change'); await click('move-strike'); await click('english'); await sleep(700); check('changing the action does not say it again', (await plays()).length === 1, await plays());

    console.log('Duel line two people say');
    await world(); await ev('Object.assign(st.barrioRebuild,{ch:5,step:0,pending:true});talkTo(NPCS.find(n=>n.id==="okafor"));1'); await sleep(300);
    const duel = await ev('(()=>{let g=0;while(g++<9){const m=document.querySelector("#hzr [data-hzr=move-guard]");if(!m)return "no moves "+g;m.click();const l=document.querySelector("#hzr .hzr-line").textContent;if(/escribirle/.test(l))return "ok";[...document.querySelectorAll("#hzr .hzr-options button")].find(b=>/Todo salió|Todavía no quiero|Ya podemos|Algo de tomar/.test(b.textContent)).click();if(document.querySelector("#hzr .hzr-reaction").textContent.length<3)return "?";document.querySelector("#hzr [data-hzr=next]").click()}return "none"})()');
    if (duel !== 'ok') console.log('    on screen:', await ev('document.querySelector("#hzr").innerText.slice(0,600)'));
    check('the last duel reaches «Me alegra que pueda escribirle.», with Escuchar', duel === 'ok' && await has('listen'), duel);
    check('it is heard in the narrator\'s clip', (await until(1, 5000)).pop() === 'TFIX_7.mp3', await plays());

    console.log('Casa favour');
    for (const [who, id] of [['bell', 'arepa'], ['marsh', 'fish'], ['tate', 'memory']]) {
      await world(); await ev(`HZCasa.debug.S().favors={${id}:"active"};Object.assign(HZCasa.debug.S().inv,{arepa:1,fish:1,relic:1});HZCasa.debug.openChat("${who}");1`); await sleep(150); await click('favor');
      check('favour of ' + who + ': the question is heard, Escuchar is there', await (async () => { for (let i = 0; i < 40; i++) { if ((await plays()).includes('TFIX_6.mp3')) return true; await sleep(100) } })() && await has('listen'), await plays());
      await sleep(300); await ev('HZvoz.stop();1'); await quiet(); await clear(); await click('accept'); await sleep(150); await quiet(); await clear(); await click('done'); check('«De nada» is heard', (await until(1, 4000))[0] === 'TFIX_9.mp3', await plays());
    }

    console.log('Town talk box');
    await ev('HZBarrioRebuild.state().enabled=false;st.vida.enabled=false;1');
    const dlg = async (who, t) => { await world(); await ev(`dialog([{who:${JSON.stringify(who)},t:${JSON.stringify(t)}}],()=>{});1`); await sleep(700); return plays() };
    const shut = () => ev('document.querySelector("#dlg")._cb=null;showLine();1');
    check('Andrés says it in his clip', JSON.stringify(await dlg('Andrés', BOX)) === '["TFIX_A.mp3"]', await plays());
    await shut(); await sleep(150); check('closing the box stops him', !(await ev('dlgOpen')) && await ev('__quiet()'), await ev('__log'));
    check('Emily says it in hers', JSON.stringify(await dlg('Emily', BOX)) === '["TFIX_B.mp3"]', await plays()); await shut();
    check('Doña Rosa has none: silent', (await dlg('Doña Rosa', BOX)).length === 0, await plays()); await shut();
    check('English after the line does not matter', JSON.stringify(await dlg('Andrés', BOX + " (Easy.) Play a story or a scene and I'll have words for you.")) === '["TFIX_A.mp3"]', await plays());
    /* the game joins a second sentence to a greeting */
    for (const [who, tail, want] of [['Andrés', ' Juega una escena y después hablamos.', 'A'], ['Emily', ' Juega una escena y después hablamos.', 'B'], ['Andrés', ' Juegue una escena y después hablamos.', 'A'], ['Emily', ' Ayer te prometí una pregunta.', 'B'], ['Andrés', ' Ayer le prometí una pregunta.', 'A'], ['Emily', ' (Easy.) Ayer te prometí una pregunta. (I promised you a question yesterday.)', 'B'], ['Andrés', ' ¿Se acuerda de ayer?', 'A']]) {
      await shut(); check(who + ':' + tail, JSON.stringify(await dlg(who, BOX + tail)) === JSON.stringify(['TFIX_' + want + '.mp3']), await plays()) }
    await shut(); await ev(`(window.HZcostOrig=window.HZcostOrig||{})["Zz má' despacito. Juega una escena y después hablamos."]=${JSON.stringify(BOX + ' Juega una escena y después hablamos.')};1`);
    check('the same in the coast accent of the higher levels', JSON.stringify(await dlg('Emily', "Zz má' despacito. Juega una escena y después hablamos.")) === '["TFIX_B.mp3"]', await plays());
    await shut(); check('a second sentence lends nobody a voice', (await dlg('Doña Rosa', BOX + ' Juega una escena y después hablamos.')).length === 0, await plays());
    await shut(); check('Mejía says her older line in her new clip', JSON.stringify(await dlg('Piloto Mejía', OLD1)) === '["TFIX_D.mp3"]', await plays());
    await shut(); check('and is never lent the older voice', !(await ev('HZvoz.ask("Tu acento está mejor de lo que crees. Sigue hablando.","Piloto Mejía")')));
    await shut(); check('the helper of Bazurto in the new clip', JSON.stringify(await dlg(BUS, OLD2)) === '["TFIX_E.mp3"]', await plays());
    const other = await ev(`[HZvoz.ask(${JSON.stringify(OLD2)},"Ayudante de buseta · Manga"),HZvoz.ask(${JSON.stringify(OLD3)},"Mototaxista")]`); check('the other helpers and the mototaxista keep the older one', other[0] === OLD2 && other[1] === OLD3, other);
    await shut(); await world(); await ev('HZride98(NPCS.find(n=>n.n===' + JSON.stringify(BUS) + ').id);1'); await sleep(300); await ev('document.querySelector("[data-to98]").click();1'); check('her question on the bus page', (await until(1, 3000))[0] === 'TFIX_F.mp3', await plays()); await world();
    await clear(); await shut(); await ev(`dialog([{who:"Emily",t:${JSON.stringify(BOX)}}],()=>{});document.querySelector("#dlg")._cb=null;showLine();document.querySelector("#dlg").hidden||showLine();1`); await sleep(600); check('closed before it began: nothing', (await plays()).length === 0, await plays());
    /* the player's reply that opened the way back is not cut */
    await world(); await lend({ 'zz respuesta': L[2] }); await ev(`dialog([{who:"Doña Rosa",t:${JSON.stringify(BOX)}}],()=>{});1`); await sleep(300); await ev('HZplayLine("zz respuesta");1'); await sleep(200); await shut(); await sleep(100); check('any voice started in the box ends with it', await ev('__quiet()'));
    /* the older clips: asked in the box with nobody's name, and with their owner's, each one gives itself */
    const old = await ev(`(()=>{const V=HZvm88,N=HZvoz,ks=Object.keys(V).filter(k=>!/^(TFIX|A186)/.test(V[k][0])),bad=[];const OW={E:"Emily",T:"Tía Tachi",N:"Señorita Rina",B:"Baye",L:"Tari",O:"Fredo"};
      for(const k of ks)for(const who of ["",OW[TZ72.FV[V[k][0]]]||""]){const x=N.ask(k,who);if(!x||V[x][0]!==V[k][0]||V[x][1]!==V[k][1])bad.push([k,who,x])}return [ks.length,bad.length,bad.slice(0,5)]})()`);
    check('every older line still plays its own older clip', old[0] >= 1750 && old[1] === 0, old);

    console.log('Friend page, street chatter');
    await world(); await ev('frNow=NPCS.find(n=>n.id==="marsh");frQuiz=null;openScreen(renderFriend);1'); const f1 = await ev('new Promise(r=>setTimeout(()=>r([...__els].filter(a=>!a.paused).length),700))');
    await ev('__press(1,150)'); await sleep(350); if (!(await ev('mode==="world"'))) await ev('document.getElementById("frx").click();1'); await sleep(250); check('a friend page: heard, and it ends when the page closes', f1 === 1 && await ev('mode==="world"&&__quiet()'), [f1, await ev('mode')]);
    await ev('st.vida.enabled=true;HZVida.debug.S().step=0;1'); await world(); await ev('HZplayLine("zz otra voz2");1'); await lend({ 'zz otra voz2': L[12] }); await ev('HZplayLine("zz otra voz2");HZvoz.street();1'); await sleep(900); const t1 = await ev('performance.now()'); await ev('HZVida.talkInside("boone");1');
    const s1 = await until(2, 5000), lg2 = await ev('__log'), at = (lg2.find(x => x.e === 'play' && x.n === L[0]) || {}).t;
    check('street chatter fades out for the line of a new screen', s1.length === 2 && at - t1 < 700 && lg2.filter(x => x.e === 'cut').length === 1 && lg2.every(x => !(x.over || []).length), [Math.round(at - t1), lg2.map(x => x.e + ' ' + x.n)]);
    check('and its volume is back', await ev('[...__els].every(a=>a.volume===1)'));
    await world(); await ev('HZCasa.debug.S().friend="boone";HZCasa.debug.S().walk=23;HZCasa.debug.enterRoom("casa_hogar");1'); await ev('(async()=>{for(const d of ["up","down","left","right","up","left"]){if(HZCasa.debug.S().walk>=24)break;HZCasa.moveRoom(d);await new Promise(r=>setTimeout(r,60))}})()'); check('a companion\'s remark on a walk is heard', (await until(1, 3000))[0] === 'TFIX_C.mp3', await plays()); await ev('HZCasa.debug.S().friend=null;1');

    console.log('Voice off, other voices');
    await world(); await ev('st.prog.voice=false;st.vida.enabled=true;HZVida.debug.S().step=0;HZVida.talkInside("boone");1'); await sleep(900); check('voices off: silence and no Escuchar', (await plays()).length === 0 && !(await has('listen')));
    await ev('st.prog.voice=true;1'); await world();
    /* another recorded voice is sounding when a dialogue opens */
    await lend({ 'zz otra voz': L[12] }); await ev('HZplayLine("zz otra voz");HZVida.debug.S().step=0;HZVida.talkInside("boone");1'); await until(2); lg = await ev('__log');
    check('a dialogue waits for a voice that is already sounding', lg[0].n === L[12] && !lg.some(x => x.e === 'cut' || (x.over || []).length) && lg.some(x => x.e === 'play' && x.n === L[0]), lg.map(x => x.e + ' ' + x.n));
    await world(); await ev('try{sayES("texto sin grabación")}catch(e){};1'); await sleep(200);
    const legacy = await ev('Object.assign({own:Object.getOwnPropertyNames(speechSynthesis)},__dev)');
    check('nothing in the page reaches device speech, old screens included', legacy.speak === 0 && legacy.own.includes('speak'), legacy);
    check('no errors in the page', !C.exc.length && !C.cons.length, [C.exc, C.cons]);
  } catch (e) { check('ran to the end', false, e.message) }
  C.close(); await sleep(5000);
  if (own && !process.env.KEEP) fs.rmSync(page, { force: true });
  if (!process.env.FIX) fs.rmSync(FIX, { recursive: true, force: true });
  console.log(`\narteVoice_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0);
})();
