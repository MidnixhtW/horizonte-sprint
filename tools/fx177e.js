/* fx177e (s177 algorithm upgrade «fsrs-guess-aware-grading», 2026-12-25). Late step; needs fx120 + fx164c in the page.
   Guess-aware FSRS grading for multiple-choice answers. fx120's single answer hook graded every right pick from memory FSRS Good,
   whatever the number of options, so a lucky 1-in-3 guess was scheduled like real recall. Two anchors in that hook call the
   runtime tools/fx177e_rt.js:
   1  the card key: a self-rated production answer that lands on a recognition key gets its own «pr:» card (HZkey177e)
   2  the grade: a right pick from k options updates the card with the FSRS expectation over {recalled → Good, guessed → Again},
      weighted by q = P(known | right) = R/(R + (1 − R)/k): S' = q·S_Good + (1 − q)·S_Again, same for D (HZgrade177e). Misses,
      helped and first-sight answers, and said-aloud production keep their old grade. HZgrade177e returning null keeps the old review.
   Report: out/briefs/fx177e.md (numbers old → new; ship only if the small latent-RMSE cost for fast learners is accepted).
   Kill switch: ON177e in the runtime (or st.g177e.off = 1). Additive save field st.g177e (counters only).
   Proof: tools/fx177e_test.js (30-day learner simulation old vs new, honesty grid, save compatibility, hook end-to-end in node).
   Usage: node tools/fx177e.js [page.html]   (default cur/emp.html). Refuses to apply twice. Exports patch(s, rt). */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx177e" content="applied">';
const EDITS = [
  ['kind=(typeof r==="string"&&r)||kind||"cold";const now=Date.now(),k=keyOf(id);let fs=null,prev164=null;',
   'kind=(typeof r==="string"&&r)||kind||"cold";const now=Date.now(),k=window.HZkey177e?HZkey177e(keyOf(id),kind,opts):keyOf(id);let fs=null,prev164=null;'],
  ['const c0=cardOf(k);prev164=c0?c0.t:null;FS()[k]=fs=review(c0,g,now)}',
   'const c0=cardOf(k);prev164=c0?c0.t:null;FS()[k]=fs=(window.HZgrade177e&&HZgrade177e(c0,g,now,kind,opts,review))||review(c0,g,now)}'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx177e: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx177e: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx177e: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx177e: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx177e: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx177e_rt">')) throw new Error('fx177e already applied');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  /* the runtime must exist before the first answer: put it right before the fx120 runtime's own script would be too fragile,
     so it goes at the end of <body> and the hook reads window.HZgrade177e lazily (absent = old grade) */
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx177e: no </body>');
  s = s.slice(0, i) + '<script id="fx177e_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx177e: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx177e already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx177e_rt.js'), 'utf8')));
  console.log('fx177e ok: ' + EDITS.length + ' anchors');
}
