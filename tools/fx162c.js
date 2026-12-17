/* fx162c (s148 engagement audit, package C «Un solo rango + medir»: readable progress, stopping points, local measurement).
   1. C1 ☰ menu: one headline progress line «🎖 <rango> · N FP»; Puntaje Horizonte, «Etapa N / Etapa 3», 🧭 Brújula and días de plan
      move into a collapsed «📊 Más detalles» row (runtime tools/fx162c_rt.js, post-render pass on renderMenu).
      Build-time text: the Puntaje Horizonte line no longer claims the SIELE exam's scale (informed-adult test): it says it is the
      game's own scale and not the SIELE («no es el SIELE»). The English source line changes in both places (renderer + text-table key)
      so the Spanish-first table still matches it.
   2. C2 local-only event ring st.tel162 (≤ 300 events, no network) and «📊 Mis sesiones» in Ajustes (runtime).
   3. C3 an optional two-tap «¿Volverías mañana?» check on every 3rd stop card (runtime).
   Exact-string anchors (each must match exactly the given count). Refuses to apply twice. Exports patch(s, rt) for the test.
   Usage: node tools/fx162c.js [page.html]   (default cur/emp.html). Run after fx161b. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx162c" content="applied">';
const B = 'html body:not(#z162c)';
const CSS = `<style id="fx162c">
${B} .x162c{display:none!important}
${B} #hoyBox #hd162c{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:8px 10px;border:2px solid #5a3d28;border-radius:var(--r-sm,4px);background:rgba(233,178,60,.10)}
${B} #hoyBox #hd162c .h162c{display:flex;flex-direction:column;gap:2px;min-width:0}
${B} #hoyBox #hd162c .h162c>b{font-size:18px;line-height:1.2}
${B} #view .ms162c .l162c{display:flex;justify-content:space-between;gap:12px;align-items:center}
${B} #view .ms162c .l162c .btn{margin-top:6px}
${B} #view .ms162c .r162c{display:flex;justify-content:space-between;align-items:center;gap:12px}
${B} #view .ms162c .v162c{font-size:18px;white-space:nowrap}
${B} #view .ms162c .g162c{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px}
${B} #view .ms162c .g162c>.item{margin:0}
${B} #stop114 .q162c{margin:.6em 0 0;padding:8px 10px;border:1px dashed rgba(233,178,60,.45);border-radius:var(--r-sm,4px)}
${B} #stop114 .q162c .qr162c{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
${B} #stop114 .q162c .qr162c .btn{flex:1;display:flex;flex-direction:column;align-items:flex-start;text-transform:none}
${B} #stop114 .q162c .en154{display:block}
</style>`;
const EN_OLD = "Same scale and bands as the SIELE exam, so you'll know roughly where you'd land if you take it.";
const EN_NEW = "The game's own scale, not the SIELE exam: it shows your progress here, not an exam result.";
const EDITS = [
  [EN_OLD, EN_NEW, 2],
  ['"La misma escala del examen SIELE: así sabes más o menos dónde quedarías.","Same scale as the SIELE exam."',
   '"Escala propia del juego: no es el SIELE ni ningún otro examen oficial. Sirve para ver cómo vas avanzando.","The game\'s own scale, not the SIELE or any official exam. It shows how you\'re moving forward."'],
];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx162c: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx162c: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|navigator\.onLine/.test(rt)) throw new Error('fx162c: runtime must stay local (no network)');
  if (/<\/script/i.test(rt)) throw new Error('fx162c: runtime contains a closing script tag');
  if (/\u{1F399}/u.test(rt + CSS)) throw new Error('fx162c: never write the old mic glyph');
  new Function(rt);
  if (s.includes('<style id="fx162c">') || s.includes(MARK)) throw new Error('fx162c already applied');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx162c: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx162c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx162c already applied');
  if (!s.includes('<meta name="fx161b"')) throw new Error('fx162c: run after fx161b');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx162c_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx162c ok');
}
