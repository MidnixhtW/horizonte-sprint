/* Patch the live game file in place: Cartagena, fair rewards, onboarding, smaller shop.
   usage: node patch.js <live.html> <cartabuild.html> <out.html> */
const fs = require('fs'), vm = require('vm');
const T = __dirname + '/../tools/';
const { spans } = require(T + 'strspans.js');
const CZ = require(T + 'cartagena.js');
const [LIVE, BUILD, OUT] = process.argv.slice(2);
const split = h => h.split(/(<script[^>]*>)([\s\S]*?)(<\/script>)/);
const P = split(fs.readFileSync(LIVE, 'utf8')), B = split(fs.readFileSync(BUILD, 'utf8'));
const log = [];
function edit(k, a, b, n = 1) {
  const s = P[k]; let c;
  if (a instanceof RegExp) { c = (s.match(new RegExp(a.source, a.flags.includes('g') ? a.flags : a.flags + 'g')) || []).length; }
  else c = s.split(a).length - 1;
  if (c !== n) throw new Error(`script ${k}: expected ${n} of ${String(a).slice(0, 70)}, found ${c}`);
  P[k] = a instanceof RegExp ? s.replace(new RegExp(a.source, a.flags.includes('g') ? a.flags : a.flags + 'g'), () => b) : s.split(a).join(b);
  log.push(`#${k} ${String(a).slice(0, 60)}`);
}
const S2 = 10, ADD = []; for (let k = 14; k < P.length; k += 4) if (P[k].length < 500000) ADD.push(k);
const find = needle => [S2, ...ADD].find(k => P[k].includes(needle));

/* 1. lesson data from the Cartagena build */
if (P.length !== 57 && P.length < 53) throw new Error('unexpected script count ' + (P.length - 1) / 4);
P[2] = B[2]; P[6] = B[6];

/* 2. Cartagena text pass over game strings (engine + add-on scripts), before CARDW goes in */
for (const k of [S2, ...ADD]) {
  const src = P[k]; let out = '', p = 0, n = 0;
  for (const [a, b] of spans(src)) {
    const q = src[a - 1] === '"' || src[a - 1] === "'" ? src[a - 1] : '`';
    const t = src.slice(a, b), nt = CZ.cz(t);
    out += src.slice(p, a) + (nt === t ? t : (q === '`' ? nt : nt.split(q).join(q === '"' ? '"' : "'").replace(new RegExp('(?<!\\\\)' + (q === '"' ? '"' : "'"), 'g'), '\\' + q))); p = b; if (nt !== t) n++;
  }
  P[k] = out + src.slice(p); if (n) log.push(`#${k} Cartagena pass: ${n} strings`);
}

/* 3. CARDW for the new lessons */
{ const s = P[S2], i = s.indexOf('const CARDW='); if (i < 0) throw new Error('no CARDW');
  const j0 = i + 'const CARDW='.length; let d = 0, j = j0, inS = false;
  for (; j < s.length; j++) { const c = s[j]; if (inS) { if (c === '\\') j++; else if (c === '"') inS = false; continue } if (c === '"') inS = true; else if (c === '{') d++; else if (c === '}') { d--; if (!d) { j++; break } } }
  const bs = B[10], bi = bs.indexOf('const CARDW='); let bd = 0, bj = bi + 12, bin = false;
  for (; bj < bs.length; bj++) { const c = bs[bj]; if (bin) { if (c === '\\') bj++; else if (c === '"') bin = false; continue } if (c === '"') bin = true; else if (c === '{') bd++; else if (c === '}') { bd--; if (!bd) { bj++; break } } }
  P[S2] = s.slice(0, j0) + bs.slice(bi + 12, bj) + s.slice(j); log.push('CARDW replaced'); }

/* 4. fair rewards */
edit(find('How much do you bet you know it?'), /How much do you bet you know it\?<\/div>\s*<input type="range" id="qnw"[^>]*><div class="pix" id="qnwv"[^>]*>\$\$\{w0\}<\/div>\s*<button class="btn gold wide" id="qnwb">Lock in the bet<\/button>/,
  'Worth <b style="color:var(--gold)">$${w0}</b> if you get it right. A miss costs nothing.</div><button class="btn gold wide" id="qnwb">Show the question</button>');
