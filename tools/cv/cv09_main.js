'use strict';
/* The app around the game page on the Deck. Bundled as shell.js; main.js tries it first and starts
   main_base.js (the start-up shipped before this file existed) if it throws.

   What it adds: one running copy, the save kept as a plain file next to the browser storage, sleep, wake and
   focus told to the page, storage forced to disk, a dead page reloaded, no second windows, links or zoom.
   Anything that goes wrong after start-up ends in fallback(), which opens the game the old way. */
const fs = require('fs'), path = require('path');

/* ---- save files: save/horizonte.json and the copies kept beside it ----
   A save that is about to be left behind goes to a file of its own, horizonte.<why>.<savedAt>.json:
     local    a browser save that lost to a newer file at start
     file     a save file that lost to a newer browser save at start
     erased   the save as it was when the player erased the game
     bad      a current file that could not be read */
const FILES = {
  cur: 'horizonte.json',                 // the save the page last handed over
  prev: 'horizonte.prev.json',           // the file before the last write
  check: 'deck-check.txt'
};
const KEEP = 8;                          // copies kept of each sort
const MAX_SAVE = 16 * 1024 * 1024, MAX_NOTE = 8192;

const plain = o => !!o && typeof o === 'object' && !Array.isArray(o);
/* the same test the game applies before it restores a save */
const valid = d => plain(d) && d.xp !== null && d.xp !== '' && Number.isFinite(Number(d.xp)) && Number(d.xp) >= 0 &&
  plain(d.seen) && (!d.vida || plain(d.vida)) && (!d.casa || plain(d.casa));

function parseSave(text) {
  if (typeof text !== 'string' || !text || text.length > MAX_SAVE) return null;
  try { const d = JSON.parse(text); return valid(d) ? d : null } catch (e) { return null }
}

/* The save to start from: the current file, or the one before it when the current one is missing or damaged. */
function readSave(dir) {
  for (const name of [FILES.cur, FILES.prev]) {
    let text = null;
    try { text = fs.readFileSync(path.join(dir, name), 'utf8') } catch (e) { continue }
    if (parseSave(text)) return { text, name };
  }
  return null;
}

/* the whole text on disk under a spare name; the caller renames it into place */
async function fill(file, text, io) {
  let fh = null;
  try {
    fh = await io.open(file, 'w');
    await fh.writeFile(text, 'utf8');
    await fh.sync();
    await fh.close();
  } catch (e) {
    try { if (fh) await fh.close() } catch (_) {}
    try { await io.unlink(file) } catch (_) {}
    throw e;
  }
}
async function put(file, text, io) {
  await fill(file + '.tmp', text, io);
  try { await io.rename(file + '.tmp', file) } catch (e) { try { await io.unlink(file + '.tmp') } catch (_) {} throw e }
}

/* ---- kept copies ---- */
const xpOf = text => { try { return Number(JSON.parse(text).xp) || 0 } catch (e) { return 0 } };
const timeOf = text => { try { return Math.min(Math.max(Math.trunc(Number(JSON.parse(text).savedAt)) || 0, 0), Number.MAX_SAFE_INTEGER) } catch (e) { return 0 } };

/* the kept copies of one sort, oldest first */
async function kept(dir, why, io) {
  io = io || fs.promises;
  const re = new RegExp('^horizonte\\.' + why + '\\.(\\d+)(?:-(\\d+))?\\.json$');
  let names = [];
  try { names = await io.readdir(dir) } catch (e) { if (e.code !== 'ENOENT') throw e }
  return names.map(name => ({ name, m: re.exec(name) })).filter(x => x.m)
    .map(x => ({ name: x.name, at: Number(x.m[1]), n: Number(x.m[2]) || 1 }))
    .sort((a, b) => a.at - b.at || a.n - b.n);
}

