
/* ---------- 30. B2 and C1 content, and no device voice ever ----------
   Only recorded voices play. When a line has no recording, it stays silent (the text is always on screen). */
try{if(window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak=function(){};}}catch(e){}
/* thinking tracks for B2 and C1 (recorded) */
LT.push(
 {id:"lt9",lv:4,t:"Si tuviera... haría",intro:"To imagine, Spanish pairs two forms: si + the past subjunctive (tuviera, fuera, pudiera) and the conditional (iría, compraría, haría).",
  s:[["I would go to the beach","Iría a la playa","Conditional: the infinitive + -ía."],["If I had time","Si tuviera tiempo","Tuviera comes from tuvieron: drop -ron, add -ra."],["If I had time, I would go to the beach","Si tuviera tiempo, iría a la playa",""],["If I were rich, I would buy a house in Manga","Si fuera rico, compraría una casa en Manga","Fuera comes from fueron."],["If I could, I would stay longer","Si pudiera, me quedaría más tiempo",""],["What would you do? (tú)","¿Qué harías?","Hacer → haría."],["What would you do if you won the lottery?","¿Qué harías si ganaras la lotería?","Ganaras comes from ganaron."],["I would invite the whole family","Invitaría a toda la familia",""]]},
 {id:"lt10",lv:4,t:"Lo que dijo: contar lo que otros dicen",intro:"Retelling what someone said shifts the verb back one step: está → estaba, vendrá → vendría. Orders and requests take the subjunctive.",
  s:[["She says she's tired","Dice que está cansada",""],["She said she was tired","Dijo que estaba cansada","In the past report, está becomes estaba."],["Baye said he would come","Baye dijo que vendría","Vendrá becomes vendría."],["Rina told me to eat more","Rina me dijo que comiera más","A reported order takes the subjunctive."],["Emily asked me if I wanted coffee","Emily me preguntó si quería café",""],["Tachi asked me to call her","Tachi me pidió que la llamara","Pedir que + subjunctive."],["They told us it was going to rain","Nos dijeron que iba a llover",""],["He said he had already eaten","Dijo que ya había comido","Had eaten: había comido."]]},
 {id:"lt11",lv:5,t:"Conectores de altura",intro:"Advanced speakers steer a conversation with connectors. These four carry you from casual to formal.",
  s:[["however","sin embargo",""],["It's expensive; however, it's worth it","Es caro; sin embargo, vale la pena",""],["In fact, I've already been there twice","De hecho, ya he ido dos veces",""],["I mean, I don't really like it (casual)","O sea, no me gusta mucho","O sea is everywhere in casual speech."],["after all","al fin y al cabo",""],["After all, we're family","Al fin y al cabo, somos familia",""],["as long as","siempre y cuando","Siempre y cuando takes the subjunctive."],["I'll go, as long as you come with me","Voy, siempre y cuando vengas conmigo",""]]},
 {id:"lt12",lv:5,t:"Matices: a lo mejor, por si acaso, ojalá hubiera",intro:"Nuance is what makes Spanish sound native: maybes, just-in-cases and regrets.",
  s:[["maybe (casual)","a lo mejor","A lo mejor uses the normal present."],["Maybe it'll rain","A lo mejor llueve",""],["Bring an umbrella, just in case","Trae un paraguas, por si acaso",""],["I wish I had known","Ojalá lo hubiera sabido","Hubiera + participle for regrets."],["If I had known, I would have come","Si lo hubiera sabido, habría venido",""],["no matter what happens","pase lo que pase",""],["No matter what happens, I'll be there","Pase lo que pase, ahí voy a estar",""],["It's about time","Ya era hora",""]]});
