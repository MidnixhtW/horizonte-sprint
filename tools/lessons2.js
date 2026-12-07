/* Two new lessons inserted into the lesson data at build time:
   12K Repair phrases (survival kit, A1) and 8E Switching time frames (A2). */
const L12K = {"id":"12K","ch":12,"t":"Repair phrases: when you don't catch it","lv":"A",
 "hook":"Real people talk fast. Fluent speakers don't catch every word. They know what to say to keep the conversation going.",
 "pts":["¿Me lo puede repetir, por favor? = Can you repeat that for me? (usted)","Más despacio, por favor = Slower, please.","¿Cómo así? = What do you mean? How so? (very Colombian)","No le entendí = I didn't catch what you said.","¿Qué significa...? = What does ... mean?","¿Cómo se dice ... en español? = How do you say ... in Spanish?","Forgot a word? Describe it: Es la cosa para... (It's the thing for...)"],
 "mn":"Repetir, despacio, ¿cómo así?: three tools that keep any conversation alive.",
 "trap":"«No entiendo nada» sounds like you've given up. «No le entendí» (I didn't catch you) keeps the door open.",
 "cards":[["Can you repeat that for me? (usted)","¿Me lo puede repetir, por favor?"],["Slower, please","Más despacio, por favor"],["What do you mean? How so? (Colombian)","¿Cómo así?"],["I didn't catch what you said (usted)","No le entendí"],["What does «bacano» mean?","¿Qué significa «bacano»?"],["How do you say \"fork\" in Spanish?","¿Cómo se dice \"fork\" en español?"],["I'm learning Spanish","Estoy aprendiendo español"],["One more time, please","Otra vez, por favor"],["Do you mean that...? (checking)","¿Quiere decir que...?"],["Sorry, I speak a little Spanish","Qué pena, hablo un poquito de español"]],
 "mcq":[
  ["Señorita Rina talks too fast. Politely ask her to repeat:",["¿Me lo puede repetir, por favor?","¿Me puede repetirlo, por favor?","¿Repita lo usted, por favor?","¿Me lo repetir, por favor?"],"With usted: ¿Me lo puede repetir? Both pronouns go together before the conjugated verb."],
  ["Someone says something you don't follow. The Colombian way to ask them to explain:",["¿Cómo así?","¿Qué tal?","¿Así cómo?","¿Cómo está?"],"«¿Cómo así?» means \"what do you mean?\" «¿Qué tal?» is just \"how's it going?\""],
  ["\"Slower, please\":",["Más despacio, por favor","Despacio más, por favor","Más despacio, para favor","Mucho despacio, por favor"],"Más despacio, por favor. Por favor always uses por."],
  ["You missed what Baye said. Which keeps the conversation open?",["No le entendí. ¿Me repite?","No entiendo nada.","No hablo español.","Ya, ya, listo."],"«No le entendí» asks again. The others end the conversation or pretend you understood."],
  ["Ask what «chévere» means:",["¿Qué significa «chévere»?","¿Cómo significa «chévere»?","¿Qué es significa «chévere»?","¿Qué significa de «chévere»?"],"¿Qué significa...? = What does ... mean?"],
  ["You don't know the word for \"fork\". Ask:",["¿Cómo se dice \"fork\" en español?","¿Cómo dice \"fork\" en español?","¿Qué se dice \"fork\" en español?","¿Cómo es dicho \"fork\" en español?"],"¿Cómo se dice...? = How do you say...?"],
  ["You forgot the word for spoon. Talk around it:",["Es la cosa para comer sopa.","Es la cosa por comer sopa.","Es la cosa de comer por sopa.","Es cosa que sopa comer."],"Para + infinitive gives the purpose: para comer sopa. Describing a word you're missing is a real fluency skill."],
  ["Tachi says something and you caught only part. Check your guess:",["¿Quiere decir que mañana vamos a la playa?","¿Quiere decir mañana vamos playa?","¿Quiere que decir mañana vamos a la playa?","¿Dice usted mañana a la playa vamos?"],"¿Quiere decir que...? = Do you mean that...? It shows you're following and lets them correct you."]]};
