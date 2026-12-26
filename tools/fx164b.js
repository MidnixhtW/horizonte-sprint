/* fx164b (s164 package B: La Campaña and the action encounters). Late step, after fx164a.
   Sources: reports/Review game and fun (s164).md F1 (CRITICAL), F7 (left to the user), F9, F10 (HP: fx164a), F6;
   reports/Review Spanish learning (s164).md F1, F2, F3, F6, F7, F8, F9, F10; reports/Dre playtest S8 (s164).md 3, 5, 7; user answers in
   reports/Fix plan (s164).md. Most of the work is the runtime tools/fx164b_rt.js (see its header). Build time, exact anchors:
   1. Facts (user answers 2026-12-17): señorita Rina lives in Florida (the lunch encounter no longer puts her home in Manga); Tía Tachi lives
      in Florida (the «vive cerca de la Torre del Reloj» item); Baye's location is not pinned (no «desde el Líbano» in La Campaña calls and
      the family errands); Tari and Fredo say «hermano», never «cuñao» (voiced «cuñao» lines become text-only: their audio says «cuñao»);
      «mijo» is glossed «son» everywhere (English sub-lines that said «honey» next to a «mijo» line). Tari's voiced «cuñado» lines
      (talk, moments, boss 11, memory, road72 barks) say «hermano» too; their clips are muted at load by fx164b_rt.js and their ear-drill
      rows (and Fredo's «cuñao» rows) leave the drill, as do Fredo's dominó-with-Baye and novena-at-Tachi's-house rows. The runtime also
      deletes the voice-map keys of Fredo's «cuñao» lines and of those two lines, since screens built from the keys would still play them.
   2. No deployment in the hero's mouth outside chapter 11 (the base job): 22C faith hook and first point, 8B imperfect examples
      (pvi.41/42/44/52, highlight spans recomputed), the «missed her while deployed» scenario.
   3. 19B checklist: «Mucho gusto, señor / señora» adds «Rina: señorita Rina».
   4. CSS: encounter options show their number, not a face-button glyph (B is Salir there); faded narration sub-lines.
   Every anchor goes through rep() and must match the given count. Refuses to apply twice. Exports patch(s, rt) for the test.
   Usage: node tools/fx164b.js [page.html]   (default cur/emp.html). */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx164b" content="applied">';
const B = 'html body:not(#z164b):not(#y164b):not(#x164b):not(#w164b)';
const CSS = `<style id="fx164b">
${B}[data-input=pad] #view .e108 button.opt[data-c108]>span.k[data-n126]{font-size:13px!important}
${B}[data-input=pad] #view .e108 button.opt[data-c108]>span.k[data-n126]::after{content:none!important}
${B} #view .e108 .sub164b{display:block;font-size:13px;opacity:.78;margin-top:2px}
${B} #view .e108 p.nar108.sub164b{font-size:13px}
${B} #view .e108 .mash164b{border-left:3px solid var(--gold,#e9b23c);padding:2px 8px}
${B} #view #fw164b .row .btn{flex:0 1 auto}
${B} #view #cpRoot .en154{display:block;font-size:12px;opacity:.8}
</style>`;

