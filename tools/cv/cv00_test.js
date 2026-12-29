/* cv00 test: the build line, the gates, the shared helpers and the full-screen layer, on the real page.

   node tools/cv/cv00_test.js [page.html] [port]     default out/cv00.html, port 9600

   The page is built here with only cv00, so what is tested is what the chain gives. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const TT = require('./t.js'), chain = require('./chain.js'), G = require('./gates.js');
const PAGE = path.resolve(process.argv[2] || path.join(TT.ROOT, 'out', 'cv00.html'));
const TMP = path.join(process.env.TEMP || os.tmpdir(), 'hzcv00_' + process.pid);
const FULL = [0, 0, 1280, 800];
/* screens whose middle row still scrolls with cv00 alone; today the whole page scrolls on both. cv03a makes them fit. */
const SCROLLS = { Bitacora: 'vida-journal', shop: 'casa-content' };

/* one check per screen at text sizes 1 and 2: the whole measure at once. Animations are finished first, so nothing is
   measured while it slides in. */
const QUICK = [0, 1, 2].map(ts => `(st.textSize=${ts},document.body.classList.toggle("ts1",${ts}===1),document.body.classList.toggle("ts2",${ts}===2),1)`);
const settleAnims = 'document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});1';
const STATS = `(()=>{const h=document.getElementById('hzr'),r=h.children[1].getBoundingClientRect(),f=h.querySelector(':scope>footer').getBoundingClientRect(),b=h.querySelector('.alma-stats').getBoundingClientRect(),p=h.querySelector('.alma-art').getBoundingClientRect(),c=[...h.querySelectorAll('.alma-stats b')].pop();
return {money:c.textContent,box:[b.top,b.bottom].map(Math.round),row:[r.top,r.bottom].map(Math.round),foot:Math.round(f.top),picture:Math.round(p.height),ok:/^\\$\\d/.test(c.textContent)&&b.top>=r.top&&b.bottom<=r.bottom&&b.bottom<=f.top&&p.height>=200}})()`;
/* how far below the header the middle row starts: under 0, scrolled content is drawn over the header's line */
const UNDER = `(()=>{const c=document.getElementById('hzr').children;return Math.round(c[1].getBoundingClientRect().top-c[0].getBoundingClientRect().bottom)})()`;
/* every talk of the story and one casual talk per person, each with the English and the hint off and on */
const TALKS = `(()=>{const S=HZVida.debug.S(),keep=JSON.stringify(S),seen=new Set(),o={n:0,slack:9999,over:[],nobar:[]};
const look=who=>{const h=document.getElementById('hzr'),m=h&&h.children[1];if(!m||!m.classList.contains('vida-dialogue'))return;
const f=h.querySelector(':scope>footer');o.n++;if(!f||!f.getClientRects().length)o.nobar.push(who);if(m.scrollHeight>m.clientHeight+2)o.over.push(who+' '+m.scrollHeight+'>'+m.clientHeight);
const left=Math.round(m.getBoundingClientRect().bottom-m.querySelector('.vida-dialogue-copy').getBoundingClientRect().bottom);if(left<o.slack){o.slack=left;o.longest=who}};
for(let step=0;step<=8;step++)for(const n of NPCS){S.step=step;S.activity=S.side=S.event=null;if(step&&!HZVida.isStoryNPC(n.id))continue;
toWorld();if(!HZVida.talkInside(n.id)||!document.getElementById('hzr'))continue;const l=document.querySelector('#hzr .vida-line'),key=l?l.textContent:'';if(seen.has(key))continue;seen.add(key);
look(step+' '+n.id);for(const k of ['hint','english','hint']){const b=document.querySelector('#hzr [data-hzr="'+k+'"]');if(b){b.click();look(step+' '+n.id+' '+k)}}}
for(const k in S)delete S[k];Object.assign(S,JSON.parse(keep));toWorld();return o})()`;

const throws = (fn, re) => { try { fn() } catch (e) { return re.test(e.message) ? true : 'wrong error: ' + e.message } return 'did not throw' };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* a build made up for this test: one edit, one of each kind of text, one recorded line */
const A1 = 'function toWorld(){navRefresh();mode="world";', A2 = 'function openScreen(fn){mode=fn===renderBattle?"battle":"screen";';
const fake = (id, o) => Object.assign({
  MARK: G.mark(id), anchors: [A1],
  patch(html, c) {
    html = c.rep(html, A1, A1 + 'window.__fake13=1;', 'probe');
    c.style(id, '#hzfake13{color:red}'); c.early(id, 'window.__early13=1;'); c.script(id, 'window.__late13=typeof toWorld;');
    return html;
  }
}, o);

