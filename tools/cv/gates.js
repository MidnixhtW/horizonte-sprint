/* Read-only checks for the cv build line. Nothing here writes to a page.

   node tools/cv/gates.js [page.html]     default out/cv.html; prints one line per gate, exit 1 if any fails

   Used by chain.js:
     base(buf)                 the base page is the pinned release (SHA-256), else throws
     fresh(html)               the page carries no cv mark yet, else throws
     once(html, list, who)     every anchor in the list occurs exactly once, else throws with the anchor
     apart(html, steps)        no two builds' anchors overlap
     banned(text, name)        banned calls in runtime text that a build embeds -> list of findings
     gained(before, after, allow)   the finished page has no more banned calls than the base, else throws
     typing(html)              boxes that take typing -> { seen, left }
     parse(html)               every script block parses -> how many
     audio(html)               every clip tag has the form the app builder splits, else throws
     spanish(html)             tools/lint_banned.js -> hits
     tells(html)               tools/zz180scrub.js gate -> { total, hits }
     page(html)                all of the finished-page gates -> [{ gate, ok, note }]
     fold(html) / unfold(lean, store)   long base64 runs out and back in, so the checks run on 7 MB */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

const HASH = 'FFFA08A071CF0D0179221F6943A660DE26870C0E29C18CE899D2674AD8617213';
const ORDER = ['cv00', 'cv01', 'cv02', 'cv03a', 'cv03b', 'cv03c', 'cv04', 'cv05a', 'cv05b', 'cv06', 'cv07', 'cv08', 'cv09', 'cv10', 'cv11', 'cv12', 'cv13', 'cv14'];
const mark = id => '<meta name="' + id + '" content="applied">';
const MARKED = /<meta name="(cv\d\d[a-c]?)" content="applied">/g;

function cnt(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n }
function hashOf(buf) { return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase() }

function base(buf) {
  const h = hashOf(buf);
  if (h !== HASH) throw new Error('gates: the base page is not the pinned release (SHA-256 ' + h.slice(0, 16) + '..., want ' + HASH.slice(0, 16) + '...)');
  return h;
}
function marks(html) { const out = []; let m; MARKED.lastIndex = 0; while ((m = MARKED.exec(html))) out.push(m[1]); return out }
function fresh(html) {
  const had = marks(html);
  if (had.length) throw new Error('gates: the page already carries ' + had.join(', ') + '; a build is never applied twice');
}
function once(html, list, who) {
  for (const a of list) {
    if (typeof a !== 'string' || !a) throw new Error((who || 'gates') + ': an anchor is empty');
    const n = cnt(html, a);
    if (n !== 1) throw new Error((who || 'gates') + ': anchor found ' + n + 'x, want 1: ' + a);
  }
}
/* steps: [{ id, anchors }] */
function apart(html, steps) {
  const spans = [];
  for (const s of steps) for (const a of s.anchors) { const i = html.indexOf(a); spans.push([i, i + a.length, s.id, a]) }
  spans.sort((x, y) => x[0] - y[0]);
  for (let i = 1; i < spans.length; i++) if (spans[i][0] < spans[i - 1][1])
    throw new Error('gates: anchors of ' + spans[i - 1][2] + ' and ' + spans[i][2] + ' overlap: ' + spans[i][3]);
}

const BAN = [
  ['Math.random', /\bMath\s*\.\s*random\b/g],
  ['speechSynthesis', /\bspeechSynthesis\b/g],
  ['getUserMedia', /\bgetUserMedia\b/g],
  ['SpeechRecognition', /SpeechRecognition\b/g],
  ['<input', /<input\b/gi],
  ['<textarea', /<textarea\b/gi],
  ['contenteditable', /contenteditable/gi]
];
/* cv08 switches the device voice off, so its runtime may name it on at most three lines */
const EXCEPT = { cv08: { word: 'speechSynthesis', lines: 3 } };
function banned(text, name) {
  const out = [], ex = EXCEPT[String(name || '').replace(/(_rt)?(\.js)?$/, '')];
  const lines = String(text).split('\n');
  for (const [word, re] of BAN) {
    const at = [];
    lines.forEach((l, i) => { re.lastIndex = 0; if (re.test(l)) at.push(i + 1) });
    if (!at.length) continue;
    if (ex && ex.word === word && at.length <= ex.lines) continue;
    out.push((name || 'text') + ' holds ' + word + ' (line ' + at.slice(0, 5).join(', ') + ')');
  }
  return out;
}
function count(text, re) { re.lastIndex = 0; return (text.match(re) || []).length }
/* allow: { word: n } extra occurrences that passed banned() as a named exception */
function gained(before, after, allow) {
  for (const [word, re] of BAN) {
    const d = count(after, re) - count(before, re) - ((allow && allow[word]) || 0);
    if (d > 0) throw new Error('gates: the page gained ' + d + 'x ' + word);
  }
}

