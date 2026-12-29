/* cv09 test: the app shell, its save files, the page side, the builder change.

   node tools/cv/cv09_test.js [page.html] [port]         everything that needs no Electron (page: out/cv09.html, port 9609)
     --skip-page                                         leave out the headless-browser part
     --image FILE.AppImage [--plain FILE.AppImage]       also read a built image back (with the shell / without it)
     --electron ELECTRON.EXE --app FOLDER                also start the real app from a folder build (--dir) on this PC:
                                                         short full-screen launches with a throwaway profile

   Parts: scripts parse and carry their handlers; save files (newest wins, the other kept, a damaged file ignored,
   a failed write leaves the old file); page() against a fake window; the app under a stub electron module
   (planted errors end in the old start-up); the builder change on a copy; the real page with a fake window.HZhost. */
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm');
const { spawn, spawnSync } = require('child_process');
const HERE = __dirname, ROOT = path.resolve(HERE, '../..');
const S = require('./cv09_main.js'), { page } = require('./cv09_preload.js'), B = require('./cv09_builder.js');
const PYTHON = process.env.HZ_PYTHON || 'C:/Python314/python.exe';
const KEY = 'horizonteSprint1';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const argv = process.argv.slice(2), flag = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1] };
const WITH_VALUE = ['--image', '--plain', '--electron', '--app'];
const bare = argv.filter((a, i) => !a.startsWith('--') && !WITH_VALUE.includes(argv[i - 1]));
const PAGE = path.resolve(bare.find(a => /\.html$/i.test(a)) || path.join(ROOT, 'out', 'cv09.html'));
const PORT = +bare.find(a => /^\d+$/.test(a)) || 9609;

let ok = 0, bad = 0;
const chk = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'ok   ' : 'FAIL ') + n + (v ? '' : '  ' + String(JSON.stringify(x)).slice(0, 900))); return !!v };
const note = s => console.log('     ' + s);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hzcv09_'));
const save = (o) => JSON.stringify(Object.assign({ xp: 10, seen: {}, vida: {}, savedAt: 1000 }, o));
const read = f => { try { return fs.readFileSync(f, 'utf8') } catch (e) { return null } };