LT.forEach(x=>LTB[x.id]=x);
/* family talks at B2 and C1 */
const TALK2={rina:[[4,"Si no hubieras venido a Cartagena, ¿qué estarías haciendo ahora?",["Seguramente estaría trabajando, pero no sería tan feliz.","Seguramente estoy trabajando, pero no soy feliz.","Si no venía, trabajaba."]],[5,"Dicen que el que aprende a cocinar con la suegra ya es de la familia. ¿Te animas?",["¡Me animo! Con tal de que usted me tenga paciencia.","Me animo, con tal de que usted me tiene paciencia.","Animo cocinar."]]],
 baye:[[4,"¿Qué es lo que más te ha costado del español?",["El subjuntivo, aunque ya lo uso sin pensarlo tanto.","El subjuntivo, aunque ya lo uso sin pienso.","Me costó todo mucho siempre."]],[5,"Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?",["¡Claro que me provoca! Avíseme cuando vaya y me apunto.","Claro que me provoco.","Pescar no provoca."]]],
 fredo:[[4,"Si pudieras vivir en cualquier barrio de Cartagena, ¿cuál escogerías?",["Escogería Getsemaní, por la música y la gente.","Escogeré Getsemaní si puedo.","Getsemaní es."]],[5,"Erda, cuñao, ya hablas más costeño que yo. ¿Quién te enseñó?",["Ajá, ¿y quién más? ¡Tú y tu familia, mi llave!","Me enseñaste tú, pero no sé.","Nadie enseñó."]]],
 tari:[[4,"¿Me ayudarías a revisar mi hoja de vida en inglés?",["Con mucho gusto. Mándamela y la revisamos juntos.","Con mucho gusto, mándamela y la revisaremos ayer.","Hoja de vida inglés sí."]],[5,"¿Por qué te gusta tanto Cartagena?",["Porque aquí encontré una segunda familia, y eso no tiene precio.","Porque aquí encontraba una segunda familia.","Cartagena gusta."]]],
 tachi:[[4,"Ojalá que vengas para las fiestas de noviembre.",["Ojalá que sí. No me las perdería por nada.","Ojalá que vengo. No las pierdo.","Fiestas sí noviembre."]],[5,"Mijo, ya hablas como uno de los nuestros. ¿Qué te falta?",["Aprender a bailar como usted, Tachi. ¡Eso sí está difícil!","Aprender bailar como tú, señora.","Nada falta."]]]};
Object.keys(TALK2).forEach(id=>TALK[id].push(...TALK2[id]));
/* conversations at B2 and C1 */
Object.assign(SIT,{
 s4:{lv:4,t:"La consulta médica",who:"Médico",place:"centenario",intro:"You've had a fever since last night. Explain what's wrong clearly enough to get real help.",turns:[
  ["Buenas tardes. Cuénteme, ¿qué le pasa?",[["Desde anoche tengo fiebre y me duele mucho la cabeza.",2],["Estoy enfermo.",0],["Deme pastillas.",-1]]],
  ["¿Ha tomado algún medicamento?",[["Solo tomé acetaminofén anoche, pero no me ha bajado la fiebre.",2],["No sé.",0],["¿Para qué pregunta?",-1]]],
  ["Le voy a mandar unos exámenes. Si mañana sigue igual, vuelva.",[["Perfecto, doctor. ¿Debo hacer algo mientras tanto?",2],["Ok.",0],["Qué pereza.",-1]]]],
  end:[["You left with no instructions and a worse headache. Details matter at the doctor's.","😐"],["You got the exams ordered. Not bad.","🙂"],["The doctor explained everything and even gave you his WhatsApp for questions. Clear Spanish gets clear care.","😄"]],fam:"rina"},
 s5:{lv:4,t:"La reunión de vecinos",who:"Vecina",place:"pico",intro:"Tachi's building has a noise problem. Propose a fair fix and keep everyone on board.",turns:[
  ["Bueno, ¿alguien tiene una propuesta sobre el ruido?",[["Propongo que pongamos un horario para la música, así todos quedamos contentos.",2],["No sé, cualquier cosa.",0],["Que apaguen el picó y ya.",-1]]],
  ["Pero al del tercer piso no le va a gustar.",[["Podríamos invitarlo a poner música en la fiesta del edificio, para que no se sienta excluido.",2],["Mmm, puede ser.",0],["Que se aguante.",-1]]],
  ["Me parece bien. ¿Votamos?",[["Sí, votemos. Gracias a todos por escuchar.",2],["Bueno.",0],["Ya era hora.",-1]]]],
  end:[["The meeting ended in shouting. Nothing changed.","😐"],["A vote passed, more or less.","🙂"],["Your proposal won by a landslide, and the picó owner invited you to the party. Tachi is very proud.","😄"]],fam:"tachi"},
 s6:{lv:5,t:"Debate en la sobremesa",who:"Baye",place:"teatro",intro:"Baye wants to debate tourism at the table. Disagree respectfully and keep the warmth.",turns:[
  ["Yo digo que el turismo ha sido lo mejor que le ha pasado a Cartagena. ¿Tú qué piensas?",[["Entiendo su punto: ha traído empleo. Sin embargo, me preocupa que los barrios pierdan a sus vecinos.",2],["Sí, claro, lo que usted diga.",0],["Usted está equivocado.",-1]]],
  ["Pero sin turistas, ¿de qué vivirían muchas familias?",[["Tiene razón en eso. Quizás la clave sea que el turismo deje más beneficios a la gente local.",2],["No sé.",0],["Eso no es mi problema.",-1]]],
  ["Mira, al fin y al cabo, los dos queremos lo mejor para la ciudad.",[["Exacto. Y me encanta poder discutir esto con usted en español.",2],["Sí.",0],["Bueno, como sea.",-1]]]],
  end:[["The table went quiet. Too blunt for a sobremesa.","😐"],["A polite chat. Baye nodded.","🙂"],["Baye laughed, poured you a coffee and said you argue like a real cartagenero.","😄"]],fam:"baye"},
 s7:{lv:5,t:"Reclamo al arrendador",who:"Arrendador",place:"claustro",intro:"No hot water for a week. Make a firm, polite complaint by phone and get a date.",turns:[
  ["Aló, buenas. ¿En qué le puedo servir?",[["Buenas tardes. Le llamo porque desde hace una semana no hay agua caliente en el apartamento.",2],["Hola, problema con agua.",0],["¡No hay agua caliente!",-1]]],
  ["Ah, sí, es que el técnico está muy ocupado.",[["Entiendo, pero le agradecería que lo enviara antes del viernes, ya que pagamos puntualmente.",2],["Bueno, cuando pueda.",0],["Ese no es mi problema.",-1]]],
  ["Listo, le confirmo el jueves en la mañana.",[["Muchas gracias por su ayuda. Quedo pendiente el jueves.",2],["Ok.",0],["Por fin.",-1]]]],
  end:[["No date, no technician. Firm and polite works better than angry.","😐"],["You got a vague promise.","🙂"],["Thursday morning, confirmed in writing. «Le agradecería que...» is a superpower.","😄"]],fam:"tachi"}});
