/* fx177g (s150 algorithm upgrade «lesson-mcq-distractors»). Late build step, after un174d (any point after fx161c / fx163b works).
   Lesson / Repaso multiple choice gets confusability-ranked wrong options in place of the semantically random borrowed ones:
   the learner's own confusions first, then the author's English glosses turned into Spanish lines, then the item bank ranked by
   form, length, lesson, shared stems / spelling and knowledge-component tags, with a seeded tie-break. Hand-written wrong options
   (it.wrong, fx161c, fx163b) always win; fights (fx176b's area) are never touched; no new Spanish text is written.
   Embeds tools/fx177g_rt.js as <script id="fx177g_rt"> before </body>. Anchors (each must match exactly once): fx161c's and
   fx163b's runtimes (so this pass is outside them), the base makeQ93 and chkDraw48, and </body>.
   Save: st.cf177g (additive, default {v:1,c:{},k:{}}). Kill switch: ON177g in the runtime, or window.HZfx177g.off=true.
   Refuses to apply twice. Exports patch(s). Usage: node tools/fx177g.js [page.html]   (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx177g" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'fx177g_rt.js'), 'utf8');
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx177g: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, rt) {
  rt = rt || RT;
  if (s.includes(MARK) || s.includes('<script id="fx177g_rt">')) throw new Error('fx177g already applied');
  /* prerequisites, each exactly once (rep with itself both checks the count and leaves the text as it is) */
  for (const a of ['<script id="fx161c_rt">', '<script id="fx163b_rt">', 'function makeQ93(', 'function chkDraw48(']) s = rep(s, a, a);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx177g: no </body>');
  const js = rt.replace(/<\/script/gi, '<\\/script');
  s = s.slice(0, i) + '<script id="fx177g_rt">\n' + js + '\n</script>\n' + s.slice(i);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, RT };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx177g ok: ' + s.length + ' -> ' + o.length);
}
