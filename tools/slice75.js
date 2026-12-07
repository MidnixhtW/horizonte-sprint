/* Cut the 7 generated 4x4 icon sheets into one sprite atlas (16 columns x 7 rows of 96px icons).
   node tools/slice75.js <sheet dir> <out.png>   — sheets named s1.png .. s7.png. No packages: PNG via zlib. */
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const [dir, out] = process.argv.slice(2);
const S = +process.argv[4] || 96, COLS = 16, ROWS = +process.argv[5] || 7;

function decode(buf) {
  let p = 8, w, h, ct, bd; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; if (d[12]) throw new Error('interlaced png') }
    else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (bd !== 8 || (ct !== 2 && ct !== 6)) throw new Error('unsupported png ' + bd + '/' + ct);
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(w * h * 3);
  let prev = Buffer.alloc(stride), cur = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = src[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c }
      cur[i] = v & 255;
    }
    for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) px[(y * w + x) * 3 + k] = cur[x * bpp + k];
    [prev, cur] = [cur, prev];
  }
  return { w, h, px };
}
function crc32(b) { let c, t = crc32.t; if (!t) { t = crc32.t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } } c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(type, 'ascii'), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]) }
function encode(w, h, px) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; px.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3) }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const BG = [20, 24, 38];
const atlas = Buffer.alloc(COLS * S * ROWS * S * 3);
for (let i = 0; i < atlas.length; i += 3) { atlas[i] = BG[0]; atlas[i + 1] = BG[1]; atlas[i + 2] = BG[2] }
const report = [];
for (let s = 1; s <= ROWS; s++) {
  const { w, h, px } = decode(fs.readFileSync(path.join(dir, 's' + s + '.png')));
  const at = (x, y) => (y * w + x) * 3;
  // find the dark gap lines between cells (the grid is not evenly spaced), then the cells between them
  const dark = (x, y) => { const o = at(x, y); return px[o] + px[o + 1] + px[o + 2] < 36 };
  const runs = (n, m, f) => { const r = []; let st = -1; for (let i = 0; i < n; i++) { let k = 0; for (let j = 0; j < m; j++) if (f(i, j)) k++; const g = k / m > .8; if (g && st < 0) st = i; if (!g && st >= 0) { r.push([st, i - 1]); st = -1 } } if (st >= 0) r.push([st, n - 1]); return r };
  const cr = runs(w, h, (x, y) => dark(x, y)), rr = runs(h, w, (y, x) => dark(x, y));
  if (cr.length !== 5 || rr.length !== 5) throw new Error('s' + s + ': expected 5 gap lines each way, got ' + cr.length + ' cols ' + rr.length + ' rows');
  for (let cell = 0; cell < 16; cell++) {
    const ci = cell % 4, ri = Math.floor(cell / 4);
    const ix0 = cr[ci][1] + 4, ix1 = cr[ci + 1][0] - 4, iy0 = rr[ri][1] + 4, iy1 = rr[ri + 1][0] - 4; // inside the cell, clear of the gap lines
    // background = median-ish of the cell's inner corners
    const cs = [[ix0 + 4, iy0 + 4], [ix1 - 5, iy0 + 4], [ix0 + 4, iy1 - 5], [ix1 - 5, iy1 - 5]].map(([x, y]) => px.subarray(at(x, y), at(x, y) + 3));
    const bg = [0, 1, 2].map(k => cs.map(c => c[k]).sort((a, b) => a - b)[1]);
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = iy0; y < iy1; y++) for (let x = ix0; x < ix1; x++) { const o = at(x, y); if (Math.abs(px[o] - bg[0]) + Math.abs(px[o + 1] - bg[1]) + Math.abs(px[o + 2] - bg[2]) > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } }
    if (x1 < 0) { report.push('s' + s + ' cell ' + (cell + 1) + ' EMPTY'); continue }
    const side = Math.round(Math.max(x1 - x0, y1 - y0) * 1.1) + 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, sx = mx - side / 2, sy = my - side / 2;
    const ax = (cell + (s - 1) * 16) % COLS * S, ay = (s - 1) * S;
    for (let ty = 0; ty < S; ty++) for (let tx = 0; tx < S; tx++) {
      // area average over the source box for this target pixel
      const bx0 = sx + tx * side / S, bx1 = sx + (tx + 1) * side / S, by0 = sy + ty * side / S, by1 = sy + (ty + 1) * side / S;
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = Math.floor(by0); y < Math.ceil(by1); y++) for (let x = Math.floor(bx0); x < Math.ceil(bx1); x++) {
        let c; if (x < ix0 || x >= ix1 || y < iy0 || y >= iy1) c = bg; else { const o = at(x, y); c = [px[o], px[o + 1], px[o + 2]] }
        r += c[0]; g += c[1]; b += c[2]; n++;
      }
      const o = ((ay + ty) * COLS * S + ax + tx) * 3;
      // map the cell's own background onto the game's navy so all icons match
      let R = r / n, G = g / n, B = b / n;
      if (Math.abs(R - bg[0]) + Math.abs(G - bg[1]) + Math.abs(B - bg[2]) < 18) { R = BG[0]; G = BG[1]; B = BG[2] }
      atlas[o] = R; atlas[o + 1] = G; atlas[o + 2] = B;
    }
    report.push('s' + s + ' c' + (cell + 1) + ' box ' + (x1 - x0) + 'x' + (y1 - y0));
  }
}
fs.writeFileSync(out, encode(COLS * S, ROWS * S, atlas));
console.log(report.filter(r => /EMPTY/.test(r)).join('\n') || 'all ' + ROWS * 16 + ' cells found');
console.log('atlas', out, fs.statSync(out).size, 'bytes');
