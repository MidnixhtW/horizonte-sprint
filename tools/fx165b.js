/* fx165b (s165 integration, «Spanish-first, text and learning data»): late step after fx164e2 / fx165a.
   Adds tools/fx165b_rt.js before </body>: English lines that fx164d renamed before fx159c could translate them (☰ quest log) get
   fx159c's Spanish back, with the English as an en154 sub-line.
   Usage: node tools/fx165b.js page.html   (patches in place) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx165b" content="applied">';
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx165b: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx165b: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx165b: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx165b_rt">')) throw new Error('fx165b already applied');
  if (!s.includes('<script id="fx164d_rt">')) throw new Error('fx165b: run after fx164d');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx165b: no </body>');
  s = s.slice(0, i) + '<script id="fx165b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx165b_rt.js'), 'utf8')));
  console.log('fx165b ok');
}