/* ---- 1. the scripts ---- */
function scripts() {
  for (const f of ['cv09.js', 'cv09_main.js', 'cv09_preload.js', 'cv09_builder.js']) {
    const r = spawnSync(process.execPath, ['--check', path.join(HERE, f)], { encoding: 'utf8' });
    chk(f + ' parses', r.status === 0, r.stderr);
  }
  const main = fs.readFileSync(path.join(HERE, 'cv09_main.js'), 'utf8'), pre = fs.readFileSync(path.join(HERE, 'cv09_preload.js'), 'utf8');
  const cnt = (s, a) => s.split(a).length - 1;
  const once = ['app.requestSingleInstanceLock()', "app.on('second-instance'", "powerMonitor.on('suspend'", "powerMonitor.on('resume'",
    "powerMonitor.on('lock-screen'", "powerMonitor.on('unlock-screen'", "win.on('blur'", "win.on('focus'", "app.on('before-quit'",
    "wc.on('render-process-gone'", "win.on('unresponsive'", 'wc.setWindowOpenHandler(', "wc.on('will-navigate'", "wc.on('zoom-changed'",
    'setInterval(flush, FLUSH_MS)', "require('./main_base.js')"];
  const off = once.filter(a => cnt(main, a) !== 1);
  chk('the app script has each of its ' + once.length + ' handlers exactly once', !off.length, off);
  const sw = ['ignore-gpu-blocklist', 'enable-gpu-rasterization', 'autoplay-policy', 'disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows', 'CalculateNativeWinOcclusion'];
  chk('the seven start-up switches are kept', sw.every(a => cnt(main, "appendSwitch('" + a) + cnt(main, "'" + a + "'") >= 1), sw);
  const block = "['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*']";
  chk('the only addresses in the app script are the ones it blocks', cnt(main, block) === 1);
  const net = /\b(https?:\/\/|fetch\(|XMLHttpRequest|WebSocket|net\.request|require\('(http|https|net|dgram)'\))/;
  chk('no network call in the app scripts', !net.test(main.replace(block, '')) && !net.test(pre));
  const words = /Math\.random|speechSynthesis|getUserMedia|SpeechRecognition|<input|<textarea|contenteditable/i;
  chk('no typing, microphone, device voice or chance in the app scripts', !words.test(main) && !words.test(pre));
  const m = require('./cv09.js');
  chk('cv09.js has the shape the chain wants', typeof m.patch === 'function' && Array.isArray(m.anchors) && m.anchors.length === 0 && m.MARK === '<meta name="cv09" content="applied">');
  let early = null;
  const out = m.patch('<html></html>', { early: (id, code) => { early = [id, code] }, log: {} });
  chk('cv09.js embeds page() and leaves the page text alone', out === '<html></html>' && early && early[0] === 'cv09' && early[1] === '(' + page.toString() + ')();' && !/<\/script/i.test(early[1]));
}

/* ---- 2. save files ---- */
async function saveFiles() {
  const d = path.join(tmp, 'save'), f = n => path.join(d, S.FILES[n]);
  const copies = async (why, dir) => (await S.kept(dir || d, why)).map(k => read(path.join(dir || d, k.name)));
  const a = save({ xp: 1, savedAt: 100 }), b = save({ xp: 2, savedAt: 200 }), c = save({ xp: 3, savedAt: 300 });
  chk('no save file yet: nothing to read', S.readSave(d) === null);
  chk('first write', await S.writeSave(d, a) === 'written' && read(f('cur')) === a && read(f('prev')) === null);
  chk('the same text is not written twice', await S.writeSave(d, a) === 'same');
  chk('second write keeps the file before it', await S.writeSave(d, b) === 'written' && read(f('cur')) === b && read(f('prev')) === a);
  chk('third write: current and previous both move on', await S.writeSave(d, c) === 'written' && read(f('cur')) === c && read(f('prev')) === b);
  chk('the file that is read is the current one', S.readSave(d).text === c && S.readSave(d).name === S.FILES.cur);
  for (const [n, t] of [['half a file', c.slice(0, 20)], ['an empty file', ''], ['a list', '[1,2]'], ['a save with no xp', '{"seen":{}}'], ['a save with xp below zero', '{"xp":-1,"seen":{}}'], ['null', 'null']])
    chk('not written: ' + n, await S.writeSave(d, t) === 'refused' && read(f('cur')) === c, read(f('cur')));
  chk('no spare files left behind', fs.readdirSync(d).sort().join() === [S.FILES.cur, S.FILES.prev].sort().join(), fs.readdirSync(d));

  /* a damaged current file is ignored and the one before it is read; the next write keeps the good one */
  fs.writeFileSync(f('cur'), c.slice(0, 30));
  const r = S.readSave(d);
  chk('a damaged file is ignored: the file before it is read', r && r.text === b && r.name === S.FILES.prev);
  const e = save({ xp: 5, savedAt: 500 });
  chk('a write over a damaged file moves it aside and keeps the good previous one', await S.writeSave(d, e) === 'written' && read(f('cur')) === e && read(f('prev')) === b && (await copies('bad')).join() === c.slice(0, 30));
  fs.writeFileSync(f('cur'), 'x'); fs.writeFileSync(f('prev'), '{');
  chk('both files damaged: nothing is read', S.readSave(d) === null);
  fs.writeFileSync(f('cur'), a); fs.writeFileSync(f('prev'), c);
  chk('of two readable files the current one is read, even when the one before it has a later time', S.readSave(d).text === a && S.readSave(d).name === S.FILES.cur);
  fs.rmSync(f('cur'));
  chk('with no current file the one before it is read', S.readSave(d).text === c);
  fs.writeFileSync(f('cur'), e); fs.writeFileSync(f('prev'), b);

  /* failed writes: each step of the write made to fail in turn */
  const g = save({ xp: 6, savedAt: 600 });
  const failing = (name, when) => new Proxy(fs.promises, { get: (t, k) => k !== name ? t[k] : (...args) => when(...args) ? Promise.reject(Object.assign(new Error('disk full'), { code: 'ENOSPC' })) : t[k](...args) });
  const steps = [
    ['the new text cannot be opened', failing('open', () => true)],
    ['the previous copy cannot be made', failing('copyFile', () => true)],
    ['the previous copy cannot be put in place', failing('rename', (from) => /prev\.json\.tmp$/.test(from))],
    ['the new file cannot be put in place', failing('rename', (from) => /horizonte\.json\.tmp$/.test(from))]
  ];
  for (const [n, io] of steps) {
    let threw = false;
    try { await S.writeSave(d, g, io) } catch (err) { threw = true }
    const now = S.readSave(d);
    chk('failed write (' + n + ') leaves the old file', threw && read(f('cur')) === e && now && now.text === e && !fs.existsSync(f('cur') + '.tmp'), { threw, cur: read(f('cur')), left: fs.readdirSync(d) });
  }
  const sync = failing('open', () => false);
  let synced = 0;
  const counted = new Proxy(sync, { get: (t, k) => k !== 'open' ? t[k] : async (...args) => { const fh = await fs.promises.open(...args); const s = fh.sync.bind(fh); fh.sync = () => { synced++; return s() }; return fh } });
  chk('a write is forced to disk before it replaces the old file', await S.writeSave(d, g, counted) === 'written' && synced === 1 && read(f('cur')) === g && read(f('prev')) === e);

  /* the browser save that lost, and an erased game */
  chk('a losing save is kept under its own name', await S.keepCopy(d, 'local', a) === 'horizonte.local.100.json' && (await copies('local')).join() === a && read(f('cur')) === g);
  chk('the same losing save is not kept twice', await S.keepCopy(d, 'local', a) === 'horizonte.local.100.json' && (await copies('local')).length === 1);
  const twin = save({ xp: 8, savedAt: 100 });
  chk('another save with the same time gets another name', await S.keepCopy(d, 'local', twin) === 'horizonte.local.100-2.json' && (await copies('local')).join('|') === a + '|' + twin);
  chk('a losing save that is not JSON is not kept', await S.keepCopy(d, 'local', '{oops') === null && (await copies('local')).length === 2);
  chk('an erased game moves both files aside', await S.setAside(d) === 2 && S.readSave(d) === null && (await copies('erased')).join('|') === e + '|' + g);
  chk('erasing with no files is harmless', await S.setAside(d) === 0);
  chk('the Deck check note is written and capped', await S.writeNote(d, 'x'.repeat(9000)) === true && read(f('check')).length === 8192);
  chk('the game\'s own rule for a save', S.valid({ xp: 0, seen: {} }) && S.valid({ xp: '4', seen: {}, vida: {}, casa: {} }) && !S.valid({ xp: null, seen: {} }) && !S.valid({ xp: 1, seen: [] }) && !S.valid({ xp: 1, seen: {}, vida: [] }) && !S.valid([]) && !S.valid(null));
}

/* the cases in which a save used to be lost */
async function keptSaves() {
  const at = n => { const d = path.join(tmp, 'kept' + n); fs.mkdirSync(d); return d };
  const texts = async (d, why) => (await S.kept(d, why)).map(k => read(path.join(d, k.name)));

  let d = at(1);
  const real1 = save({ xp: 90000, savedAt: 1000 }), real2 = save({ xp: 90000, savedAt: 1005 });
  await S.writeSave(d, real1); await S.writeSave(d, real2); await S.setAside(d);
  await S.writeSave(d, save({ xp: 1, savedAt: 2000 })); await S.writeSave(d, save({ xp: 1, savedAt: 2005 })); await S.setAside(d);
  let t = await texts(d, 'erased');
  chk('erasing a second game leaves the first one kept', t.length === 4 && t.includes(real1) && t.includes(real2), t);
  for (let i = 0; i < 20; i++) { await S.writeSave(d, save({ xp: 1, savedAt: 3000 + i })); await S.setAside(d) }
  t = await texts(d, 'erased');
  chk('after twenty more only ' + S.KEEP + ' are left, the one with the most progress among them, and the newest', t.length === S.KEEP && t.includes(real2) && t.includes(save({ xp: 1, savedAt: 3019 })), t);

  d = at(2);
  const long = save({ xp: 500, savedAt: 1000 });
  await S.keepCopy(d, 'local', long); await S.keepCopy(d, 'local', save({ xp: 100, savedAt: 3000 }));
  chk('a second losing browser save leaves the first one kept', (await texts(d, 'local')).length === 2 && (await texts(d, 'local')).includes(long));
  for (let i = 0; i < 20; i++) await S.keepCopy(d, 'local', save({ xp: 1, savedAt: 9000 - i }));
  t = await texts(d, 'local');
  chk('the copy just added stays even when it is the oldest', t.length === S.KEEP && t.includes(long) && t.includes(save({ xp: 1, savedAt: 8981 })), t);

  d = at(3);
  await S.writeSave(d, save({ xp: 100, savedAt: 9e12 })); await S.writeSave(d, save({ xp: 200, savedAt: 2e12 }));
  chk('a clock that was ahead and then corrected does not bring the older save back', JSON.parse(S.readSave(d).text).xp === 200);

  d = at(4);
  for (const x of ['{cut off', '{cut off again']) { fs.writeFileSync(path.join(d, S.FILES.cur), x); await S.setAside(d); await sleep(5) }
  chk('damaged files are kept side by side', (await texts(d, 'bad')).join('|') === '{cut off|{cut off again');
  const odd = [save({ xp: 1, savedAt: undefined }), save({ xp: 1, savedAt: -5 }), save({ xp: 1, savedAt: 1e300 }), save({ xp: 1, savedAt: '../x' })];
  for (const x of odd) await S.keepCopy(d, 'local', x);
  chk('odd times still give plain file names', (await texts(d, 'local')).length === 4 && fs.readdirSync(d).every(n => /^horizonte\.\w+\.\d+(-\d+)?\.json$/.test(n)), fs.readdirSync(d));
}

/* ---- 3. page() against a fake window ---- */
function fakeWindow(o) {
  o = o || {};
  const calls = [], listeners = {}, timers = []; let now = 0, id = 0;
  function Storage() { this.m = new Map() }
  Storage.prototype.getItem = function (k) { return this.m.has(k) ? this.m.get(k) : null };
  Storage.prototype.setItem = function (k, v) { if (o.full) throw new Error('quota'); this.m.set(k, String(v)) };
  Storage.prototype.removeItem = function (k) { this.m.delete(k) };
  const ls = new Storage(), ss = new Storage();
  if (o.local != null) ls.m.set(KEY, o.local);
  const host = o.host === null ? undefined : Object.assign({
    v: 1, save: o.file === undefined ? null : o.file,
    mirror: t => calls.push(['mirror', t]), keep: t => calls.push(['keep', t]), erased: () => calls.push(['erased']), lost: () => calls.push(['lost']), quit: () => calls.push(['quit']),
    saved: () => calls.push(['saved']), ready: () => calls.push(['ready']), heard: () => calls.push(['heard']), on: f => { w.__cb = f }
  }, o.host || {});
  const w = {
    Storage, localStorage: ls, sessionStorage: ss, HZhost: host, JSON, Number, String, Array, isFinite,
    document: { readyState: o.readyState || 'loading', addEventListener: (t, f) => { (listeners['doc:' + t] = listeners['doc:' + t] || []).push(f) } },
    addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f) },
    dispatchEvent: e => { calls.push(['event', e.type, e.detail && e.detail.type]); return true },
    close: () => calls.push(['close']),
    CustomEvent: function (type, init) { this.type = type; this.detail = init && init.detail },
    setTimeout: (f, ms) => { timers.push({ id: ++id, at: now + ms, f }); return id },
    clearTimeout: i => { const k = timers.findIndex(t => t.id === i); if (k >= 0) timers.splice(k, 1) }
  };
  w.window = w;
  Object.assign(w, o.globals || {});
  vm.createContext(w);
  return {
    w, calls, ls,
    run: () => vm.runInContext('(' + page.toString() + ')();', w),
    fire: t => (listeners[t] || []).forEach(f => f({ type: t })),
    tick: ms => { const end = now + ms; for (;;) { timers.sort((a, b) => a.at - b.at); if (!timers.length || timers[0].at > end) break; const t = timers.shift(); now = t.at; t.f() } now = end },
    of: name => calls.filter(c => c[0] === name)
  };
}
function pageUnit() {
  const older = save({ xp: 4, savedAt: 1000 }), newer = save({ xp: 9, savedAt: 2000 });
  let F = fakeWindow({ host: null, local: older });
  const before = F.w.Storage.prototype.setItem;
  F.run();
  chk('no window.HZhost: nothing is installed', !F.w.HZcv09 && F.w.Storage.prototype.setItem === before && !('__EMBED_SAVE' in F.w));

  F = fakeWindow({ file: newer, local: older }); F.run();
  chk('a newer file is offered to the loader and the older browser save is handed back', JSON.stringify(F.w.__EMBED_SAVE) === newer && F.of('keep').length === 1 && F.of('keep')[0][1] === older && F.w.HZcv09.boot.from === 'file', F.calls);
  chk('nothing is written to the browser storage at start', F.ls.getItem(KEY) === older);

  F = fakeWindow({ file: older, local: newer }); F.run();
  chk('an older file is not loaded, and the app is told to keep it', !('__EMBED_SAVE' in F.w) && !F.of('keep').length && F.w.HZcv09.boot.from === 'local' && F.of('lost').length === 1 && F.w.HZcv09.boot.lost === true);
  F = fakeWindow({ local: older }); F.run(); F.ls.setItem(KEY, newer); F.tick(2001);
  const sent = F.ls.getItem(KEY + '.sent');
  F = fakeWindow({ file: newer, local: save({ xp: 9, savedAt: 2110 }) }); F.ls.m.set(KEY + '.sent', sent); F.run();
  chk('a file this browser storage sent itself, a moment older, needs no copy', sent === '2000' && !F.of('lost').length && F.w.HZcv09.boot.lost === false && F.w.HZcv09.boot.from === 'local', [sent, F.calls]);
  F = fakeWindow({ file: older, local: newer }); F.ls.m.set(KEY + '.sent', '1500'); F.run();
  chk('a file from somewhere else is kept although this machine has sent saves before', F.of('lost').length === 1);
  F = fakeWindow({ file: newer, local: newer }); F.run();
  chk('a file that is the browser save itself: nothing to load, nothing to keep', !('__EMBED_SAVE' in F.w) && !F.of('keep').length && !F.of('lost').length);
  for (const [n, t] of [['cut off', newer.slice(0, 25)], ['not a save', '{"hello":1}'], ['empty', ''], ['a number', 7]]) {
    F = fakeWindow({ file: t, local: older }); F.run();
    chk('a broken file (' + n + ') is ignored', !('__EMBED_SAVE' in F.w) && !F.of('keep').length && F.w.HZcv09.boot.file === false && F.w.HZcv09.boot.from === 'local');
  }
  F = fakeWindow({ file: newer }); F.run();
  chk('no browser save: the file starts the game, nothing to hand back', JSON.stringify(F.w.__EMBED_SAVE) === newer && !F.of('keep').length && F.w.HZcv09.boot.local === false);
  F = fakeWindow({ file: newer, local: '{broken' }); F.run();
  chk('a broken browser save: the file starts the game', JSON.stringify(F.w.__EMBED_SAVE) === newer && !F.of('keep').length);
  F = fakeWindow({}); F.run();
  chk('neither save: a new game, untouched', !('__EMBED_SAVE' in F.w) && F.w.HZcv09.boot.from === 'none');

  /* the mirror */
  F = fakeWindow({ local: older }); F.run();
  for (let i = 1; i <= 5; i++) { F.ls.setItem(KEY, save({ xp: i, savedAt: 3000 + i })); F.tick(150) }
  F.ls.setItem('horizonteSprint1.bak', 'x'); F.ls.setItem('other', 'y');
  chk('nothing is sent while the saves keep coming', !F.of('mirror').length);
  F.tick(1849); const early = F.of('mirror').length; F.tick(2);
  chk('a burst of saves is one mirror call, two seconds after the last, with the exact text', early === 0 && F.of('mirror').length === 1 && F.of('mirror')[0][1] === save({ xp: 5, savedAt: 3005 }) && F.w.HZcv09.sent === 1, F.of('mirror'));
  F.tick(60000);
  chk('nothing more is sent without a new save', F.of('mirror').length === 1);
  F.ls.setItem(KEY, save({ xp: 5, savedAt: 3005 })); F.tick(3000);
  chk('a save that is already in the file is not sent again', F.of('mirror').length === 1);
  for (let i = 0; i < 12; i++) { F.ls.setItem(KEY, save({ xp: 20 + i, savedAt: 4000 + i })); F.tick(1000) }
  chk('saves that never pause are still sent within ten seconds', F.of('mirror').length === 2 && F.of('mirror')[1][1] === save({ xp: 29, savedAt: 4009 }), F.of('mirror').map(c => c[1]));
  F.tick(5000);
  F.w.HZsave150 = { hold: save({ xp: 77, savedAt: 9000 }) }; F.ls.setItem(KEY, save({ xp: 1, savedAt: 1 })); F.tick(2500);
  chk('during a restore the text that is really stored is the one sent', F.of('mirror').pop()[1] === save({ xp: 77, savedAt: 9000 }));
  F.w.HZsave150 = null; F.ls.setItem(KEY, save({ xp: 78, savedAt: 9100 })); F.fire('pagehide');
  chk('a waiting save is sent when the page goes away', F.of('mirror').pop()[1] === save({ xp: 78, savedAt: 9100 }));
  const n0 = F.of('mirror').length;
  F.ls.setItem(KEY, save({ xp: 79, savedAt: 9200 })); F.ls.removeItem(KEY); F.tick(20000);
  chk('an erased game is told to the app and its waiting save is dropped', F.of('erased').length === 1 && F.of('mirror').length === n0 && F.ls.getItem(KEY) === null);
  F.ls.removeItem('other');
  chk('removing another key is not an erase', F.of('erased').length === 1);

  F = fakeWindow({ local: older, full: true }); F.run();
  let threw = false; try { F.ls.setItem(KEY, newer) } catch (e) { threw = true } F.tick(20000);
  chk('a save the browser refused is not mirrored, and the error still reaches the game', threw && !F.of('mirror').length);

  /* messages from the app */
  let saves = 0;
  F = fakeWindow({ local: older, globals: { save: () => { saves++; F.ls.setItem(KEY, save({ xp: 50 + saves, savedAt: 5000 + saves })) } } }); F.run();
  F.w.__cb('suspend');
  chk('suspend: the page hears it as an hz:host event, saves, and the save goes to the app at once', F.of('event').some(c => c[1] === 'hz:host' && c[2] === 'suspend') && saves === 1 && F.of('mirror').length === 1 && F.w.HZcv09.seen.suspend === 1 && F.of('heard').length === 1, F.calls);
  F.w.__cb('resume'); F.w.__cb('focus'); F.w.__cb('unlock');
  chk('resume, focus and unlock are passed on and save nothing', saves === 1 && F.of('event').length === 4);
  F.w.__cb('save');
  const tail = F.calls.slice(-2).map(c => c[0]).join();
  chk('"save now": the game saves, the text is sent, then the app is told', saves === 2 && tail === 'mirror,saved' && F.calls[F.calls.length - 2][1] === save({ xp: 52, savedAt: 5002 }), F.calls.slice(-4));
  const k0 = F.calls.length; F.w.close();
  chk('the game closing its window: it saves, the save goes to the app, then the app is asked to leave', F.calls.slice(k0).map(c => c[0]).join() === 'mirror,quit' && saves === 3 && F.calls[k0][1] === save({ xp: 53, savedAt: 5003 }), F.calls.slice(k0));
  F.tick(2900); const held = F.of('close').length; F.tick(200);
  chk('if the app has not left after three seconds the window closes itself', held === 0 && F.of('close').length === 1);
  F.w.HZcv08 = {}; F.w.__cb('suspend');
  chk('with the pause build in the page, suspend is left to it', saves === 3 && F.of('event').filter(c => c[2] === 'suspend').length === 2);
  F = fakeWindow({ local: older, host: { quit: undefined } }); const own = F.w.close; F.run();
  chk('an app that cannot be asked to leave: closing the window is not touched', F.w.close === own);
  F = fakeWindow({ local: older }); F.run(); F.w.__cb('save');
  chk('"save now" with no game yet still answers', F.of('saved').length === 1);

  F = fakeWindow({ local: older }); F.run(); const wrapped = F.w.Storage.prototype.setItem; F.run();
  chk('a second copy of the code does nothing', F.w.Storage.prototype.setItem === wrapped);
  F.fire('doc:DOMContentLoaded');
  chk('the app is told when the page is ready', F.of('ready').length === 1);
  F = fakeWindow({ local: older, readyState: 'complete' }); F.run();
  chk('ready is said at once on a page that has already loaded', F.of('ready').length === 1);

  /* too late for the loader: the game's own restore is used, once */
  const restored = [];
  F = fakeWindow({ file: newer, local: older, globals: { st: {}, HZDefSave: { restore: d => restored.push(d) } } }); F.run(); F.fire('load'); F.fire('load');
  chk('started after the game read its save: the newer file goes through the game\'s restore, once', F.w.HZcv09.boot.late === true && restored.length === 1 && JSON.stringify(restored[0]) === newer);
  F = fakeWindow({ file: newer, local: older, host: { keep: () => { throw new Error('x') }, ready: undefined, on: undefined } });
  let quiet = true; try { F.run(); F.ls.setItem(KEY, newer); F.tick(3000) } catch (e) { quiet = false }
  chk('an app side that throws or lacks a call does not disturb the game', quiet && JSON.stringify(F.w.__EMBED_SAVE) === newer);
}

