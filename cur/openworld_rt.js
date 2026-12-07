
/* ===== Open-world Cartagena and family trust =====
   The map grows from 56x32 to 108x58: the barrio stays in the northwest, and Cartagena opens around it.
   Ciudad Amurallada behind its walls, Getsemaní, the Castillo de San Felipe, La Popa, Manga (the family's house and parish),
   Bazurto market, and Bocagrande's beach and sea. Every building is open from the start.
   Street characters stop you for quick real-life Spanish. Family trust grows as your Spanish does. */
(function(){
const R=(who,say,en,ok,wrong,why)=>({who,say,en,ok,wrong,why});
const today_=()=>today();
window.bOpen=()=>true; /* open world: nothing is locked by level */

/* ---------- family trust ---------- */
if(st.trust==null)st.trust=0;st.trustSeen=st.trustSeen||[];st.trustDay=st.trustDay||{d:"",n:0};st.found=st.found||{};st.encDay=st.encDay||{};
const MILES=[[10,"Doña Rina","¡Bienvenido, mijo! En esta casa siempre hay un plato para ti.",50],
 [25,"Don Baye","Mijo, ya puedes tutearme. Dime Baye, no más.",75],
 [40,"Fredo","¿Te enseño a jugar dominó como los costeños? Mi papá dice que ya eres de la casa.",100],
 [55,"Tía Tachi","Te voy a enseñar la receta del quibbe de mi abuela. Eso no se lo enseño a cualquiera.",125],
 [70,"Emily","Habibi, mi mamá ya te dice «mijo» delante de todo el mundo. ¡Eso es oficial!",150],
 [85,"Abuela Carmen","Venga, mijo, déjeme darle la bendición. Que Dios me lo bendiga.",200],
 [100,"Don Baye","Ya eres uno más de la familia. Bienvenido a la casa.",300]];
function gainTrust(n){const before=st.trust;st.trust=Math.min(100,st.trust+n);
  MILES.forEach(([at,who,t,cash])=>{if(before<at&&st.trust>=at&&!st.trustSeen.includes(at)){st.trustSeen.push(at);gainCash(cash);gainXP(cash/2);
    setTimeout(()=>{sfx.rank();confetti();if(mode==="world")dialog([{who,t}]);else toast(who+": "+t)},600)}});save()}
window.gainTrust=gainTrust;
/* right answers on family, coast and faith chapters build trust (up to 12 a day) */
const _rec=record;
record=function(id,ok){_rec.apply(this,arguments);try{const it=IBY[id];if(ok&&it&&[12,19,22].includes(it.ch)){const d=today_();if(st.trustDay.d!==d)st.trustDay={d,n:0};if(st.trustDay.n<12){st.trustDay.n++;gainTrust(1)}}}catch(e){}};
/* family and faith scenes build trust faster */
const FAMILY=["c_almuerzo","f_mesa","f_sobremesa","f_pascua","f_qurbono","parents","llamada","familia","f_dinner"];
FAMILY.forEach(k=>{const S=window.SCN&&SCN[k];if(!S||S._trust)return;const d=S.done;S.done=function(r,n){const m=d?d.call(this,r,n):"";gainTrust(r===n?8:4);return m};S._trust=1});

/* ---------- scenes for landmarks and street characters ---------- */
const reward=(r,n)=>{gainXP(10*r);if(r===n)gainCash(20);return r===n?"Perfect. +$20.":"Good. Say it again next time you pass by."};
const mk=(theme,title,rounds)=>({theme,who:"",title,pick:rounds.length,ordered:true,rounds,done:reward});
const LM={
 lt_catedral:mk("church","Catedral de Santa Catalina",[
  R("Guía de la catedral","Esta catedral se empezó a construir en el siglo dieciséis. ¿Quiere saber algo más?","Work on this cathedral began in the sixteenth century. Want to know anything else?","Sí, ¿a qué hora es la misa del domingo?",[["Sí, ¿a qué hora está la misa del domingo?","For when an event happens, use ser: ¿a qué hora es…?"],["Sí, ¿qué hora es la misa del domingo?","At what time needs «a»: ¿a qué hora…?"],["Sí, ¿a qué hora fue la misa del domingo próximo?","Next Sunday hasn't happened: es, not fue."]],"Events take ser for time and place: la misa es a las diez."),
  R("Guía de la catedral","A las diez. Y después, el café de la esquina es buenísimo.","At ten. And afterwards, the café on the corner is great.","¡Perfecto! Gracias por la recomendación.",[["¡Perfecto! Gracias para la recomendación.","Thanks for something uses por."],["¡Perfecto! Gracias por el recomendación.","Recomendación is feminine: la recomendación."],["¡Perfecto! Gracias por recomendación la.","The article goes before the noun: la recomendación."]],"Gracias por + the thing you're thankful for.")]),
 lt_santodomingo:mk("plaza","Plaza de Santo Domingo",[
  R("El mesero","Buenas, ¿mesa para cuántos?","Hi, table for how many?","Para dos, por favor.",[["Por dos, por favor.","For a number of people: para dos."],["Para dos, porfavor.","Por favor is two words. (Porfa is the casual short form.)"],["Para el dos, por favor.","No article: para dos."]],"Para + number of people."),
  R("El mesero","¿Y qué les provoca?","And what would you like?","Dos limonadas de coco, por favor.",[["Dos limonada de coco, por favor.","Two of them: limonadas."],["Dos limonadas del coco, por favor.","The drink's name is limonada de coco."],["Dos limonadas de coco, para favor.","The phrase is por favor."]],"«¿Qué le provoca?» is Colombian for «what would you like?». Worth recognizing.")]),
 lt_bovedas:mk("plaza","Las Bóvedas",[
  R("La artesana","Estas bóvedas eran depósitos y hoy son tiendas de artesanías. ¿Busca algo?","These vaults were storerooms, and today they're craft shops. Looking for something?","Sí, busco un regalo para la mamá de mi novia.",[["Sí, busco a un regalo para la mamá de mi novia.","The personal «a» is for people. For a gift: busco un regalo."],["Sí, busco un regalo por la mamá de mi novia.","Meant for someone: para."],["Sí, busco un regalo para el mamá de mi novia.","Mamá is feminine: la mamá."]],"Buscar + thing, para + person it's for."),
  R("La artesana","Esta mochila wayuu está tejida a mano. Cuesta ciento veinte mil.","This Wayuu bag is handwoven. It's a hundred and twenty thousand.","Es preciosa. Me la llevo.",[["Es preciosa. Me lo llevo.","Mochila is feminine: me la llevo."],["Es preciosa. Me llevo la.","The pronoun goes before the verb: me la llevo."],["Es precioso. Me la llevo.","Mochila is feminine: preciosa."]],"«Me lo llevo / me la llevo» = I'll take it.")]),
 lt_torre:mk("street","Torre del Reloj",[
  R("Policía de turismo","Bienvenido a la Ciudad Amurallada. ¿Le puedo ayudar en algo?","Welcome to the Walled City. Can I help you with anything?","Sí, ¿dónde queda la Plaza de Santo Domingo?",[["Sí, ¿dónde está queda la Plaza de Santo Domingo?","Pick one verb: ¿dónde queda…? or ¿dónde está…?"],["Sí, ¿dónde es la Plaza de Santo Domingo?","For where a place is: queda or está."],["Sí, ¿adónde queda la Plaza de Santo Domingo?","Adónde is for going to. Where a place is: dónde."]],"«¿Dónde queda…?» is the Colombian way to ask where a place is."),
  R("Policía de turismo","Siga derecho tres cuadras y luego a la izquierda.","Go straight three blocks, then left.","Derecho tres cuadras y a la izquierda. ¡Muchas gracias!",[["Derecha tres cuadras y a la izquierda. ¡Muchas gracias!","Derecha is right. Straight is derecho."],["Derecho tres cuadras y a la derecha. ¡Muchas gracias!","He said izquierda: left."],["Derecho tres cuadra y a la izquierda. ¡Muchas gracias!","Three blocks: cuadras."]],"Repeat directions back. It catches mistakes before you walk the wrong way.")]),
 lt_trinidad:mk("plaza","Plaza de la Trinidad",[
  R("Pelao del barrio","¡Ey, mi llave! Esta noche hay música aquí en la plaza. ¿Te vienes?","Hey, buddy! There's music here in the square tonight. You coming?","¡De una! ¿A qué hora empieza?",[["¡De uno! ¿A qué hora empieza?","The slang is fixed: ¡de una!"],["¡De una! ¿Qué hora empieza?","At what time needs «a»: ¿a qué hora?"],["¡De una! ¿A qué hora empezó?","It hasn't started: empieza."]],"«¡De una!» = I'm in."),
  R("Pelao del barrio","Como a las nueve, pero aquí todo empieza tarde, ajá.","Around nine, but here everything starts late, you know.","Ajá, entonces llego a las diez.",[["Ajá, entonces llegué a las diez.","Tonight is still ahead: llego."],["Ajá, entonces llego en las diez.","Clock times take «a»: a las diez."],["Ajá, entonces llego a los diez.","Hours are feminine: a las diez."]],"Costeño time: if it starts at nine, ten is on time.")]),
 lt_castillo:mk("street","Castillo de San Felipe",[
  R("El guía","El castillo lo construyeron los españoles para defender la ciudad de los piratas.","The Spanish built the castle to defend the city from pirates.","¡Qué impresionante! ¿Cuándo lo construyeron?",[["¡Qué impresionante! ¿Cuándo la construyeron?","Castillo is masculine: lo construyeron."],["¡Qué impresionante! ¿Cuándo lo construían?","A finished project: preterite, construyeron."],["¡Qué impresionante! ¿Cuándo lo construimos?","They built it: construyeron."]],"Object pronoun before the verb, preterite for a finished event."),
  R("El guía","Lo empezaron hace casi quinientos años. ¿Quiere entrar a los túneles?","They started it almost five hundred years ago. Want to go into the tunnels?","Sí, pero me da un poco de miedo.",[["Sí, pero me da un poco de miedos.","Miedo stays singular here."],["Sí, pero me doy un poco de miedo.","It gives you fear: me da miedo."],["Sí, pero me da un poco miedo.","Add «de»: un poco de miedo."]],"«Me da miedo» = it scares me.")]),
 lt_popa:mk("church","Convento de La Popa",[
  R("El sacristán","Desde aquí se ve toda la ciudad. ¿Es su primera vez en La Popa?","You can see the whole city from here. Is it your first time at La Popa?","Sí, señor. ¡Qué vista tan bonita!",[["Sí, señor. ¡Qué vista tan bonito!","Vista is feminine: bonita."],["Sí, señor. ¡Qué vista tanto bonita!","Before an adjective: tan."],["Sí, señor. ¡Que vista tan bonita!","An exclamation needs the accent: ¡qué!"]],"¡Qué + noun + tan + adjective! is the classic compliment."),
  R("El sacristán","Que Dios lo bendiga en su viaje.","God bless you on your trip.","Amén. Igualmente, señor.",[["Amén. Igualmente, señora.","He's a man: señor."],["Amén. Igualmenta, señor.","The word is igualmente."],["Amén. Igualmente, señores.","You're answering one person: señor."]],"Answer a blessing with amén, and return it.")]),
 lt_kiosco:mk("cafe","Kiosco de la playa",[
  R("Vendedor de la playa","¡Arepa de huevo calientica! ¿Cuántas le doy?","Hot egg arepas! How many do you want?","Dos, por favor. ¿Cuánto es?",[["Dos, por favor. ¿Cuánto cuesto?","Cuesto means I cost. Ask «¿cuánto es?» or «¿cuánto cuestan?»."],["Dos, por favor. ¿Cuántos es?","Asking the price: ¿cuánto es?"],["Doses, por favor. ¿Cuánto es?","Dos has no plural form: dos."]],"«¿Cuánto es?» works for any total."),
  R("Vendedor de la playa","Ocho mil las dos. ¿Le pongo ají?","Eight thousand for both. Want hot sauce?","Sí, pero poquito, por favor.",[["Sí, pero poquita, por favor.","Ají is masculine: poquito."],["Sí, pero poco a poco, por favor.","Poco a poco means gradually. A little: poquito."],["Sí, pero mucho poquito, por favor.","Just poquito."]],"Diminutives soften everything: poquito, ahorita, calientica.")])};
const ENC={
 ct_palenquera:["Palenquera",84,16,"#E0457B",["¡Mango, piña, patilla! ¡A la orden, mi amor!"],R("Palenquera","¿Me compra una fruta, mi vida? Están dulcecitas.","Will you buy some fruit, dear? They're nice and sweet.","Sí, seño, deme un mango, por favor.",[["Sí, seño, dame un mango, por favor.","With a vendor you just met, stay with usted: deme."],["Sí, seño, deme una mango, por favor.","Mango is masculine: un mango."],["Sí, seño, déme un mango, por favor.","Deme is written without an accent."]],"«Deme…, por favor» is how to order from any street vendor.")],
 ct_tintero:["Tintero",70,11,"#7A4A2B",["¡Tinto, tinto, tintico!"],R("Tintero","¡Tinto, tinto! ¿Le sirvo uno?","Coffee, coffee! Shall I pour you one?","Sí, uno pequeño, por favor. ¿Cuánto vale?",[["Sí, una pequeño, por favor. ¿Cuánto vale?","Tinto is masculine: uno pequeño."],["Sí, uno pequeño, por favor. ¿Cuánto valen?","One coffee: ¿cuánto vale?"],["Sí, uno pequeño, por favor. ¿Cuánto vales?","Vales means you're worth. It costs: vale."]],"«¿Cuánto vale?» is the everyday Colombian price question.")],
 ct_moto:["Mototaxista",57,38,"#2B3A55",["¡Moto, moto! Te llevo a donde sea."],R("Mototaxista","¿Pa' dónde vas, mi llave? Te llevo.","Where you headed, buddy? I'll take you.","A Bazurto. ¿Cuánto me cobras?",[["A Bazurto. ¿Cuánto me cobraste?","You haven't ridden yet: ¿cuánto me cobras?"],["En Bazurto. ¿Cuánto me cobras?","A destination takes «a»: a Bazurto."],["A Bazurto. ¿Cuánto te cobro?","Te cobro means I charge you. Ask what he charges: me cobras."]],"Agree on the price before you get on, and ask «¿Tienes casco?».")],
 ct_coco:["Vendedor de coco",50,51,"#2E8B57",["¡Agua de coco, bien fría!"],R("Vendedor de coco","¡Agua de coco fría! ¿Le abro uno?","Cold coconut water! Shall I open one for you?","Sí, por favor. Hace un calor tremendo.",[["Sí, por favor. Hace un calor tremenda.","Calor is masculine: tremendo."],["Sí, por favor. Está un calor tremendo.","Weather takes hacer: hace calor."],["Sí, por favor. Hago un calor tremendo.","It's hot out: hace, not hago."]],"Weather uses hacer: hace calor, hace sol, hace brisa.")],
 ct_guia:["Guía turístico",80,32,"#C9A227",["¿Tour por la ciudad? ¡El mejor precio!"],R("Guía turístico","¿Un tour por la ciudad amurallada? Le explico toda la historia.","A tour of the walled city? I'll explain all the history.","Gracias, pero hoy vamos con la familia de mi novia.",[["Gracias, pero hoy vamos por la familia de mi novia.","Going along with people: con."],["Gracias, pero hoy vamos con el familia de mi novia.","Familia is feminine: la familia."],["Gracias, pero hoy vamos con la familia de mi novio.","Novio is boyfriend. Your girlfriend: novia."]],"A polite «gracias, pero…» works with every vendor and guide.")],
 ct_muralista:["Muralista",64,44,"#9B59B6",["Pinto la historia del barrio en las paredes."],R("Muralista","Este mural es de una palenquera. ¿Te gusta?","This mural is of a palenquera. Do you like it?","¡Me encanta! Los colores son increíbles.",[["¡Me encantan! Los colores son increíbles.","The mural is one thing: me encanta."],["¡Me encanta! Los colores son increíble.","Plural colors: increíbles."],["¡Me encanta! Las colores son increíbles.","Color is masculine: los colores."]],"Getsemaní's murals tell the barrio's story. Compliments open conversations.")],
 ct_pescador:["Pescador",78,51,"#3E6E8C",["El mar está bravo hoy, pero se pescó bien."],R("Pescador","Hoy salió buena la pesca: pargo y mojarra.","Good catch today: snapper and mojarra.","¡Qué bien! ¿Me vende una mojarra para el almuerzo?",[["¡Qué bien! ¿Me vende un mojarra para el almuerzo?","Mojarra is feminine: una mojarra."],["¡Qué bien! ¿Me vende una mojarra por el almuerzo?","For a purpose: para el almuerzo."],["¡Qué bien! ¿Me vendes una mojarra para el almuerzo, señor?","Tú (vendes) with señor clashes. Usted: ¿me vende?"]],"«¿Me vende…?» = will you sell me…? Fresh fish for Doña Rina scores points.")],
 ct_sombrerero:["Vendedor de sombreros",88,21,"#F2E6C9",["¡Vueltiao original de Tuchín!"],R("Vendedor de sombreros","Sombrero vueltiao, original de Tuchín. ¿Se lo mide?","A real vueltiao hat from Tuchín. Want to try it on?","Sí, me lo mido. ¿Tiene uno más pequeño?",[["Sí, me la mido. ¿Tiene uno más pequeño?","Sombrero is masculine: me lo mido."],["Sí, me lo mido. ¿Tiene uno más pequeña?","Uno, the hat: pequeño."],["Sí, me mido lo. ¿Tiene uno más pequeño?","Pronouns go before the verb: me lo mido."]],"«Medirse» = to try on clothes. «¿Se lo mide?» = want to try it on?")],
 ct_champeta:["Músico de champeta",90,45,"#E67E22",["¡Suena el picó, mi llave!"],R("Músico de champeta","¡Eche! ¿Tú bailas champeta o qué?","Hey! Do you dance champeta or what?","Todavía no, pero quiero aprender.",[["Todavía no, pero quiero aprendo.","After quiero: the infinitive, aprender."],["Ya no, pero quiero aprender.","Ya no means not anymore. Not yet: todavía no."],["Todavía no, pero quiero a aprender.","Querer takes the infinitive directly: quiero aprender."]],"Champeta grew from Afro-Colombian and African music on the coast. Saying you want to learn gets you on the dance floor.")],
 ct_vecina:["Vecina de Manga",16,47,"#C0567A",["¡Ay, el novio de Emily! Saludos a la familia."],R("Vecina de Manga","¡Ay, tú eres el novio de Emily! ¿Cómo está la familia?","Oh, you're Emily's boyfriend! How's the family?","Muy bien, gracias a Dios. ¿Y usted cómo está?",[["Muy bien, gracias a Dios. ¿Y tú cómo estás, señora?","Tú with señora clashes. Use usted with an older neighbor."],["Muy bueno, gracias a Dios. ¿Y usted cómo está?","How someone is doing: bien."],["Muy bien, gracias por Dios. ¿Y usted cómo está?","The phrase is gracias a Dios."]],"Gracias a Dios after good news, and always ask back.")]};
if(window.SCN){Object.assign(SCN,LM);Object.keys(ENC).forEach(k=>{const e=ENC[k];SCN["e_"+k]=mk("street",e[0],[e[5]])})}

/* ---------- new buildings ---------- */
const NB=[
 {id:"ct_catedral",n:"Catedral de Santa Catalina",x:66,y:4,w:7,h:4,door:"bottom",col:"#E9D8A6",roof:"#B5651D",scene:"lt_catedral"},
 {id:"ct_sdomingo",n:"Plaza de Santo Domingo",x:80,y:4,w:7,h:4,door:"bottom",col:"#F2C14E",roof:"#9C4A1A",scene:"lt_santodomingo"},
 {id:"ct_bovedas",n:"Las Bóvedas",x:64,y:18,w:8,h:3,door:"top",col:"#D96C4F",roof:"#7A2E1E",scene:"lt_bovedas"},
 {id:"ct_torre",n:"Torre del Reloj",x:74,y:26,w:5,h:3,door:"bottom",col:"#F4E3B5",roof:"#C0392B",scene:"lt_torre"},
 {id:"ct_popa",n:"Convento de La Popa",x:98,y:3,w:7,h:4,door:"bottom",col:"#F5F1E6",roof:"#A0522D",scene:"lt_popa"},
 {id:"ct_trinidad",n:"Plaza de la Trinidad",x:68,y:38,w:6,h:3,door:"top",col:"#E07A5F",roof:"#3D405B",scene:"lt_trinidad"},
 {id:"ct_castillo",n:"Castillo de San Felipe",x:98,y:38,w:8,h:5,door:"top",col:"#C2A878",roof:"#8C7652",scene:"lt_castillo"},
 {id:"ct_bazurto",n:"Mercado de Bazurto",x:46,y:38,w:8,h:4,door:"top",col:"#4CAF50",roof:"#2E7D32",scene:"c_bazurto"},
 {id:"ct_casa",n:"Casa de la familia",x:8,y:40,w:7,h:4,door:"top",col:"#F7C59F",roof:"#C0392B",family:true},
 {id:"ct_parroquia",n:"Parroquia maronita",x:22,y:39,w:7,h:4,door:"top",col:"#EDE6D6",roof:"#5B7553",scene:"f_qurbono"},
 {id:"ct_kiosco",n:"Kiosco de la playa",x:36,y:48,w:5,h:2,door:"top",col:"#F4A261",roof:"#E76F51",scene:"lt_kiosco"},
 {id:"ct_muelle",n:"Muelle de la Bodeguita",x:70,y:49,w:6,h:2,door:"top",col:"#8D6E63",roof:"#5D4037",scene:"c_lancha"}];
NB.forEach(b=>{b.chs=[];b.ctg=true;b.desc=b.desc||"";if(!BUILD.some(x=>x.id===b.id))BUILD.push(b)});
SIGNS.push({x:60,y:11,t:"CIUDAD AMURALLADA. The old Walled City: the Catedral, Santo Domingo, Las Bóvedas and the Torre del Reloj."},
 {x:57,y:33,t:"AVENIDA PEDRO DE HEREDIA. East: Getsemaní and the Castillo. South: Manga, Bazurto and the beach."},
 {x:6,y:36,t:"MANGA. Quiet streets, big trees, the family's house and their parish."},
 {x:60,y:48,t:"BOCAGRANDE. Sand, sea, arepas de huevo and the boats to the islands."},
 {x:96,y:15,t:"LA POPA. Climb to the convent for the best view of the city."});
COFFEE.push({x:75,y:12},{x:41,y:47});
CHESTS.push({id:"c9",x:90,y:3,loot:["mnet",1]},{id:"c10",x:2,y:48,loot:["coffee",3]},{id:"c11",x:104,y:47,loot:["intel",2]});

/* ---------- terrain: walls, sand, sea, avenues, palms ---------- */
const _bm=buildMap;
buildMap=function(){_bm.apply(this,arguments);const set=(x,y,v)=>{if(x>=0&&y>=0&&x<MW&&y<MH)MAP[y][x]=v};const free=(x,y)=>MAP[y]&&(MAP[y][x]==="."||MAP[y][x]===",");
  const road=(x,y)=>free(x,y)||(MAP[y]&&MAP[y][x]==="-");
  for(let x=1;x<MW-1;x++){if(road(x,34))set(x,34,"=");if(road(x,35))set(x,35,"=")}
  for(let y=1;y<=49;y++){for(const x of [58,59])if(road(x,y))set(x,y,"=")}
  for(let y=15;y<=33;y++){for(const x of [95,96])if(road(x,y))set(x,y,"=")}
  /* door paths were drawn before the avenue existed: cut each one back to the first road it meets */
  NB.forEach(b=>{if(b.dx==null)return;const step=b.door==="bottom"?1:-1;let y=b.dy+step,hit=false;while(y>0&&y<MH-1){const t=MAP[y][b.dx];if(t==="=")hit=true;else if(hit&&t==="-")set(b.dx,y,".");y+=step}});
  for(let x=61;x<=92;x++){if(free(x,2))set(x,2,"W");if(free(x,30))set(x,30,"W")}
  for(let y=2;y<=30;y++){if(free(61,y))set(61,y,"W");if(free(92,y))set(92,y,"W")}
  for(let y=50;y<MH-1;y++)for(let x=1;x<MW-1;x++){const t=MAP[y][x];if(t==="B"||t==="D"||t==="S"||t==="C"||t==="T")continue;set(x,y,y>=54?"~":":")}
  for(let x=0;x<MW;x++)set(x,MH-1,"~");
  [[64,8],[88,10],[66,24],[89,26],[63,40],[86,40],[2,38],[32,44],[38,40],[100,15],[104,9],[97,11],[30,49],[52,48],[86,49],[100,49],[106,30],[20,48],[46,33],[100,24]].forEach(([x,y])=>{if(free(x,y))set(x,y,"#")})};
buildMap();
/* draw the new ground types in every art style */
const _dt=drawTile;
drawTile=function(t,x,y,px,py,s){
  if(t!=="~"&&t!==":"&&t!=="W")return _dt.apply(this,arguments);
  const r=(a,b,c,d,col)=>{cx.fillStyle=col;cx.fillRect(px+a*s,py+b*s,c*s,d*s)};
  if(t==="~"){const k=Math.floor(performance.now()/600+x*.7+y)%4;r(0,0,16,16,"#1E6FA8");r(0,0,16,3,"#2A85C4");r((k*4+x*3)%12,6,4,1,"#7FC4EE");r((k*4+x*5+7)%12,11,3,1,"#5AA8DF")}
  else if(t===":"){r(0,0,16,16,"#EED9A4");const h=hash(x,y);r(h%13,(h>>4)%13,1,1,"#D9BF82");r((h>>8)%13,(h>>12)%13,1,1,"#F7E8C2");if(MAP[y+1]&&MAP[y+1][x]==="~")r(0,13,16,3,"#F7F1E1")}
  else{r(0,0,16,16,"#C8B07A");r(0,0,16,3,"#B39457");for(let i=0;i<3;i++){r(0,4+i*4,16,1,"#A88E5A");r(((i%2)?4:10),4+i*4,1,4,"#A88E5A")}}};

/* ---------- where am I ---------- */
const district=(x,y)=>x>=61&&x<=92&&y<=30?"CIUDAD AMURALLADA":y>=50?"BOCAGRANDE":x>=97&&y<=16?"LA POPA":x>=97&&y>=36?"SAN FELIPE":x>=60&&y>=36?"GETSEMANÍ":x<42&&y>=36?"MANGA":x>=42&&x<60&&y>=36?"BAZURTO":(x>=56||y>=32)?"CARTAGENA":null;
const _ul=updLoc;
updLoc=function(){_ul.apply(this,arguments);try{const el=$("#loc");if(el&&el.textContent==="HORIZONTE"){const d=district(P.x,P.y);if(d)el.textContent=d}}catch(e){}};

/* ---------- entering the new places ---------- */
const NAMES={};NB.forEach(b=>NAMES[b.id]=b.n);
function discover(b){if(st.found[b.id])return;st.found[b.id]=1;gainXP(25);const n=Object.keys(st.found).length;save();setTimeout(()=>toast("New place: "+b.n+" ("+n+"/"+NB.length+" in Cartagena). +25 XP"),300)}
const _eb=enterBuilding;
enterBuilding=function(b){if(!b||!b.ctg)return _eb.apply(this,arguments);curB=b;discover(b);if(st.nav&&st.nav.b===b.id)clearNav();
  if(b.family)return openScreen(renderFamilyHouse);if(b.scene&&window.startScene)return startScene(b.scene)};
const bar=(v)=>`<div class="bar" style="height:10px"><i style="width:${v}%;background:var(--good)"></i></div>`;
function nextMile(){const m=MILES.find(([at])=>st.trust<at);return m?m[0]+" ("+m[1]+")":"complete"}
function renderFamilyHouse(){const seen=MILES.filter(([at])=>st.trustSeen.includes(at));
  const opts=[["c_almuerzo","Lunch with the family"],["f_mesa","Blessing the table"],["f_sobremesa","A faith question at the table"],["f_pascua","Pascha in two calendars"]];
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Casa de la familia</h1>${backBtn("Leave")}</div>
   <div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Family trust</b><span class="pix" style="color:var(--gold)">${st.trust}/100</span></div>${bar(st.trust)}
    <div class="small muted">Grows with right answers in the coast, family and faith chapters (up to 12 a day) and with every family scene. Next: ${nextMile()}.</div></div>
   <div class="win stack" style="gap:6px"><div class="lbl">What's happening at the house</div>${opts.map(([k,n])=>`<button class="btn wide" data-fh="${k}">${n}</button>`).join("")}</div>
   ${seen.length?`<div class="win stack small" style="gap:4px"><div class="lbl">Moments so far</div>${seen.map(([at,who,t])=>`<div><b>${esc(who)}:</b> ${esc(t)}</div>`).join("")}</div>`:""}</div>`;
  wireBack();view.querySelectorAll("[data-fh]").forEach(b=>b.onclick=()=>startScene(b.dataset.fh))}
window.renderFamilyHouse=renderFamilyHouse;

/* ---------- street characters ---------- */
Object.keys(ENC).forEach(id=>{const e=ENC[id];if(!NPCS.some(n=>n.id===id))NPCS.push({id,n:e[0],x:e[1],y:e[2],c:e[3],lines:e[4]})});
const _tk=talkTo;
talkTo=function(n){if(!n||!ENC[n.id])return _tk.apply(this,arguments);n.dir={up:"down",down:"up",left:"right",right:"left"}[P.dir]||"down";const d=today_();
  if(st.encDay[n.id]===d){dialog([{who:n.n,t:ENC[n.id][4][0]}]);return}
  st.encDay[n.id]=d;save();dialog([{who:n.n,t:ENC[n.id][4][0]}],()=>startScene("e_"+n.id))};

/* ---------- menu: explore Cartagena, family trust ---------- */
const _rm=renderMenu;
renderMenu=function(){_rm.apply(this,arguments);const fb=document.getElementById("faithBox")||document.getElementById("lockerBtn");if(!fb||document.getElementById("exploreBox"))return;
  const found=Object.keys(st.found).length;
  fb.insertAdjacentHTML("afterend",`<div class="win stack" id="exploreBox" style="gap:6px"><div class="row" style="justify-content:space-between"><div class="lbl">Explore Cartagena</div><span class="small">${found}/${NB.length} places</span></div>
   <div class="row" style="justify-content:space-between"><span class="small">Family trust ${st.trust}/100</span><span class="small muted">Next: ${nextMile()}</span></div>${bar(st.trust)}
   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px">${NB.map(b=>`<button class="btn sm" data-ex="${b.id}" style="text-align:left">${st.found[b.id]?"✓ ":""}${esc(b.n)}</button>`).join("")}</div>
   <div class="small muted">Tap a place for a gold trail there. Ten street characters around the city stop you for quick Spanish once a day.</div></div>`);
  view.querySelectorAll("[data-ex]").forEach(b=>b.onclick=()=>{setNav({b:b.dataset.ex},NAMES[b.dataset.ex]);toWorld();toast("Follow the gold trail to "+NAMES[b.dataset.ex]+".")})};
})();
