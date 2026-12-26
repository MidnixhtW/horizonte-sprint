/* fx177d (s177, fight length: a hits-to-kill budget for creature fights). Late build step: runs after cr170a (and cr170b, tw172a,
   dz172a, un174*; independent of fx176a-d, which it does not anchor on).
   cr170a set a foe's Vida to 16 + 5 x Nv while your hit grew with your player level, creature level, rarity and type, so fights fell
   to one answer as you played. Now each foe's Vida is a budget of right answers (wild 3, El Pelao 5, El Pelao vuelve 7, Seño Yolanda 8),
   moved by ±1 for type, level and a bounded trailing-accuracy ease, clamped 2..5 per creature. Details: tools/fx177d_rt.js,
   report: out/briefs/fx177d.md.
   1  One source edit: cr170a's battle170a hands its fresh state to window.HZbattle177d (the original body becomes battle1170a).
   2  The runtime tools/fx177d_rt.js (names end in 177d) goes before </body>, the marker before </head>.
   Every anchor goes through rep() exactly once. Refuses to apply twice. No Math.random, nothing leaves the page.
   Exports patch(s, rt). Usage: node tools/fx177d.js [page.html]   (default cur/emp.html). Test: tools/fx177d_test.js */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx177d" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'fx177d_rt.js'), 'utf8');
const EDITS = [
  /* 1 every new creature fight (wild, trainers, tw172a's specials, campaign fights) is re-budgeted once, right after it is built */
  ['function battle170a(o){const S=battle0170a(',
   'function battle170a(o){const H177d=W170a.HZbattle177d,S177d=battle1170a(o);if(typeof H177d==="function"){try{return H177d(S177d,o)||S177d}catch(_){}}return S177d}\nfunction battle1170a(o){const S=battle0170a('],
];
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx177d: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, rt) {
  rt = rt == null ? RT : String(rt);
  if (s.includes(MARK) || s.includes('<script id="fx177d_rt">') || s.includes('function battle1170a(')) throw new Error('fx177d already applied');
  if (!s.includes('<script id="cr170a_rt">')) throw new Error('fx177d: run after cr170a');
  if (/Math\.random/.test(rt)) throw new Error('fx177d: runtime must not use Math.random');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx177d: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx177d: runtime contains a closing script tag');
  new Function(rt);
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx177d: no </body>');
  s = s.slice(0, i) + '<script id="fx177d_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx177d: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, EDITS, RT, rep };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx177d ok: ' + s.length + ' -> ' + o.length);
}