/* ---- 4. the builder change, on a copy ---- */
function pyRun(code, args) { return spawnSync(PYTHON, ['-I', '-B', '-c', code].concat(args || []), { encoding: 'utf8', maxBuffer: 1 << 26 }) }
const PY_LOAD = 'import importlib.util,sys,json\nsp=importlib.util.spec_from_file_location("b",sys.argv[1]);b=importlib.util.module_from_spec(sp);sp.loader.exec_module(b)\n';
function builder() {
  const live = B.TARGET, before = live + '.before_cv09';
  if (!fs.existsSync(before)) { chk('the builder as it was is kept beside it as build_appimage.py.before_cv09', false, before); return null }
  const d = path.join(tmp, 'builder'); fs.mkdirSync(d);
  const f = path.join(d, 'build_appimage.py');
  fs.copyFileSync(before, f);
  const src = fs.readFileSync(f, 'utf8');
  const counts = B.ANCHORS.map(a => src.split(a).length - 1);
  chk('the six anchors in the builder are each there once', counts.every(n => n === 1), counts);
  const dry = B.install(f, { check: true });
  chk('--check writes nothing', !dry.changed && fs.readFileSync(f, 'utf8') === src && !fs.existsSync(f + '.before_cv09'));
  const r = B.install(f), out = fs.readFileSync(f, 'utf8');
  chk('the change applies and the file as it was is kept', r.changed && fs.readFileSync(f + '.before_cv09', 'utf8') === src);
  chk('line endings are kept', /\r\n/.test(src) === /\r\n/.test(out) && !/[^\r]\n/.test(/\r\n/.test(out) ? out : ''));
  const again = B.install(f);
  chk('a second run changes nothing and keeps the first copy', !again.changed && fs.readFileSync(f, 'utf8') === out && fs.readFileSync(f + '.before_cv09', 'utf8') === src);
  chk('one MAIN_JS, one entry script', out.split('MAIN_JS = r"""').length === 2 && out.split('ENTRY_JS = """').length === 2);
  let broke = false; try { B.apply(src.replace('def main(html_path, out_path):', 'def main2(html_path, out_path):')) } catch (e) { broke = true }
  chk('a builder that does not match is refused, not half changed', broke);
  const dump = pyRun(PY_LOAD + 'import importlib.machinery\na=importlib.util.spec_from_file_location("a",sys.argv[2],loader=importlib.machinery.SourceFileLoader("a",sys.argv[2]));o=importlib.util.module_from_spec(a);a.loader.exec_module(o)\nprint(json.dumps({"same":b.MAIN_JS==o.MAIN_JS,"base":b.MAIN_JS,"entry":b.ENTRY_JS,"pkg":b.PACKAGE_JSON==o.PACKAGE_JSON,"apprun":b.APPRUN==o.APPRUN,"shell":sorted(b.load_shell(sys.argv[3]) or []),"off":b.load_shell(b.shell_folder()) is None,"fn":[hasattr(b,n) for n in ("build_tree","main","main_dir","cli","read_squashfs","write_squashfs")]}))', [f, f + '.before_cv09', HERE]);
  let j = null; try { j = JSON.parse(dump.stdout.trim().split('\n').pop()) } catch (e) {}
  chk('the changed builder is Python that loads', !!j, dump.stderr);
  if (!j) return null;
  /* what each way of calling it builds with; the build itself is replaced by a note of its arguments */
  const cli = (...args) => { const r = pyRun(PY_LOAD + 'b.main=lambda h,o,s=None,k=None:print("RUN",json.dumps([s,k]))\nb.main_dir=lambda h,o,s=None:print("DIR",json.dumps([s]))\nb.cli(sys.argv[2:])', [f].concat(args)); const m = /^(RUN|DIR) (.*)$/m.exec(r.stdout); return m ? JSON.parse(m[2])[0] : 'stopped ' + r.status };
  const own = path.join(d, 'shell'), slash = x => String(x).replace(/\\/g, '/');
  chk('two arguments and no shell folder beside the builder: the start-up as before', cli('a.html', 'b.AppImage') === null);
  B.putShell(d);
  chk('the scripts are put beside the builder', fs.readdirSync(own).sort().join() === 'cv09_main.js,cv09_preload.js' && ['cv09_main.js', 'cv09_preload.js'].every(n => read(path.join(own, n)) === read(path.join(HERE, n))) && !fs.readdirSync(d).some(n => /part/.test(n)));
  chk('two arguments, the way the file watcher calls it, now bundle the shell', slash(cli('a.html', 'b.AppImage')) === slash(own), cli('a.html', 'b.AppImage'));
  chk('--dir takes it too, --shell goes before it, --plain leaves it out', slash(cli('a.html', '--dir', 'x')) === slash(own) && cli('a.html', 'b.AppImage', '--shell', 'other') === 'other' && cli('a.html', 'b.AppImage', '--plain') === null);
  chk('a wrong option stops', ['stopped 1'].includes(cli('a.html', 'b.AppImage', '--shell')) && cli('a.html', '--shel') === 'stopped 1' && cli('a.html', 'b', '--plain', '--shell', 'x') === 'stopped 1');
  B.putShell(d);
  chk('putting the scripts there again keeps what was there', fs.existsSync(own) && fs.existsSync(own + '.before'));
  const lone = path.join(d, 'lone'); fs.mkdirSync(lone); fs.copyFileSync(path.join(HERE, 'cv09_main.js'), path.join(lone, 'cv09_main.js'));
  for (const [n, dir] of [['a folder that is not there', path.join(d, 'typo')], ['a folder with one of the two scripts', lone], ['an empty name', '']]) {
    const out = path.join(d, 'never.AppImage'), r = pyRun(PY_LOAD + 'b.cli(sys.argv[2:])', [f, path.join(d, 'no.html'), out, '--shell', dir]);
    chk('--shell with ' + n + ' stops the build and says why', r.status === 1 && /no cv09_\w+\.js in .*nothing was built/.test(r.stderr) && !fs.existsSync(out), [r.status, r.stderr]);
  }
  fs.rmSync(path.join(own, 'cv09_preload.js'));
  const half = pyRun(PY_LOAD + 'b.cli(sys.argv[2:])', [f, path.join(d, 'no.html'), path.join(d, 'never.AppImage')]);
  chk('a shell folder beside the builder that has lost a script stops the build too', half.status === 1 && /nothing was built/.test(half.stderr), half.stderr);
  fs.rmSync(own, { recursive: true }); fs.rmSync(own + '.before', { recursive: true });
  chk('the unfinished image has a name of its own per process', out.includes('tmp = "%s.%d.part" % (out_path, os.getpid())') && !out.includes('out_path + ".part"'));
  chk('MAIN_JS, package.json and AppRun are word for word what they were', j.same && j.pkg && j.apprun);
  chk('the shell is found in tools/cv', j.shell.join() === 'preload.js,shell.js' && j.off && j.fn.every(Boolean), j);
  const liveText = fs.readFileSync(live, 'utf8');
  chk('the builder in Documents carries exactly this change', liveText === out, { live: liveText.length, want: out.length });
  return j;
}

