/* fx166b: late step after fx165b. Runtime tools/fx166b_rt.js plus CSS and a few text edits (each anchor must match once).
   Hub tiles show the module initial; the Paisa visitor's English lines; heart meters show their hearts; the Confianza page pages
   instead of scrolling; fight report and battle toasts are Spanish first; the Doblaje take line; a fresh player's wild fights
   come from chapter 0. Refuses to apply twice. Usage: node tools/fx166b.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx166b" content="applied">';
const B = 'html body:not(#z166b):not(#y166b):not(#x166b)';
const CSS = `<style id="fx166b">
/* heart meters: the filled heart is data, not chrome */
${B}:not(#w166b):not(#v166b) .em76.emx147[aria-label="♥"],${B}:not(#w166b):not(#v166b) #view :is(h1,h2,h3,.lbl) .em76.em76.em76[aria-label="♥"]{display:inline-block!important}
/* Confianza: the face in the title; one LB / RB pair on the tabs */
${B} #f129root .f129face .em76.emx147{display:inline-block!important}
${B} #f129root .f129tabs>.f129pad{display:none!important}
/* a choice that already shows its picture drops the same emoji glyph */
${B} #view .opt .c108[data-pic]:has(>img.pic123)>b>.em76:first-child,${B} #view .opt .c108[data-pic]:has(>img.pic123)>.em76:first-of-type{display:none!important}
/* Doblaje take line and its sub-line */
${B} #view .dj122-rec .en154{display:block;font-weight:400;color:#cdbb9a}
</style>`;
const EDITS = [
  /* Doblaje */
  ['<div class="dj122-rec">● REC</div>',
   '<div class="dj122-rec">¡Acción! Dilo en voz alta.<span class="en154">Say it out loud. Nothing is recorded.</span></div>'],
  /* the Paisa visitor says «parce» on purpose (his end card teaches the Costa's «mi llave»); only the English changes */
  ['["Ey, parce.","Hey, buddy."]', '["Ey, parce.","Hey, man."]'],
  ['["¡Eso, parce! Usted sí se defiende.","That\'s it, buddy! You can hold your own."]', '["¡Eso, parce! Usted sí se defiende.","That\'s it, man! You can hold your own."]'],
  ['["¿Qué más, parce? ¿Usted sabe dónde se come bueno por acá, pues?","What\'s up, buddy? Do you know where to eat well around here?"',
   '["¿Qué más, parce? ¿Usted sabe dónde se come bueno por acá, pues?","Hey, man! Know where to get good food around here?"'],
  /* fight report and toasts */
  ['"Sin fallos. Next: speed (Ritmo) or an Operación Puente."',
   '"Sin fallos. Ahora te toca Ritmo o un repaso en El Puente.<span class=\\"en154\\">No misses. Next: Ritmo or a Puente review.</span>"'],
  ['toast("✨ Perfect battle: a Golden Gremlin will show up in your next field battle.")',
   'toast("¡Pelea perfecta! En tu próxima pelea en el monte sale un duende dorado. · Perfect fight: a golden gremlin shows up next.")'],
];
function rep(s, a, b) {
  const i = s.indexOf(a);
  if (i < 0) throw new Error('fx166b: anchor not found: ' + a.slice(0, 80));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx166b: anchor matches more than once: ' + a.slice(0, 80));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx166b: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx166b: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx166b: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<style id="fx166b">') || s.includes('<script id="fx166b_rt">')) throw new Error('fx166b already applied');
  if (!s.includes('<script id="fx165b_rt">')) throw new Error('fx166b: run after fx165b');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx166b: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx166b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, EDITS, MARK };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx166b already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx166b_rt.js'), 'utf8')));
  console.log('fx166b ok');
}