/* a name for this text that no other save has; the name it already has if it was kept before */
async function keptName(dir, why, text, at, io) {
  for (let n = 1; ; n++) {
    const name = 'horizonte.' + why + '.' + at + (n > 1 ? '-' + n : '') + '.json';
    let there = null;
    try { there = await io.readFile(path.join(dir, name), 'utf8') } catch (e) { if (e.code !== 'ENOENT') throw e }
    if (there === null || there === text) return { name, there: there !== null };
  }
}

/* More than KEEP of one sort: the oldest go, but never the one with the most progress nor the one just added. */
async function trim(dir, why, added, io) {
  const all = await kept(dir, why, io);
  if (all.length <= KEEP) return;
  let best = null;
  for (const k of all) {
    k.xp = xpOf(await io.readFile(path.join(dir, k.name), 'utf8'));
    if (!best || k.xp >= best.xp) best = k;
  }
  const spare = all.filter(k => k !== best && k.name !== added).slice(0, all.length - KEEP);
  for (const k of spare) await io.unlink(path.join(dir, k.name));
}

/* Keeps a save under a name of its own; the name, or null when the text is not a save at all. */
async function keepCopy(dir, why, text, io) {
  io = io || fs.promises;
  if (typeof text !== 'string' || !text || text.length > MAX_SAVE) return null;
  try { if (!plain(JSON.parse(text))) return null } catch (e) { return null }
  await io.mkdir(dir, { recursive: true });
  const k = await keptName(dir, why, text, timeOf(text), io);
  if (!k.there) await put(path.join(dir, k.name), text, io);
  await trim(dir, why, k.name, io).catch(() => {});
  return k.name;
}

/* Moves a file to a name of its own; false when it is not there. */
async function moveCopy(dir, from, why, io) {
  let text = null;
  try { text = await io.readFile(path.join(dir, from), 'utf8') } catch (e) { if (e.code === 'ENOENT') return false; throw e }
  const good = !!parseSave(text), sort = good ? why : 'bad';
  const k = await keptName(dir, sort, text, good ? timeOf(text) : Date.now(), io);
  await io.rename(path.join(dir, from), path.join(dir, k.name));
  await trim(dir, sort, k.name, io).catch(() => {});
  return true;
}

/* Writes the save. The new text is complete on disk before the old file is touched, the old file stays as
   horizonte.prev.json, and a failure at any step leaves a readable save behind.
   Returns 'written', 'same' (already on disk) or 'refused' (not a save). */
async function writeSave(dir, text, io) {
  io = io || fs.promises;
  if (!parseSave(text)) return 'refused';
  await io.mkdir(dir, { recursive: true });
  const cur = path.join(dir, FILES.cur), tmp = cur + '.tmp';
  let old = null;
  try { old = await io.readFile(cur, 'utf8') } catch (e) {}
  if (old === text) return 'same';
  await fill(tmp, text, io);
  try {
    if (old !== null) {
      if (parseSave(old)) {
        const prev = path.join(dir, FILES.prev);
        await io.copyFile(cur, prev + '.tmp');
        await io.rename(prev + '.tmp', prev);
      } else {
        /* a damaged current file must not replace the good one before it */
        await moveCopy(dir, FILES.cur, 'bad', io);
      }
    }
    await io.rename(tmp, cur);
  } catch (e) {
    try { await io.unlink(tmp) } catch (_) {}
    throw e;
  }
  return 'written';
}

/* The player erased the game: the files step aside, so the next start does not bring the old save back. */
async function setAside(dir, io) {
  io = io || fs.promises;
  let moved = 0;
  for (const from of [FILES.cur, FILES.prev]) if (await moveCopy(dir, from, 'erased', io)) moved++;
  return moved;
}

async function writeNote(dir, text, io) {
  io = io || fs.promises;
  if (typeof text !== 'string') return false;
  await io.mkdir(dir, { recursive: true });
  await put(path.join(dir, FILES.check), text.slice(0, MAX_NOTE), io);
  return true;
}

module.exports = { FILES, valid, parseSave, readSave, writeSave, kept, keepCopy, setAside, writeNote, KEEP };

