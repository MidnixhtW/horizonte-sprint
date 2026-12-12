/* fx150text (s150, Phase 1 "the Spanish"): late text step for content baked into the base page (out/pre77.html) that no tools/ runtime
   source re-enters. Runs after fx147text. Replaces forms the user ruled out (hágale, parce, ¿qué más, pues?, computadoras, «señora» for Rina
   in vendor lines, the Pana/Novato rank renames) with natural Costeño. Same contract as fx147text: every anchor must match exactly the
   stated count (default 1), the step refuses to run twice, it adds <meta name="fx150text">, and exports patch().
   VOICE: a line that has a recorded clip is keyed in VMAP by its exact old text. Those entries are DELETED first (VOICE below), so the new
   text plays silent instead of the old clip saying the wrong form. Each is listed in tools/voice_todo.json until re-recorded.
   Entries marked opt exist only when data/mi_espanol.json was not rebuilt (the JSON carries the same fix); 0 or 1 matches are fine.
   Usage: node tools/fx150text.js [page.html]  (default cur/emp.html) */
const fs = require('fs');
const Q = '\\"'; // a backslash + quote, as written inside the page's JS strings

// [old, new, count, opt]
const EDITS = [
  // --- base lesson: «Costeño ways to say yes» (reachable on La ruta and in battle ITEMS) ---
  ['Costeño ways to say yes to a plan: ¡Hágale! ¡Dale! ¡Listo!', 'Costeño ways to say yes to a plan: ¡Dale! ¡Listo! ¡De una! ¡Vamos!'],
  ['["Let\'s do it! (costeño)","¡Hágale!"]', '["Let\'s do it! (costeño)","¡Dale!"]'],
  ['A costeño yes:",["¡Hágale!","¡Hágalo usted!","¡Hacemos!","¡Haga!"],"¡Hágale! and ¡Dale! both mean let\'s do it."',
   'A costeño yes:",["¡Dale!","¡Dalo usted!","¡Hacemos!","¡Da!"],"¡Dale! and ¡Listo! both mean let\'s do it."'],
  ['dmYes">¡Hágale! (play)', 'dmYes">¡Dale! (play)'],
  // yes / usted-command detectors (never shown, but they listed hágale as a Costeño yes)
  ['|me lo llevo|hágale|¡listo', '|me lo llevo|¡listo'],
  ['|Quédese|Hágale|Disculpe|', '|Quédese|Disculpe|'],
  ['|[Qq]uédese|[Hh]ágale|[Dd]isculpe', '|[Qq]uédese|[Dd]isculpe'],
  ['"Qué pena con usted","Hágale"]]', '"Qué pena con usted","¡Dale!"]]'],
  // --- Paisa visitor persona (labeled «Superpaisa de visita»): drop hágale and «qué más, pues» even there ---
  ['["Hágale pues, y que le rinda.",', '["Dale pues, y que le rinda.",'],
  ['["Hágale, que no pasa nada.",', '["Dale, que no pasa nada.",'],
  ['catch:["¡Hágale, pues!"', 'catch:["¡Dale, pues!"'],
  ['["¡Qué bacano, hágale pues!",', '["¡Qué bacano, dale pues!",'],
  ['["¿Qué más, pues?","What\'s up, then?"]', '["¿Qué más?","What\'s up?"]'],
  ['¿Qué más, pues? Cuénteme algo.', '¿Qué más? Cuénteme algo.'],
  ['¿Qué más pues?', '¿Qué más?', 3],
  // --- lesson 12A «Colombian slang»: parce out, mi llave in ---
  ['"hook":"Bacano, chévere, parce, de una,', '"hook":"Bacano, chévere, mi llave, de una,'],
  ['"Parce / parcero = buddy (Medellín especially)."', '"Mi llave / primo / compa = buddy, the coast\'s way."'],
  ['"mn":"Parce, bacano, de una, listo."', '"mn":"Mi llave, bacano, de una, listo."'],
  ['"trap":"Parce and estoy mamado are for friends.', '"trap":"Mi llave and estoy mamado are for friends.'],
  ['["con mucho gusto","bacano","parce","el tinto"]', '["con mucho gusto","bacano","mi llave","el tinto"]'],
  ['["parce","regálame","chévere","el tinto"]', '["mi llave","regálame","chévere","el tinto"]'],
  ['"parce":"«parce» means ' + Q + 'buddy' + Q + '.', '"mi llave":"«mi llave» means ' + Q + 'buddy' + Q + '.'],
  ['«parce» means ' + Q + 'buddy' + Q + '.', '«mi llave» means ' + Q + 'buddy' + Q + '.', 4],
  [Q + 'buddy' + Q + ' is «parce».', Q + 'buddy' + Q + ' is «mi llave».'],
  ['The coast\'s version of parce. Also «llave» alone.', 'The coast\'s word for ' + Q + 'buddy' + Q + '. Also «llave» alone.'],
  ['Mi llave is the coast\'s parce.', 'Mi llave is the coast\'s word for ' + Q + 'buddy' + Q + '.'],
  // --- Ritmo / picture wordlists must not credit «parce» ---
  ['tinto parce nojoda', 'tinto nojoda'],
  ['vaina|parce|mondá', 'vaina|mondá'],
  ["tinto:'☕', parce:'🤝', llave", "tinto:'☕', llave"],
  ["sumercé:'🤝', parcero:'🤝',", "sumercé:'🤝',"],
  ['"compa":[0,73],"parcero":[0,73],', '"compa":[0,73],'],
  ['"computadora":[1,192],', ''],
  // --- rank labels: Parcero -> Primo; the fx126 Novato / Pana renames are dropped (Parche names stay) ---
  ['n:"Parcero"', 'n:"Primo"'],
  ['try{const T=window.TITLES;if(Array.isArray(T))T.forEach(x=>{if(x&&x.n==="Recién llegado")x.n="Novato"})}catch(_){}', ''],
  ['if(x.n==="Mi llave")x.n="Pana";', ''],
  // --- vendors called Rina «la señora» ---
  ['¿Le gustaron los mangos a la señora?', '¿Le gustaron los mangos a la señorita Rina?', 2],
  ['Did the lady like the mangos?', 'Did Miss Rina like the mangos?'],
  ['¿A la señora le gustó la mochila?', '¿A la señorita Rina le gustó la mochila?', 2],
  ['Did the lady like the mochila?', 'Did Miss Rina like the mochila?'],
];

