/* fx145logic (s145): base-page logic fixes that live outside tools/ sources.
   1. slow50 (the "¿Me lo repite más despacio?" replay in base scenes) used to restore HZrate on a stacked 1.5 s timer, so two taps
      left voice stuck slow and overwrote the Fluidez rate. It now shares the one saved base rate with slow98/play72 (window.hzrb145).
   Add to build79 right after fx141ui. Usage: node tools/fx145logic.js [page.html] */
const fs = require('fs');
function patch(s) {
  const need = (a, what) => { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; if (n !== 1) throw new Error('fx145logic: anchor "' + what + '" found ' + n + ' times, expected 1'); };
  if (s.includes('<script id="fx145logic">') || s.includes('name="fx145logic"')) throw new Error('fx145logic already applied');
  const OLD = 'function slow50(t){if(!t)return;const o=window.HZrate;window.HZrate=()=>.72;try{playLine(t)}catch(e){}setTimeout(()=>{window.HZrate=o},1500)}';
  need(OLD, 'slow50');
  need('</head>', '</head>');
  const NEW = 'function slow50(t){if(!t)return;window.hzrb145=window.hzrb145||function(ms){const S=window.__hzrb145||(window.__hzrb145={on:0});if(!S.on){S.r0=window.HZrate;S.on=1}clearTimeout(S.t);S.t=setTimeout(()=>{window.HZrate=S.r0;S.on=0},ms);return S};window.hzrb145(1500);window.HZrate=()=>.72;try{playLine(t)}catch(e){}}';
  s = s.replace(OLD, () => NEW);
  /* marker script (id + meta) so a second apply is refused and the build can see the step ran */
  s = s.replace('</head>', () => '<meta name="fx145logic" content="1"><script id="fx145logic">window.HZfx145=1</script></head>');
  return s;
}
module.exports = { patch };
if (require.main === module) { const F = process.argv[2] || 'cur/emp.html'; fs.writeFileSync(F, patch(fs.readFileSync(F, 'utf8'))); console.log('fx145logic applied'); }
