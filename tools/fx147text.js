/* fx147text (s137): text fixes for data baked into the base page (cur/bosses_rt.js changes never re-enter the build).
   Tachi boss distractor: «vosotros» (Spain) replaced with a plausible Costeño wrong answer. Usage: node tools/fx147text.js [page.html] */
const fs = require('fs');
const FIX = [
  ['["Sí, me gustaría ir con vosotros.","In Colombia: «ustedes»."]',
   '["Sí, me gustaría ir con ellos.","She said «con nosotros»; you talk to them: «con ustedes»."]'],
];
function patch(s) {
  if (s.includes('<meta name="fx147text"')) throw new Error('fx147text already applied');
  for (const [a, b] of FIX) { const n = s.split(a).length - 1; if (n !== 1) throw new Error('fx147text: anchor found ' + n + ' times, expected 1'); s = s.replace(a, () => b); }
  return s.replace('</head>', '<meta name="fx147text" content="applied">\n</head>');
}
module.exports = { patch };
if (require.main === module) { const F = process.argv[2] || 'cur/emp.html'; fs.writeFileSync(F, patch(fs.readFileSync(F, 'utf8'))); console.log('fx147text applied'); }