/* [old, new, count] */
const EDITS = [
  /* 1. facts */
  ["pulls out a {silla} for you. You're in her {casa} in Manga.", "pulls out a {silla} for you. She flew in from Florida, and today the family {casa} in Manga is full.", 1],
  ['set:"Planes y llamadas: Baye llama desde el Líbano",sen:"Plans and calls: Baye calls from Lebanon"', 'set:"Planes y llamadas: Baye te llama",sen:"Plans and calls: Baye calls you"', 1],
  ['["📞 Baye te llama desde el Líbano.","Baye calls you from Lebanon."]', '["📞 Baye te llama.","Baye is calling you."]', 1],
  ['"Baye calls from Lebanon; the family joins the call."', '"Baye calls; the family joins the call."', 1],
  /* fx153shop: Baye's message and big gift name no place at source (tools/fx153shop_rt.js) */
  /* the Prácticas ear drill (VL47 rows: text, who, voice): lines whose own words put Baye in person leave the drill list, and so does
     Emily's old «con mis papás» Qurbono invite (its re-recorded «con mi mamá» row stays). The clips stay for now; list for re-recording. */
  ['["Amor, el domingo vamos a la Qurbono con mis papás. ¿Vienes?","","Y11rBAl8on4Ba9ZpY3DY"],', '', 1],
  ['["Bienvenido. Siéntate, que el dominó no se juega solo.","baye","XcXHoiygRdQvgfZ3z16a"],', '', 1],
  ['["¿Quieres una cerveza bien fría?","baye","XcXHoiygRdQvgfZ3z16a"],', '', 1],
  ['["Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?","baye","XcXHoiygRdQvgfZ3z16a"],', '', 1],
  ['["Cuando yo era joven, Cartagena era muy diferente.","baye","XcXHoiygRdQvgfZ3z16a"],', '', 1],
  ['["¡Un brindis por los novios!","","XcXHoiygRdQvgfZ3z16a"],', '', 1],
  ['["Mijo, ¿te gusta la posta negra?","","XcXHoiygRdQvgfZ3z16a"],', '', 1],
  ['["¿Vas a comulgar, mijo?","","XcXHoiygRdQvgfZ3z16a"],', '', 1],
  ['["Bueno, aquí lo importante es que todos rezamos al mismo Dios.","","XcXHoiygRdQvgfZ3z16a"],', '', 1],
  /* Fredo's dominó «con mi papá» (Baye in person) and the novena «en la casa de Tía Tachi» (Tachi lives in Florida) leave the drill */
  ['["Ey, ¿después jugamos dominó con mi papá?","","MFczlrjgpEos5t8Rwlto"],', '', 1],
  ['["Hoy rezamos la novena en la casa de Tía Tachi. Después hay natilla y buñuelos.","","MFczlrjgpEos5t8Rwlto"],', '', 1],
  /* Tari and Fredo say «hermano»: a drill row's text is what its clip says, and these clips say «cuñado» / «cuñao», so the rows go
     (the lines themselves are rewritten below and wait for a re-record). The El brindis dialog line «¡Salud, cuñado!» and its clip are
     tools/dz172a.js's; only its drill row goes here (dz172a anchors on the dialog, never on this row). */
  ['["¡Salud, cuñado! Eso merece otra ronda.","tari","LAVrBh3I6l6Gchfdid84"],', '', 1],
  ['["¿Qué más, cuñado? ¿Vamos por una cerveza?","tari","LAVrBh3I6l6Gchfdid84"],', '', 1],
  ['["Oye, cuñado, tu español ya suena costeño. ¡Bacano!","tari","LAVrBh3I6l6Gchfdid84"],', '', 1],
  ['["Trabajo en ciberseguridad, cuñado. Si algún día te hackean, me llamas.","tari","LAVrBh3I6l6Gchfdid84"],', '', 1],
  ['["Cuñado, ¿qué haces exactamente en la Fuerza Aérea?","tari","LAVrBh3I6l6Gchfdid84"],', '', 1],
  ['["¿Qué más, cuñao? ¿Todo bien?","fredo","MFczlrjgpEos5t8Rwlto"],', '', 1],
  ['["¡Oye, cuñao! ¿Jugamos fútbol?","fredo","MFczlrjgpEos5t8Rwlto"],', '', 1],
  ['["Erda, cuñao, ya hablas más costeño que yo. ¿Quién te enseñó?","fredo","MFczlrjgpEos5t8Rwlto"],', '', 1],
  ['["¡Quiubo, cuñao! Bienvenido al combo.","fredo","MFczlrjgpEos5t8Rwlto"],', '', 1],
  ['["Oye, cuñao, ¿jugamos fútbol mañana en la tarde?","fredo","MFczlrjgpEos5t8Rwlto"],', '', 1],
  /* English sub-lines of the rewritten «cuñado» lines */
  ['"What\'s up, brother in law? Shall we go for a beer?"', '"What\'s up, brother? Shall we go for a beer?"', 1],
  ['"That\'s it, brother-in-law!"', '"That\'s it, brother!"', 1],
  ['"Nice, brother-in-law!"', '"Nice, brother!"', 1],
  ['"For sure, brother-in-law!"', '"For sure, brother!"', 1],
  ['"What? No, brother-in-law."', '"What? No, brother."', 1],
  ['"Tachi vive cerca de la Torre del Reloj.","Tachi lives near the Clock Tower.","¿Tachi vive cerca de la Torre del Reloj?",["¿Tachi viva cerca de la Torre del Reloj?","¿Tachi vives cerca de la Torre del Reloj?"]',
   '"Tachi vive en la Florida.","Tachi lives in Florida.","¿Tachi vive en la Florida?",["¿Tachi viva en la Florida?","¿Tachi vives en la Florida?"]', 1],
  ['"What\'s up, brother in law? All good?"', '"What\'s up, brother? All good?"', 1],
  ['"Hey, brother in law! Want to play soccer?"', '"Hey, brother! Want to play soccer?"', 1],
  ['"honey (son/daughter)"', '"son / daughter (warm)"', 1],
  /* 2. civilian hero outside chapter 11 */
  ['"hook":"Share your story in Spanish: deployment, prayer, Liturgy with Emily.","pts":["Durante el despliegue, aprendí a confiar en Dios."',
   '"hook":"Share your story in Spanish: hard times, prayer, Liturgy with Emily.","pts":["En los momentos difíciles, aprendí a confiar en Dios."', 1],
  ['"t":"You want to tell Emily you missed her while deployed."', '"t":"You want to tell Emily you missed her while you were away."', 1],
  ['"w":"Preterite for the finished deployment, imperfect for the daily habit.', '"w":"Preterite for the finished trip, imperfect for the daily habit.', 1],
  /* 5. fx129f: Baye's home is not pinned */
  ['sub:"El papá de Emily · libanés, vive en el Líbano",subEn:"Emily\'s dad · Lebanese, lives in Lebanon"', 'sub:"El papá de Emily · libanés",subEn:"Emily\'s dad · Lebanese"', 1],
  ['["tari","Ahora él está en el Líbano y lo extraño mucho.","Now he\'s in Lebanon and I miss him a lot."]', '["tari","Ahora él está lejos y lo extraño mucho.","Now he\'s far away and I miss him a lot."]', 1],
  /* 6. HP soak layers (fx164a): a w128 Campaña item in a battle costs HP on a miss and pays nothing on the spot (XP and pesos come from
        endBattle on a won fight); the «Juicioso» crew member no longer refunds HP: after a miss he tells you why, in one line */
  ['if(!ok){b.combo=pre.combo;b.od=pre.od;if(st.hp<pre.hp)st.hp=pre.hp;b.wrong=pre.wrong;', 'if(!ok){   /* fx164b: a miss costs HP like everywhere else */', 1],
  ['const cash=(b.mode==="wild"?4:3)*(b.golden?3:1);try{gainXP(MISS_XP)}catch(_){}try{gainCash(cash)}catch(_){}b.xp=(b.xp||0)+MISS_XP;b.cash=(b.cash||0)+cash;q._w128xp=MISS_XP;', '', 1],
  ['juicioso:{ic:"🧐",es:"Juicioso",en:"Responsible",fx:"refund",amt:[1,2,4],d:a=>[`Si fallas, te devuelve ${a} de vida y te cuida la plata`,`When you miss, gives back ${a} HP and guards your pesos`]},',
   'juicioso:{ic:"🧐",es:"Juicioso",en:"Responsible",fx:"hint",amt:[1,1,1],d:a=>[`Si fallas, te dice en una línea por qué y te cuida la plata`,`When you miss, tells you why in one line and guards your pesos`]},', 1],
  ['const fx={combo:0,refund:0,cash:0,heal:0,xp:0,conf:0,guard:false};', 'const fx={combo:0,refund:0,hint:0,cash:0,heal:0,xp:0,conf:0,guard:false};', 1],
  ['if(fx.refund&&st.hp<pre.hp&&st.hp>0){const back=Math.min(pre.hp-st.hp,fx.refund);st.hp+=back;b.p129ref=(b.p129ref||0)+back;p129save()}',
   'if(fx.hint){try{const q=b.queue&&b.queue[b.i],w=q&&q.it&&q.it.why;if(w&&typeof toast==="function")toast("🧐 "+p129mName(m)+": "+String(w).slice(0,140))}catch(_){}}', 1],
  /* 3. 19B checklist */
  ['Greet everyone: Mucho gusto, señor / señora<br>', 'Greet everyone: Mucho gusto, señor / señora (Rina: «señorita Rina»)<br>', 1],
];
/* word-map sentences with highlight spans [[start,len,"K"],...]: rewrite the sentence and move each span to the same word */
const SENT = [
  ['Cuando estaba desplegado, yo llamaba a Emily todas las noches.', 'Cuando estaba de viaje, yo llamaba a Emily todas las noches.'],
  ['Durante el despliegue siempre hacía mucho calor.', 'Durante el viaje siempre hacía mucho calor.'],
  ['Yo arreglaba un ticket cuando el sargento me llamó.', 'Yo revisaba un ticket cuando mi jefe me llamó.', { arreglaba: 'revisaba' }],   /* advisor: «arreglar un ticket» reads as fixing the ticket itself */
  ['Durante el despliegue, yo oraba todas las noches aunque no había sacerdote.', 'Durante el viaje, yo oraba todas las noches aunque no había iglesia cerca.'],
];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx164b: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 80));
  return s.split(a).join(b);
}
function sent(s, a, b, wm) {
  const re = new RegExp('"' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '",(\\[\\[[^\\]]*\\](?:,\\[[^\\]]*\\])*\\])', 'g');
  let n = 0;
  s = s.replace(re, (m, sp) => { n++; const S = JSON.parse(sp); let from = 0;
    const out = S.map(([i, l, k]) => { let w = a.substr(i, l); if (wm && wm[w]) { w = wm[w]; l = w.length } let j = b.indexOf(w, from); if (j < 0) j = b.indexOf(w); if (j < 0) throw new Error('fx164b: span word «' + w + '» lost in «' + b + '»'); from = j + l; return [j, l, k] });
    return JSON.stringify(b) + ',' + JSON.stringify(out) });
  if (n !== 1) throw new Error('fx164b: sentence with spans matched ' + n + 'x (want 1): ' + a);
  return s;
}
/* «cuñao» → «hermano» in text; audio-map keys, voice-id rows and the picture word map keep the old key (their audio says «cuñao»),
   so the changed lines simply have no clip. Returns [html, count]. */
