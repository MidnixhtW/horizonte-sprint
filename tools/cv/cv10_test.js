/* cv10 on the real page.
   node tools/cv/cv10_test.js [page] [port]      SHOTS=folder for pictures

   The check is played four times with the pad. On the page as it ships: once with a 30 fps limit, a drifting
   stick, a weak motor that is not felt and a six-second sleep; once at the largest text size with a stick that is
   never let go, no rumble and an app that reports the sleep; once cut short in the middle of its last step.
   Then on a page with only cv00 and this build, pressing nothing but A and B.
   What cannot be done to a headless page is faked and the check says so: frames are held back to every second
   one, and the sleep is six seconds in which the page gets neither a frame nor a timer. */
const fs = require('fs'), path = require('path'), assert = require('assert'), { spawnSync } = require('child_process');
const { start, sleep, BASE, ROOT } = require('./t.js');
const chain = require('./chain.js'), CODE = require('./cv10_code.js');
const A = 0, B = 1, X = 2, Y = 3, MENU = 9, DOWN = 13, RIGHT = 15;
const CAPS = [90, 60, 45, 40, 30];

/* frames are handed out on every __div-th display frame only; 1 is as the display gives them */
const HOLD_FRAMES = `(()=>{if(window.__div)return 1;window.__div=1;const ra=window.requestAnimationFrame.bind(window),ca=window.cancelAnimationFrame.bind(window);let q=[],n=0,id=1e9;
window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{if(i<1e9)return ca(i);q=q.filter(x=>x[0]!==i)};
(function pump(t){ra(pump);if(++n%window.__div)return;const a=q;q=[];for(const x of a){try{x[1](t)}catch(e){console.error(e)}}})(0);return 1})()`;
const FREEZE = ms => `(()=>{const t=Date.now();while(Date.now()-t<${ms}){}return 1})()`;
/* btns: everything on the screen that answers a key, as the router names it (yes A, back B, hint X, english Y) */
const SCREEN = `(()=>{const h=document.querySelector("#hzr.hzcv10");if(!h)return {on:false,step:"",text:"",btns:[],focus:"",wait:false,foot:"",code:""};const f=h.querySelector(".hzr-focus");
return {on:true,step:(h.querySelector(".hzcv10-step")||{textContent:""}).textContent,text:h.querySelector(".hzcv10-mid").innerText,btns:[...h.querySelectorAll("[data-hzr]")].filter(b=>!b.hidden).map(b=>b.dataset.hzr),focus:f?f.dataset.hzr:"",wait:h.querySelector(".hzcv10-mid").hasAttribute("data-wait"),foot:h.querySelector("footer").innerText.replace(/\\s+/g," ").trim(),code:[...h.querySelectorAll(".hzcv10-code span")].map(s=>s.textContent).join(" \u00b7 ")}})()`;
/* smallest text of the check's screen; the sample line of step 1 is drawn at the game's own small size on purpose */
const SMALLEST = `(()=>{const root=document.querySelector("#hzr.hzcv10");if(!root)return {px:0,where:"no check screen"};let m=999,w="";const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
while(n=tw.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||e.closest(".hzcv10-sample")||!e.getClientRects().length)continue;const c=getComputedStyle(e);if(c.visibility==="hidden"||+c.opacity===0)continue;
const f=parseFloat(c.fontSize);if(f<m){m=f;w=(e.className||e.tagName)+": "+n.nodeValue.trim().slice(0,30)}}return {px:m===999?0:m,where:w}})()`;
/* anything but the gold button that carries one of the game's two focus marks, or sits off the screen */
const STRAY = `[...document.querySelectorAll("#hzr.hzcv10 [data-hzr]")].filter(e=>{if(e.hidden)return false;const b=e.getBoundingClientRect();
return (!e.matches("button.gold")&&(e.classList.contains("hz-pf")||e.classList.contains("hzr-focus")))||b.left<0||b.top<0||b.right>1280||b.bottom>800}).map(e=>e.dataset.hzr+" "+e.className)`;
const SET = '({ts:st.textSize,cap:st.cv&&st.cv.cap,dz:st.cv&&st.cv.dz,rum:st.cv&&st.cv.rum,wake:st.cv&&st.cv.wake,deck:!!(st.cv&&st.cv.deck),body:(document.body.classList.contains("ts1")?1:0)+(document.body.classList.contains("ts2")?2:0)})';
const IN_SETTINGS = '!!document.querySelector("#hzr.alma-shell [data-hzr=\\"deck-check\\"]")&&mode==="screen"';

const same = (a, b) => { try { assert.deepStrictEqual(a, b); return true } catch (_) { return false } };