/* ---- 5. the app under a stub electron module ---- */
const STUB = `const EventEmitter = require('events'), fs = require('fs'), path = require('path'), url = require('url');
const PERMS = ['media', 'geolocation', 'notifications', 'midi', 'openExternal', 'clipboard-read', 'fullscreen', 'clipboard-sanitized-write'];
const rec = [], say = (...a) => rec.push(a.join(' ')), E = process.env;
class BrowserWindow extends EventEmitter {
  constructor(o) {
    super();
    const p = o.webPreferences || {};
    say('window', p.preload ? 'preload' : 'plain', 'fullscreen=' + o.fullscreen, 'isolated=' + p.contextIsolation, 'node=' + p.nodeIntegration, 'sandbox=' + p.sandbox, 'spellcheck=' + p.spellcheck);
    const wc = this.webContents = new EventEmitter(), me = this;
    Object.assign(wc, { setWindowOpenHandler(f) { say('open handler', JSON.stringify(f({ url: 'https://example.org/' }))) }, setZoomFactor() {}, setVisualZoomLevelLimits: () => Promise.resolve(),
      executeJavaScript: () => Promise.resolve(), forcefullyCrashRenderer() { say('crash forced'); wc.emit('render-process-gone', {}, { reason: 'crashed' }) },
      send(ch, type) { say('send', ch, type); if (type === 'save' && E.STUB_ANSWER) { const e = BrowserWindow.event(me); module.exports.ipcMain.emit('hz:mirror', e, E.STUB_ANSWER); module.exports.ipcMain.emit('hz:saved', e) } } });
    BrowserWindow.all.push(this);
    setTimeout(() => BrowserWindow.script(this), 50);
  }
  static event(w) { return { sender: w.webContents, senderFrame: { url: url.pathToFileURL(path.join(E.STUB_APP, 'index.html')).href } } }
  static script(w) {
    const wc = w.webContents, ipc = module.exports.ipcMain;
    if (E.STUB_READY && w.preload !== false) { const e = BrowserWindow.event(w); ipc.emit('hz:boot', e); say('boot', JSON.stringify(e.returnValue)); ipc.emit('hz:ready', e); wc.emit('did-finish-load') }
    if (E.STUB_NAV) { for (const u of E.STUB_NAV.split(' ')) { let stopped = false; wc.emit('will-navigate', { preventDefault() { stopped = true } }, u.replace('HOME', BrowserWindow.event(w).senderFrame.url)); say('navigate', u, stopped ? 'blocked' : 'allowed') } }
    if (E.STUB_CRASH) { let n = +E.STUB_CRASH; const t = setInterval(() => { if (n-- <= 0 || w.dead) return clearInterval(t); wc.emit('render-process-gone', {}, { reason: 'killed' }) }, 400) }
    if (E.STUB_HANG) w.emit('unresponsive');
    if (E.STUB_POWER) { for (const n of ['suspend', 'resume', 'lock-screen', 'unlock-screen']) module.exports.powerMonitor.emit(n); w.emit('blur'); w.emit('focus') }
    if (E.STUB_FOREIGN) { const e = { sender: {}, senderFrame: { url: 'file:///elsewhere.html' } }; ipc.emit('hz:mirror', e, E.STUB_FOREIGN); ipc.emit('hz:quit', e); ipc.emit('hz:erased', e); ipc.emit('hz:boot', e); say('foreign boot', JSON.stringify(e.returnValue)) }
    if (E.STUB_DO) new Function('w', 'ipc', 'say', 'event', 'app', 'require', E.STUB_DO)(w, ipc, say, () => BrowserWindow.event(w), module.exports.app, require);
    if (E.STUB_CLOSE) setTimeout(() => { let stopped = false; w.emit('close', { preventDefault() { stopped = true } }); say('close', stopped ? 'held' : 'let through') }, 150);
  }
  setMenu(m) { say('menu', String(m)) }
  loadFile(f) { say('load', path.basename(f)); return Promise.resolve() }
  isDestroyed() { return !!this.dead }
  destroy() { this.dead = true; say('destroyed') }
  isFullScreen() { return true } isMenuBarVisible() { return false } getBounds() { return { width: 1280, height: 800 } }
  isMinimized() { return false } focus() { say('focus') } restore() {} setFullScreen() {}
}
BrowserWindow.all = [];
BrowserWindow.getAllWindows = () => BrowserWindow.all;
const app = Object.assign(new EventEmitter(), {
  commandLine: { appendSwitch: (k, v) => say('switch', k, v || '') }, getPath: () => E.STUB_HOME, getGPUFeatureStatus: () => ({}),
  requestSingleInstanceLock: () => E.STUB_LOCK !== '0', whenReady: () => Promise.resolve(),
  quit() { let stopped = false; app.emit('before-quit', { preventDefault() { stopped = true } }); say(stopped ? 'quit held' : 'quit'); if (!stopped) setTimeout(() => process.exit(0), 20) }
});
module.exports = { app, BrowserWindow, ipcMain: new EventEmitter(), powerMonitor: new EventEmitter(), session: { defaultSession: { flushStorageData() { say('flush') },
  setPermissionRequestHandler(f) { if (E.STUB_NOGUARD) throw new Error('refused'); for (const p of PERMS) f(null, p, ok => say('ask', p, ok)) },
  setPermissionCheckHandler(f) { for (const p of PERMS) say('check', p, f(null, p)) },
  webRequest: { onBeforeRequest(q, f) { f({ url: 'https://example.org/' }, r => say('request', q.urls.join(' '), JSON.stringify(r))) } },
  setSpellCheckerEnabled(on) { say('spell checker', on) } } } };
process.on('exit', () => fs.writeFileSync(E.STUB_OUT, JSON.stringify(rec)));
setTimeout(() => process.exit(0), +E.STUB_MS || 900);
`;
function stub(j) {
  const mainText = fs.readFileSync(path.join(HERE, 'cv09_main.js'), 'utf8');
  let n = 0;
  const go = (name, shell, env) => {
    const d = path.join(tmp, 'app' + (++n)), home = path.join(d, 'home'), out = path.join(d, 'rec.json');
    fs.mkdirSync(path.join(d, 'node_modules', 'electron'), { recursive: true });
    fs.writeFileSync(path.join(d, 'node_modules', 'electron', 'index.js'), STUB);
    fs.writeFileSync(path.join(d, 'main.js'), j.entry); fs.writeFileSync(path.join(d, 'main_base.js'), j.base);
    if (shell !== null) fs.writeFileSync(path.join(d, 'shell.js'), shell);
    fs.writeFileSync(path.join(d, 'preload.js'), ''); fs.writeFileSync(path.join(d, 'index.html'), '');
    const r = spawnSync(process.execPath, [path.join(d, 'main.js')], { encoding: 'utf8', timeout: 20000, env: Object.assign({}, process.env, { STUB_HOME: home, STUB_OUT: out, STUB_APP: d }, env || {}) });
    let rec = []; try { rec = JSON.parse(fs.readFileSync(out, 'utf8')) } catch (e) {}
    return { rec, log: read(path.join(home, 'shell.log')) || '', home, err: r.stderr, has: s => rec.some(x => x.indexOf(s) === 0), count: s => rec.filter(x => x.indexOf(s) === 0).length, at: s => rec.findIndex(x => x.indexOf(s) === 0) };
  };
  const swap = (a, b) => { if (mainText.split(a).length !== 2) throw new Error('test: cannot plant at ' + a); return mainText.replace(a, () => b) };
  const plainWindow = 'window plain fullscreen=true';

  let r = go('good', mainText, { STUB_READY: '1', STUB_NAV: 'https://example.org/ HOME HOME#x file:///etc/passwd', STUB_POWER: '1' });
  chk('the app opens one window with the preload, isolated, full screen, no menu', r.count('window') === 1 && r.has('window preload fullscreen=true isolated=true node=false sandbox=true spellcheck=false') && r.has('menu null') && r.has('load index.html') && !r.log.includes('plain way'), r.rec);
  chk('new windows are denied; only the game file may be navigated to', r.has('open handler {"action":"deny"}') && r.has('navigate https://example.org/ blocked') && r.has('navigate HOME allowed') && r.has('navigate HOME#x allowed') && r.has('navigate file:///etc/passwd blocked'), r.rec.filter(x => /navigate|open/.test(x)));
  const yes = r.rec.filter(x => /^(ask|check) /.test(x) && / true$/.test(x)).sort().join();
  chk('microphone, camera, location, notifications and the rest are refused; only full screen and copying the save code are allowed', r.count('ask') === 8 && r.count('check') === 8 && yes === 'ask clipboard-sanitized-write true,ask fullscreen true,check clipboard-sanitized-write true,check fullscreen true', r.rec.filter(x => /^(ask|check)/.test(x)));
  chk('web addresses are cancelled, and this is set before the page loads', r.has('request http://*/* https://*/* ws://*/* wss://*/* {"cancel":true}') && r.at('request') < r.at('load') && r.at('ask') < r.at('load') && r.has('spell checker false'), r.rec);
  chk('sleep, wake, lock, unlock, blur and focus are sent to the page', ['suspend', 'resume', 'lock', 'unlock', 'blur', 'focus'].every(t => r.has('send hz:host ' + t)), r.rec.filter(x => /send/.test(x)));
  chk('storage is forced to disk on sleep, lock and blur', r.count('flush') >= 3);
  chk('with no save file the page is given none', r.has('boot {"save":null}'));
  chk('the seven switches are set', r.count('switch') === 7, r.rec.filter(x => /switch/.test(x)));

  r = go('guard refused', mainText, { STUB_READY: '1', STUB_NOGUARD: '1' });
  chk('a rule that cannot be set does not stop the start or the other rules', r.count('window') === 1 && r.has('load index.html') && r.has('request ') && r.has('check media false') && /guard: refused/.test(r.log) && !/plain way/.test(r.log), [r.rec, r.log]);

  const base = go('entry alone', null, {});
  chk('no shell script at all: main.js starts the old way', base.count('window') === 1 && base.has(plainWindow) && base.has('load index.html') && /shell did not start/.test(base.err), base.rec);
  r = go('planted', "throw new Error('planted');\n" + mainText, {});
  chk('a shell that throws while loading: the old start-up runs, same window as today', r.count('window') === 1 && r.has(plainWindow) && r.has('menu null') && r.has('load index.html') && JSON.stringify(r.rec.filter(x => !/^switch/.test(x))) === JSON.stringify(base.rec.filter(x => !/^switch/.test(x))), r.rec);
  r = go('syntax', mainText + '\n)(', {});
  chk('a shell that does not parse: the old start-up runs', r.count('window') === 1 && r.has(plainWindow), r.rec);
  r = go('planted late', swap('    win.setMenu(null);\n    wc.setWindowOpenHandler', "    throw new Error('planted');\n    wc.setWindowOpenHandler"), {});
  chk('a shell that throws while opening its window: that window is closed and the old start-up runs', r.count('window') === 2 && r.has('destroyed') && r.at('destroyed') < r.at(plainWindow) && /plain way: the window could not be opened/.test(r.log), r.rec);
  r = go('never ready', swap('READY_MS = 15000', 'READY_MS = 300'), { STUB_MS: '1500' });
  chk('a page that never says ready: the window is reopened once the old way', r.count('window') === 2 && r.at('destroyed') < r.at(plainWindow) && /plain way: the page was not ready/.test(r.log), r.rec);
  r = go('ready in time', swap('READY_MS = 15000', 'READY_MS = 300'), { STUB_MS: '1500', STUB_READY: '1' });
  chk('a page that says ready is left alone', r.count('window') === 1 && !r.has('destroyed'), r.rec);
  r = go('crashes', mainText, { STUB_READY: '1', STUB_CRASH: '4', STUB_MS: '3500' });
  chk('a dead page is reloaded, three times at most, then the old start-up takes over', r.count('load') === 5 && r.count('window') === 2 && /reload 1[\s\S]*reload 2[\s\S]*reload 3[\s\S]*plain way/.test(r.log), [r.rec.filter(x => /load|window|destroyed/.test(x)), r.log]);
  r = go('hung', swap('HUNG_MS = 10000', 'HUNG_MS = 200'), { STUB_READY: '1', STUB_HANG: '1', STUB_MS: '1500' });
  chk('a page that hangs is stopped and reloaded', r.has('crash forced') && r.count('load') === 2 && /hung[\s\S]*reload 1/.test(r.log), [r.rec, r.log]);
  r = go('second copy', mainText, { STUB_LOCK: '0' });
  chk('a second copy opens no window and quits', r.count('window') === 0 && r.has('quit') && /second copy refused/.test(r.log), r.rec);

  const text = save({ xp: 31, savedAt: 7777 });
  r = go('quit', mainText, { STUB_READY: '1', STUB_CLOSE: '1', STUB_ANSWER: text, STUB_MS: '4000' });
  const cur = read(path.join(r.home, 'save', S.FILES.cur));
  chk('closing: the window is held, the page is asked to save, the file is written, storage is flushed, then the app quits', r.has('close held') && r.at('send hz:host save') > 0 && r.at('send hz:host save') < r.at('quit') && cur === text && r.rec.lastIndexOf('flush') > r.at('send hz:host save') && r.rec[r.rec.length - 1] === 'quit' && /quit: the page saved/.test(r.log), [r.rec, r.log, cur]);
  r = go('quit, silent page', mainText, { STUB_READY: '1', STUB_CLOSE: '1', STUB_MS: '4000' });
  chk('a page that does not answer delays the quit by 0.8 s at most', r.rec[r.rec.length - 1] === 'quit' && /quit: the page did not answer/.test(r.log), [r.rec, r.log]);

  /* messages in an order that used to lose or bring back a save; slow: 250 ms more for every file made */
  const slow = swap('    await fh.sync();', '    await fh.sync(); await new Promise(r => setTimeout(r, 250));');
  const seed = o => { const d = path.join(tmp, 'app' + (n + 1), 'home', 'save'); fs.mkdirSync(d, { recursive: true }); for (const k in o) fs.writeFileSync(path.join(d, S.FILES[k]), o[k]) };
  const list = r => { const o = {}, d = path.join(r.home, 'save'); for (const x of fs.readdirSync(d)) o[x] = read(path.join(d, x)); return o };
  const DO = 'const A=' + JSON.stringify({ a: save({ xp: 70, savedAt: 1000 }), b: save({ xp: 71, savedAt: 2000 }), c: save({ xp: 0, savedAt: 3000 }), d: save({ xp: 1, savedAt: 4000 }) }) + ',m=(c,t)=>{const e=event();ipc.emit(c,e,t);return e.returnValue},boot=n=>say(n,String((m("hz:boot")||{}).save));';
  const A = k => JSON.parse(DO.slice(8, DO.indexOf(',m=(c,t)')))[k];

  seed({ cur: A('a') });
  r = go('erase during a write', slow, { STUB_READY: '1', STUB_MS: '2500', STUB_DO: DO + 'm("hz:mirror",A.b);setTimeout(()=>{say("answer",m("hz:erased"));boot("at once");setTimeout(()=>boot("a little later"),100);setTimeout(()=>boot("after the write"),400);m("hz:mirror",A.c);setTimeout(()=>boot("with a new game"),1500)},60)' });
  let v = list(r);
  chk('erased while a write is on its way, then reloaded at once: no save is offered', r.has('answer true') && r.has('at once null') && r.has('a little later null'), r.rec);
  chk('the erased game is kept, and the first save of the new game stays the save', v[S.FILES.cur] === A('c') && !v[S.FILES.prev] && v['horizonte.erased.1000.json'] === A('a') && v['horizonte.erased.2000.json'] === A('b'), v);
  chk('once the new game has saved, its file is offered again', r.has('with a new game ' + A('c')), r.rec);

  seed({ cur: A('a') });
  r = go('erase that cannot move the file', swap("moveCopy(dir, from, 'erased', io)", "((global.__n = (global.__n || 0) + 1) < 2 ? Promise.reject(new Error('busy')) : moveCopy(dir, from, 'erased', io))"), { STUB_READY: '1', STUB_MS: '1500', STUB_DO: DO + 'm("hz:erased");setTimeout(()=>{boot("still");m("hz:mirror",A.c)},200)' });
  v = list(r);
  chk('an erased file that cannot be moved is not offered and not written over; the next save tries again', r.has('still null') && v[S.FILES.cur] === A('c') && v['horizonte.erased.1000.json'] === A('a') && /could not be kept: busy/.test(r.log), [v, r.log]);

  seed({ cur: A('a') });
  r = go('file that loses', slow, { STUB_READY: '1', STUB_MS: '2500', STUB_DO: DO + 'm("hz:lost");m("hz:mirror",A.c);setTimeout(()=>m("hz:mirror",A.d),900)' });
  v = list(r);
  chk('a save file that lost to the browser save has its own copy before it is written over', v['horizonte.file.1000.json'] === A('a') && v[S.FILES.cur] === A('d') && v[S.FILES.prev] === A('c') && /the save file is kept as horizonte\.file\.1000\.json/.test(r.log), [v, r.log]);
  seed({ cur: A('a') });
  r = go('file that loses, no room', swap("async function keepCopy(dir, why, text, io) {", "async function keepCopy(dir, why, text, io) { throw new Error('disk full');"), { STUB_READY: '1', STUB_MS: '1500', STUB_DO: DO + 'm("hz:lost");m("hz:mirror",A.c);setTimeout(()=>m("hz:mirror",A.d),300)' });
  v = list(r);
  chk('if that copy cannot be made the file is left as it is', v[S.FILES.cur] === A('a') && Object.keys(v).length === 1 && /could not be kept: disk full/.test(r.log), [v, r.log]);
  seed({ cur: A('a') });
  r = go('page reloaded during play', mainText, { STUB_READY: '1', STUB_MS: '1500', STUB_DO: DO + 'm("hz:mirror",A.b);setTimeout(()=>{boot("reload");m("hz:lost")},300)' });
  v = list(r);
  chk('a file this run wrote itself is not copied when the page reloads', r.has('reload ' + A('b')) && !Object.keys(v).some(x => /file/.test(x)), v);

  r = go('exit button', mainText, { STUB_READY: '1', STUB_ANSWER: text, STUB_MS: '4000', STUB_DO: DO + 'm("hz:quit")' });
  chk('asked to leave by the page: it saves, the file is written, then the app quits', read(path.join(r.home, 'save', S.FILES.cur)) === text && /quit: the page saved/.test(r.log) && r.rec[r.rec.length - 1] === 'quit', [r.rec, r.log]);
  r = go('window gone', slow, { STUB_READY: '1', STUB_MS: '4000', STUB_DO: DO + 'm("hz:mirror",A.b);w.emit("closed");app.quit()' });
  chk('a window that goes away while the file is being written: the write is finished before the app quits', read(path.join(r.home, 'save', S.FILES.cur)) === A('b') && r.rec[r.rec.length - 1] === 'quit', [r.rec, r.log]);

  r = go('foreign', mainText, { STUB_READY: '1', STUB_FOREIGN: text });
  chk('a message that is not from the game page is ignored', r.has('foreign boot {"save":null}') && !r.has('quit') && !fs.existsSync(path.join(r.home, 'save', S.FILES.cur)), r.rec);
  fs.mkdirSync(path.join(tmp, 'app' + (n + 1), 'home', 'save'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'app' + (n + 1), 'home', 'save', S.FILES.cur), text);
  r = go('boot with a file', mainText, { STUB_READY: '1' });
  chk('the save file is what the page is given at start', r.has('boot ' + JSON.stringify({ save: text })), r.rec.filter(x => /boot/.test(x)));
}

