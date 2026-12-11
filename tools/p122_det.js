/* ---------- p122 Método Parche: 🔍 Detective de patrones (id "det", prefix "dt:") ----------
   Spot a pattern across three real voiced lines, predict a fourth, and the rule is the reward.
   Case files are built at load from VMAP keys with regex families; a family needs >= 4 voiced
   lines and one authored prediction target, or it is dropped. Cases unlock in order; solved
   cases come back on later days as one-question "re-open the case" checks (kind "cold"). */
(function(){
"use strict";
/* s130 Deck pad layer: the same block sits in every Método Parche module and the first one loaded installs it.
   With a controller (body[data-input=pad]) glyph chips (.p130g) and pad hints (.p130pd) show, keyboard letters (.k) and
   keyboard hints (.p130kb) hide, and X / Y / LB / RB press the visible [data-padx] / [data-pady] / [data-padlb] / [data-padrb]
   control of the open module screen (via the shared pad router hook HZsc77). A and B stay the router's: press / back.
   A visible [data-nopadx] leaves X to the router (La Campaña: X = «🧭 Vamos (X)» through HZx). */
(function(){try{if(window.HZp130pad)return;window.HZp130pad=1;
 const R="#bc-root,#cpRoot,#sr122,#dt-root,#dj122,#gn123,#hk-root,.su123,#pcRoot";
 try{const s=document.createElement("style");s.id="p130css";
  s.textContent=`.p130g,.p130pd{display:none}body[data-input=pad] .p130g{display:inline-flex;margin-left:.4em}body[data-input=pad] .p130pd{display:inline}body[data-input=pad] .p130kb{display:none}
body[data-input=pad] :is(${R}) .k:not(.p130keep){display:none}
body[data-input=pad] :is(${R}) .btn.sm{min-width:44px;min-height:44px}`;document.head.appendChild(s)}catch(_){}
 const prev=window.HZsc77,MAP=[[2,"padx"],[3,"pady"],[4,"padlb"],[5,"padrb"]];
 window.HZsc77=function(down,fe,setFocus){if(prev&&prev.apply(this,arguments))return true;
  try{const v=document.getElementById("view");if(!v||v.hidden||!v.querySelector(R))return false;
   const sh=e=>e&&!e.disabled&&e.getClientRects().length;
   for(const [i,k] of MAP){if(!down(i))continue;if(k==="padx"&&sh(v.querySelector("[data-nopadx]")))continue;const b=[...v.querySelectorAll("[data-"+k+"]")].find(sh);if(b){b.click();return true}}}catch(_){}
  return false}}catch(_){}})();
const DT_GL={ /* English gists for clue lines (shown small, under the Spanish) */
"¿Me regala un tinto, por favor?":"Can I get a coffee, please?",
"Buenas. ¿Me regala un tinto, por favor?":"Morning. Can I get a coffee, please?",
"Disculpe, ¿me trae la cuenta, por favor?":"Excuse me, can you bring the check, please?",
"¡Qué bien! ¿Me vende una mojarra para el almuerzo?":"Great! Will you sell me a fish for lunch?",
"Buenas tardes, padre. ¿Me da la bendición?":"Good afternoon, Father. Will you give me your blessing?",
"Sí, abuna. Mucho gusto. ¿Me da su bendición?":"Yes, abuna. Nice to meet you. Your blessing?",
"Qué pena, no le entendí. ¿Me repite más despacio?":"Sorry, I didn't get that. Can you say it slower?",
"Qué pena con usted, señor, me equivoqué. ¿Me lleva a Manga? Le pago la diferencia.":"So sorry, sir, my mistake. Take me to Manga? I'll pay the difference.",
"A la una. ¿Me hace un favor? Dígale a Emily que me llame.":"At one. Do me a favor? Tell Emily to call me.",
"¡Buenas! ¿Qué le provoca?":"Hi! What are you in the mood for?",
"¿Y qué les provoca?":"And what would you two like?",
"¡Tinto, tinto! ¿Le provoca un tintico, mi amor?":"Coffee, coffee! Fancy a little coffee, dear?",
"Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?":"I'll take you fishing in Bocachica anytime. Feel like it?",
"Nos provocan dos limonadas de coco bien frías.":"We're craving two ice-cold coconut lemonades.",
"¡Claro que me provoca! Avíseme cuando vaya y me apunto.":"Of course I'm up for it! Tell me when you go and I'm in.",
"Sí, ¿dónde queda la playa?":"Yes, where's the beach?",
"Sí, ¿dónde queda la Plaza de Santo Domingo?":"Yes, where's Santo Domingo Square?",
"¿Seguro? Si busca la plaza, Santo Domingo queda cerquita.":"Sure? If it's the square you want, Santo Domingo is close by.",
"¿La playa? No, usted busca la plaza, ¿cierto? Santo Domingo queda cerquita.":"The beach? No, you want the square, right? Santo Domingo is close by.",
"Listo, aquí tiene. ¿Y dónde queda el baño?":"OK, here you go. And where's the bathroom?",
"Uy, qué pena, se me olvidó la plata.":"Oops, so sorry, I forgot my money.",
"Perdón, ¿me lo repites más despacio?":"Sorry, can you say it again slower?",
"¿Perdón? No entendí.":"Sorry? I didn't get it.",
"Disculpe, ¿cómo dice?":"Excuse me, what did you say?",
"Ají, picantico, mire. ¿Le pongo poquito?":"Chili sauce, a bit spicy, look. Want a little?",
"¡Arepa de huevo calientica! ¿Cuántas le doy?":"Egg arepa, nice and hot! How many?",
"¿Me compra una fruta, mi vida? Están dulcecitas.":"Buy some fruit, darling? They're nice and sweet.",
"¿No? Mire estos mangos, mi amor, bien dulcecitos. ¿Le doy?":"No? Look at these mangos, dear, so sweet. Want some?",
"Bueno, solo un poquito, gracias.":"OK, just a little bit, thanks.",
"Sí, pero poquito, por favor.":"Yes, but just a bit, please.",
"¡Volviste, mi llave! ¿Otra vez dos arepas, con poquito ají?":"You're back, buddy! Two arepas again, a little chili?",
"Esta noche prendemos las velitas. ¿Nos acompañas?":"Tonight we light the little candles. Join us?",
"Me encantan los patacones con queso.":"I love patacones with cheese.",
"Me gustan mucho los perros. ¿Y a ti?":"I really like dogs. And you?",
"A mí me gusta el vallenato.":"I like vallenato.",
"No me gusta el calor del mediodía.":"I don't like the midday heat.",
"Me encanta el arroz con coco de Rina.":"I love Rina's coconut rice.",
"¡Me encanta! Los colores son increíbles.":"I love it! The colors are amazing.",
"Sí, me gusta mucho. ¿Y a ti?":"Yes, I like it a lot. And you?",
"Me encanta hablar contigo en español.":"I love talking with you in Spanish.",
"Me voy a quedar dos semanas.":"I'm going to stay two weeks.",
"Entonces voy a pedir doce deseos.":"Then I'm going to make twelve wishes.",
"¿Qué van a hacer ustedes mañana?":"What are you all going to do tomorrow?",
"Buenas tardes. ¿Ya saben qué van a pedir?":"Good afternoon. Do you know what you'll order?",
"¡A la orden, mi amor! ¿Qué va a llevar?":"At your service, dear! What will you take?",
"Tranquilo, mi familia te va a querer. Vamos a practicar juntos.":"Relax, my family is going to love you. We'll practice together.",
"¿Cuánto tiempo se va a quedar?":"How long are you going to stay?",
"¿Y dónde se va a hospedar?":"And where are you going to stay?",
"Dos, por favor. ¿Cuánto es?":"Two, please. How much is it?",
"Sí, uno pequeño, por favor. ¿Cuánto vale?":"Yes, a small one, please. How much?",
"Sin azúcar, por favor. ¿Cuánto vale?":"No sugar, please. How much?",
"¿Cuánto es lo menos si le llevo cinco?":"What's your best price if I take five?",
"Pa' Bazurto, mi llave. ¿Cuánto?":"To Bazurto, buddy. How much?",
"Siga derecho tres cuadras y luego a la izquierda.":"Go straight three blocks, then left.",
"Listo, aquí tiene. Quédese con el cambio.":"OK, here you go. Keep the change.",
"Vuelva el jueves por el documento.":"Come back Thursday for the document.",
"Sí, mijo, ahí guardaban de todo. Venga, le muestro.":"Yes, son, they kept everything there. Come, I'll show you.",
"Bueno, mijo, que le vaya bien. Vuelva pronto.":"Well, son, take care. Come back soon.",
"Claro que sí. Pase con calma, que aquí nadie tiene prisa.":"Of course. Take your time, nobody's in a hurry here.",
"Venga, hay procesión y mucha gente.":"Come on, there's a procession and lots of people.",
"¡Hágale! Tú tocas la guitarra y yo canto.":"Let's do it! You play guitar and I'll sing.",
"¿Una o dos? Dos, ¿cierto? Listo, dos arepas.":"One or two? Two, right? OK, two arepas.",
"¿Tres? Ustedes son dos, ¿cierto? Listo, dos arepas.":"Three? There are two of you, right? OK, two arepas.",
"¿Limones? Ah, dos limonadas de coco, ¿cierto? Listo.":"Lemons? Ah, two coconut lemonades, right? OK.",
"Con mucho gusto. Usted no es de aquí, ¿cierto?":"My pleasure. You're not from here, right?",
"La fiesta de anoche estuvo bacana, ¿cierto?":"Last night's party was awesome, right?",
"¡Quiubo, mi llave! ¿Todo bien o qué?":"Hey buddy! All good or what?",
"¡Eche! ¿Tú bailas champeta o qué?":"Hey! Do you dance champeta or what?",
"¡Ombe, ya hablas como costeño! Cinco mil.":"Man, you already talk like a costeño! Five thousand.",
"¡Todo bien, mi llave! ¿Y tú qué?":"All good, buddy! And you?",
"¡De una, mi llave! ¿A qué hora?":"I'm in, buddy! What time?",
"¡Erda! Gracias, mi llave.":"Whoa! Thanks, buddy.",
"¿Qué más, mi llave?":"What's up, buddy?",
"¡Eche! Que si mañana vamos pa' la playa con los pelaos.":"Hey! Asking if we hit the beach tomorrow with the guys.",
"¡Eche! Bailo poquito, pero enséñame un paso.":"Hey! I dance a little, but teach me a step."
};
/* Case families, in unlock order. re = membership test on VMAP keys; hl = shared part to highlight;
   t = prediction targets {line:{sit (one short English sub-line), miss:[two Spanish near-misses], why}} */
const DT_FAM=[
 {id:"regala",pre:["Disculpe, ¿me trae la cuenta, por favor?","¡Qué bien! ¿Me vende una mojarra para el almuerzo?","Buenas tardes, padre. ¿Me da la bendición?"],es:"¿Me regala…?",pillar:"calle",L:1,re:/¿(?:[^¿?]*\s)?me (?:regala|da|trae|vende|repite|lleva|hace)\b[^?]*\?/i,hl:/¿?\b[Mm]e (?:regala|da|trae|vende|repite|lleva|hace)\b/g,
  trick:"Ask the favor, not the order: <b>¿Me regala…?</b> literally means “will you gift me…?”, but in Colombia it just means “can I get…?”. Same shape for any favor: <b>¿Me trae…? ¿Me repite…? ¿Me da…?</b>",
  t:{"Buenas. ¿Me regala un tinto, por favor?":{sit:"Morning at the kiosco. Order a coffee like a local.",miss:["Buenas. ¿Te regalo un tinto, por favor?","Buenas. ¿Yo regalo un tinto, por favor?"],why:"«Te regalo» offers HIM a coffee. «¿Me regala…?» asks for one."},
     "Qué pena, no le entendí. ¿Me repite más despacio?":{sit:"Doña Bendición talks too fast. Ask her to say it again, slower.",miss:["Qué pena, no le entendí. ¿Le repito más despacio?","Qué pena, no le entendí. ¿Me repito más despacio?"],why:"«¿Le repito?» offers to repeat it yourself. «¿Me repite…?» asks her to."}}},
 {id:"provoca",es:"¿Le provoca…?",pillar:"calle",L:1,re:/provoca/i,hl:/\b(?:[Mm]e |[Tt]e |[Ll]es? |[Nn]os |[Qq]u[eé] (?:le |les )?)?provocan?\b/g,
  trick:"<b>Provocar</b> = to tempt. The food does the action: <b>¿Le provoca un tinto?</b> = “does a coffee tempt you?”. Swap <b>me / le / nos / les</b> for whoever is craving.",
  t:{"Nos provocan dos limonadas de coco bien frías.":{sit:"The waiter asks what you two want. You're both craving coconut lemonade.",miss:["Provocamos dos limonadas de coco bien frías.","Nosotros provoca dos limonadas de coco bien frías."],why:"«Provocamos» would mean WE tempt the lemonades. The drinks tempt you: «nos provocan»."},
     "¡Claro que me provoca! Avíseme cuando vaya y me apunto.":{sit:"A friend invites you fishing. You're totally up for it.",miss:["¡Claro que provoco! Avíseme cuando vaya y me apunto.","¡Claro que yo provoca! Avíseme cuando vaya y me apunto."],why:"The plan tempts YOU: «me provoca». «Provoco» means you're the one tempting."}}},
 {id:"queda",es:"¿Dónde queda…?",pillar:"reflejo",L:1,re:/d[oó]nde queda|\bqueda (?:cerc|cerqu|lej|ah[ií]|all[aá]|aqu[ií])/i,hl:/(?:[Dd][oó]nde )?queda(?: cerquita)?/g,
  trick:"Places don't just “are” — they <b>quedan</b>. <b>¿Dónde queda el baño?</b> = where is the bathroom (located)? The answer uses it too: <b>queda cerquita</b>.",
  t:{"Listo, aquí tiene. ¿Y dónde queda el baño?":{sit:"You pay at the stall, then you really need the bathroom.",miss:["Listo, aquí tiene. ¿Y cuándo queda el baño?","Listo, aquí tiene. ¿Y qué queda el baño?"],why:"«¿Cuándo?» asks when, and «¿qué?» asks what. For where a place is: «¿dónde queda?» (Colombians also say «¿dónde es el baño?»)."},
     "Sí, ¿dónde queda la playa?":{sit:"A guide pitches a tour. You only want to know where the beach is.",miss:["Sí, ¿cómo queda la playa?","Sí, ¿cuándo queda la playa?"],why:"Location of a place = «¿dónde queda…?». «¿Cómo?» is how, «¿cuándo?» is when."}}},
 {id:"pena",pre:["Qué pena con usted, señor, me equivoqué. ¿Me lleva a Manga? Le pago la diferencia.","¿Perdón? No entendí.","Disculpe, ¿cómo dice?"],es:"Qué pena…",pillar:"calle",L:1,re:/qu[eé] pena|^disculpe\b|^¿?perd[oó]n\b/i,hl:/[Qq]u[eé] pena(?: con usted)?|[Dd]isculpe|[Pp]erd[oó]n/g,
  trick:"Colombians rarely say “lo siento” for small slips. They say <b>Qué pena</b> (“how embarrassing”) — <b>Qué pena con usted</b> for extra polite. <b>Disculpe / Perdón</b> to get attention.",
  t:{"Uy, qué pena, se me olvidó la plata.":{sit:"You reach for your wallet at the stall... it isn't there. Apologize.",miss:["Uy, qué penas, se me olvidó la plata.","Uy, qué pan, se me olvidó la plata."],why:"It's a fixed phrase: «qué pena», always singular."},
     "Qué pena, no le entendí. ¿Me repite más despacio?":{sit:"You missed what the vendor said. Say sorry and ask again.",miss:["Qué penas, no le entendí. ¿Me repite más despacio?","Qué pan, no le entendí. ¿Me repite más despacio?"],why:"«Qué pena» is the frozen sorry. «Qué pan» is “what bread”."}}},
 {id:"dim",pre:["¡Arepa de huevo calientica! ¿Cuántas le doy?","¡Tinto, tinto! ¿Le provoca un tintico, mi amor?","¿No? Mire estos mangos, mi amor, bien dulcecitos. ¿Le doy?"],es:"-ito / -ico",pillar:"reflejo",L:2,re:/\b(?:poquit|picantic|calientic|dulcecit|cerquit|velit|fresquecit|exactic|rapidit|tintic|lechit|ratic|ahorit|chiquit|igualit|todit|cafecit|despacit|suavecit|juntic|mijit)[oa]s?\b/i,
  hl:/\b(?:poquit|picantic|calientic|dulcecit|cerquit|velit|fresquecit|exactic|rapidit|tintic|lechit|ratic|ahorit|chiquit|igualit|todit|cafecit|despacit|suavecit|juntic|mijit)[oa]s?\b/gi,
  trick:"Add <b>-ito / -ita</b> to make anything small, sweet or friendly: poco → <b>poquito</b>, dulce → <b>dulcecito</b>. On the coast, after a t it often turns <b>-ico / -ica</b>: <b>picantico, calientica, tintico</b>.",
  t:{"Bueno, solo un poquito, gracias.":{sit:"Rina offers you more food. You're nearly full: just a little.",miss:["Bueno, solo un pocoito, gracias.","Bueno, solo un poquita, gracias."],why:"poco → poquito (the c turns qu to keep its sound), and «un» wants the -o ending."},
     "Sí, pero poquito, por favor.":{sit:"The vendor asks if you want chili on your arepa. Only a bit.",miss:["Sí, pero pocoito, por favor.","Sí, pero poquita, por favor."],why:"poco → poquito: the c becomes qu, and the ending stays -o here."}}},
 {id:"gusta",pre:["A mí me gusta el vallenato.","Me gustan mucho los perros. ¿Y a ti?","¡Me encanta! Los colores son increíbles."],es:"Me gusta / me encanta",pillar:"reflejo",L:1,re:/\bme (?:gustan?|encantan?)\b/i,hl:/\b[Mm]e (?:gustan?|encantan?)\b/g,
  trick:"Spanish flips it: the thing pleases you. <b>Me gusta el vallenato</b> = vallenato pleases me. More than one thing? Add <b>-n</b>: <b>me encantan los patacones</b>.",
  t:{"Me encantan los patacones con queso.":{sit:"Tachi asks your favorite snack. You LOVE cheesy patacones.",miss:["Yo encanto los patacones con queso.","Me encanta los patacones con queso."],why:"«Yo encanto» = I charm. And plural things need «encantan»."},
     "Me encanta el arroz con coco de Rina.":{sit:"Rina asks if you like her cooking. Her coconut rice is your favorite.",miss:["Yo encanto el arroz con coco de Rina.","Me encantan el arroz con coco de Rina."],why:"The rice pleases you: «me encanta» (one thing, no -n)."}}},
 {id:"voya",pre:["¡A la orden, mi amor! ¿Qué va a llevar?","Buenas tardes. ¿Ya saben qué van a pedir?","Tranquilo, mi familia te va a querer. Vamos a practicar juntos."],es:"Voy a + verbo",pillar:"reflejo",L:2,re:/\b(?:voy|vas|va|vamos|van) a [a-záéíóúñ]+(?:ar|er|ir)\b/i,hl:/\b(?:[Vv]oy|[Vv]as|[Vv]a|[Vv]amos|[Vv]an) a [a-záéíóúñ]+(?:ar|er|ir)\b/g,
  trick:"Future, easy mode: <b>ir + a + any verb untouched</b>. <b>Voy a pedir, vamos a practicar, ¿qué va a llevar?</b> No new endings to learn.",
  t:{"Me voy a quedar dos semanas.":{sit:"At immigration they ask how long you're staying. Two weeks.",miss:["Me voy quedar dos semanas.","Me voy a quedo dos semanas."],why:"You need the little «a», and the verb stays as-is: «voy a quedar»."},
     "Entonces voy a pedir doce deseos.":{sit:"New Year's Eve: twelve grapes, twelve wishes. Say your plan.",miss:["Entonces voy pedir doce deseos.","Entonces voy a pido doce deseos."],why:"«voy a» + the untouched verb: «voy a pedir»."}}},
 {id:"cuanto",es:"¿Cuánto vale?",pillar:"reflejo",L:1,re:/¿cu[aá]nto(?: (?:vale|es|cuesta|son))?(?:\?| es lo menos)|\.\s*¿Cu[aá]nto\?/i,hl:/¿?[Cc]u[aá]nto(?: (?:vale|es|cuesta|son))?/g,
  trick:"Price check: <b>¿Cuánto vale?</b> or <b>¿Cuánto es?</b> — <b>cuánto</b> = how much. <b>Cómo</b> = how, which gets you a description, not a price.",
  t:{"Sin azúcar, por favor. ¿Cuánto vale?":{sit:"The coffee seller asks how you take it. Black, and what's the price?",miss:["Sin azúcar, por favor. ¿Cómo vale?","Sin azúcar, por favor. ¿Cuánto vales?"],why:"«¿Cuánto vales?» asks how much HE is worth. The price: «¿cuánto vale?»."},
     "Dos, por favor. ¿Cuánto es?":{sit:"You order two arepas. Ask for the total.",miss:["Dos, por favor. ¿Cómo es?","Dos, por favor. ¿Cuánto eres?"],why:"«¿Cómo es?» = what's it like. The total: «¿cuánto es?»."}}},
 {id:"usted",pre:["Siga derecho tres cuadras y luego a la izquierda.","Sí, mijo, ahí guardaban de todo. Venga, le muestro.","Claro que sí. Pase con calma, que aquí nadie tiene prisa."],es:"¡Mire! ¡Venga!",pillar:"calle",L:2,re:/(?:^|[¡¿.!?,]\s*)(?:Mire|Venga|Pase(?! lo que)|Siga|Vuelva|Quédese|Hágale|Disculpe|Dígale|Avíseme|Siéntese|Espere|Oiga)\b/i,
  hl:/(?:^|[¡¿.!?,]\s*)(?:[Mm]ire|[Vv]enga|[Pp]ase(?! lo que)|[Ss]iga|[Vv]uelva|[Qq]uédese|[Hh]ágale|[Dd]isculpe|[Dd]ígale|[Aa]víseme|[Ss]iéntese|[Ee]spere|[Oo]iga)\b/g,
  trick:"Talking to <b>usted</b> (vendors, elders, strangers)? Commands swap the vowel: mirar → <b>Mire</b>, pasar → <b>Pase</b>, volver → <b>Vuelva</b>, disculpar → <b>Disculpe</b>. Pronouns stick on the end: <b>Quédese, Avíseme</b>.",
  t:{"Listo, aquí tiene. Quédese con el cambio.":{sit:"You pay the taxi driver with a big bill. Let him keep the rest.",miss:["Listo, aquí tiene. Quédate con el cambio.","Listo, aquí tiene. Quedarse con el cambio."],why:"«Quédate» is for a friend (tú). With a driver you use usted: «Quédese»."},
     "Disculpe, ¿me trae la cuenta, por favor?":{sit:"Dinner's over. Politely flag the waiter for the check.",miss:["Disculpa, ¿me trae la cuenta, por favor?","Disculpar, ¿me trae la cuenta, por favor?"],why:"«Disculpa» is tú, but «¿me trae?» is usted. Keep it matched: «Disculpe»."}}},
 {id:"cierto",es:"…, ¿cierto?",pillar:"calle",L:1,re:/¿cierto\?/i,hl:/¿cierto\?/gi,
  trick:"Turn any sentence into a check by ending it with <b>¿cierto?</b> (“right?”). It's frozen: never <i>cierta</i>, never moved to the front.",
  t:{"La fiesta de anoche estuvo bacana, ¿cierto?":{sit:"Morning after the party. Get your cuñado to agree it was great.",miss:["La fiesta de anoche estuvo bacana, ¿cierta?","Cierto, ¿la fiesta de anoche estuvo bacana?"],why:"The tag goes at the end and never changes: «…, ¿cierto?»."},
     "Con mucho gusto. Usted no es de aquí, ¿cierto?":{sit:"A vendor hears your accent and checks that you're a visitor.",miss:["Con mucho gusto. Usted no es de aquí, ¿cierta?","Con mucho gusto. Cierto, ¿usted no es de aquí?"],why:"«¿Cierto?» closes the sentence and stays the same."}}},
 {id:"llave",pre:["¡Quiubo, mi llave! ¿Todo bien o qué?","¡Eche! ¿Tú bailas champeta o qué?","¡Erda! Gracias, mi llave."],es:"¡Eche, mi llave!",pillar:"calle",L:2,re:/mi llave|¡eche!|¡ombe|¡erda|¡quiubo|¡de una\b/i,hl:/mi llave|¡?[Ee]che!|¡?[Oo]mbe|¡?[Ee]rda!?|¡?[Qq]uiubo|¡?[Dd]e una/g,
  trick:"Coast talk: <b>mi llave</b> = my buddy (your “key” person). <b>¡Eche! ¡Ombe! ¡Erda!</b> = hey! / man! / whoa! <b>¡De una!</b> = I'm in, right away.",
  t:{"¡Todo bien, mi llave! ¿Y tú qué?":{sit:"A friend greets you with «¡Quiubo!». Answer like a local.",miss:["¡Todo bien, mi llavero! ¿Y tú qué?","¡Todo bien, su llave! ¿Y tú qué?"],why:"It's «mi llave» exactly. A «llavero» is a keychain."},
     "¡De una, mi llave! ¿A qué hora?":{sit:"Your cuñado invites you to the beach. You're in.",miss:["¡De dos, mi llave! ¿A qué hora?","¡De una, mi llavero! ¿A qué hora?"],why:"«¡De una!» = right away, count me in. «De dos» means nothing."}}}
];
const DT_END=["Caso cerrado. El café sigue calientico.","La regla confesó todo. Sin abogado.","Otro misterio resuelto. Sherlock, pero con guayabera.","Archivado. La calle ya no tiene secretos para ti.","Caso cerrado. Rina estaría orgullosa.","El sospechoso habló. En costeño, claro.","Misterio resuelto. Tómate un tintico, detective."];
const DT_ENDen=["Case closed. The coffee's still hot.","The pattern confessed everything.","Another mystery solved. Sherlock in a guayabera.","Filed. The street keeps no secrets from you.","Case closed. Rina would be proud.","The suspect talked. In Costeño, of course.","Mystery solved. Grab a coffee, detective."];

/* ---------- helpers ---------- */
const V=()=>(typeof VMAP!=="undefined"&&VMAP)||window.HZvm88||{};
const has=t=>!!V()[String(t||"").trim()];
const E=t=>{try{return esc(t)}catch(_){return String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}};
const td=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
function S(){st.p122=st.p122||{};const d=st.p122.det=st.p122.det||{};d.solved=d.solved||{};d.cold=d.cold||{};d.hits=d.hits||{};return d}
function sv(){try{save()}catch(_){}}
function hsh(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
let GL2=null;/* fallback gists from the action encounters (say → en) */
function gist(t){if(DT_GL[t])return DT_GL[t];if(!GL2){GL2={};try{const D=window.HZd108&&HZd108();Object.values((D&&D.enc)||{}).forEach(e=>(e.beats||[]).forEach(b=>(b.ch||[]).forEach(c=>{if(c.say&&c.en)GL2[String(c.say).trim()]=c.en})))}catch(_){}}return GL2[t]||""}
function hilite(t,re){const r=new RegExp(re.source,re.flags.includes("g")?re.flags:re.flags+"g");
  const m=String(t).replace(r,x=>{const p=(x.match(/^[.!?,]\s*/)||[""])[0];if(p.length===x.length)return x;return p+"\u0001"+x.slice(p.length)+"\u0002"});
  return E(m).replace(/\u0001/g,'<mark class="dt-hl">').replace(/\u0002/g,"</mark>")}

/* ---------- build the case files from VMAP ---------- */
let CASES=null;
function build(){const keys=Object.keys(V()).map(k=>k.trim());const out=[];
  DT_FAM.forEach(f=>{const lines=[...new Set(keys.filter(k=>f.re.test(k)))];
    const targets=Object.keys(f.t).filter(k=>lines.includes(k));if(!targets.length)return;
    const main=targets[0];const pool=lines.filter(k=>k!==main);
    const pre=(f.pre||[]).filter(k=>pool.includes(k));const clues=pre.concat(pool.filter(k=>!pre.includes(k)&&gist(k))).concat(pool.filter(k=>!pre.includes(k)&&!gist(k)));
    /* prefer clues that are not the cold target, so the re-open stays fresh */
    const cold=targets[1]||main;const cl=clues.filter(k=>k!==cold).concat(clues.filter(k=>k===cold)).slice(0,3);
    if(cl.length<3||lines.length<4)return;
    out.push({id:f.id,es:f.es,pillar:f.pillar,L:f.L,hl:f.hl,trick:f.trick,clues:cl,target:main,cold,targets,f,n:lines.length})});
  out.forEach((c,i)=>c.no=i+1);return out}
function cases(){if(!CASES)CASES=build();return CASES}
function state(c){const d=S();if(d.solved[c.id])return"solved";const i=cases().indexOf(c);return i===0||d.solved[cases()[i-1].id]?"open":"locked"}
function coldDue(){const d=S(),t=td();return cases().filter(c=>d.solved[c.id]&&d.solved[c.id]<t&&(d.cold[c.id]||"")<t)}
function opts(c,line){const T=c.f.t[line];const all=[{t:line,ok:true},{t:T.miss[0],ok:false},{t:T.miss[1],ok:false}];
  const k=hsh(c.id+line+td())%3;return all.slice(k).concat(all.slice(0,k))}

/* ---------- screens ---------- */
let CUR=null,PH="clues",T0=0,PICK=null,MODE="case";
const css=`<style>.dt-hl{background:rgba(255,214,102,.28);color:inherit;border-bottom:2px solid #ffd666;padding:0 2px;border-radius:2px}
.dt-ev{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px dashed rgba(255,255,255,.25);border-radius:6px}
.dt-ev .es{font-size:17px;line-height:1.35}.dt-ev .en{font-size:14px;opacity:.75;margin-top:2px}
.dt-card{border:2px solid #ffd666;border-radius:8px;padding:10px 12px}.dt-file{display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left}
.dt-sit{font-size:15px;opacity:.85}</style>`;
function head(title,back){return css+`<div class="stack e108" id="dt-root"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${title}</h1><button class="btn sm" id="dtBack" data-back="1" data-myv="1" aria-label="Volver · Back">◀ Volver</button></div>`}
function focus1(sel){setTimeout(()=>{try{const b=view.querySelector(sel)||view.querySelector("#dt-root .opts .opt,#dt-root .btn.gold");if(b)b.focus()}catch(_){}},120)}
function goHub(){try{if(typeof window.HZparcheHub==="function")return window.HZparcheHub()}catch(_){}toWorld()}

function board(){const d=S(),cs=cases(),due=coldDue();
  let h=head("🔍 Detective de patrones")+`<div class="win stack"><div class="lbl">📁 Tablero de evidencia</div><div class="small muted hz-nogl">Evidence board · crack how Costeño Spanish works, one case at a time</div>`;
  if(!cs.length)h+=`<p class="hz-nogl">No hay casos hoy. <span class="small muted">No case files could be built from the voiced lines.</span></p>`;
  if(due.length)h+=`<button class="btn gold wide" id="dtCold" data-myv="1">📂 Re-abrir un caso frío (${due.length})<div class="small hz-nogl" style="opacity:.8">Re-open a solved case: one quick question</div></button>`;
  const nx=cs.find(c=>state(c)==="open");
  if(nx)h+=`<button class="btn ${due.length?"":"gold"} wide" id="dtNext" data-myv="1">🔍 Caso #${String(nx.no).padStart(2,"0")}: «${E(nx.es)}»<div class="small hz-nogl" style="opacity:.8">Open the next case file</div></button>`;
  h+=`<div class="stack">`+cs.map(c=>{const s=state(c);return `<button class="btn wide dt-file" data-dt="${c.id}" data-myv="1" ${s==="locked"?"disabled":""}><span>${s==="solved"?"✅":s==="open"?"📁":"🔒"} Caso #${String(c.no).padStart(2,"0")} · ${s==="locked"?"???":"«"+E(c.es)+"»"}</span><span class="small muted">${s==="solved"?"Resuelto":s==="open"?"Abierto":"Cerrado"}</span></button>`}).join("")+`</div>`;
  h+=`<div class="small muted hz-nogl">${Object.keys(d.solved).length}/${cs.length} solved · the next case unlocks when you crack this one</div></div></div>`;
  view.innerHTML=h;
  view.querySelector("#dtBack").onclick=goHub;
  const n=view.querySelector("#dtNext");if(n)n.onclick=()=>openCase(nx.id);
  const c0=view.querySelector("#dtCold");if(c0)c0.onclick=()=>openCold(due[0].id);
  view.querySelectorAll("[data-dt]").forEach(b=>b.onclick=()=>{const c=cs.find(x=>x.id===b.dataset.dt);if(!c||state(c)==="locked")return;openCase(c.id)});
  focus1("#dtCold,#dtNext,[data-dt]:not([disabled])")}

function openCase(id){CUR=cases().find(c=>c.id===id);PH="clues";PICK=null;MODE="case";openScreen(caseView)}
function openCold(id){CUR=cases().find(c=>c.id===id);PH="predict";PICK=null;MODE="cold";openScreen(caseView)}
function playClues(){try{window.HZplaySeq&&HZplaySeq(CUR.clues.filter(has))}catch(_){}}

function caseView(){const c=CUR;if(!c)return board();const no=String(c.no).padStart(2,"0");const line=MODE==="cold"?c.cold:c.target;const T=c.f.t[line];
  let h=head(MODE==="cold"?`📂 Caso frío #${no}`:`🔍 Caso #${no}`)+`<div class="win stack">`;
  if(MODE==="case"&&PH==="clues"){
    h+=`<div class="lbl">📁 Evidencia · 3 pistas</div><div class="small muted hz-nogl">Three real lines. Something in them repeats. Listen and look.</div>`;
    h+=c.clues.map((t,i)=>`<div class="dt-ev"><button class="btn sm" data-pl="${i}" data-myv="1" aria-label="Escuchar pista ${i+1}">▶</button><div><div class="es">${hilite(t,c.hl)}</div><div class="en hz-nogl">${E(gist(t)||"")}</div></div></div>`).join("");
    h+=`<div class="row" style="gap:8px"><button class="btn sm" id="dtAll" data-myv="1" data-padx="1">🔊 Oír todo<span class="p130g hz-b x" aria-hidden="true">X</span></button></div><button class="btn gold wide" id="dtGo" data-myv="1">🔍 Tengo una teoría<div class="small hz-nogl" style="opacity:.8">I've got a theory</div></button>`;
    h+=`</div></div>`;view.innerHTML=h;
    view.querySelectorAll("[data-pl]").forEach(b=>b.onclick=()=>{try{HZplaySeq([c.clues[+b.dataset.pl]])}catch(_){}});
    view.querySelector("#dtAll").onclick=playClues;view.querySelector("#dtGo").onclick=()=>{PH="predict";caseView()};
    view.querySelector("#dtBack").onclick=()=>openScreen(board);
    if(!S().hits[c.id]){S().hits[c.id]=1;sv();setTimeout(playClues,350)}
    focus1("#dtGo");return}
  if(PH==="predict"){const os=opts(c,line);
    h+=`<div class="lbl">${MODE==="cold"?"¿Te acuerdas de la regla?":"Nueva escena · ¿qué dice?"}</div><div class="dt-sit hz-nogl">🎬 ${E(T.sit)}</div>`;
    h+=`<div class="opts">`+os.map((o,i)=>`<button class="opt" data-o="${i}" data-myv="1"><span class="k">${"ABC"[i]}</span><span class="c108">${E(o.t)}</span></button>`).join("")+`</div>`;
    if(MODE==="case")h+=`<button class="btn sm" id="dtRe" data-myv="1">🔁 Ver la evidencia otra vez</button>`;
    h+=`</div></div>`;view.innerHTML=h;T0=Date.now();
    view.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>pick(os[+b.dataset.o],os));
    const r=view.querySelector("#dtRe");if(r)r.onclick=()=>{PH="clues";caseView()};
    view.querySelector("#dtBack").onclick=()=>openScreen(board);focus1("#dt-root .opts .opt");return}
  /* reveal */
  const ok=PICK&&PICK.ok,d=S(),i=c.no-1;
  h+=`<div class="lbl">${ok?"¡Exacto, detective!":"Casi. Esta es la línea real:"}</div>`;
  h+=`<div class="dt-ev"><button class="btn sm" id="dtPl" data-myv="1" data-padx="1" aria-label="Escuchar">▶<span class="p130g hz-b x" aria-hidden="true">X</span></button><div><div class="es">${hilite(line,c.hl)}</div><div class="en hz-nogl">${E(gist(line)||T.sit)}</div></div></div>`;
  if(!ok&&PICK)h+=`<div class="small hz-nogl">Your pick «${E(PICK.t)}» breaks the pattern. ${E(T.why)}</div>`;
  h+=`<div class="dt-card stack"><div class="pix" style="font-size:13px">🔍 ${MODE==="cold"?"Caso confirmado":"Caso resuelto"}: «${E(c.es)}»</div><div class="hz-nogl" style="font-size:15px">Truco costeño: ${c.trick}</div><div class="small"><b>${E(DT_END[i%DT_END.length])}</b> <span class="muted hz-nogl">${E(DT_ENDen[i%DT_ENDen.length])}</span></div></div>`;
  const nx=cases().find(x=>state(x)==="open");const due=coldDue();
  if(MODE==="case"&&nx)h+=`<button class="btn gold wide" id="dtNx" data-myv="1">📁 Siguiente caso: «${E(nx.es)}»<div class="small hz-nogl" style="opacity:.8">Next case unlocked</div></button>`;
  else if(MODE==="cold"&&due.length)h+=`<button class="btn gold wide" id="dtNc" data-myv="1">📂 Otro caso frío (${due.length})</button>`;
  h+=`<button class="btn ${(MODE==="case"&&nx)||(MODE==="cold"&&due.length)?"":"gold "}wide" id="dtBd" data-myv="1">📁 Tablero de evidencia</button></div></div>`;
  view.innerHTML=h;
  view.querySelector("#dtPl").onclick=()=>{try{HZplaySeq([line])}catch(_){}};
  const a=view.querySelector("#dtNx");if(a)a.onclick=()=>openCase(nx.id);
  const b2=view.querySelector("#dtNc");if(b2)b2.onclick=()=>openCold(due[0].id);
  view.querySelector("#dtBd").onclick=()=>openScreen(board);view.querySelector("#dtBack").onclick=()=>openScreen(board);
  focus1("#dtNx,#dtNc,#dtBd")}

function pick(o,os){if(PH!=="predict")return;const c=CUR,ms=Date.now()-T0,ok=!!o.ok,d=S();const line=MODE==="cold"?c.cold:c.target;
  const n=c.targets.indexOf(line)+1;
  const kind=MODE==="cold"?"cold":"recent";
  try{HZbr90.ans("dt:"+c.id+":"+n,c.L,ok,kind,3)}catch(_){}
  try{HZbus.emit("p122",{mod:"det",pillar:c.pillar,ok,ms,chunk:line,dialect:"costeno",said:false})}catch(_){}
  /* same progress either way: the case is solved and the rule is the reward */
  const first=MODE==="case"&&!d.solved[c.id];
  if(MODE==="case"&&!d.solved[c.id])d.solved[c.id]=td();
  if(MODE==="cold")d.cold[c.id]=td();
  d.n=(d.n||0)+1;sv();
  try{gainXP(MODE==="cold"?6:first?15:5)}catch(_){}
  try{ok?sfx.ok(1):sfx.tap()}catch(_){}
  if(first){try{confetti()}catch(_){}try{toast("🔍 Caso #"+String(c.no).padStart(2,"0")+" resuelto")}catch(_){}}
  PICK=o;PH="reveal";caseView();
  setTimeout(()=>{try{HZplaySeq([line])}catch(_){}},150)}

/* ---------- keys (s130): Escape goes back (B sends it when ◀ Volver is scrolled away), a/b/c answer ---------- */
try{document.addEventListener("keydown",e=>{try{if(typeof mode!=="undefined"&&mode!=="screen")return;if(!document.getElementById("dt-root")||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=(e.key||"").toLowerCase();if(k==="escape"){const b=document.getElementById("dtBack");if(b){e.preventDefault();b.click()}return}
  if(PH==="predict"&&k.length===1&&"abc".includes(k)){const b=view.querySelector(`#dt-root [data-o="${"abc".indexOf(k)}"]`);if(b){e.preventDefault();b.click()}}}catch(_){}})}catch(_){}

/* ---------- register ---------- */
window.HZparcheMods=window.HZparcheMods||[];
window.HZparcheMods.push({id:"det",icon:"🔍",es:"Detective de patrones",en:"Crack how Costeño Spanish works, case by case",rank:1,
  available:()=>cases().length>0,
  badge:()=>{try{const s=Object.keys(S().solved).length,due=coldDue().length;return s+" casos"+(due?" · "+due+" fríos":"")}catch(_){return""}},
  open:()=>openScreen(board)});
window.HZp122_det_test={cases:()=>cases().map(c=>({id:c.id,no:c.no,n:c.n,pillar:c.pillar,clues:c.clues,target:c.target,cold:c.cold,state:state(c)})),
  rebuild:()=>{CASES=null;return cases().length},open:id=>id?openCase(id):openScreen(board),cold:id=>openCold(id||(coldDue()[0]||{}).id),
  predict:()=>{if(!CUR)return false;PH="predict";caseView();return true},
  pick:right=>{if(PH!=="predict"||!CUR)return false;const os=opts(CUR,MODE==="cold"?CUR.cold:CUR.target);pick(os.find(o=>!!o.ok===!!right),os);return true},
  due:()=>coldDue().map(c=>c.id),state:()=>JSON.parse(JSON.stringify(S())),fam:DT_FAM,gl:DT_GL};
})();
