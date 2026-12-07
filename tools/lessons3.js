/* Five lessons filling gaps found by comparing the game with the user's books (How to Learn Spanish in 30 Days,
   Spanish Essentials For Dummies, Easy Spanish Academy sheets). Topics follow the books; every sentence is original
   and set in Cartagena. Inserted into the lesson data at build time, the same way as lessons2.js. */
const L1F = {"id":"1F","ch":1,"t":"Right now: estar + -ando","lv":"B",
 "hook":"Estar + -ando or -iendo is for what is happening this very moment. Spanish uses it less than English does, so knowing when to skip it matters too.",
 "pts":["Estar + gerund: estoy hablando, estás comiendo, está escribiendo.","-ar verbs take -ando (bailando). -er and -ir verbs take -iendo (comiendo, viviendo).","A vowel before -iendo turns it into -yendo: leyendo, oyendo, trayendo, yendo.","-ir stem changers shift in the gerund: durmiendo, pidiendo, diciendo, viniendo, sintiendo.","Pronouns go before estar or on the gerund with an accent: Lo estoy haciendo. Estoy haciéndolo.","Seguir + gerund = still doing: Sigo aprendiendo. Llevar + time + gerund = have been doing: Llevo un año estudiando.","English uses -ing for plans. Spanish uses the present or ir a: I'm leaving tomorrow = Me voy mañana."],
 "mn":"-AR: -ando. -ER and -IR: -iendo. Vowel right before it? -yendo.",
 "trap":"For a plan, «Estoy yendo mañana» sounds wrong. Say «Voy mañana» or «Me voy mañana».",
 "cards":[["What are you doing? (tú)","¿Qué estás haciendo?"],["I'm helping Señorita Rina in the kitchen","Estoy ayudando a la señorita Rina en la cocina"],["Fredo is sleeping","Fredo está durmiendo"],["Emily is reading","Emily está leyendo"],["We're watching the Junior game","Estamos viendo el partido del Junior"],["I'm still learning","Sigo aprendiendo"],["I've been studying Spanish for a year","Llevo un año estudiando español"],["I'm doing it (pronoun first)","Lo estoy haciendo"],["What are they saying?","¿Qué están diciendo?"],["I'm leaving tomorrow","Me voy mañana"]],
 "mcq":[
  ["Tari calls: «¿Qué estás haciendo?» You're eating:",["Estoy comiendo.","Estoy comendo.","Soy comiendo.","Estoy comer."],"-er verbs take -iendo, and the helper is estar: estoy comiendo."],
  ["Emily ___ un libro en la hamaca. (leer)",["está leyendo","está leiendo","es leyendo","está leendo"],"Leer: the i between two vowels becomes y. Leyendo."],
  ["Shh, Fredo ___. (dormir)",["está durmiendo","está dormiendo","está duermiendo","es durmiendo"],"-ir stem changers shift o to u in the gerund: durmiendo."],
  ["Señorita Rina ___ arroz con coco. (hacer)",["está haciendo","está hacendo","es haciendo","está hiciendo"],"Hacer is regular here: haciendo."],
  ["The cake? Emily is making it:",["Lo está haciendo.","Está lo haciendo.","Está haciendo lo.","Lo está hace."],"The pronoun goes before estar, or on the end of the gerund: Lo está haciendo, está haciéndolo."],
  ["Your flight is tomorrow. \"I'm leaving tomorrow\":",["Me voy mañana.","Me estoy yendo mañana.","Estoy yendo mañana.","Me iba mañana."],"Spanish uses the present for plans: me voy mañana."],
  ["\"I've been studying Spanish for a year\":",["Llevo un año estudiando español.","Estoy un año estudiando español.","Soy un año estudiando español.","Llevo un año estudiar español."],"Llevar + time + gerund: llevo un año estudiando."],
  ["Fredo is still in school: Fredo ___ en el colegio.",["sigue estudiando","sigue estudiar","está siguiendo estudiar","sigue estudiado"],"Seguir + gerund = still doing: sigue estudiando."]]};

