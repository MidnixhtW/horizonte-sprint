/* tw172a (s172, surprises and twists on El monte de La Popa). Late step: runs after cr170b.
   Adds its own <style id="tw172a"> and <script id="tw172a_rt"> right after cr170a's runtime block. It never edits cr170 code:
   the runtime hooks the creature core through window.HZcr170 and the DOM (cr170a/b are being rewritten for one partner).
   Data: data/twists172.json (window.TW172DATA). Refuses to apply twice. Exports patch(s, rt, data).
   Usage: node tools/tw172a.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="tw172a" content="applied">';
const R = '#cr170root';
const CSS = `<style id="tw172a">
${R} canvas.fer172a{filter:hue-rotate(150deg) saturate(1.6) brightness(1.08)}
${R} .crfer172a{display:inline-block;font-size:13px;font-weight:600;color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:1px 8px;vertical-align:middle}
${R} .crtele.tw172a{font-size:15px;color:var(--gold);line-height:1.3}
${R} .crtele.tw172a .cren{display:block;color:var(--ink2)}
${R} .crarena.luz172a{filter:brightness(.28) saturate(.6)}
${R} .crslab.ev172a{border:2px solid var(--gold)}
${R} .crmsg.tw172a{font-size:16px;line-height:1.35}
${R} .crmsg.tw172a .cren{font-size:13px}
${R} .btn.tw172a{font-size:16px}
${R} .tw172asec{color:var(--gold)}
${R} .tw172asec canvas.ic172a{width:32px;height:32px;vertical-align:middle;image-rendering:pixelated}
${R} .tw172asec canvas.sil172a{filter:brightness(0) opacity(.55)}
.tw172adlg{display:grid;place-items:center;z-index:9000}
.tw172adlg .twbox172a{display:flex;flex-direction:column;gap:12px;width:min(720px,92vw);max-height:90vh;overflow:hidden;box-sizing:border-box;background:var(--s1,var(--s2));border:1px solid var(--line2);border-radius:var(--r2);padding:20px 22px;box-shadow:var(--hi);font-size:16px;color:var(--ink)}
.tw172adlg .crlbl{font-size:18px;font-weight:600}
.tw172adlg .crslab{font-size:20px;line-height:1.35;padding:12px 14px;background:var(--s2);border-radius:var(--r2)}
.tw172adlg .cren{display:block;font-size:14px;color:var(--ink2);line-height:1.3}
.tw172adlg .cracts{display:flex;flex-direction:column;gap:8px}
.tw172adlg .btn{font-size:17px;min-height:52px;justify-content:flex-start;text-align:left}
.tw172adlg .crsm{font-size:15px}
.tw172adlg .crteach170b{font-size:18px;background:var(--s2);border-left:3px solid var(--gold);border-radius:var(--r2);padding:8px 12px}
.tw172adlg .crmsg{font-size:18px}
</style>`;
function patch(s, rt, data) {
  if (s.includes(MARK) || s.includes('<script id="tw172a_rt">')) throw new Error('tw172a already applied');
  if (!s.includes('<meta name="cr170b" content="applied">')) throw new Error('tw172a: run after cr170b');
  if (/Math\.random|setInterval\(|setTimeout\(|\bfetch\s*\(|XMLHttpRequest|<\/script/i.test(rt)) throw new Error('tw172a: runtime must stay seeded, timer-free, local and script-safe');
  const o = '<script id="cr170a_rt">'; const i = s.indexOf(o); if (i < 0 || s.indexOf(o, i + 1) >= 0) throw new Error('tw172a: needs exactly one cr170a block');
  const j = s.indexOf('</script>', i); if (j < 0) throw new Error('tw172a: cr170a block not closed');
  const js = 'window.TW172DATA=' + JSON.stringify(data).replace(/</g, '\\u003c') + ';\n' + rt;
  new Function(js);
  const at = j + '</script>'.length;
  s = s.slice(0, at) + '\n' + CSS + '\n<script id="tw172a_rt">\n' + js + '\n</script>' + s.slice(at);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('tw172a: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const out = patch(s, fs.readFileSync(path.join(__dirname, 'tw172a_rt.js'), 'utf8'), JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'twists172.json'), 'utf8')));
  fs.writeFileSync(f, out);
  console.log('tw172a ok: ' + s.length + ' -> ' + out.length);
}
