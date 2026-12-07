/* design80: first-hour fixes from the 2026-12-05 design review (runs after copy79).
   1 Las Tierras is offered after Rina's boss (El Eco, scene boss_0), not after the first story.
   2 The Cazapalabras line shows seen and almost counts, so day one isn't all zeros.
   3 "Greet the family" credits the Escuelita scene (lesson 0) and Rina's boss (5A).
   4 The 30-Day Sprint stops promising fluency.
   5 The radio tip waits for the first gist check. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('design80-applied')) throw new Error('design80 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('design80: expected ' + n + ' of ' + JSON.stringify(a.slice(0, 80)) + ', found ' + c); s = s.split(a).join(b); }
const BOSS0 = '((st.in48&&st.in48.scn&&st.in48.scn.boss_0)||(st.boss&&st.boss[0]))';

// 1
rep('if(!Z.offered&&!Z.intro&&ci>=1&&!Object.keys(Z.beat).length){Z.offered=true;',
    'if(!Z.offered&&!Z.intro&&ci>=1&&' + BOSS0 + '&&!Object.keys(Z.beat).length){Z.offered=true;');
rep('if(Z&&!Z.offered&&!Z.intro&&ci>=1&&!Object.keys(Z.beat||{}).length)return{k:"tierras"',
    'if(Z&&!Z.offered&&!Z.intro&&ci>=1&&' + BOSS0 + '&&!Object.keys(Z.beat||{}).length)return{k:"tierras"');

// 2
rep('🪝 Cazapalabras · ✋ ${c[2]} atrapadas · 🗣️ ${c[3]} dichas · 🔎 ${c[1]} casi',
    '🪝 Cazapalabras · 👁 ${c[0]} vistas · 🔎 ${c[1]} casi · ✋ ${c[2]} atrapadas · 🗣️ ${c[3]} dichas${c[2]+c[3]?"":" · las primeras, mañana"}');

// 3
rep('const sceneDone=lid=>{const k=LSCN48[lid];',
    'const sceneDone=lid=>{const k=LSCN48[lid]||{"0":"b_bmt","5A":"boss_0"}[lid];');

// 4
rep("'Week 4: 5-10 min conversation'", "'Week 4: follow a short family chat'");
rep('30 days to fluency', '30-day sprint', 2);
{ const m = s.match(/days to fluency/gi); if (!m) throw new Error('design80: days to fluency not found'); console.log('fluency labels', m.join(' | ')); s = s.replace(/days to fluency/gi, x => x === x.toUpperCase() ? 'SPRINT DAYS LEFT' : x[0] === 'D' ? 'Sprint days left' : 'sprint days left'); }

// 5
rep('"Search «emisoras de Cartagena en vivo»', '"After your first gist check, search «emisoras de Cartagena en vivo»');

s = s.replace('</head>', '<meta name="hz-design" content="design80-applied"></head>');
fs.writeFileSync(F, s);
console.log('design80 ok', s.length);
