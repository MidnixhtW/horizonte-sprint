/* Post-build wording pass for section 48: La Clínica becomes El Café, wounds become echoes. Text only, never identifiers.
   Run after node cur/emp.js. Prints how many of each it changed. */
const fs = require('fs'), f = __dirname + '/../cur/emp.html';
let s = fs.readFileSync(f, 'utf8');
const R = [
  [/([Ss])eñorita Rina/g, "$1eñora Rina"], [/Miss Rina/g, "Mrs. Rina"], [/Gusto mucho, señorita./g, "Gusto mucho, señora."],
  [/Try again tomorrow./g, "Replay it anytime."],
  /* S2 playtest fixes: Las Tierras lines count, and the 90% reads as a target */
  ["· Spanish lines taken in (stories, scenes, Oído)", "· Spanish lines taken in (stories, scenes, Oído, Las Tierras)"],
  ["${p.d}/${p.n} (90%) · route steps", "${p.d}/${p.n} · route steps (need 90%)"],
  [/n:"Día de resultados",d:"El Examen runs pay double pesos. Everyone is talking about their Spanish."/, "n:\"Día de premios\",d:\"Optional challenge: El Examen runs pay double pesos today.\""],
  [/<meta charset=utf8>/, '<meta charset="utf-8">'],
  [/de La Clínica/g, 'del Café'], [/\ba La Clínica/g, 'al Café'], [/La Clínica/g, 'El Café'],
  [/the Clinic\b/g, 'the Café'], [/Clinic treatment/g, 'Café catch-up'], [/Clinic kit/g, 'Café kit'],
  [/turns into a wound\./g, 'turns into an echo.'], [/(?<![A-Za-z_$.])Wounds(?=[ ,.])/g, 'Echoes'], [/(?<![A-Za-z_$.])wounds(?=[ ,.)])/g, 'echoes'],
  [/Come back tomorrow for full rewards./g, "Nice. Replay it any time to make it smoother."],
  [/Full HP, plus a/g, "Plus a"], [/Full HP, plus /g, "Plus "], [/ HP fully restored./g, ""], [/HP fully restored. ?/g, ""],
  [/Healed echoes are gone for good/g, 'Cleared echoes are gone for good'], [/Heal (\d+) echoes/g, 'Clear $1 echoes'],
  [/Every one you miss comes back, and it goes to El Café as a wound./g, "Every one you miss comes back later as an echo, to practice again."],
  [/id="ft">Fight!</g, "id=\"ft\">¡Vamos! · Let's go<"],
  [/a wound/g, "an echo"], [/pop quizzes/g, "practice rounds"], [/pop quiz/g, "practice round"], [/Pop quiz/g, "Practice round"],
  /* section 58: gentler battle wording and palette from the other developer's pass */
  ["\"Time's up!\":\"Ouch.\"", "\"Time's up!\":\"Almost. Good catch.\""],
  ["Hot streak broken at \"+hb+\". Start a new one.", "Nice run: \"+hb+\" in a row! Start a new streak anytime."],
  ["title=\"Knocked out\";const lost=Math.floor(st.cash*.1);st.cash-=lost;st.hp=Math.ceil(maxHP()/2);msg=\"You wake up at El Café with half HP\"+(lost?\" and $\"+lost+\" lighter\":\"\")+\". Review the misses below, then go again.\"", "title=\"Tough round\";st.hp=Math.ceil(maxHP()*.7);msg=\"No worries: you're back at El Café. No pesos lost. Your misses come back as echoes so you can win them back.\""],
  ["Daily order complete: ", "Daily goal complete: "],
  ["night:{n:\"Night blue\",price:0,v:{bg:\"#0B1020\",panel:\"#151D36\",panel2:\"#1C2747\",line:\"#2C3963\",gold:\"#FFC93C\"}}", "night:{n:\"Night blue\",price:0,v:{bg:\"#070a1a\",panel:\"#131a33\",panel2:\"#1c2647\",line:\"#3d4f7e\",gold:\"#ffd966\"}}"],
  /* section 59: gear upgrades with elemental resistance and charm elements, chest coins (user spec 2026-12-01) */
  ["ter dark.\",fx:{def:1}},\n vest:{n:\"Chaleco acolchado\",slot:\"armor\",price:320,d:\"Take 3 less damage per hit.\",fx:{def:3}},\n mopp:{n:\"Traje de aguacero\",slot:\"armor\",price:650,d:\"Take 5 less damage per hit (never below 1).\",fx:{def:5}},", "ter dark.\",fx:{def:1,res:.06}},\n vest:{n:\"Chaleco acolchado\",slot:\"armor\",price:320,d:\"Take 3 less damage per hit.\",fx:{def:3,res:.1}},\n mopp:{n:\"Traje de aguacero\",slot:\"armor\",price:650,d:\"Take 5 less damage per hit (never below 1).\",fx:{def:5,res:.16}},"],
  ["le currency drops.\",fx:{xp:.5,cash:.5}},\n exo:{n:\"Exoesqueleto Mk.IV\",slot:\"armor\",price:1200,d:\"Take 8 less damage per hit and massive resilience.\",fx:{def:8}},\n stim:{n:\"Neural Stimulant Injector\",slot:\"charm\",price:850,d:\"+30% critical strike chance and instant recovery.\",fx:{crit:.3}},\ncoin:{n:\"Moneda de la Abuela\",slot:\"charm\",price:220,d:\"+25% pesos from everything.\",fx:{cash:.25}},\n star:{n:\"Gold Study Star\",slot:\"charm\",price:260,d:\"+20% XP from everything.\",fx:{xp:.2}},\n whistle:{n:\"Pito de árbitro\",slot:\"charm\",price:300,d:\"Boss questions get 5 extra seconds.\",fx:{time:5}},", "le currency drops.\",el:\"water\",fx:{xp:.5,cash:.5}},\n exo:{n:\"Exoesqueleto Mk.IV\",slot:\"armor\",price:1200,d:\"Take 8 less damage per hit and massive resilience.\",fx:{def:8,res:.26}},\n stim:{n:\"Neural Stimulant Injector\",slot:\"charm\",price:850,d:\"+30% critical strike chance and instant recovery.\",el:\"fire\",fx:{crit:.3}},\ncoin:{n:\"Moneda de la Abuela\",slot:\"charm\",price:220,d:\"+25% pesos from everything.\",el:\"earth\",fx:{cash:.25}},\n star:{n:\"Gold Study Star\",slot:\"charm\",price:260,d:\"+20% XP from everything.\",el:\"air\",fx:{xp:.2}},\n whistle:{n:\"Pito de árbitro\",slot:\"charm\",price:300,d:\"Boss questions get 5 extra seconds.\",el:\"fire\",fx:{time:5}},"],
  ["t.\",fx:{atk:.3,def:1}},", "t.\",fx:{atk:.3,def:1,res:.05}},"],
  ["P.\",fx:{def:2,xp:.05}},\n plate:{n:\"Chaleco de seguridad\",slot:\"armor\",price:900,d:\"Take 7 less damage per hit (never below 1).\",fx:{def:7}},\n tags:{n:\"Escapulario de la suerte\",slot:\"charm\",price:280,d:\"A wider critical zone.\",fx:{crit:.025}},\n patch:{n:\"Parche del barrio\",slot:\"charm\",price:240,d:\"+15% gremlin capture chance.\",fx:{cap:.15}},\n shades:{n:\"Aviator Shades\",slot:\"charm\",price:500,d:\"+12% XP and +12% pesos.\",fx:{xp:.12,cash:.1", "P.\",fx:{def:2,xp:.05,res:.08}},\n plate:{n:\"Chaleco de seguridad\",slot:\"armor\",price:900,d:\"Take 7 less damage per hit (never below 1).\",fx:{def:7,res:.22}},\n tags:{n:\"Escapulario de la suerte\",slot:\"charm\",price:280,d:\"A wider critical zone.\",el:\"air\",fx:{crit:.025}},\n patch:{n:\"Parche del barrio\",slot:\"charm\",price:240,d:\"+15% gremlin capture chance.\",el:\"earth\",fx:{cap:.15}},\n shades:{n:\"Aviator Shades\",slot:\"charm\",price:500,d:\"+12% XP and +12% pesos.\",el:\"air\",fx:{xp:.12,cash:.1"],
  ["block:0,find:0,cap:0};if(st.fr)Object.va", "block:0,find:0,cap:0,res:0};if(st.fr)Object.va"],
  ["\"% capture chance\");return t.length?t.jo", "\"% capture chance\");if(f.res)t.push(\"-\"+Math.round(f.res*100)+\"% elemental damage\");return t.length?t.jo"],
  ["onst dmg=Math.max(1,b.atk+Math.floor(Math.random()*3)-gf.def);st.hp=Math.max(b.s", "onst dmg=Math.max(1,Math.round((b.atk+Math.floor(Math.random()*3)-gf.def)*(1-Math.min(.6,gf.res||0))*(typeof elemGuard===\"function\"?elemGuard():1)));st.hp=Math.max(b.s"],
  ["base*mult*(1+gf.atk))+pb;", "base*mult*(1+gf.atk)*(typeof elemBonus===\"function\"?elemBonus():1))+pb;"],
  ["st.chests.push(c.id);st.items[c.loot[0]]+=c.loot[1];save();sfx.cash();dialog([{who:\"Footlocker\",t:\"You found \"+c.loot[1]+\" \"+ITEMDEF[c.loot[0]].n+\"!\"}]);return}", "st.chests.push(c.id);st.items[c.loot[0]]+=c.loot[1];const g0=18+3*level(st.xp);st.cash+=g0;save();sfx.cash();updHud();const cl=CHESTS.filter(x=>!st.chests.includes(x.id)).length;dialog([{who:\"Footlocker\",t:\"You found \"+c.loot[1]+\" \"+ITEMDEF[c.loot[0]].n+\" and $\"+g0+\"! \"+(cl?cl+\" chest\"+(cl>1?\"s\":\"\")+\" left in the barrio.\":\"That was the last chest.\")}]);return}"],
];
R.forEach(([re, to]) => { if (typeof re === 'string') { const n = s.split(re).length - 1; s = s.split(re).join(to); console.log(re.slice(0, 40).padEnd(42), n); return; } const n = (s.match(re) || []).length; s = s.replace(re, to); console.log(String(re).slice(0, 40).padEnd(42), n); });
/* final audit: these two labels must land, or the build stops */
for (const t of ['Oído, Las Tierras)', 'route steps (need 90%)']) if (!s.includes(t)) { console.error('immerse_post: label not applied: ' + t); process.exit(1) }
fs.writeFileSync(f, s);
