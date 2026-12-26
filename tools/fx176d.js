/* fx176d (s176, Dre playtest S9 fixes #4 and #5). Late build step: runs after the un174a..d console-indie steps.
   4  Honest marks: ★ «Lo dominas» needs evidence on two different days (same-day repeats never count), and no ✓ celebration or ✓
      toast right after a miss. The v1 ladder stat (HZesc91.stat), HZescalera.mark, saved marks (st.rb169f.mk) and later mark
      sources are capped at ✓ without that evidence, so La escalera, the ☰ menu tracks and cr170's evolution gate read the honest mark.
   5  Pad hygiene: A is ignored 350 ms after a new question appears and 400 ms after a reveal (crate result, evolution, Nivel-up);
      the ☰ menu D-pad moves to the nearest control in the pressed direction (geometry, works with any tiles); Y on the ☰ menu
      opens La escalera (START + Y = 2 presses; with the English setting «mantener», where holding Y shows English, a short tap);
      B from La Campaña's home or La escalera returns to the ☰ menu (ring on the control it was on) when opened from there.
   Everything is a runtime hook (tools/fx176d_rt.js); no game source is edited. Anchors: the first </head> (a marker meta) and the
   last </body> (the runtime); each must exist. Needs fx169f (HZescalera), fx169c (#mt169c) and un174b (key174b) in the page.
   Refuses to apply twice. Exports patch(s).
   Usage: node tools/fx176d.js [page.html]   (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx176d" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'fx176d_rt.js'), 'utf8');
const NEEDS = ['window.HZescalera', 'id="mt169c"', 'key174b'];
function rep(s, anchor, text, opts) {
  const i = opts && opts.last ? s.lastIndexOf(anchor) : s.indexOf(anchor);
  if (i < 0) throw new Error('fx176d: anchor missing: ' + anchor);
  return s.slice(0, i) + text + s.slice(i);
}
function patch(s) {
  if (s.includes(MARK) || s.includes('<script id="fx176d_rt">')) throw new Error('fx176d already applied');
  for (const n of NEEDS) if (!s.includes(n)) throw new Error('fx176d: run after fx169f, fx169c and un174b (missing ' + n + ')');
  const js = RT.replace(/<\/script/gi, '<\\/script');
  s = rep(s, '</body>', '<script id="fx176d_rt">\n' + js + '\n</script>\n', { last: true });
  s = rep(s, '</head>', MARK + '\n');
  return s;
}
module.exports = { patch, MARK, RT, NEEDS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx176d ok: ' + s.length + ' -> ' + o.length);
}