const L18F = {"id":"18F","ch":18,"t":"Commands at home: sit, pass, stay","lv":"B",
 "hook":"Family life runs on commands: pass the rice, sit down, stay for dinner. Getting the pronoun in the right place makes them sound natural and warm.",
 "pts":["Reflexive tú commands put te on the end: siéntate, cálmate, quédate, acuéstate.","Negative ones move te to the front: no te vayas, no te preocupes, no te sientes.","Usted uses se: siéntese, quédese, no se preocupe.","Pass me: pásame (tú), páseme (usted). Pass it to me: pásamelo.","Let's: vamos a comer, or comamos. ¡Vámonos! = let's get going.","Soften a command with a question: ¿Me pasas la sal? or with porfa.","Costeño ways to say yes to a plan: ¡Hágale! ¡Dale! ¡Listo!"],
 "mn":"Yes: pronoun on the end (siéntate). No: pronoun in front (no te sientes).",
 "trap":"No te sientes = don't sit down. No te sientas comes from sentirse and means don't feel.",
 "cards":[["Sit down (tú)","Siéntate"],["Sit down (usted)","Siéntese"],["Don't go yet (tú)","No te vayas todavía"],["Don't worry (usted)","No se preocupe"],["Pass me the rice (tú)","Pásame el arroz"],["Pass it to me (el arroz)","Pásamelo"],["Let's eat","Vamos a comer"],["Let's get going!","¡Vámonos!"],["Stay for dinner (tú)","Quédate a comer"],["Let's do it! (costeño)","¡Hágale!"]],
 "mcq":[
  ["Tía Tachi offers you a chair (tú): ___ aquí, mijo.",["Siéntate","Siéntete","Te sientas","Sientas te"],"Sentarse, tú command: sienta + te = siéntate."],
  ["Ask Fredo to pass the arepas (tú): ___ las arepas, porfa.",["Pásame","Pásome","Pasarme","Pásalme"],"Pasar, tú command, is pasa. Add me: pásame."],
  ["Tell Señorita Rina \"Don't worry\" (usted):",["No se preocupe.","No te preocupes.","No se preocupa.","No preocúpese."],"Usted takes se, and negative commands use the subjunctive: no se preocupe."],
  ["Emily wants to leave early. Tell her \"Don't go yet\" (tú):",["No te vayas todavía.","No te vas todavía.","No vete todavía.","No te ve todavía."],"Negative tú commands use the subjunctive: no te vayas."],
  ["\"Let's eat!\" to everyone at the table:",["¡Vamos a comer!","¡Vamos comer!","¡Comemos vamos!","¡Vámonos comer!"],"Vamos a + infinitive works as let's: vamos a comer."],
  ["The rice? Ask Fredo to pass it to you (tú):",["Pásamelo.","Pásalome.","Pásame lo.","Lo pásame."],"Indirect before direct, both on the end: pasa + me + lo."],
  ["Tari: «¿Vamos por unas polas?» A costeño yes:",["¡Hágale!","¡Hágalo usted!","¡Hacemos!","¡Haga!"],"¡Hágale! and ¡Dale! both mean let's do it."],
  ["Tell Fredo \"Don't sit there\" (tú): No ___ ahí.",["te sientes","te sientas","sientes te","siéntate"],"Sentarse in the subjunctive is te sientes. Te sientas comes from sentirse (to feel)."]]};

