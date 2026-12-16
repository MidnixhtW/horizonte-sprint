/* fx158b (s144 Dre agent B: battles, Las Tierras, Sin red, El Parche hub, El Director). A late step: run after fx157c (and after the other fx158 steps:
   part 8 swaps an emoji everywhere, so an anchor of a later step that contains 🎙 would miss).
   1. «¡Golpe!» strike bar was a default timer: it struck by itself after 4 sweeps (about 4.4 s) and a mistimed press did LESS damage
      («Golpe de refilón», x0.8) than waiting. Now it waits for the player (no auto strike, no chance roll) and any press is at least
      «¡Golpe!» (x1.1); gold still pays more (x1.5 / x2). Label: «Pulsa cuando quieras». The «Quick strikes» setting still skips the bar.
   2. Sin red: the red bar under «❤️ <jefe>» counted turns left, so it did not move when Dre answered right. It is the boss's
      health now: it drops with every right answer and is empty at the win line.
   3. Capture net window was English only: Spanish first with English sub-lines (hz-gl, follows the English setting).
   4. «Ya casi» lines: «Te falta 1» (was «Te faltan 1»); battle «Escoger compañero (1 atrapado)» (was «1 atrapados»).
   5. CSS: the COMBO chip (fixed, top right) stayed on every screen after a battle and covered the barrio HUD and Volver buttons:
      it shows in battles only. Método Parche module screens (Sin red, La suerte, Detective...) answer with the D-pad + A, but
      fx152play's face-button glyphs (A B X Y) showed on their options: B is Volver and X is «otra vez» there, so the glyphs lied.
      Those screens hide the key chip again (the p130 pad layer's own rule). La Pandilla: doubled LB / RB / B chips and a
      full-width «RB» bar inside the Barriodex button are gone (the pad overlay chips stay). Battle end screen fit classes.
   6. Runtime tools/fx158b_rt.js (end screen fit, partial pictures, hub shoulders, Doblaje lock reason).
   7. 🎙 (a studio microphone) suggested the game listens. There is no mic: Sombra, Dilo de memoria and Doblaje are said aloud
      to yourself. 🗣 (speaking head, has its own picture) replaces it; the two «escucha» drill cues get 🎧. The emoji picture
      map entry "🎙" is kept (so 🗣 keeps its own picture).
   Exact-string anchors (rep throws unless the anchor is found exactly once). Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/fx158b.js [page.html] */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx158b" content="applied">';