/* ---- the codes alone ---- */
function codeAlone(chk) {
  const facts = {
    screen: { text: 2, w: 1280, h: 800, ratio: 1.25, full: 1, gl: 2 }, pace: { fps: 40, late: 12, worst: 58, work: 7.3, tier: 0 },
    play: { fps: 40, late: 15, worst: 70, work: 8.1, secs: 600 }, pad: { all: 0, seen: 0xFBFF, drift: .04, left: .98, right: .95, up: .97, down: 1, lag: 8, dz: .12 },
    rumble: { strong: 1, weak: 0, both: 1, asked: 3, level: 2 }, sound: { voice: 1, tones: 0, state: 1, clip: 1 },
    sleep: { result: 1, gap: 10.2, mono: 0, frames: 58, audio: 1, pad: 1, save: 1, host: 0 }, save: { written: 1, flushed: 1, mirror: 1, host: 1, kb: 412 }
  };
  const code = CODE.encode(facts), back = CODE.decode(code);
  chk('a full code packs and unpacks to the same numbers', back.ok && back.sum === true && same(back.facts, facts), [code, back]);
  chk('the full code is letters, digits and dashes in ten groups, under 170 characters', /^HS64( \u00b7 [A-Z][0-9A-F-]+){9}$/.test(code) && code.length < 170, [code.length, code]);
  const aloud = code.toLowerCase().replace(/ \u00b7 /g, ',  ');
  chk('read back in small letters with commas and spaces it unpacks the same', same(CODE.decode(aloud).facts, facts) && CODE.decode(aloud).ok, aloud);
  const i = code.indexOf('P40'), wrong = code.slice(0, i) + 'P30' + code.slice(i + 3), bad = CODE.decode(wrong);
  chk('one misread digit is caught by the check group', !bad.ok && bad.sum === false && /misread/.test(bad.errors.join()), bad.errors);
  const cut = CODE.decode(code.replace(/ \u00b7 V[0-9-]+/, ''));
  chk('a group left out is named', !cut.ok && cut.errors.some(e => /group V is missing/.test(e)), cut.errors);
  const big = CODE.decode(CODE.encode({ pad: { seen: 0xFFFF, drift: -1, left: 12345678 }, pace: { fps: NaN } }));
  chk('numbers out of range are held to what a group can carry', big.ok && big.facts.pad.drift === 0 && big.facts.pad.left === 999.99 && big.facts.pace.fps === 0 && big.facts.pad.seen === 0xFFFF, big.facts);
  const text = CODE.describe(facts).join('\n');
  chk('the plain account names what failed', /not seen: L3/.test(text) && /limit 40 fps \(25 ms\)/.test(text) && /sent nothing: only the gap can be trusted/.test(text) && /weak felt no/.test(text), text);
  const run = s => spawnSync(process.execPath, [path.join(__dirname, 'cv10_code.js'), s], { encoding: 'utf8' });
  const cli = run(code), cliBad = run(wrong);
  chk('the decoder run from the command line prints the numbers (exit 0) and refuses a misread code (exit 1)', cli.status === 0 && same(JSON.parse(cli.stdout.slice(0, cli.stdout.lastIndexOf('}') + 1)), facts) && /Pace in the check/.test(cli.stdout) && cliBad.status === 1 && /ERROR/.test(cliBad.stderr), [cli.status, cliBad.status, cliBad.stderr]);

  /* the short code: one L3 never seen makes the pad 0, one tone not heard shows in S, the save is whole */
  const short = CODE.short(facts), v = CODE.readShort(short);
  chk('the short code is HS64, seven verdicts and a check group, under 50 characters: ' + short, /^HS64 \u00b7 P40 \u00b7 F2 \u00b7 M0 \u00b7 V101 \u00b7 S10 \u00b7 Z1 \u00b7 G1 \u00b7 K[0-9A-F]{2}$/.test(short) && short.length < 50, short);
  chk('it unpacks to the verdicts of the facts', v.ok && v.sum === true && same(v.v, CODE.verdicts(facts)) && same(v.v, { fps: 40, text: 2, pad: 0, strong: 1, weak: 0, both: 1, voice: 1, tones: 0, sleep: 1, save: 1 }), v);
  const whole = Object.assign({}, facts, { pad: Object.assign({}, facts.pad, { all: 1, seen: 0xFFFF }) });
  const lame = Object.assign({}, facts, { save: Object.assign({}, facts.save, { mirror: 0 }) });
  chk('pad 1 needs every button, full reach and a stick at rest; save 1 needs the mirror file when the app is there', CODE.verdicts(whole).pad === 1 && CODE.verdicts(Object.assign({}, whole, { pad: Object.assign({}, whole.pad, { dz: 0 }) })).pad === 0 && CODE.verdicts(lame).save === 0 && CODE.verdicts({}).save === 0, [CODE.verdicts(whole), CODE.verdicts(lame)]);
  const said = short.toLowerCase().replace(/ \u00b7 /g, ' '), heard = CODE.readShort(said);
  chk('read back in small letters with spaces it unpacks the same', heard.ok && same(heard.v, v.v), said);
  const off = CODE.readShort(short.replace('P40', 'P30')), odd = CODE.readShort(short.replace('V101', 'V131')), gone = CODE.readShort(short.replace(' \u00b7 Z1', ''));
  chk('a misread digit, a digit that cannot be and a missing group are each refused', !off.ok && off.sum === false && !odd.ok && /group V cannot be 131/.test(odd.errors.join()) && !gone.ok && /group Z is missing/.test(gone.errors.join()), [off.errors, odd.errors, gone.errors]);
  const cliShort = run(said), cliOff = run(short.replace('P40', 'P30'));
  chk('the command line reads the short code too (exit 0) and refuses a misread one (exit 1)', cliShort.status === 0 && /Pad: NOT complete/.test(cliShort.stdout) && /Frame limit seen: 40 fps \(25 ms\)/.test(cliShort.stdout) && /tones heard no/.test(cliShort.stdout) && cliOff.status === 1 && /misread/.test(cliOff.stderr), [cliShort.status, cliShort.stdout, cliOff.status]);
}

