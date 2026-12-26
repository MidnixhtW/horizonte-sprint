/* dz172a: the crate stall (exact odds on the card, pesos only), a knockout keeps the fight's pesos, and family framing captions.
   Late step after cr170b, tw172a, rb172a. Anchors must match exactly once; refuses to apply twice.
   Exports patch(s). Usage: node tools/dz172a.js [page.html]   (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="dz172a" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'dz172a_rt.js'), 'utf8');
const KO_MSG_OLD = 'const msg=`Lo que aprendiste cuenta; esta pelea no paga XP ni pesos. Si la repites, empiezas con la vida llena.<span class="en154">What you learned counts; no XP or pesos for this fight. A retry starts at full health.</span>`;';
const KO_ES = 'Lo que aprendiste cuenta, y los pesos que ganaste en la pelea son tuyos. Si no ganas, no hay premio final. Si la repites, empiezas con la vida llena.';
const KO_EN = 'What you learned counts, and the fight\'s pesos are yours. No win, no end-of-fight prize. A retry starts at full health.';
const KO_MSG_NEW = 'const msg=`' + KO_ES + '${b&&b.kept172z>0?" Te quedas con $"+b.kept172z+".":""}<span class="en154">' + KO_EN + '${b&&b.kept172z>0?" You keep $"+b.kept172z+".":""}</span>`;';
const TZ_DIE_ES0 = 'Te quedaste sin vida. Despiertas en el último Sitio de Gracia con la vida llena. Lo que aprendiste cuenta; esta pelea no paga pesos.';
const TZ_DIE_EN0 = 'Out of health. You wake at the last Site of Grace at full health. What you learned counts; this fight pays no pesos.';
const TZ_DIE_ES = 'Te quedaste sin vida. Despiertas en el último Sitio de Gracia con la vida llena. Lo que aprendiste y los pesos que ganaste se quedan contigo.';
const TZ_DIE_EN = 'Out of health. You wake at the last Site of Grace at full health. What you learned and the pesos you won stay with you.';
const TZ_IN_ES0 = 'Sin vida, despiertas en el Sitio de Gracia: tus pesos de antes y lo que aprendiste se quedan.';
const TZ_IN_EN0 = 'Out of health, you wake at the Site of Grace: your earlier pesos and what you learned stay.';
const TZ_IN_ES = 'Sin vida, despiertas en el Sitio de Gracia: tus pesos y lo que aprendiste se quedan.';
const TZ_IN_EN = 'Out of health, you wake at the Site of Grace: your pesos and what you learned stay.';
/* El brindis lines 2 and 3 (player voice): new text, no clip yet. The old line-3 clip thanks Rina and Baye for a meal together,
   so its voice-map key is dropped at load and no word lookup can play it. */
const TOAST2_ES = 'Gracias por hacerme sentir como uno más de la familia.';
const TOAST3_ES = 'Señorita Rina, Baye: gracias por su cariño y por recibirme en su familia.';
/* After the toast: Baye speaks through the video call (label only, his recorded line stays); Tari calls the player «hermano».
   Tari's old clip (V_tari2.mp3 31.78-34.47) says «cuñado», so its voice-map key is dropped and the new text stays silent until re-recorded. */
const BAYE_CALL_WHO = '📱 Baye, por videollamada';
const TARI_OLD = '¡Salud, cuñado! Eso merece otra ronda.';
const TARI_NEW = '¡Salud, hermano! Eso merece otra ronda.';
const MUTE172z = ['Rina, Baye: gracias por su cariño y por tanta comida rica.', TARI_OLD];
/* Baye's in-person rounds (and Fredo's «…con mi papá») leave the family scenes as soon as those scenes exist, before any
   load-time reader (voice pools, pre-scene lists, ear drills) sees them. Same rule as noBaye1_172z in the runtime; idempotent. */
