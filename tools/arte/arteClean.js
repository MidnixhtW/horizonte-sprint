/* arteClean: every embedded mp3 loses its ID3 tags. Runs last in the arte chain.
   Clips (script type text/x-hz-audio, base64) and mp3 data addresses (music, effects): the ID3v2 tag at the start (size field, plus its
   footer when flagged; several in a row too) and an ID3v1 tag at the end are dropped. Audio frames are never touched, so it is lossless.
   A clip that does not start on an mp3 frame afterwards stops the build. Refuses to apply twice. Exports patch(s, opts), strip(buf).
   Usage: node tools/arte/arteClean.js in.html out.html */
const fs = require('fs');
const MARK = '<meta name="arteClean" content="applied">';
const TAG = '<script type="text/x-hz-audio"', URI = 'data:audio/mpeg;base64,';

/* a valid MPEG audio layer III frame header at o; returns the frame length, 0 when it is none */
const RATE = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
const KB1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], KB2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
function frame(b, o) {
  if (o + 4 > b.length || b[o] !== 0xff || (b[o + 1] & 0xe0) !== 0xe0) return 0;
  const v = (b[o + 1] >> 3) & 3, layer = (b[o + 1] >> 1) & 3, br = b[o + 2] >> 4, sr = (b[o + 2] >> 2) & 3, pad = (b[o + 2] >> 1) & 1;
  if (v === 1 || layer !== 1 || br === 0 || br === 15 || sr === 3) return 0;
  return Math.floor((v === 3 ? 144 : 72) * (v === 3 ? KB1 : KB2)[br] * 1000 / RATE[v][sr]) + pad;
}
function strip(b) {
  let i = 0, j = b.length;
  while (i + 10 <= j && b.toString('latin1', i, i + 3) === 'ID3') {
    if ((b[i + 6] | b[i + 7] | b[i + 8] | b[i + 9]) & 128) throw new Error('arteClean: bad ID3 size');
    i += 10 + (b[i + 6] << 21 | b[i + 7] << 14 | b[i + 8] << 7 | b[i + 9]) + (b[i + 5] & 16 ? 10 : 0);
  }
  if (j - i >= 128 && b.toString('latin1', j - 128, j - 125) === 'TAG') j -= 128;
  return b.subarray(i, j);
}
function patch(s, opts) {
  if (s.includes(MARK)) throw new Error('arteClean already applied');
  const log = { clips: 0, uris: 0, tagged: 0, bytes: 0 }, out = [];
  const clean = (t, name) => {
    const a = Buffer.from(t, 'base64'), b = strip(a), n = frame(b, 0);
    /* the next frame follows the first one, so this is audio and not a chance match */
    if (!n || (n < b.length && !frame(b, n))) throw new Error('arteClean: no mp3 frame at the start of ' + name);
    if (b.length === a.length) return t;
    log.tagged++; log.bytes += a.length - b.length; return b.toString('base64');
  };
  const pass = (mark, start, end, each) => {
    out.length = 0; let p = 0, i;
    while ((i = s.indexOf(mark, p)) >= 0) {
      const a = start(i), b = end(a);
      if (a <= i || b < a) throw new Error('arteClean: broken ' + mark);
      out.push(s.slice(p, a), each(s.slice(a, b), s.slice(i, Math.min(a, i + 90)))); p = b;
    }
    out.push(s.slice(p)); s = out.join('');
  };
  pass(TAG, i => s.indexOf('>', i) + 1, a => s.indexOf('</script>', a), (t, n) => { log.clips++; return clean(t.trim(), n) });
  const B64 = /[^A-Za-z0-9+\/=]/g;
  pass(URI, i => i + URI.length, a => { B64.lastIndex = a; const m = B64.exec(s); return m ? m.index : -1 }, (t, n) => { if (t.length < 400) return t; log.uris++; return clean(t, n) });
  if (s.split('</head>').length !== 2) throw new Error('arteClean: </head> is not there once');
  s = s.replace('</head>', () => MARK + '\n</head>');
  if (opts && opts.log) Object.assign(opts.log, log);
  return s;
}
module.exports = { patch, strip, frame, MARK, TAG, URI };
if (require.main === module) {
  const s = fs.readFileSync(process.argv[2], 'utf8'), log = {}, o = patch(s, { log });
  fs.writeFileSync(process.argv[3], o);
  console.log('arteClean ok: ' + JSON.stringify(log) + '; ' + s.length + ' -> ' + o.length);
}