const L8E = {"id":"8E","ch":8,"t":"Now, yesterday, tomorrow: switching time frames","lv":"B",
 "hook":"Conversation jumps between now, what happened and what's next. Fluent speakers switch without stopping to conjugate from scratch.",
 "pts":["Now: hablo, como, voy. Right this second: estoy comiendo.","Next: voy a + infinitive = going to (voy a comer).","Done, one time: comí, fui, hablé (preterite).","Background, habits, was -ing: comía, iba, hablaba (imperfect).","Ayer, anoche, el sábado: usually preterite.","Siempre, de niño, mientras: usually imperfect."],
 "mn":"Ahora: presente. Mañana: voy a. Ayer, una vez: pretérito. Antes, siempre: imperfecto.",
 "trap":"Ir a needs the a: voy a comer, never voy comer.",
 "cards":[["I'm eating (right now)","Estoy comiendo"],["I'm going to eat with Emily's family","Voy a comer con la familia de Emily"],["Yesterday I ate arroz con coco","Ayer comí arroz con coco"],["When I was a kid, I ate a lot","De niño, comía mucho"],["We're going to the beach tomorrow","Mañana vamos a la playa"],["We went to the beach on Saturday","El sábado fuimos a la playa"],["We used to go to the beach every Sunday","Íbamos a la playa todos los domingos"],["I was walking when it started to rain","Caminaba cuando empezó a llover"],["Last night I talked with Baye","Anoche hablé con Baye"],["This weekend I'm going to visit Tachi","Este fin de semana voy a visitar a Tachi"]],
 "mcq":[
  ["Tomorrow: \"I'm going to call Rina.\"",["Mañana voy a llamar a Rina.","Mañana voy llamar a Rina.","Mañana llamé a Rina.","Mañana llamaba a Rina."],"Ir a + infinitive for plans, and keep the a."],
  ["Yesterday, one time: \"I called Rina.\"",["Ayer llamé a Rina.","Ayer voy a llamar a Rina.","Ayer llamo a Rina.","Ayer llamaré a Rina."],"Ayer plus one finished action: preterite."],
  ["\"When I was a kid, I lived in Cartagena.\"",["De niño, vivía en Cartagena.","De niño, viviré en Cartagena.","De niño, voy a vivir en Cartagena.","De niño, vivo en Cartagena."],"De niño sets the background: imperfect."],
  ["\"I was eating when Emily arrived.\"",["Comía cuando llegó Emily.","Como cuando llegó Emily.","Voy a comer cuando llegó Emily.","Comeré cuando llegó Emily."],"The ongoing background (comía) is interrupted by one event (llegó)."],
  ["Which fits? \"___ fuimos al Castillo.\"",["El domingo pasado","Mañana","Ahora mismo","El año que viene"],"Fuimos is one finished trip, so it needs a past time."],
  ["Which fits? \"___ íbamos a la playa.\"",["Siempre","Mañana","Ahora mismo","El año que viene"],"Íbamos is a habit in the past, so siempre."],
  ["Right now: \"Fredo is working.\"",["Fredo está trabajando.","Fredo trabajó.","Fredo trabajaba.","Fredo va trabajar."],"Estar + -ando for what's happening right now."],
  ["Baye asks: «¿Qué vas a hacer el sábado?» Best answer:",["Voy a ir a la playa con Emily.","Fui a la playa con Emily.","Iba a la playa con Emily.","Voy ir a la playa con Emily."],"He asks about plans, so answer with voy a."],
  ["Rina asks: «¿Qué hiciste ayer?» Best answer:",["Ayer visité el Centro Histórico.","Ayer voy a visitar el Centro Histórico.","Ayer visito el Centro Histórico.","Ayer visitaré el Centro Histórico."],"Hiciste asks what you did, so answer in the preterite."],
  ["Mini-story: \"It was sunny and we were walking when we saw Tari.\"",["Hacía sol y caminábamos cuando vimos a Tari.","Hizo sol y caminamos cuando veíamos a Tari.","Hace sol y caminamos cuando vimos a Tari.","Hacía sol y caminamos cuando veíamos a Tari."],"Scene and background in the imperfect (hacía, caminábamos); the event that happens in the preterite (vimos)."]]};
module.exports = function (s) {
  const after = (id, obj) => { if (s.includes('{"id":"' + obj.id + '"')) return; const k = '{"id":"' + id + '",'; const i = s.indexOf(k); if (i < 0 || s.indexOf(k, i + 1) >= 0) throw new Error('lessons2 anchor ' + id);
    let d = 0, j = i, q = false; for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === '\\') j++; else if (c === '"') q = false; continue; } if (c === '"') q = true; else if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
    s = s.slice(0, j + 1) + ',' + JSON.stringify(obj) + s.slice(j + 1); };
  after('12J', L12K); after('8D', L8E);
  return s;
};