const L19G = {"id":"19G","ch":19,"t":"Making plans: times and days","lv":"A",
 "hook":"Lunch at one, dinner at seven, the beach on Saturday. Plans with the family need clock times and day words, and Colombians count minutes to the hour their own way.",
 "pts":["¿A qué hora...? A la una. A las ocho. A mediodía. A medianoche.","Add the part of the day: a las siete de la mañana, de la tarde, de la noche.","Colombian style before the hour: un cuarto para las cuatro (3:45), diez para las nueve (8:50).","Clock time in the past uses the imperfect: Era la una. Eran las tres.","On Monday = el lunes. On Mondays, every week = los lunes. No en.","Anteayer, ayer, hoy, mañana, pasado mañana. La semana que viene = next week.","On the coast, ahorita can mean right now or in a little while. Ask ¿ya mismo? if timing matters."],
 "mn":"A la una, a las dos. El lunes once, los lunes always.",
 "trap":"Never «en el lunes». On Monday is just «el lunes».",
 "cards":[["What time is lunch?","¿A qué hora es el almuerzo?"],["At one o'clock","A la una"],["At seven in the evening","A las siete de la noche"],["Quarter to four (Colombian)","Un cuarto para las cuatro"],["Ten to nine (Colombian)","Diez para las nueve"],["It was two o'clock","Eran las dos"],["On Saturday","El sábado"],["On Sundays (every week)","Los domingos"],["The day after tomorrow","Pasado mañana"],["Next week","La semana que viene"]],
 "mcq":[
  ["Señorita Rina: «El almuerzo es ___ una.»",["a la","a las","en la","a el"],"One o'clock is singular: a la una."],
  ["Dinner at Tía Tachi's is at 7 p.m.: a las siete ___.",["de la noche","por la noche de","en noche","de noche las"],"Clock times take de la mañana, de la tarde, de la noche."],
  ["3:45 the Colombian way:",["un cuarto para las cuatro","las tres para cuarto","cuarto de las cuatro","las cuatro y cuarto"],"Colombians count back from the next hour: un cuarto para las cuatro."],
  ["\"We're going to the beach on Saturday\":",["Vamos a la playa el sábado.","Vamos a la playa en sábado.","Vamos a la playa en el sábado.","Vamos a la playa sábado el."],"On + day is just el: el sábado."],
  ["Primo Camilo plays fútbol every Tuesday: Camilo juega ___.",["los martes","el martes","en martes","martes los"],"Every week: los martes."],
  ["You got home late last night: ___ las dos de la mañana.",["Eran","Fueron","Son","Estaban"],"Clock time in the past uses the imperfect: eran las dos."],
  ["Emily says the trip is pasado mañana. That's:",["the day after tomorrow","the day before yesterday","tomorrow morning","next week"],"Pasado mañana is the day after tomorrow. Anteayer is the day before yesterday."],
  ["Tari says «ahorita voy». In Cartagena that can mean:",["right now or in a little while","never","yesterday","in exactly one hour"],"Ahorita stretches on the coast. Ask ¿ya mismo? if timing matters."]]};

const L9F = {"id":"9F","ch":9,"t":"Look-alike verbs: know and ask","lv":"B",
 "hook":"English has one verb where Spanish has two. People still understand the wrong one, but the right one sounds like you live here.",
 "pts":["Saber = know a fact, or know how to: Sé tu número. Sé bailar.","Conocer = know a person or a place, be familiar with: Conozco a Tari. Conozco Cartagena.","Conocer also means to meet for the first time: Quiero conocer a tu tía.","People take the personal a: conozco a Emily.","Pedir = ask for something you want: Pido un tinto. Preguntar = ask a question: Pregunto la hora.","Preguntar por = ask about someone: Señorita Rina preguntó por ti.","Poder = can right now (able, allowed). Saber + infinitive = can as a skill: ¿Sabes nadar? ¿Puedes nadar hoy?"],
 "mn":"Saber: facts and skills. Conocer: people and places. Pedir: you want a thing. Preguntar: you want an answer.",
 "trap":"«Sé a Emily» is wrong. People are conocer: conozco a Emily.",
 "cards":[["I know how to dance salsa","Sé bailar salsa"],["I know Emily's family","Conozco a la familia de Emily"],["Do you know where the beach is?","¿Sabes dónde está la playa?"],["Do you know Getsemaní? (been there)","¿Conoces Getsemaní?"],["I'm going to ask for the bill","Voy a pedir la cuenta"],["I'm going to ask what time it is","Voy a preguntar qué hora es"],["Señorita Rina asked about you","La señorita Rina preguntó por ti"],["Can you swim today? (allowed, able)","¿Puedes nadar hoy?"],["Do you know how to swim?","¿Sabes nadar?"],["I want to meet your aunt","Quiero conocer a tu tía"]],
 "mcq":[
  ["You've met Tari many times: Yo ___ a Tari.",["conozco","sé","sabo","conoco"],"People take conocer: conozco a Tari."],
  ["Emily asks if you dance champeta. You know how: Sí, ___ bailar champeta.",["sé","conozco","sabo","conozco a"],"Know how to = saber + infinitive: sé bailar."],
  ["At the restaurant, you ___ la cuenta.",["pides","preguntas","preguntas por","pedes"],"Asking for something you want is pedir."],
  ["You want to know the time, so you ___ la hora.",["preguntas","pides por","preguntes","pedes"],"Asking a question is preguntar."],
  ["Señorita Rina wanted to know how you were: Ella ___ por ti.",["preguntó","pidió","supo","conoció"],"Preguntar por = ask about someone."],
  ["\"Do you know where the bakery is?\"",["¿Sabes dónde está la panadería?","¿Conoces dónde está la panadería?","¿Sabes a la panadería?","¿Conoces dónde es la panadería?"],"Where something is counts as a fact: saber."],
  ["\"I want to meet your aunt Tachi\":",["Quiero conocer a tu tía Tachi.","Quiero saber a tu tía Tachi.","Quiero conocer tu tía Tachi a.","Quiero sabe a tu tía Tachi."],"Conocer for meeting someone, with the personal a."],
  ["Fredo hurt his leg. He knows how to play, but today: Hoy no ___ jugar.",["puede","sabe","conoce","pide"],"Able right now is poder. Saber is the skill, and he still has it."]]};