const B = 'html body:not(#z158b)';
const CSS = `<style id="fx158b">
${B}:not(:has(#view .arena)) .combo-badge{display:none!important}
html body[data-input=pad]:not(#z158b):not(#y158b):not(#x158b):not(#w158b) :is(#bc-root,#cpRoot,#sr122,#dt-root,#dj122,#gn123,#hk-root,.su123,#pcRoot) button .k:not(.p130keep){visibility:hidden!important}
${B} :is(#p129bk,#p129dex,.p129tabs) .p129pad{display:none!important}
${B} .z158nopic{display:none!important}
${B} #view>.stack:is(.z158e1,.z158e2,.z158e3){gap:8px!important}
${B} #view>.stack:is(.z158e1,.z158e2,.z158e3) :is(.z158L,.z158R){display:flex;flex-direction:column;gap:8px;min-width:0}
${B} #view>.stack:is(.z158e1,.z158e2,.z158e3) .win:not(.small){padding-top:8px!important;padding-bottom:8px!important}
${B} #view>.stack:is(.z158e1,.z158e2,.z158e3) #aar47{gap:3px!important}
${B} #view>.stack:is(.z158e1,.z158e2,.z158e3) table.br td{padding-top:3px!important;padding-bottom:3px!important}
${B} #view>.stack:is(.z158e2,.z158e3){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;column-gap:12px}
${B} #view>.stack:is(.z158e2,.z158e3)>*{grid-column:1/-1;min-width:0}
${B} #view>.stack:is(.z158e2,.z158e3)>.z158L{grid-column:1}
${B} #view>.stack:is(.z158e2,.z158e3)>.z158R{grid-column:2}
${B} #view>.stack.z158e3 .win.stack:has(.misslist){display:none!important}
${B} #view>.stack.z158e3 #aar47>div.stack>div.stack:nth-child(n+4){display:none}
${B} #view>.stack.z158e3 :is(.miss,li){line-height:1.2}
html body.ts2:not(#z158b) #view>.stack.z158e3 #aar47>div.stack>div.stack:nth-child(n+3){display:none}
/* end screen: earned stars were navy like empty ones; earned ones are gold */
${B} #view>.stack>div>span>svg.on{color:var(--gold)!important}
/* Las Tierras with a pad: the option chip read «1A», «2B»: the digit stays for the keyboard, the pad shows only the face button */
html body[data-input=pad]:not(#z158b):not(#y158b) #tz-root .opt[data-k]>.k{font-size:0!important}
html body[data-input=pad]:not(#z158b):not(#y158b) #tz-root .opt[data-k]>.k::after{font-size:13px!important;font-weight:800;line-height:1}
</style>`;
const PAIRS = [
  /* 1 strike bar */
  ['if(now-t0>period*4){done=true;strike(.3+Math.random()*.1);return}', ''],
  ['else if(d<=.3){mult=1.1;msg="¡Golpe!"}else{mult=.8;msg="Golpe de refilón."}', 'else{mult=1.1;msg="¡Golpe!"}'],
  ['¡Golpe! Toca cuando la barra llegue al dorado</div><span class="hz-gl" data-l96="1" style="text-align:center">Strike! Press when the bar hits gold</span>',
   '¡Golpe! Pulsa cuando quieras: en el dorado pega más</div><span class="hz-gl" data-l96="1" style="text-align:center">Strike! No rush, press any time: gold hits harder</span>'],
  /* boss end screen: Spanish first; «por 3 estrellas» only when the 3 stars are still to win (3 stars = no misses) */
  ['if(b.mode==="boss")return `<button class="btn gold wide" data-act="bld">Back to ${esc(curB?curB.n:"building")}</button><button class="btn wide" data-act="again">${b.foeHP<=0?"Pelear otra vez por 3 estrellas":"Revancha"}</button>`',
   'if(b.mode==="boss")return `<button class="btn gold wide" data-act="bld">Volver · ${esc(curB?curB.n:"el edificio")}<span class="hz-gl" data-l96="1">Back to ${esc(curB?curB.n:"building")}</span></button><button class="btn wide" data-act="again">${b.foeHP<=0?(b.wrong===0?"Pelear otra vez":"Pelear otra vez por 3 estrellas"):"Revancha"}<span class="hz-gl" data-l96="1">${b.foeHP<=0?(b.wrong===0?"Fight again":"Fight again for 3 stars"):"Rematch"}</span></button>`'],
  ['dropLine="SUPPLY DROP! A crate hit the ground: "+supplyDrop()+"."', 'dropLine="¡Cayó un paquete! · Supply drop: "+supplyDrop()+"."'],
  /* 2 Sin red boss bar */
  ['<div class="sr-hp"><i style="width:${n?100*left/n:0}%"></i></div>', '<div class="sr-hp"><i style="width:${n?Math.max(0,100-100*f.hits/need(n)):0}%"></i></div>'],
  /* 3 capture window */
  ['<div class="lbl">${master?"Master net":"Capture net"}</div>', '<div class="lbl">${master?"Red maestra":"Red de captura"}</div><span class="hz-gl" data-l96="1">${master?"Master net":"Capture net"}</span>'],
  ['>Throwing...</div>', '>Lanzando…</div>'],
  ['tt.innerHTML=`<span style="color:var(--gold)">Gotcha! ${esc(sp.n)}${first?" is new in your Dex!":" is now Lv "+dexLv(spi)}</span>`',
   'tt.innerHTML=`<span style="color:var(--gold)">¡Lo atrapaste! ${esc(sp.n)}${first?" ya está en tu Dex.":" sube a nivel "+dexLv(spi)+"."}</span><span class="hz-gl" data-l96="1">Gotcha! ${first?"New in your Dex.":"Now level "+dexLv(spi)+"."}</span>`'],
  ['<span style="color:var(--bad)">It broke free and ran off!</span>', '<span style="color:var(--bad)">¡Se soltó y salió corriendo!</span><span class="hz-gl" data-l96="1">It broke free and ran off.</span>'],
  ['Net Saver: you got your net back.', 'Salvarredes: recuperaste la red. · Net Saver: you got your net back.'],
  ['<b style="color:var(--gold)">Skill: ${esc(sk.n)}</b> ${esc(sk.d)}<br><span class="muted">Partner damage +${RAR[sp.r].atk*dexLv(spi)} per strike. Partners level up by winning battles with you.</span>',
   '<b style="color:var(--gold)">Habilidad: ${esc(sk.n)}</b> ${esc(sk.d)}<br><span>Tu compañero suma +${RAR[sp.r].atk*dexLv(spi)} de daño por golpe y sube de nivel cuando ganan juntos.</span><span class="hz-gl muted" data-l96="1">Partner damage +${RAR[sp.r].atk*dexLv(spi)} per strike. Partners level up by winning battles with you.</span>'],
  ['pb.textContent="Make it your partner"', 'pb.textContent="Que sea tu compañero · Make it your partner"'],
  /* a net thrown under the first-try mark always fails and the net is gone: worse outcome for a miss. Below the mark the button says so and stays off */
  ['<button class="btn ${st.items.net?"gold":""} wide" data-act="cap" ${st.items.net?"":"disabled"}>${st.items.net?"Lanzar una red (x"+st.items.net+")":"No te quedan redes. La Tienda las vende"}</button>',
   '${(window.HZcapAcc?HZcapAcc(b):0)>=(window.HZcapNeed?HZcapNeed(b):.75)?`<button class="btn ${st.items.net?"gold":""} wide" data-act="cap" ${st.items.net?"":"disabled"}>${st.items.net?"Lanzar una red (x"+st.items.net+")":"No te quedan redes. La Tienda las vende"}</button>`:`<button class="btn wide" data-act="cap" disabled>Esta vez la red no alcanza: se soltaría. Tus redes quedan guardadas.<span class="hz-gl" data-l96="1">Not enough first-try answers this time, so your nets stay in your bag.</span></button>`}'],
  /* 4 grammar */
  ['m=>"Te faltan "+m[1]+" para el mandado del día', 'm=>(m[1]==="1"?"Te falta ":"Te faltan ")+m[1]+" para el mandado del día'],
  ['m=>"Te faltan "+m[1]+" respuestas para marcar', 'm=>(m[1]==="1"?"Te falta 1 respuesta para marcar":"Te faltan "+m[1]+" respuestas para marcar")+"'],
  ['m=>"Te faltan "+m[1]+" para la recompensa', 'm=>(m[1]==="1"?"Te falta ":"Te faltan ")+m[1]+" para la recompensa'],
  ['(${Object.keys(st.dex).length} atrapados)', '(${Object.keys(st.dex).length} ${Object.keys(st.dex).length===1?"atrapado":"atrapados"})'],
  /* 7 listening cues: headphones, not a microphone */
  ['pre:"🎙️ "+esc(who)', 'pre:"🎧 "+esc(who)'],
  ['pre:"🎙️ Escucha la idea general', 'pre:"🎧 Escucha la idea general']
];
/* 8: boss conversations (BOSSCV, also the «¡Te ataca!» parry rounds): in 22 of 64 rounds the right reply was the only long one and the
   only one with its last words (e.g. «Le dije: ¿Quieres bailar conmigo?» against three short «...¿Quieres bailar?»), so the odd one out
   won without any Spanish. The wrong replies keep their one mistake and now run the same length; two spelling-only traps you cannot
   hear (dijé, canciónes) became audible ones. Each entry: [right reply, [[old wrong, new wrong, new hint?], ...]]. */
