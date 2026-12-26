/* p122_gente (s122/123, Método Parche): 🧑‍🤝‍🧑 La gente del barrio.
   An offline, procedural "AI": seeded (mulberry32) character generator + template-grammar conversations with slot filling.
   EVERY generated person is visibly marked 🎲 «Gente del barrio · al azar» (story cast never is; legend in «Tu gente»).
   Each ROLE has a function that fires after a chat whatever the answers were (a better chat gives a slightly better version);
   the personality flavors it. Return visits, friendship (no loss), album, surprise spawns (HZgente123.surprise()).
   Text only: no TTS, no typing, no timers on answers. State: st.p122.gente. Test hook: window.HZp122_gente_test. */
(function(){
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
const VM=()=>window.HZvm88||window.VMAP||{};
const E=t=>{try{return esc(String(t))}catch(_){return String(t)}};
/* ---------- rng ---------- */
function mb32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(R,a)=>a[Math.floor(R()*a.length)];
function shuf(R,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* ---------- data: names ---------- */
const FN_F=["Yeimy","Edith","Yurleidis","Marlenis","Dayana","Yaneth","Leidy","Shirley","Maira","Nayibe","Karina","Yoleida","Rosalba","Miladys","Luz Marina","Ingrid","Katerine","Yuleisy","Carmenza","Nelfa","Zuleima","Doris","Lizeth","Mayerlis","Aura","Ligia","Esneda","Dilia","Yamile","Candelaria"];
const FN_M=["Wilmer","Jhon Jairo","Wilfran","Duván","Anderson","Edwin","Jader","Eliécer","Rafael","Hernán","Yeison","Brayan","Ómar","Samir","Jaime","Cheo","Eder","Elkin","Fidel","Gustavo","Heriberto","Ismael","Kevin","Leonel","Nelson","Orlando","Pedro","Rubén","Yeferson","Aldemar"];
const NK_M=["el Mono","el Flaco","el Gordo","el Pelao","el Negro","el Mello","el Cachaco","el Gato","el Pescao","el Tigre","el Chato"];
const NK_F=["la Chula","la Flaca","la Negra","la Mona","la Gorda","la Pelá","la Chiqui","la Mami","la Reina","la Gata"];
const BARRIOS=[["Getsemaní","#e9a23b"],["Manga","#5aa6c9"],["Bocagrande","#6fbf8f"],["La Boquilla","#d9774a"],["Torices","#b07ac9"],["El Pozón","#c9b24a"],["San Diego","#e27a8a"],["Crespo","#7fa6e0"],["Pie de la Popa","#8fc46a"],["Olaya Herrera","#d98a5a"]];
/* ---------- data: personalities (o = openers: npc, en, best, alt, off, why) ---------- */
const PERS={
 mamador:{m:"Mamador de gallo",f:"Mamadora de gallo",en:"Teaser",jobs:null,top:["junior","calor","musica","fiesta"],
  pre:[["¡Ajá, mi llave!","Hey, buddy!"],["No te me pongas serio.","Don't get serious on me."]],
  tag:[["Toma, pero no te acostumbres, ¿oíste?","Here, but don't get used to it, hear me?"]],
  frases:[["Mamar gallo es una forma de cariño.","Teasing is a way of affection."],["A mal tiempo, buena cara.","Face bad times with a good face."]],catch:["¡Ni de vainas!","¡Qué va, mi llave!"],
  rx:{fit:[["¡Eso, mi llave! Ya hablas como uno de nosotros.","That's it, buddy! You already talk like one of us."],["Jajaja, ¡no joda, qué bien!","Hahaha, no way, how good!"]],off:[["Jajaja, ¡eche, qué cosa tan rara! Pero te perdono.","Hahaha, what a weird thing! But I forgive you."],["Ajá, ¿y eso qué fue? Bueno, sigamos.","Huh, what was that? Well, let's go on."]]},
  o:[["¡Eche, mi llave! Esa cara de turista no te la quita nadie, ¿cierto?","Hey buddy! Nobody can take that tourist face off you, right?","Ajá, pero ya casi hablo como ustedes, ¿cierto?","Jajaja, tú sí eres mamador de gallo, mi vale.","Disculpe, señor, ¿usted me está faltando al respeto?","He's teasing, not insulting: play along."],
     ["Ajá, ¿y a ti quién te prestó esa camisa tan bonita?","So, who lent you that pretty shirt?","Me la prestó la brisa de Cartagena, mi llave.","Jajaja, tú sí no perdonas una.","Muchas gracias por su atención a mi vestuario.","Teasing is friendly here: answer with a joke, not a speech."]]},
 chismosa:{m:"Chismoso",f:"Chismosa",en:"Gossip",jobs:null,top:["chisme","familia","perro","fiesta"],
  pre:[["Psst, ven acá.","Psst, come here."],["Hablando bajito...","Whispering..."]],
  tag:[["Y de pasadita te cuento algo.","And by the way, let me tell you something."]],
  frases:[["Pueblo chiquito, infierno grande.","Small town, big gossip."],["Ojos que no ven, corazón que no siente.","Out of sight, out of mind."]],catch:["Pero no digas que yo te dije.","¡Eso me lo contaron anoche!"],
  rx:{fit:[["Ay, sí, tú sí me entiendes, mi vale.","Oh yes, you really get me, my friend."],["Eso, eso, así me gusta.","That's it, I like that."]],off:[["Mmm, bueno, pero baja la voz, que nos oyen.","Mmm, ok, but lower your voice, they'll hear us."],["Ay, no entendí, pero sigo contándote.","Oh, I didn't get it, but I'll keep telling you."]]},
  o:[["Psst, ven acá. ¿Ya te contaron lo que pasó en {b}?","Psst, come here. Did they tell you what happened in {b}?","No, cuéntame, que yo no sé nada.","Ay, no, ¿qué pasó? Dime.","Yo tengo que irme a comprar mi pasaje.","A non sequitur kills the gossip: ask for more."],
     ["Qué bueno verte. Ven, que tengo un chisme calientico.","So good to see you. Come, I have a hot piece of gossip.","Ajá, cuéntame, que ya me dio curiosidad.","Ay, dime ya, que me muero de la intriga.","No me interesa su vida, señora.","Gossip is a gift: show interest."]]},
 filosofo:{m:"Filósofo de esquina",f:"Filósofa de esquina",en:"Street philosopher",jobs:["pescador","lotero","tendero","mototaxista","peluquero","champetero","cochero","guia","raspao","abuela"],top:["lluvia","ahorita","familia","calor"],
  pre:[["Escucha bien, mi llave.","Listen well, buddy."],["Piénsalo un ratico.","Think about it a moment."]],
  tag:[["Y recuerda: lo bueno llega con calma.","And remember: good things come slowly."]],
  frases:[["Con calma y con sabor.","With calm and with flavor."],["El mar no tiene afán.","The sea is in no hurry."]],catch:["Así es la vida, mi llave.","Todo pasa, todo llega."],
  rx:{fit:[["Eso mismo pienso yo. Tienes buen oído.","That's just what I think. You have a good ear."],["Mira qué sabio, y tan joven.","Look how wise, and so young."]],off:[["Hmm, es una forma de verlo.","Hmm, that's one way to see it."],["La vida da muchas vueltas, ya lo entenderás.","Life makes many turns, you'll understand."]]},
  o:[["Mire, mi llave, como digo yo: el que no madruga a la sombra, se achicharra al sol.","Look, buddy, as I always say: who doesn't get to the shade early fries in the sun.","Qué verdad tan grande, eso lo voy a anotar.","Ajá, tiene razón. ¿Y eso quién lo dijo?","¿Cuánto cuesta un jugo de corozo?","Answer the thought before you change the subject."],
     ["La vida en {b} es como el mar: unos días suave, otros días bravo.","Life in {b} is like the sea: some days calm, some rough.","Cierto, y hoy parece que está suave, ¿no?","Uy, qué bonito dicho. Ahí uno aprende.","Jajaja, yo no entiendo, mejor me voy.","Walking off from a wise remark is rude: nod and add a thought."]]},
 enamoradizo:{m:"Enamoradizo",f:"Enamoradiza",en:"Hopeless romantic",jobs:null,top:["musica","fiesta","comida","familia"],
  pre:[["Ay, qué lindo día.","Aww, what a lovely day."],["Con el corazón contento...","With a happy heart..."]],
  tag:[["Con todo el cariño del mundo, ¿sí?","With all the love in the world, ok?"]],
  frases:[["El que quiere, puede.","Where there's a will, there's a way."],["Amor con amor se paga.","Love is repaid with love."]],catch:["¡Ay, qué bonito!","¡Qué amor tan grande!"],
  rx:{fit:[["¡Ay, qué bueno que me entiendes!","Oh, how good that you get me!"],["¡Qué lindo conversar contigo!","How lovely to talk with you!"]],off:[["Ay, bueno, no importa, igual me caes bien.","Oh well, no matter, I like you anyway."],["Jajaja, qué cosas dices, pero me caes bien.","Hahaha, the things you say, but I like you."]]},
  o:[["Ay, ¡qué sonrisa tan bonita! Perdona, es que hoy ando enamorao de todo.","Oh, what a pretty smile! Sorry, today I'm in love with everything.","Jajaja, qué lindo, gracias, ¿y por qué tan contento?","Ay, gracias. Usted sí es muy simpático.","¿Me puede decir dónde queda el cajero?","Meet warmth with warmth, not with a random request."],
     ["Hoy el cielo está lindo, la gente está linda... ¡todo está lindo!","Today the sky is lovely, people are lovely... everything is lovely!","Ajá, se te nota la felicidad, mi vale.","Jajaja, qué bueno, me contagiaste.","Qué aburrido eres, la verdad.","Joy deserves joy back."]]},
 paisa:{m:"Superpaisa de visita",f:"Superpaisa de visita",en:"Paisa visitor",jobs:["turista"],top:["comida","calor","direcc","precio"],
  pre:[["Ey, parce.","Hey, buddy."],["¡Uy, qué bacano!","Wow, how cool!"]],
  tag:[["Hágale pues, y que le rinda.","Go for it, make it count."]],
  frases:[["¿Qué más, pues?","What's up, then?"],["Hágale, que no pasa nada.","Go ahead, nothing will happen."]],catch:["¡Hágale, pues!","¡Qué chimba de ciudad!"],
  rx:{fit:[["¡Eso, parce! Usted sí se defiende.","That's it, buddy! You can hold your own."],["¡Qué bacano, hágale pues!","How cool, go for it!"]],off:[["Ah, no entendí muy bien, pero listo.","Ah, I didn't quite get it, but ok."],["Jajaja, ¿cómo así? Bueno, sigamos.","Hahaha, how so? Well, let's go on."]]},
  o:[["¿Qué más, parce? ¿Usted sabe dónde se come bueno por acá, pues?","What's up, buddy? Do you know where to eat well around here?","¡Claro! Aquí en {b} hay un sitio muy bueno.","Ajá, siga derecho y pregunte por la fritanga.","No sé, pregúntele a otro.","Helping a lost visitor is local pride: be generous."],
     ["¡Uy, qué calor tan berraco! ¿Aquí siempre es así, pues?","Wow, what brutal heat! Is it always like this here?","Sí, aquí siempre es así, ya uno se acostumbra.","Ajá, bienvenido a Cartagena, mi vale.","No, en realidad hace frío, usted está loco.","Agree about the heat: it's the shared enemy."]]},
 rolo:{m:"Rolo turista",f:"Rola turista",en:"Bogotá tourist",jobs:["turista"],top:["direcc","precio","ahorita","calor"],
  pre:[["Con permiso.","Excuse me."],["Listo, perfecto.","Okay, perfect."]],
  tag:[["Muy amable, de verdad.","Very kind, truly."]],
  frases:[["¡Uy, qué boleta!","Oh, how embarrassing! (Bogotá)"],["Con mucho gusto.","With great pleasure."]],catch:["Listo, perfecto.","¡Uy, qué boleta!"],
  rx:{fit:[["Perfecto, muchas gracias, qué amable.","Perfect, thank you, how kind."],["Listo, entendí, muy bien.","Okay, got it, very good."]],off:[["Mmm, no sé si entendí, pero gracias.","Mmm, not sure I got it, but thanks."],["¿Cómo así? Bueno, no importa.","How so? Well, never mind."]]},
  o:[["Buenas tardes. Disculpe, ¿usted sabe cómo llegar a la Torre del Reloj?","Good afternoon. Excuse me, do you know how to get to the Clock Tower?","Claro, siga derecho y ahí la ve, es imposible perderse.","Con gusto, camine por aquí hasta la plaza.","No sé, no hablo con extraños.","A courteous visitor gets a courteous answer."],
     ["Hola, buenas. Qué ciudad tan hermosa, ¿cierto? ¿Usted vive acá?","Hello. What a beautiful city, right? Do you live here?","Sí, vivo aquí en {b}. ¡Bienvenido!","Ajá, aquí nací y aquí me quedo.","Mejor hablemos otro día, que ahorita no tengo tiempo.","A friendly question deserves a friendly answer."]]},
 abuela:{m:"Abuelo dulce",f:"Abuela dulce",en:"Sweet grandma",jobs:["abuela"],top:["familia","comida","lluvia","perro"],
  pre:[["Ay, mi amor.","Oh, my dear."],["Dios te bendiga.","God bless you."]],
  tag:[["Y llévate esto, que no cuesta nada.","And take this, it costs nothing."]],
  frases:[["Dios aprieta pero no ahorca.","God tests you, but never past what you can bear."],["En esta casa siempre hay un plato más.","In this house there is always one more plate."],["Más vale tarde que nunca.","Better late than never."]],catch:["Dios te bendiga, mi amor.","Come, que está calientico."],
  rx:{fit:[["Ay, qué educación tan bonita, Dios te bendiga.","Oh, such lovely manners, God bless you."],["Eso es, mi amor, así se habla.","That's it, my dear, that's how you talk."]],off:[["Ay, mi amor, bueno, no pasa nada.","Oh, my dear, well, it's nothing."],["Jajaja, qué ocurrencias, pero te quiero igual.","Hahaha, such ideas, but I love you anyway."]]},
  o:[["Ay, mi amor, ven, siéntate un ratico. ¿Ya almorzaste?","Oh my dear, come, sit a while. Did you have lunch?","Todavía no, ¿qué hay de comer?","Sí, señora, ya almorcé, muchas gracias.","No pienso comer nada, déjeme en paz.","Warmth from a grandma is answered with warmth."],
     ["Que Dios te bendiga, mi amor. ¿Cómo amaneciste hoy?","God bless you, my love. How did you wake up today?","Bien, gracias a Dios, ¿y usted cómo amaneció?","Amanecí con mucha hambre, seño.","Mal, y no me pregunte más.","Asking back how they are is basic courtesy."]]}
};
const PKEYS=Object.keys(PERS);
/* ---------- data: jobs (each has a function) ---------- */
const J=(id,ic,m,f,age,fes,fen,o)=>Object.assign({id,ic,m,f,age,fes,fen},o||{});
const JOBS=[
 J("palenquera","🍉","palenquero","palenquera",[30,75],"te vende fruta y te enseña su nombre","sells you fruit and teaches its name",{fOnly:1}),
 J("mototaxista","🛵","mototaxista","mototaxista",[20,55],"te lleva gratis","a free ride toward your goal"),
 J("lotero","🎟","lotero","lotera",[35,70],"te regala un billete del chance","hands you a free chance ticket"),
 J("pescador","🎣","pescador","pescadora",[22,70],"hace trueque de palabras de pescado","fish-word trade"),
 J("champetero","🎧","picotero","picotera",[18,45],"pone música y te da un empujón de progreso","a party moment with a progress boost"),
 J("raspao","🍧","vendedor de raspao","vendedora de raspao",[18,60],"te da un raspao que te sube el progreso","a shaved ice that boosts your progress"),
 J("abuela","👵","abuelo en la terraza","abuela en la terraza",[62,85],"te enseña una frase de la casa","teaches a house phrase",{fOnly:1}),
 J("estudiante","🎒","estudiante","estudiante",[16,24],"te da una pista de patrón (como en Detective)","a pattern hint, Detective style"),
 J("policia","👮","policía turístico","policía turística",[24,50],"te da direcciones y una mini lección de «usted»","directions and a mini «usted» lesson"),
 J("minutos","📱","vendedor de minutos","vendedora de minutos",[18,50],"te deja «llamar» a Emily","lets you «call» Emily for encouragement"),
 J("peluquero","💈","peluquero","peluquera",[22,60],"te cuenta un chisme y te regala algo pa' la cabeza","a gossip plus a new hat or cap"),
 J("tendero","🏪","tendero","tendera",[30,70],"te da la ñapa","gives you the ñapa (a little extra)"),
 J("cochero","🐴","cochero","cochera",[25,65],"te hace un paseo con dato de la ciudad","a carriage tour with a city fact"),
 J("guia","🏰","guía de la muralla","guía de la muralla",[20,55],"te cuenta la historia de la muralla","tells you the wall's history"),
 J("turista","🧳","turista","turista",[22,60],"te enseña cómo hablan en su tierra","teaches how they talk back home")
];
const JBY={};JOBS.forEach(j=>JBY[j.id]=j);
const GENJ=JOBS.filter(j=>j.id!=="turista");
const QUIRKS=[["siempre se abanica con un periódico","always fans with a newspaper"],["cuenta chistes malos y se ríe primero","tells bad jokes and laughs first"],["silba champeta mientras habla","whistles champeta while talking"],["te llama «mi llave» aunque no sepa tu nombre","calls you «mi llave» without knowing your name"],["lleva un termo de tinto a todas partes","carries a thermos of coffee everywhere"],["mira el celular cada cinco segundos","checks the phone every five seconds"],["habla de su perro Chispa con todo el mundo","talks about their dog Chispa to everyone"],["guiña el ojo después de cada frase","winks after every sentence"],["te ofrece algo de comer apenas te ve","offers you food the second they see you"],["habla muy bajito cuando va a chismear","speaks very softly when about to gossip"],["se rasca la cabeza antes de contestar","scratches their head before answering"],["lleva un radio con vallenato a todo volumen","carries a radio blasting vallenato"]];
const CATCH=[["¡Ni de vainas!","No way!"],["Tranquilo, que no pasa nada.","Relax, nothing's wrong."],["Eso es lo que hay.","That's what there is."],["¡Qué va, mi llave!","No way, buddy!"],["A la orden, siempre.","At your service, always."],["¡Dios es grande!","God is great!"],["Todo bien, todo bien.","All good, all good."],["¡Ajá, ¿y qué?!","So what?!"],["Pa' lante, que pa' atrás asustan.","Forward, backward is scary."],["Más claro no canta un gallo.","Couldn't be clearer."],["¡No joda!","No kidding!"],["Qué pena con usted.","Sorry about that."]];
/* ---------- conversation grammar: variant = [npc, en, best, alt, off] ---------- */
const FOODS=["una arepa de huevo","un mote de queso","un patacón","un jugo de corozo","una cocada","un pescado frito"];
const PRICES=["mil quinientos","dos mil","tres mil","cinco mil","ocho mil","diez mil"];
const RIVALS=["el Nacional","el América","el Santa Fe","el Tolima"];
const TOPICS={
 calor:{ic:"🥵",es:"el calor",w:"Complaining about the heat together is the national bonding sport.",t:[
  [["¡Eche, qué calor! Yo creo que hoy el sol bajó a {b} a pasear.","Wow, what heat! I think the sun came down to {b} for a stroll.","Uy, sí, esto está insoportable, me estoy derritiendo.","Ajá, ¿y esa brisa que no llega?","A mí me encanta el frío, ¿usted no tiene una chaqueta?"],
   ["Ay, mi vale, con este solazo hasta las iguanas buscan sombra.","My friend, in this blazing sun even the iguanas look for shade.","Jajaja, cierto, y uno sin abanico, qué pena.","Pues sí, ahorita toca tomar algo bien frío.","Yo pensé que Cartagena era una ciudad fría."]],
  [["¿Y tú qué haces para aguantar este calor?","And what do you do to survive this heat?","Me tomo un jugo de corozo bien helado.","Me meto a la sombra y me abanico.","Yo no hablo del clima, es muy aburrido."],
   ["Dicen que hoy llegamos a treinta y cinco grados. ¿Tú te la aguantas?","They say we hit thirty-five degrees today. Can you take it?","Me la aguanto, pero necesito un raspao ya.","Qué va, yo ya estoy es chorreando.","Treinta y cinco pesos, ¿y eso cuánto es?"]],
  [["El secreto es un raspao de limón y sentarse a la sombra, ¿cierto?","The secret is a lemon shaved ice and sitting in the shade, right?","Cierto, con eso uno sobrevive hasta diciembre.","Ajá, mañana lo intento a ver qué tal.","Yo mejor me voy a la nieve, mi llave."],
   ["Bueno, por lo menos en la noche refresca, ¿no te parece?","Well, at least it cools off at night, don't you think?","Sí, en la noche la brisa del mar ayuda mucho.","Un poquito, aunque yo sudo igual.","Yo no salgo de noche, qué miedo."]]]},
 junior:{ic:"⚽",es:"el partido del Junior",w:"Teasing about the team is fine; dismissing football is not.",t:[
  [["¿Viste el partido del Junior anoche? Lo' pelao' todavía están bravos.","Did you see the Junior game last night? The guys are still mad.","No lo vi completo, pero me dijeron que estuvo duro.","Sí lo vi, ¡qué sufrimiento, mi llave!","No me interesa el fútbol, qué aburrimiento."],
   ["Este domingo juega el Junior y yo ya tengo la camiseta lista. ¿Y tú, con quién vas?","This Sunday Junior plays and my shirt is ready. And you, who do you root for?","Voy con el Junior, claro, ¡ahora soy tiburón!","Con el Junior, mi llave, para no quedar mal.","Yo voy con el que gane, no me importa."]],
  [["Dicen que el técnico no sabe ni qué hacer. ¿Tú qué piensas?","They say the coach doesn't even know what to do. What do you think?","Yo creo que el equipo necesita un buen delantero.","Pues, a mí me parece que juegan bonito, pero les falta gol.","Yo pienso que hoy va a llover en Madrid."],
   ["Mi hijo dice que el Junior le gana a {r} fácil. Yo no sé, ¿tú qué crees?","My son says Junior beats {r} easily. I don't know, what do you think?","Fácil no, pero el Junior juega mejor en casa.","Ajá, ojalá, pero ese partido va a estar parejo.","No sé quién es {r}, ni me interesa."]],
  [["Bueno, el domingo lo vemos juntos en la tienda, con una fría. ¿Te animas?","Well, Sunday we watch it together at the shop, with a cold drink. Are you in?","¡Claro, me animo! ¿A qué hora empieza?","Listo, ahí nos vemos, mi llave.","No, gracias, yo con ustedes no me siento."],
   ["Cuando juega el Junior, la calle se llena de gente con camiseta. ¿Tú tienes camiseta?","When Junior plays, the street fills with people in shirts. Do you have a shirt?","Todavía no, ¿dónde puedo comprar una buena?","Sí, me la regaló un amigo, mi vale.","No uso camisetas, eso es para niños."]]]},
 precio:{ic:"💸",es:"el precio de las cosas",w:"Prices are a chat, not a fight: haggle with a smile.",t:[
  [["Mi llave, todo está carísimo: una bolsa de agua ya me cuesta dos mil pesos.","Buddy, everything is so expensive: a bag of water costs me two thousand pesos now.","Uy, sí, todo está por las nubes, qué pena.","¿Dos mil pesos por una bolsa de agua? ¡No joda!","Eso es barato, qué exagerado usted."],
   ["Ajá, ¿y tú cuánto pagaste por esa gorra? Se ve cara.","So how much did you pay for that cap? It looks pricey.","Pagué {p} pesos, pero creo que me engañaron.","Fue un regalo, mi llave, no pagué nada.","¿Usted siempre mira lo que pagan los demás?"]],
  [["Si compras dos, te hago el precio de {p} pesos. A la orden.","If you buy two, I'll give you the price of {p} pesos. At your service.","Listo, deme dos, por favor.","¿Me puede hacer un descuentico, mi vale?","Eso es una estafa, yo no compro nada aquí."],
   ["Para ti, que eres de la casa, te lo dejo en {p} pesos, y no se habla más.","For you, who are family, I'll leave it at {p} pesos, no more talk.","Gracias, qué amable, eso sí me conviene.","Ajá, trato hecho, usted sí es buena gente.","Le doy la mitad y se queda callado."]],
  [["Gracias por comprar, que Dios te bendiga y vuelve pronto.","Thanks for buying, God bless you, come back soon.","A usted, mi vale, que le vaya muy bien.","Vuelvo mañana, que usted atiende muy bien.","No vuelvo más, ese precio fue un robo."],
   ["¿Necesitas algo más? Tengo agua, gaseosa y confites.","Need anything else? I have water, soda and candy.","No, gracias, con eso estoy bien.","Sí, deme unos confites, por favor.","Eso no es lo que pedí, ¡qué falta de respeto!"]]]},
 chisme:{ic:"🤫",es:"el chisme",w:"Gossip etiquette: show curiosity, keep it secret.",t:[
  [["¿Supiste que la hija de doña Nelfa se va a casar? Pero no digas nada.","Did you hear Doña Nelfa's daughter is getting married? But don't say anything.","¿De verdad? Qué bueno, y ¿con quién?","Mis labios están sellados, cuéntame más.","Eso me lo voy a contar a todo el mundo ahorita."],
   ["Psst, el vecino de {b} anda con una vaina rara. ¿Tú no has visto nada?","Psst, the neighbor from {b} is up to something odd. Haven't you seen anything?","No he visto nada, pero cuéntame qué pasó.","Ajá, ahora que lo dices, ayer vi algo raro.","Yo no chismeo, qué falta de educación la suya."]],
  [["Dicen que se mudó de repente y que dejó hasta el perro. ¿Tú qué opinas?","They say he moved suddenly and even left the dog. What do you think?","Pobre perro, ojalá alguien lo cuide bien.","Qué raro, pero a veces la gente tiene sus razones.","Pregúntele al perro, yo no sé nada."],
   ["Y lo mejor es que todo el barrio ya lo sabe, menos la mamá. ¡Imagínate!","And the best part: the whole barrio knows, except the mom. Imagine!","¡No joda! ¿Y quién le va a contar?","Ay, qué pena con la señora, pobrecita.","Qué bueno, ya me cansé de este tema."]],
  [["Bueno, ya te conté demasiado. Esto queda entre tú y yo, ¿cierto?","Well, I told you too much. This stays between you and me, right?","Cierto, entre tú y yo, te lo prometo.","Descuida, que yo soy una tumba.","Ya se lo conté a tres personas, mi vale."],
   ["Si te enteras de algo nuevo, ven y me cuentas, ¿sí? Yo estoy aquí todos los días.","If you learn something new, come tell me, ok? I'm here every day.","Claro, apenas me entere, vengo y te cuento.","Listo, trato hecho, nos vemos por aquí.","Yo no vengo a chismear, yo vengo a trabajar."]]]},
 direcc:{ic:"🧭",es:"cómo llegar",w:"Giving directions kindly (and slowly) is a point of pride.",t:[
  [["Si vas al mercado de Bazurto, coge una buseta y bájate donde veas mucha gente, ¿me entiendes?","If you go to Bazurto market, take a minibus (buseta) and get off where you see lots of people, got it?","Entendí, una buseta y bajarme donde haya mucha gente.","Más o menos, ¿puede repetirlo más despacio, por favor?","Yo no cojo busetas, qué asco."],
   ["Si buscas la muralla, sigue derecho y dobla a la derecha en la plaza, ¿entendiste?","If you look for the wall, go straight and turn right at the plaza, understood?","Entendí: derecho y a la derecha en la plaza.","Más o menos, ¿me lo repite, por favor?","No, usted explica muy mal, mejor pregunto en otro lado."]],
  [["Y ojo con el sol, que a esta hora pica fuerte. Llévate una gorra.","And watch the sun, it stings at this hour. Take a cap.","Gracias por el consejo, ahora me compro una.","Ajá, ¿y dónde venden gorras por aquí?","¿Y a usted quién le pidió consejos?"],
   ["Si te pierdes, pregunta por el Parque de Bolívar, todos saben dónde queda.","If you get lost, ask for Parque de Bolívar, everyone knows it.","Perfecto, ya me lo anoté, muchas gracias.","Ajá, si me pierdo le pregunto a cualquiera.","Yo nunca me pierdo, no necesito ayuda."]],
  [["¿Quieres que te acompañe hasta la esquina? Me queda de paso.","Want me to walk you to the corner? It's on my way.","Sí, por favor, se lo agradezco mucho.","No se preocupe, ya sé el camino, gracias.","Mejor no, usted se ve sospechoso."],
   ["Listo, entonces a la orden. Y si no lo encuentras, ¡me pegas un grito! Yo ando por {b}.","Okay, at your service. And if you can't find it, give me a shout! I'm around {b}.","Gracias, así lo hago, ¡hasta luego!","Qué amable, si me pierdo la busco.","¿Y usted por qué me sigue gritando?"]]]},
 comida:{ic:"🥘",es:"la comida",w:"Accepting food warmly is accepting the person.",t:[
  [["Tengo hambre, mi llave. ¿Tú ya probaste {c}? Aquí lo hacen buenísimo.","I'm hungry, buddy. Have you tried {c}? They make it great here.","Todavía no, pero con ese entusiasmo, quiero probarlo.","Sí, ya lo probé y me encantó, qué rico.","Yo no como comida de la calle, qué asco."],
   ["Huele a fritanga desde aquí. ¿Te provoca {c}?","Smells like fried food from here. Do you feel like {c}?","Sí, me provoca, ¿cuánto cuesta?","Ajá, vamos, que ya se me hizo agua la boca.","No gracias, yo solo como en restaurantes caros."]],
  [["¿Lo quiere con todo o sencillito? Aquí se lo ponemos como usted diga.","Do you want it with everything or plain? We make it however you say.","Con todo, por favor, que hoy tengo mucha hambre.","Sencillito, no más, que el calor me quita el apetito.","Prefiero un sándwich de microondas."],
   ["Ten cuidado, que viene calientico. ¿Le echamos ají o lo dejamos así?","Careful, it's hot. Add hot sauce or leave it as is?","Con ají, por favor, pero poquito.","Sin ají, gracias, que yo soy flojo con el picante.","Mejor deme la cuenta de una vez, qué demora."]],
  [["¿Y para tomar? Tenemos jugo de corozo, limonada y agua de panela.","And to drink? We have corozo juice, lemonade and panela water.","Un jugo de corozo, por favor, bien frío.","Una limonada, gracias, que el calor está fuerte.","¿Eso es todo lo que tienen? Qué pobreza."],
   ["Aquí tiene. ¡Buen provecho, mi vale! Y si le gustó, vuelva.","Here you go. Enjoy, my friend! And if you liked it, come back.","Gracias, qué rico, seguro que vuelvo.","Qué buena pinta, buen provecho para todos.","Esto no se ve bueno, yo no lo pedí así."]]]},
 musica:{ic:"🎶",es:"la música",w:"Music is love here: never call it noise.",t:[
  [["¿Escuchas eso? Es champeta, mi llave. Aquí se baila hasta en el bus.","Hear that? It's champeta, buddy. Here people dance even on the bus.","Sí, qué buen ritmo, me dan ganas de bailar.","Ajá, me encanta, ¿quién la canta?","Qué ruido tan feo, ¿pueden bajarle?"],
   ["Ahorita en la plaza van a tocar vallenato. ¿Tú qué música te gusta?","Soon in the plaza they play vallenato. What music do you like?","Me gusta de todo un poco, pero la champeta me encanta.","Me gusta el vallenato, es muy bonito.","La música de aquí no se entiende, me da dolor de cabeza."]],
  [["Ven, te enseño un pasito. Es fácil: un lado, otro lado, y ¡ya está!","Come, I'll show you a little step. Easy: one side, other side, done!","Dale, enséñame, aunque tengo dos pies izquierdos.","Listo, a ver si me sale, no se ría de mí.","No bailo, eso es de gente sin vergüenza."],
   ["¿Y tú sabes bailar o te quedas como poste? Jajaja.","And can you dance or do you stand like a pole? Hahaha.","Jajaja, más o menos, pero con ganas.","Poste no, mi llave, ¡yo me defiendo!","No me hable así, qué falta de respeto."]],
  [["¡Eche, bailas mejor de lo que pensé! Ya eres uno de los nuestros.","Wow, you dance better than I thought! You're one of us now.","Gracias, qué pena, me falta mucho todavía.","Ajá, es que tengo buenos profesores.","Yo ya lo sabía, siempre fui el mejor."],
   ["Esta noche hay verbena. Si vienes, te presento a los muchachos. ¿Qué dices?","Tonight there's a street party. If you come I'll introduce you to the guys. What do you say?","¡Claro! Ahí nos vemos, y llevo buen ánimo.","Con gusto, ¿a qué hora empieza la verbena?","No me gustan sus amigos, ni los conozco."]]]},
 familia:{ic:"👨‍👩‍👧",es:"la familia",w:"Family talk is warm: answer with warmth and thanks.",t:[
  [["Mi mamá siempre dice que uno no puede salir sin almorzar. ¿Tú ya almorzaste?","My mom always says you can't go out without lunch. Did you have lunch?","Sí, ya almorcé, gracias, ¿y tú?","Todavía no, mi mamá también dice lo mismo.","Eso no es asunto suyo."],
   ["Hoy llegan mis primos de Sincelejo. La casa se va a llenar de gente.","Today my cousins arrive from Sincelejo. The house will fill with people.","¡Qué bueno! Ojalá la pasen muy bien.","Ajá, ¿y cuántos primos son?","Qué pereza, yo odio las visitas."]],
  [["Mi abuela hace un sancocho que levanta muertos. ¿Tú tienes familia aquí?","My grandma makes a sancocho that raises the dead. Do you have family here?","Todavía no, pero ya me siento como en familia.","La familia de mi novia es de aquí, y me tratan muy bien.","No tengo familia, ni la necesito."],
   ["En esta casa nadie se queda con hambre. Mis tías cocinan para un batallón.","In this house nobody goes hungry. My aunts cook for a battalion.","Qué bonito, así debería ser en todas partes.","Jajaja, ¿y quién lava los platos?","Qué exagerado, nadie come tanto."]],
  [["Cuando quieras, vienes a la casa. Mi familia te recibe con los brazos abiertos.","Whenever you want, come to the house. My family will welcome you with open arms.","Muchas gracias, será un honor visitarlos.","Qué amable, algún día voy con un postre.","No me gusta visitar casas ajenas."],
   ["Me saludas a tu familia de mi parte. Dios los bendiga a todos.","Say hi to your family for me. God bless them all.","Gracias, ellos también le mandan saludos.","Así lo haré, que Dios lo bendiga también.","Mi familia no necesita saludos suyos."]]]},
 lluvia:{ic:"🌧",es:"la lluvia",w:"Sharing shelter and small talk about weather is how neighbors bond.",t:[
  [["Mira esas nubes tan negras. Hoy sí se nos viene el aguacero, mi llave.","Look at those black clouds. Today the downpour is coming, buddy.","Sí, ya huele a lluvia, mejor nos cubrimos.","Uy, y yo sin paraguas, qué pena.","La lluvia no existe en el Caribe."],
   ["Aquí llueve poquito, pero cuando llueve, ¡llueve con rabia!","Here it rains little, but when it rains, it rains furiously!","Jajaja, ya vi, parece que el cielo se rompió.","Cierto, ayer me agarró en plena calle.","¿Rabia? La lluvia no siente nada."]],
  [["Métete aquí debajo del toldo, que se te moja la ropa.","Get under the awning here, your clothes will get wet.","Gracias, qué amable, aquí cabemos los dos.","Uy, gracias, ya me estaba empapando.","Yo no me meto debajo de nada ajeno."],
   ["Cuando llueve, las calles de {b} se vuelven ríos. Hay que andar con cuidado.","When it rains, the streets of {b} turn into rivers. Be careful.","Cierto, mejor esperar a que escampe.","Ajá, ya me pasó una vez, qué susto.","Eso es mentira, yo nunca he visto un río aquí."]],
  [["Ya escampó, mira qué lindo quedó el cielo. Todo huele a tierra mojada.","It stopped raining, look how pretty the sky is. Everything smells like wet earth.","Sí, qué bonito, ahora sí se siente fresquito.","Qué rico olor, me encanta después de la lluvia.","Yo prefiero cuando hace calor, la lluvia es fea."],
   ["Después de la lluvia siempre salen los vendedores. ¿Te provoca un tinto?","After the rain the vendors always come out. Do you feel like a coffee?","Sí, un tintico no me cae mal.","Gracias, pero prefiero un juguito frío.","Un tinto con este calor, usted está loco."]]]},
 perro:{ic:"🐕",es:"el perro perdido",w:"A lost pet is everybody's problem: offer help first.",t:[
  [["¡Ayuda, mi llave! Se me perdió el perro, un criollito marroncito que se llama Chispa.","Help, buddy! My dog got lost, a little brown mutt called Chispa.","Uy, qué pena, claro que te ayudo a buscarlo.","¿Dónde lo vio por última vez? Yo ayudo.","Eso le pasa por no cuidar bien a su perro."],
   ["Estoy preocupado: mi perro Chispa se salió ayer y no ha vuelto. ¿Tú lo has visto?","I'm worried: my dog Chispa got out yesterday and hasn't returned. Have you seen him?","No lo he visto, pero lo busco por {b}.","Ayer vi uno parecido cerca de la plaza.","Los perros siempre se pierden, no se preocupe tanto."]],
  [["Tiene una manchita blanca en la patica y mueve la cola cuando le dicen «ven».","He has a little white spot on his paw and wags his tail when you say «ven».","Una manchita blanca, entendido, voy a mirar bien.","Qué lindo, así será fácil reconocerlo.","Yo no distingo un perro de otro, todos son iguales."],
   ["Se pone nervioso con los truenos, por eso se debió asustar. ¡Pobrecito!","He gets nervous with thunder, so he must have gotten scared. Poor thing!","Pobrecito, seguro está escondido en algún lado.","Tranquilo, lo vamos a encontrar, ya verá.","Los perros no se asustan, eso es cuento."]],
  [["¡Mira, allá, detrás de la tienda! ¡Es Chispa! ¡Gracias a Dios!","Look, there behind the shop! It's Chispa! Thank God!","¡Qué alegría, qué bueno que apareció!","¡Eche, mi llave, lo encontramos!","Ese no es su perro, es otro, no se emocione."],
   ["Mira quién apareció solito, moviendo la cola. ¡Qué susto me dio!","Look who showed up on his own, wagging his tail. What a scare!","Qué alivio, me alegra mucho por usted.","Jajaja, los perros siempre vuelven, ¿cierto?","Pues qué lástima, yo quería la recompensa."]]]},
 fiesta:{ic:"🎉",es:"la fiesta del barrio",w:"An invitation is a gift: accept it with enthusiasm.",t:[
  [["Esta noche hay fiesta en {b}. Va a haber champeta, comida y toda la vaina.","Tonight there's a party in {b}. Champeta, food and the whole deal.","¡Qué bueno! ¿A qué hora empieza?","Ajá, cuenta conmigo, no me la pierdo.","No me gustan las fiestas, la gente grita mucho."],
   ["Mi vale, hoy cumple años mi tía y vamos a hacer un fiestón. ¿Te apuntas?","My friend, my aunt's birthday is today and we're throwing a big party. Want in?","Claro, me apunto, ¿qué llevo?","¡Feliz cumpleaños a su tía! Allá nos vemos.","¿Su tía? Yo ni la conozco, qué pereza."]],
  [["Tú no tienes que llevar nada, solo llega con ganas de bailar.","You don't have to bring anything, just come ready to dance.","Perfecto, entonces llego con muchas ganas.","Listo, pero igual llevo algo de tomar.","¿Y la comida la pago yo? Qué interesado."],
   ["Va a venir hasta el picó del barrio. ¡Eso va a retumbar!","Even the barrio's picó (the giant street sound system) is coming. It will thunder!","¡Qué bueno! Se va a escuchar en toda la ciudad.","Ajá, los vecinos se van a quejar, jajaja.","Qué escándalo, yo me quedo en casa durmiendo."]],
  [["Entonces quedamos así: a las ocho, en la esquina de la tienda. ¿Listo?","Then it's settled: at eight, at the shop corner. Okay?","Listo, a las ocho, en la esquina de la tienda.","Ahí estaré, y llego puntual, lo prometo.","¿A las ocho de la mañana? Yo no madrugo."],
   ["¡Ey, y ponte lo más bonito que tengas, que hoy hay que lucirse!","Hey, and wear your nicest thing, tonight we show off!","Jajaja, tranquilo, que llego con mi mejor camisa.","Ajá, ya me estoy alistando, ¡nos vemos!","Yo voy así como estoy, y si no les gusta, mala suerte."]]]},
 ahorita:{ic:"⏰",es:"el «ahorita»",w:"«Ahorita» is vague on purpose: demanding an exact time is the rude move.",t:[
  [["Ahorita te atiendo, mi llave. Dame un momentico.","I'll help you ahorita, buddy. Give me a moment.","Listo, no hay problema, yo espero.","Con calma, no me afano.","¿Ahorita cuándo? Dígame una hora exacta."],
   ["Ahorita nos vemos, ahorita te llamo, ahorita llego... ¿entiendes cómo funciona?","Ahorita we meet, ahorita I call you, ahorita I arrive... get how it works?","Jajaja, creo que ahorita puede ser en cualquier momento.","Sí, ahorita quiere decir: no sé cuándo, pero llego.","No, yo necesito una hora exacta, no me sirve «ahorita»."]],
  [["Ahorita puede ser en cinco minutos, o en dos horas. Depende del calor.","Ahorita can be five minutes or two hours. Depends on the heat.","Jajaja, entonces con este calor serán dos horas.","Qué práctico, así nadie llega tarde.","Eso es mala educación, aquí nadie respeta la hora."],
   ["Si dices «ahorita» y no llegas, nadie se enoja. Aquí la hora es un consejo.","If you say ahorita and don't arrive, nobody gets mad. Here time is advice.","Jajaja, qué relajado, me gusta esa filosofía.","Entonces yo ahorita llego, pero sin afán.","Pues yo me enojo si alguien llega tarde."]],
  [["Bueno, ahorita te veo por aquí. ¡Cuídate mucho!","Well, ahorita I'll see you around here. Take care!","Ahorita nos vemos, igualmente, cuídate.","Dale, mi llave, por aquí ando.","Ahorita no, mejor ahora mismo, ¡ya!"],
   ["Y no te afanes, que la vida es larga y el mar no se va a ninguna parte.","And don't rush, life is long and the sea isn't going anywhere.","Tienes razón, aquí uno aprende a respirar.","Qué bonito dicho, lo voy a recordar.","Yo sí me afano, el tiempo es dinero."]]]}
};
const TKEYS=Object.keys(TOPICS);
const CLOSE=[
 ["Bueno, mi llave, me voy que se me hace tarde. ¡Nos vemos!","Well buddy, I'm off, it's getting late. See you!","Listo, nos vemos, que te vaya bien.","Cuídate mucho, y a la orden para lo que sea.","Adiós, y no vuelva a molestar."],
 ["Qué pena, pero tengo que irme. ¡Que Dios te acompañe!","Sorry, but I have to go. May God be with you!","Igualmente, que Dios te bendiga, hasta luego.","No te preocupes, aquí nos vemos otro día.","Bueno, chao, y gracias por nada."],
 ["Oye, me tocó ir a trabajar. ¡Ahorita nos vemos!","Hey, I have to go to work. See you ahorita!","Dale, ahorita nos vemos, mi llave.","Listo, mucho gusto, que le vaya bien.","Eso fue lo más aburrido del día."]];
const CLOSE_W="A warm goodbye keeps the door open.";
/* ---------- characters ---------- */
const SKIN=["#f1c9a0","#d9a066","#b87a4b","#8d5a3a","#6b4129","#4a2c1a"],HAIRC=["#1a1410","#3b2415","#6b3f1d","#8a8a8a","#2b1b3a"],SHIRTS=["#e85d4a","#3b82c4","#f2c94c","#4caf7a","#9b59b6","#f28b30","#f4f1ea","#2d3a4a"];
const HSTY=["corto","afro","trenzas","rapado","largo"],ACCS=[null,null,"gafas","bigote","arete","audifonos","collar"],HATS=["gorra","vueltiao","panuelo","ninguno","ninguno"];
function genChar(seed){
 const R=mb32(seed>>>0);const pk=pick(R,PKEYS),P=PERS[pk];
 const jid=P.jobs&&P.jobs.length===1?P.jobs[0]:pick(R,(P.jobs||GENJ.map(j=>j.id)));const job=JBY[jid];
 const f=job.fOnly?true:R()<0.5;const first=pick(R,f?FN_F:FN_M);
 const ageN=job.age[0]+Math.floor(R()*(job.age[1]-job.age[0]+1)),ageG=ageN<30?"joven":ageN<60?"adulto":"mayor";
 const nick=R()<0.35?pick(R,f?NK_F:NK_M):null,title=ageG==="mayor"&&R()<0.75?(f?"Seño":"Don"):null;
 const name=title?title+" "+first:nick?first+" «"+nick+"»":first;
 const bi=Math.floor(R()*BARRIOS.length),tourist=jid==="turista";
 const home=tourist?(pk==="paisa"?"de Medellín":"de Bogotá"):null;
 const hat=jid==="policia"?"kepi":jid==="pescador"&&R()<0.6?"gorra":jid==="cochero"&&R()<0.6?"vueltiao":jid==="peluquero"?"ninguno":pick(R,HATS);
 const hairC=ageG==="mayor"&&R()<0.6?3:Math.floor(R()*HAIRC.length);
 const q=pick(R,QUIRKS),cp=R()<0.5?pick(R,P.catch):null,cat=cp?[cp,""]:pick(R,CATCH);
 return{seed:seed>>>0,id:"g"+(seed>>>0),first,nick,title,name,f,ageN,ageG,job:jid,pers:pk,barrio:BARRIOS[bi][0],bcol:BARRIOS[bi][1],home,quirk:q,catchp:cat,
  skin:Math.floor(R()*SKIN.length),hairC,hairS:pick(R,HSTY),hat,acc:pick(R,ACCS),shirt:Math.floor(R()*SHIRTS.length),shiny:R()<0.06};
}
const jobLabel=c=>{const j=JBY[c.job];return j?(c.f?j.f:j.m):""};
const persLabel=c=>{const p=PERS[c.pers];return c.f?p.f:p.m};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const recipe=c=>[cap(jobLabel(c)),persLabel(c),c.home?c.home+" (hospedado en "+c.barrio+")":c.barrio].concat(c.shiny?["✨ brillante"]:[]).join(" · ");
function funcLine(c){const j=JBY[c.job];let s=j.fes;if(c.pers==="chismosa")s+=" + una pista de chisme";return s}
/* portrait: layered CSS blocks, no external images; always carries the 🎲 mark */
function portrait(c,s){s=s||64;const bx=(l,t,w,h,bg,x)=>`<i style="position:absolute;left:${l}%;top:${t}%;width:${w}%;height:${h}%;background:${bg};${x||""}"></i>`;
 const sk=SKIN[c.skin],hc=c.shiny?"#ff6ad5":HAIRC[c.hairC],sh=c.shiny?"#ffd24a":SHIRTS[c.shirt];let h="";
 h+=bx(12,74,76,26,sh,"border-radius:30% 30% 0 0");
 if(c.hairS==="afro")h+=bx(18,10,64,40,hc,"border-radius:50%");else if(c.hairS==="largo")h+=bx(22,22,56,58,hc,"border-radius:20% 20% 8% 8%");else if(c.hairS==="trenzas")h+=bx(24,28,8,46,hc)+bx(68,28,8,46,hc);
 h+=bx(28,26,44,48,sk,"border-radius:16%");
 if(c.hairS==="corto"||c.hairS==="largo"||c.hairS==="trenzas")h+=bx(26,20,48,16,hc,"border-radius:40% 40% 0 0");else if(c.hairS==="rapado")h+=bx(30,24,40,7,hc,"opacity:.7");
 h+=bx(37,46,7,7,"#1b1410")+bx(56,46,7,7,"#1b1410")+bx(42,62,16,4,"#7a2f2f","border-radius:2px");
 if(c.acc==="gafas")h+=bx(33,43,16,13,"transparent","border:2px solid #222;box-sizing:border-box")+bx(52,43,16,13,"transparent","border:2px solid #222;box-sizing:border-box");
 else if(c.acc==="bigote"&&!c.f)h+=bx(38,57,24,5,hc);else if(c.acc==="arete")h+=bx(24,56,6,8,"#ffd24a","border-radius:50%");
 else if(c.acc==="audifonos")h+=bx(24,36,6,22,"#333","border-radius:3px")+bx(70,36,6,22,"#333","border-radius:3px")+bx(26,22,48,5,"#333","border-radius:6px 6px 0 0");
 else if(c.acc==="collar")h+=bx(32,74,36,4,"#ffd24a");
 if(c.hat==="gorra")h+=bx(24,14,52,14,"#2d6cc9","border-radius:40% 40% 0 0")+bx(60,24,26,5,"#1d4a8c");
 else if(c.hat==="vueltiao")h+=bx(12,19,76,8,"#e8d9a8","border-bottom:2px solid #222")+bx(30,8,40,14,"#e8d9a8","border-bottom:2px solid #222");
 else if(c.hat==="panuelo")h+=bx(24,18,52,10,"#d33f3f","border-radius:30% 30% 0 0");
 else if(c.hat==="kepi")h+=bx(24,13,52,15,"#26344f","border-radius:30% 30% 0 0")+bx(26,25,48,4,"#111");
 const ic=JBY[c.job]?JBY[c.job].ic:"";
 return `<span class="gn-pt" style="position:relative;display:inline-block;flex:none;width:${s}px;height:${s}px;background:${c.bcol};border-radius:12px;overflow:hidden;${c.shiny?"outline:3px solid #ffd24a;":""}" role="img" aria-label="Retrato generado al azar de ${E(c.name)}">${h}<b style="position:absolute;left:3px;top:1px;font-size:${Math.round(s*.24)}px;line-height:1">${ic}</b><b style="position:absolute;right:3px;bottom:1px;font-size:${Math.round(s*.26)}px;line-height:1" title="Gente del barrio · al azar (random)">🎲</b>${c.shiny?`<b style="position:absolute;right:3px;top:1px;font-size:${Math.round(s*.24)}px;line-height:1">✨</b>`:""}</span>`;
}
/* ---------- chat generator ---------- */
function fill(str,sl){return String(str).replace(/\{(\w+)\}/g,(m,k)=>sl[k]!=null?sl[k]:"")}
function mkVariant(R,v,sl,why,rx){
 const opts=shuf(R,[{es:fill(v[2],sl),k:"best"},{es:fill(v[3],sl),k:"alt"},{es:fill(v[4],sl),k:"off"}]);
 return{npc:{es:fill(v[0],sl),en:fill(v[1],sl)},opts,best:fill(v[2],sl),why,rx};
}
function prog(R){const out=[];let s=null;try{s=window.HZparche122&&HZparche122.state&&HZparche122.state()}catch(_){}
 try{const rk=s&&HZparche122.RK&&HZparche122.RK[s.rank]&&HZparche122.RK[s.rank][0];if(rk)out.push([`Me dicen que ya eres «${rk}». ¡Qué orgullo!`,`I hear you're now «${rk}». So proud!`])}catch(_){}
 const g=(st.p122||{});const cs=Object.keys((g.det||{}).solved||{}).length,wd=Object.keys((g.sketch||{}).m||{}).length,bw=s&&s.bossWon?Object.keys(s.bossWon).length:0;
 if(cs)out.push([`Me contaron que ya resolviste ${cs} caso${cs>1?"s":""} de detective.`,`I heard you solved ${cs} detective case${cs>1?"s":""}.`]);
 if(wd)out.push([`Dicen que ya dibujaste ${wd} palabra${wd>1?"s":""}. ¡Artista!`,`They say you've drawn ${wd} word${wd>1?"s":""}. Artist!`]);
 if(bw)out.push([`Ya le ganaste a ${bw} jefe${bw>1?"s":""}, ¿cierto?`,`You've beaten ${bw} boss${bw>1?"es":""}, right?`]);
 if(!out.length)out.push(["Sigue practicando, que vas muy bien.","Keep practicing, you're doing great."]);return pick(R,out)}
/* o.ret = {last:{topic,q}} makes the opener a return greeting that recalls the last chat and the player's progress */
function campDue(R){try{if(R()>=.4)return null;const C=window.HZcampana124,d=window.HZmi124;if(!C||typeof C.due!=="function"||!d||!d.phrases)return null;
  const ids=C.due(8)||[];if(!ids.length)return null;const id=ids[Math.floor(R()*ids.length)],p=d.phrases.find(x=>x.id===id);
  if(!p||!p.es||String(p.es).indexOf("[")>=0)return null;return {id,es:p.es,en:p.en||""}}catch(_){return null}}
function buildChat(c,o){o=o||{};const seed=o.seed!=null?o.seed:Math.floor(Math.random()*4294967296);const R=mb32(seed>>>0),P=PERS[c.pers];
 const sl={b:c.barrio,c:pick(R,FOODS),p:pick(R,PRICES),r:pick(R,RIVALS)};
 const topId=R()<0.7?pick(R,P.top):pick(R,TKEYS),T=TOPICS[topId],k=1+Math.floor(R()*3);const turns=[];
 if(o.ret){const last=o.ret.last,lt=last&&TOPICS[last.topic],pr=prog(R),gr=pick(R,[["¡Ajá, mi llave, volviste!","Hey buddy, you came back!"],["¡Eche, mira quién apareció!","Look who showed up!"],["¡Qué alegría verte otra vez!","So glad to see you again!"]]);
  let lastTxt=lt?(last.q<0.34?`La otra vez hablamos de ${lt.es} y casi no nos entendimos, ¡hoy sí!`:`La otra vez hablamos de ${lt.es}.`):"";
  let lastEn=lt?(last.q<0.34?`Last time we talked about ${lt.es} and barely understood each other, today we will!`:`Last time we talked about ${lt.es}.`):"";
  /* s126: sometimes the recall brings back a due La Campaña phrase (heard again = spaced input) */
  {const cp=campDue(R);if(cp){lastTxt=`La otra vez te oí decir «${cp.es}». ¡Así se habla!`;lastEn=`Last time I heard you say «${cp.es}» (${cp.en}). That's how it's said!`}}
  const v=mkVariant(R,[`${gr[0]} ${lastTxt} ${pr[0]}`.replace(/\s+/g," ").trim(),`${gr[1]} ${lastEn} ${pr[1]}`.replace(/\s+/g," ").trim(),"Claro que me acuerdo, ¡qué bueno verte de nuevo!","Ajá, mi vale, ¿cómo has estado?","¿Nos conocemos? No tengo ni idea de quién es usted."],sl,"Remembering people is everything here: say you do.",P.rx);
  turns.push({topic:"vuelta",idx:0,variants:[v],br:0});
 }else{const ov=pick(R,P.o);turns.push({topic:"hola",idx:0,variants:[mkVariant(R,ov,sl,ov[5],P.rx)],br:0})}
 for(let i=0;i<k;i++){const pre=R()<0.55?pick(R,P.pre):null;
  const vs=T.t[i].map(v=>{const vv=v.slice();if(pre){vv[0]=pre[0]+" "+vv[0];vv[1]=pre[1]+" "+vv[1]}return mkVariant(R,vv,sl,T.w,P.rx)});
  turns.push({topic:topId,idx:i,variants:vs,br:Math.floor(R()*vs.length)})}
 const cl=pick(R,CLOSE),cv=cl.slice();if(c.catchp&&c.catchp[0]){cv[0]+=" "+c.catchp[0];cv[1]+=c.catchp[1]?" "+c.catchp[1]:""}
 turns.push({topic:"chao",idx:0,variants:[mkVariant(R,cv,sl,CLOSE_W,P.rx)],br:0});
 return{seed:seed>>>0,topic:topId,turns,slots:sl,ret:!!o.ret};
}
/* branching: the variant of the next turn depends on whether the previous pick was the best line */
const variantOf=(turn,prevK)=>turn.variants[(turn.br+(prevK==="best"?1:0))%turn.variants.length];
/* ---------- roles: functions that fire after any chat ---------- */
const FRUTAS=[["el mango","mango"],["la patilla","watermelon (Caribbean word)"],["el mamoncillo","Spanish lime"],["el níspero","sapodilla"],["el tamarindo","tamarind"],["la guanábana","soursop"],["la papaya","papaya"],["el zapote","sapote"]];
const PECES=[["el pargo","snapper"],["la mojarra","mojarra fish"],["el sábalo","tarpon"],["la lisa","mullet"],["el bocachico","bocachico"],["el róbalo","snook"],["el camarón","shrimp"],["la langosta","lobster"]];
const EMILY=[["«Mi amor, cada palabra que aprendes me hace sonreír.»","«My love, every word you learn makes me smile.»"],["«Mi familia te va a querer, ya verás. Sigue así.»","«My family will love you, you'll see. Keep going.»"],["«Tú puedes, mi vida. Poco a poco se va lejos.»","«You can do it, my life. Little by little you get far.»"],["«¡Qué orgullo! Ya hablas más costeño que yo.»","«So proud! You already talk more costeño than me.»"]];
const PATRON=[["Pista de patrón: los verbos con «yo» suelen terminar en -o: hablo, como, vivo.","Pattern hint: «yo» verbs usually end in -o: hablo, como, vivo."],["Pista de patrón: «-ito/-ico» hace todo más chiquito y cariñoso: poquito, tintico, ratico.","Pattern hint: «-ito/-ico» makes things small and sweet: poquito, tintico, ratico."],["Pista de patrón: en la Costa la «s» al final casi no suena: «lo' pelao'».","Pattern hint: on the Coast final «s» barely sounds: «lo' pelao'»."],["Pista de patrón: «ahorita» + verbo = pronto, o algún día.","Pattern hint: «ahorita» + verb = soon, or someday."],["Pista de patrón: «qué» + adjetivo exclama: ¡qué calor! ¡qué rico!","Pattern hint: «qué» + adjective exclaims: ¡qué calor! ¡qué rico!"]];
const CHISMES=[["Dicen que el mejor mote de queso se hace en {b}.","They say the best mote de queso is made in {b}."],["Me contaron que hoy hay verbena cerca de la plaza.","I heard there's a street party near the plaza today."],["Dicen que alguien dejó una arepa dorada escondida por el barrio.","They say someone hid a golden arepa around the barrio."]];
const HATS2=["gorra","sombrero vueltiao","pañuelo","visera"];
const FACTS=[["La Torre del Reloj es la puerta de entrada al centro amurallado.","The Clock Tower is the gateway into the walled centre."],["Los coches de caballo pasean por el centro histórico, sobre todo al atardecer.","Horse carriages tour the historic centre, mostly at sunset."]];
const WALL=[["La muralla se construyó para defender la ciudad de los piratas.","The wall was built to defend the city from pirates."],["El Castillo de San Felipe es la fortaleza más grande de la ciudad.","San Felipe Castle is the city's biggest fortress."]];
const FN_MAX=6;const cashAdd=n=>{try{st.cash=(st.cash||0)+n}catch(_){}};const xp=n=>{try{gainXP(n)}catch(_){}};
function runFn(c,q,R){const G=gS(),big=q>=0.5,sl={b:c.barrio};let r;
 switch(c.job){
 case"mototaxista":{let did=false;try{if(!st.nav&&window.HZnext){HZnext();did=!!st.nav}else if(st.nav)did=true}catch(_){}try{if(typeof autoWalk!=="undefined"){autoWalk=true;did=true}}catch(_){}
  r=did?["Súbete, mi llave: te llevo gratis hacia tu meta.","Hop on: I'll take you free toward your goal."]:["Mire: siga derecho, coja a la izquierda en la plaza y ya llegó. ¡Gratis!","Go straight, left at the plaza, you're there. Free!"];break}
 case"lotero":{let did=false;try{if(window.HZsuerte123&&HZsuerte123.freeTicket){HZsuerte123.freeTicket();did=true}}catch(_){}
  r=did?["Te regalo un chance, sin costo.","I'm giving you a free chance ticket."]:["Te guardo un chance para cuando abra el puesto.","I'll keep a chance ticket for you for when the stall opens."];break}
 case"palenquera":{const f=pick(R,FRUTAS),n=big?10:6;cashAdd(n);r=[`Me compraste ${f[0]} y te sobran las vueltas: +${n} 🪙. ${cap(f[0])} = ${f[1]}.`,`You bought ${f[1]} and got change back: +${n} coins.`];break}
 case"pescador":{const f=pick(R,PECES),n=big?5:3;cashAdd(n);r=[`Trueque: tú me das una palabra, yo te doy ${f[0]} (${f[1]}) y +${n} 🪙.`,`Trade: you give me a word, I give you ${f[1]} and +${n} coins.`];break}
 case"champetero":{const n=big?20:12;xp(n);r=[`¡Suena tu canción! Momento de fiesta: más progreso.`,`Your song plays. Party moment: more progress.`];break}
 case"raspao":{const n=big?12:8;xp(n);G.buff={d:today(),t:"raspao"};r=[`Raspao de limón bien frío: más progreso, y hoy rindes más.`,`Ice-cold lemon shaved ice: more progress, and you do better today.`];break}
 case"abuela":{const f=pick(R,PERS.abuela.frases);G.frases=G.frases||[];if(!G.frases.some(x=>x[0]===f[0]))G.frases.push(f);
  let card="";try{const v=window.vizFind58&&vizFind58(f[0]);if(v)card=typeof v==="string"?v:(v.html||"")}catch(_){}
  r=[`Mi frase de la casa: «${f[0]}»`,`My house phrase: «${f[0]}» = ${f[1]}`];r.card=card;break}
 case"estudiante":r=pick(R,PATRON);break;
 case"policia":r=big?["Con la policía se habla de «usted»: «Disculpe, agente, ¿cómo llego al Castillo?» Siga derecho dos cuadras y gire a la derecha.","With police use «usted»: «Excuse me, officer, how do I get to the Castle?» Go straight two blocks and turn right."]:["Con la policía se habla de «usted»: «Disculpe, agente, ¿dónde queda la plaza?»","With police use «usted»: «Excuse me, officer, where is the plaza?»"];break;
 case"minutos":{const e=pick(R,EMILY);r=["Marcas el número... Emily dice: "+e[0],"You dial... Emily says: "+e[1]];break}
 case"peluquero":{const ch=pick(R,CHISMES),h=pick(R,HATS2);G.hats=G.hats||[];const nw=!G.hats.includes(h);if(nw)G.hats.push(h);
  r=[`Chisme: ${fill(ch[0],sl)} Y te regalo algo pa' la cabeza: ${h}${nw?" (nuevo)":""}.`,`Gossip: ${fill(ch[1],sl)} Plus a free hat: ${h}${nw?" (new)":""}.`];break}
 case"tendero":{const n=big?8:4;cashAdd(n);r=[`¡La ñapa! Te doy un poquito más: +${n} 🪙.`,`The ñapa! A little extra for you: +${n} coins.`];break}
 case"cochero":{const f=pick(R,FACTS);r=["Paseo en coche: "+f[0],"Carriage tour: "+f[1]];break}
 case"guia":r=pick(R,WALL);break;
 default:r=c.pers==="paisa"?["En Medellín «parce» es amigo; en la Costa decimos «mi llave».","In Medellín «parce» means buddy; on the Coast we say «mi llave»."]:["En Bogotá dicen «sumercé» y a los niños «chinos»; en la Costa decimos «mi amor» y «los pelaos».","In Bogotá they say «sumercé» and call kids «chinos»; on the Coast we say «mi amor» and «los pelaos»."];
 }
 const t=PERS[c.pers].tag[0],card=r.card||"";let es=t[0]+" "+r[0],en=t[1]+" "+r[1];
 if(c.pers==="chismosa"){let h=null;try{h=window.HZparche122&&HZparche122.suggest&&HZparche122.suggest()}catch(_){}
  const PN={oido:"el oído",reflejo:"los reflejos",flujo:"la soltura",ritmo:"el ritmo",calle:"la calle"},PN2={oido:"ear",reflejo:"reflexes",flujo:"flow",ritmo:"rhythm",calle:"street sense"};
  if(h&&h.mod){es+=` Y ojo: me dijeron que practicando «${h.mod}» subes ${PN[h.pillar]||"tu nivel"}.`;en+=` Also: they told me practicing «${h.mod}» raises your ${PN2[h.pillar]||"level"}.`}
  else{const ch=pick(R,CHISMES);es+=" Y ojo: "+fill(ch[0],sl);en+=" Also: "+fill(ch[1],sl)}}
 return{es,en,card};
}
/* ---------- state ---------- */
function gS(){st.p122=st.p122||{};const g=st.p122.gente=st.p122.gente||{};g.met=g.met||{};g.seen=g.seen||{};g.chats=g.chats||0;g.frases=g.frases||[];return g}
const metList=()=>Object.values(gS().met).sort((a,b)=>(a.first<b.first?-1:a.first>b.first?1:a.seed-b.seed));
function eligibleReturns(){const d=today();return metList().filter(r=>r.last!==d)}
/* ---------- reporting ---------- */
function report(turn,v,k){const G=gS(),key="gn:"+turn.topic+":"+turn.idx,day=today(),ok=k!=="off",cold=!!G.seen[key]&&G.seen[key]<day;if(!G.seen[key])G.seen[key]=day;
 const ms=CH&&CH.shown?Date.now()-CH.shown:null;
 try{window.HZbr90&&HZbr90.ans(key,1,ok,cold?"cold":"recent",3)}catch(_){}
 try{window.HZbus&&HZbus.emit("p122",{mod:"gente",pillar:"calle",ok,ms,chunk:v.best,dialect:"costeno"});if(cold)HZbus.emit("p122",{mod:"gente",pillar:"reflejo",ok,ms,chunk:v.best,dialect:"costeno"})}catch(_){}
 save();return{key,cold,ok}}
/* ---------- encounter flow ---------- */
let CH=null,SCR="home";
function startChat(c,ret,seed){const G=gS(),day=today();let rec=G.met[c.id];const returning=!!(ret&&rec);
 if(!rec){rec=G.met[c.id]={seed:c.seed,first:day,last:day,visits:1,fr:0,chats:0,gift:false,frase:null,fd:null,fnd:null,last_:null};if(c.shiny)G.shinies=(G.shinies||0)+1}
 const rl=rec.last_;if(rec.last!==day){rec.visits++;rec.last=day}
 const chat=buildChat(c,{seed,ret:returning?{last:rl}:null});
 CH={c,rec,chat,t:0,phase:"ask",res:[],prevK:null,shown:Date.now(),end:null};save();openScreen(chatView)}
function curV(){return variantOf(CH.chat.turns[CH.t],CH.prevK)}
function pickOpt(i){if(!CH||CH.phase!=="ask")return null;const turn=CH.chat.turns[CH.t],v=curV(),o=v.opts[i];if(!o)return null;
 report(turn,v,o.k);CH.res.push(o.k);CH.prevK=o.k;CH.phase="fb";CH.pk=o.k;try{o.k==="off"?sfx.tap():sfx.ok(1)}catch(_){}chatView();return o.k}
function nextTurn(){if(!CH||CH.phase!=="fb")return;CH.t++;if(CH.t>=CH.chat.turns.length)return finish();CH.phase="ask";CH.shown=Date.now();chatView()}
function finish(){const G=gS(),c=CH.c,rec=CH.rec,day=today(),R=mb32((c.seed^CH.chat.seed^0x9e3779b9)>>>0);
 const best=CH.res.filter(k=>k==="best").length,q=CH.res.length?best/CH.res.length:0;let frGain=false,gift=null,newFrase=null;
 if(rec.fd!==day){rec.fd=day;if(rec.fr<5){rec.fr++;frGain=true}}
 rec.chats++;G.chats++;rec.last_={topic:CH.chat.topic,q};
 if(rec.fr>=3&&!rec.gift){rec.gift=true;const f=pick(R,PERS[c.pers].frases);rec.frase=f;newFrase=f;
  if(R()<0.5){const n=15+Math.floor(R()*26);cashAdd(n);gift={es:`Un regalito: +${n} 🪙`,en:`A small gift: +${n} coins`}}else{const n=20+Math.floor(R()*21);xp(n);gift={es:`Un regalito: más progreso`,en:`A small gift: more progress`}}}
 let fn;if(rec.fnd===day)fn={es:"Hoy ya te ayudé con lo mío; vuelve mañana, mi llave.",en:"I already helped you today; come back tomorrow.",card:"",again:true};else if((G.fnd===day?G.fnN|0:0)>=FN_MAX){fn={es:"Hoy ya te ayudó medio barrio, mi llave. Vuelve mañana y seguimos.",en:"Half the barrio already helped you today. Come back tomorrow.",card:"",again:true}}   /* s154: new random neighbours would pay XP and coins forever; 6 favours a day */
 else{rec.fnd=day;if(G.fnd!==day){G.fnd=day;G.fnN=0}G.fnN=(G.fnN|0)+1;fn=runFn(c,q,R)}
 CH.end={q,best,frGain,gift,newFrase,fn};CH.phase="end";save();try{confetti()}catch(_){}chatView()}
/* ---------- UI ---------- */
function css(){try{if(document.getElementById("gn123css"))return;const s=document.createElement("style");s.id="gn123css";
 s.textContent=".gn123 .gnb{display:flex;gap:10px;align-items:center}.gn123 .gnl{font-size:16px;font-weight:700}.gn123 .gnbub{border:2px solid #7a5b2e;border-radius:12px;padding:10px 12px;background:#fff8e6;color:#2a1c0a;font-size:16px}.gn123 .gnen{font-size:14px}.gn123 .gngrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.gn123 .gnc{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;font-size:14px;cursor:pointer}.gn123 .gnrz{font-size:14px;border:1px dashed currentColor;border-radius:8px;padding:4px 8px;display:inline-block}.gn123 .gnfn{font-size:14px;border-left:4px solid #e9a23b;padding-left:8px}@keyframes gn123p{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}#gn123chip{animation:gn123p 1.2s ease-in-out infinite}@media (prefers-reduced-motion:reduce){#gn123chip{animation:none}}";
 document.head.appendChild(s)}catch(_){}}
const head=t=>`<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${t}</h1><button class="btn sm" id="gnx" data-back="1" aria-label="Volver · Back">◀ Volver</button></div>`;
function focus(sel){try{setTimeout(()=>{try{const f=view.querySelector(sel);if(f)f.focus()}catch(_){}},80)}catch(_){}}
function wire(){try{const x=document.getElementById("gnx");if(x)x.onclick=()=>{if(SCR==="home"){back()}else{CH=null;openScreen(home)}};
 view.querySelectorAll("[data-gact]").forEach(b=>b.onclick=()=>ACT[b.dataset.gact]&&ACT[b.dataset.gact](b.dataset))}catch(_){}}
function back(){CH=null;try{if(typeof window.HZparcheHub==="function")return window.HZparcheHub()}catch(_){}toWorld()}
const randTag=`<span class="gnrz hz-nogl">🎲 Gente del barrio · al azar <span class="small muted">· random</span></span>`;
const legend=`<div class="small hz-nogl" lang="es"><b>🎲</b> = gente generada al azar con una mezcla de rasgos (nombre, oficio, personalidad, manía, look) · <b>⭐</b> = personajes de la historia (Emily, Rina, Baye…)<div class="muted">🎲 = randomly generated from a mix of traits (name, job, personality, quirk, look) · ⭐ = story cast</div></div>`;
const hearts=n=>"♥".repeat(n)+"♡".repeat(5-n);
function home(){css();SCR="home";CH=null;const L=metList(),G=gS(),ready=eligibleReturns().length;
 view.innerHTML=`<div class="stack e108 gn123" id="gn123">${head("🧑‍🤝‍🧑 Tu gente")}<div class="win stack hz-nogl">
  <p style="margin:0" lang="es">La gente del barrio: gente nueva cada vez, con su oficio, su manera de ser y su frase. Conócelos, que algunos vuelven.</p>
  <div class="small muted">New neighbours every time. Some come back and remember you.</div>
  ${legend}
  <button class="btn ${pending?"":"gold "}wide" data-gact="out" data-gk="0"><span class="k">A</span> 👋 Salir a la calle <span class="small">· Go out</span></button>
  ${pending?`<button class="btn gold wide" data-gact="pend">👋 ${E(pending.c.name)} te saluda <span class="small">· says hi</span></button>`:""}
  ${ready?`<div class="small">👋 ${ready} amigo${ready>1?"s":""} te pueden saludar hoy.</div>`:""}
  <div class="lbl">Conocidos: ${L.length}${G.shinies?` · ✨ ${G.shinies}`:""}</div>
  ${L.length?`<div class="gngrid">${L.map(r=>{const c=genChar(r.seed);return `<button class="btn gnc" data-gact="card" data-s="${r.seed}">${portrait(c,56)}<span>${E(c.name)}</span><span class="small muted">${hearts(r.fr)}</span></button>`}).join("")}</div>`:`<p class="small muted">Todavía no conoces a nadie. · You haven't met anyone yet.</p>`}
  ${(G.frases||[]).length?`<div class="lbl">Frases de la casa</div>${G.frases.map(f=>`<div class="small">«${E(f[0])}» <span class="muted">· ${E(f[1])}</span></div>`).join("")}`:""}
  ${(G.hats||[]).length?`<div class="small">🎩 Sombreros y gorras: ${G.hats.map(E).join(", ")}</div>`:""}</div></div>`;
 wire();focus(pending?"[data-gact=pend]":"[data-gact=out]")}
function card(seed){css();SCR="card";const c=genChar(+seed),r=gS().met[c.id]||{fr:0,visits:0,chats:0},j=JBY[c.job];
 view.innerHTML=`<div class="stack e108 gn123" id="gn123">${head("🧑‍🤝‍🧑 "+E(c.name))}<div class="win stack hz-nogl">
  <div class="gnb">${portrait(c,96)}<div class="stack"><div class="gnl">${E(c.name)}</div>${randTag}</div></div>
  <div class="small"><b>Receta:</b> ${E(recipe(c))}</div>
  <div class="small muted">Recipe: job · personality · barrio${c.shiny?" · shiny":""}</div>
  <div class="gnfn"><b>Función:</b> ${E(funcLine(c))}<div class="small muted">${E(j.fen)}${c.pers==="chismosa"?" + a gossip tip":""}</div></div>
  <div class="small">Manía: ${E(c.quirk[0])} <span class="muted">· ${E(c.quirk[1])}</span></div>
  <div class="small">Dice: «${E(c.catchp[0])}»${c.catchp[1]?` <span class="muted">· ${E(c.catchp[1])}</span>`:""}</div>
  <div class="small">Amistad ${hearts(r.fr)} · visitas ${r.visits||0} · charlas ${r.chats||0}</div>
  ${r.frase?`<div class="small">🏠 Frase de la casa: «${E(r.frase[0])}» <span class="muted">· ${E(r.frase[1])}</span></div>`:`<div class="small muted">Con amistad ♥♥♥ te enseña su frase de la casa. · At ♥♥♥ they teach a house phrase.</div>`}
  <button class="btn gold wide" data-gact="chat" data-s="${c.seed}" data-gk="0"><span class="k">A</span> 💬 Charlar <span class="small">· Chat</span></button></div></div>`;
 wire();focus("[data-gact=chat]")}
function chatView(){css();SCR="chat";if(!CH)return home();const c=CH.c,T=CH.chat.turns,turn=T[CH.t]||T[T.length-1];
 const top=`<div class="gnb">${portrait(c,64)}<div class="stack"><div class="gnl">${E(c.name)}</div>${randTag}<div class="small muted">${E(recipe(c))}</div></div></div><div class="gnfn small">Función: ${E(funcLine(c))}</div>`;
 if(CH.phase==="end")return endView(top);
 const v=curV(),dots=T.map((_,i)=>i<CH.t||(i===CH.t&&CH.phase==="fb")?"●":i===CH.t?"◉":"○").join(" ");
 const play=!!VM()[v.npc.es];
 let body=`<div class="small muted">${dots} · ${CH.t+1}/${T.length}</div><div class="gnbub" lang="es">${E(v.npc.es)}</div><div class="gnen small muted hz-nogl">${E(v.npc.en)}</div>${play?`<button class="btn sm" data-gact="play" id="gnplay" data-padx="1">🔊 Oír<span class="p130g hz-b x" aria-hidden="true">X</span></button>`:""}`;
 if(CH.phase==="ask"){body+=`<div class="opts">${v.opts.map((o,i)=>`<button class="opt" data-gact="pick" data-i="${i}" data-gk="${i}"><span class="k">${"ABC"[i]}</span><span class="c108" lang="es">${E(o.es)}</span></button>`).join("")}</div>`}
 else{const o=CH.pk,rx=pick(mb32(c.seed+CH.t*31+7),v.rx[o==="off"?"off":"fit"]);
  body+=`<div class="win stack hz-nogl"><div class="small">${o==="off"?"💬 Se entendió, pero suena raro.":o==="best"?"✅ ¡Justo así se dice!":"✅ También vale."}</div>
  ${o==="off"?`<div class="small"><b>Mejor:</b> «${E(v.best)}» <span class="muted">· ${E(v.why)}</span></div>`:""}
  <div class="gnbub" lang="es">${E(rx[0])}</div><div class="gnen small muted">${E(rx[1])}</div></div>
  <button class="btn gold wide" data-gact="next" data-gk="0"><span class="k">A</span> Seguir ▶</button>`}
 view.innerHTML=`<div class="stack e108 gn123" id="gn123">${head("🧑‍🤝‍🧑 En la calle")}<div class="win stack hz-nogl">${top}${body}</div></div>`;
 wire();focus(CH.phase==="ask"?".opt":"[data-gact=next]")}
function endView(top){const e=CH.end,r=CH.rec;
 view.innerHTML=`<div class="stack e108 gn123" id="gn123">${head("🧑‍🤝‍🧑 ¡Buena charla!")}<div class="win stack hz-nogl">${top}
  <div class="lbl">Amistad ${hearts(r.fr)} ${e.frGain?"· +1":""}</div>
  <div class="gnfn"><b>Al despedirse:</b> <span lang="es">${E(e.fn.es)}</span><div class="small muted">${E(e.fn.en)}</div>${e.fn.card?`<div>${e.fn.card}</div>`:""}</div>
  ${e.newFrase?`<div class="gnbub">🏠 Frase de la casa: «${E(e.newFrase[0])}»<div class="small muted">${E(e.newFrase[1])}</div></div>`:""}
  ${e.gift?`<div class="small">🎁 ${E(e.gift.es)} <span class="muted">· ${E(e.gift.en)}</span></div>`:""}
  <div class="small muted">Cada charla suma, nunca resta. · Every chat adds, never subtracts.</div>
  <div class="opts"><button class="opt" data-gact="out" data-gk="0"><span class="k">A</span><span>👋 Salir otra vez · Go out again</span></button><button class="opt" data-gact="home" data-gk="1"><span class="k">B</span><span>🧑‍🤝‍🧑 Tu gente</span></button></div></div></div>`;
 wire();focus("[data-gact=out]")}
/* ---------- encounters ---------- */
function newChar(){const G=gS();for(let i=0;i<20;i++){const s=Math.floor(Math.random()*4294967296),c=genChar(s);if(!G.met[c.id])return c}return genChar(Math.floor(Math.random()*4294967296))}
function pickEncounter(forceNew){const rets=forceNew?[]:eligibleReturns();if(rets.length&&Math.random()<0.4){const r=pick(Math.random,rets);return{c:genChar(r.seed),ret:true}}return{c:newChar(),ret:false}}
function surprise(forceNew){const e=pickEncounter(forceNew);startChat(e.c,e.ret);return e.c}
const ACT={out(){surprise(false)},home(){CH=null;openScreen(home)},card(d){openScreen(()=>card(d.s))},chat(d){startChat(genChar(+d.s),true)},
 pick(d){pickOpt(+d.i)},pend(){const p=pending;if(!p)return;pending=null;chip(false);startChat(p.c,p.ret)},next(){nextTurn()},play(){try{const v=curV();if(window.HZplaySeq&&VM()[v.npc.es])HZplaySeq([v.npc.es])}catch(_){}}};
/* ---------- gentle spawn timer: never interrupts an open screen ---------- */
const padOn=()=>{try{return document.body.dataset.input==="pad"}catch(_){return false}};
let pending=null,moved=false,lastPos="",lastSpawn=Date.now();
function chip(on,name){try{let c=document.getElementById("gn123chip");const h=document.getElementById("hCash");
 if(!on){if(c)c.remove();return}css();if(!c&&h){c=document.createElement("button");c.id="gn123chip";c.type="button";c.className="chip sec125";c.title="Alguien te saluda · Someone says hi";c.onclick=()=>openPending();h.insertAdjacentElement("beforebegin",c)}
 if(c)c.textContent="🧑‍🤝‍🧑 "+name}catch(_){}}
function openPending(){if(!pending)return false;try{if(typeof mode!=="undefined"&&mode!=="world")return false}catch(_){}const p=pending;pending=null;chip(false);startChat(p.c,p.ret);return true}
function spawnPending(){const e=pickEncounter(false);pending={c:e.c,ret:e.ret,t:Date.now()};
 try{toast("👋 Alguien te saluda: "+e.c.name+(padOn()?" · RT 🎖 → 🧑‍🤝‍🧑 Tu gente":" · Toca 🧑‍🤝‍🧑"))}catch(_){}chip(true,e.c.name);return pending}
function sample(){try{if(typeof P!=="undefined"&&P){const k=P.x+","+P.y;if(k!==lastPos){lastPos=k;moved=true}}}catch(_){}}
const held125=()=>{try{const t=window.HZcampana124&&HZcampana124.today&&HZcampana124.today();return !!(t&&!t.done)}catch(_){return false}};   /* s125: side quests wait until today's campaign day is done */
function minute(){try{if(typeof mode==="undefined"||mode!=="world")return;if(held125())return;if(pending){if(Date.now()-pending.t>10*60000){pending=null;chip(false)}return}
 if(!moved||Date.now()-lastSpawn<3*60000)return;let ok;try{ok=window.HZprd?HZprd("gente123",.25):Math.random()<.25}catch(_){ok=Math.random()<.25}
 if(!ok)return;moved=false;lastSpawn=Date.now();spawnPending()}catch(_){}}
try{if(typeof setInterval==="function"){setInterval(sample,5000);setInterval(minute,60000)}}catch(_){}
/* ---------- keyboard / controller ---------- */
try{document.addEventListener("keydown",e=>{try{if(typeof mode!=="undefined"&&mode!=="screen")return;if(!document.getElementById("gn123"))return;const key=(e.key||"").toLowerCase();
 if(key==="escape"){e.preventDefault();e.stopPropagation();const b=document.getElementById("gnx");if(b)b.click();return}
 if(e.ctrlKey||e.altKey||e.metaKey)return;const k="abc".indexOf(key);if(k<0||key.length!==1)return;
 const b=view.querySelector(`[data-gk="${k}"]:not([disabled])`);if(b){e.preventDefault();e.stopPropagation();b.click()}}catch(_){}},true)}catch(_){}
/* ---------- register ---------- */
window.HZparcheMods=window.HZparcheMods||[];
HZparcheMods.push({id:"gente",icon:"🧑‍🤝‍🧑",es:"La gente del barrio",en:"Random neighbours with their own jobs, moods and chat",rank:0,available:()=>true,
 badge:()=>{const n=Object.keys(gS().met).length;return n+" conocido"+(n===1?"":"s")},open:()=>openScreen(home)});
window.HZgente123={surprise,open:()=>openScreen(home),pending:()=>pending,openPending};
window.HZp122_gente_test={genChar,buildChat,variantOf,portrait,recipe,funcLine,runFn,startChat,pick:pickOpt,next:nextTurn,cur:()=>CH,state:gS,metList,eligibleReturns,
 minute,sample,spawnPending,pending:()=>pending,setMoved:v=>{moved=v},setLastSpawn:v=>{lastSpawn=v},surprise,home,card,
 data:{FN_F,FN_M,JOBS,PERS,TOPICS,QUIRKS,CATCH,CLOSE,BARRIOS}};
})();