const NOBAYE_KEYS = ['c_almuerzo', 'f_dinner', 'f_sobremesa', 'f_qurbono'];
const EARLY_NOBAYE_JS = 'try{(function(){const W=window.SCN;if(!W)return;' + JSON.stringify(NOBAYE_KEYS) +
  '.forEach(k=>{const S=W[k];if(!S||!Array.isArray(S.rounds))return;const L=S.rounds.filter(r=>r&&!/\\bBaye\\b/.test(r.who||"")&&!(k==="c_almuerzo"&&/con mi papá/.test(r.say||"")));' +
  'if(L.length!==S.rounds.length)S.rounds=L;if(S.pick)S.pick=Math.min(S.pick,L.length)});window.HZnobaye172z=1})()}catch(_){}';
const SCN_ANCHOR = 'if(window.SCN)Object.assign(SCN,CTG,FAITH);';
const MUTE_JS = '(function(){try{const V=window.HZvm88;if(V)' + JSON.stringify(MUTE172z) + '.forEach(t=>{if(Object.prototype.hasOwnProperty.call(V,t))delete V[t]})}catch(_){}})();';
const EDITS = [
  /* 2. the KO snapshot restore (fx164a_rt endBattle) goes; how much you keep is noted for the KO copy */
  ['if(S){if((st.cash|0)>S.cash)st.cash=S.cash;Object.keys(st.items||{}).forEach(k=>{const n0=S.items[k]|0;if((st.items[k]|0)>n0)st.items[k]=n0});\n          if(st.look&&Array.isArray(st.look.own)){const keep=new Set(S.look);st.look.own=st.look.own.filter(x=>keep.has(x))}}',
   'if(S){b.kept172z=Math.max(0,(st.cash|0)-(S.cash|0))}'],
  [KO_MSG_OLD, KO_MSG_NEW],
  /* 2. Las Tierras: a death no longer resets the pesos won since the fight began */
  ['if(f.pz164a!=null&&Z.pesos>f.pz164a)Z.pesos=f.pz164a;', ''],
  [TZ_DIE_ES0, TZ_DIE_ES], [TZ_DIE_EN0, TZ_DIE_EN], [TZ_IN_ES0, TZ_IN_ES], [TZ_IN_EN0, TZ_IN_EN],
  /* no scratch cards in the luck-games menu: the «Raspa y gana» entry goes (its data and screens stay) */
  ['["🪙 Raspa y gana","Scratch card",scratchHome],', ''],
  /* the ci2 story «El domingo en familia»: the Baye sentence goes (text, picture, timing); the two «casa de la señorita Rina»
     sentences fit the visit, and their old audio is jumped over (HZci2skip172z in the runtime) */
  ['"pics":["🏠","👦","👨","👩","📅","👨‍👩‍👦‍👦","🍽️","🎶","🪑","🍚","😋"],"s":["Esta es la casa de la señorita Rina, la mamá de Emily.","Emily tiene dos hermanos. Se llaman Fredo y Tari.","El papá de Emily se llama Baye. Él vive en otra casa.",',
   '"pics":["🏠","👦","👩","📅","👨‍👩‍👦‍👦","🍽️","🎶","🪑","🍚","😋"],"s":["Esta es la casa de la familia en Cartagena. La mamá de Emily es la señorita Rina.","Emily tiene dos hermanos. Se llaman Fredo y Tari.",'],
  ['"Todos están en la casa de la señorita Rina."', '"Todos están en la casa de la familia."'],
  ['"seg":[[0.11,4.06],[4.86,8.45],[9.08,10.88],[11.4,15.09],', '"seg":[[0.11,4.06],[4.86,8.45],[11.4,15.09],'],
  /* El brindis (La Ruta finale): Baye joins on a video call, the toast never pairs Rina and Baye in one home or at one meal,
     and the end card shows pesos and confianza only. The two changed lines have no clip yet (their old clips are keyed by the old text) */
  ['["Gracias por recibirme en su casa como a uno más de la familia.","Gracias para recibirme en su casa.","Gracias por me recibir en su casa."],"Gracias por (not para), and the pronoun joins the end of the verb: recibirme."]',
   '["Gracias por hacerme sentir como uno más de la familia.","Gracias para hacerme sentir como uno más.","Gracias por me hacer sentir como uno más."],"Gracias por (not para), and the pronoun joins the end of the verb: hacerme."]'],
  ['["Rina y Baye",["Rina, Baye: gracias por su cariño y por tanta comida rica.","Rina, Baye: gracias para su cariño y para tanta comida.","Rina, Baye: gracias por tu cariño, señores."]',
   '["La señorita Rina y Baye",["' + TOAST3_ES + '","Señorita Rina, Baye: gracias para su cariño y para recibirme.","Señorita Rina, Baye: gracias por tu cariño, señores."]'],
  ['Everyone is at the table. Glasses up. Build your toast one line at a time.', 'Everyone is at the table, and Baye joins on a video call. Glasses up. Build your toast one line at a time.'],
  ['{who:"Baye",t:"¡Erda, qué discurso! ¡Salud!"}', '{who:"' + BAYE_CALL_WHO + '",t:"¡Erda, qué discurso! ¡Salud!"}'],
  ['{who:"Tari",t:"' + TARI_OLD + '"}', '{who:"Tari",t:"' + TARI_NEW + '"}'],
  /* the family scenes lose Baye's in-person rounds right where they are added to SCN */
  [SCN_ANCHOR, SCN_ANCHOR + EARLY_NOBAYE_JS],
  ['<b>+300 XP · +$150 · +10 confianza with everyone</b>', '<b>+$150 · +10 confianza with everyone</b>'],
  ['let CIS=null,ciAud=null;','let CIS=null,ciAud=null;window.HZci172z={get cis(){return CIS},get aud(){return ciAud},start:id=>ciStart(id)};'],
  ['ciAud.addEventListener("timeupdate",()=>{const t=ciAud.currentTime;',
   'ciAud.addEventListener("timeupdate",()=>{const t=ciAud.currentTime;try{const K=window.HZci2skip172z&&CIS&&CIS.S&&HZci2skip172z[CIS.S.id];if(K)for(const [a,b] of K)if(t>=a&&t<b){ciAud.currentTime=b;return}}catch(_){}'],
];
/* the shop CSS uses fx169g's scope so the crates sit in the same dark-slate cards */
const S = 'html body #view #s132shRoot';
const CSS = `<style id="dz172a">
${S}:has(.cr172z-list,.cr172z-res) :is(.s132shcat,.s132shgrid,.s132shkb,.hz157bar){display:none!important}
${S}:has(.cr172z-res) .s132shsay{display:none!important}
${S} .cr172z-en{font-weight:400;font-size:13px;color:var(--ink2,#aab3c5)}
${S} .cr172z-list{display:grid;grid-template-columns:1fr 1fr;gap:10px}
${S} .cr172z-card{display:flex;flex-direction:column;gap:3px;text-align:left;padding:8px 12px;background:var(--s2,#1c2230);border:1px solid var(--line,rgba(255,255,255,.10));border-radius:var(--r2,8px);box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05));color:var(--ink,#e9edf5);font:inherit;font-size:14px;line-height:1.3;cursor:pointer;transition:transform .15s ease-out,border-color .15s ease-out,box-shadow .15s ease-out}
${S} .cr172z-card:hover{border-color:var(--line2,rgba(255,255,255,.16))}
${S} .cr172z-card.off{opacity:.62}
${S} .cr172z-card:focus-visible{outline:none;box-shadow:var(--ring,0 0 0 2px #0c0e14,0 0 0 4px #f0b429,0 0 18px rgba(240,180,41,.35));transform:translateY(-1px)}
${S} .cr172z-hd{display:flex;align-items:center;gap:8px}
${S} .cr172z-ic{font-size:24px;line-height:1}
${S} .cr172z-nm{flex:1;font-weight:700;font-size:15px}
${S} .cr172z-pr{color:var(--gold,#f0b429);font-weight:700;font-size:16px}
${S} .cr172z-odds{color:var(--gold2,#ffd36b);font-weight:700;font-size:13px}
${S} .cr172z-row{display:block;font-size:13px}
${S} .cr172z-row b{color:var(--ink,#e9edf5)}
${S} .cr172z-pity{display:block;font-size:13px;color:var(--ink2,#aab3c5);border-top:1px solid var(--line,rgba(255,255,255,.10));padding-top:4px}
${S} .cr172z-pity.on{color:var(--ok,#3ecf8e)}
${S} .cr172z-need{display:block;font-size:13px;color:var(--ink2,#aab3c5)}
${S} .cr172z-card .en154{display:block;font-size:12px;color:var(--ink2,#aab3c5);font-weight:400}
${S} .cr172z-res{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:14px}
${S} .cr172z-box{font-size:44px;line-height:1;animation:cr172zOpen .6s ease-out both}
${S} .cr172z-out{display:flex;flex-direction:column;gap:4px;animation:cr172zShow .25s ease-out .6s both}
${S} .cr172z-tier{font-weight:700;font-size:15px;color:var(--ink2,#aab3c5)}
${S} .cr172z-tier.t-u{color:var(--sky,#7cc4ff)}
${S} .cr172z-tier.t-r{color:var(--gold,#f0b429)}
${S} .cr172z-got{font-size:18px;font-weight:700}
${S} .cr172z-res .en154{display:block;font-size:12px;color:var(--ink2,#aab3c5);font-weight:400}
${S} .cr172z-res .btn{max-width:420px}
@keyframes cr172zOpen{0%{transform:scale(.9) rotate(0)}30%{transform:scale(1) rotate(-6deg)}55%{transform:scale(1.05) rotate(5deg)}80%{transform:scale(1.12) translateY(-4px)}100%{transform:scale(1) translateY(0)}}
@keyframes cr172zShow{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){${S} .cr172z-box,${S} .cr172z-out{animation:none}${S} .cr172z-card{transition:none}}
html body #view .fr172z-cap{position:relative;height:0;z-index:2;pointer-events:none}
html body #view .fr172z-cap .fr172z-in{position:absolute;left:10px;right:10px;bottom:8px;width:max-content;max-width:calc(100% - 20px);background:rgba(12,14,20,.86);border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:4px 10px;color:#e9edf5;font-size:13px;line-height:1.3}
html body #view .fr172z .en154{display:block;font-size:12px;color:#aab3c5}
html body #view .fr172z-hd{position:absolute;top:50%;transform:translateY(-50%);z-index:2;margin:0;padding:3px 10px;border-left:3px solid var(--gold,#f0b429);background:rgba(12,14,20,.72);border-radius:6px;color:#e9edf5;font-size:13px;line-height:1.3;text-align:left;pointer-events:none}
</style>`;
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('dz172a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (s.includes(MARK) || s.includes('<script id="dz172a_rt">')) throw new Error('dz172a already applied');
  if (!s.includes('<script id="fx164a_rt">') || !s.includes('window.HZshop132_test=')) throw new Error('dz172a: run after fx164a and the s132 shop');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('dz172a: no </body>');
  const js = (String(rt || RT) + '\n' + MUTE_JS).replace(/<\/script/gi, '<\\/script');
  s = s.slice(0, i) + CSS + '\n<script id="dz172a_rt">\n' + js + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('dz172a: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, CSS, EDITS, MARK, RT, TOAST2_ES, TOAST3_ES, MUTE172z, MUTE_JS, BAYE_CALL_WHO, TARI_OLD, TARI_NEW, NOBAYE_KEYS, EARLY_NOBAYE_JS, SCN_ANCHOR, KO_ES, KO_EN, TZ_DIE_ES, TZ_DIE_EN, TZ_IN_ES, TZ_IN_EN };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('dz172a ok: ' + s.length + ' -> ' + o.length);
}