/* new postcards */
PLACES.push(["teatro","Teatro Adolfo Mejía","🎭","Debate en la sobremesa"],["claustro","Claustro de La Merced","📚","Reclamo al arrendador"]);
/* the C1 cultural district: two new places east of the city */
const C1B=[{id:"ct_teatro",n:"Teatro Adolfo Mejía",x:99,y:18,w:6,h:3,door:"top",col:"#7B2D26",roof:"#C9A227",ctg:true,chs:[],desc:"Theater, culture and big conversations.",c1:["s6","ci35","lt11"]},
 {id:"ct_claustro",n:"Claustro de La Merced",x:99,y:27,w:6,h:3,door:"bottom",col:"#E8DCC4",roof:"#7A4A2E",ctg:true,chs:[],desc:"University cloister: formal Spanish and long ideas.",c1:["s7","ci36","lt12","ci30"]}];
C1B.forEach(b=>{if(!BUILD.some(x=>x.id===b.id))BUILD.push(b)});Object.assign(BLV,{ct_teatro:5,ct_claustro:5});
SIGNS.push({x:97,y:24,t:"DISTRITO CULTURAL · C1. Teatro Adolfo Mejía and the Claustro de La Merced: debates, formal Spanish and stories for advanced learners."});
buildMap();try{navRefresh()}catch(e){}
function renderC1(b){const items=b.c1.map(k=>SIT[k]?{t:"🎭 "+SIT[k].t,done:(st.sit&&st.sit[k]||0)>=2,go:()=>sitStart(k)}:LTB[k]?{t:"🧠 "+LTB[k].t,done:!!st.lt[k],go:()=>ltStart(k)}:CIB[k]?{t:"🎧 "+CIB[k].t,done:!!st.ci.done[k],go:()=>ciStart(k)}:null).filter(Boolean);
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(b.n)}</h1>${backBtn("Leave")}</div><div class="win">${esc(b.desc)}</div>
   <div class="stack" style="gap:6px">${items.map((x,i)=>`<button class="btn ${x.done?"":"gold"}" data-c1="${i}" style="text-align:left;justify-content:flex-start">${x.done?"✅":"▶️"} ${esc(x.t)}</button>`).join("")}</div></div>`;
  wireBack();view.querySelectorAll("[data-c1]").forEach(x=>x.onclick=()=>items[+x.dataset.c1].go())}
const _ebC1=enterBuilding;enterBuilding=function(b){if(b&&b.c1&&window.bOpen(b)){openScreen(()=>renderC1(b));return}return _ebC1.apply(this,arguments)};
const _ulC1=updLoc;updLoc=function(){_ulC1.apply(this,arguments);try{if(P.x>=97&&P.y>=16&&P.y<=33){const el=$("#loc");if(el&&!/TEATRO|CLAUSTRO/i.test(el.textContent))el.textContent="DISTRITO CULTURAL · C1"}}catch(e){}};
/* the new conversations join the route at B2 and C1 */
const _rN30=routeNodes;routeNodes=function(){const out=_rN30();const sn=id=>({k:"sit",id,lv:SIT[id].lv,t:SIT[id].t,sub:"Conversación · your words change the ending",done:()=>(st.sit&&st.sit[id]||0)>=2,go:()=>sitStart(id)});
  const put=(id,before)=>{const i=out.findIndex(n=>n.id===before);if(i>=0)out.splice(i,0,sn(id));else out.push(sn(id))};put("s4","x4");put("s5","x4");
  const last5=out.map((n,i)=>[n,i]).filter(([n])=>n.lv===5).pop();const at=last5?last5[1]+1:out.length;out.splice(at,0,sn("s6"),sn("s7"));return out};
RN=null;