const DATA = [
  ['Mucho gusto, señorita Rina. Soy el novio de Emily.', [['Gusto mucho, señorita Rina.', 'Gusto mucho, señorita Rina. Soy el novio de Emily.'], ['Me llamo es novio de Emily.', 'Mucho gusto, señorita Rina. Me llamo es novio de Emily.'], ['Hola, Rina, ¿qué más?', 'Hola, Rina, ¿qué más? Soy el novio de Emily.']]],
  ['Un tinto, por favor. Gracias.', [['Dame tinto.', 'Dame un tinto ya. Gracias.'], ['Sí.', 'Sí, por favor. Gracias.'], ['Un tinto, de nada.', 'Un tinto, por favor. De nada.']]],
  ['Trabajo con computadores y ayudo a la gente.', [['Trabaja con computadores.', 'Trabaja con computadores y ayuda a la gente.'], ['Trabajar con computadores.', 'Trabajar con computadores y ayudar a la gente.'], ['Hago trabajo computadores.', 'Hago trabajo computadores y ayudo la gente.']]],
  ['No juego mucho, pero corro todos los días.', [['No jugo mucho.', 'No jugo mucho, pero corro todos los días.'], ['No juega mucho.', 'No juega mucho, pero corre todos los días.'], ['No jugando mucho.', 'No jugando mucho, pero corriendo todos los días.']]],
  ['Como huevos y tomo café.', [['Comí huevos.', 'Comí huevos y tomé café.'], ['Come huevos.', 'Come huevos y toma café.'], ['Yo comer huevos.', 'Yo comer huevos y tomar café.']]],
  ['Estoy muy bien, gracias. ¿Y usted?', [['Soy muy bien.', 'Soy muy bien, gracias. ¿Y usted?'], ['Estoy muy bueno.', 'Estoy muy bueno, gracias. ¿Y usted?'], ['Está muy bien.', 'Está muy bien, gracias. ¿Y usted?']]],
  ['Está en la cocina con su mamá.', [['Es en la cocina.', 'Es en la cocina con su mamá.'], ['Hay en la cocina.', 'Hay en la cocina con su mamá.'], ['Estoy en la cocina.', 'Estoy en la cocina con su mamá.']]],
  ['Sí, comí arepas con queso.', [['Sí, comé arepas.', 'Sí, comé arepas con queso.'], ['Sí, como arepas.', 'Sí, como arepas con queso.'], ['Sí, comió arepas.', 'Sí, comió arepas con queso.']]],
  ['La conocí en una fiesta de unos amigos.', [['La conocía en una fiesta.', 'La conocía en una fiesta de unos amigos.'], ['Le conocí en una fiesta.', 'Le conocí en una fiesta de unos amigos.'], ['La conozco en una fiesta.', 'La conozco en una fiesta de unos amigos.']]],
  ['Le dije: «¿Quieres bailar conmigo?»', [['Le decía: «¿Quieres bailar?»', 'Le decía: «¿Quieres bailar conmigo?»'], ['La dije: «¿Quieres bailar?»', 'La dije: «¿Quieres bailar conmigo?»'], ['Le dijé: «¿Quieres bailar?»', 'Le digo: «¿Quieres bailar conmigo?»', 'It already happened: «le dije».']]],
  ['Mañana vamos a ir a la playa con Fredo.', [['Mañana vamos ir a la playa.', 'Mañana vamos ir a la playa con Fredo.'], ['Mañana fuimos a la playa.', 'Mañana fuimos a la playa con Fredo.'], ['Mañana van a ir a la playa.', 'Mañana van a ir a la playa con Fredo.']]],
  ['Volveremos en diciembre, si Dios quiere.', [['Volviremos en diciembre.', 'Volviremos en diciembre, si Dios quiere.'], ['Volveríamos en diciembre.', 'Volveríamos en diciembre, si Dios quiere.'], ['Volvimos en diciembre.', 'Volvimos en diciembre, si Dios quiere.']]],
  ['¡Qué bueno! Ojalá que haga buen tiempo.', [['Ojalá que hace buen tiempo.', '¡Qué bueno! Ojalá que hace buen tiempo.'], ['Ojalá que hará buen tiempo.', '¡Qué bueno! Ojalá que hará buen tiempo.'], ['Ojalá hacer buen tiempo.', '¡Qué bueno! Ojalá hacer buen tiempo.']]],
  ['Te recomiendo que hagas el arroz con coco de tu mamá.', [['Te recomiendo que haces el arroz.', 'Te recomiendo que haces el arroz con coco de tu mamá.'], ['Te recomiendo que harás el arroz.', 'Te recomiendo que harás el arroz con coco de tu mamá.'], ['Te recomiendo hacer que el arroz.', 'Te recomiendo hacer que el arroz con coco de tu mamá.']]],
  ['Yo tampoco creo que llegue. Siempre llega tarde.', [['Yo tampoco creo que llega.', 'Yo tampoco creo que llega. Siempre llega tarde.'], ['Yo tampoco creo que llegará.', 'Yo tampoco creo que llegará. Siempre llega tarde.'], ['Yo también creo que llegue.', 'Yo también creo que llegue. Siempre llega tarde.']]],
  ['Sí, las compré esta mañana.', [['Sí, les compré.', 'Sí, les compré esta mañana.'], ['Sí, los compré.', 'Sí, los compré esta mañana.'], ['Sí, compré las.', 'Sí, compré las esta mañana.']]],
  ['Sí, el sábado a las siete estoy aquí.', [['Sí, en el sábado a las siete.', 'Sí, en el sábado a las siete estoy aquí.'], ['Sí, el sábado a la siete.', 'Sí, el sábado a la siete estoy aquí.'], ['Sí, los sábados a las siete.', 'Sí, los sábados a las siete estoy aquí.']]],
  ['Hago canciones con ritmos tranquilos.', [['Hace canciones.', 'Hace canciones con ritmos tranquilos.'], ['Hago canciónes.', 'Hago canción con ritmos tranquilos.', 'More than one: «canciones».'], ['Hacía canciones mañana.', 'Hacía canciones mañana con ritmos tranquilos.']]],
  ['Me siento libre y feliz.', [['Me sento libre.', 'Me sento libre y feliz.'], ['Siento me libre.', 'Siento me libre y feliz.'], ['Me siento libres.', 'Me siento libres y felices.']]],
  ['Primero desayuné, luego trabajé y al final fui a correr.', [['Primero desayuno, luego trabajé y fui a correr.', 'Primero desayuno, luego trabajé y al final fui a correr.'], ['Primero desayuné, primero trabajé, primero corrí.', 'Primero desayuné, primero trabajé y primero al final corrí.'], ['Desayuné trabajé fui correr.', 'Desayuné trabajé al final fui correr.']]],
  ['Porque estaba cansado, pero quería despejarme.', [['Por qué estaba cansado.', 'Por qué estaba cansado, pero quería despejarme.'], ['Porque estuve cansado, pero quise.', 'Porque estuve cansado, pero quise despejarme.'], ['Porque cansado.', 'Porque cansado, pero querer despejarme.']]],
  ['Bueno, la verdad es que lo podemos pensar con calma.', [['Bueno, la verdad es que lo podemos pensamos.', 'Bueno, la verdad es que lo podemos pensamos con calma.'], ['Bueno, la mentira es que lo podemos pensar.', 'Bueno, la mentira es que lo podemos pensar con calma.'], ['Bueno, la verdad es lo podemos pensar.', 'Bueno, la verdad es lo podemos pensar con calma.']]]
];
function data158b(s) {
  for (const [ok, ds] of DATA) {
    const a = '"' + ok + '",[[', n = s.split(a).length - 1; if (n !== 1) throw new Error('fx158b: round found ' + n + ' times: ' + ok);
    const i = s.indexOf(a), j = s.indexOf(']],', i); if (j < 0) throw new Error('fx158b: round end: ' + ok);
    let seg = s.slice(i, j + 3);
    for (const [o, w, h] of ds) {
      const k = '["' + o + '","'; if (seg.split(k).length !== 2) throw new Error('fx158b: wrong reply not found once: ' + o);
      if (h) { const p = seg.indexOf(k) + k.length, q = seg.indexOf('"]', p); seg = seg.slice(0, p) + h + seg.slice(q); }
      seg = seg.replace(k, () => '["' + w + '","');
    }
    s = s.slice(0, i) + seg + s.slice(j + 3);
  }
  return s;
}
function rep(s, a, b) { const n = s.split(a).length - 1; if (n !== 1) throw new Error('fx158b: anchor found ' + n + ' times: ' + a.slice(0, 70)); return s.replace(a, () => b); }
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx158b: runtime must not use chance');
  new Function(rt);
  for (const [a, b] of PAIRS) s = rep(s, a, b);
  s = data158b(s);
  /* 7: every other 🎙 (with or without U+FE0F) becomes 🗣, except the emoji picture map key */
  const KEY = '"🎙":[0,36]', HOLD = '"\u0000z158bmic\u0000":[0,36]';
  s = rep(s, KEY, HOLD);
  s = s.split('🎙️').join('🗣').split('🎙').join('🗣');
  s = rep(s, HOLD, KEY);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx158b: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx158b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s;
}
module.exports = { patch, CSS, PAIRS, DATA };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx158b already applied');
  if (!s.includes('<meta name="fx157b"')) throw new Error('fx158b: run after fx157b');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx158b_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx158b ok');
}