/* ---- 6. the real page with a fake window.HZhost ---- */
const FAKE = text => `window.__h={mirror:[],keep:[],erased:0,lost:0,quit:0,saved:0,ready:0,cb:null,ev:[]};
window.HZhost={v:1,save:${JSON.stringify(text)},mirror:t=>{__h.mirror.push(t);__h.stored=localStorage.getItem("horizonteSprint1")},keep:t=>__h.keep.push(t),erased:()=>__h.erased++,lost:()=>__h.lost++,quit:()=>__h.quit++,saved:()=>__h.saved++,ready:()=>__h.ready++,heard:()=>0,on:f=>{__h.cb=f}};
window.addEventListener('hz:host',e=>__h.ev.push(e.detail&&e.detail.type));`;
async function realPage() {
  const T = await require('./t.js').start('cv09', PORT, { page: PAGE });
  T.ok = ok; T.bad = bad;
  const C = T.C;
  let hostScript = null;
  const withHost = async text => {
    if (hostScript) await C.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: hostScript });
    hostScript = text === undefined ? null : (await C.send('Page.addScriptToEvaluateOnNewDocument', { source: FAKE(text) })).result.identifier;
  };
  const flags = () => T.J(`({bad:HZsave150.bad,flag:localStorage.getItem(${JSON.stringify(KEY + '.badflag')}),xp:st.xp,at:st.savedAt,cv:!!window.HZcv09,boot:window.HZcv09?HZcv09.boot:null,h:window.__h?{mirror:__h.mirror.length,keep:__h.keep,ready:__h.ready,lost:__h.lost}:null})`);
  try {
    T.chk('the page carries cv09', fs.readFileSync(PAGE).includes('<meta name="cv09" content="applied">'));
    T.chk('with no window.HZhost a fresh save reaches the map', await T.fresh());
    let s = await flags();
    T.chk('with no window.HZhost nothing is installed and no error is raised', !s.cv && !C.exc.length, [s, C.exc]);
    const mine = await T.saved(), o = JSON.parse(mine);
    const variant = (dx, dt) => JSON.stringify(Object.assign({}, o, { xp: (+o.xp || 0) + dx, savedAt: o.savedAt + dt }));

    const newer = variant(123, 60000);
    await withHost(newer); await T.load(PAGE, { [KEY]: mine }); await sleep(1500);
    s = await flags();
    T.chk('a newer file save is the one in the game after load', s.xp === o.xp + 123 && s.boot.from === 'file' && !s.boot.late, s);
    T.chk('no bad-save flag, and the page said ready', s.bad === 0 && s.flag === null && s.h.ready === 1, s);
    T.chk('the older browser save was handed back, word for word', s.h.keep.length === 1 && s.h.keep[0] === mine);
    T.chk('no errors with the newer file', !C.exc.length, C.exc);

    /* a burst of saves, a message from the app */
    await C.ev('__h.mirror.length=0;for(let i=0;i<5;i++)save();window.__burst=st.savedAt;1'); await sleep(1200);
    const mid = await T.J('__h.mirror.length'); for (let i = 0; i < 40 && !(await T.J('__h.mirror.length')); i++) await sleep(250);
    const sent = await T.J('({n:__h.mirror.length,same:__h.mirror[0]===__h.stored,at:JSON.parse(__h.mirror[0]||"{}").savedAt,st:window.__burst})');
    T.chk('a burst of saves makes one mirror call with the exact save text', mid === 0 && sent.n === 1 && sent.same && sent.at >= sent.st, [mid, sent]);
    const before = await T.J('st.savedAt'); await sleep(30);
    await C.ev('__h.mirror.length=0;__h.cb("suspend");1');
    const sus = await T.J('({ev:__h.ev,n:__h.mirror.length,at:st.savedAt,seen:HZcv09.seen.suspend,cv08:!!window.HZcv08})');
    T.chk('a hand-sent suspend reaches the page as an hz:host event and the save goes to the app at once', sus.ev.join() === 'suspend' && sus.seen === 1 && sus.n === 1 && sus.at > before, sus);
    T.note(sus.cv08 ? 'the pause build is in this page and got the event' : 'the pause build (cv08) is not in this page; the event is what it will listen for');
    await C.ev('__h.cb("save");1');
    T.chk('"save now" is answered', await T.J('__h.saved') === 1);

    const older = variant(500, -60000);
    await withHost(older); await T.load(PAGE, { [KEY]: mine }); await sleep(1500);
    s = await flags();
    T.chk('an older file save is not loaded, and the app is told to keep it', s.xp === o.xp && s.boot.from === 'local' && !s.h.keep.length && s.h.lost === 1 && s.bad === 0, s);
    /* the game's own exit button: Menú, Salir del juego, pressed twice */
    await T.toMap(); await T.open("HZAlma.oldPane('top')");
    const exit = await T.J(`(()=>{const b=document.getElementById('exitBtn');if(!b)return null;__h.mirror.length=0;const at=st.savedAt;b.click();const q=__h.quit;b.click();return {first:q,quit:__h.quit,sent:__h.mirror.length,later:JSON.parse(__h.mirror[0]||'{}').savedAt>=at}})()`);
    T.chk('the exit button in the game sends the save and asks the app to leave', !!exit && exit.first === 0 && exit.quit === 1 && exit.sent === 1 && exit.later, exit);
    await withHost(newer.slice(0, newer.length >> 1)); await T.load(PAGE, { [KEY]: mine }); await sleep(1500);
    s = await flags();
    T.chk('a broken file save is ignored', s.xp === o.xp && s.boot.file === false && !s.h.keep.length && s.bad === 0 && !C.exc.length, [s, C.exc]);
    await withHost(newer); await T.load(PAGE, {}); await sleep(1500);
    s = await flags();
    T.chk('with the browser storage empty the file save starts the game', s.xp === o.xp + 123 && s.boot.local === false && !s.h.keep.length && !C.exc.length, [s, C.exc]);
    T.chk('and the game then reaches the map', await T.toMap());
    await withHost(undefined);
    /* the game adds its last save fields a few seconds after the map opens; the closing check counts them */
    await sleep(7000);
  } catch (e) { T.fail(e) }
  await T.finish();
}

