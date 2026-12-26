/* fx129f runtime (s129): 💞 Confianza · family bonds with real payoffs. Loaded by tools/fx129f.js before </body>, after fx128w and fx129p.
   1. Trust ranks 0-8 for Emily, la señora Rina, Baye, Tari, Fredo and Tía Tachi. Trust only grows, never decays:
      - La Campaña answers with that person (HZbus "p122" {mod:"campana"}: +2 right, +1 a miss, since practice is practice). The speaker
        comes from Campaña's open turn (HZp122_campana_test.CP) when it matches, else from an index of HZmi124 trees (question, answer → who).
      - Rina's family talk scenes (HZd108 casa / bendicion / regalo done today): +3 each, once a day.
      - 🎁 Regalar (one gift a day each; loved +8, liked +4, other +2) and 🍽 Comer juntos (favourite dish + abrazo, once a day, +5).
   2. Battle perks from ranks, always on, no loadout, once per fight, never in Clínica (medic): Emily 2 💡 hint (removes a wrong option),
      Fredo 2 ⏭ answers a question for you (bosses requeue it), Rina 3 🪙 keeps your pesos on a miss (and pays the hit's pesos),
      Tachi 3 ❤️ «¡Ay, mijo!» heal when a miss drops you under half HP, Tari 3 🔥 +1 combo at the start, Baye 4 ⚔ a free follow-up hit.
   3. Duo finishers (rank 5, stronger at 8): when fx128c's every-5th «¡Remate!» fires (window.HZfin128) in a battle, a family member with
      rank 5+ joins it (rotating): «Champeta Doble» with Fredo and so on: extra damage to a boss and bonus pesos.
   4. Heart events at ranks 2/4 (6/8 ready in SCENES): short Spanish dialogue with small English sub-lines, ending with one Spanish-only reply;
      every reply is fine, it changes the reaction line («A Tía Tachi le encantó eso»). Replayable on the Confianza screen.
   5. Keepsakes: the first loved gift earns one (Rina's rosary, Baye's kibbeh recipe, Tari's guayos, Fredo's camiseta, Tachi's abanico,
      Emily's pulsera).
   6. 💞 Confianza screen: in El Parche's list (HZparcheMods) and window.HZconfianza129(). Pad: D-pad focus (global layer), Ⓐ confirm,
      Ⓑ back, LB / RB switch person on a person page (the people are [role=tab]); glyph chips show only in pad mode. Keys: Esc back,
      1-3 / a-c pick a reply.
   State: st.f129 = {v:1, p:{who:{pts,seen:{rank:date},pick:{rank:i},ks:date|null,gift:date|null,dish:date|null}}, d108:{key:date}, duo:n}.
   Rules: no typing, no tiles, no mic, no device TTS (recorded clips only, when VMAP has the exact line; new lines are text-only), no timers,
   no loss framing, Spanish-first with small English sub-lines, Spanish-only reply options. Test hook: window.HZf129_test. */