/* the test tools/notype.js ends with, without writing: no box that takes typing */
function typing(html) {
  const left = [], re = /<textarea\b[^>]*>|<input\b[^>]*>/g; let m, seen = 0;
  while ((m = re.exec(html))) {
    seen++; const t = m[0];
    if (/\breadonly\b/.test(t) || /type="(file|checkbox|radio|range|hidden|button)"/.test(t)) continue;
    left.push(t.slice(0, 90));
  }
  if (/data-hookedit="/.test(html)) left.push('data-hookedit');
  return { seen, left };
}

function scripts(html) {
  const out = [], re = /<script\b([^>]*)>/g; let m;
  while ((m = re.exec(html))) {
    const end = html.indexOf('</script>', re.lastIndex);
    if (end < 0) throw new Error('gates: a script block is never closed at ' + m.index);
    out.push({ type: (/\btype="([^"]*)"/.exec(m[1]) || [])[1] || '', id: (/\bid="([^"]*)"/.exec(m[1]) || [])[1] || '', code: html.slice(re.lastIndex, end), at: m.index });
    re.lastIndex = end;
  }
  return out;
}
function parse(html) {
  let n = 0;
  for (const b of scripts(html)) {
    if (b.type && !/javascript|module/.test(b.type)) continue;
    try { new vm.Script(b.code, { filename: b.id || 'block@' + b.at }) } catch (e) {
      throw new Error('gates: script ' + (b.id || 'at ' + b.at) + ' does not parse: ' + e.message);
    }
    n++;
  }
  return n;
}

const CLIP = '<script type="text/x-hz-audio"', CLIP_FULL = /<script type="text\/x-hz-audio" data-f="[^"<>]+\.mp3">/g;
function audio(html) {
  const all = cnt(html, CLIP), good = (html.match(CLIP_FULL) || []).length;
  if (all !== good) throw new Error('gates: ' + (all - good) + ' clip tag(s) are not in the form the app builder splits');
  return all;
}
function spanish(html) { return require('../lint_banned.js').lint(html) }
function tells(html) { return require('../zz180scrub.js').gate(html) }

const HOLE_A = '\u0001', HOLE_B = '\u0002', RUN = /[A-Za-z0-9+\/]{4096,}={0,2}/g, HOLE = /\u0001(\d+)\u0002/g;
function fold(html) {
  if (html.includes(HOLE_A) || html.includes(HOLE_B)) throw new Error('gates: the page already holds a placeholder character');
  const store = [];
  return { store, lean: html.replace(RUN, m => HOLE_A + (store.push(m) - 1) + HOLE_B) };
}
function unfold(lean, store) {
  const seen = new Uint8Array(store.length);
  const html = lean.replace(HOLE, (m, i) => {
    if (!(+i < store.length)) throw new Error('gates: unknown placeholder ' + i);
    if (seen[+i]++) throw new Error('gates: embedded data was copied (placeholder ' + i + ' twice)');
    return store[+i];
  });
  let lost = 0; for (const v of seen) if (!v) lost++;
  return { html, lost };
}

/* every gate that can be asked of a finished page by itself; html may be folded */
function page(html) {
  const out = [], run = (gate, fn) => { try { out.push({ gate, ok: true, note: String(fn() || '') }) } catch (e) { out.push({ gate, ok: false, note: e.message }) } };
  run('typing', () => { const t = typing(html); if (t.left.length) throw new Error('typing boxes: ' + t.left.join(' | ')); return t.seen + ' tags seen, 0 left' });
  run('scripts', () => parse(html) + ' script blocks parse');
  run('clips', () => audio(html) + ' clip tags in the builder form');
  run('spanish', () => { const h = spanish(html); if (h.length) throw new Error(h.length + ' banned form(s): ' + h.slice(0, 4).map(x => x.k + ' | ' + x.c).join(' ;; ')); return 'no banned form' });
  run('tells', () => { const g = tells(html); if (g.total) throw new Error(g.total + ' hit(s): ' + g.hits.slice(0, 4).map(x => '[' + x.word + '] ' + x.ctx).join(' ;; ')); return 'no tooling or authorship text' });
  run('marks', () => {
    const had = marks(html), twice = had.filter((id, i) => had.indexOf(id) !== i), odd = had.filter(id => !ORDER.includes(id));
    if (twice.length || odd.length) throw new Error('marks ' + had.join(' ') + (twice.length ? ', twice: ' + twice.join(' ') : '') + (odd.length ? ', unknown: ' + odd.join(' ') : ''));
    if (had.join() !== ORDER.filter(id => had.includes(id)).join()) throw new Error('marks out of order: ' + had.join(' '));
    return had.length ? had.join(' ') : 'no build applied';
  });
  return out;
}

module.exports = { HASH, ORDER, BAN, mark, marks, cnt, hashOf, base, fresh, once, apart, banned, gained, typing, scripts, parse, audio, spanish, tells, fold, unfold, page };

if (require.main === module) {
  const f = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'out', 'cv.html'));
  let bad = 0;
  try {
    const res = page(fold(fs.readFileSync(f, 'utf8')).lean);
    for (const r of res) { if (!r.ok) bad++; console.log((r.ok ? 'ok   ' : 'FAIL ') + r.gate + ': ' + r.note) }
  } catch (e) { bad++; console.log('FAIL ' + e.message) }
  console.log(bad ? 'GATES FAIL ' + bad : 'GATES OK ' + f);
  process.exit(bad ? 1 : 0);
}