/* ---- 7. a built image read back ---- */
const PY_IMAGE = PY_LOAD + `img=open(sys.argv[2],"rb").read()
assert img[:4]==b"\\x7fELF"
files=b.read_squashfs(img[944632:])
want={}
def collect(n,p):
    if n.children is None: want[p]=(n.mode,n.data)
    else:
        want[p+"/"]=(n.mode,None)
        for c in n.children.values(): collect(c,(p+"/" if p else "")+c.name)
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): root=b.build_tree(sys.argv[3], sys.argv[4] or None)
collect(root,"")
diff=[k for k in set(want)|set(files) if want.get(k)!=files.get(k)]
app="electron/resources/app/"
g=lambda n: files[app+n][1].decode("utf-8") if app+n in files else None
print(json.dumps({"entries":len(files),"diff":diff[:5],"main":g("main.js"),"base":g("main_base.js"),"shell":g("shell.js"),"preload":g("preload.js"),"pkg":g("package.json"),"apprun":files["AppRun"][1].decode(),"mode":files["AppRun"][0],"emode":files["electron/electron"][0],"index":len(files[app+"index.html"][1])}))`;
function image(file, withShell, j) {
  const tag = path.basename(file);
  const c = spawnSync(PYTHON, ['-I', '-B', path.join(ROOT, 'tools', 'chkappimg.py'), file], { encoding: 'utf8', maxBuffer: 1 << 26 });
  note(tag + ': ' + c.stdout.trim().split('\n').join(' | ').slice(0, 300));
  chk(tag + ': chkappimg.py finds every clip file and the loader', c.status === 0 && /missing files \[\]/.test(c.stdout) && /loader patched True/.test(c.stdout) && /audio files 1494/.test(c.stdout), c.stderr || c.stdout);
  const r = pyRun(PY_IMAGE, [B.TARGET, file, path.join(ROOT, 'out', 'ship_s157.html'), withShell ? HERE : '']);
  const lacks = B.hasShell(file);
  chk(tag + ': --has-shell says ' + (withShell ? 'yes' : 'no'), withShell ? lacks === '' : /no shell\.js/.test(lacks), lacks);
  let v = null; try { v = JSON.parse(r.stdout.trim().split('\n').pop()) } catch (e) {}
  if (!chk(tag + ': the builder reads its own image back', !!v, r.stderr)) return;
  chk(tag + ': every one of the ' + v.entries + ' entries matches a fresh tree, byte for byte and mode for mode', !v.diff.length, v.diff);
  chk(tag + ': AppRun and electron are executable', (v.mode & 0o111) && (v.emode & 0o111) && /--no-sandbox/.test(v.apprun));
  if (withShell) {
    chk(tag + ': main.js is the entry script, main_base.js is the old start-up word for word', v.main === j.entry && v.base === j.base);
    chk(tag + ': shell.js and preload.js are the files in tools/cv', v.shell === fs.readFileSync(path.join(HERE, 'cv09_main.js'), 'utf8') && v.preload === fs.readFileSync(path.join(HERE, 'cv09_preload.js'), 'utf8'));
  } else {
    chk(tag + ': without the shell, main.js is the old start-up and there is no shell file', v.main === j.base && v.base === null && v.shell === null && v.preload === null);
  }
}

