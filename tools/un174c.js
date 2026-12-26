/* un174c (s150 un-AI pass, interface copy). Late build step: runs after un174b, before un174d.
   The words in the chrome (buttons, menu titles, toasts, coach hints, result screens, shop text, English sub-lines) read like a
   console indie with a voice: sun-worn, cheeky, unhurried, Cartagena. No exclamation marks or cheerleading in system text,
   no «You unlocked X», no «Tip:» walls, short labels without trailing periods.
   1  Source swaps from data/un174c_copy.json (where:"src"): each «old» must match exactly «n» times (default 1).
   2  The runtime tools/un174c_rt.js: exact text swaps (where:"rt") and the chrome cleaner for «¡…!» / «!» in toasts,
      headings, labels and buttons that carry an English sub-line. Spoken dialogue, quoted speech, quiz options and any line
      with a recorded clip are never touched.
   Refuses to apply twice. Exports patch(s). Usage: node tools/un174c.js [page.html]   (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="un174c" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'un174c_rt.js'), 'utf8');
const COPY = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'un174c_copy.json'), 'utf8'));
const rules = (() => { const m = { exports: {} }; new Function('module', 'document', 'window', RT)(m, undefined, undefined); return m.exports })();
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('un174c: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
/* opts.counts (tests only): overrides the expected match count per old string */
function patch(s, opts) {
  opts = opts || {};
  if (s.includes(MARK) || s.includes('<script id="un174c_rt">')) throw new Error('un174c already applied');
  let n = 0;
  for (const e of COPY) {
    if (e.where !== 'src') continue;
    const want = opts.counts && Object.prototype.hasOwnProperty.call(opts.counts, e.old) ? opts.counts[e.old] : (e.n || 1);
    s = rep(s, e.old, e.new, want); n++;
  }
  const rtCopy = COPY.filter(e => e.where === 'rt').map(e => ({ old: e.old, new: e.new, where: 'rt' }));
  const js = ('window.UN174C_COPY=' + JSON.stringify(rtCopy) + ';\n' + RT).replace(/<\/script/gi, '<\\/script');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('un174c: no </body>');
  s = s.slice(0, i) + '<script id="un174c_rt">\n' + js + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('un174c: no </head>');
  patch.last = n;
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, COPY, MARK, RT, rules };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('un174c ok: ' + patch.last + ' source swaps, ' + COPY.filter(e => e.where === 'rt').length + ' runtime swaps; ' + s.length + ' -> ' + o.length);
}