const L9G = {"id":"9G","ch":9,"t":"Look-alike verbs: take, leave, play, spend","lv":"B",
 "hook":"Six more pairs where English uses one verb. They come up every day at the house and around town.",
 "pts":["Llevar = take someone or something somewhere: Te llevo al aeropuerto. Tomar = take in hand, drink, take transport: Tomo un tinto. Tomamos un taxi.","Salir = leave a place: Salgo de la casa. Dejar = leave something behind, or let: Dejé las llaves. Déjame ver.","Volver = come back: Vuelvo a las seis. Devolver = give back: Te devuelvo el cargador.","Jugar = play a game or sport: Jugamos fútbol. Tocar = play an instrument, or touch: ¿Quién toca la batería?","Gastar = spend money: Gasté mucho. Pasar = spend time: Pasamos el día en la playa.","Tener que = have to: Tengo que trabajar. Deber = should: Debes descansar. Deberías is softer."],
 "mn":"Money is gastar, time is pasar. Games are jugar, music is tocar.",
 "trap":"«Gastamos el día en la playa» sounds like you wasted it. Time is pasar: pasamos el día.",
 "cards":[["I'll take you to the airport","Te llevo al aeropuerto"],["Let's take a taxi","Tomemos un taxi"],["I left my phone at Baye's","Dejé el celular donde Baye"],["I leave work at five","Salgo del trabajo a las cinco"],["I'll be back at six","Vuelvo a las seis"],["I'll give you back your charger","Te devuelvo el cargador"],["Who plays the drums?","¿Quién toca la batería?"],["We spent a lot at the market","Gastamos mucho en el mercado"],["We spent the day at the beach","Pasamos el día en la playa"],["I have to work tomorrow","Tengo que trabajar mañana"]],
 "mcq":[
  ["Tari offers to drive you to the airport: Yo te ___ al aeropuerto.",["llevo","tomo","dejo de","salgo"],"Taking someone somewhere is llevar."],
  ["\"Let's take a taxi to Manga\":",["Tomemos un taxi a Manga.","Llevemos un taxi a Manga.","Pasemos un taxi a Manga.","Dejemos un taxi a Manga."],"Transport is tomar. In Colombia coger un taxi is normal too."],
  ["You forgot your phone at Señorita Rina's: ___ el celular en su casa.",["Dejé","Salí","Volví","Devolví"],"Leaving something behind is dejar."],
  ["\"I leave the house at seven\":",["Salgo de la casa a las siete.","Dejo de la casa a las siete.","Salgo la casa a las siete.","Dejo a la casa a las siete."],"Leaving a place is salir de."],
  ["Fredo borrowed your charger. He says: Mañana te lo ___.",["devuelvo","vuelvo","vuelvo a","paso de"],"Giving something back is devolver. Volver is coming back yourself."],
  ["At the party: ¿Quién ___ la batería?",["toca","juega","juega a","gasta"],"Instruments take tocar."],
  ["You were at Playa Blanca all day: ___ todo el día en la playa.",["Pasamos","Gastamos","Tomamos","Llevamos"],"Time is pasar. Gastar is for money."],
  ["Emily says you look tired. \"You should rest\":",["Deberías descansar.","Tienes descansar.","Debes que descansar.","Tienes de descansar."],"Deber gives advice (should). Tener que is a must, and it needs the que."]]};