/* ---- the app ---- */
function run(electron) {
  const { app, BrowserWindow, ipcMain, powerMonitor, session } = electron;
  const { pathToFileURL } = require('url');

  app.commandLine.appendSwitch('ignore-gpu-blocklist');
  app.commandLine.appendSwitch('enable-gpu-rasterization');
  // sound with a controller only, and keep playing when Steam Game Mode reports the window as hidden or covered
  app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
  app.commandLine.appendSwitch('disable-renderer-backgrounding');
  app.commandLine.appendSwitch('disable-background-timer-throttling');
  app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
  app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

  const home = app.getPath('userData'), dir = path.join(home, 'save'), logFile = path.join(home, 'shell.log');
  const index = path.join(__dirname, 'index.html'), indexUrl = pathToFileURL(index).href;
  const READY_MS = 15000, HUNG_MS = 10000, ASK_MS = 800, FLUSH_MS = 30000, RELOADS = 3, RELOAD_SPAN = 600000;

  function log(line) {
    try { fs.mkdirSync(home, { recursive: true }); fs.appendFileSync(logFile, new Date().toISOString() + ' ' + line + '\n') } catch (e) {}
  }
  try { if (fs.statSync(logFile).size > 131072) fs.writeFileSync(logFile, fs.readFileSync(logFile, 'utf8').slice(-32768)) } catch (e) {}

  if (!app.requestSingleInstanceLock()) {
    log('second copy refused');
    app.quit();
    return;
  }

  let win = null, base = false, ready = false, loaded = false, shown = false;
  let watchdog = null, hung = null, reloads = [], quit = 'no', asked = null;
  let next = null, writing = null, wrote = 0, failed = 0, flushedAt = 0, heard = 0;
  let jobs = [], erased = false, moving = false, offered = null, onDisk = null;

  const same = url => {
    try { return decodeURI(String(url).split(/[?#]/)[0]).toLowerCase() === decodeURI(indexUrl).toLowerCase() } catch (e) { return false }
  };
  const mine = e => {
    try { return !base && !!win && !win.isDestroyed() && e.sender === win.webContents && same(e.senderFrame.url) } catch (_) { return false }
  };
  const tell = type => {
    try { if (win && !win.isDestroyed() && ready) win.webContents.send('hz:host', type) } catch (e) {}
  };
  const flush = () => {
    try { session.defaultSession.flushStorageData(); flushedAt = Date.now() } catch (e) {}
  };

  /* Save file writes, one at a time; a newer text replaces one that is still waiting. Jobs keep a save that the
     next write would push out, so they go first, and while one fails nothing is written over that save. */
  async function pump() {
    try {
      while (jobs.length || next !== null) {
        if (jobs.length) {
          try { await jobs[0](); jobs.shift() } catch (e) { if (failed++ < 5) log('a copy could not be kept: ' + e.message); return }
          continue;
        }
        const text = next; next = null;
        try {
          const r = await writeSave(dir, text);
          if (r !== 'refused') { onDisk = text; if (!moving) erased = false }
          if (r === 'written' && !wrote++) log('save file written');
          if (r === 'refused' && failed++ < 5) log('save file not written: the page sent something that is not a save');
        } catch (e) { if (failed++ < 5) log('save file not written: ' + e.message) }
      }
    } finally { writing = null }
  }
  const go = () => { if (!writing && (jobs.length || next !== null)) writing = pump() };
  const job = f => { jobs.push(f); go() };
  const later = (what, p) => p.then(r => r, e => log(what + ' failed: ' + e.message));

  /* today's start-up, word for word, once */
  function fallback(why) {
    if (base) return;
    base = true;
    log('starting the plain way: ' + why);
    clearTimeout(watchdog); clearTimeout(hung);
    const old = win; win = null;
    try { if (old && !old.isDestroyed()) old.destroy() } catch (e) {}
    setImmediate(() => {
      try { require('./main_base.js') } catch (e) { log('plain start failed: ' + (e && e.stack || e)); app.quit() }
    });
  }

  function load() {
    ready = false; loaded = false;
    clearTimeout(watchdog);
    watchdog = setTimeout(() => { if (!ready && !loaded) fallback('the page was not ready after ' + READY_MS / 1000 + ' s') }, READY_MS);
    win.loadFile(index).catch(e => log('load: ' + e.message));
  }

  function revive(why) {
    if (base || quit !== 'no' || !win || win.isDestroyed()) return;
    const now = Date.now();
    reloads = reloads.filter(t => now - t < RELOAD_SPAN);
    if (reloads.length >= RELOADS) return fallback(why + ' after ' + RELOADS + ' reloads');
    reloads.push(now);
    log(why + ', reload ' + reloads.length);
    setTimeout(() => { if (!base && quit === 'no' && win && !win.isDestroyed()) load() }, 300);
  }

  /* before the app goes: the page saves (it gets ASK_MS), the save file is finished, storage is forced to disk */
  function finish(done) {
    let over = false;
    const end = why => {
      if (over) return;
      over = true; clearTimeout(limit); asked = null;
      flush();
      const leave = () => { log('quit: ' + why); setTimeout(done, 100) };
      go();
      if (writing) Promise.race([writing, new Promise(r => setTimeout(r, 1500))]).then(leave, leave); else leave();
    };
    const limit = setTimeout(() => end('the page did not answer'), ASK_MS);
    if (!win || win.isDestroyed() || !ready) return end('no page to ask');
    asked = () => end('the page saved');
    tell('save');
  }

  /* The game needs full screen and "copy" for its save code, nothing else, and it never goes online. */
  function guard() {
    const ses = session.defaultSession, allowed = p => p === 'fullscreen' || p === 'clipboard-sanitized-write';
    const each = [
      () => ses.setPermissionRequestHandler((wc, permission, answer) => answer(allowed(permission))),
      () => ses.setPermissionCheckHandler((wc, permission) => allowed(permission)),
      () => ses.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, answer) => answer({ cancel: true })),
      () => ses.setSpellCheckerEnabled(false)   // it would download word lists
    ];
    for (const f of each) try { f() } catch (e) { log('guard: ' + e.message) }
  }

  function open() {
    guard();
    win = new BrowserWindow({
      width: 1280, height: 800, fullscreen: true, autoHideMenuBar: true,
      backgroundColor: '#0B1020', title: 'Horizonte Sprint', icon: path.join(__dirname, 'icon.png'),
      webPreferences: {
        backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required',
        preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false
      }
    });
    const wc = win.webContents;
    win.setMenu(null);
    wc.setWindowOpenHandler(() => ({ action: 'deny' }));
    wc.on('will-navigate', (e, url) => { if (!same(url)) e.preventDefault() });
    wc.on('will-attach-webview', e => e.preventDefault());
    wc.on('zoom-changed', () => { try { wc.setZoomFactor(1) } catch (e) {} });
    wc.on('did-finish-load', () => {
      loaded = true; clearTimeout(watchdog);
      try { wc.setZoomFactor(1); wc.setVisualZoomLevelLimits(1, 1).catch(() => {}) } catch (e) {}
      try { wc.executeJavaScript('window.HZgpu=' + JSON.stringify(app.getGPUFeatureStatus()) + ';').catch(() => {}) } catch (e) {}
      if (!shown) {
        shown = true;
        try { const b = win.getBounds(); log('window: full screen ' + win.isFullScreen() + ', menu bar ' + win.isMenuBarVisible() + ', ' + b.width + 'x' + b.height) } catch (e) {}
      }
    });
    wc.on('before-input-event', (e, i) => {
      if (i.type === 'keyDown' && i.key === 'F11') win.setFullScreen(!win.isFullScreen());
    });
    wc.on('render-process-gone', (e, d) => {
      const reason = d && d.reason || 'unknown';
      if (reason !== 'clean-exit') revive('the page died (' + reason + ')');
    });
    win.on('unresponsive', () => {
      clearTimeout(hung);
      hung = setTimeout(() => {
        log('the page hung for ' + HUNG_MS / 1000 + ' s');
        try { wc.forcefullyCrashRenderer() } catch (e) { revive('the page hung') }
      }, HUNG_MS);
    });
    win.on('responsive', () => clearTimeout(hung));
    win.on('blur', () => { tell('blur'); flush() });
    win.on('focus', () => tell('focus'));
    win.on('close', e => {
      if (base || quit === 'done') return;
      e.preventDefault();
      app.quit();
    });
    win.on('closed', () => { win = null });
    load();
  }

  ipcMain.on('hz:boot', e => {
    let save = null;
    try {
      if (mine(e)) {
        /* after an erase there is no save until the new game has written its own, however slow the disk is */
        const s = erased ? null : readSave(dir);
        save = offered = s ? s.text : null;
        if (s && s.name !== FILES.cur) log('save read from ' + s.name);
      }
    } catch (err) { log('save not read: ' + err.message) }
    e.returnValue = { save };
  });
  ipcMain.on('hz:status', e => {
    let file = null;
    try { file = fs.statSync(path.join(dir, FILES.cur)).mtimeMs } catch (err) {}
    e.returnValue = mine(e) ? { file, flushed: flushedAt || null, writes: wrote, failed, heard } : null;
  });
  ipcMain.on('hz:ready', e => { if (mine(e)) { ready = true; clearTimeout(watchdog) } });
  ipcMain.on('hz:mirror', (e, text) => { if (mine(e) && typeof text === 'string') { next = text; go() } });
  ipcMain.on('hz:keep', (e, text) => {
    if (mine(e)) job(() => keepCopy(dir, 'local', text).then(n => { if (n) log('a newer save file won; the browser save is kept as ' + n) }));
  });
  ipcMain.on('hz:lost', e => {
    const text = offered;
    if (mine(e) && text && text !== onDisk) job(() => keepCopy(dir, 'file', text).then(n => { if (n) log('a newer browser save won; the save file is kept as ' + n) }));
  });
  /* The page waits for this answer, so it cannot reload and ask for the save before the mark is set. */
  ipcMain.on('hz:erased', e => {
    e.returnValue = true;
    if (!mine(e)) return;
    next = null;
    if (moving) return;
    erased = moving = true;
    job(() => setAside(dir).then(n => { moving = false; if (n) log('game erased by the player; ' + n + ' save files kept as horizonte.erased.*.json') }));
  });
  ipcMain.on('hz:quit', e => { if (mine(e)) app.quit() });
  ipcMain.on('hz:report', (e, text) => { if (mine(e)) later('writing ' + FILES.check, writeNote(dir, text)) });
  ipcMain.on('hz:saved', e => { if (mine(e) && asked) asked() });
  ipcMain.on('hz:heard', e => { if (mine(e)) heard++ });

  app.on('second-instance', () => {
    log('second launch refused');
    try {
      const w = win || BrowserWindow.getAllWindows()[0];
      if (w) { if (w.isMinimized()) w.restore(); w.focus() }
    } catch (e) {}
  });
  app.on('window-all-closed', () => { if (!base) app.quit() });
  app.on('before-quit', e => {
    if (base || quit === 'done') return;
    e.preventDefault();
    if (quit === 'busy') return;
    quit = 'busy';
    finish(() => { quit = 'done'; app.quit() });
  });
  process.on('uncaughtException', err => {
    log('error: ' + (err && err.stack || err));
    if (!base && !loaded) fallback('an error before the page loaded');
  });

  app.whenReady().then(() => {
    try {
      powerMonitor.on('suspend', () => { tell('suspend'); flush() });
      powerMonitor.on('resume', () => tell('resume'));
      powerMonitor.on('lock-screen', () => { tell('lock'); flush() });
      powerMonitor.on('unlock-screen', () => tell('unlock'));
      setInterval(flush, FLUSH_MS);
      open();
    } catch (e) {
      log('error: ' + (e && e.stack || e));
      fallback('the window could not be opened');
    }
  });
}

let electron = null;
try { electron = require('electron') } catch (e) {}
if (electron && electron.app) run(electron);