/* ---- 8. the real app ---- */
async function cdp(port, want) {
  let tabs = null;
  for (let i = 0; i < 240; i++) {
    try { tabs = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).filter(t => t.type === 'page' && /index\.html/.test(t.url)); if (tabs.length) break } catch (e) {}
    await sleep(250);
  }
  if (!tabs || !tabs.length) throw new Error('no page on port ' + port);
  const ws = new WebSocket(tabs[0].webSocketDebuggerUrl), pend = {}; let id = 0;
  const C = { pages: tabs.length, exc: [], open: true };
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] } if (d.method === 'Runtime.exceptionThrown') C.exc.push(String((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).slice(0, 200)) };
  ws.onclose = () => { C.open = false; for (const k in pend) pend[k]({}) };
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('no socket')) });
  C.send = (m, p) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p || {} })) });
  C.J = async e => { const r = await Promise.race([C.send('Runtime.evaluate', { expression: '(async()=>JSON.stringify(await(' + e + ')))()', returnByValue: true, awaitPromise: true }), sleep(20000).then(() => ({}))]); try { return JSON.parse(r.result.result.value) } catch (_) { return undefined } };
  C.close = () => { try { ws.close() } catch (e) {} };
  await C.send('Runtime.enable');
  if (want) for (let i = 0; i < 480; i++) { if (await C.J(want) === true) break; await sleep(250) }
  return C;
}
const GAME = 'typeof st!=="undefined"&&document.readyState==="complete"';
/* past the title screen to the page that holds the game's own "Start Over" and "Salir" buttons, and pressing each the way a player confirms it */
const OLD_MENU = id => `(async()=>{for(let i=0;i<60&&window.T174d&&T174d.on;i++){T174d.enter('pad');await new Promise(r=>setTimeout(r,250))}for(let i=0;i<40&&!document.getElementById('${id}');i++){try{HZAlma.oldPane('top')}catch(e){}await new Promise(r=>setTimeout(r,250))}return !!document.getElementById('${id}')})()`;
const ERASE = `(()=>{document.getElementById('delSave').click();document.getElementById('rsYes').click();document.getElementById('rsYes').click();return 1})()`;
const EXIT = `(()=>{const b=document.getElementById('exitBtn');b.click();st.xp+=5;const r={xp:st.xp,at:st.savedAt};b.click();return r})()`;
async function realApp(exe, folder) {
  const appDir = path.join(folder, 'electron', 'resources', 'app'), ud = path.join(tmp, 'profile'), port = PORT + 100;
  const logOf = () => read(path.join(ud, 'shell.log')) || '', file = n => path.join(ud, 'save', S.FILES[n]);
  const fileSave = () => { try { return JSON.parse(read(file('cur'))) } catch (e) { return null } };
  const until = async (f, ms) => { for (const t0 = Date.now(); Date.now() - t0 < ms;) { const v = await f(); if (v) return v; await sleep(200) } return false };
  const started = [];
  const start = () => { const p = spawn(exe, [appDir, '--user-data-dir=' + ud, '--remote-debugging-port=' + port, '--mute-audio'], { stdio: 'ignore' }); p.gone = new Promise(r => p.on('exit', code => { p.code = code; p.done = true; r(code) })); started.push(p); return p };
  /* asks the window to close the way a person or the system would (WM_CLOSE), then waits for the app to leave by itself */
  const closeWindow = async p => {
    spawnSync('powershell', ['-NoProfile', '-Command', '$p=Get-Process -Id ' + p.pid + '; $null=$p.CloseMainWindow()'], { encoding: 'utf8' });
    return Promise.race([p.gone.then(() => true), sleep(15000).then(() => false)]);
  };
  try {
    /* first launch: a new profile */
    let p = start(), C = await cdp(port, GAME);
    let s = await C.J('({host:!!window.HZhost,cv:!!window.HZcv09,boot:window.HZcv09&&HZcv09.boot,v:navigator.userAgent,in:[innerWidth,innerHeight],scr:[window.screen.width,window.screen.height],vis:document.visibilityState,gpu:typeof window.HZgpu,node:typeof require+typeof process,zoom:devicePixelRatio})');
    note('user agent: ' + (s && s.v));
    chk('app: the game page opens under real Electron ' + ((s && /Electron\/([\d.]+)/.exec(s.v)) || [])[1], !!s && /Electron\//.test(s.v) && C.pages === 1, s);
    chk('app: the preload loaded and ran before the game (window.HZhost, window.HZcv09, not late)', s.host && s.cv && s.boot && s.boot.late === false && s.boot.from === 'none', s);
    chk('app: the page has no Node access', s.node === 'undefinedundefined', s.node);
    chk('app: full screen with no menu: the page fills the whole display', s.in[0] === s.scr[0] && s.in[1] === s.scr[1], s);
    const line = await until(() => /window: full screen (\w+), menu bar (\w+), (\d+x\d+)/.exec(logOf()), 5000);
    chk('app: the window reports full screen and no menu bar', line && line[1] === 'true' && line[2] === 'false', line && line[0]);
    chk('app: the profile is the throwaway one', fs.existsSync(path.join(ud, 'shell.log')) && fs.existsSync(path.join(ud, 'Local Storage')));
    chk('app: no page errors at start', !C.exc.length, C.exc);

    const second = spawnSync(exe, [appDir, '--user-data-dir=' + ud, '--mute-audio'], { timeout: 30000, stdio: 'ignore' });
    await sleep(500);
    chk('app: a second launch exits by itself', second.status !== null && !second.error, [second.status, String(second.error || '')]);
    chk('app: both sides logged the refusal, and the first copy still runs its one window', /second copy refused/.test(logOf()) && /second launch refused/.test(logOf()) && !p.done && await C.J('1+1') === 2, logOf());

    /* the save reaches the plain file */
    /* the game keeps saving by itself, so the file is compared with the save that was sent, not with one moment's storage */
    const t0 = Date.now();
    const mark = await C.J('(()=>{st.xp=(+st.xp||0)+777;save();return {xp:st.xp,at:st.savedAt}})()');
    const got = await until(() => { const f = fileSave(); return f && f.savedAt >= mark.at ? f : null }, 14000);
    chk('app: a save reaches save/horizonte.json by itself, at the latest ten seconds after it was made', got && got.xp === mark.xp && Date.now() - t0 < 12500, { mark, file: got && [got.xp, got.savedAt], ms: Date.now() - t0, log: logOf() });
    note('the save was in the file ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s after it was made');
    let exact = false, first = read(file('cur'));
    for (let i = 0; i < 6 && !exact; i++) {
      const raw = await C.J('(()=>{save();const t=localStorage.getItem(' + JSON.stringify(KEY) + ');HZcv09.flush();return t})()');
      exact = !!(await until(() => read(file('cur')) === raw, 1500));
    }
    chk('app: the file is the save text of the browser storage, character for character', exact);
    chk('app: the next write keeps the one before it as horizonte.prev.json', (() => { try { const a = JSON.parse(read(file('prev'))), b = fileSave(); return a.xp === mark.xp && a.savedAt >= JSON.parse(first).savedAt && a.savedAt < b.savedAt } catch (e) { return false } })());
    const status = await C.J('HZhost.status()');
    chk('app: the page can ask when the file was written', status && status.file > 0 && status.writes >= 1 && status.failed === 0, status);

    /* a message from the app: minimising takes the focus away */
    const browser = await (await fetch('http://127.0.0.1:' + port + '/json/version')).json();
    const wsb = new WebSocket(browser.webSocketDebuggerUrl), bp = {}; let bid = 0;
    wsb.onmessage = e => { const d = JSON.parse(e.data); if (bp[d.id]) { bp[d.id](d); delete bp[d.id] } };
    await new Promise(r => { wsb.onopen = r; wsb.onerror = r });
    const bsend = (m, q) => Promise.race([new Promise(r => { const i = ++bid; bp[i] = r; wsb.send(JSON.stringify({ id: i, method: m, params: q || {} })) }), sleep(5000).then(() => ({}))]);
    const info = await bsend('SystemInfo.getProcessInfo');
    const renderer = ((info.result && info.result.processInfo) || []).filter(x => x.type === 'renderer').map(x => x.id);
    try { wsb.close() } catch (e) {}
    const ps = path.join(tmp, 'focus.ps1');
    fs.writeFileSync(ps, 'param($id,$how)\nAdd-Type -Namespace W -Name U -MemberDefinition \'[DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr h, int n); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(System.IntPtr h);\'\n$h=(Get-Process -Id $id).MainWindowHandle\nif($how -eq "min"){$null=[W.U]::ShowWindow($h,6)}else{$null=[W.U]::ShowWindow($h,9);$null=[W.U]::SetForegroundWindow($h)}\n');
    const win32 = how => spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps, String(p.pid), how], { encoding: 'utf8' });
    await C.send('Runtime.evaluate', { expression: 'window.__ev=[];window.addEventListener("hz:host",e=>__ev.push(e.detail.type));1' });
    win32('up'); await sleep(700); win32('min'); await sleep(900); win32('up'); await sleep(900);
    const seen = await C.J('({ev:window.__ev,seen:HZcv09.seen})');
    chk('app: focus lost and focus back reach the page as hz:host events (window minimised and restored)', !!seen && seen.ev.includes('blur') && seen.ev.indexOf('focus', seen.ev.indexOf('blur')) > 0, seen);
    note('sleep, wake and lock use the same channel; they cannot be caused from a test on this PC');

    /* a killed page reloads */
    chk('app: the page process is found', renderer.length === 1, info);
    if (renderer.length === 1) {
      C.close();
      process.kill(renderer[0]);
      const died = await until(() => /the page died \(([\w-]+)\), reload 1/.exec(logOf()), 10000);
      C = await cdp(port, GAME);
      s = await C.J('({xp:st.xp,cv:!!window.HZcv09,host:!!window.HZhost,from:HZcv09.boot.from})');
      chk('app: a killed page is reloaded by itself with the save in it', !!died && !!s && s.xp === mark.xp && s.cv && s.host && !p.done, [died && died[0], s]);
    }

    /* a clean quit */
    const beforeQuit = fileSave().savedAt;
    await sleep(50);
    const left = await closeWindow(p);
    C.close();
    const after = fileSave();
    chk('app: asked to close, the app leaves by itself', left === true && p.code === 0, [left, p.code]);
    chk('app: on the way out the page was asked to save and the file holds that last save', /quit: the page saved/.test(logOf()) && after && after.savedAt > beforeQuit && after.xp === mark.xp, [logOf().split('\n').slice(-4), beforeQuit, after && after.savedAt]);

    /* second launch: the browser storage as the quit left it */
    p = start(); C = await cdp(port, GAME);
    s = await C.J('HZcv09.boot');
    /* the game saves once more as its page closes, so the browser copy may be a moment newer than the file, never older */
    chk('app: after the quit the browser storage on disk holds the save made on the way out (the quit flushed it)', !!s && s.local && s.file && s.fileAt === after.savedAt && s.localAt >= after.savedAt && s.localAt - after.savedAt < 3000 && s.from === 'local', [s, after.savedAt]);
    if (s) note('browser storage is ' + (s.localAt - s.fileAt) + ' ms newer than the file after the quit');
    C.close();
    chk('app: second clean quit', await closeWindow(p) === true);
    const kept = fileSave();

    /* third launch: the browser storage wiped from disk */
    fs.rmSync(path.join(ud, 'Local Storage'), { recursive: true, force: true });
    chk('app: the browser storage is gone from the profile', !fs.existsSync(path.join(ud, 'Local Storage')));
    p = start(); C = await cdp(port, GAME);
    s = await C.J('({boot:HZcv09.boot,xp:st.xp,bad:HZsave150.bad,flag:localStorage.getItem(' + JSON.stringify(KEY + '.badflag') + ')})');
    chk('app: with the browser storage cleared, the save comes back from the plain file', !!s && s.boot.local === false && s.boot.from === 'file' && s.boot.fileAt === kept.savedAt && s.xp === mark.xp && s.bad === 0 && s.flag === null, [s, kept && kept.savedAt]);
    chk('app: no page errors', !C.exc.length, C.exc);
    C.close();
    chk('app: third clean quit', await closeWindow(p) === true);

    /* fourth launch: an older save with far more progress was put in place of the file while the app was closed */
    const cloud = Object.assign(fileSave(), { xp: 90000 }); cloud.savedAt -= 3600000;
    fs.writeFileSync(file('cur'), JSON.stringify(cloud));
    p = start(); C = await cdp(port, GAME);
    s = await C.J('({boot:HZcv09.boot,xp:st.xp})');
    const own = path.join(ud, 'save', 'horizonte.file.' + cloud.savedAt + '.json');
    chk('app: a file that is older than the browser save is not loaded', !!s && s.boot.from === 'local' && s.boot.lost === true && s.xp === mark.xp, s);
    for (let i = 0; i < 3; i++) { await C.J('(()=>{save();HZcv09.flush();return 1})()'); await sleep(400) }
    chk('app: after three more saves that file is still there under its own name, word for word', read(own) === JSON.stringify(cloud) && fileSave().xp === mark.xp && JSON.parse(read(file('prev'))).xp === mark.xp, fs.readdirSync(path.join(ud, 'save')));

    /* what the page may do */
    let hits = 0;
    const web = require('http').createServer((q, a) => { hits++; a.end('x') });
    await new Promise(r => web.listen(0, '127.0.0.1', r));
    s = await C.J(`(async()=>{const q=async n=>{try{return (await navigator.permissions.query({name:n})).state}catch(e){return e.message}};
      const out=[];for(const n of ['microphone','camera','geolocation','notifications'])out.push(await q(n));
      let got='refused';try{await fetch('http://127.0.0.1:${web.address().port}/',{mode:'no-cors'});got='answered'}catch(e){}
      const f=document.createElement('iframe');f.src='http://127.0.0.1:${web.address().port}/frame';document.body.appendChild(f);await new Promise(r=>setTimeout(r,800));f.remove();
      let clip='';try{clip=(await fetch('audio/'+(document.querySelector('script[data-src]').dataset.src.split('/')[1]))).ok}catch(e){clip=String(e)}
      return {out,got,clip}})()`);
    web.close();
    chk('app: microphone, camera, location and notifications are refused', !!s && s.out.join() === 'denied,denied,denied,denied', s);
    chk('app: a web address is not reached, by the page or by a frame in it; the game\'s own sound files are', !!s && s.got === 'refused' && hits === 0 && s.clip === true, [s, hits]);

    /* the game's own way out */
    const out = await C.J(OLD_MENU('exitBtn')) && await C.J(EXIT) || { xp: mark.xp + 5, at: 0 };
    chk('app: the game\'s own exit button pressed twice: the app leaves', await Promise.race([p.gone.then(() => p.code === 0), sleep(12000).then(() => false)]) === true);
    C.close();
    chk('app: and the file holds the save made on the way out', fileSave().xp === out.xp && fileSave().savedAt >= out.at && /quit: the page saved[^\n]*\n$/.test(logOf()), [out, fileSave().xp, logOf().split('\n').slice(-3)]);

    /* fifth launch: the window closed underneath the page, past the wrapped window.close */
    p = start(); C = await cdp(port, GAME);
    s = await C.J('({boot:HZcv09.boot,xp:st.xp})');
    chk('app: an ordinary restart makes no copy of the file', !!s && s.boot.lost === false && s.xp === out.xp && fs.readdirSync(path.join(ud, 'save')).filter(x => /\.file\./.test(x)).length === 1, [s, fs.readdirSync(path.join(ud, 'save'))]);
    await C.J(`(()=>{const f=document.createElement('iframe');document.body.appendChild(f);st.xp+=7;save();f.contentWindow.close.call(window);return 1})()`);
    const went = await Promise.race([p.gone.then(() => true), sleep(12000).then(() => false)]);
    C.close();
    note('window closed without asking (nothing in the game does this): the last save is in ' + (fileSave().xp === out.xp + 7 ? 'the file' : 'the browser storage only'));

    /* sixth launch: the game erased while a write is on its way, five times */
    p = start(); C = await cdp(port, GAME);
    s = await C.J('({xp:st.xp})');
    chk('app: that way out loses nothing either', went && !!s && s.xp === out.xp + 7, [went, s]);
    let back = 0; const boots = [];
    for (let i = 1; i <= 5; i++) {
      if (await C.J(OLD_MENU('delSave')) !== true) { boots.push('no button'); back++; break }
      await C.J('(()=>{st.xp=' + (7000 + i) + ';save();HZcv09.flush();return 1})()'); await sleep(700);
      await C.J('(()=>{save();HZcv09.flush();return 1})()');
      C.send('Runtime.evaluate', { expression: ERASE }); await sleep(2500); C.close();
      C = await cdp(port, GAME);
      s = await C.J('({xp:st.xp,from:HZcv09.boot.from})'); boots.push(s);
      if (!s || s.xp >= 7000 || s.from !== 'none') back++;
    }
    chk('app: an erased game does not come back after the reload', back === 0, boots);
    C.close();
    chk('app: last clean quit', await closeWindow(p) === true);
    chk('app: the save with the most progress is still kept after all of it', read(own) === JSON.stringify(cloud));
    chk('app: the log never fell back to the old start-up', !/plain way/.test(logOf()), logOf());
    note('files in save/: ' + fs.readdirSync(path.join(ud, 'save')).join(', '));
  } catch (e) { bad++; console.log('FAIL app run ' + (e && e.stack || e)) }
  /* nothing started here may stay behind */
  for (const p of started) if (!p.done) { try { spawnSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }) } catch (e) {} note('stopped process ' + p.pid) }
}

(async () => {
  try {
    scripts();
    await saveFiles();
    await keptSaves();
    pageUnit();
    const j = builder();
    if (j) stub(j);
    if (j && flag('--image')) image(path.resolve(flag('--image')), true, j);
    if (j && flag('--plain')) image(path.resolve(flag('--plain')), false, j);
    if (flag('--electron') && flag('--app')) await realApp(path.resolve(flag('--electron')), path.resolve(flag('--app')));
  } catch (e) { bad++; console.log('FAIL run ' + (e && e.stack || e)) }
  try { fs.rmSync(tmp, { recursive: true, force: true }) } catch (e) {}
  if (argv.includes('--skip-page') || !fs.existsSync(PAGE)) {
    if (!argv.includes('--skip-page')) { bad++; console.log('FAIL no page at ' + PAGE + ' (build it with: node tools/cv/chain.js --only cv09 out/cv09.html)') }
    console.log('cv09_test: ' + ok + ' ok, ' + bad + ' fail');
    process.exit(bad ? 1 : 0);
  }
  await realPage();
})();