module.exports = function (s) {
  const after = (id, obj) => { if (s.includes('{"id":"' + obj.id + '"')) return; const k = '{"id":"' + id + '",'; const i = s.indexOf(k); if (i < 0 || s.indexOf(k, i + 1) >= 0) throw new Error('lessons3 anchor ' + id);
    let d = 0, j = i, q = false; for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === '\\') j++; else if (c === '"') q = false; continue; } if (c === '"') q = true; else if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
    s = s.slice(0, j + 1) + ',' + JSON.stringify(obj) + s.slice(j + 1); };
  after('1E', L1F); after('18E', L18F); after('19F', L19G); after('9E', L9F); after('9F', L9G);
  /* 17C taught the past subjunctive inside a B1 lesson. Course syllabi put it at B2, so it moves to its own lesson 17F,
     which the runtime holds back until level 4 (LATE in emp_rt.js). 17C keeps doubt, not-yet time, unknowns and aunque. */
  if (!s.includes('{"id":"17F"')) {
    const k = '{"id":"17C",'; const i = s.indexOf(k); if (i < 0) throw new Error('lessons3: no 17C');
    let d = 0, j = i, q = false; for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === '\\') j++; else if (c === '"') q = false; continue; } if (c === '"') q = true; else if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
    const o = JSON.parse(s.slice(i, j + 1));
    const past = m => /imperfect subjunctive|pluperfect/i.test(m[2]);
    const pastC = c => /ayudara|fuera|tuviera|vinieras|hubiera/.test(c[1]);
    const L17F = {"id":"17F","ch":17,"t":"The past subjunctive: -ra forms","lv":"C",
      "hook":"When the trigger is in the past, the subjunctive moves to the past too. Quiero que vengas becomes Quería que vinieras. Como si and unreal si clauses use it as well.",
      "pts":["Form: take the ellos preterite, drop -ron, add -ra: hablaron becomes hablara, tuvieron becomes tuviera, fueron becomes fuera.","Past trigger, past subjunctive: Le pedí que me ayudara. Me alegré de que vinieras.","Como si always takes it: Habla como si fuera el jefe.","Unreal now: Si tuviera tiempo, iría a la playa (si + -ra form, then the conditional).","Unreal past: Si hubiera estudiado, habría aprobado."],
      "mn":"Past trigger, -ra ending.",
      "trap":"Never «si tendría». After si, use the -ra form: si tuviera.",
      "cards":o.cards.filter(pastC).concat([["I wanted you to come","Quería que vinieras"],["If I had time, I'd go to the beach","Si tuviera tiempo, iría a la playa"],["If I had known, I would have come","Si hubiera sabido, habría venido"]]),
      "mcq":o.mcq.filter(past).concat([["Señorita Rina wanted you to eat more: Quería que ___ más.",["comieras","comas","comías","comerías"],"A past trigger (quería que) takes the past subjunctive: comieras."]])};
    o.t = "Doubt, not-yet, and unknowns";
    o.lv = "B";
    o.hook = "Doubt, things that haven't happened yet, and unknown things all take the subjunctive. No creo que diga la verdad. Cuando llegue, te llamo. Busco un apartamento que sea barato.";
    o.pts = o.pts.filter(p => !/^Past subjunctive/.test(p));
    o.cards = o.cards.filter(c => !pastC(c));
    o.mcq = o.mcq.filter(m => !past(m));
    s = s.slice(0, i) + JSON.stringify(o) + ',' + JSON.stringify(L17F) + s.slice(j + 1);
  }
  return s;
};
