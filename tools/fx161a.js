/* fx161a (s147, Dre agent A: the Friends page, the other Conversación scenarios, the shared scene question screen, the stop card, the exam's B).
   1. Friends page (talk to Baye or a neighbour): Spanish first with small English sub-lines (en154) and civilian Cartagena.
      a. Each neighbour says one Spanish line with its English under it (runtime table HZfrl161a). Baye's «Bosses guard every building…» is gone.
      b. «Amistad 1/10 · +1 por pasar a saludar hoy», «Invítale un tinto», «Se lleva bien con / Se lleva mal con», «Con 4 ♥, Baye te va a
         contar algo serio», favor texts, reward rows («Faltan 3», «¡Listo!»), gift and reward toasts.
      c. Gifts are things you give a neighbour: tinto, arepa, Pista, Truco. Capture nets, Master nets, «Llamar a Xolo» and the old pass are no
         longer offered as gifts; the six neighbours whose favourite was one of those now love a tinto or an arepa (runtime).
      d. The 8-heart reward is 2 arepas and 2 regalos (it was «A Master net and 2 care packages»).
      e. Empty hearts were drawn as red emoji (10 red hearts at 1/10): they are grey now.
      f. Neighbour roles are Spanish first («Vecina · Neighbor», «Taxista · Taxi driver»…; military names kept, open user decision).
   2. The six other Conversación scenarios (s1-s7): intros and endings Spanish first («… · English»), the same pattern as s0 (runtime table).
   3. Shared scene question screen (startScene: Rina's call, family scenes, bosses, the taxi) and the chat screen: «¿Qué le contestas?» with the
      English inline, «1 de 3»; the scene picture hides at Large / Larger text so Rina's call fits (867 / 805 px before); the scene end lines
      («You got through it…», «¡Perfecto! You'd handle…») are Spanish first.
   4. «Buen lugar para parar» card: it had no pad focus at all in pad mode (the map layer drops focus; A and the D-pad did nothing, and the top-bar
      ring could land on «Guardar y parar»). The runtime gives it its own pad ring: it starts on «Seguir jugando», the D-pad moves, A picks,
      B keeps playing, and A never talks to a neighbour behind the card. «Terminaste: El kiosco de la playa» now names the encounter
      you played: «El kiosco de arepas».
   5. Exam: B (Salir) in the middle of the exam asks first: «¿Salir del examen?» with «Seguir con el examen» focused (B again stays).
   Exact-string anchors (each must match exactly once unless a count is given). Refuses to apply twice. Exports patch(s, rt) for the test. Run after fx160b. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx161a" content="applied">';
const B = 'html body:not(#z161a)';
const BL = 'html body:is(.ts1,.ts2):not(#z161a)';
const CSS = `<style id="fx161a">
${B} #view .fr160a span[style*="color:var(--line)"]{filter:grayscale(1);opacity:.35}
${B} #view .fr161q{margin:0}
${BL} #view .fr160aL .win .ln76{display:none!important}
${B} #view .fr161q .en154{font-style:normal}
${BL} #view > .stack:has(.opt[data-sk], #scn) > .scene-art{display:none!important}
${BL} #view > .stack:has(.opt[data-ch]) > .scene-art{display:none!important}
${B} #view .q161a{display:inline!important;margin-left:6px}
${B} #stop114 .in114 button.f161a{outline:3px solid #e9b23c!important;outline-offset:2px;box-shadow:0 0 0 6px rgba(233,178,60,.25)!important}
${B} #view .exq161a .btn{min-height:56px}
</style>`;

const SIT161a={
    s1:["Necesitas mangos para la señorita Rina. Consigue un buen precio y deja contenta a la vendedora.","You need mangos for Rina. Get a fair price and leave the vendor smiling.",
      ["Pagaste el precio completo y la vendedora casi ni te miró. La próxima vez, primero la cortesía.","You paid full price and the vendor barely looked at you. Politeness first next time."],
      ["Un trato justo. La vendedora te sonrió. ¡Nada mal!","Fair deal. The vendor nodded. Not bad at all."],
      ["Dos kilos con descuento, y la vendedora te dijo «mi rey». La señorita Rina va a estar orgullosa.","Two kilos at a discount, and the vendor called you «mi rey». Rina will be proud."]],
    s3:["Se fue la luz en la casa de la familia, de noche. Ayuda y mantén el buen ánimo.","A blackout hits the family house at night. Help out and keep the mood up.",
      ["Te fuiste a dormir temprano. Los demás echaron cuentos sin ti.","You went to bed early. Everyone else told stories without you."],
      ["Ayudaste y te quedaste un rato. Una noche tranquila y bonita.","You helped and hung out a while. A quiet, nice night."],
      ["Velas, sillas en la terraza y cuentos hasta que volvió la luz. ¡El mejor apagón!","Candles, chairs on the terrace, stories until the power came back. Best blackout ever."]],
    s2:["Le diste al taxista el barrio equivocado. Está bravo y metido en un trancón. Arréglalo.","You gave the driver the wrong neighborhood. He's annoyed and stuck in traffic. Turn it around.",
      ["Llegaste, pero el viaje fue tenso y te cobró de más.","You arrived, but the ride was tense and he charged extra."],
      ["Llegaste sin problemas.","You got there with no drama."],
      ["Al final te estaba recomendando sus sitios favoritos para comer en Manga. «Qué pena con usted» hace milagros.","By the end he was telling you his favorite places to eat in Manga. «Qué pena con usted» works wonders."]],
    s4:["Tienes fiebre desde anoche. Explica bien qué te pasa para que te puedan ayudar.","You've had a fever since last night. Explain what's wrong clearly enough to get real help.",
      ["Saliste sin indicaciones y con más dolor de cabeza. Donde el médico, los detalles importan.","You left with no instructions and a worse headache. Details matter at the doctor's."],
      ["Te mandaron los exámenes. Nada mal.","You got the exams ordered. Not bad."],
      ["El médico te explicó todo y hasta te dio su WhatsApp para preguntas. Si hablas claro, te atienden bien.","The doctor explained everything and even gave you his WhatsApp for questions. Clear Spanish gets clear care."]],
    s5:["En el edificio de Tía Tachi hay un problema de ruido. Propón una solución justa y que todos queden contentos.","Tachi's building has a noise problem. Propose a fair fix and keep everyone on board.",
      ["La reunión terminó a los gritos. Nada cambió.","The meeting ended in shouting. Nothing changed."],
      ["Se aprobó algo, más o menos.","A vote passed, more or less."],
      ["Tu propuesta ganó por goleada y el dueño del picó te invitó a la fiesta. Tía Tachi está muy orgullosa.","Your proposal won by a landslide, and the picó owner invited you to the party. Tachi is very proud."]],
    s6:["Baye quiere debatir sobre el turismo en la mesa. Llévale la contraria con respeto y sin perder el cariño.","Baye wants to debate tourism at the table. Disagree respectfully and keep the warmth.",
      ["La mesa se quedó callada. Muy directo para una sobremesa.","The table went quiet. Too blunt for a sobremesa."],
      ["Una charla educada. Baye asintió.","A polite chat. Baye nodded."],
      ["Baye se rio, te sirvió un tinto y dijo que discutes como un cartagenero de verdad.","Baye laughed, poured you a coffee and said you argue like a real cartagenero."]],
    s7:["Llevas una semana sin agua caliente. Llama, haz un reclamo firme pero educado y consigue una fecha.","No hot water for a week. Make a firm, polite complaint by phone and get a date.",
      ["Ni fecha ni técnico. Firme y educado funciona mejor que bravo.","No date, no technician. Firm and polite works better than angry."],
      ["Te prometieron algo, pero sin fecha.","You got a vague promise."],
      ["Jueves en la mañana, confirmado por escrito. «Le agradecería que…» da resultados.","Thursday morning, confirmed in writing. «Le agradecería que...» gets results."]]};
/* each Conversación intro / ending: «Español · English» (the English stays as the sub-line, like s0) */
/* English sub-lines that should follow the new Spanish (the anchor is the old English) */
const EN161a = { "Fair deal. The vendor nodded. Not bad at all.": "Fair deal. The vendor smiled. Not bad at all.", "You got the exams ordered. Not bad.": "They ordered some tests. Not bad." };
const SITED = [];
for (const k of Object.keys(SIT161a)) { const T = SIT161a[k];
  SITED.push(['intro:"' + T[1] + '"', 'intro:"' + T[0] + ' · ' + T[1] + '"']);
  for (let i = 2; i < 5; i++) SITED.push(['["' + T[i][1] + '",', '["' + T[i][0] + ' · ' + (EN161a[T[i][1]] || T[i][1]) + '",']); }