(function(){
"use strict";
if(window.HZconfianza129)return;

/* ---------- helpers ---------- */
const escF=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const nrmF=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[¿?¡!.,;:«»"()…]/g," ").replace(/\s+/g," ").trim();
const clnF=es=>String(es||"").replace(/\s*\([^)]*\)\s*/g," ").replace(/\s+/g," ").trim();
const tdF=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const saveF=()=>{try{save()}catch(_){}};
const toastF=t=>{try{toast(t)}catch(_){}};
const popF=(t,c)=>{try{popText(t,c)}catch(_){}};
const vmF=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const hasClipF=t=>!!(t&&vmF()[String(t).trim()]);
const playF=t=>{if(!hasClipF(t)||!window.HZplaySeq)return false;try{return window.HZplaySeq([t])!==false}catch(_){return false}};
const cashF=()=>{try{return +st.cash||0}catch(_){return 0}};
const battleF=()=>{try{return typeof battle!=="undefined"?battle:null}catch(_){return null}};
const viewF=()=>{try{if(typeof view!=="undefined"&&view)return view}catch(_){}return document.getElementById("view")};

/* ---------- people ---------- */
const ORDER=["emily","rina","baye","tari","fredo","tachi"];
const PPL={
 emily:{es:"Emily",a:"A Emily",en:"Emily",sub:"Tu novia",subEn:"Your girlfriend",emo:"👩🏽",col:"#a0522d",ud:false},
 rina:{es:"La señora Rina",a:"A la señora Rina",en:"Ms Rina",sub:"La mamá de Emily · vive en Florida",subEn:"Emily's mom · lives in Florida",emo:"👩🏽‍🦳",col:"#8a4f7d",ud:true},
 baye:{es:"Baye",a:"A Baye",en:"Baye",sub:"El papá de Emily · libanés, vive en el Líbano",subEn:"Emily's dad · Lebanese, lives in Lebanon",emo:"👨🏽",col:"#4f6d8a",ud:true},
 tari:{es:"Tari",a:"A Tari",en:"Tari",sub:"El hermano mayor de Emily",subEn:"Emily's older brother",emo:"🧔🏽",col:"#2f6b4f",ud:false},
 fredo:{es:"Fredo",a:"A Fredo",en:"Fredo",sub:"El hermanito de Emily, 16 años",subEn:"Emily's little brother, 16",emo:"🧑🏽",col:"#7a6a2f",ud:false},
 tachi:{es:"Tía Tachi",a:"A Tía Tachi",en:"Aunt Tachi",sub:"La tía de Emily · habla rapidísimo",subEn:"Emily's aunt · talks very fast",emo:"👩🏽‍🦱",col:"#7a3b5e",ud:true}};

/* ---------- ranks: cumulative trust points; never decays ---------- */
const THR=[0,4,10,18,28,40,54,70,88];
const MAXR=THR.length-1;
function rankOf(p){let r=0;for(let i=0;i<THR.length;i++)if(p>=THR[i])r=i;return r}
const DUO_R=5,DUO_R2=8;

/* ---------- perks (always on, once per fight) ---------- */
const PERK={
 emily:{r:2,ic:"💡",es:"Pista: una vez por pelea, quita una opción que no es.",en:"Hint: once per fight, removes one wrong option.",
   say:"Esa no es, mi amor.",sayEn:"That one's not it, love."},
 fredo:{r:2,ic:"⏭",es:"Una vez por pelea, Fredo contesta una pregunta por ti.",en:"Once per fight, Fredo answers a question for you (a boss asks it again later).",
   say:"Tranqui, esa la contesto yo.",sayEn:"Relax, I'll answer that one."},
 rina:{r:3,ic:"🪙",es:"Una vez por pelea, en un fallo, la señora Rina te cuida los pesos.",en:"Once per fight, on a miss, Ms Rina keeps your pesos safe and pays you the hit's pesos.",
   say:"Tranquilo, mijo, yo te guardo la plata.",sayEn:"Easy, dear, I'll look after your money."},
 tachi:{r:3,ic:"❤️",es:"«¡Ay, mijo!»: una vez por pelea te cura si tu vida baja de la mitad.",en:"Once per fight, heals you when a miss drops your HP below half.",
   say:"¡Ay, mijo! Ven acá, que yo te curo.",sayEn:"Oh, honey! Come here, let me fix you up."},
 tari:{r:3,ic:"🔥",es:"Empiezas cada pelea con +1 de combo.",en:"You start every fight with +1 combo.",
   say:"¡Dale, cuñao, con toda!",sayEn:"Go on, bro, give it everything!"},
 baye:{r:4,ic:"⚔",es:"Una vez por pelea, un golpe extra después de un acierto.",en:"Once per fight, a free follow-up hit after a right answer.",
   say:"¡Yalla, mijo! ¡Otra vez!",sayEn:"Yalla, son! Again!"}};
const DUO={
 emily:{es:"Corazón Costeño",en:"Coastal Heart"},
 rina:{es:"La Bendición",en:"The Blessing"},
 baye:{es:"Cedro y Palmera",en:"Cedar and Palm"},
 tari:{es:"Pared y Gol",en:"One-two and goal"},
 fredo:{es:"Champeta Doble",en:"Double Champeta"},
 tachi:{es:"Abanico Huracán",en:"Hurricane Fan"}};

/* ---------- gifts, keepsakes, favourite dishes ---------- */
const GIFTS=[
 {k:"girasoles",ic:"🌻",es:"Un ramo de girasoles",en:"A bunch of sunflowers",pr:35},
 {k:"cafe",ic:"☕",es:"Café con cardamomo",en:"Coffee with cardamom",pr:40},
 {k:"balon",ic:"⚽",es:"Un balón de fútbol",en:"A football",pr:50},
 {k:"boletas",ic:"🎟",es:"Boletas para el Junior",en:"Tickets to a Junior match",pr:60},
 {k:"cocadas",ic:"🥥",es:"Cocadas del Portal de los Dulces",en:"Coconut sweets from the Portal de los Dulces",pr:30},
 {k:"jet",ic:"🍫",es:"Chocolatinas Jet",en:"Jet chocolates (with sticker cards)",pr:25},
 {k:"bocadillo",ic:"🧀",es:"Bocadillo con queso",en:"Guava paste with cheese",pr:20}];
const GBY={};GIFTS.forEach(g=>GBY[g.k]=g);
const TASTE={
 emily:{love:"jet",like:["girasoles","cocadas"]},
 rina:{love:"girasoles",like:["cocadas","bocadillo"]},
 baye:{love:"cafe",like:["bocadillo","girasoles"]},
 tari:{love:"balon",like:["boletas","bocadillo"]},
 fredo:{love:"boletas",like:["balon","jet"]},
 tachi:{love:"cocadas",like:["girasoles","bocadillo"]}};
const GAIN={love:8,like:4,meh:2,dish:5,campOk:2,campMiss:1,d108:3,scene:1,sceneLove:2};
const GIFT_RE={
 emily:{love:["¡Chocolatinas Jet! ¿Te acordaste de mi álbum? Te quiero.","Jet chocolates! You remembered my sticker album? I love you."],
   like:["¡Ay, qué lindo! Gracias, mi amor.","Aww, how sweet! Thanks, love."],meh:["Gracias, mi amor.","Thanks, love."]},
 rina:{love:["¡Girasoles! Mis flores favoritas. Ay, mijo, qué detalle.","Sunflowers! My favourite flowers. Oh, dear, how thoughtful."],
   like:["Qué detalle tan lindo. Gracias, mijo.","What a lovely gesture. Thank you, dear."],meh:["Gracias, mijo. Muy amable.","Thank you, dear. Very kind."]},
 baye:{love:["¡Café con cardamomo! Como lo hacía mi mamá. Gracias, mijo.","Coffee with cardamom! Just the way my mother made it. Thank you, son."],
   like:["Muy amable, mijo. Gracias.","Very kind, son. Thank you."],meh:["Gracias, gracias. Muy amable.","Thanks, thanks. Very kind."]},
 tari:{love:["¡Un balón nuevo! El domingo lo estrenamos, cuñao.","A new ball! We'll break it in on Sunday, bro."],
   like:["Bacano, cuñao. Gracias.","Cool, bro. Thanks."],meh:["Gracias, cuñao.","Thanks, bro."]},
 fredo:{love:["¿Boletas para el Junior? ¡No te lo puedo creer! ¡Eres el mejor!","Tickets for Junior? I can't believe it! You're the best!"],
   like:["¡Uy, chévere! Gracias, cuñao.","Oh, nice! Thanks, bro."],meh:["Ah… gracias.","Oh… thanks."]},
 tachi:{love:["¡Cocadas del Portal! Ay, no, me vas a engordar. ¡Gracias, mijo!","Cocadas from the Portal! Oh no, you'll make me fat. Thanks, honey!"],
   like:["¡Ay, qué bello! Gracias, mijo.","Oh, how lovely! Thanks, honey."],meh:["¿Y esto? Bueno, gracias, mijo.","And this? Well, thanks, honey."]}};
const KEEP={
 emily:{ic:"📿",es:"La pulsera de Emily",en:"Emily's bracelet",say:"Mi pulsera. Para que me lleves contigo.",sayEn:"My bracelet. So you carry me with you."},
 rina:{ic:"✝️",es:"El rosario de la señora Rina",en:"Ms Rina's rosary",say:"Este rosario era de mi mamá. Cuídalo, ¿sí?",sayEn:"This rosary was my mother's. Look after it, okay?"},
 baye:{ic:"📜",es:"La receta de quibbe de Baye",en:"Baye's kibbeh recipe card",say:"Te la mandé por WhatsApp. Es de mi abuela; ahora es tuya.",sayEn:"I sent it to you on WhatsApp. It was my grandmother's; now it's yours."},
 tari:{ic:"👟",es:"Los guayos viejos de Tari",en:"Tari's old football boots",say:"Mis guayos de la suerte. Tú los vas a necesitar más que yo.",sayEn:"My lucky boots. You'll need them more than me."},
 fredo:{ic:"👕",es:"La camiseta del Junior de Fredo",en:"Fredo's Junior shirt",say:"¡Toma, mi camiseta! Ahora eres del Junior, cuñao.",sayEn:"Here, my shirt! Now you're a Junior fan, bro."},
 tachi:{ic:"🪭",es:"El abanico de Tía Tachi",en:"Aunt Tachi's fan",say:"Mi abanico de los quince. Para que no te mueras del calor.",sayEn:"The fan from my fifteenth birthday. So the heat doesn't kill you."}};
const DISH_PR=20;
/* Baye is never placed: his gift travels by post and his meal is a video call */
const FAR129={baye:1};
const DISH={
 emily:{ic:"🥭",es:"mango biche con sal y limón",en:"green mango with salt and lime",say:"Mmm… sabe a mi infancia. Ven, abrázame.",sayEn:"Mmm… tastes like my childhood. Come, hug me."},
 rina:{ic:"🫓",es:"arepa de huevo",en:"arepa de huevo (egg-stuffed fried arepa)",say:"Ay, mijo, ven acá. Un abrazo.",sayEn:"Oh, dear, come here. A hug."},
 baye:{ic:"🧆",es:"quibbe",en:"kibbeh",say:"¡Sahtein! Buen provecho, mijo. Te mando un abrazo.",sayEn:"Sahtein! Enjoy, son. Sending you a hug."},
 tari:{ic:"🍲",es:"mote de queso",en:"cheese and yam soup",say:"Esto sí es comida, cuñao. ¡Abrazo!",sayEn:"Now that's food, bro. Hug!"},
 fredo:{ic:"🍌",es:"patacón con todo",en:"a loaded fried-plantain patacón",say:"¡Uf, qué rico! Gracias, cuñao. ¡Abrazo!",sayEn:"Wow, so good! Thanks, bro. Hug!"},
 tachi:{ic:"🐟",es:"arroz con coco y pescado frito",en:"coconut rice and fried fish",say:"¡Ay, qué rico! Ven, dame un abrazo bien apretado.",sayEn:"Oh, delicious! Come, give me a big tight hug."}};

/* ---------- heart events (ranks 2/4 written; 6/8 slot in by adding entries) ---------- */
/* line: [speaker|"nar", es, en]; opts: [es, reaction es, reaction en, loved?] */
const SCENES={
 rina2:{who:"rina",r:2,ic:"🌴",es:"El balcón en Florida",en:"The balcony in Florida",lines:[
   ["nar","Videollamada. La señora Rina está en su balcón en Florida.","Video call. Ms Rina is on her balcony in Florida."],
   ["rina","¡Hola, mijo! ¿Me ves bien? Aquí hace un calor horrible.","Hi, dear! Can you see me okay? It's terribly hot here."],
   ["rina","Pero no es el calor de Cartagena, ¿oíste? Allá el calor tiene brisa.","But it's not Cartagena heat, you hear? There the heat comes with a breeze."],
   ["rina","Todas las tardes salgo aquí con mi café y rezo un rosario por mis hijos.","Every afternoon I come out here with my coffee and pray a rosary for my kids."],
   ["rina","Y ahora también rezo por ti.","And now I pray for you too."]],
  opts:[["Gracias, señora Rina. Se lo agradezco de corazón.","Ay, qué lindo. Dios te bendiga, mijo.","Oh, how sweet. God bless you, dear.",1],
   ["¿Usted extraña Cartagena?","Todos los días, mijo. Pero donde está la familia, está mi casa.","Every day, dear. But wherever family is, that's home.",0],
   ["¡Ombe, qué calor!","¡Jajá! Ya hablas como costeño, mijo.","Ha! You already talk like a costeño, dear.",0]]},
 rina4:{who:"rina",r:4,ic:"🍳",es:"La receta de la arepa de huevo",en:"The arepa de huevo recipe",lines:[
   ["nar","La señora Rina vino de visita. En la cocina huele a aceite caliente.","Ms Rina is visiting. The kitchen smells of hot oil."],
   ["rina","Ven, mijo, te voy a enseñar la arepa de huevo.","Come, dear, I'll teach you arepa de huevo."],
   ["rina","Primero la arepa se fríe, después se abre con cuidado…","First you fry the arepa, then you open it carefully…"],
   ["rina","…le metes el huevo y otra vez al aceite. ¡Cuidado, que quema!","…put the egg in and back into the oil. Careful, it's hot!"],
   ["rina","Mi mamá me la enseñó a mí, y yo se la enseñé a Emily.","My mom taught me, and I taught Emily."],
   ["rina","Ahora te toca a ti. Esta receta es de la familia.","Now it's your turn. This recipe belongs to the family."]],
  opts:[["Qué honor, señora Rina.","Tú ya eres de la familia, mijo.","You're already family, dear.",1],
   ["¿Me la puede enseñar otra vez?","¡Claro! Las veces que quieras.","Of course! As many times as you like.",0],
   ["¡Qué rico huele!","Espérate a que la pruebes.","Wait till you taste it.",0]]},
 baye2:{who:"baye",r:2,ic:"☕",es:"Un tinto por videollamada",en:"A coffee on a video call",lines:[
   ["nar","Videollamada tempranito. Baye tiene su tinto en la mano y te saluda.","An early video call. Baye has his coffee in hand and says hi."],
   ["baye","¡Buenos días, mijo! Ve y sírvete un tinto, que yo te espero.","Morning, son. Go pour yourself a coffee, I'll wait."],
   ["baye","Mi mamá hacía el café con cardamomo, ¿sabías?","My mother made coffee with cardamom, did you know?"],
   ["baye","Cuando yo era pelao, ese olor me despertaba todas las mañanas.","When I was a kid, that smell woke me up every morning."],
   ["baye","Tú con tu tinto, yo con el mío. Y el corazón, con la familia.","You with your coffee, me with mine. And my heart, with the family."]],
  opts:[["Algún día quiero probar su café con cardamomo.","¡Inshallah! Te mando la receta.","God willing. I'll send you the recipe.",1],
   ["Su café se ve muy bueno, Baye.","La próxima vez, con cardamomo.","Next time, with cardamom.",0],
   ["¿Usted extraña su tierra?","Mucho, mijo. Pero donde está la familia, está el corazón.","A lot, son. But where the family is, that's where my heart is.",0]]},
 baye4:{who:"baye",r:4,ic:"🧆",es:"El quibbe por videollamada",en:"Kibbeh on a video call",lines:[
   ["nar","Domingo por la tarde. Baye te hace videollamada con las manos llenas de carne y trigo.","Sunday afternoon. Baye video-calls you, his hands full of meat and bulgur."],
   ["baye","Esto es kibbeh. En Cartagena le dicen quibbe, ¿sabías?","This is kibbeh. In Cartagena they call it quibbe, did you know?"],
   ["baye","Los libaneses llegaron a la costa colombiana hace más de cien años.","The Lebanese came to Colombia's coast more than a hundred years ago."],
   ["baye","Trajeron el quibbe, el arroz con fideos… y la fe maronita.","They brought kibbeh, rice with vermicelli… and the Maronite faith."],
   ["baye","Fíjate bien, mijo. Así, con el dedo, le haces el hueco.","Watch closely, son. Like this, with your finger, you make the hole."],
   ["baye","Ahora tú con tu masa, que yo te miro. ¡Eso! Tienes manos de libanés.","Now you with your dough, I'm watching. That's it! You have Lebanese hands."]],
  opts:[["Gracias por enseñarme, Baye.","Las recetas de la familia se enseñan así, mijo, aunque sea por el celular.","Family recipes get taught like this, son, even over the phone.",1],
   ["¿Así está bien?","Perfecto. Un poquito más fino.","Perfect. A little thinner.",0],
   ["¡Se ve delicioso!","Espera a que salga del aceite.","Wait till it comes out of the oil.",0]]},
 tachi2:{who:"tachi",r:2,ic:"🗣",es:"El chisme de Tía Tachi",en:"Aunt Tachi's gossip",lines:[
   ["nar","Tía Tachi te agarra del brazo en el patio.","Aunt Tachi grabs your arm in the patio."],
   ["tachi","¡Ven acá, ven acá! ¿Ya te contaron lo de la vecina?","Come here, come here! Did they tell you about the neighbour?"],
   ["tachi","Que se fue pa' Barranquilla con el novio y no le dijo a nadie, ¡a nadie!","That she ran off to Barranquilla with her boyfriend and told no one, no one!"],
   ["tachi","Y la mamá, ¡ay, Dios mío!, llorando en la puerta toda la tarde.","And her mom, oh my God!, crying at the door all afternoon."],
   ["tachi","Pero eso no lo sabes por mí, ¿oíste? Yo no dije nada.","But you didn't hear it from me, you hear? I didn't say a thing."]],
  opts:[["¡No me digas! ¿Y entonces?","¡Ajá! Por eso me caes bien: tú sí escuchas.","Right?! That's why I like you: you actually listen.",1],
   ["Tranquila, tía, yo no digo nada.","¡Así me gusta! Calladito.","That's how I like it! Mum's the word.",0],
   ["Más despacio, por favor.","¡Ay, perdón, mijo! Es que el chisme no espera.","Oh, sorry, honey! Gossip just can't wait.",0]]},
 tachi4:{who:"tachi",r:4,ic:"🪭",es:"El abanico de los quince",en:"The fifteenth-birthday fan",lines:[
   ["nar","Tía Tachi vino de visita desde Florida. Hace calor y ella se abanica sin parar.","Aunt Tachi is visiting from Florida. It's hot and she fans herself nonstop."],
   ["tachi","Este abanico me lo regaló mi mamá cuando cumplí quince.","My mom gave me this fan when I turned fifteen."],
   ["tachi","Mira esta foto de la fiesta. ¡Yo bailé toda la noche!","Look at this photo of the party. I danced all night!"],
   ["tachi","Todo el mundo dice que hablo rápido. ¡Mentira! Ustedes escuchan lento.","Everyone says I talk fast. Lies! You all just listen slowly."],
   ["tachi","Pero contigo hablo más despacito, porque te quiero, ¿sí?","But with you I talk a little slower, because I love you, okay?"]],
  opts:[["Yo también la quiero, tía.","¡Ay, mijo! Me vas a hacer llorar.","Oh, honey! You're going to make me cry.",1],
   ["¡Qué bonita la foto!","¿Verdad? Estaba flaquita.","Right? I was so skinny.",0],
   ["Hable rápido, tía, que yo aprendo.","¡Eso es! Así se aprende, a lo costeño.","That's it! That's how you learn, costeño style.",0]]},
 fredo2:{who:"fredo",r:2,ic:"⚽",es:"Fútbol en la cancha",en:"Football on the pitch",lines:[
   ["nar","Cancha del barrio, al atardecer. Fredo te pasa el balón.","The barrio pitch at sunset. Fredo passes you the ball."],
   ["fredo","¡Ey, cuñao! ¿Tú juegas o qué?","Hey, bro! You play or what?"],
   ["fredo","Yo soy del Junior, a muerte. Tari es del Real Cartagena, pobrecito.","I'm Junior till I die. Tari supports Real Cartagena, poor guy."],
   ["fredo","Algún día quiero jugar en Europa, como Luis Díaz.","Someday I want to play in Europe, like Luis Díaz."],
   ["fredo","Pero no le digas a mi mamá: ella quiere que sea médico.","But don't tell my mom: she wants me to be a doctor."]],
  opts:[["¡Tú puedes, Fredo! Pásame el balón.","¡Eso, cuñao! ¡A jugar!","That's it, bro! Let's play!",1],
   ["Tu secreto está seguro conmigo.","Bacano. Tú sí eres de confianza.","Cool. You're someone I can trust.",0],
   ["¿Quién es Luis Díaz?","¡¿Qué?! ¡Lucho, el guajiro! ¡El mejor de Colombia, cuñao!","What?! Lucho, the guy from La Guajira! The best in Colombia, bro!",0]]},
 fredo4:{who:"fredo",r:4,ic:"🔊",es:"Champeta en la calle",en:"Champeta in the street",lines:[
   ["nar","Fiesta en la calle. Suena un picó a todo volumen.","Street party. A picó sound system plays full blast."],
   ["fredo","¡Esa canción es mi favorita! ¿Sabes bailar champeta?","That song's my favourite! Can you dance champeta?"],
   ["fredo","Mira: rodillas sueltas, la cadera así… ¡y sonríe, que no es un examen!","Look: loose knees, hips like this… and smile, it's not an exam!"],
   ["fredo","Los viejos dicen que la champeta es pura bulla. ¡Pero en las fiestas son los primeros en bailar!","The old folks say champeta is just noise. But at parties they're the first ones dancing!"],
   ["fredo","Ahora sí: tú y yo, Champeta Doble. ¡Vamos!","Now then: you and me, Double Champeta. Let's go!"]],
  opts:[["¡Vamos! Enséñame otra vez.","¡Así, así! ¡Tienes el tumbao!","Like that, like that! You've got the groove!",1],
   ["¡Los viejos bailan mejor que yo!","¡Jajaja! Eso sí es verdad.","Hahaha! That's actually true.",0],
   ["Me da pena bailar.","¿Pena? Aquí nadie te mira, cuñao. ¡Dale!","Embarrassed? Nobody's watching, bro. Go on!",0]]},
 tari2:{who:"tari",r:2,ic:"🚪",es:"Tari en la puerta",en:"Tari at the door",lines:[
   ["nar","Tari te espera en la puerta de la casa, serio.","Tari waits at the house door, looking serious."],
   ["tari","Oye, ven acá. Quiero hablar contigo un momento.","Hey, come here. I want to talk to you for a moment."],
   ["tari","Emily es mi hermanita. Yo la cuido desde que era así de chiquita.","Emily is my little sister. I've looked after her since she was this small."],
   ["tari","Pero te veo aprendiendo español por ella… y eso me gusta.","But I see you learning Spanish for her… and I like that."],
   ["tari","Bienvenido a la familia, cuñao. Pero pórtate bien, ¿oíste?","Welcome to the family, bro. But behave, you hear?"]],
  opts:[["Te lo prometo, Tari. La quiero mucho.","Eso es lo que quería oír.","That's what I wanted to hear.",1],
   ["Gracias por recibirme.","Aquí la puerta siempre está abierta.","The door here is always open.",0],
   ["¿Y si no me porto bien?","Jajá… mejor ni preguntes.","Ha… better not ask.",0]]},
 tari4:{who:"tari",r:4,ic:"👟",es:"Los guayos de Tari",en:"Tari's football boots",lines:[
   ["nar","Tari limpia unos guayos viejos en el patio.","Tari cleans an old pair of football boots in the patio."],
   ["tari","Con estos guayos jugué mi primer torneo. Tenía doce años.","I played my first tournament in these boots. I was twelve."],
   ["tari","Mi papá venía a todos los partidos, aunque trabajaba todo el día.","Dad came to every game, even though he worked all day."],
   ["tari","Ahora él está en el Líbano y lo extraño mucho.","Now he's in Lebanon and I miss him a lot."],
   ["tari","Por eso me gusta que tú hables con él. Él te tiene cariño, ¿sabes?","That's why I like that you talk with him. He's fond of you, you know?"]],
  opts:[["Yo también le tengo cariño a tu papá.","Se lo voy a decir. Se va a poner feliz.","I'll tell him. He'll be so happy.",1],
   ["¿Todavía juegas?","Los domingos, con los amigos. ¡Vente!","On Sundays, with friends. Come along!",0],
   ["Esos guayos tienen historia.","Muchísima, cuñao. Muchísima.","A whole lot, bro. A whole lot.",0]]},
 emily2:{who:"emily",r:2,ic:"🌅",es:"Atardecer en la muralla",en:"Sunset on the city wall",lines:[
   ["nar","Atardecer en la muralla. Emily se sienta a tu lado.","Sunset on the city wall. Emily sits down next to you."],
   ["emily","¿Sabes por qué te traje aquí? Es mi sitio favorito de Cartagena.","Do you know why I brought you here? It's my favourite spot in Cartagena."],
   ["emily","De niña venía con mi papá a ver el sol meterse en el mar.","As a girl I came here with my dad to watch the sun set into the sea."],
   ["emily","Me pone feliz que estés aprendiendo. Mi familia lo nota, ¿sabes?","It makes me happy that you're learning. My family notices, you know?"],
   ["emily","Mi mamá ya me preguntó cuándo vuelves.","My mom already asked me when you're coming back."]],
  opts:[["Lo hago por ti y por tu familia.","Ay, mi amor… gracias.","Oh, my love… thank you.",1],
   ["Este sitio es precioso.","¿Verdad? Ahora también es tuyo.","Right? Now it's yours too.",0],
   ["¿En serio tu mamá preguntó?","¡Sí! Ya te quiere, bobo.","Yes! She already loves you, silly.",0]]},
 emily4:{who:"emily",r:4,ic:"🥂",es:"El brindis",en:"The toast",lines:[
   ["nar","Tarde de lluvia en la casa. Emily te toma la mano.","A rainy afternoon at the house. Emily takes your hand."],
   ["emily","Al principio me daba miedo presentarte a mi familia.","At first I was scared to introduce you to my family."],
   ["emily","Mi familia es grande, bullosa… y habla rapidísimo.","My family is big, loud… and talks super fast."],
   ["emily","Pero tú no te rendiste. Hasta Tía Tachi dice que le entiendes.","But you didn't give up. Even Aunt Tachi says you understand her."],
   ["emily","En la próxima cena familiar, quiero que tú hagas el brindis.","At the next family dinner, I want you to make the toast."]],
  opts:[["¡Claro que sí! Voy a practicar.","¡Ese es mi amor!","That's my love!",1],
   ["Me da nervios, pero lo hago.","Los nervios son normales. Yo te ayudo.","Nerves are normal. I'll help you.",0],
   ["¿Y si me equivoco?","Entonces todos se ríen contigo, no de ti.","Then everyone laughs with you, not at you.",0]]}};
const SCENE_RANKS=[2,4,6,8];
const sceneOf=(who,r)=>SCENES[who+r]||null;

/* ---------- state ---------- */
function S(){try{st.f129=st.f129||{}}catch(_){return {v:1,p:{},d108:{},duo:0}}const s=st.f129;s.v=1;s.p=s.p||{};s.d108=s.d108||{};if(typeof s.duo!=="number")s.duo=0;
  ORDER.forEach(w=>{const p=s.p[w]=s.p[w]||{};if(typeof p.pts!=="number"||!(p.pts>=0))p.pts=0;p.seen=p.seen||{};p.pick=p.pick||{};if(p.ks===undefined)p.ks=null;if(p.gift===undefined)p.gift=null;if(p.dish===undefined)p.dish=null});return s}
const ptsOf=w=>{const p=S().p[w];return p?p.pts:0};
const rank=w=>PPL[w]?rankOf(ptsOf(w)):0;

/* every unlock a person has, in rank order (for «Próximo») */
function unlocks(w){const out=[];const pk=PERK[w];if(pk)out.push({r:pk.r,ic:pk.ic,es:pk.es,en:pk.en,k:"perk"});
  SCENE_RANKS.forEach(r=>{const sc=sceneOf(w,r);if(sc)out.push({r,ic:"🎬",es:"Escena: «"+sc.es+"»",en:"Scene: "+sc.en,k:"scene",id:w+r})});
  out.push({r:DUO_R,ic:"🤝",es:"Remate doble: «"+DUO[w].es+"»",en:"Duo finisher: "+DUO[w].en,k:"duo"});
  out.push({r:DUO_R2,ic:"🤝",es:"«"+DUO[w].es+"» más fuerte",en:DUO[w].en+", stronger",k:"duo2"});
  return out.sort((a,b)=>a.r-b.r)}
const nextUnlock=w=>{const r=rank(w);return unlocks(w).find(u=>u.r>r)||null};
const newScenes=w=>SCENE_RANKS.filter(r=>sceneOf(w,r)&&rank(w)>=r&&!S().p[w].seen[r]);
const newScenesAll=()=>ORDER.reduce((n,w)=>n+newScenes(w).length,0);

/* the one way trust changes: it only ever goes up */
function gain(w,n,why){if(!PPL[w])return null;n=Math.max(0,Math.round(+n||0));if(!n)return {who:w,from:rank(w),to:rank(w),n:0};
  const p=S().p[w],from=rankOf(p.pts);p.pts+=n;const to=rankOf(p.pts);saveF();
  if(to>from)try{rankUp(w,from,to)}catch(_){}
  try{if(window.HZbus)HZbus.emit("f129",{who:w,n,why:why||null,from,to})}catch(_){}
  return {who:w,from,to,n}}
function rankUp(w,from,to){const P=PPL[w];
  try{sfx.rank()}catch(_){}
  toastF("💞 Confianza con "+String(P.es).replace(/^La /,"la ")+": ¡rango "+to+"! · Trust with "+P.en+": rank "+to);
  unlocks(w).filter(u=>u.r>from&&u.r<=to).forEach((u,i)=>setTimeout(()=>toastF((u.k==="scene"?"🎬 Escena nueva · New scene: ":"✨ Nuevo · New: ")+u.es.replace(/^Escena: /,"")),900*(i+1)))}

/* ---------- 1. trust from La Campaña answers ---------- */
let IX=null;
function idx(){const d=window.HZmi124;if(!d||!Array.isArray(d.trees))return null;if(IX&&IX.d===d)return IX;const m={};
  const add=(t,w)=>{const k=nrmF(clnF(t));if(k&&w&&!(k in m))m[k]=w};
  d.trees.forEach(t=>{(t.questions||[]).forEach(q=>{add(q.es,q.who);(q.answers||[]).forEach(a=>add(a.es,q.who))});
    (t.curveballs||[]).forEach(c=>{add(c.es,c.who);if(c.move)add(c.move.es,c.who)})});
  IX={d,m};return IX}
function whoOf(chunk){const k=nrmF(clnF(chunk));if(!k)return null;
  try{const h=window.HZp122_campana_test,CP=h&&h.CP,t=CP&&Array.isArray(CP.turns)?CP.turns[CP.i]:null;
    if(t&&PPL[t.who]&&((t.right&&nrmF(clnF(t.right.es))===k)||nrmF(clnF(t.es))===k))return t.who}catch(_){}
  const X=idx(),w=X&&X.m[k];return PPL[w]?w:null}
function onP(e){if(!e||e.mod!=="campana")return;const w=whoOf(e.chunk);if(!w)return;gain(w,e.ok?GAIN.campOk:GAIN.campMiss,"campana")}

/* Rina's family talk scenes (HZd108): once a day each */
const D108_RINA=["casa","bendicion","regalo"];
function pollD108(){try{if(!window.HZs108)return;const e=HZs108(),td=tdF(),s=S();if(!e||!e.done)return;
  D108_RINA.forEach(k=>{if(String(e.done[k]||"").slice(0,10)===td&&s.d108[k]!==td){s.d108[k]=td;gain("rina",GAIN.d108,"d108:"+k)}})}catch(_){}}

/* ---------- 2. battle perks ---------- */
const hasPerk=w=>!!(PERK[w]&&rank(w)>=PERK[w].r);
function fightOK(b){return !!(b&&b.mode!=="medic")}
function fs(b){if(!b.f129)b.f129={u:{},duo:0};return b.f129}
const canUse=(b,w)=>fightOK(b)&&hasPerk(w)&&!fs(b).u[w];
const use=(b,w)=>{fs(b).u[w]=1};
function sayPerk(w,extra){const k=PERK[w];toastF(PPL[w].es+": «"+k.say+"»"+(extra?" "+extra.es:"")+" · "+k.sayEn+(extra?" "+extra.en:""))}

function onStart(){const b=battleF();if(!b)return;b.f129={u:{},duo:0};if(!fightOK(b))return;
  if(canUse(b,"tari")){use(b,"tari");b.combo=(b.combo||0)+1;b.maxCombo=Math.max(b.maxCombo||0,b.combo);
    setTimeout(()=>popF("🔥 Tari: +1 combo","var(--gold)"),300);sayPerk("tari");try{renderBattle()}catch(_){}}}

function hint(){const b=battleF();if(!b||b.phase!=="q"||!canUse(b,"emily"))return false;const q=b.queue&&b.queue[b.i];if(!q||!Array.isArray(q.opts))return false;
  b.removed=Array.isArray(b.removed)?b.removed:[];const left=q.opts.map((o,i)=>i).filter(i=>!b.removed.includes(i));if(left.length<=2)return false;
  const wrong=left.filter(i=>!q.opts[i].ok);if(!wrong.length)return false;
  use(b,"emily");b.removed.push(wrong[Math.floor(Math.random()*wrong.length)]);sayPerk("emily");popF("💡 Emily","var(--good)");try{renderBattle()}catch(_){}return true}

function skip(){const b=battleF();if(!b||b.phase!=="q"||!canUse(b,"fredo"))return false;const q=b.queue&&b.queue[b.i];if(!q)return false;
  use(b,"fredo");try{clearTimers()}catch(_){}
  const right=Array.isArray(q.opts)?(q.opts.find(o=>o.ok)||{}).t:null;
  if(b.requeue&&q.it&&typeof makeQ==="function")try{b.queue.push(makeQ(q.it))}catch(_){}
  b.over=b.mode!=="boss"&&b.i>=b.queue.length-1;
  sayPerk("fredo",right?{es:"Era: «"+right+"».",en:""}:null);popF("⏭ Fredo","var(--sky)");
  b.phase="result";try{nextQ()}catch(_){}return true}

/* Rina + Tachi after a miss; reads the state before and after the real answer() */
function afterMiss(b,pre){const mh=(()=>{try{return maxHP()}catch(_){return 30}})();
  if(canUse(b,"rina")){use(b,"rina");let back=0;if(cashF()<pre.cash){back=pre.cash-cashF();st.cash=pre.cash}
    const pay=(b.mode==="wild"?4:3)*(b.golden?3:1);try{gainCash(pay)}catch(_){try{st.cash+=pay}catch(_){}}b.cash=(b.cash||0)+pay;
    sayPerk("rina");setTimeout(()=>popF("🪙 Rina +$"+(pay+back),"var(--gold)"),250)}
  if(st.hp<pre.hp&&st.hp<=mh*.5&&canUse(b,"tachi")){use(b,"tachi");const heal=Math.max(6,Math.round(mh*.35)),was=st.hp;st.hp=Math.min(mh,st.hp+heal);
    if(was<=0&&b.over)b.over=b.mode!=="boss"&&b.i>=b.queue.length-1&&!b.requeue;
    sayPerk("tachi");setTimeout(()=>popF("❤️ ¡Ay, mijo! +"+(st.hp-was)+" HP","var(--good)"),300);saveF();try{renderBattle()}catch(_){}}}

/* Baye: a free follow-up hit on one right answer per fight (bosses lose the HP; elsewhere XP and pesos) */
function preStrike(b){if(!b||!b.active||!canUse(b,"baye"))return null;use(b,"baye");
  let lv=1;try{lv=level(st.xp)}catch(_){}const extra=Math.max(4,Math.round((10+lv)*.5));
  if(b.mode==="boss")b.foeHP=(b.foeHP||0)-extra;else{try{gainXP(4)}catch(_){}b.xp=(b.xp||0)+4}
  try{gainCash(3)}catch(_){}b.cash=(b.cash||0)+3;return extra}

/* duo finisher: rides fx128c's every-5th «¡Remate!» (window.HZfin128), one family member at a time */
function duoPick(){const ok=ORDER.filter(w=>rank(w)>=DUO_R);if(!ok.length)return null;const s=S();const w=ok[s.duo%ok.length];s.duo++;return w}
function duo(b){const w=duoPick();if(!w)return null;const strong=rank(w)>=DUO_R2,dmg=strong?10:5,pes=strong?10:5;fs(b).duo++;
  if(b.mode==="boss")b.foeHP=(b.foeHP||0)-dmg;try{gainCash(pes)}catch(_){}b.cash=(b.cash||0)+pes;
  try{sfx.crit&&sfx.crit()}catch(_){}
  try{const d=document.createElement("div");d.className="f129duo";d.setAttribute("role","status");
    d.innerHTML=`<b>🤝 ¡${escF(PPL[w].es)} y tú: ${escF(DUO[w].es)}!</b><small>${escF(PPL[w].en)} and you: ${escF(DUO[w].en)} · +$${pes}</small>`;
    document.body.appendChild(d);setTimeout(()=>{try{d.remove()}catch(_){}},1400)}catch(_){}
  saveF();return {who:w,dmg,pes,shout:"¡"+DUO[w].es+"!"}}

function decoBattle(){const b=battleF();if(!b||b.phase!=="q"||!fightOK(b))return;const v=viewF();if(!v||!v.querySelector)return;
  const q=b.queue&&b.queue[b.i];if(!q)return;const slab=v.querySelector("#qtxt");if(!slab||v.querySelector(".f129bb"))return;
  const rem=Array.isArray(b.removed)?b.removed.length:0,canHint=canUse(b,"emily")&&Array.isArray(q.opts)&&q.opts.length-rem>2,canSkip=canUse(b,"fredo");
  if(!canHint&&!canSkip)return;
  let h=`<div class="f129bb hz-nogl">`;
  if(canHint)h+=`<button type="button" class="btn sm f129pk" id="f129hint">💡 Pista de Emily<span class="f129en">Emily's hint</span></button>`;
  if(canSkip)h+=`<button type="button" class="btn sm f129pk" id="f129skip">⏭ Fredo la contesta<span class="f129en">Fredo takes this one</span></button>`;
  slab.insertAdjacentHTML("afterend",h+`</div>`);
  const a=v.querySelector("#f129hint");if(a)a.onclick=()=>hint();const c=v.querySelector("#f129skip");if(c)c.onclick=()=>skip()}

function installBattle(){
  if(typeof startBattle==="function"&&!startBattle.__f129){const f=startBattle;startBattle=function(){const r=f.apply(this,arguments);try{onStart()}catch(e){console.warn("f129",e)}return r};startBattle.__f129=1}
  if(typeof renderBattle==="function"&&!renderBattle.__f129){const f=renderBattle;renderBattle=function(){const r=f.apply(this,arguments);try{decoBattle()}catch(e){console.warn("f129",e)}return r};renderBattle.__f129=1}
  if(typeof answer==="function"&&!answer.__f129){const f=answer;answer=function(k){const b=battleF();let pre=null,i0=-1;
      try{if(b&&b.phase==="q"&&fightOK(b)){i0=b.i;pre={hp:st.hp,cash:cashF()}}}catch(_){}
      const r=f.apply(this,arguments);
      try{if(pre&&b.phase!=="q"&&b.i===i0&&b.pick===k&&b.lastOk===false)afterMiss(b,pre)}catch(e){console.warn("f129",e)}
      return r};answer.__f129=1}
  if(typeof strike==="function"&&!strike.__f129){const f=strike;strike=function(){const b=battleF();let ex=null;try{ex=preStrike(b)}catch(_){}
      const r=f.apply(this,arguments);
      if(ex){sayPerk("baye");setTimeout(()=>popF("⚔ Baye +"+ex,"var(--gold)"),350)}
      return r};strike.__f129=1}
  {const f0=window.HZfin128;if(typeof f0==="function"&&!f0.__f129){const w=function(){const b=battleF();
      try{if(b&&b.active&&fightOK(b)&&(b.phase==="timing"||b.phase==="q")){const d=duo(b);if(d)return d.shout}}catch(_){}
      return f0.apply(this,arguments)};w.__f129=1;window.HZfin128=w}}}

/* ---------- 3. screens ---------- */
const UI={scr:"list",who:null,from:"world",sc:null,res:null};
const hearts=r=>{let h="";for(let i=1;i<=MAXR;i++)h+=i<=r?"♥":"♡";return h};
const face=(w,s)=>{const P=PPL[w];if(!P)return `<span class="f129face f129nar" aria-hidden="true">📖</span>`;return `<span class="f129face" aria-hidden="true" style="background:${P.col}">${P.emo}</span>`};
const en=t=>`<span class="f129en">${escF(t)}</span>`;
/* Steam Deck / pad: glyph chips in the pad layer's .hz-b look, only while body[data-input=pad] */
const GLF={A:["A","a","✕"],B:["B","b","○"],X:["X","x","□"],Y:["Y","y","△"],LB:["LB","sh","L1"],RB:["RB","sh","R1"],DP:["✚","","✚"]};
const chipF=k=>{const g=GLF[k]||[k,"",k],alt=window.HZPS||(window.HZDECK&&(k==="LB"||k==="RB"));return `<span class="hz-b ${g[1]} f129pad" aria-hidden="true">${alt?g[2]:g[0]}</span>`};
const hintF=parts=>`<div class="f129hint f129pad" aria-hidden="true">${parts.map(([k,es])=>`<span>${[].concat(k).map(chipF).join("")} ${escF(es)}</span>`).join("")}</div>`;
function shell(title,sub,body,backLbl){return `<div class="stack e108 f129 hz-nogl" id="f129root"><div class="row" style="justify-content:space-between;align-items:center">`+
  `<h1 class="pix" style="font-size:15px">${title}${sub?en(sub):""}</h1><button class="btn sm" id="f129bk" type="button" aria-label="${backLbl||"Volver · back"}">◀ Volver ${chipF("B")}</button></div>${body}</div>`}
/* person page: the six people as tabs, so the pad's LB / RB (which press the next [role=tab]) switch person */
function tabsF(cur){return `<div class="f129tabs" role="tablist" aria-label="Familia">${chipF("LB")}`+ORDER.map(w=>`<button type="button" class="f129tab${w===cur?" on":""}" role="tab" aria-selected="${w===cur}" data-f129t="${w}" aria-label="${escF(PPL[w].es)}">${PPL[w].emo}<span class="f129tn">${escF(PPL[w].es.replace(/^La señorita /,""))}</span></button>`).join("")+`${chipF("RB")}</div>`}

function listH(){const rows=ORDER.map(w=>{const P=PPL[w],r=rank(w),nw=newScenes(w).length;
    return `<button class="opt f129row" type="button" data-f129p="${w}">${face(w)}<span class="c108"><b>${escF(P.es)}</b> <span class="f129hearts" aria-label="Rango ${r} de ${MAXR}">${hearts(r)}</span>`+
      `${nw?` <span class="chip small f129new">¡Escena nueva!</span>`:""}${en(P.subEn+" · rank "+r+"/"+MAXR)}</span></button>`}).join("");
  return shell("💞 Confianza","Family bonds",`<div class="win stack"><div>Cada vez que practicas con alguien de la familia, la confianza crece. Nunca baja.${en("Every time you practise with someone in the family, trust grows. It never goes down.")}</div>`+
    `<div class="small">Sube con La Campaña, con 🎁 regalos y comiendo juntos. Cada rango trae algo: ventajas en pelea, escenas y un remate doble.${en("It grows with La Campaña, gifts and shared meals. Each rank brings something: battle perks, scenes and a duo finisher.")}</div></div>`+
    `<div class="opts">${rows}</div>`+hintF([["DP","elige"],["A","abrir"],["B","volver"]]),UI.from==="hub"?"Volver al Parche · back":"Volver al mapa · back")}

function personH(w){const P=PPL[w],p=S().p[w],r=rank(w),nx=nextUnlock(w),td=tdF();
  const need=r<MAXR?THR[r+1]-p.pts:0,span=r<MAXR?THR[r+1]-THR[r]:1,pct=r<MAXR?Math.round((p.pts-THR[r])/span*100):100;
  const pk=PERK[w],perk=`<div class="f129card"><div class="lbl">Ventaja en pelea${en("Battle perk")}</div><div>${pk.ic} ${escF(pk.es)}${en(pk.en)}</div>`+
    `<div class="small">${r>=pk.r?"✅ Activa · On, every fight":"🔒 Rango "+pk.r+" · Rank "+pk.r}</div>`+
    `<div style="margin-top:6px">🤝 Remate doble: «${escF(DUO[w].es)}»${en("Duo finisher on every 5th in a row: "+DUO[w].en+(r>=DUO_R2?" (strong)":""))}</div>`+
    `<div class="small">${r>=DUO_R2?"✅ Al máximo · Full power":r>=DUO_R?"✅ Activo · On (más fuerte en rango 8 · stronger at rank 8)":"🔒 Rango "+DUO_R+" · Rank "+DUO_R}</div></div>`;
  const scn=SCENE_RANKS.map(sr=>{const sc=sceneOf(w,sr);if(!sc)return "";const open=r>=sr,seen=!!p.seen[sr];
    return open?`<button class="opt" type="button" data-f129s="${w+sr}"><span class="k">${sc.ic}</span><span class="c108"><b>${escF(sc.es)}</b>${seen?"":` <span class="chip small f129new">¡Nueva!</span>`}${en(sc.en+(seen?" · watch again":" · new scene"))}</span></button>`
      :`<button class="opt" type="button" disabled><span class="k">🔒</span><span class="c108">Rango ${sr}: escena${en("Rank "+sr+": scene")}</span></button>`}).join("");
  const ks=KEEP[w],keep=p.ks?`<div>${ks.ic} <b>${escF(ks.es)}</b>${en(ks.en)}<div class="small">«${escF(ks.say)}»${en(ks.sayEn)}</div></div>`
    :`<div class="small">Todavía no. Dale un regalo que le encante.${en("Not yet. Give a gift they love.")}</div>`;
  const giftDone=p.gift===td,dishDone=p.dish===td,d=DISH[w],cash=cashF();
  const acts=`<div class="opts">`+
    `<button class="opt" type="button" data-f129a="gift" ${giftDone?"disabled":""}><span class="k">🎁</span><span class="c108"><b>Regalar</b>${en(giftDone?"You already gave a gift today. Tomorrow again.":"Give a gift (one a day)")}</span></button>`+
    `<button class="opt" type="button" data-f129a="dish" ${dishDone||cash<DISH_PR?"disabled":""}><span class="k">${d.ic}</span><span class="c108"><b>${FAR129[w]?"Comer juntos por videollamada":"Comer juntos"}: ${escF(d.es)} · $${DISH_PR}</b>`+
      `${en(dishDone?"You already ate together today.":cash<DISH_PR?"You need $"+(DISH_PR-cash)+" more.":"Their favourite dish, then a hug (once a day)")}</span></button></div>`;
  return shell(face(w)+" "+escF(P.es),P.subEn,tabsF(w)+`<div class="win stack"><div class="f129hearts big" aria-label="Rango ${r} de ${MAXR}">${hearts(r)}</div>`+
    `<div>Rango ${r} de ${MAXR}${en("Rank "+r+" of "+MAXR)}</div>`+
    (r<MAXR?`<div class="f129bar" role="progressbar" aria-label="Confianza" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><div class="small">Faltan ${need} para el rango ${r+1}${en(need+" more trust to rank "+(r+1))}</div>`:`<div class="small">¡Confianza total!${en("Full trust!")}</div>`)+
    (nx?`<div class="small">Próximo (rango ${nx.r}): ${nx.ic} ${escF(nx.es)}${en("Next (rank "+nx.r+"): "+nx.en)}</div>`:"")+`</div>`+
    acts+perk+`<div class="win stack"><div class="lbl">Escenas${en("Scenes")}</div><div class="opts">${scn}</div></div>`+
    `<div class="win stack"><div class="lbl">Recuerdo${en("Keepsake")}</div>${keep}</div>`,"Volver · back")}

function giftH(w){const P=PPL[w],cash=cashF();
  if(UI.res)return resH(w);
  const rows=GIFTS.map(g=>`<button class="opt" type="button" data-f129g="${g.k}" ${cash<g.pr?"disabled":""}><span class="k">${g.ic}</span><span class="c108"><b>${escF(g.es)} · $${g.pr}</b>${en(g.en+(cash<g.pr?" · you need $"+(g.pr-cash)+" more":""))}</span></button>`).join("");
  return shell("🎁 Regalar a "+escF(P.es),"Give "+P.en+" a gift",`<div class="win stack"><div>¿Qué le regalas?${en("What do you give?")}</div><div class="small">Tienes $${cash}${en("You have $"+cash+". One gift a day each.")}</div></div><div class="opts">${rows}</div>`,"Volver · back")}

function resH(w){const R=UI.res,P=PPL[w];
  return shell(face(w)+" "+escF(P.es),"",`<div class="win stack f129res" aria-live="polite">${R.html}<div class="f129gain">💞 +${R.n} de confianza${en("+"+R.n+" trust")}</div>`+
    (R.ks?`<div class="f129ks">🎖 Recuerdo nuevo: ${KEEP[w].ic} <b>${escF(KEEP[w].es)}</b>${en("New keepsake: "+KEEP[w].en)}<div>${escF(P.es)}: «${escF(KEEP[w].say)}»${en(KEEP[w].sayEn)}</div></div>`:"")+
    `<button class="btn gold wide" type="button" data-f129a="done">Seguir ▶ ${chipF("A")}${en("Continue")}</button></div>`,"Volver · back")}

function giveGift(w,k){const g=GBY[k],p=S().p[w],td=tdF();if(!g||!PPL[w]||p.gift===td||cashF()<g.pr)return null;
  try{st.cash-=g.pr}catch(_){return null}try{updHud()}catch(_){}
  const T=TASTE[w],tier=T.love===k?"love":T.like.indexOf(k)>=0?"like":"meh";p.gift=td;
  let ks=false;if(tier==="love"&&!p.ks){p.ks=td;ks=true}
  const g2=gain(w,GAIN[tier],"gift:"+k);saveF();const re=GIFT_RE[w][tier];
  const html=(FAR129[w]?`<div class="small">Tú: «Le mandé un regalito, Baye.»${en("You: I sent you a little gift, Baye.")}</div>`:`<div class="small">Tú: «${PPL[w].ud?"Esto es para usted.":"Esto es para ti."}»${en("You: This is for you.")}</div>`)+
    `<div class="f129line">${face(w)} <span><b>${escF(PPL[w].es)}:</b> «${escF(re[0])}»${en(re[1])}</span></div>`+
    (tier==="love"?`<div class="f129ok">${escF(PPL[w].a)} le encantó.${en(PPL[w].en+" loved it.")}</div>`:tier==="like"?`<div class="f129ok">${escF(PPL[w].a)} le gustó.${en(PPL[w].en+" liked it.")}</div>`:"");
  try{tier==="love"?sfx.ok(3):sfx.ok(1)}catch(_){}
  return {tier,ks,n:GAIN[tier],html,to:g2&&g2.to}}

function eatTogether(w){const p=S().p[w],td=tdF(),d=DISH[w];if(!PPL[w]||p.dish===td||cashF()<DISH_PR)return null;
  try{st.cash-=DISH_PR}catch(_){return null}try{updHud()}catch(_){}p.dish=td;gain(w,GAIN.dish,"dish");saveF();try{sfx.ok(2)}catch(_){}
  const html=(FAR129[w]?`<div class="small">${d.ic} Preparas ${escF(d.es)} y lo comen juntos por videollamada. Al final te manda un abrazo.${en("You make "+d.en+" and eat it together on a video call. At the end he sends you a hug.")}</div>`:`<div class="small">${d.ic} Comen ${escF(d.es)} juntos. Al final, un abrazo.${en("You eat "+d.en+" together. At the end, a hug.")}</div>`)+
    `<div class="f129line">${face(w)} <span><b>${escF(PPL[w].es)}:</b> «${escF(d.say)}»${en(d.sayEn)}</span></div>`;
  return {n:GAIN.dish,html,ks:false}}

/* heart event player */
function sceneH(){const Z=UI.sc,sc=SCENES[Z.id],w=sc.who,P=PPL[w];
  const shown=sc.lines.slice(0,Z.i+1).map((L,j)=>{const nar=L[0]==="nar",last=j===Z.i;
    return `<div class="f129line${last?" now":""}${nar?" nar":""}">${nar?"":face(L[0])}<span>${nar?"":`<b>${escF(PPL[L[0]].es)}:</b> `}<span lang="es">${nar?escF(L[1]):"«"+escF(L[1])+"»"}</span>${en(L[2])}</span></div>`}).join("");
  let foot="";const atEnd=Z.i>=sc.lines.length-1;
  if(!atEnd)foot=`<button class="btn gold wide" type="button" data-f129a="line">Seguir ▶ ${chipF("A")}${en("Continue")}</button>`;
  else if(Z.pick==null)foot=`<div class="f129q">¿Qué le dices?${en("What do you say?")}</div><div class="opts">`+sc.opts.map((o,i)=>`<button class="opt" type="button" data-f129o="${i}"><span class="k f129kl">${"ABC"[i]}</span><span class="c108" lang="es">${escF(o[0])}</span></button>`).join("")+`</div>`+hintF([["DP","elige"],["A","contesta"]]);
  else{const o=sc.opts[Z.pick];
    foot=`<div class="f129line"><span><b>Tú:</b> «${escF(o[0])}»</span></div><div class="f129line now">${face(w)}<span><b>${escF(P.es)}:</b> «${escF(o[1])}»${en(o[2])}</span></div>`+
      `<div class="f129ok">${escF(P.a)} ${o[3]?"le encantó eso":"le gustó eso"}.${en(P.en+(o[3]?" loved that.":" liked that."))}</div>`+
      (Z.n?`<div class="f129gain">💞 +${Z.n} de confianza${en("+"+Z.n+" trust")}</div>`:"")+
      `<button class="btn gold wide" type="button" data-f129a="endsc">Listo ✔ ${chipF("A")}${en("Done")}</button>`}
  return shell(sc.ic+" "+escF(sc.es),sc.en,`<div class="win stack f129scene">${shown}${foot}</div>`,"Volver · back")}
function playScene(id){const sc=SCENES[id];if(!sc||rank(sc.who)<sc.r)return false;UI.sc={id,i:0,pick:null,n:0};UI.scr="scene";playF(sc.lines[0][1]);show();return true}
function sceneNext(){const Z=UI.sc;if(!Z)return;const sc=SCENES[Z.id];if(Z.i<sc.lines.length-1){Z.i++;try{sfx.tap()}catch(_){}playF(sc.lines[Z.i][1]);show()}}
function scenePick(i){const Z=UI.sc;if(!Z||Z.pick!=null)return;const sc=SCENES[Z.id];if(Z.i<sc.lines.length-1||!sc.opts[i])return;
  Z.pick=i;const p=S().p[sc.who],first=!p.seen[sc.r];p.pick[sc.r]=i;if(first){p.seen[sc.r]=tdF();Z.n=sc.opts[i][3]?GAIN.sceneLove:GAIN.scene;gain(sc.who,Z.n,"scene:"+Z.id)}
  saveF();try{sfx.ok(1)}catch(_){}show()}

function render(){const v=viewF();if(!v)return;
  v.innerHTML=UI.scr==="person"?personH(UI.who):UI.scr==="gift"?giftH(UI.who):UI.scr==="dish"?resH(UI.who):UI.scr==="scene"?sceneH():listH();wire()}
function show(){try{if(typeof mode!=="undefined"&&mode==="screen"&&typeof screen!=="undefined"&&screen===render)render();else openScreen(render)}catch(_){try{openScreen(render)}catch(_){render()}}}
function wire(){const v=viewF();if(!v||!v.querySelectorAll)return;
  v.querySelectorAll("#f129bk").forEach(b=>b.onclick=back);
  v.querySelectorAll("[data-f129t]").forEach(b=>b.onclick=()=>{const w=b.getAttribute("data-f129t");if(!PPL[w]||(UI.scr==="person"&&UI.who===w))return;UI.who=w;UI.scr="person";UI.res=null;try{sfx.tap()}catch(_){}show()});
  v.querySelectorAll("[data-f129p]").forEach(b=>b.onclick=()=>{UI.who=b.getAttribute("data-f129p");UI.scr="person";UI.res=null;try{sfx.tap()}catch(_){}show()});
  v.querySelectorAll("[data-f129s]").forEach(b=>b.onclick=()=>playScene(b.getAttribute("data-f129s")));
  v.querySelectorAll("[data-f129g]").forEach(b=>b.onclick=()=>{const r=giveGift(UI.who,b.getAttribute("data-f129g"));if(r){UI.res=r;show()}});
  v.querySelectorAll("[data-f129o]").forEach(b=>b.onclick=()=>scenePick(+b.getAttribute("data-f129o")));
  v.querySelectorAll("[data-f129a]").forEach(b=>b.onclick=()=>{const a=b.getAttribute("data-f129a");
    if(a==="gift"){UI.scr="gift";UI.res=null;show()}
    else if(a==="dish"){const r=eatTogether(UI.who);if(r){UI.res=r;UI.scr="dish";show()}}
    else if(a==="done"){UI.res=null;UI.scr="person";show()}
    else if(a==="line")sceneNext();
    else if(a==="endsc"){UI.sc=null;UI.scr="person";show()}});
  const f=v.querySelector("#f129root .f129scene button:not([disabled]), #f129root .opts button:not([disabled]), #f129root .btn.gold")||v.querySelector("#f129bk");
  setTimeout(()=>{try{f&&f.focus({preventScroll:false})}catch(_){}},30)}
function back(){try{sfx.tap()}catch(_){}
  if(UI.scr==="scene"){UI.sc=null;UI.scr="person";return show()}
  if(UI.scr==="gift"||UI.scr==="dish"){UI.res=null;UI.scr="person";return show()}
  if(UI.scr==="person"){UI.scr="list";return show()}
  UI.scr="list";if(UI.from==="hub")try{if(window.HZparche122&&typeof HZparche122.open==="function"){HZparche122.open();return}}catch(_){}
  try{toWorld()}catch(_){}}
function onKey(e){if(!document.getElementById("f129root"))return;const k=e.key;let used=true;
  if(k==="Escape"||k==="Backspace")back();
  else if(UI.scr==="scene"&&UI.sc&&UI.sc.pick==null&&/^[1-3abcABC]$/.test(k)){const i="123".indexOf(k)>=0?"123".indexOf(k):"abc".indexOf(k.toLowerCase());scenePick(i)}
  else used=false;
  if(used){e.preventDefault();e.stopImmediatePropagation()}}
function open(from,who){pollD108();UI.from=from==="hub"?"hub":"world";UI.res=null;UI.sc=null;
  if(who&&PPL[who]){UI.who=who;UI.scr="person"}else UI.scr="list";try{openScreen(render)}catch(_){render()}}

/* ---------- style: 12 px minimum, 44 px targets, visible focus, wood-panel colours ---------- */
function css(){if(document.getElementById("f129css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="f129css">
.f129{font-size:14px}.f129 .f129en{display:block;font-size:12px;opacity:.82;font-weight:400}
.f129 h1 .f129en{font-family:system-ui,sans-serif;letter-spacing:0}
.f129 button{min-height:44px}
.f129 button:focus-visible,.f129 .hz-pf,.f129bb button:focus-visible,.f129bb .hz-pf{outline:3px solid #e9b23c!important;outline-offset:2px}
.f129face{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;min-width:36px;border-radius:6px;font-size:22px;margin-right:8px;border:2px solid rgba(0,0,0,.35);image-rendering:pixelated}
.f129row{display:flex;align-items:center;text-align:left}
.f129hearts{color:#e2556f;letter-spacing:2px;font-size:15px}.f129hearts.big{font-size:22px}
.f129new{background:#e9b23c;color:#2a1700;font-weight:700}
.f129bar{height:10px;border:2px solid #8a6a3c;border-radius:4px;background:#3a2a1c;overflow:hidden}.f129bar i{display:block;height:100%;background:#e2556f}
.f129card{border:2px solid #8a6a3c;border-radius:8px;padding:10px;background:rgba(58,42,28,.25)}
.f129scene .f129line{display:flex;align-items:flex-start;gap:4px;padding:6px 4px;opacity:.6;font-size:14px}
.f129scene .f129line.now{opacity:1;font-size:16px}.f129line.nar{font-style:italic}
.f129res .f129line{display:flex;align-items:flex-start;gap:4px;font-size:15px}
.f129q{font-weight:700;margin-top:6px}.f129ok{font-weight:700;color:#5fbf6a}.f129gain{font-weight:700;color:#e2556f}
.f129ks{border:2px dashed #e9b23c;border-radius:8px;padding:8px}
.f129bb{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}.f129bb .btn{min-height:44px;font-size:14px}.f129bb .f129en{display:block;font-size:12px;opacity:.82}
.f129duo{position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:60;background:rgba(42,29,20,.96);color:#f3e6cc;border:3px solid #e2556f;border-radius:10px;padding:10px 16px;text-align:center;pointer-events:none}
body:not([data-input=pad]) .f129pad{display:none!important}body[data-input=pad] .f129kl{display:none}
.f129 .hz-b{margin-left:4px}
.f129hint{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:13px;opacity:.9;margin-top:4px}.f129hint span{display:inline-flex;gap:4px;align-items:center}
.f129tabs{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.f129tab{min-height:44px;min-width:44px;display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:8px;border:2px solid #8a6a3c;background:rgba(58,42,28,.6);color:inherit;font-size:13px;cursor:pointer}
.f129tab.on{border-color:#e9b23c;background:#e9b23c;color:#2a1700;font-weight:700}
.f129duo b{display:block;font-size:20px}.f129duo small{display:block;font-size:12px;opacity:.85}
</style>`)}

/* ---------- install ---------- */
try{css()}catch(_){}
try{installBattle()}catch(e){console.warn("f129 battle",e)}
try{if(window.HZbus)HZbus.on("p122",e=>{try{onP(e)}catch(_){}})}catch(_){}
try{setInterval(pollD108,5000)}catch(_){}
try{addEventListener("keydown",onKey,true)}catch(_){}
window.HZparcheMods=window.HZparcheMods||[];
window.HZparcheMods.push({id:"confianza",icon:"💞",es:"Confianza",en:"Family bonds: trust, battle perks, scenes",rank:0,available:()=>true,
  badge:()=>{try{const n=newScenesAll();return n?(n===1?"¡1 escena nueva!":"¡"+n+" escenas nuevas!"):""}catch(_){return ""}},open:()=>open("hub")});
window.HZconfianza129=function(who){open("world",who)};
Object.assign(window.HZconfianza129,{open,rank,pts:ptsOf,gain,state:S,scene:playScene,perk:w=>hasPerk(w)});
window.HZf129_test={UI,S,THR,rankOf,rank,gain,onP,whoOf,idx,pollD108,PERK,DUO,SCENES,GIFTS,TASTE,KEEP,DISH,GAIN,PPL,ORDER,
  hint,skip,afterMiss,preStrike,duo,duoPick,giveGift,eatTogether,playScene,sceneNext,scenePick,render,listH,personH,giftH,sceneH,back,open,
  unlocks,nextUnlock,newScenes,newScenesAll,hasPerk,canUse,consts:{DUO_R,DUO_R2,DISH_PR}};
})();
