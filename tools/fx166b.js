/* fx166b (s166, Dre round 6, agent b «play systems»): late step after fx165b (and after fx166a when it exists).
   Runtime tools/fx166b_rt.js + CSS + a few text edits. Every text edit goes through rep(a,b), which throws unless its anchor matches once.
   1  Parche hub tiles show the module initial again, not fx126's digits and fake A/B/X/Y glyphs (runtime).
   2  The «Superpaisa de visita» neighbour (p122_gente) loses «parce», as fx164d meant to do: fx164d looked for PERS on the global
      object, but PERS lives inside the gente module, so its swap never ran. Same Spanish and English as fx164d's table.
      s168: the advisor reversed this (advisor_167 row 4): the Paisa says «parce» on purpose; only his English lines change.
   3  Heart meters («Amistad ♥♡♡♡♡», Tu gente): the filled hearts were hidden as emoji chrome (CSS).
   4  Confianza person page: pages instead of scrolling (1110 px), the face shows (it was a blank square), one LB / RB pair on the
      tabs instead of two, Tari's tab loses its raw emoji (runtime + CSS).
   5  Fight report and battle toasts in Spanish first: the mandado line (fx164f's word joiner broke fx126c's pattern), mandado and
      bounty names, «Sin fallos. Next: …», the golden-gremlin toasts (runtime + text).
   6  Doblaje: «● REC» read like a microphone recording; it says «¡Acción! Dilo en voz alta» and that nothing records.
   7  A fresh player's wild fights come from chapter 0 (Primeros pasos) instead of conjugation and grammar chapters (runtime).
   Refuses to apply twice. Usage: node tools/fx166b.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx166b" content="s166">';
const B = 'html body:not(#z166b):not(#y166b):not(#x166b)';
const CSS = `<style id="fx166b">
/* 3 heart meters: the filled heart is data, not chrome */
${B}:not(#w166b):not(#v166b) .em76.emx147[aria-label="♥"],${B}:not(#w166b):not(#v166b) #view :is(h1,h2,h3,.lbl) .em76.em76.em76[aria-label="♥"]{display:inline-block!important}
/* 4 Confianza: the person's face in the title; the tab row keeps the pad chips the game draws over it, not a second LB / RB pair */
${B} #f129root .f129face .em76.emx147{display:inline-block!important}
${B} #f129root .f129tabs>.f129pad{display:none!important}
/* 8 a choice that already shows its picture (Sin red bosses, Dominó con Baye) drops the same thing drawn again as an emoji glyph */
${B} #view .opt .c108[data-pic]:has(>img.pic123)>b>.em76:first-child,${B} #view .opt .c108[data-pic]:has(>img.pic123)>.em76:first-of-type{display:none!important}
/* 6 Doblaje take: the «¡Acción!» line and its sub-line */
${B} #view .dj122-rec .en154{display:block;font-weight:400;color:#cdbb9a}
</style>`;
const EDITS = [
  /* 6 Doblaje */
  ['<div class="dj122-rec">● REC</div>',
   '<div class="dj122-rec">¡Acción! Dilo en voz alta.<span class="en154">Action! Say it out loud. Nothing is recorded.</span></div>'],
  /* 2 the Paisa visitor (fx164d's table). s168 (advisor_167 row 4, which overrides the earlier «hermano» call): he says «parce» on
     purpose (his end card teaches that the Costa says «mi llave»), with usted; only the English changes («buddy» → «man») */
  ['["Ey, parce.","Hey, buddy."]', '["Ey, parce.","Hey, man."]'],
  ['["¡Eso, parce! Usted sí se defiende.","That\'s it, buddy! You can hold your own."]', '["¡Eso, parce! Usted sí se defiende.","That\'s it, man! You can hold your own."]'],
  ['["¿Qué más, parce? ¿Usted sabe dónde se come bueno por acá, pues?","What\'s up, buddy? Do you know where to eat well around here?"',
   '["¿Qué más, parce? ¿Usted sabe dónde se come bueno por acá, pues?","Hey, man! Know where to get good food around here?"'],
  /* 5 fight report and toasts */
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
