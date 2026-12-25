/* lint_banned (s150): fails the build when the built page shows a Spanish form the user ruled out.
   Usage: node tools/lint_banned.js [page.html]   (default cur/emp.html). Prints LINT OK or every hit with context.
   Audio and base64 are stripped first. ALLOW holds only lines that say a form is NOT Costeño ("parce is Medellín").
   A banned form shown as correct is never allowed; «señora Rina» and «hágale» can never be allowed (the loader throws). */
const fs = require('fs');
const BAN = [
  ['hagale',      /h[áa]gale\b/gi],
  ['parce',       /\bparc(e|ero)\b/gi],
  ['vosotros',    /\bvosotros\b/gi],
  ['zumo',        /\bzumo\b/gi],
  ['vale-as-ok',  /¡[Vv]ale[!,]|["“>]\s*Vale\b[,.!]/g],
  ['pulsa',       /\b[Pp]uls(a|ar|ad)\s+(el|la|los|las|un|una|para|tecla|botón|[XYAB]\b)/g],
  ['senora-rina', /se[ñn]ora\s+Rina|doña\s+Rina|se[ñn]ora,?\s+(usted\s+)?es\s+Rina/gi],
  ['que-mas-pues',/¿Qué más,? pues/gi],
    ['rina-baye-couple', /(Rina|Baye)[^."]{0,40}\b(husband|wife|marido|casados|married|couple|pareja)\b|\b(husband|wife|marido|pareja)\b[^."]{0,30}(Rina|Baye)/gi],
  ['computadora', /computadoras?\b/gi],
  ['cefr',        /\bCEFR\b/g],   /* s169f (rubric v2): the CEFR band is internal, like ILR; the UI shows Nivel and the band name only */
];
// Each entry: rule, a regex tested on the hit's surrounding text (160 chars each side), and why. Never for senora-rina.
const ALLOW = [
  { k: 'vosotros', re: /Spain|Colombia uses ustedes|Nobody says|never vosotros|[Dd]on't use vosotros|Textbooks teach|[Nn]o vosotros|not vosotros|vais al centro|\["usted","tú","vos","vosotros"\]|filter\(p=>!\/vosotros/,
    why: 'lessons that say vosotros is Spain-only; the few wrong options that show it sit in quizzes whose correct answer is usted/ustedes' },
  { k: 'zumo', re: /Jugo, not zumo\. Zumo is Spain/, why: 'explains zumo is Spain' },
  { k: 'computadora', re: /Mexico la computadora/, why: 'explains Mexico says computadora, Colombia says computador' },
  { k: 'cefr', re: /Conversation rubric \(CEFR \+ ACTFL\)/, why: 's169f: the section 22 heading in the base page, code comment, never rendered' },
  /* s168: the Paisa visitor's own lines in fx167d's paisa167d table (advisor_167 row 4: he says it on purpose) */
  { k: 'parce', re: /pers==="paisa"|En Medellín «parce»|In Medellín «parce»|\["Ey, parce\."|¡Eso, parce!|¿Qué más, parce\?|no Paisa slang \(parce|Tengo hambre, parce\. ¿Usted|"Parce, todo está carísimo:"|"¡Ey, parce, volvió!"|con este solazo, parce, hasta|PAISA167d\.forEach/,
    why: 'the labeled «Superpaisa de visita» visitor NPC speaks Paisa on purpose, and the game says parce is Medellín and the coast says «mi llave»; never a correct answer' },
];
for (const a of ALLOW) if (a.k === 'senora-rina' || a.k === 'hagale' || a.todo || !a.why || !(a.re instanceof RegExp)) throw new Error('lint_banned: illegal allow entry ' + JSON.stringify(a));
function strip(s) {
  return s.replace(/<script type="text\/x-hz-audio"[^]*?<\/script>/g, '')
          .replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+\/=]+/g, '');
}
function lint(html) {
  const s = strip(html), hits = [];
  for (const [k, re] of BAN) {
    re.lastIndex = 0; let m;
    while ((m = re.exec(s))) {
      const c = s.slice(Math.max(0, m.index - 70), m.index + m[0].length + 70).replace(/\s+/g, ' ');
      const w = s.slice(Math.max(0, m.index - 160), m.index + m[0].length + 160).replace(/\s+/g, ' ');
      if (ALLOW.some(a => a.k === k && a.re.test(w))) continue;
      hits.push({ k, c });
    }
  }
  return hits;
}
module.exports = { lint, BAN, ALLOW };
if (require.main === module) {
  const F = process.argv[2] || 'cur/emp.html';
  const hits = lint(fs.readFileSync(F, 'utf8'));
  const by = {}; hits.forEach(h => { by[h.k] = (by[h.k] || 0) + 1; console.log(h.k + ' | ' + h.c); });
  console.log(hits.length ? 'LINT FAIL ' + hits.length + ' ' + JSON.stringify(by) : 'LINT OK');
  process.exit(hits.length ? 1 : 0);
}
