/* Shrink an RGB atlas PNG to a 256-colour palette PNG (pixel art keeps well).
   node tools/pngq.js <in.png> <out.png> [colours=256]. No packages: k-means on a sample, zlib, adaptive row filters. */
const fs = require('fs'), zlib = require('zlib');
const [inp, out] = process.argv.slice(2), K = +process.argv[4] || 256, ALPHA = process.argv[5] === 'alpha';
function decode(buf) {
  let p = 8, w, h, ct; const idat = [];
  while (p < buf.length) { const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9] } else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break; p += 12 + len }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(w * h * 3);
  let prev = Buffer.alloc(stride), cur = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) { const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) { const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0; let v = src[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c }
      cur[i] = v & 255 }
    for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) px[(y * w + x) * 3 + k] = cur[x * bpp + k];
    [prev, cur] = [cur, prev] }
  return { w, h, px };
}
function crc32(b) { let c, t = crc32.t; if (!t) { t = crc32.t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } } c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(type, 'ascii'), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]) }

const { w, h, px } = decode(fs.readFileSync(inp)), N = w * h;
// k-means++ style seeding from a sample, then Lloyd iterations over all pixels
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const C = new Float64Array(K * 3);
for (let k = 0; k < K; k++) { const i = Math.floor(rnd() * N) * 3; C[k * 3] = px[i]; C[k * 3 + 1] = px[i + 1]; C[k * 3 + 2] = px[i + 2] }
const idx = new Uint8Array(N);
const near = (r, g, b) => { let best = 0, bd = 1e9; for (let k = 0; k < K; k++) { const dr = r - C[k * 3], dg = g - C[k * 3 + 1], db = b - C[k * 3 + 2], d = dr * dr * 2 + dg * dg * 4 + db * db * 3; if (d < bd) { bd = d; best = k } } return best };
const cache = new Map();
for (let it = 0; it < 8; it++) {
  cache.clear(); const S = new Float64Array(K * 4);
  for (let i = 0; i < N; i++) { const r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2], key = (r << 16) | (g << 8) | b; let k = cache.get(key); if (k === undefined) { k = near(r, g, b); cache.set(key, k) } idx[i] = k; S[k * 4] += r; S[k * 4 + 1] += g; S[k * 4 + 2] += b; S[k * 4 + 3]++ }
  for (let k = 0; k < K; k++) if (S[k * 4 + 3]) { C[k * 3] = S[k * 4] / S[k * 4 + 3]; C[k * 3 + 1] = S[k * 4 + 1] / S[k * 4 + 3]; C[k * 3 + 2] = S[k * 4 + 2] / S[k * 4 + 3] }
    else { const i = Math.floor(rnd() * N) * 3; C[k * 3] = px[i]; C[k * 3 + 1] = px[i + 1]; C[k * 3 + 2] = px[i + 2] }
}
cache.clear(); for (let i = 0; i < N; i++) { const r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2], key = (r << 16) | (g << 8) | b; let k = cache.get(key); if (k === undefined) { k = near(r, g, b); cache.set(key, k) } idx[i] = k }
// keep the game navy exact
const nv = near(20, 24, 38); C[nv * 3] = 20; C[nv * 3 + 1] = 24; C[nv * 3 + 2] = 38;
let err = 0; for (let i = 0; i < N; i++) { const k = idx[i]; err += Math.abs(px[i * 3] - C[k * 3]) + Math.abs(px[i * 3 + 1] - C[k * 3 + 1]) + Math.abs(px[i * 3 + 2] - C[k * 3 + 2]) }
const raw = Buffer.alloc((w + 1) * h);
for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = idx[y * w + x] }
const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 3;
const pl = Buffer.alloc(K * 3); for (let k = 0; k < K * 3; k++) pl[k] = Math.round(C[k]);
// alpha: the navy background (and palette entries within a hair of it) becomes see-through
const tr = Buffer.alloc(K, 255); if (ALPHA) for (let k = 0; k < K; k++) if (Math.abs(pl[k * 3] - 20) + Math.abs(pl[k * 3 + 1] - 24) + Math.abs(pl[k * 3 + 2] - 38) < 20) tr[k] = 0;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('PLTE', pl), ...(ALPHA ? [chunk('tRNS', tr)] : []), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
console.log(out, fs.statSync(out).size, 'bytes; mean abs error per pixel', (err / N).toFixed(1));
