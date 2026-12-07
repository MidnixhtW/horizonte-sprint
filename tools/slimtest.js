/* Mirror build_appimage.py split_audio(): write <out>/index.html with empty audio tags + <out>/audio/*.mp3 */
const fs = require('fs'), path = require('path');
const out = process.argv[2]; fs.mkdirSync(path.join(out, 'audio'), { recursive: true });
let n = 0, bytes = 0;
const html = fs.readFileSync(__dirname + '/../cur/emp.html', 'utf8').replace(/<script type="text\/x-hz-audio" data-f="([^"]+)">([^<]*)<\/script>/g, (m, f, b64) => {
  const name = 'audio/' + f.replace(/[^A-Za-z0-9._-]/g, '_'); const buf = Buffer.from(b64.trim(), 'base64');
  fs.writeFileSync(path.join(out, name), buf); n++; bytes += buf.length;
  return '<script type="text/x-hz-audio" data-f="' + f + '" data-src="' + name + '"></script>';
});
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('clips', n, (bytes / 1e6).toFixed(1) + 'MB', 'page', (Buffer.byteLength(html) / 1e6).toFixed(1) + 'MB');
