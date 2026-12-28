/* arteClean_test: the built page before and after tools/arte/arteClean.js, compared clip by clip.
   Usage: node tools/arte/arteClean_test.js before.html [port]   before = the chain without this step (a page that already has it is refused).
   Every clip and mp3 address still starts on an mp3 frame, the count and order are unchanged, the audio bytes are the old ones without the
   tags, no clip names a tool, ten random clips decode with ffmpeg to the same samples, and the page plays clips in headless Edge. */
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const TOOLS = path.dirname(__dirname), ROOT = path.dirname(TOOLS), T = require('./arteClean.js'), { launch, sleep } = require(path.join(TOOLS, 'cdp150.js'));
let ok = 0, fail = 0;
const check = (n, p, info) => { p ? ok++ : fail++; console.log((p ? '  ok   ' : '  FAIL ') + n + (info !== undefined ? ' (' + JSON.stringify(info).slice(0, 500) + ')' : '')) };
function mp3s(s) {
  const L = []; let m;
  const a = /<script type="text\/x-hz-audio" data-f="([^"]+)">([^<]*)<\/script>/g; while ((m = a.exec(s))) L.push([m[1], Buffer.from(m[2], 'base64')]);
  const n = L.length, b = /data:audio\/mpeg;base64,([A-Za-z0-9+\/=]{400,})/g; while ((m = b.exec(s))) L.push(['uri' + (L.length - n), Buffer.from(m[1], 'base64')]);
  return { L, n };
}
(async () => {
  /* made-up files: footer flag, two tags in a row, a tag at the end, nothing to do */
  const F = Buffer.concat(Array.from({ length: 4 }, () => { const b = Buffer.alloc(417, 7); b.set([0xff, 0xfb, 0x90, 0x00]); return b }));
  const id3 = (n, foot) => Buffer.concat([Buffer.from([0x49, 0x44, 0x33, 4, 0, foot ? 16 : 0, 0, 0, n >> 7, n & 127]), Buffer.alloc(n + (foot ? 10 : 0), 1)]);
  const end = Buffer.concat([Buffer.from('TAG'), Buffer.alloc(125)]), same = b => Buffer.compare(T.strip(b), F) === 0;
  check('tags: plain, with footer, two in a row, at the end, none', same(Buffer.concat([id3(300), F])) && same(Buffer.concat([id3(200, 1), F])) && same(Buffer.concat([id3(9), id3(140), F])) && same(Buffer.concat([id3(5), F, end])) && same(F));
  let bad = ''; try { T.patch('<script type="text/x-hz-audio" data-f="x">' + Buffer.alloc(900, 65).toString('base64') + '</script></head>') } catch (e) { bad = e.message } check('a clip that is not mp3 stops the build', /no mp3 frame/.test(bad));

  const before = fs.readFileSync(process.argv[2], 'utf8'), log = {}, after = T.patch(before, { log });
  let twice = ''; try { T.patch(after) } catch (e) { twice = e.message } check('refuses to apply twice', /already applied/.test(twice));
  const A = mp3s(before), B = mp3s(after);
  check('same clips, same order', A.n > 1300 && A.n === B.n && A.L.length === B.L.length && A.L.every((x, i) => x[0] === B.L[i][0]), [A.n, A.L.length, log]);
  check('each one is the end of the old one: nothing dropped but the tags', A.L.every((x, i) => { const y = B.L[i][1]; return x[1].subarray(x[1].length - y.length).equals(y) && x[1].length - y.length === log0(x[1]) }));
  check('each one starts on an mp3 frame followed by another', B.L.every(x => { const n = T.frame(x[1], 0); return n && (n >= x[1].length || T.frame(x[1], n)) }));
  const mark = b => /c2pa|GEOB|Eleven/.test(b.toString('latin1')), had = A.L.filter(x => mark(x[1])).length;
  check('no clip names a tool', B.L.every(x => !mark(x[1]) && x[1].toString('latin1', 0, 3) !== 'ID3'), { before: had, after: B.L.filter(x => mark(x[1])).length });
  const rest = s => s.replace(/(data-f="[^"]+">|data:audio\/mpeg;base64,)[A-Za-z0-9+\/=]{400,}/g, '$1').replace(T.MARK + '\n', '');
  check('the rest of the page is untouched', rest(before) === rest(after));
  /* a match inside base64 letters is chance: read the text without them, and the embedded files decoded */
  const text = rest(after).replace(/[A-Za-z0-9+\/=]{300,}/g, ''), files = [...rest(after).matchAll(/[A-Za-z0-9+\/=]{300,}/g)].filter(m => /c2pa|Eleven ?Labs|elevenlabs/.test(Buffer.from(m[0], 'base64').toString('latin1')));
  check('no such name anywhere else in the page', !/c2pa|elevenlabs|eleven labs/i.test(text) && !files.length, [(/.{40}(c2pa|elevenlabs|eleven labs).{40}/i.exec(text) || [])[0], files.length, files.slice(0, 3).map(m => rest(after).slice(Math.max(0, m.index - 80), m.index))]);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arteClean_')), pcm = b => { const f = path.join(dir, 'a.mp3'); fs.writeFileSync(f, b); return execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 's16le', '-'], { maxBuffer: 1 << 28 }) };
  const tagged = A.L.map((x, i) => i).filter(i => i < A.n && mark(A.L[i][1])), pick = L => L[Math.floor(Math.random() * L.length)], P = [...Array(7)].map(() => pick(tagged)).concat([...Array(3)].map(() => A.n - 390 + Math.floor(Math.random() * 390)));
  const diff = P.filter(i => { const a = pcm(A.L[i][1]), b = pcm(B.L[i][1]); return !a.length || !a.equals(b) }).map(i => A.L[i][0]);
  check('ten random clips decode to the same samples', P.length === 10 && !diff.length, [P.map(i => A.L[i][0]), diff]);
  fs.rmSync(dir, { recursive: true, force: true });

  const page = path.join(ROOT, 'out', 'arte_arteClean.html'); fs.writeFileSync(page, after);
  const C = await launch(+process.argv[3] || 9432);
  try {
    await C.load(page, {}); await sleep(1500);
    const r = await C.ev(`(async()=>{const V=HZvm88,ks=Object.keys(V),out=[];for(let i=0;i<12;i++){const k=ks[Math.floor(i*(ks.length-1)/11)];const P=HTMLMediaElement.prototype.play;let el=null;HTMLMediaElement.prototype.play=function(){el=this;return P.apply(this,arguments)};HZplayLine(k);await new Promise(r=>setTimeout(r,500));HTMLMediaElement.prototype.play=P;out.push([V[k][0],!!el&&!el.error&&el.duration>0&&el.currentTime>0])}return out})()`);
    check('clips play in the page', r.length === 12 && r.every(x => x[1]), r); check('no errors in the page', !C.exc.length && !C.cons.length, [C.exc, C.cons]);
  } catch (e) { check('ran to the end', false, e.message) }
  C.close(); await sleep(5000); fs.rmSync(page, { force: true });
  console.log(`\narteClean_test: ${ok} ok, ${fail} fail`); process.exit(fail ? 1 : 0);
})();
/* size of the tags, read independently of the step: first frame sync that is followed by two more frames */
function log0(b) { for (let o = 0; o < b.length; o++) { const n = T.frame(b, o); if (!n) continue; const m = T.frame(b, o + n); if (m && T.frame(b, o + n + m)) { const e = b.toString('latin1', b.length - 128, b.length - 125) === 'TAG' ? 128 : 0; return o + e } } return -1 }
