/* fx102: two real bugs from the pasted upgrades module, checked against the code (2026-12-07).
   1 Word families (section 41 vfam): accents were stripped before the irregular-word lookup, so
     de (of) counted as dar, sé (I know) as the pronoun se, estás (you are) as este, esta (this) as estar,
     and té (tea) as tu. An accent-aware lookup now runs first. vino and sal stay as they were: both are
     real verb forms too (he came, go out) and the counter has no context to tell them apart.
   2 Cazapalabras scenes: a first-try right reply caught every word in the speaker's line and the reply.
     Now it follows the rule record() already uses: catch only when there are 3 words or fewer; for a
     longer line, catch the reply's words only if the reply itself has 3 words or fewer. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx102-applied')) throw new Error('fx102 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx102: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }

rep('function vfam(w){',
  'const VF_FIX102={"de":"de","sé":"saber","estás":"estar","esta":"este","té":"té"};\n' +
  'function vfam(w){{const f102=VF_FIX102[String(w).toLowerCase()];if(f102)return f102}');
rep('catch52(words52(r.say+" "+r.ok))',
  '{const a102=[...new Set(words52(r.say+" "+r.ok))];if(a102.length<=3)catch52(a102);else{const o102=[...new Set(words52(r.ok))];if(o102.length&&o102.length<=3)catch52(o102)}}');
rep('</head>', '<meta name="fx102-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx102 ok');