// Voiced lines: [old text, new text, speaker voice id, why]. VMAP entry for the old text is deleted, then every occurrence is rewritten.
const VOICE = [
  ['¡Hágale! Tú tocas la guitarra y yo canto.', '¡Dale! Tú tocas la guitarra y yo canto.'],
  ['¡Hágale! Tú ', '¡Dale! Tú ', 3],                               // the three wrong options next to it, same scene
  ['Trabajo con computadoras y ayudo a la gente.', 'Trabajo con computadores y ayudo a la gente.'],
  ['Trabajo con computadoras y redes.', 'Trabajo con computadores y redes.'],
  ['¡Qué bien habla mi yerno!', '¡Qué bien habla este muchacho!'],
  ['Tari es el mayor. ¿Cuántos años crees que tiene?', 'A ver, adivina: Tari es el mayor. ¿Cuántos años crees que tiene?', 2],
];
const AFTER = [
  ['computadoras', 'computadores', 7],                              // the rest of the lesson / grammar-note strings
  ['My son-in-law speaks so well!', 'This young man speaks so well!'],
  ['Tari is the oldest. How old do you think he is?', 'Let\'s see, guess: Tari is the oldest. How old do you think he is?'],
];
const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function count(s, a) { return s.split(a).length - 1; }
function rep(s, a, b, n, opt, tag) {
  const k = count(s, a);
  if (opt ? k > n : k !== n) throw new Error('fx150text: ' + tag + ' anchor found ' + k + ' times, expected ' + n + ': ' + a.slice(0, 70));
  return k ? s.split(a).join(b) : s;
}
function patch(s) {
  if (s.includes('<meta name="fx150text"')) throw new Error('fx150text already applied');
  for (const [a, b, n, opt] of EDITS) s = rep(s, a, b, n || 1, opt, 'EDIT');
  for (const [a, b, n] of VOICE) {
    if (a.endsWith(' ') ) { s = rep(s, a, b, n, false, 'VOICE'); continue; } // phrase prefix, no clip of its own
    const re = new RegExp('"' + esc(a) + '":\\["[A-Za-z0-9_]+\\.mp3",[\\d.]+,(?:[\\d.]+|null)\\],?', 'g');
    const m = (s.match(re) || []).length;
    if (m !== 1) throw new Error('fx150text: expected 1 VMAP entry for «' + a + '», found ' + m);
    s = s.replace(re, '');
    s = rep(s, a, b, n || count(s, a), false, 'VOICE');
    if (!s.includes(b)) throw new Error('fx150text: voiced edit missing: ' + b);
  }
  for (const [a, b, n] of AFTER) s = rep(s, a, b, n || 1, false, 'AFTER');
  return s.replace('</head>', '<meta name="fx150text" content="applied">\n</head>');
}
module.exports = { patch, EDITS, VOICE, AFTER };
if (require.main === module) { const F = process.argv[2] || 'cur/emp.html'; fs.writeFileSync(F, patch(fs.readFileSync(F, 'utf8'))); console.log('fx150text applied'); }