function node(T) {
  const built = chain.build({ ids: ['cv00'], out: PAGE, quiet: true });
  T.chk('the chain builds the page with only cv00', same(built.ids, ['cv00']) && built.gates.every(g => g.ok), built.gates);

  const base = fs.readFileSync(TT.BASE), page = fs.readFileSync(PAGE), at = base.indexOf('</head>'), add = page.length - base.length;
  const mid = page.subarray(at, at + add).toString('utf8');
  T.chk('the page is the base plus one insert before </head>', add > 0 && page.subarray(0, at).equals(base.subarray(0, at)) && page.subarray(at + add).equals(base.subarray(at)), { at, add });
  T.chk('the insert is the cv00 mark, one style and one script', /^<meta name="cv00" content="applied">\n<style id="hz-cv00-css">\n[^]*?\n<\/style>\n<script id="hz-cv00-early">\n[^]*?\n<\/script>\n$/.test(mid) && G.cnt(mid, '<style') === 1 && G.cnt(mid, '<script') === 1 && G.cnt(mid, '<meta') === 1, mid.slice(0, 200));
  T.chk('the style and the script are the two source files, unchanged', mid.includes(require('./core_css.js')) && mid.includes(fs.readFileSync(path.join(__dirname, 'core_rt.js'), 'utf8')));

  const cli = cp.spawnSync(process.execPath, [path.join(__dirname, 'gates.js'), PAGE], { encoding: 'utf8' });
  T.chk('every gate passes on the page and gates.js exits 0', cli.status === 0 && /GATES OK/.test(cli.stdout) && !/FAIL/.test(cli.stdout) && (cli.stdout.match(/^ok   /gm) || []).length === 6, cli.stdout);
  const bad = path.join(TMP, 'bad.html');
  fs.writeFileSync(bad, '<html><head><meta name="cv00" content="applied"><meta name="cv00" content="applied"></head><body><textarea></textarea><script>let a=;</script><script type="text/x-hz-audio" data-f="x.wav">AAAA</script></body></html>');
  const cli2 = cp.spawnSync(process.execPath, [path.join(__dirname, 'gates.js'), bad], { encoding: 'utf8' });
  T.chk('the gates exit 1 on a page with a typing box, a broken script, an odd clip tag and a double mark', cli2.status === 1 && /FAIL typing/.test(cli2.stdout) && /FAIL scripts/.test(cli2.stdout) && /FAIL clips/.test(cli2.stdout) && /FAIL marks/.test(cli2.stdout), cli2.stdout);

  const text = page.toString('utf8');
  T.chk('a page that carries a mark is refused', throws(() => G.fresh(text), /never applied twice/) === true && throws(() => G.fresh(base.toString('utf8')), /./) === 'did not throw');
  T.chk('applying the chain to its own output is refused', throws(() => chain.build({ base: PAGE, dry: true, quiet: true }), /not the pinned release/) === true);
  const wrong = path.join(TMP, 'wrong.html'); fs.writeFileSync(wrong, '<html><head></head><body></body></html>');
  T.chk('a wrong base is refused', throws(() => chain.build({ base: wrong, dry: true, quiet: true }), /not the pinned release/) === true);
  T.chk('the pinned hash is the one in the plan and matches the base', G.HASH === 'FFFA08A071CF0D0179221F6943A660DE26870C0E29C18CE899D2674AD8617213' && G.hashOf(base) === G.HASH);
  T.chk('an unknown build name is refused', throws(() => chain.build({ ids: ['cv99'], dry: true, quiet: true }), /unknown build/) === true);

  /* gates, one by one */
  const words = ['Math.random()', 'speechSynthesis.speak(u)', 'navigator.mediaDevices.getUserMedia({})', 'new webkitSpeechRecognition()', '"<input>"', '"<textarea>"', 'e.contentEditable=1;e.setAttribute("contenteditable","")'];
  T.chk('the banned-call scan finds each of the seven', words.every(w => G.banned('x=' + w, 'cv01_rt.js').length === 1) && !G.banned('const a=Math.round(1);', 'cv01_rt.js').length, words.map(w => G.banned('x=' + w, 'cv01_rt.js')));
  T.chk('cv08 may name the device voice on three lines, no more, and nothing else', !G.banned('a\nspeechSynthesis\nspeechSynthesis\nspeechSynthesis', 'cv08_rt.js').length && G.banned('speechSynthesis\nspeechSynthesis\nspeechSynthesis\nspeechSynthesis', 'cv08_rt.js').length === 1 && G.banned('speechSynthesis', 'cv07_rt.js').length === 1 && G.banned('Math.random()', 'cv08_rt.js').length === 1);
  T.chk('the two embedded source files hold no banned call', !G.banned(require('./core_css.js'), 'core_css.js').length && !G.banned(fs.readFileSync(path.join(__dirname, 'core_rt.js'), 'utf8'), 'core_rt.js').length);
  T.chk('the typing scan passes read-only and tick boxes and stops a text box', !G.typing('<input type="checkbox"><input readonly><textarea readonly></textarea>').left.length && G.typing('<input type="text">').left.length === 1 && G.typing('<textarea>').left.length === 1 && G.typing('<b data-hookedit="1">').left.length === 1);
  T.chk('an anchor must be there exactly once', throws(() => chain.rep('aXbXc', 'X', 'y'), /found 2x/) === true && throws(() => chain.rep('abc', 'X', 'y'), /found 0x/) === true && chain.rep('aXc', 'X', 'yy') === 'ayyc');
  T.chk('overlapping anchors of two builds are refused', throws(() => G.apart('0123456789', [{ id: 'cv01', anchors: ['2345'] }, { id: 'cv02', anchors: ['4567'] }]), /overlap/) === true && throws(() => G.apart('0123456789', [{ id: 'cv01', anchors: ['23'] }, { id: 'cv02', anchors: ['45'] }]), /./) === 'did not throw');
  T.chk('a page that gained a banned call is refused', throws(() => G.gained('a', 'a Math.random()'), /gained 1x Math.random/) === true && throws(() => G.gained('Math.random()', 'Math.random()'), /./) === 'did not throw');

  /* a made-up build through the whole chain, nothing written */
  const clip = path.join(TMP, 'T00_001.mp3'), line = 'Prueba de una frase nueva para el taller.';
  fs.copyFileSync(path.join(TT.ROOT, 'audio', 'v186', 'A186_001.mp3'), clip);
  const voice = [{ id: 'T1', file: 'T00_001.mp3', text: line, speaker: 'Emily', voice_id: 'ZBwnRDv8bTJaHNXcXHiA', status: 'ok' }, { id: 'T2', file: 'T00_002.mp3', text: 'Otra frase.', speaker: 'Emily', voice_id: 'ZBwnRDv8bTJaHNXcXHiA', status: 'todo' }];
  const spoken = fake('cv13', { patch(html, c) { html = fake('cv13').patch(html, c); c.voice(voice, TMP); return html } });
  const vpage = path.join(TMP, 'voice.html');
  const r = chain.build({ ids: ['cv13'], mods: { cv13: spoken }, out: vpage, keep: true, quiet: true });
  const h = r.html;
  T.chk('a build gets its mark, style, early script, late script and its edit', same(r.ids, ['cv00', 'cv13']) && h.includes('<meta name="cv00" content="applied">\n<meta name="cv13" content="applied">') && h.includes('<style id="hz-cv13-css">\n#hzfake13{color:red}') && h.includes('<script id="hz-cv13-early">\nwindow.__early13=1;') && h.includes('<script id="hz-cv13-rt">\nwindow.__late13=typeof toWorld;\n</script>\n</body>') && G.cnt(h, A1 + 'window.__fake13=1;') === 1 && h.indexOf('hz-cv13-early') < h.indexOf('</head>'));
  T.chk('a recorded line is embedded once with its three tables, and a line not yet recorded is left out', r.voice.clips === 1 && G.cnt(h, 'data-f="T00_001.mp3">') === 1 && G.cnt(h, JSON.stringify(line) + ':["T00_001.mp3",0,null]') === 1 && G.cnt(h, '"T00_001.mp3": "E"') === 1 && G.cnt(h, ',"T00_001.mp3"]),cache={};') === 1 && !h.includes('T00_002') && h.indexOf('data-f="T00_001.mp3"') < h.indexOf('</head>'), r.voice);
  const again = [{ id: 'T1', file: 'T00_001.mp3', text: '¿Cómo te fue en el viaje?', speaker: 'Emily', voice_id: 'ZBwnRDv8bTJaHNXcXHiA', status: 'ok' }];
  const r2 = chain.build({ ids: ['cv13'], mods: { cv13: fake('cv13', { patch(html, c) { c.voice(again, TMP); return html } }) }, dry: true, keep: true, quiet: true });
  T.chk('a sentence that already has a clip keeps the old clip', r2.voice.reused === 1 && r2.voice.clips === 0 && !r2.html.includes('T00_001'), r2.voice);
  T.chk('a clip in the wrong voice is refused', throws(() => chain.build({ ids: ['cv13'], mods: { cv13: fake('cv13', { patch(html, c) { c.voice([Object.assign({}, voice[0], { voice_id: 'heUagVbSyc7SphaYWFT3' })], TMP); return html } }) }, dry: true, quiet: true }), /not in voice/) === true);
  const run = (mods, re) => throws(() => chain.build({ ids: Object.keys(mods), mods, dry: true, quiet: true }), re);
  T.chk('a build whose anchor is missing or doubled is refused before any edit', run({ cv13: fake('cv13', { anchors: ['no such text in the page 4711'] }) }, /cv13: anchor found 0x/) === true && run({ cv13: fake('cv13', { anchors: ['</script>'] }) }, /cv13: anchor found \d+x/) === true);
  T.chk('two builds on the same text are refused', run({ cv12: fake('cv12', { anchors: [A1.slice(0, 30)] }), cv13: fake('cv13', { anchors: [A1.slice(10)] }) }, /overlap/) === true);
  T.chk('a build that breaks a later build\'s anchor is refused', run({ cv12: fake('cv12', { anchors: [A1], patch: (html, c) => c.rep(html, A2, A2.replace('{', '{ ')) }), cv13: fake('cv13', { anchors: [A2], patch: html => html }) }, /cv12 broke an anchor of cv13/) === true);
  T.chk('a build that breaks a chain anchor is refused', run({ cv13: fake('cv13', { patch: html => html.replace('</body>', '</body></body>') }) }, /broke a chain anchor/) === true);
  T.chk('a banned call in embedded text is refused, an anchor that quotes one is not', run({ cv13: fake('cv13', { patch(html, c) { c.script('cv13', 'var r=Math.random();'); return html } }) }, /cv13 holds Math\.random/) === true && run({ cv13: fake('cv13', { anchors: ['if(Math.random()<.05)save();updHud();if(autoWalk)setTimeout(autoStep,25)}'], patch: html => html }) }, /./) === 'did not throw');
  T.chk('a banned call written in by an edit is refused', run({ cv13: fake('cv13', { patch: (html, c) => c.rep(html, A1, A1 + 'if(Math.random()<2){}') }) }, /gained 1x Math\.random/) === true);
  T.chk('a typing box written in by an edit is refused', run({ cv13: fake('cv13', { patch: (html, c) => c.rep(html, '<div class="wrap">', '<div class="wrap"><input type="text">') }) }, /gained|typing/) === true);
  T.chk('style or script text with a closing tag is refused', run({ cv13: fake('cv13', { patch(html, c) { c.style('cv13', 'a{}</style>'); return html } }) }, /closing tag/) === true);
  T.chk('a script that does not parse is refused', run({ cv13: fake('cv13', { patch(html, c) { c.script('cv13', 'let a = ;'); return html } }) }, /does not parse/) === true);
  T.chk('a wrong mark or a mark written by the build is refused', run({ cv13: fake('cv13', { MARK: G.mark('cv12') }) }, /must export/) === true && run({ cv13: fake('cv13', { patch: (html, c) => c.rep(html, '<div class="wrap">', G.mark('cv13') + '<div class="wrap">') }) }, /wrote its own mark/) === true);
  T.chk('the order is fixed whatever order is asked for', same(chain.build({ ids: ['cv13', 'cv12'], mods: { cv12: fake('cv12', { anchors: [A1], patch: h2 => h2 }), cv13: fake('cv13', { anchors: [A2], patch: h2 => h2 }) }, dry: true, quiet: true }).ids, ['cv00', 'cv12', 'cv13']));
  T.chk('the release string moves only when asked', !text.includes('release:"1.57"') && G.cnt(text, 'HZsave150={key:K,release:"1.56"') === 1 && chain.build({ ids: ['cv00'], release: '1.57', dry: true, keep: true, quiet: true }).html.includes('HZsave150={key:K,release:"1.57"'));
  return { vpage, line };
}

