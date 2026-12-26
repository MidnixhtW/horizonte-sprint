/* fx176a (s176 «Criaturas» on the main path, 2026-12-25). Late step after fx175a (works without it too). Dre playtest S9 fix #1:
   the creature game is the core loop, but a new player could not reach it from the visible UI (its hub sat behind the hidden #p122chip).
   1  A «Criaturas» door on the ☰ menu: the starter pick on a first visit, then El monte (Tu llave, Barriodex, the Retos). Appended after
      the other doors (fx175a's «Islas» too) and kept last; the doors stay one row, so the menu fits 1280x800 at default, ts1 and ts2
      with no pager.
   2  «Siguiente paso» walks to the creature game once a day after Day 1's Frases nuevas: it takes the «Hoy está hecho · sigue: …» bonus
      slot once today's four steps are done (never ahead of ¿Te acuerdas?, La Campaña, Repaso or the family talk, so fx164e1's flow
      order holds; after day 30 Las Tierras keeps its bonus slot). One finished creature fight today ticks it.
   3  The old «El Combo» crew screen (fx129p) leaves the visible UI: #p129menu in Mochila and its Parche-hub tile are hidden; code kept.
   Runtime: tools/fx176a_rt.js (names end in 176a). No source anchors (EDITS is empty; any added later goes through rep(), exactly once).
   CSS and runtime go in before </body>, the marker before </head>. Refuses to apply twice; needs cr170a, fx164e1 and un174b.
   Exports patch(s, rt). Usage: node tools/fx176a.js [page.html]   (default cur/emp.html). Test: tools/fx176a_test.js */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx176a" content="applied">';
const B = 'html body:not(#a176a):not(#b176a):not(#c176a)';
const UI = 'var(--un-ui,"Atkinson Hyperlegible",system-ui,sans-serif)';
const CSS = `<style id="fx176a">
/* the old crew screen is out of the visible UI (one partner creature replaced it) */
${B} #p129menu,${B} button[data-mod="pandilla"],${B} .x176a{display:none!important}
/* 10 doors stay one row (columns set inline by the runtime): a little less gap and side padding so the longest word
   («Cartagena», «Criaturas») keeps its line at ts1; the height is the 9-door row's, so the menu needs no pager */
${B} #m164 .g164.g10176a{gap:6px}
${B} #m164 .g164.g10176a>.t164{padding-left:7px!important;padding-right:7px!important;min-width:0}
${B} #m164 .g164.g10176a>.t164 .s164{overflow-wrap:normal;word-break:normal;hyphens:manual}
</style>`;
const EDITS = [];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx176a: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx176a: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx176a: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx176a: runtime must stay local');
  if (/speechSynthesis|SpeechRecognition|getUserMedia|<input|<textarea|contenteditable|setInterval\(/i.test(rt)) throw new Error('fx176a: no device voice, microphone, typing or timers');
  if (/<\/script/i.test(rt)) throw new Error('fx176a: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx176a_rt">') || s.includes('<style id="fx176a">')) throw new Error('fx176a already applied');
  for (const m of ['<meta name="cr170a" content="applied">', '<meta name="fx164e1" content="applied">', '<style id="un174b">'])
    if (!s.includes(m)) throw new Error('fx176a: run after cr170a, fx164e1 and un174b (missing ' + m + ')');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx176a: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx176a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx176a: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, CSS, EDITS, rep };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx176a already applied');
  const out = patch(s, fs.readFileSync(path.join(__dirname, 'fx176a_rt.js'), 'utf8'));
  fs.writeFileSync(f, out);
  console.log('fx176a ok: ' + s.length + ' -> ' + out.length);
}
