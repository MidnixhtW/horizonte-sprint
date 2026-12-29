'use strict';
/* Bundled as preload.js. Gives the page window.HZhost (the app side of the save file and of sleep, wake and
   focus) and runs page() in the page before the game's own scripts.

   page() is also what cv09.js embeds in the page, so the game and the app cannot drift apart; whichever copy
   comes second finds window.HZcv09 and does nothing. Without window.HZhost it does nothing at all. */

/* Runs in the page's own world, as text: it must not use anything outside itself. */
function page() {
  var host = window.HZhost;
  if (!host || window.HZcv09) return;
  var K = 'horizonteSprint1', SENT = K + '.sent', LS = null;
  try { LS = window.localStorage } catch (e) {}
  if (!LS) return;

  var plain = function (o) { return !!o && typeof o === 'object' && !Array.isArray(o) };
  /* the game's own test for a save it will restore */
  var valid = function (d) {
    return plain(d) && d.xp !== null && d.xp !== '' && isFinite(Number(d.xp)) && Number(d.xp) >= 0 &&
      plain(d.seen) && (!d.vida || plain(d.vida)) && (!d.casa || plain(d.casa));
  };
  var call = function (name, a) { try { if (typeof host[name] === 'function') return host[name](a) } catch (e) {} };
  var api = window.HZcv09 = { v: 1, boot: { file: false, fileAt: 0, local: false, localAt: 0, from: 'none', late: false, lost: false }, sent: 0, seen: {} };

  /* Which save starts the game. The game's loader takes window.__EMBED_SAVE when its savedAt is later than
     the browser save's, so a newer file only has to be put there; whichever save loses is kept
     by the app as a file of its own. A losing file that this browser storage had sent itself (SENT is the savedAt of
     the last one) is only an earlier moment of the same game and needs no copy. */
  var fileText = typeof host.save === 'string' ? host.save : null, file = null;
  try { file = fileText ? JSON.parse(fileText) : null } catch (e) { file = null }
  if (!valid(file)) file = null;
  var localText = null, local = null;
  try { localText = LS.getItem(K); local = localText == null ? null : JSON.parse(localText) } catch (e) { local = null }
  if (!plain(local)) local = null;
  var late = false;
  try { late = typeof st !== 'undefined' } catch (e) { late = true }
  var wins = !!file && (!local || (Number(file.savedAt) || 0) > (Number(local.savedAt) || 0));
  api.boot = { file: !!file, fileAt: file ? Number(file.savedAt) || 0 : 0, local: !!local, localAt: local ? Number(local.savedAt) || 0 : 0, from: wins ? 'file' : local ? 'local' : 'none', late: late, lost: false };
  if (wins) {
    window.__EMBED_SAVE = file;
    if (local) call('keep', localText);
  } else if (file && fileText !== localText) {
    var sentAt = null;
    try { sentAt = LS.getItem(SENT) } catch (e) {}
    if (sentAt === null || sentAt !== String(file.savedAt)) { api.boot.lost = true; call('lost') }
  }

  /* Every write of the save goes to the app two seconds after the last one, and at the latest ten seconds
     after the first one that has not been sent. */
  var proto = Storage.prototype, setItem = proto.setItem, removeItem = proto.removeItem;
  var waiting = null, onFile = file ? fileText : null, quiet = 0, limit = 0;
  var flush = function () {
    clearTimeout(quiet); clearTimeout(limit); quiet = limit = 0;
    if (waiting === null) return;
    var text = waiting; waiting = null;
    if (text === onFile) return;
    onFile = text; api.sent++;
    call('mirror', text);
    try { setItem.call(LS, SENT, String(JSON.parse(text).savedAt)) } catch (e) {}
  };
  proto.setItem = function (k, v) {
    var r = setItem.apply(this, arguments);
    if (k === K && this === LS) {
      /* while a restore is under way the save guard writes its own text in place of v */
      var g = window.HZsave150;
      waiting = String(g && g.hold != null ? g.hold : v);
      clearTimeout(quiet); quiet = setTimeout(flush, 2000);
      if (!limit) limit = setTimeout(flush, 10000);
    }
    return r;
  };
  /* the player erased the game: the file must not bring it back at the next start */
  proto.removeItem = function (k) {
    var r = removeItem.apply(this, arguments);
    if (k === K && this === LS) {
      clearTimeout(quiet); clearTimeout(limit); quiet = limit = 0; waiting = null; onFile = null;
      call('erased');
    }
    return r;
  };
  api.flush = flush;
  window.addEventListener('pagehide', flush);

  /* sleep, wake, lock, unlock, blur, focus and "save now" from the app */
  var saveNow = function () { try { if (typeof save === 'function') save() } catch (e) {} };
  /* The game's own exit button calls window.close(), which drops the window before the app can finish the save
     file. The app is asked to leave instead; if it has not gone after three seconds the window closes itself. */
  if (typeof host.quit === 'function') {
    var close = window.close;
    window.close = function () {
      saveNow(); flush();
      call('quit');
      setTimeout(function () { close.call(window) }, 3000);
    };
  }

  call('on', function (type) {
    type = String(type);
    api.seen[type] = (api.seen[type] || 0) + 1;
    call('heard');
    try { window.dispatchEvent(new CustomEvent('hz:host', { detail: { type: type } })) } catch (e) {}
    if (type === 'save' || ((type === 'suspend' || type === 'lock') && !window.HZcv08)) saveNow();
    if (type === 'save' || type === 'suspend' || type === 'lock' || type === 'blur') flush();
    if (type === 'save') call('saved');
  });

  var say = function () { call('ready') };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', say); else say();

  /* Only if this ran after the game had already read its save: hand the newer file to the game's own restore, once. */
  if (wins && late) window.addEventListener('load', function () {
    try {
      if (sessionStorage.getItem('hzcv09late')) return;
      sessionStorage.setItem('hzcv09late', '1');
      if (window.HZDefSave && typeof HZDefSave.restore === 'function') HZDefSave.restore(file);
    } catch (e) {}
  });
}

if (typeof process === 'object' && process && process.type === 'renderer') {
  const { contextBridge, ipcRenderer } = require('electron');
  const subs = [];
  const send = (channel, a) => { try { ipcRenderer.send(channel, a) } catch (e) {} };
  let boot = null;
  try { boot = ipcRenderer.sendSync('hz:boot') } catch (e) {}
  ipcRenderer.on('hz:host', (e, type) => { for (const f of subs) try { f(String(type)) } catch (_) {} });
  contextBridge.exposeInMainWorld('HZhost', {
    v: 1,
    save: boot && typeof boot.save === 'string' ? boot.save : null,
    mirror: text => send('hz:mirror', String(text)),
    keep: text => send('hz:keep', String(text)),
    lost: () => send('hz:lost'),
    erased: () => { try { ipcRenderer.sendSync('hz:erased') } catch (e) {} },
    quit: () => send('hz:quit'),
    saved: () => send('hz:saved'),
    ready: () => send('hz:ready'),
    heard: () => send('hz:heard'),
    report: text => send('hz:report', String(text)),
    status: () => { try { return ipcRenderer.sendSync('hz:status') } catch (e) { return null } },
    on: f => { if (typeof f === 'function') subs.push(f) }
  });
  try {
    contextBridge.executeInMainWorld({ func: page });
  } catch (e) {
    try { require('electron').webFrame.executeJavaScript('(' + page.toString() + ')();') } catch (_) {}
  }
} else if (typeof module === 'object' && module) {
  module.exports = { page };
}