(async () => {
  const T = await start('cv10', 9610), C = T.C, K = T.KEY;
  const solo = path.join(ROOT, 'out', 'cv10_solo.html');
  const scr = () => T.J(SCREEN);
  const shows = async (re, ms) => { const t0 = Date.now(); let s; do { s = await scr(); if (s.on && re.test(s.text)) return s; await sleep(120) } while (Date.now() - t0 < (ms || 5000)); return null };
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(100) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  /* a press counts only once the screen takes presses: every tap of the test waits for that, as a player would */
  const armed = () => until('!document.querySelector("#hzr.hzcv10 [data-wait]")', 6000);
  const tap = async i => { await armed(); await T.tap(i) };
  const twice = async i => { await armed(); await T.tap(i, 60); await T.tap(i, 60) };
  const look = async name => {
    await armed();
    const f = await T.fit(), m = await T.J(SMALLEST), g = await T.rings(), stray = await T.J(STRAY);
    T.chk(name + ': fits 1280x800, nothing scrolls, text 16 px or more, room for the focus ring, no ring off the gold button', f.w <= 1281 && f.h <= 801 && !f.scrollers.length && !f.off.length && !stray.length && m.px >= 16 && !g.bad.length, [f, m, g.bad, stray]);
    if (process.env.SHOTS) await sleep(450);
    await T.shot('cv10_' + name.replace(/[^a-z0-9]+/gi, '_'));
  };
  const focusText = () => T.J('(f=>f?(f.innerText||"").trim():"")(document.querySelector("#hzr .hzr-focus"))');
  const padTo = async (re, dir) => { for (let i = 0; i < 10; i++) { if (re.test(await focusText())) return true; await T.tap(dir == null ? DOWN : dir); await sleep(170) } return re.test(await focusText()) };
  const openCheck = async () => {
    await T.tap(MENU); await sleep(800);
    const one = await padTo(/^Ajustes/); await T.tap(A); await sleep(700);
    const two = one && await padTo(/^Prueba del Deck/); await T.tap(A);
    return two && !!(await shows(/Unos tres minutos/, 4000));
  };
  const press = async i => { await T.ev('__gp.timestamp=performance.now();__hold(' + i + ',1)'); await sleep(110); await T.ev('__gp.timestamp=performance.now();__hold(' + i + ',0)'); await sleep(60) };
  const axes = (x, y) => T.ev('__gp.timestamp=performance.now();__axes(' + x + ',' + y + ')');
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);
  const settings = async (name, ts) => {
    if (ts != null) await T.ev('document.body.classList.toggle("ts1",' + ts + '===1);document.body.classList.toggle("ts2",' + ts + '===2);HZAlma.home();HZAlma.show("settings");1');
    await sleep(500);
    const f = await T.fit(), rows = await T.J('[...document.querySelectorAll("#hzr.alma-shell .alma-row")].map(b=>b.dataset.hzr)'), g = await T.rings();
    T.chk(name + ': six rows, «Prueba del Deck» among them, fit with nothing scrolling', rows.length === 6 && rows.includes('deck-check') && f.w <= 1281 && f.h <= 801 && !f.scrollers.length && !f.off.length && !g.bad.length, [rows, f, g.bad]);
    await T.shot('cv10_' + name.replace(/[^a-z0-9]+/gi, '_'));
  };

  try {
    codeAlone(T.chk);

    /* ---- the recorder under the game ---- */
    T.chk('a fresh save reaches the map', await T.fresh());
    T.chk('the page carries the check, the code packer and the kept pad reader', await T.J('typeof HZcv10.open==="function"&&HZcv10.code===HZcv10code&&Array.isArray(HZcv10pads())&&HZcv.has("cv10")'));
    let window1 = -1;
    for (let i = 0; i < 40 && window1 < 0; i++) { await T.ready(); if (await T.J('!!HZcv10.perf()')) window1 = i; else await sleep(700) }
    const first = await T.J('HZcv10.perf()'), kept = await T.J('st.cv.perf');
    T.chk('about ten seconds of the map give a first summary of frame pacing', window1 >= 0 && first.s >= 5 && first.s <= 40 && CAPS.includes(first.fps) && first.worst >= 1000 / first.fps - 2 && first.work > 0 && first.work < 200, first);
    T.chk('it is kept in the save as st.cv.perf, under 1 KB', !!kept && kept.fps === first.fps && kept.s === first.s && JSON.stringify(kept).length < 1024, kept);
    T.note('pacing on the map here: ' + JSON.stringify(first));
    /* with windows of half a second the summary can be watched growing */
    const mapUp = [await T.ready()];
    await T.ev('HZcv10.T.window=30;1'); await sleep(3000);
    const grew = (await T.J('HZcv10.perf()')).s;
    mapUp.push(await T.world());
    await T.ev('HZcv.emit("pause","test");1'); await sleep(400);
    const held0 = (await T.J('HZcv10.perf()')).s; await sleep(3000);
    const held1 = (await T.J('HZcv10.perf()')).s;
    mapUp.push(await T.world());
    await T.ev('HZcv.emit("resume","test");1'); await sleep(3000);
    const back = (await T.J('HZcv10.perf()')).s;
    mapUp.push(await T.world());
    await T.ev('HZcv10.T.window=600;1');
    T.chk('while the game is paused (pause sent by hand) no frame is added to it, and it goes on after the resume', grew > first.s && held1 === held0 && back > held1 && mapUp.every(Boolean), { first: first.s, grew, held0, held1, back, mapUp });
    await T.ready();

    /* ---- first run: the page as it ships ---- */
    T.chk('Menu, Ajustes, «Prueba del Deck» is reached with the pad', await openCheck(), [await scr(), await focusText()]);
    let s = await scr();
    T.chk('the first screen says what it does and offers A to start, B to go back', /pantalla, el ritmo, el control, la vibración, el sonido, la suspensión y el guardado/.test(s.text) && same(s.btns, ['yes', 'back']) && s.focus === 'yes' && !/Última prueba/.test(s.text) && s.foot === 'A Empezar B Volver', s);
    await look('intro');
    const before = await T.J(SET), p1 = await T.J('HZcv10.perf()'), tier0 = await T.J('HZgov.tier()');
    await twice(A); await sleep(700); s = await scr();
    T.chk('A pressed twice in a row starts the check and stops at step 1: the second press does not answer it', /Paso 1 de 7 · Pantalla/.test(s.step) && /Lees bien las dos líneas/.test(s.text) && (await T.J(SET)).body === 0, s);
    T.chk('from step 1 on the bottom line offers X to leave', same(s.btns, ['yes', 'back', 'hint']) && /X Salir de la prueba$/.test(s.foot), s);
    await look('step 1 text size');
    await tap(B); await sleep(500);
    const t1 = await T.J(SET);
    T.chk('B draws the same screen one size up and writes nothing yet', t1.body === 1 && t1.ts === before.ts && /Lees bien/.test((await scr()).text), t1);
    await look('step 1 one size up');

    await T.ev(HOLD_FRAMES); await T.ev('window.__div=2;1');
    const t0 = Date.now();
    await tap(A); s = await shows(/diez segundos/, 3000);
    T.chk('A takes that size and step 2 starts by itself, with nothing to press but X to leave', !!s && /Paso 2 de 7 · Ritmo/.test(s.step) && same(s.btns, ['hint']) && s.focus === '', s);
    await look('step 2 measuring');
    await T.tap(A); await T.tap(B); await T.tap(MENU); await T.tap(RIGHT); await sleep(300);
    T.chk('A, B, Menu and a direction change nothing while it measures', /diez segundos/.test((await scr()).text), await scr());
    s = await shows(/Límite visto/, 25000);
    const paceMs = Date.now() - t0;
    await T.ev('window.__div=1;1');
    T.chk('with every second frame held back (faked 30 a second) it reports a limit of 30 after about ten seconds (' + paceMs + ' ms)', !!s && /Límite visto: 30 cuadros por segundo/.test(s.text) && paceMs > 8000 && paceMs < 16000, s);
    T.chk('it shows late frames, the worst frame and the work per frame, for the check and for play', !!s && /En la prueba \(\d+ cuadros\): \d+ de cada mil llegaron tarde · el peor tardó \d+ ms · trabajo por cuadro [\d.]+ ms/.test(s.text) && /Jugando \(\d+ s\): \d+ de cada mil tarde/.test(s.text), s && s.text);
    T.chk('the frame governor was not moved by the check', await T.J('HZgov.tier()') === tier0, [tier0, await T.J('HZgov.tier()')]);
    await look('step 2 result');

    await armed(); await T.tap(RIGHT); await sleep(200); await T.tap(DOWN); await sleep(200);
    T.chk('a direction does not move the focus off the gold button', (await scr()).focus === 'yes', await scr());
    await tap(A); s = await shows(/Presiona cada botón/, 3000);
    T.chk('so A after Right and Down still means «Seguir»; step 3 has no button of its own: every press belongs to the check', !!s && /Paso 3 de 7 · Control/.test(s.step) && !s.btns.length, s);
    await axes(.12, 0);
    for (let i = 0; i < 16; i++) await press(i);
    s = await scr();
    T.chk('all sixteen buttons light up, and pressing A, B, X and Menu there leaves the step where it is', /Paso 3/.test(s.step) && await T.J('document.querySelectorAll("#hzr .hzcv10-chips span.on").length') === 16, [s.step, await T.J('document.querySelectorAll("#hzr .hzcv10-chips span.on").length')]);
    await look('step 3 buttons');
    for (let d = 0; d < 360; d += 45) { await axes(Math.cos(d * Math.PI / 180).toFixed(4), Math.sin(d * Math.PI / 180).toFixed(4)); await sleep(130) }
    await axes(.12, 0);
    s = await shows(/Zona muerta de la palanca/, 8000);
    T.chk('a stick that rests at 0.12 (faked) gets a dead zone of 0.20', !!s && /Zona muerta de la palanca: 0\.20/.test(s.text) && /En reposo se mueve 0\.12/.test(s.text), s);
    T.chk('it reports the buttons seen, the reach of the stick and the delay from pad to frame', !!s && /Botones vistos: 16 de 16/.test(s.text) && /izquierda 100 · derecha 100 · arriba 100 · abajo 100/.test(s.text) && /Retraso del control al cuadro: \d+ ms/.test(s.text), s && s.text);
    await look('step 3 result');

    await T.spy();
    await twice(A); await shows(/Pulso \d de 3/, 3000); await armed(); await sleep(150);
    let r = await T.rumbles();
    s = await scr();
    T.chk('A pressed twice in a row reaches pulse 1 and stays there: the second press does not answer a pulse not yet played', /Pulso 1 de 3/.test(s.text), s);
    T.chk('step 4, pulse 1 drives the strong motor alone, and an answer is taken once it was played', /Paso 4 de 7 · Vibración/.test(s.step) && !s.wait && r.length === 1 && r[0].strong === 1 && r[0].weak === 0 && r[0].ms === 400, [s, r]);
    await look('step 4 pulse');
    /* the next pulse is put off (by script), so a press made at once is surely before it */
    await T.ev('__rum.length=0;Object.assign(HZcv10.T,{pulseAt:2500,pulseAgain:5000});1'); await tap(A); s = await shows(/Pulso 2 de 3/, 3000);
    await T.tap(B); await sleep(250);
    T.chk('B pressed before pulse 2 was played is not taken as «No»', /Pulso 2 de 3/.test((await scr()).text) && (await scr()).wait && !(await T.rumbles()).length, [await scr(), await T.rumbles()]);
    await T.ev('Object.assign(HZcv10.T,{pulseAt:500,pulseAgain:1900});1');
    await armed(); await sleep(150); r = await T.rumbles();
    T.chk('pulse 2 drives the weak motor alone', !!s && r.length === 1 && r[0].strong === 0 && r[0].weak === 1, r);
    await T.ev('__rum.length=0;1'); await tap(B); s = await shows(/Pulso 3 de 3/, 3000); await armed(); await sleep(150); r = await T.rumbles();
    T.chk('pulse 3 drives both', !!s && r.length === 1 && r[0].strong === 1 && r[0].weak === 1, r);

    await T.ev(`(()=>{window.__said=[];const p=HZplayLine;HZplayLine=function(t){const r=p.apply(this,arguments);__said.push([t,r]);return r};window.__pans=[];const c=AudioContext.prototype.createStereoPanner;AudioContext.prototype.createStereoPanner=function(){const n=c.apply(this,arguments);__pans.push(n);return n};return 1})()`);
    await T.ev('HZcv10.T.voiceWait=3500;1');
    await tap(A); s = await shows(/Escucha a Emily/, 3000);
    await T.tap(A); await sleep(250);
    T.chk('A pressed before Emily has spoken is not taken as «Sí»', /Escucha a Emily/.test((await scr()).text) && (await scr()).wait, await scr());
    await T.ev('HZcv10.T.voiceWait=1300;1');
    await armed();
    const said = await T.J('__said');
    T.chk('step 5 plays Emily\'s recorded «¡Hola, mi amor! ¿Cómo estás?» and asks', !!s && /Paso 5 de 7 · Sonido/.test(s.step) && said.length === 1 && said[0][0] === '¡Hola, mi amor! ¿Cómo estás?' && said[0][1] === true, [s, said]);
    await look('step 5 voice');
    await tap(A); s = await shows(/dos tonos/, 3000); await armed();
    const pans = await T.J('({pan:__pans.map(p=>p.pan.value),state:actx&&actx.state})');
    T.chk('then a tone on the left and one on the right, through the game\'s own audio', !!s && same(pans.pan, [-1, 1]) && pans.state === 'running', pans);
    await look('step 5 tones');

    await tap(A); s = await shows(/botón de encendido/, 3000);
    T.chk('step 6 asks for the power button, offers B to skip, and has no button under A', !!s && /Paso 6 de 7 · Suspender/.test(s.step) && same(s.btns, ['back', 'hint']) && s.focus === '' && /^B Saltar este paso X Salir/.test(s.foot), s);
    await look('step 6 waiting');
    await tap(A); await T.tap(RIGHT); await T.tap(A); await sleep(400);
    T.chk('A does not skip it, with or without a direction first', /Paso 6/.test((await scr()).step) && /botón de encendido/.test((await scr()).text), await scr());
    const mid = await T.J(SET);
    T.chk('up to here nothing is written: text size, frame limit, dead zone and rumble are as they were', same([mid.ts, mid.cap, mid.dz, mid.rum, mid.wake, mid.deck], [before.ts, before.cap, before.dz, before.rum, before.wake, false]), [before, mid]);
    await T.ev(FREEZE(6000), 20000);
    s = await shows(/La consola durmió/, 8000);
    const slept = s ? +(s.text.match(/durmió ([\d.]+) s/) || [])[1] : 0;
    T.chk('six seconds without a frame or a timer (faked sleep) are seen as a gap of 5 to 7 seconds: ' + slept, slept >= 5 && slept <= 7, s);
    T.chk('it passes: frames back, sound running, save intact, and with no word from the app only the gap is trusted', !!s && /Todo volvió/.test(s.text) && /Sonido: sigue andando/.test(s.text) && /Partida: intacta/.test(s.text) && /se fía del salto del reloj/.test(s.text) && +(s.text.match(/primer segundo: (\d+)/) || [])[1] >= 10, s && s.text);
    await look('step 6 result');

    await tap(A);
    const endAt = await until('!!document.querySelector("#hzr .hzcv10-code")', 8000);
    await armed(); s = await scr();
    const d = await T.J('HZcv10.result()'), now = await T.J(SET);
    T.chk('step 7 saves by itself and the last screen comes up (' + endAt + ' ms)', endAt >= 0 && !!d, s);
    T.chk('applied: text size 1, frame limit 33.3 ms, dead zone 0.20, rumble strong, wake by the gap', same([now.ts, now.cap, now.dz, now.rum, now.wake, now.body], [1, 33.3, .2, 2, 'gap', 1]), now);
    const rowsOk = [/Tamaño de letra[\s\S]*Normal\W+Grande\s+Aplicado/, /Límite de cuadros[\s\S]*sin medir\W+30 por segundo\s+Aplicado/, /Zona muerta de la palanca[\s\S]*0\.24 de fábrica\W+0\.20\s+Aplicado/, /Vibración[\s\S]*Normal\W+Fuerte\s+Aplicado/, /Señal para despertar[\s\S]*sin probar\W+salto del reloj\s+Aplicado/].map(re => re.test(s.text));
    T.chk('each is listed with its old and new value and «Aplicado»; the weak pulse not felt gives «Vibración … Fuerte»', rowsOk.every(Boolean), [rowsOk, s.text]);
    T.chk('the last screen has A «Listo», X «Deshacer» and Y «Código completo», with the focus on «Listo»', same(s.btns, ['yes', 'hint', 'english']) && s.focus === 'yes' && s.foot === 'A Listo X Deshacer Y Código completo', s);
    const dec = CODE.decode(d.code), f = dec.facts, short = CODE.short(d.r);
    T.chk('the code on screen is the short one, made from the facts in the save: ' + s.code, s.code === short && /^HS64 · P30 · F1 · M1 · V101 · S11 · Z1 · G1 · K[0-9A-F]{2}$/.test(s.code) && CODE.readShort(s.code).ok, [s.code, short]);
    T.note('full code: ' + (d && d.code));
    T.chk('the full code in the save unpacks, with its check group right, into exactly those facts', dec.ok && dec.sum === true && same(f, d.r), [dec.errors, f, d.r]);
    T.chk('screen: 1280x800 at ratio 1, text size 1', f.screen.w === 1280 && f.screen.h === 800 && f.screen.ratio === 1 && f.screen.text === 1 && [0, 1, 2].includes(f.screen.gl), f.screen);
    T.chk('pace: P30, with late frames, worst frame and work measured, and the play before it', f.pace.fps === 30 && /P30-/.test(d.code) && f.pace.worst >= 30 && f.pace.work > 0 && f.pace.tier === tier0 && f.play.secs >= 5 && CAPS.includes(f.play.fps), [f.pace, f.play]);
    T.chk('pad: every button, drift 0.12, full reach four ways, dead zone 0.20', f.pad.all === 1 && f.pad.seen === 0xFFFF && f.pad.drift === .12 && f.pad.dz === .2 && [f.pad.left, f.pad.right, f.pad.up, f.pad.down].every(v => v === 1), f.pad);
    T.chk('rumble: strong felt, weak not, both felt, three pulses taken by the pad, level strong', same(f.rumble, { strong: 1, weak: 0, both: 1, asked: 3, level: 2 }), f.rumble);
    T.chk('sound: voice and tones heard, audio running, clip found', same(f.sound, { voice: 1, tones: 1, state: 1, clip: 1 }), f.sound);
    T.chk('sleep: passed, gap 5 to 7 s, frames back, audio moving, pad answered, save intact, no word from the app', f.sleep.result === 1 && f.sleep.gap >= 5 && f.sleep.gap <= 7 && f.sleep.frames >= 10 && f.sleep.audio === 1 && f.sleep.pad === 1 && f.sleep.save === 1 && f.sleep.host === 0, f.sleep);
    T.chk('save: written and read back, no app around this page', f.save.written === 1 && f.save.host === 0 && f.save.kb > 1, f.save);
    await sleep(500);
    const onDisk = JSON.parse(await T.J(`localStorage.getItem(${JSON.stringify(K)})`));
    T.chk('the stored save holds the result and the four values', onDisk.cv.deck.code === d.code && onDisk.textSize === 1 && onDisk.cv.cap === 33.3 && onDisk.cv.dz === .2 && onDisk.cv.rum === 2, onDisk.cv);
    await look('result');
    errors('in the first run');

    await tap(Y); await sleep(400); await armed(); s = await scr();
    T.chk('Y shows the full code in its place, and offers the short one back', s.code === d.code && /código completo, con cada medida/.test(s.text) && /Y Código corto$/.test(s.foot), s);
    await look('result with the full code');
    await tap(Y); await sleep(400);
    T.chk('Y again shows the short code', (await scr()).code === short, await scr());
    await tap(RIGHT); await sleep(250); await tap(X); s = await shows(/Deshecho/, 3000);
    const und = await T.J(SET);
    T.chk('X «Deshacer» puts all of it back: text size, frame limit, dead zone, rumble and the wake mark', !!s && same([und.ts, und.cap, und.dz, und.rum, und.wake, und.body], [before.ts, before.cap, before.dz, before.rum, before.wake, 0]) && (s.text.match(/Deshecho/g) || []).length === 5 && /X Aplicar otra vez/.test(s.foot), [und, s]);
    await look('result undone');
    await tap(X); s = await shows(/Aplicado/, 3000);
    const again = await T.J(SET);
    T.chk('X «Aplicar otra vez» sets them again', !!s && same([again.ts, again.cap, again.dz, again.rum, again.wake, again.body], [1, 33.3, .2, 2, 'gap', 1]), again);
    await tap(A); await sleep(800);
    T.chk('A on «Listo» goes back to Ajustes', await T.J(IN_SETTINGS), await T.state());
    await settings('Ajustes at text size 1');
    await settings('Ajustes at text size 2 (set by script)', 2);
    await settings('Ajustes at text size 0 (set by script)', 0);
    await T.ev('document.body.classList.add("ts1");document.body.classList.remove("ts2");1');
    const p2 = await T.J('HZcv10.perf()');
    T.chk('nothing was added to the pacing of play while screens were up', p2.s === p1.s, [p1, p2]);

    /* ---- the dead zone reaches the stick ---- */
    await T.ev('try{toWorld()}catch(e){}1'); await T.ready();
    if (await T.J('HZcv.has("cv01")')) {
      const at = await T.J('({x:P.x,y:P.y})');
      const tilt = async m => { await T.idle(); await T.ready(); await T.place(at.x, at.y, 'down'); await T.stick(m, 0); await sleep(500); const h = await T.J('held'); await T.stick(0, 0); await sleep(300); return h };
      const lo = await tilt(.15), hi = await tilt(.22);
      await T.ev('delete st.cv.dz;1'); const factory = await tilt(.22); await T.ev('st.cv.dz=.2;1');
      T.chk('with the dead zone at 0.20 the stick ignores a tilt of 0.15 and answers one of 0.22; at the factory 0.24 it ignored 0.22', lo === null && typeof hi === 'string' && factory === null, { lo, hi, factory });
    } else T.chk('the stick build is in the page under test', false);
    await T.idle(); await T.ready();

    /* ---- reload ---- */
    await sleep(500); const mine = await T.saved();
    await T.load(T.page, { [K]: mine }); await sleep(2500); await T.ready();
    const re = await T.J(SET), d2 = await T.J('HZcv10.result()');
    T.chk('after a reload the result and what it set are still there', same([re.ts, re.cap, re.dz, re.rum, re.wake, re.body], [1, 33.3, .2, 2, 'gap', 1]) && !!d2 && d2.code === d.code && same(d2.r, d.r), [re, d2 && d2.code]);
    T.chk('opened again, the first screen shows the last short code and offers the result on X', await openCheck() && (await scr()).text.includes(short) && same((await scr()).btns, ['yes', 'hint', 'back']) && (await scr()).foot === 'A Empezar X Ver el último resultado B Volver', await scr());
    await look('intro with a result');
    await tap(X); s = await shows(/Tamaño de letra/, 3000);
    T.chk('X «Ver el último resultado» shows the same code, with «Deshacer»', !!s && s.code === short && s.btns.includes('hint') && /X Deshacer/.test(s.foot), s);
    await tap(B); await sleep(700);
    T.chk('B leaves the result for Ajustes, like «Listo»', await T.J(IN_SETTINGS), await T.state());
    errors('after the reload');

    /* ---- second run, at the largest text: a stick never let go, a pad that cannot rumble, an app that reports the sleep ---- */
    T.chk('the check opens again from Ajustes', (await padTo(/^Prueba del Deck/), await T.tap(A), !!(await shows(/Unos tres minutos/, 4000))), await scr());
    await tap(A); await shows(/Lees bien/, 3000); await tap(B); await sleep(450); await tap(B); s = await shows(/tamaño más grande/, 3000);
    T.chk('B twice reaches the largest size, which offers B back to the normal one', !!s && same(s.btns, ['yes', 'back', 'hint']) && /B Volver al tamaño normal/.test(s.foot) && (await T.J(SET)).body === 2, s);
    await look('largest text, step 1');
    await tap(B); s = await shows(/Lees bien/, 3000);
    T.chk('B there starts over at the normal size', !!s && (await T.J(SET)).body === 0, [s, await T.J(SET)]);
    await tap(B); await sleep(450); await tap(B); await shows(/tamaño más grande/, 3000); await tap(A);
    await shows(/diez segundos/, 3000); await look('largest text, step 2 measuring');
    s = await shows(/Límite visto/, 25000);
    const fps2 = s ? +(s.text.match(/Límite visto: (\d+)/) || [])[1] : 0;
    T.chk('with frames as the display gives them the limit seen is one of the known ones: ' + fps2, CAPS.includes(fps2), s);
    await look('largest text, step 2 result');
    await tap(A); await shows(/Presiona cada botón/, 3000); await look('largest text, step 3');
    await axes(.9, 0);
    s = await shows(/Ahora suelta todo/, 14000);
    T.chk('eight seconds with nothing new and the step moves on by itself to «suelta todo»', !!s, await scr());
    s = await shows(/No soltaste la palanca/, 12000);
    T.chk('a stick that is never let go changes nothing: the dead zone stays', !!s && /Botones vistos: 0 de 16/.test(s.text) && /derecha 90/.test(s.text), s);
    await look('largest text, step 3 result');
    await T.idle();
    await tap(A); s = await shows(/no vibra/, 3000);
    T.chk('with no rumble motor on the pad it says the pad does not vibrate and leaves the setting', !!s && /queda como estaba: Fuerte/.test(s.text) && same(s.btns, ['yes', 'hint']), s);
    await look('largest text, step 4 no rumble');
    await tap(A); await shows(/Escucha a Emily/, 3000); await look('largest text, step 5 voice'); await tap(A);
    await shows(/dos tonos/, 3000); await look('largest text, step 5 tones'); await tap(B);
    await shows(/botón de encendido/, 3000); await look('largest text, step 6 waiting');
    await T.ev(`window.dispatchEvent(new CustomEvent("hz:host",{detail:{type:"suspend"}}));1`);
    await T.ev(FREEZE(6000), 20000);
    await T.ev(`window.dispatchEvent(new CustomEvent("hz:host",{detail:{type:"resume"}}));1`);
    s = await shows(/La consola durmió/, 8000);
    T.chk('a sleep the app reports (hand-sent suspend and resume) is marked as reported', !!s && /La aplicación avisó de la suspensión/.test(s.text), s);
    await look('largest text, step 6 result');
    await T.ev('window.__report="";window.HZhost={status:()=>({file:Date.now()-900,flushed:Date.now()-4000}),report:t=>{window.__report=String(t)}};1');
    await tap(A);
    await until('!!document.querySelector("#hzr .hzcv10-code")', 9000);
    await armed(); s = await scr();
    const e = await T.J('HZcv10.result()'), now2 = await T.J(SET), f2 = CODE.decode(e.code).facts;
    T.chk('second result: text size 2, dead zone and rumble left as they were, wake by the app', same([now2.ts, now2.dz, now2.rum, now2.wake, now2.body], [2, .2, 2, 'host', 2]) && /Zona muerta de la palanca[\s\S]*0\.20\s+Sin cambio/.test(s.text) && /Vibración[\s\S]*Fuerte\s+Sin cambio/.test(s.text) && /Grande\W+Más grande\s+Aplicado/.test(s.text), [now2, s.text]);
    T.chk('its full code says so: no dead zone set, rumble not asked, tones not heard, sleep reported by the app', CODE.decode(e.code).ok && same(f2, e.r) && f2.pad.dz === 0 && f2.pad.seen === 0 && f2.pad.right === .9 && same(f2.rumble, { strong: 2, weak: 2, both: 2, asked: 0, level: 2 }) && f2.sound.voice === 1 && f2.sound.tones === 0 && f2.sleep.host === 1 && f2.sleep.result === 1, [e.code, f2]);
    T.chk('and the short code on screen: pad not complete, rumble not asked, tones not heard: ' + s.code, new RegExp('^HS64 · P' + fps2 + ' · F2 · M0 · V222 · S10 · Z1 · G1 · K[0-9A-F]{2}$').test(s.code) && s.code === CODE.short(e.r), s.code);
    const rep = await T.J('window.__report');
    T.chk('with an app around the page (faked) the save group reports it and the result is handed over as text for deck-check.txt, both codes in it', same([f2.save.written, f2.save.flushed, f2.save.mirror, f2.save.host], [1, 1, 1, 1]) && rep.includes(e.code) && rep.includes(s.code) && /Prueba del Deck/.test(rep) && /Rumble: left as it was/.test(rep) && rep.length < 8192 && /deck-check\.txt/.test(s.text), [f2.save, rep]);
    await look('largest text, result');
    await tap(Y); await sleep(400); await look('largest text, result with the full code');
    await T.ev('delete window.HZhost;1');
    await tap(A); await sleep(700); await T.ev('try{toWorld()}catch(e){}1'); await T.ready();
    errors('in the second run');
    await sleep(500); const mine2 = await T.saved();

    /* ---- third run: cut short in the middle of the last step ---- */
    const set2 = await T.J(SET);
    await T.ev('Object.assign(HZcv10.T,{pace:1500,noInput:1200});HZcv10.open();1'); await shows(/Unos tres minutos/, 3000);
    await tap(A); await shows(/Lees bien/, 3000); await tap(A); await shows(/Límite visto/, 9000); await tap(A);
    await shows(/Zona muerta de la palanca/, 12000); await tap(A); await shows(/no vibra/, 3000); await tap(A);
    await shows(/Escucha a Emily/, 3000); await tap(A); await shows(/dos tonos/, 3000); await tap(A); await shows(/botón de encendido/, 3000);
    await tap(B); await sleep(250);
    const cutStep = (await scr()).step, cutText = await T.J(`localStorage.getItem(${JSON.stringify(K)})`);
    await T.ev('toWorld();1'); await sleep(2000);
    const cut = await T.J('HZcv10.result()'), cutSet = await T.J(SET);
    T.chk('closed by the game a quarter of a second into step 7 (toWorld by script): what was applied has a result with a code that unpacks', /Paso 7 de 7/.test(cutStep) && cutSet.ts === 0 && cutSet.dz === .12 && !!cut && CODE.decode(cut.code).ok && cut.was.ts === set2.ts && cut.was.dz === set2.dz && await T.J('mode==="world"&&!document.querySelector("#hzr")'), [cutStep, cutSet, cut]);
    await T.load(T.page, { [K]: cutText }); await sleep(2500); await T.ready();
    const cut2 = await T.J('HZcv10.result()'), cutSet2 = await T.J(SET);
    const undone = await T.J('HZcv10.undo()'), cutBack = await T.J(SET);
    T.chk('a reload at that moment (the save as it was then) opens with the result, and it can be undone', !!cut2 && CODE.decode(cut2.code).ok && cutSet2.ts === 0 && cutSet2.dz === .12 && undone === true && same([cutBack.ts, cutBack.dz, cutBack.rum, cutBack.wake, cutBack.body], [set2.ts, set2.dz, set2.rum, set2.wake, set2.body]), [cut2, cutSet2, cutBack]);
    /* a game that draws a screen a moment after it was asked to must not end the check before its first screen */
    await T.ev('(()=>{const o=openScreen;openScreen=fn=>{setTimeout(()=>{openScreen=o;o(fn)},300)};HZcv10.open();return 1})()');
    T.chk('a screen drawn 300 ms late (openScreen delayed by script) still opens the check', !!(await shows(/Unos tres minutos/, 3000)), await scr());
    await tap(B); await sleep(600); await T.ev('try{toWorld()}catch(e){}1'); await T.ready();
    errors('in the third run');

    /* ---- fourth run: a page with only cv00 and this build, A and B only ---- */
    chain.build({ ids: ['cv10'], out: solo, quiet: true });
    T.chk('a fresh save reaches the map on the page with cv00 and cv10 alone', await T.fresh(solo) && await T.J('HZcv.has("cv10")&&!HZcv.has("cv01")&&!HZcv.has("cv02")&&!HZcv.has("cv04")&&!HZcv.has("cv09")'));
    T.chk('the check is reached with the pad there too', await openCheck(), await scr());
    const pressed = [];
    const ab = async i => { pressed.push(i); await tap(i) };
    await ab(A); await shows(/Lees bien/, 3000); await ab(B); await sleep(450); await ab(B); s = await shows(/tamaño más grande/, 3000);
    T.chk('alone, B twice reaches the largest size', !!s && same(s.btns, ['yes', 'back', 'hint']) && (await T.J(SET)).body === 2, s);
    await look('alone, step 1 at the largest size');
    await ab(A); s = await shows(/Límite visto/, 25000); await look('alone, step 2 result');
    await armed(); await T.tap(RIGHT); await sleep(200);
    T.chk('alone, a direction does not move the focus off the gold button either', (await scr()).focus === 'yes', await scr());
    await ab(A); await shows(/Presiona cada botón/, 3000); await look('alone, step 3');
    s = await shows(/Zona muerta de la palanca/, 30000);
    T.chk('a pad nobody touches ends step 3 by itself, with the smallest dead zone', !!s && /Zona muerta de la palanca: 0\.12/.test(s.text) && /Botones vistos: 0 de 16/.test(s.text), s);
    await look('alone, step 3 result');
    await ab(A); s = await shows(/no vibra/, 3000); await ab(A);
    await shows(/Escucha a Emily/, 3000); await look('alone, step 5'); await ab(B);
    await shows(/dos tonos/, 3000); await ab(B);
    s = await shows(/botón de encendido/, 3000); await look('alone, step 6');
    await ab(A); await sleep(400); await ab(B);
    const end3 = await until('!!document.querySelector("#hzr .hzcv10-code")', 9000);
    await armed(); s = await scr();
    const g = await T.J('HZcv10.result()'), now3 = await T.J(SET), f3 = g ? CODE.decode(g.code).facts : {};
    T.chk('from the first screen to the result only A and B were pressed (' + pressed.length + ' presses)', end3 >= 0 && !!g && pressed.every(i => i === A || i === B), pressed);
    T.chk('alone it sets text size 2, a frame limit and dead zone 0.12, and leaves rumble and the wake mark', !!g && now3.ts === 2 && now3.body === 2 && CAPS.includes(Math.round(1000 / now3.cap)) && now3.dz === .12 && now3.rum === undefined && now3.wake === undefined, now3);
    T.chk('its codes unpack: sleep skipped, voice and tones not heard, text size 2', !!g && CODE.decode(g.code).ok && same(f3, g.r) && f3.sleep.result === 2 && f3.sound.voice === 0 && f3.sound.tones === 0 && f3.screen.text === 2 && f3.save.written === 1 && f3.save.host === 0 && /· F2 · M0 · V222 · S00 · Z2 · G1 ·/.test(s.code), [g && g.code, s.code]);
    await look('alone, result at the largest size');
    await tap(Y); await sleep(400);
    T.chk('alone, Y shows the full code', (await scr()).code === g.code, await scr());
    await tap(X); s = await shows(/Deshecho/, 3000);
    T.chk('alone, X undoes', !!s && (await T.J(SET)).ts === 0 && (await T.J(SET)).dz === undefined, await T.J(SET));
    await tap(X); await shows(/Aplicado/, 3000);
    await tap(A); await sleep(800);
    await settings('alone, Ajustes at text size 2');
    T.chk('alone, the check opens again from Ajustes', (await padTo(/^Prueba del Deck/), await T.tap(A), !!(await shows(/Unos tres minutos/, 4000))), await scr());
    await tap(A); await shows(/Lees bien/, 3000); await tap(B); await sleep(450);
    const tried = (await T.J(SET)).body;
    await tap(X); await sleep(700);
    const gone = await T.J(SET);
    T.chk('alone, X in the middle leaves for Ajustes: the size it was trying is gone and the last result stands', tried === 1 && gone.body === 2 && gone.ts === 2 && await T.J(IN_SETTINGS) && await T.J('HZcv10.result().code') === g.code, [tried, gone, await T.state()]);
    errors('on the page with cv00 and cv10 alone');
    await T.ev('try{toWorld()}catch(e){}1'); await T.ready(); await sleep(500);
    const soloSave = await T.saved();
    await T.load(BASE, { [K]: soloSave }); await sleep(2500);
    T.chk('the save of that page opens in the previous release with its result kept', !C.exc.length && await T.J('st.cv.deck.code') === g.code && await T.J('st.textSize') === 2, C.exc);

    /* ---- saves, both ways ---- */
    await T.fresh(BASE); await sleep(500);
    const old = await T.saved(), o0 = JSON.parse(old);
    await T.load(T.page, { [K]: old }); await sleep(2500); await T.ready();
    const o1 = await T.J('st');
    T.chk('a save made in the previous release opens here: same keys, no result yet, text size as it was', !C.exc.length && Object.keys(o0).every(k => k in o1) && o1.textSize === o0.textSize && await T.J('HZcv10.result()') === null, { exc: C.exc, lost: Object.keys(o0).filter(k => !(k in o1)) });
    await T.ev('HZcv10.open();1'); s = await shows(/Unos tres minutos/, 3000);
    T.chk('and the check opens on it (opened by script)', !!s && same(s.btns, ['yes', 'back']), s);
    await tap(A); await shows(/Lees bien/, 3000); await tap(B); await sleep(500);
    const shown = (await T.J(SET)).body;
    await T.tap(X); await sleep(700);
    const quit = await T.J(SET);
    T.chk('X in the middle leaves for Ajustes: the size it was trying is gone and nothing was written', shown === 1 && quit.body === 0 && quit.ts === o0.textSize && !quit.deck && quit.cap === undefined && await T.J(IN_SETTINGS), [shown, quit, await T.state()]);
    await T.ev('HZcv10.open();1'); await shows(/Unos tres minutos/, 3000);
    await tap(A); await shows(/Lees bien/, 3000); await tap(B); await sleep(500);
    await T.ev('toWorld();1'); await sleep(600);
    const left = await T.J(SET);
    T.chk('closed by the game in the middle (toWorld by script), the check ends the same way', left.body === 0 && left.ts === o0.textSize && !left.deck && left.cap === undefined && await T.J('mode==="world"&&!document.querySelector("#hzr")'), left);
    await sleep(1500);
    T.chk('and no screen of it comes back afterwards', await T.J('mode==="world"&&!document.querySelector("#hzr")&&document.getElementById("view").hidden'), await T.state());
    await T.load(T.page, { [K]: mine2 }); await sleep(3000); await T.ready(); await sleep(1500); await T.ready();
  } catch (e) { T.fail(e) }
  try { fs.unlinkSync(solo) } catch (_) {}
  await T.finish();
})();