const Q = '¿Qué le contestas?<span class="en154 q161a">What do you say?</span>';
const EDITS = [
  /* 1 Friends page */
  ['const gifts=["coffee","mre","intel","hook","wingman","pass","net","mnet"].filter(k=>st.items[k]>0);',
   'const gifts=["coffee","mre","intel","hook"].concat(["wingman","pass","net","mnet"].filter(k=>k===F.fav)).filter(k=>st.items[k]>0);'],
  ['${f.h>=10?"Best friends.":f.h+"/10 hearts"}${f.chatNew?" &middot; +1 for stopping by today":""}',
   '${f.h>=10?"¡Mejores amigos!":"Amistad: "+f.h+"/10"}${f.chatNew?" &middot; +1 por pasar a saludar hoy":""}<span class="en154">${f.h>=10?"Best friends":"Friendship "+f.h+"/10"}${f.chatNew?" · +1 for stopping by today":""}</span>'],
  ['<div class="small">“${esc(pick(n.lines))}”</div>',
   '${(window.HZfrl161a&&HZfrl161a(n))||`<div class="small">“${esc(pick(n.lines))}”</div>`}'],
  ['${f.treat===t?"Tinto run done today":"Buy them a tinto ($15, +1 heart)"}',
   '${f.treat===t?"Ya le invitaste el tinto hoy<span class=\'en154\'>Coffee done for today</span>":"Invítale un tinto ($15, +1 corazón)<span class=\'en154\'>Buy them a coffee</span>"}'],
  ['Your mochila is empty. La Tienda sells supplies.',
   'Tu mochila está vacía. En La Tienda venden tinto y arepas.<span class="en154">Your bag is empty. La Tienda sells coffee and arepas.</span>'],
  ['${MILES.map(([lv,txt])=>lrow(lv+" hearts",lv===6&&F.look&&LOOKS[F.look]?"Exclusive: "+LOOKS[F.look].n:txt,f.m.includes(lv)?`<span class="chip good">Earned</span>`:`<span class="chip">${lv-f.h} to go</span>`)).join("")}',
   '${MILES.map(([lv,txt])=>lrow(lv+" ♥",lv===6&&F.look&&LOOKS[F.look]?"Exclusivo de "+n.n.split(" ").pop()+": "+LOOKS[F.look].n:(window.HZmi161a?HZmi161a(lv,txt):txt),f.m.includes(lv)?`<span class="chip good">¡Listo!</span>`:`<span class="chip">${lv-f.h===1?"Falta 1":"Faltan "+(lv-f.h)}</span>`)).join("")}'],
  ['toast(n.n+(k===F.fav?" loves it!":" appreciates it.")+" +"+g+" heart"+(g===1?"":"s")+".")',
   'toast(n.n+(k===F.fav?": ¡le encanta!":": ¡gracias!")+" +"+g+(g===1?" corazón":" corazones")+" · "+(k===F.fav?"loves it":"thanks you"))'],
  ['if(lv===8){st.items.mnet++;careN(2)}setTimeout(()=>{toast((N?N.n:"Friend")+" "+lv+" hearts: "+(lv===6&&F.look&&LOOKS[F.look]?LOOKS[F.look].n+" added to your Locker":txt)+"!")',
   'if(lv===8){st.items.mre+=2;careN(2)}setTimeout(()=>{toast((N?N.n:"Amistad")+" · "+lv+" corazones: "+(lv===6&&F.look&&LOOKS[F.look]?LOOKS[F.look].n+" ya está en tu Casillero":(window.HZmi161a?HZmi161a(lv,txt):txt)))'],
  ['<b style="color:var(--good)">Close with:</b> ${T.a.length?T.a.map(npcName).map(esc).join(", "):"nobody in particular"}<br><b style="color:var(--bad)">Clashes with:</b> ${T.r.length?T.r.map(npcName).map(esc).join(", "):"nobody"}</div><div class="small muted">Helping ${esc(n.n.split(" ").pop())} warms their friends to you. Their rivals may get jealous.</div>',
   '<b style="color:var(--good)">Se lleva bien con:</b> ${T.a.length?T.a.map(npcName).map(esc).join(", "):"nadie en especial"}<br><b style="color:var(--bad)">Se lleva mal con:</b> ${T.r.length?T.r.map(npcName).map(esc).join(", "):"nadie"}</div><div class="small muted">Ayudar a ${esc(n.n.split(" ").pop())} te acerca a sus amigos, pero a sus rivales les pueden dar celos.<span class="en154">Helping ${esc(n.n.split(" ").pop())} warms their friends to you. Their rivals may get jealous.</span></div>'],
  ['<div class="small muted">At 4 hearts, ${esc(n.n.split(" ").pop())} will trust you with something serious.</div>',
   '<div class="small muted">Con 4 ♥, ${esc(n.n.split(" ").pop())} te va a contar algo serio.<span class="en154">At 4 hearts, ${esc(n.n.split(" ").pop())} will trust you with something serious.</span></div>'],
  ['${esc(n.n.split(" ").pop())} has something on their mind</button>',
   '${esc(n.n.split(" ").pop())} quiere contarte algo<span class="en154">Has something on their mind</span></button>'],
  ['<div class="lbl" style="color:var(--sky)">Favor today</div><div>“${esc(FT.t(n,F))}”</div>${fv.done?`<span class="chip good">Done. Thanks!</span>`',
   '<div class="lbl" style="color:var(--sky)">Favor de hoy · Today\'s favour</div><div>“${esc(FT.t(n,F))}”${FT.en161a?`<span class="en154">${esc(FT.en161a(n,F))}</span>`:""}</div>${fv.done?`<span class="chip good">¡Listo, gracias!</span>`'],
  ['${FT.prog?"Progress "+FT.prog(n,F):""}', '${FT.prog?"Llevas: "+FT.prog(n,F):""}'],
  ['Turn in: +2 hearts, $${st.rep.lead>=70?80:40}</button>', 'Entregar: +2 ♥, $${st.rep.lead>=70?80:40}<span class="en154">Turn it in</span></button>'],
  /* 2 Conversación s1-s7 */
  ...SITED,
  /* 3 scene question screen + chat screen */
  ['<div class="small">What do you say?</div>', '<div class="small">' + Q + '</div>', 2],
  ['${s.i+1} of ${s.rounds.length}</div><div class="q" lang="es">', '${s.i+1} de ${s.rounds.length}</div><div class="q" lang="es">'],
  ["' · '+(CH.i+1)+' of '+c.turns.length+'</div>'", "' · '+(CH.i+1)+' de '+c.turns.length+'</div>'"],
  ['"Perfect again. Practice makes it automatic."', '"¡Perfecto otra vez! Con práctica te sale solito. · Perfect again. Practice makes it automatic."'],
  ['"Good practice. The fixed phrases stick with repetition."', '"Buena práctica. Las frases fijas se aprenden a punta de repetirlas. · Good practice. Set phrases stick with repetition."'],
  ['"¡Perfecto! You\'d handle this for real."', '"¡Perfecto! Esto ya lo manejas de verdad. · You\'d handle this for real."'],
  ['"You got through it. Replay it from Menu, then Situaciones, until it\'s automatic."', '"¡Lo lograste! Repítela desde Menú › Situaciones hasta que te salga solita. · You got through it. Replay it from Menu › Situaciones until it\'s automatic."'],
  /* 4 stop card names the encounter you played */
  ['kiosco:"El kiosco de la playa",bazurto:"El mercado de Bazurto"', 'kiosco:"El kiosco de arepas",bazurto:"El mercado de Bazurto"'],
  /* 5 exam: B / Salir mid-exam asks first */
  ['function exWire(){const q=document.getElementById("exQuit");if(q)q.onclick=()=>{exStopAll();openScreen(renderMenu)}}',
   'function exWire(){const q=document.getElementById("exQuit");if(q)q.onclick=()=>{const lv=()=>{exStopAll();openScreen(renderMenu)};if(window.HZexq161a&&EX&&EX.started&&document.querySelector("#view [data-eo],#view #exPlay")&&HZexq161a(lv,()=>{exStopAll();examRender()}))return;lv()}}'],
];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx161a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx161a: runtime must not use chance');
  new Function(rt);
  if (s.includes('<style id="fx161a">')) throw new Error('fx161a already applied');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx161a: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx161a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx161a already applied');
  if (!s.includes('<style id="fx160b">') && !s.includes('<meta name="fx160b"')) throw new Error('fx161a: run after fx160b');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx161a_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx161a ok');
}
