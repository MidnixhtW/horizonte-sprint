/* fx159c (s145, Dre agent C): the shop and stalls, pets, upgrades, Ruperto's gadgets, gift scenes, Relicario, Casillero and the Dex.
   1. Chance is never sold: Four-Leaf Clover, Net Saver and Auto Aim Mk II pay on fixed turns (HZevery159c / HZrot159c counters in
      tools/fx159c_rt.js, which also wraps HZprd for «clover» and «netsaver»); the clover supply rotates instead of a random pick;
      Treasure Sense, Lucky Streak and Miscelánea leave the shelf unless already owned; «capture chance» texts say the truth
      (the net needs fewer first-try right answers).
   2. Spanish first with small English sub-lines (runtime table): Relicario, Casillero, Dex de gremlins, ☰ quests and Mochila,
      «Equipo y estilo» (tabs, loadout, gear, looks, mods chrome), the battle «Remember it» labels, the relic / partner toasts.
   3. CSS below (prefix html body:not(#z159c)): stall item pictures shown again, inner pad chips in stall / taller buttons and tab rows
      hidden (the floating chips mark them), plus the runtime drops the doubled price on stall cards.
   Source edits: two exact anchors (each must match exactly once). Refuses to apply twice. Run after fx158b (never writes 🎙).
   Usage: node tools/fx159c.js [page.html]   Exports patch(s, rt) for tools/fx159c_test.js. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx159c" content="applied">';
const B = 'html body:not(#z159c)';
const CSS = `<style id="fx159c">
/* stall cards: the product picture is content, not chrome (fx147 hid every .em76 inside a labelled button, so half the cards were blank) */
${B} #view .s132shic .em76.emx147{display:inline-block!important}
/* the floating pad chips already mark the focused button, B and the LB / RB tabs: the inline copies doubled them */
${B} #view button>.s132shpad,${B} #view .s132shtabs>.s132shpad,${B} #view button>.s132ptpad,${B} #view .s132pttabs>.s132ptpad{display:none!important}
</style>`;
const SRC = [
  /* Four-Leaf Clover: the free supply rotates (was a random pick) */
  ['const k=pick(["coffee","intel","hook","wingman","net"]);st.items[k]++;setTimeout(()=>popText("CLOVER: +1 "+ITEMDEF[k].n',
   'const k=(window.HZrot159c?HZrot159c("clover",["coffee","intel","hook","wingman","net"]):"coffee");st.items[k]++;setTimeout(()=>popText("TRÉBOL: +1 "+ITEMDEF[k].n'],
  /* Auto Aim Mk II: 3 of every 10 quick strikes crit on fixed turns (was a 30% roll) */
  ['(modLv("autoaim")===2&&Math.random()<.3)', '(modLv("autoaim")===2&&!!(window.HZevery159c&&HZevery159c("autoaim",.3)))']
];
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx159c: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx159c: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx159c: runtime contains a closing script tag');
  if (/\u{1F399}/u.test(rt + CSS)) throw new Error('fx159c: never write the old mic glyph');
  new Function(rt);
  if (s.includes('<style id="fx159c">') || s.includes(MARK)) throw new Error('fx159c already applied');
  for (const [a, b] of SRC) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx159c: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx159c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, SRC };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx159c_rt.js'), 'utf8')));
  console.log('fx159c ok');
}