edit(S2, 'const mx=fin?Math.max(Q.score,200):Math.max(Q.score,400)+200*ml("quizdd"),w0=Math.round(mx/2/50)*50;', 'const w0=fin?500:Q.cur.val*2+100*ml("quizdd");');
edit(S2, '$("#qnw").oninput=e=>{$("#qnwv").textContent="$"+e.target.value};$("#qnwb").onclick=()=>{Q.cur.val=+$("#qnw").value;', '$("#qnwb").onclick=()=>{Q.cur.val=w0;');
edit(S2, '}else{Q.score-=C.val;sfx.no()}', '}else{sfx.no()}');
edit(S2, 'A wrong answer costs the tile.', 'A miss costs nothing and goes to your review queue.');
edit(S2, '["quizdd","Double Down",300,lv=>"Daily Double bets go $"+200*lv+" higher"]', '["quizdd","Big Clue",300,lv=>"Daily Double pays $"+100*lv+" more"]');
edit(find('Mystery Gremlin bet'), 'mini("Mystery Gremlin bet",1,ok=>{sp.gold=Math.max(0,sp.gold+(ok?40:-20));return ok?"You win the bet. +40 gold.":"The gremlin cackles. -20 gold."})',
  'mini("Mystery Gremlin challenge",1,ok=>{if(ok)sp.gold+=40;return ok?"Nailed it. +40 gold.":"The gremlin cackles. Nothing lost."})');
