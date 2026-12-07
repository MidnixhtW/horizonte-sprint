/* voice86: Las Tierras intro in the game's own voice (s82 design review #7).
   The title "Levántate, extranjero · rise, stranger" and the death line echoed one well-known game. The mechanic
   (pesos stay where you fell, walk back for them) is common to the genre and stays; only the words change. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('voice86-applied')) throw new Error('voice86 already applied');
function rep(a, b) { const c = s.split(a).length - 1; if (c !== 1) throw new Error('voice86: expected 1 of ' + JSON.stringify(a.slice(0, 80)) + ', found ' + c); s = s.replace(a, b); }

rep('page("Levántate, extranjero","Las Tierras de la Costa · rise, stranger",',
    'page("Bienvenido a la costa, forastero","Las Tierras de la Costa · welcome to the coast, outsider",');
rep('Die and you drop your pesos where you fell. Go back to that spot to pick them up.',
    'Lose a fight and your pesos stay on the ground right there. Walk back to that spot and they are yours again.');
rep('</head>', '<meta name="hz-voice" content="voice86-applied"></head>');
fs.writeFileSync(F, s);
console.log('voice86 ok');