const MAP = `(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]};const c=document.getElementById('cv');
return {hud:r(document.querySelector('#world .hud')),stage:r(document.getElementById('stage')),canvas:r(c),bitmap:[c.width,c.height],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]}})()`;
/* the game sizes the map from where the stage is at that moment; when that falls inside the 6 px slide-in the map stays up
   to 6 px short until something sizes it again (the previous release does it too). It is sized once more before measuring. */
async function settled(T) {
  let last = '', same2 = 0, m = null;
  await T.sleep(500); await T.ev('try{window.HZszK=null;sizeCanvas()}catch(e){}1');
  for (let i = 0; i < 40 && same2 < 4; i++) { m = await T.J(MAP); const k = JSON.stringify(m); same2 = k === last ? same2 + 1 : 0; last = k; await T.sleep(500) }
  return m;
}
async function walks(T) {
  await T.ready();
  const a = await T.J('({x:P.x,y:P.y})');
  for (const b of [12, 15, 13, 14]) {
    await T.hold(b); await T.sleep(700); await T.release(b); await T.sleep(350);
    const p = await T.J('({x:P.x,y:P.y})');
    if (p.x !== a.x || p.y !== a.y) return { from: a, to: p, button: b };
  }
  return null;
}
const BAR = `(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
const hud=document.querySelector('#world .hud'),bar=document.getElementById('hzcvBar'),q=document.getElementById('almaMapQuest'),c=document.getElementById('cv'),o={bar:!!bar&&!bar.hidden&&bar.getClientRects().length>0,quest:!!q&&q.getClientRects().length>0,hud:r(hud),canvas:r(c),stage:r(document.getElementById('stage')),doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],slots:[]};
if(o.bar){o.box=r(bar);o.in=bar.parentNode===hud;for(const s of bar.children){if(!s.getClientRects().length)continue;const cs=getComputedStyle(s),lh=parseFloat(cs.lineHeight)||19.5;
o.slots.push({slot:s.dataset.slot,box:r(s),cut:s.scrollWidth>s.clientWidth+1||s.scrollHeight>s.clientHeight+1,dots:cs.textOverflow,lines:Math.round(s.getBoundingClientRect().height/lh),font:parseFloat(cs.fontSize),small:Math.min(...[...s.querySelectorAll('*')].map(e=>parseFloat(getComputedStyle(e).fontSize)).concat(99)),share:s.getBoundingClientRect().width/bar.clientWidth})}}
return o})()`;

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const T = await TT.start('cv00', 9600, { page: PAGE });
  let extra = null;
  try {
    extra = node(T);

    /* the map before and after */
    /* keys are read before anything is pressed: on some runs the opening leads into a campaign question, and answering
       it adds keys (esc103, nv103) on either page */
    const keysNow = async () => Object.keys(JSON.parse(await T.saved())).sort();
    await T.load(TT.BASE, {});
    const keys0 = await keysNow();
    T.chk('the previous release reaches the map', await T.toMap());
    const m0 = await settled(T);
    await T.load(PAGE, {});
    let first = await keysNow();
    for (let i = 0; i < 20 && !keys0.every(k => first.includes(k)); i++) { await T.sleep(500); first = await keysNow() }
    T.chk('a new save starts with every top-level key of the previous release (' + keys0.length + ')', keys0.length > 100 && keys0.every(k => first.includes(k)), { gone: keys0.filter(k => !first.includes(k)) });
    T.chk('the page reaches the map on a fresh save', await T.toMap());
    const m1 = await settled(T);
    const keys1 = await keysNow();
    T.chk('the save has no cv key before a helper is used', !keys1.includes('cv'));
    T.chk('the map strip, stage and canvas are where they were', same(m0, m1) && m1.canvas[2] >= 1260, { before: m0, after: m1 });
    const w1 = await walks(T);
    T.chk('the hero walks', !!w1, w1);

    /* shared helpers */
    T.chk('HZcv carries every helper of the plan', await T.J('["S","rumble","fb","bar","keys","on","emit","has"].every(k=>typeof HZcv[k]==="function")&&typeof HZcv.K==="object"&&typeof HZcv.keys.pad==="function"&&typeof HZcv.keys.dir==="function"'));
    T.chk('S() makes st.cv as {v:1} and returns the same object', await T.J('(()=>{delete st.cv;const a=HZcv.S();return JSON.stringify(a)==="{\\"v\\":1}"&&a===st.cv&&HZcv.S()===a})()'));
    T.chk('K holds the stick, rumble, feedback, frame and sound numbers', await T.J('(()=>{const k=HZcv.K;return k.dzIn===.24&&k.dzOut===.18&&k.rum.join()==="0,1,1.5"&&k.fb.l.stop===110&&k.fb.m.stop===60&&k.stopMax===150&&k.caps.join()==="11.1,16.7,22.2,25,33.3"&&k.slowWork===.6&&k.slowGap===1.15&&k.slowSpikes===.08&&k.goodWork===.35&&k.duck===.35&&k.pausedFps===4})()'));
    T.chk('has() knows which builds are in the page', await T.J('HZcv.has("cv00")===true&&HZcv.has("cv01")===false&&HZcv.has("nothing")===false'));

    await T.spy(); await T.tap(3); await T.sleep(200);
    const pad = await T.J('({input:document.body.dataset.input,pad:HZcv.pad(),act:!!(window.HZpadM&&HZpadM.vibrationActuator)})');
    T.chk('the pad is the last input and carries the actuator', pad.input === 'pad' && pad.pad && pad.act, pad);
    await T.ready(); await T.spy();
    const ru = await T.J(`(()=>{const S=HZcv.S(),o={};delete S.rum;o.normal=HZcv.rumble(40,.5,.4);S.rum=2;o.strong=HZcv.rumble(40,.5,.9);S.rum=0;o.off=HZcv.rumble(40,.5,.4);delete S.rum;
document.body.dataset.input="kb";o.kb=HZcv.rumble(40,.5,.4);document.body.dataset.input="pad";const a=HZpadM.vibrationActuator;HZpadM.vibrationActuator={playEffect(){throw new Error("no")}};o.thrown=HZcv.rumble(40,1,1);HZpadM.vibrationActuator=null;o.none=HZcv.rumble(40,1,1);HZpadM.vibrationActuator=a;o.odd=HZcv.rumble();return o})()`);
    const calls = await T.rumbles();
    T.chk('rumble: normal, strong x1.5 capped at 1, off, silent on keyboard, never throws', ru.normal === true && ru.strong === true && ru.off === false && ru.kb === false && ru.thrown === false && ru.none === false && ru.odd === true && calls.length === 3 && calls[0].ms === 40 && calls[0].strong === .5 && calls[0].weak === .4 && calls[1].strong === .75 && calls[1].weak === 1 && calls[2].ms === 1 && calls[2].strong === 0, { ru, calls });

    await T.spy();
    const fb = await T.J(`(async()=>{const S=HZcv.S(),n=()=>document.querySelectorAll(".hzcv-fx").length,w=ms=>new Promise(r=>setTimeout(r,ms)),o={};delete S.fx;
o.l=HZcv.fb("l",{stop:true,num:"-12",flash:true,el:document.getElementById("stage")});o.frozen=HZcv.frozen();o.layers=n();let ran=0;HZcv.after(()=>{ran=performance.now()});const t0=performance.now();await w(180);o.thawed=!HZcv.frozen();o.after=ran?Math.round(ran-t0):-1;
o.cap=HZcv.fb("l",{stop:999});await w(170);o.plain=HZcv.fb("s");o.m=HZcv.fb("m",{stop:true});await w(900);o.cleared=n();
S.fx=0;o.calm=HZcv.fb("l",{stop:true,num:"7",flash:true});o.calmLayers=n();o.calmFrozen=HZcv.frozen();delete S.fx;o.bad=HZcv.fb("zz",{el:null,num:null});await w(800);o.end=n();return o})()`);
    const fr = await T.rumbles();
    T.chk('fb: tier hit-stops 110 and 60 ms, never over 150, number and flash come and go', fb.l === 110 && fb.frozen && fb.layers === 2 && fb.thawed && fb.after >= 100 && fb.after <= 400 && fb.cap === 150 && fb.plain === 0 && fb.m === 60 && fb.cleared === 0 && fb.end === 0 && fb.bad === 0, fb);
    T.chk('fb with effects off shows only the number and never stops the game', fb.calm === 0 && fb.calmLayers === 1 && fb.calmFrozen === false, fb);
    T.chk('fb rumbles by tier', fr.length === 6 && fr[0].ms === 120 && fr[0].strong === .8 && fr[2].ms === 25 && fr[3].ms === 50 && fr[3].weak === .5, fr);

    const ky = await T.J(`(async()=>{const log=[],w=ms=>new Promise(r=>setTimeout(r,ms)),o={};window.__on=false;
HZcv.keys("fight",{on:()=>window.__on,pad:i=>{log.push("p"+i);return i!==3},dir:d=>{log.push("d"+d);return true}});
o.none=HZcv.keys.pad(0);o.page0=HZcv.keys.page();window.__on=true;o.page=HZcv.keys.page();o.used=HZcv.keys.pad(0);o.passed=HZcv.keys.pad(3);o.dir=HZcv.keys.dir("up");
HZcv.fb("m",{stop:true});o.kept=HZcv.keys.pad(5);o.dirHeld=HZcv.keys.dir("down");o.mid=log.join();await w(140);o.end=log.join();
HZcv.keys("fight",null);o.gone=HZcv.keys.page();const el=document.createElement("div");document.body.appendChild(el);HZcv.keys("cafe",{pad:()=>true,dir:()=>{throw new Error("x")}});o.idle=HZcv.keys.page();HZcv.keys.show("cafe",el);o.shown=HZcv.keys.page();o.cafe=HZcv.keys.pad(1);o.threw=HZcv.keys.dir("left");el.remove();o.left=HZcv.keys.page();HZcv.keys("cafe",null);delete window.__on;return o})()`);
    T.chk('keys: a live page gets buttons and directions first, a page that is not up gets nothing', ky.none === false && ky.page0 === '' && ky.page === 'fight' && ky.used === true && ky.passed === false && ky.dir === true && ky.gone === '' && ky.idle === '' && ky.shown === 'cafe' && ky.cafe === true && ky.threw === false && ky.left === '', ky);
    T.chk('keys: one press is kept through a hit-stop and delivered after it', ky.kept === true && ky.dirHeld === true && ky.mid === 'p0,p3,dup' && ky.end === 'p0,p3,dup,p5', ky);

    const late = await T.J(`(async()=>{const log=[],w=ms=>new Promise(r=>setTimeout(r,ms)),o={};let live="fight";
for(const p of ["fight","cafe"])HZcv.keys(p,{on:()=>live===p,pad:i=>{log.push(p+i);return true}});
HZcv.fb("l",{stop:true});HZcv.keys.pad(0);HZcv.keys.pad(5);live="cafe";await w(200);o.moved=log.join();
HZcv.keys.pad(1);o.after=log.join();log.length=0;live="fight";HZcv.fb("l",{stop:true});HZcv.keys.pad(0);HZcv.keys.pad(5);await w(200);o.last=log.join();
log.length=0;HZcv.fb("l",{stop:true});HZcv.keys.pad(0);live="cafe";HZcv.keys.pad(2);await w(200);o.fresh=log.join();
log.length=0;live="fight";HZcv.fb("l",{stop:true});HZcv.keys.pad(0);live="";await w(200);live="fight";await w(50);o.closed=log.join();
HZcv.keys("fight",null);HZcv.keys("cafe",null);return o})()`);
    T.chk('keys: a press kept in a hit-stop is dropped when another page is up at its end, and the new page still answers', late.moved === '' && late.after === 'cafe1' && late.closed === '', late);
    T.chk('keys: of two presses in one hit-stop the last one is delivered, and one made on the new page goes to the new page', late.last === 'fight5' && late.fresh === 'cafe2', late);

    const bus = await T.J(`(()=>{const got=[],off=HZcv.on("door",d=>got.push("a"+d));HZcv.on("door",()=>{throw new Error("x")});const off2=HZcv.on("door",d=>got.push("b"+d));HZcv.emit("door",1);off();HZcv.emit("door",2);off2();HZcv.emit("door",3);HZcv.emit("nobody",1);
const days=[],offd=HZcv.on("day",d=>days.push(d)),d0=st.vida.day;updHud();st.vida.day=d0+1;updHud();updHud();st.vida.day=d0;updHud();offd();return {got:got.join(),days,d0}})()`);
    T.chk('on / emit: listeners run in order, one that throws stops nobody, off removes', bus.got === 'a1,b1,b2', bus);
    T.chk('the day event is sent once when the story day changes', bus.days.length === 2 && bus.days[0] === bus.d0 + 1 && bus.days[1] === bus.d0, bus);
    T.chk('say() plays a line that has a clip and answers false for one that has none', await T.J('HZcv.voiced("¿Cómo te fue en el viaje?")===true&&HZcv.voiced("Esta frase no tiene grabación.")===false&&HZcv.say("Esta frase no tiene grabación.")===false&&HZcv.say("¿Cómo te fue en el viaje?")===true'));

    /* the map bar */
    await T.ready(); await T.sleep(600);
    const b0 = await T.J(BAR);
    T.chk('with no slot set the bar is not shown and the game\'s own goal is', !b0.bar && b0.quest && same(b0.canvas.slice(2), [m1.canvas[0] + m1.canvas[2], m1.canvas[1] + m1.canvas[3]]), b0);
    const GOAL = '<b>Ve donde Emily</b> <small>Go to Emily</small>', CLUE = 'Tío Jairo: «Está entre la iglesia de San Pedro y la tienda de la esquina, bien cerquita del parque.» <small>between the church and the corner shop</small>', PROMPT = '<kbd>LT</kbd>Frases de hoy', EXTRA = 'Lo del monte: $30';
    T.chk('bar() takes the four slots and refuses any other', await T.J(`HZcv.bar("goal",${JSON.stringify(GOAL)})===true&&HZcv.bar("nope","x")===false&&HZcv.bar("goal")===${JSON.stringify(GOAL)}&&HZcv.bar("clue")===""`));
    await T.sleep(500);
    const b1 = await T.J(BAR);
    T.chk('a goal shows the bar inside the map strip and hides the game\'s own goal', b1.bar && b1.in && !b1.quest && b1.slots.length === 1 && b1.slots[0].slot === 'goal' && b1.box[1] >= b1.hud[1] && b1.box[3] <= b1.hud[3] && b1.hud[3] <= b1.stage[1], b1);
    await T.J(`(HZcv.bar("extra",${JSON.stringify(EXTRA)}),HZcv.bar("prompt",${JSON.stringify(PROMPT)}),HZcv.bar("clue",${JSON.stringify(CLUE)}),1)`);
    for (const ts of [0, 1, 2]) {
      await T.ev(`st.textSize=${ts};document.body.classList.toggle("ts1",${ts}===1);document.body.classList.toggle("ts2",${ts}===2);updHud();1`); await T.sleep(700);
      const b = await T.J(BAR), order = b.slots.map(s => s.slot).join();
      await T.shot('cv00_bar_ts' + ts);
      const inside = b.slots.every(s => s.box[0] >= b.box[0] - 1 && s.box[2] <= b.box[2] + 1 && s.box[1] >= b.box[1] - 1 && s.box[3] <= b.hud[3] + 1);
      const apartX = b.slots.every((s, i) => !i || s.box[0] >= b.slots[i - 1].box[2]);
      T.chk('text size ' + ts + ': goal, clue, prompt and extra in that order, none cut, none over its share, clue on at most two lines', order === 'goal,clue,prompt,extra' && inside && apartX && b.slots.every(s => !s.cut && s.dots !== 'ellipsis' && s.font >= 15 && s.small >= 12) && b.slots[1].lines <= 2 && b.slots[0].lines === 1 && b.slots[0].share <= .301 && b.slots[1].share <= .441 && b.slots[2].share <= .181 && b.slots[3].share <= .121, b);
      T.chk('text size ' + ts + ': the map still fits under the bar and the page does not scroll', b.hud[3] <= b.stage[1] && b.canvas[3] <= 800 && b.stage[3] <= 800 && same(b.doc, [1280, 800]) && b.canvas[3] - b.canvas[1] >= 600, b);
      const w = await walks(T);
      T.chk('text size ' + ts + ': the hero walks with the bar up', !!w, w);
    }
    await T.ev('st.textSize=0;document.body.classList.remove("ts1","ts2");updHud();1');
    await T.open('settings'); await T.ready(); await T.ev('updHud();1'); await T.sleep(500);
    const b2 = await T.J(BAR);
    T.chk('the bar is still there after a screen was opened and closed', b2.bar && b2.slots.length === 4, b2);
    await T.J('(HZcv.bar("goal",""),HZcv.bar("clue",null),HZcv.bar("prompt",false),HZcv.bar("extra",""),1)'); await T.sleep(600);
    const b3 = await T.J(BAR), m2 = await settled(T);
    T.chk('cleared, the bar is gone, the game\'s goal is back and the map is as it was', !b3.bar && b3.quest && same(m2, m1), { b3, m2, m1 });

    /* every #hzr screen, edge to edge */
    for (const [name, , hzr] of TT.SCREENS) {
      await T.open(name);
      const s = await T.screen();
      await T.shot('cv00_' + name.replace(/ /g, '_'));
      if (!hzr) {
        T.chk(name + ' (an older screen) only got wider and still fits', !s.hzr && s.first && s.first[2] > 1120 && s.first[2] <= 1200 && s.doc[0] === 1280, s);
        continue;
      }
      const may = SCROLLS[name];
      T.chk(name + ' is 0,0,1280,800 with its hint bar on the bottom edge', same(s.hzr, FULL) && s.foot === 800 && same(s.doc, [1280, 800]) && s.scrollY === 0 && s.rows.length === 3, s);
      T.chk(name + (may ? ': only its middle row scrolls (' + may + '), as the page did before' : ': nothing scrolls'), may ? s.scrollers.length === 1 && s.scrollers[0].startsWith(may + ':') : !s.scrollers.length, s.scrollers);
      const ring = await T.rings();
      T.chk(name + ': the focused button shows a ring and no button has its ring cut (' + ring.n + ' buttons)', ring.n > 0 && ring.focus && !ring.bad.length, ring);
      const under = await T.J(UNDER);
      T.chk(name + ': the middle row starts below the header', under >= 0, under);
      if (name === 'pause menu') { const m = await T.J(STATS); T.chk('pause menu: rank, health and money are on screen', m.ok, m) }
      await T.text12(name, '#hzr');
      const brand = await T.J('[...document.querySelectorAll("#hzr .vida-brand,#hzr .hzr-brand,#hzr .casa-head small")].filter(e=>e.getClientRects().length&&/HORIZONTE/.test(e.textContent)).length');
      T.chk(name + ' has no small brand line above its title', brand === 0, brand);
      if (name === 'room') T.chk('the room picture is drawn at least 1200 px wide, 16:9, inside the screen', s.room && s.room.drawn >= 1200 && Math.abs(s.room.box[0] / s.room.box[1] - 16 / 9) < .01 && s.room.box[0] <= 1280, s.room);
      if (may) {
        /* the pad can still reach what is below the fold. tools/arte/upgrade64_test.js pins the older way for the shop:
           after five presses down the page itself has scrolled (scrollY > 0). Now the page stays at 0 and the middle
           row scrolls, so that one assertion fails on purpose and this is the one that replaces it. */
        let seen = true, moved = 0, last = '';
        for (let i = 0; i < 9; i++) {
          await T.tap(13); await T.sleep(160);
          const f = await T.J('(()=>{const e=document.querySelector("#hzr .hzr-focus"),m=document.getElementById("hzr").children[1];if(!e)return null;const a=e.getBoundingClientRect(),b=m.getBoundingClientRect();return {id:e.dataset.hzr||"",in:m.contains(e),ok:!m.contains(e)||(a.top>=b.top-2&&a.bottom<=b.bottom+2),top:Math.round(a.top),bottom:Math.round(a.bottom),scroll:Math.round(m.scrollTop)}})()');
          if (!f) { seen = false; break }
          if (f.id !== last) moved++; last = f.id;
          if (!f.ok) { seen = f; break }
        }
        const sc = await T.J('Math.round(document.getElementById("hzr").children[1].scrollTop)+Math.round(scrollY)*1000');
        T.chk(name + ': the focus stays in view as it moves down, and the hint bar stays put', seen === true && moved >= 3 && sc > 0 && sc < 1000 && (await T.screen()).foot === 800, { seen, moved, sc });
      }
    }
    /* while a screen slides in the page must not grow, or the old pager puts its page buttons on it */
    const slide = await T.J(`(async()=>{const o={tall:0,pager:0,slid:0};for(let i=0;i<4;i++)for(const open of [()=>HZVida.settings(),()=>HZAlma.home(),()=>HZCasa.places()]){toWorld();await new Promise(r=>setTimeout(r,40));open();
for(let t=performance.now();performance.now()-t<330;){await new Promise(r=>requestAnimationFrame(r));o.tall=Math.max(o.tall,document.documentElement.scrollHeight);if(document.getElementById('view').getBoundingClientRect().top>.5)o.slid++}
o.pager+=document.querySelectorAll('#view .hz157bar').length}return o})()`);
    T.chk('the page stays 800 px tall while screens slide in, and no pager appears', slide.tall === 800 && slide.pager === 0 && slide.slid > 0, slide);

    /* the same screens at the two larger text sizes */
    for (const ts of [1, 2]) {
      await T.ev(QUICK[ts]);
      for (const [name, how, hzr] of TT.SCREENS) {
        if (!hzr) continue;
        await T.ev('(()=>{try{toWorld()}catch(e){}try{' + how + '}catch(e){console.error("open",String(e))}})()'); await T.sleep(260); await T.ev(settleAnims);
        const s = await T.screen(), ring = await T.rings(), px = await T.minText('#hzr'), under = await T.J(UNDER), may = SCROLLS[name];
        if (ts === 2) await T.shot('cv00_ts2_' + name.replace(/ /g, '_'));
        const fits = may ? s.scrollers.length === 1 && s.scrollers[0].startsWith(may + ':') : !s.scrollers.length;
        T.chk('text size ' + ts + ': ' + name + ' fills the screen, hint bar on the bottom edge, ' + (may ? 'only its middle row scrolls' : 'nothing scrolls') + ', no ring cut', same(s.hzr, FULL) && s.foot === 800 && same(s.doc, [1280, 800]) && s.scrollY === 0 && fits && ring.n > 0 && ring.focus && !ring.bad.length && px.px >= 12 && under >= 0, { s, ring, px, under });
        if (/^(pause menu|menu )/.test(name)) { const m = await T.J(STATS); T.chk('text size ' + ts + ': ' + name + ' keeps rank, health and money on screen', m.ok, m) }
      }
      const talk = await T.J(TALKS);
      T.chk('text size ' + ts + ': the longest talk fits with its hint bar (' + talk.n + ' talk pages, ' + talk.slack + ' px to spare on ' + talk.longest + ')', talk.n > 60 && !talk.over.length && !talk.nobar.length && talk.slack >= 0, talk);
    }
    await T.ev(QUICK[0]);
    await T.ev('Object.assign(HZVida.debug.S(),{activity:null,side:null});1');
    await T.ready();
    const m3 = await settled(T), free = await T.state();
    T.chk('back on the map nothing is left of the screens', same(m3, m1) && await T.world(), { m1, m3, free });
    const w2 = await walks(T);
    T.chk('the hero still walks after the sweep', !!w2, w2);

    /* the save */
    await T.ev('delete HZcv.S().fx;delete HZcv.S().rum;1');
    const sv = JSON.parse(await T.saved());
    T.chk('the save gained the key cv and lost none', same(sv.cv, { v: 1 }) && keys1.every(k => k in sv) && !keys1.includes('cv'), { cv: sv.cv, lost: keys1.filter(k => !(k in sv)) });
    T.chk('no page errors so far', !T.C.exc.length, T.C.exc);

    /* a page with a made-up recorded line: the clip is found and played by the game's own player */
    await T.load(extra.vpage, {}); await T.toMap();
    const v = await T.J(`({early:window.__early13,late:window.__late13,edit:(toWorld(),window.__fake13),has:HZcv.has("cv13"),voiced:HZcv.voiced(${JSON.stringify(extra.line)}),say:HZcv.say(${JSON.stringify(extra.line)}),face:(()=>{try{return document.querySelector('script[data-f="T00_001.mp3"]')?'tag':'used'}catch(e){return ''}})()})`);
    T.chk('a build\'s scripts run, its edit is live, and its recorded line plays', v.early === 1 && v.late === 'function' && v.edit === 1 && v.has === true && v.voiced === true && v.say === true, v);
    T.chk('that page raises no errors', !T.C.exc.length, T.C.exc);
    await T.load(PAGE, { [TT.KEY]: JSON.stringify(sv) }); await T.toMap();
  } catch (e) { T.fail(e) }
  await T.finish();
  try { fs.rmSync(TMP, { recursive: true, force: true }) } catch (_) {}
})();
