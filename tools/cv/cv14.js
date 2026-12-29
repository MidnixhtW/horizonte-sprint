/* cv14 Tía Tachi de tú: she says tú to the player everywhere; the player still says usted to her.
   Where the usted came from a list she was on, she leaves the list and the shared sentence stays as it is, so Abuela
   Carmen and the others keep theirs. Two of her tú sentences are also said by other neighbours with their own clips;
   there she gets a sentence of her own (with «mijo»), so that a clip recorded for her can never be taken for theirs.
   Her new lines to record are in audio/cv/cv14.json. A new sentence has no clip until its line there is "ok", and the
   clip of the old usted sentence stays under the old words only, so it is never heard over the new ones. */
const ID = "cv14", MARK = '<meta name="cv14" content="applied">';

const ALEGRIA = ["¡Qué alegría verte, mijo! No se me olvida lo que hiciste por nosotros. ¿Cómo te ha ido?", "Great to see you, dear! I haven't forgotten what you did for us. How have you been?"];
const CUENTO = ["¡Ajá, mijo! ¿Qué más? Escucha un cuento o juega una escena y te enseño palabras nuevas.", "Hey, dear! What's up? Listen to a story or play a scene and I'll teach you new words."];
const Q = JSON.stringify;

/* [label, anchor, replacement] */
const EDITS = [
  ["her street line",
    'lee:[["¡Ay, mijo! Está flaquito. ¿Ya comió?"',
    'lee:[["¡Ay, mijo! Estás flaquito. ¿Ya comiste?"'],
  ["the older copy of that line",
    'lines:["¡Ay, mijo! You look thin. ¿Ya comió?"',
    'lines:["¡Ay, mijo! You look thin. ¿Ya comiste?"'],
  ["and its English",
    '"¡Ay, mijo! You look thin. ¿Ya comió?":"Oh, son!',
    '"¡Ay, mijo! You look thin. ¿Ya comiste?":"Oh, son!'],
  ["her line on the neighbours page",
    'lee:["¡Ay, mijo, usted está flaquito! ¿Ya comió?"',
    'lee:["¡Ay, mijo, estás flaquito! ¿Ya comiste?"'],
  /* the usted favours are shared with Abuela Carmen: Tachi leaves the list and gets the tú ones already there */
  ["favours in tú",
    'const USTED161a=["bell","lee"]',
    'const USTED161a=["bell"]'],
  ["the dish she asks about",
    "«¿Le gustó, mijo?»",
    "«¿Te gustó, mijo?»"],
  ["the phone call, as shown",
    ' "¡Mijo, su celular está sonando! Es la señorita Rina. Conteste, pues. (Your phone is ringing! It\'s Señorita Rina. Answer it.)":["¡Mijo, le está sonando el celular! Es la señorita Rina. Conteste."',
    ' "¡Mijo, tu celular está sonando! Es la señorita Rina. Contesta, pues. (Your phone is ringing! It\'s Señorita Rina. Answer it.)":["¡Mijo, te está sonando el celular! Es la señorita Rina. Contesta, pues."'],
  ["the phone call, as written in the scene",
    'invite:"¡Mijo, su celular está sonando! Es la señorita Rina. Conteste, pues. (',
    'invite:"¡Mijo, tu celular está sonando! Es la señorita Rina. Contesta, pues. ('],
  ["Preguntas básicas, her first line",
    '{"s":"Ta","es":"Mijo, ¿me quiere preguntar algo?"',
    '{"s":"Ta","es":"Mijo, ¿me quieres preguntar algo?"'],
  /* the clip of this line went by a hidden key of the old words; the new line goes by its own words */
  ["Preguntas básicas, her second line",
    '{"s":"Ta","es":"Muy bien, gracias a Dios. ¿Y usted?","clip":true,"vk":"Muy bien, gracias a Dios. ¿Y usted? · Tía Tachi",',
    '{"s":"Ta","es":"Muy bien, gracias a Dios. ¿Y tú?","clip":true,'],
  /* only her greeting changes: she stays on the list that picks the player's «¿Y usted?» */
  ["her warm greeting in the street",
    ':us?["¡Qué alegría verlo! No se me olvida lo que hizo por nosotros. ¿Cómo le ha ido?"',
    ':n.id==="lee"?' + Q(ALEGRIA) + ':us?["¡Qué alegría verlo! No se me olvida lo que hizo por nosotros. ¿Cómo le ha ido?"'],
  ["her greeting in the older talk",
    "/^(lee|brooks|shah|rollins|walsh|cole|ortiz|grant|hale)$/.test(p0.id)?x0[2]:x0[0];en=x0[1]}",
    "/^(brooks|shah|rollins|walsh|cole|ortiz|grant|hale)$/.test(p0.id)?x0[2]:x0[0];en=x0[1];if(p0&&p0.id===\"lee\"&&x0[2]){t=" + Q(CUENTO[0]) + ";en=" + Q(CUENTO[1]) + "}}"],
  ["Las Tierras, her first no",
    '["¿Cómo dijo, mijito?", "What did you say, sweetie?"]',
    '["¿Cómo dijiste, mijito?", "What did you say, sweetie?"]'],
  ["Las Tierras, her second no",
    '["No, no, escuche bien.", "No, no, listen carefully."]',
    '["No, no, escucha bien.", "No, no, listen carefully."]']
];

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK, ALEGRIA, CUENTO };