function hermano(s) {
  let n = 0;
  const out = s.replace(/[Cc]uñao/g, (m, i) => {
    const end = s.indexOf('"', i); const tail = end > 0 ? s.slice(end, end + 40) : '';
    if (/^":\["[A-Za-z0-9_]+\.mp3"/.test(tail) || /^",\s*"(fredo|tari)",\s*"/.test(tail) || /^":\[\d/.test(tail)) return m;
    n++; return m[0] === 'C' ? 'Hermano' : 'hermano' });
  return [out, n];
}
/* Tari's «cuñado» lines to the player → «hermano» (the 19A vocabulary lesson keeps the word «cuñado»). Every quoted copy of the line is
   rewritten except its audio-map key (that clip says «cuñado»; fx164b_rt.js also deletes the key at load). [old, new, copies] */
const CUNADO = [
  ['¿Qué más, cuñado? ¿Vamos por una cerveza?', '¿Qué más, hermano? ¿Vamos por una cerveza?', 2],   /* fx93 reply map + Tari's talk tree */
  ['Oye, cuñado, tu español ya suena costeño. ¡Bacano!', 'Oye, hermano, tu español ya suena costeño. ¡Bacano!', 1],
  ['Trabajo en ciberseguridad, cuñado. Si algún día te hackean, me llamas.', 'Trabajo en ciberseguridad, hermano. Si algún día te hackean, me llamas.', 1],
  ['Cuñado, ¿qué haces exactamente en la Fuerza Aérea?', 'Hermano, ¿qué haces exactamente en la Fuerza Aérea?', 1],
  ['Cuñado, tú y yo tenemos algo en común: servimos a nuestros países y queremos a la misma persona, mi hermana. Cuenta conmigo siempre.',
   'Hermano, tú y yo tenemos algo en común: servimos a nuestros países y queremos a la misma persona, mi hermana. Cuenta conmigo siempre.', 1],
  /* road72 barks in Tari's voice (TZ72.BARK.L) */
  ['¡Eso, cuñado!', '¡Eso, hermano!', 1], ['¡Bien, cuñado!', '¡Bien, hermano!', 1], ['¡De una, cuñado!', '¡De una, hermano!', 1], ['¿Qué? No, cuñado.', '¿Qué? No, hermano.', 1],
];
function cunado(s) {
  for (const [a, b, n] of CUNADO) {
    const q = '"' + a + '"'; let k = 0, keys = 0;
    const parts = s.split(q); let out = parts[0];
    for (let i = 1; i < parts.length; i++) {
      if (/^:\s*\["[A-Za-z0-9_]+\.mp3"/.test(parts[i])) { keys++; out += q + parts[i] } else { k++; out += '"' + b + '"' + parts[i] } }
    s = out;
    if (k !== n) throw new Error('fx164b: «' + a + '» matched ' + k + 'x outside the audio map (want ' + n + ')');
    if (keys !== 1) throw new Error('fx164b: «' + a + '» audio-map key matched ' + keys + 'x (want 1)');
  }
  return s;
}
/* «honey» → «son» in an English line paired with a «mijo» line just before it ([es,en], {es:..,en:..}, say/sayEn). Returns [html, count]. */
function son(s) {
  let n = 0;
  const out = s.replace(/\b[Hh]oney\b/g, (m, i) => {
    const j = s.lastIndexOf('"', i); if (j < 0 || i - j > 220) return m;
    const sep = s.slice(Math.max(0, j - 14), j + 1).match(/"\s*,\s*(?:"?(?:en|sayEn)"?\s*:\s*)?"$/); if (!sep) return m;
    const pe = j - sep[0].length + 1; const ps = s.lastIndexOf('"', pe - 1); if (ps < 0 || pe - ps > 260) return m;
    const prev = s.slice(ps + 1, pe); if (!/\b[Mm]ijo\b/.test(prev)) return m;
    n++; return m[0] === 'H' ? 'Son' : 'son' });
  return [out, n];
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx164b: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx164b: runtime contains a closing script tag');
  if (/\u{1F399}/u.test(rt + CSS)) throw new Error('fx164b: never write the old mic glyph');
  new Function(rt);
  if (s.includes('<style id="fx164b">') || s.includes(MARK)) throw new Error('fx164b already applied');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  for (const [a, b, wm] of SENT) s = sent(s, a, b, wm);
  s = cunado(s);
  let k; [s, k] = hermano(s); if (k < 30) throw new Error('fx164b: only ' + k + ' «cuñao» lines found');
  patch.counts = { hermano: k };
  /* advisor: «Quiubo» sounds Bogotá / Medellín; a costeño says «¡Ajá, hermano!» */
  { const q = s.split('¡Quiubo, hermano! Bienvenido al combo.').length - 1; if (q < 1) throw new Error('fx164b: Quiubo line not found'); s = s.split('¡Quiubo, hermano! Bienvenido al combo.').join('¡Ajá, hermano! Bienvenido al combo.'); patch.counts.ajaHermano = q }
  [s, k] = son(s); if (k < 20) throw new Error('fx164b: only ' + k + ' «mijo / honey» lines found');
  patch.counts.son = k;
  s = s.split('bro-in-law').join('bro');
  /* «mis suegros» shows Rina and Baye as one home, and «suegra» is premature like «cuñao»: the stay line names Emily's family instead
     (audio-map keys keep the old text, so these lines lose their clip) */
  { let q = 0; s = s.replace(/(En la casa|Por la casa|En el casa) de (mis suegros|mi suegra), (en|a) Manga\./g, (m, a, b, c, i) => {
      if (/^":\["[A-Za-z0-9_]+\.mp3"/.test(s.slice(i + m.length, i + m.length + 30))) return m; q++; return a + ' de la familia de mi novia, ' + c + ' Manga.' });
    if (q !== 7) throw new Error('fx164b: stay-in-Manga lines matched ' + q + 'x (want 7)');
    s = rep(s, '"At my mother-in-law\'s house, in Manga."', '"At my girlfriend\'s family\'s house, in Manga."', 1); patch.counts.manga = q }
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx164b: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx164b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, EDITS, SENT, CUNADO, cunado, hermano, son };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx164b already applied');
  if (!s.includes('<meta name="fx163b"')) throw new Error('fx164b: run after fx163b');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx164b_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx164b ok', JSON.stringify(patch.counts));
}
