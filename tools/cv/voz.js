/* Recorded lines for the cv builds.
   A build that speaks ships audio/cv/<id>.json, a list of { id, file, text, speaker, voice_id, status } in the shape of
   audio/v186/manifest.json, with its mp3 files beside it. Lines with status "ok" are embedded. Anything else is left
   out and the game shows that line as text only (HZcv.say(text) answers false).
   A sentence the game already has a clip for is never embedded again: the old clip keeps playing.

   read(id, manifest)   manifest: a list, a path to a json file, or nothing for audio/cv/<id>.json -> lines to embed
   embed(html, lines, { log })   writes the clips and the three voice tables; the page may be folded */
const fs = require('fs'), path = require('path');
const W = require('../fx183w.js'), { strip, frame } = require('../arte/arteClean.js');
const DIR = path.join(__dirname, '..', '..', 'audio', 'cv');
const Q = JSON.stringify;
const ANCHORS = [W.LOAD_A, W.VM_A, W.FV_A];
/* who must be in which voice (the cast of tools/fx183w.js) */
const CAST = [[/^Emily$/, 'ZBwnRDv8bTJaHNXcXHiA'], [/^player$/, 'Mj3DqkaO7pGoLz6e6049'], [/^Señorita Rina/, 'lwdhRScZZDhJwqDafsVP'], [/^Tía Tachi$/, 'aYQAm4rWuigkeuRA5i92'], [/^Narrador$/, 'SsO7anq9lnFq4QW8bfch']];

function read(id, manifest, dir) {
  dir = dir || DIR;
  let list = manifest;
  if (list == null || typeof list === 'string') {
    const f = typeof list === 'string' ? path.resolve(dir, list) : path.join(dir, id + '.json');
    if (!fs.existsSync(f)) { if (typeof manifest === 'string') throw new Error('voz: ' + id + ' names ' + f + ' but the file is not there'); return [] }
    dir = path.dirname(f);
    list = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
  }
  if (!Array.isArray(list)) throw new Error('voz: the manifest of ' + id + ' is not a list');
  const out = [];
  for (const e of list) {
    if (!e || e.status !== 'ok') continue;
    const file = path.basename(String(e.file || '')), text = String(e.text || '').trim();
    if (!/^[A-Za-z0-9_]+\.mp3$/.test(file)) throw new Error('voz: ' + id + ' has an odd file name ' + e.file);
    if (!text) throw new Error('voz: ' + id + ' ' + file + ' has no text');
    for (const [who, voice] of CAST) if (who.test(e.speaker || '') && e.voice_id !== voice) throw new Error('voz: ' + file + ' (' + e.speaker + ') is not in voice ' + voice);
    const p = path.join(dir, file);
    if (!fs.existsSync(p)) throw new Error('voz: ' + id + ' lists ' + file + ' as ok but the file is not there');
    out.push({ build: id, id: e.id, file, text, speaker: e.speaker || '', voice: e.voice_id || '', path: p });
  }
  return out;
}

function one(s, a) {
  const i = s.indexOf(a);
  if (i < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('voz: anchor not found once: ' + a);
  return i;
}

function embed(html, L, opts) {
  const log = { clips: 0, reused: 0, faces: 0, bytes: 0 };
  const done = () => { if (opts && opts.log) Object.assign(opts.log, log); return html };
  if (!L || !L.length) return done();
  const k0 = one(html, W.LOAD_A) + W.LOAD_A.length, k1 = html.indexOf(W.LOAD_B, k0);
  if (k1 < 0) throw new Error('voz: the clip list has no end');
  const keys = new Set(JSON.parse('[' + html.slice(k0, k1) + ']'));
  const seen = new Set(), add = [];
  for (const e of L) {
    if (seen.has(e.text)) throw new Error('voz: two clips for ' + e.text);
    seen.add(e.text);
    if (html.includes(Q(e.text) + ':["')) { log.reused++; continue }
    if (keys.has(e.file) || html.includes(W.TAG(e.file))) throw new Error('voz: ' + e.file + ' is already in the page');
    const b = strip(fs.readFileSync(e.path)), n = frame(b, 0);
    if (!n || (n < b.length && !frame(b, n))) throw new Error('voz: ' + e.file + ' does not start on an mp3 frame');
    add.push(Object.assign({ data: b.toString('base64') }, e));
    log.bytes += b.length;
  }
  if (!add.length) return done();
  const put = (a, text) => { const i = one(html, a); html = html.slice(0, i) + text + html.slice(i) };
  put(W.TAG('F001.mp3'), add.map(e => W.TAG(e.file) + e.data + '</script>\n').join(''));
  put(W.VM_A, '});Object.assign(VMAP,{' + add.map(e => Q(e.text) + ':[' + Q(e.file) + ',0,null]').join(','));
  const j = html.indexOf(W.LOAD_B, one(html, W.LOAD_A));
  html = html.slice(0, j) + ',' + add.map(e => Q(e.file)).join(',') + html.slice(j);
  const faces = add.filter(e => W.VOICES[e.voice] && W.VOICES[e.voice].fv);
  if (faces.length) {
    const f = html.indexOf(W.FV_B, one(html, W.FV_A));
    if (f < 0) throw new Error('voz: the voice face table has no end');
    html = html.slice(0, f) + ', ' + faces.map(e => Q(e.file) + ': ' + Q(W.VOICES[e.voice].fv)).join(', ') + html.slice(f);
    log.faces = faces.length;
  }
  log.clips = add.length;
  return done();
}

module.exports = { read, embed, DIR, CAST, ANCHORS };
