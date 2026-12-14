/* fx153shop (s153): a daily family Mandado («📝 Mandado de la familia», shown on the existing Mandados screen, the stall picker and
   Tu rincón), «🎁 Los regalos grandes» (six one-time family gifts), more talk at the stalls (the price frames become number echoes,
   plus Cliente fijo frames), «la ñapa» on every 5th purchase at a stall, and «📔 Cuaderno de Seño Nelly» ($40, a log of every shop
   line you answered; named so it doesn't clash with the game's 📓 Libreta).
   A late step: runs after fx152play. Everything lives in tools/fx153shop_rt.js, which chains onto fx132shop's s132shExt extension
   points (frames, cardExtra, rinconExtra, and the s153 ones: pickerExtra, stallExtra, paid), wraps renderOrders (the Mandados screen),
   listens to HZbus "p122", and calls
   HZconfianza129.gain and HZbr90.ans. This step changes no existing code: it asserts every anchor once, that fx134gear (and so
   fx132shop) is already in, injects the runtime before </body> (after them: its handlers chain last), and refuses to apply twice.
   Usage: node tools/fx153shop.js [page.html] (default cur/emp.html). Exports patch(s, rt) for the test. */
const fs = require('fs');
const path = require('path');

const ANCHORS = [
  'const s132shExt=(n,d,...a)=>',                         /* the extension mechanism */
  'return s132shExt("frames",out,it,pr,deal,W)}',         /* price frames, Cliente fijo frames, the errand frame */
  's132shExt("cardExtra","",it,c)',                       /* «📝 Encargo de …» on the card */
  's132shExt("rinconExtra","")',                          /* hand over the errand, open the libreta */
  's132shExt("pickerExtra","")',                          /* s153: the errand note on the stall picker */
  's132shExt("stallExtra","",k)',                         /* s153: «the errand is here / not here» */
  's132shExt("paid",null,id,g,it)',                       /* s153: la ñapa after a paid purchase */
  'window.HZshop132_test={S132SH,',                       /* item list, stalls, family, s132shLv, s132shNum, the open exchange */
  'window.HZshop132={open:',
  'Object.assign(window.HZconfianza129,{open,rank,pts:ptsOf,gain,state:S',
  'window.HZbr90={ans:brAns',
  'function renderOrders(){',                             /* the Mandados screen (Y): the family Mandado box goes under its title */
  '<script id="fx132shop">',
  '<script id="fx134gear">'
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx153shop">')) throw new Error('fx153shop already applied');
  for (const a of ANCHORS) { const n = count(s, a); if (n !== 1) throw new Error('fx153shop: anchor count ' + n + ' (want 1) for ' + a.slice(0, 80)); }
  if (/<\/script/i.test(rt)) throw new Error('fx153shop: runtime contains a closing script tag');
  if (/Math\.random/.test(rt)) throw new Error('fx153shop: runtime uses Math.random');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx153shop: no </body>');
  if (i < s.lastIndexOf('<script id="fx134gear">')) throw new Error('fx153shop: </body> before fx134gear');
  s = s.slice(0, i) + '<script id="fx153shop">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx153shop" content="applied">\n</head>');
  return s;
}
module.exports = { patch, ANCHORS };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx153shop_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx153shop ok (' + ANCHORS.length + ' anchors)');
}