edit(find('id="spbet">Take the bet'), 'id="spbet">Take the bet</button>', 'id="spbet">Take the challenge</button>');
edit(find('<span class="lbl">Bet</span>'), '<span class="lbl">Bet</span>', '<span class="lbl">How sure?</span>');
edit(find('Sure bet pays'), 'Called it. Sure bet pays +6 XP, +$3.', 'Called it. Sure and right: +6 XP, +$3.');
edit(S2, /st\.cash\+=bonusCash;st\.xp\+=bonusXp;save\(\);\s*setTimeout\(\(\)=>toast\(`★ DAILY LOGIN BONUS[^`]*`\),1200\)/, 'save()');
edit(S2, /\s*<div class="item"><div style="min-width:0"><b>Happy Hour<\/b>.*?<\/span><\/div>(?=\s*<div class="item"><div style="min-width:0"><b>Check-ins)/s, '');
edit(S2, /\s*<div class="item"><div style="min-width:0"><b>Check-ins .*?<\/span><\/div>(?=\s*<div class="item"><div style="min-width:0"><b>Daily Op)/s, '');
edit(S2, '${st.day.spun?"Wheel spun today. Back tomorrow":st.day.claimed.length>=3?"Spin La Ruleta":"Finish all 3 daily mandados to spin the wheel"}',
  '${st.day.spun?"Daily bonus claimed. Back tomorrow":st.day.claimed.length>=3?"Claim the daily bonus: $100 and a Master net":"Finish all 3 daily mandados for a $100 bonus"}');
edit(S2, 'The Spire and the La Aduana', 'The Spire and La Aduana');
edit(S2, 'Bet your pesos and ride the multiplier. One miss and the house keeps it.', 'Each right answer pays more than the last. One miss ends the run, and you keep what you earned.');
edit(S2, 'Bet your pesos. Double or nothing.', 'Each right answer pays more than the last.');
edit(S2, '<span>Confidence bets</span><div class="small muted">Bet Sure, Think so, or Guess before each battle answer.', '<span>Confidence check</span><div class="small muted">Pick Sure, Think so, or Guess before each battle answer.');
edit(S2, 'Bet Sure, Think so, or Guess before each answer in battle.', 'Pick Sure, Think so, or Guess before each answer in battle.');
edit(S2, 'When you bet <b>Sure</b>', 'When you pick <b>Sure</b>');
edit(S2, 'A gremlin offers a bet: answer one question. Right: +40 gold. Wrong: -20 gold.', 'A gremlin offers a challenge: answer one question. Right: +40 gold. Wrong: nothing lost.');
edit(S2, 'Score 90 or higher at the El Examen', 'Score 90 or higher on El Examen');

/* 5. first minute: no "Power Drill now" pop-up until you've won a fight */
edit(S2, 'function mxNudge(){if(mode==="battle"', 'function mxNudge(){if(!Object.keys(st.boss||{}).length&&!(st.wilds>0))return;if(mode==="battle"');

/* 6. secrets: Cartagena, same spots on the map */
const SECRETS = `const SECRETS=[
 {id:"mirador",x:1,y:1,t:"Mirador de La Popa",es:"¡Qué vista tan bacana!",en:"What a great view!",lore:"The Convento de La Popa sits on Cartagena's highest hill, about 150 meters up. From the top you see the Walled City, Bocagrande and the whole bay."},
 {id:"mural",x:24,y:1,t:"Mural de Getsemaní",es:"¡Qué nota!",en:"How cool!",lore:"Getsemaní, the barrio just outside the old walls, is covered in street murals. «¡Qué nota!» is how costeños say something is great."},
 {id:"virgen",x:35,y:2,t:"Nicho de la Virgen del Carmen",es:"Que la Virgen lo acompañe.",en:"May the Virgin be with you.",lore:"The Virgen del Carmen is the patron saint of drivers and fishermen. On the coast, boats carry her image out to sea for her feast on July 16."},
 {id:"silleta",x:54,y:3,t:"Una palenquera",es:"¿A cómo la fruta, seño?",en:"How much is the fruit, ma'am?",lore:"Palenqueras, in bright dresses with fruit bowls on their heads, come from San Basilio de Palenque, founded by people who escaped slavery. Ask before you take a photo; they usually expect a tip."},
 {id:"firulais",x:15,y:9,t:"Firulais, el perro del barrio",es:"¡Quieto, Firulais!",en:"Stay, Firulais!",lore:"Firulais is the classic joke name for any dog in Latin America, like Fido in English. This one just wants a piece of arepa de huevo."},
 {id:"botero",x:54,y:9,t:"La Gorda Gertrudis",es:"¡Qué escultura tan grande!",en:"What a big sculpture!",lore:"Fernando Botero's bronze «Gertrudis» reclines in Plaza Santo Domingo, in the Walled City. Visitors rub her for good luck."},
 {id:"aguadeno",x:1,y:11,t:"Un sombrero vueltiao",es:"Me queda grande.",en:"It's too big for me.",lore:"The sombrero vueltiao is woven from caña flecha by the Zenú people around Tuchín. It's a national symbol of Colombia, and the more turns (vueltas) it has, the finer it is."},
 {id:"carriel",x:33,y:16,t:"Una hamaca de San Jacinto",es:"¿De quién es esta hamaca?",en:"Whose hammock is this?",lore:"Hammocks from San Jacinto, a town in Bolívar, are woven on wooden looms in bright colors. On the coast, a hammock in the patio beats any sofa."},
 {id:"termo",x:16,y:19,t:"Un termo de tinto",es:"¿Me regala un tintico?",en:"Could I have a little coffee?",lore:"On Cartagena's corners, tinteros sell tiny cups of sweet black coffee from a thermos for a few hundred pesos. Ask for «un tintico»."},
 {id:"bandeja",x:42,y:21,t:"La receta de la posta negra",es:"Estoy lleno, gracias.",en:"I'm full, thanks.",lore:"Posta negra cartagenera is beef slow-cooked with panela and spices until the sauce turns almost black. It comes with arroz con coco and fried plantain. Pace yourself."},
 {id:"orquidea",x:50,y:20,t:"Una orquídea Cattleya",es:"¡Qué orquídea tan bonita!",en:"What a pretty orchid!",lore:"The Cattleya trianae orchid is Colombia's national flower. The country is home to thousands of orchid species."},
 {id:"radio",x:1,y:24,t:"El picó del vecino",es:"¿Qué es la que hay?",en:"What's up?",lore:"A picó is a giant, hand-painted sound system that blasts champeta at street parties. Costeños greet friends with «¿Qué es la que hay?»."},
 {id:"arepa",x:16,y:26,t:"La arepa de huevo",es:"Una arepa de huevo, por fa.",en:"An egg arepa, please.",lore:"The arepa de huevo is a fried corn arepa with a whole egg cooked inside, often with ground beef too. Get it hot from a street stall near the beach."},
 {id:"metro",x:35,y:23,t:"Un tiquete de Transcaribe",es:"¿Dónde queda la estación?",en:"Where is the station?",lore:"Cartagena has no metro. Transcaribe, the city's rapid bus line, runs from the Walled City out to the barrios. Taxis, busetas and mototaxis cover the rest."},
 {id:"chiva",x:54,y:27,t:"La chiva rumbera",es:"¡Vamos de rumba!",en:"Let's go party!",lore:"A chiva is a colorful wooden bus. In Cartagena, chivas rumberas cruise the city at night with a band and dancing on board."}];`;
edit(find('const SECRETS=['), /const SECRETS=\[[\s\S]*?\}\];/, SECRETS);
edit(find('teaches a paisa phrase'), 'teaches a paisa phrase', 'teaches a costeño phrase');
edit(find('R("El papá de Emily","¡Un brindis'), 'R("El papá de Emily","¡Un brindis', 'R("Don Baye","¡Un brindis');

/* 7. English lines under the new Spanish titles */
const GL = { 'Regateando en Bazurto': 'Bargaining at Bazurto', 'Lancha a las Islas del Rosario': 'Boat to the Rosario Islands', 'Almuerzo en casa de Doña Rina': "Lunch at Doña Rina's house",
  'Aeropuerto Rafael Núñez': 'Rafael Núñez Airport', 'Taxi a Manga': 'Taxi to Manga', 'Mirador de La Popa': 'La Popa lookout', 'Mural de Getsemaní': 'Getsemaní mural',
  'Una palenquera': 'A palenquera fruit vendor', 'La Gorda Gertrudis': 'Gertrudis, the Botero statue', 'Un sombrero vueltiao': 'A vueltiao hat', 'Una hamaca de San Jacinto': 'A San Jacinto hammock',
  'La receta de la posta negra': 'The posta negra recipe', 'El picó del vecino': "The neighbor's sound system", 'La arepa de huevo': 'The egg arepa', 'Un tiquete de Transcaribe': 'A Transcaribe ticket',
  'Costeño honorario': 'Honorary costeño', 'Mi llave': 'Buddy' };
Object.assign(GL, { 'La Qurbono con la familia': 'The Qurbono with the family', 'Bendición de la mesa': 'Blessing the table', 'Pascua en la familia': 'Pascha with the family', 'Una pregunta en la sobremesa': 'A question at the table' });
edit(S2, 'const T = {', 'const T = {' + JSON.stringify(GL).slice(1, -1) + ',');
Object.assign(GL, { 'Catedral de Santa Catalina': 'Saint Catherine Cathedral', 'Plaza de Santo Domingo': 'Santo Domingo Square', 'Las Bóvedas': 'The Vaults', 'Torre del Reloj': 'Clock Tower',
  'Convento de La Popa': 'La Popa Convent', 'Plaza de la Trinidad': 'Trinidad Square', 'Castillo de San Felipe': 'San Felipe Castle', 'Mercado de Bazurto': 'Bazurto Market',
  'Casa de la familia': "The family's house", 'Parroquia maronita': 'Maronite parish', 'Kiosco de la playa': 'Beach kiosk', 'Muelle de la Bodeguita': 'Bodeguita Pier',
  'Ciudad Amurallada': 'Walled City', 'Palenquera': 'Fruit vendor', 'Tintero': 'Coffee seller', 'Mototaxista': 'Motorbike taxi driver', 'Vendedor de coco': 'Coconut seller',
  'Guía turístico': 'Tour guide', 'Muralista': 'Mural painter', 'Pescador': 'Fisherman', 'Vendedor de sombreros': 'Hat seller', 'Músico de champeta': 'Champeta musician',
  'Vecina de Manga': 'Neighbor in Manga', 'Guía de la catedral': 'Cathedral guide', 'Policía de turismo': 'Tourist police', 'Pelao del barrio': 'Neighborhood kid',
  'El sacristán': 'The sacristan', 'Vendedor de la playa': 'Beach vendor', 'La artesana': 'The craftswoman', 'El guía': 'The guide', 'El mesero': 'The waiter' });
const GLL = {
  '¡Bienvenido, mijo! En esta casa siempre hay un plato para ti.': 'Welcome, son! In this house there\'s always a plate for you.',
  'Mijo, ya puedes tutearme. Dime Baye, no más.': 'Son, you can use tú with me now. Just call me Baye.',
  '¿Te enseño a jugar dominó como los costeños? Mi papá dice que ya eres de la casa.': 'Want me to teach you dominoes the costeño way? My dad says you\'re family now.',
  'Te voy a enseñar la receta del quibbe de mi abuela. Eso no se lo enseño a cualquiera.': 'I\'m going to teach you my grandmother\'s kibbeh recipe. I don\'t teach that to just anyone.',
  'Habibi, mi mamá ya te dice «mijo» delante de todo el mundo. ¡Eso es oficial!': 'Habibi, my mom calls you "mijo" in front of everyone now. That makes it official!',
  'Venga, mijo, déjeme darle la bendición. Que Dios me lo bendiga.': 'Come here, son, let me give you my blessing. God bless you.',
  'Ya eres uno más de la familia. Bienvenido a la casa.': 'You\'re one of the family now. Welcome home.',
  '¡Mango, piña, patilla! ¡A la orden, mi amor!': 'Mango, pineapple, watermelon! At your service, dear!', '¡Tinto, tinto, tintico!': 'Coffee, coffee, a little coffee!',
  '¡Moto, moto! Te llevo a donde sea.': 'Moto, moto! I\'ll take you anywhere.', '¡Agua de coco, bien fría!': 'Coconut water, nice and cold!',
  '¿Tour por la ciudad? ¡El mejor precio!': 'City tour? Best price!', 'Pinto la historia del barrio en las paredes.': 'I paint the barrio\'s history on the walls.',
  'El mar está bravo hoy, pero se pescó bien.': 'The sea is rough today, but the fishing was good.', '¡Vueltiao original de Tuchín!': 'Genuine vueltiao hat from Tuchín!',
  '¡Suena el picó, mi llave!': 'The sound system is playing, buddy!', '¡Ay, el novio de Emily! Saludos a la familia.': 'Oh, Emily\'s boyfriend! Say hi to the family.', '¡Yalla, amor! Vamos, que se nos hace tarde.': 'Yalla (Arabic for "let\'s go"), love! Come on, we\'re running late.', 'Habibi, mi tía Tachi hizo quibbe. ¡Ven a probarlo!': 'Habibi (my love, in Arabic), Aunt Tachi made kibbeh. Come try it!' };
edit(S2, ', LS = {', ', LS = {' + JSON.stringify(GLL).slice(1, -1) + ',');

/* 8. runtime: scenes, fixed daily bonus, no happy hour or check-ins, smaller shop */
edit(S2, 'const T=16,MW=56,MH=32;', 'const T=16,MW=108,MH=58;');
edit(S2, 'const solid=t=>"#BSCTF".includes(t);', 'const solid=t=>"#BSCTFW~".includes(t);');
const RT = fs.readFileSync(__dirname + '/cartagena_rt.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/openworld_rt.js', 'utf8');
P[P.length - 1] = P[P.length - 1].replace(/<\/body>/i, '<script>' + RT + '</script>\n</body>');
if (!P[P.length - 1].includes('Cartagena, fair rewards')) throw new Error('runtime not inserted');

/* checks */
const out = P.join('');
for (const [k, h] of split(out).entries()) if (k % 4 === 2) { try { new vm.Script(h) } catch (e) { throw new Error('script ' + k + ' does not parse: ' + e.message) } }
fs.writeFileSync(OUT, out);
console.log(log.join('\n')); console.log('bytes', out.length);
