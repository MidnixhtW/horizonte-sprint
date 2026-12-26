/* fx177f (s177, algorithm upgrade): La escalera v3's misión tick goes from raw-count thresholds to Bayesian mastery + same-item
   delayed retention (out/briefs/fx177f.md). Late step after rb172a (runs anywhere after it; nothing here anchors on later steps).
   Runtime: tools/fx177f_rt.js (pure core + page wiring; window.HZev177f, window.HZ177f; kill switch ON_177f / window.HZoff177f).
   Anchors (each must match exactly once, through rep()), both inside rb172a's embedded runtime:
   1  eval_172r hands its result to window.HZev177f (which can only make today / raw stricter: v3's own rule stays a floor)
   2  misView_172r's «Golpes» pips read the vote count from fx177f (x.pr177f) so a miss never removes a filled pip
   Refuses to apply twice. Exports patch(s, rt).  Usage: node tools/fx177f.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx177f" content="applied">';
const EDITS = [
  ['  return {m,e,q,K,nIt,nD,gapOk,c,today,raw,pronto:a===0&&!e.ok&&!nIt}}',
   '  const X_177f={m,e,q,K,nIt,nD,gapOk,c,today,raw,pronto:a===0&&!e.ok&&!nIt};try{if(window.HZev177f)return HZev177f(X_177f)||X_177f}catch(_){}return X_177f}'],
  ['const r=Math.min(q.n,Math.floor(e.r)),d=Math.min(q.days,x.nD);',
   'const r=x.pr177f!=null?x.pr177f:Math.min(q.n,Math.floor(e.r)),d=Math.min(q.days,x.nD);'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx177f: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx177f: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function check(rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx177f: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx177f: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx177f: runtime contains a closing script tag');
  if (/\b(CEFR|ACTFL|ILR)\b/.test(rt)) throw new Error('fx177f: band scale names must stay out of the page');
  new Function(rt);
}
/* the two anchors only (the sim in fx177f_test.js runs rb172a's runtime with exactly these edits) */
function patchRuntime(s) { for (const [a, b] of EDITS) s = rep(s, a, b); return s }
function patch(s, rt) {
  check(rt);
  if (s.includes(MARK) || s.includes('<script id="fx177f_rt">')) throw new Error('fx177f already applied');
  if (!s.includes('<script id="rb172a_rt">')) throw new Error('fx177f: run after rb172a');
  s = patchRuntime(s);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx177f: no </body>');
  s = s.slice(0, i) + '<script id="fx177f_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx177f: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, patchRuntime, check, MARK, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx177f already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx177f_rt.js'), 'utf8')));
  console.log('fx177f ok: ' + EDITS.length + ' anchors');
}
