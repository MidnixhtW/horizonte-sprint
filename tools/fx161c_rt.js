/* fx161c runtime (s147, Dre agent C): drill / battle item content and battle polish.
   1. Item data (ITEMS, plus the fx160b situation table REST and the EXPL trap keys that name the same strings), fixed once at load:
      - no Spain-only plural forms among the options any more (fx156b took one for English and swapped in «Gracias» /
        «Ustedes»): the items get real Costeño distractors instead;
      - «señorita Rina», never «Señora», in her ceiling-fan line;
      - the señorita Rina and Baye never appear together as parents: «los papás de Emily» / «sus papás» lines become her mom, her brothers or
        her family; Baye pouring tinto at Rina's dinner becomes «su tío»;
      - distractors that were also right (present for near future, imperfect after «todos los días», «a la orden», «¡Dale!»…) are
        swapped for clearly wrong ones; stems with no time marker get one;
      - Costeño wording: «a menudo» → «siempre», «ducharse» → «bañarse», «polas» → «frías», «verano» → diciembre / domingo,
        «prisa» → «afán», «echo de menos» → «extraño», tortillas / tacos / el Nacional / «de la escuela» / «al fútbol» / «dar un
        paseo» / «mucho frío» made local. Changes checked by the costeño advisor (s147).
      makeQ gets an outer pass so the options a player sees are the fixed ones (inner wrappers borrow distractors from other items).
   2. Battle HUD: the fixed «COMBO xN» badge lagged one hit behind the scene (it reads a counter updated after it draws) and sat
      over the header; in a battle the scene already shows the combo, so the badge stays hidden there. The pad's ☰ chip on «Huir»
      sat over the button's corner: it now sits just right of the button, centred.
   3. Battle stems that are English school prompts («Which 'you' do you use with Emily's dad?») get the same Spanish-first
      situation the drills show (fx160b), with the English as a small en154 sub-line.
   Unique names end in 161c. No random calls. */
(function(){
if(window.HZfx161c)return;
var D=document;
function own161c(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function E161c(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}

/* whole strings swapped wherever they are an answer or a distractor (and as EXPL keys) */
var SW161c=[
 ["Espero que sus papás estén orgullosos de nosotros.","Espero que su mamá esté orgullosa de nosotros."],
 ["A sus papás les gusta la música","A sus hermanos les gusta la música"],
 ["Echo de menos la Liturgia cuando estoy lejos de casa.","Extraño la Liturgia cuando estoy lejos de casa."],
 ["Su mamá cocinó arepas y estaban deliciosas.","Su mamá hizo arepas y estaban deliciosas."],
 ["se ducha","se baña"],
 ["Tengo prisa","Tengo afán"],
 ["Señora, ¿será que le ayudo a arreglar el ventilador?","Señorita Rina, ¿será que le ayudo a arreglar el ventilador?"],
 ["Señora, ¿será que le ayudas a arreglar el ventilador?","Señorita Rina, ¿será que le ayudas a arreglar el ventilador?"],
 ["Señora, ¿será que le ayudo a arreglando el ventilador?","Señorita Rina, ¿será que le ayudo a arreglando el ventilador?"]
];
/* per item: w = the three wrong options (replaces the list and what the player sees), a = new answer,
   p = [old,new] text swaps applied to the stem, its fx160b situation (es and en) and the why line's quoted word */
var PAPA_MOM=[["con sus papás","con su mamá"],["with her parents","with her mom"]],PAPA_FAM=[["con sus papás","con su familia"],["with her parents","with her family"]];
var RINA_MET=[["a los papás de Emily","a la señorita Rina"],["Emily’s parents","señorita Rina"],["Emily's parents","señorita Rina"]];
var SUMMER_DEC=[["Todos los veranos","Todos los diciembres"],["Cada verano","Cada diciembre"],["Every summer","Every December"]];
var OFTEN=[["a menudo","siempre"],["often","always"]];
var COLD=[["mucho frío","mucho calor"],["really cold","really hot"],["very cold","very hot"]];
var WALK=[["___ un paseo.","___ una vuelta por el Centro."],["___ un paseo","___ una vuelta por el Centro"]];
var LUCK=["Qué pena.","Es lo que hay.","¡No puede ser!"];
var FIX161c={
 /* no Spain-only plural forms */
 "m:0:0":{w:["tú","ustedes","yo"]},
 "m:0:2":{w:["usted","tú","nosotros"]},
 "m:1D:7":{w:["son","estamos","están"]},
 "m:18C:1":{w:["tú","ustedes","nosotros"]},
 "m:19C:17":{w:["tú","ustedes","nosotros"]},
 /* señorita Rina */
 "m:24F:1":{p:[["To Señorita Rina","To señorita Rina"]]},
 /* the señorita Rina and Baye: never shown together as parents */
 "m:5D:3":{p:[["___ papás.","___ hermanos."],["her parents","her brothers"],["Fredo te cuenta","Tía Tachi te cuenta"],["Fredo tells you","Tía Tachi tells you"],["Papás is plural","Hermanos is plural"]]},
 "m:14C:5":{p:RINA_MET},"m:19C:10":{p:RINA_MET},
 "m:9A:0":{p:PAPA_MOM,w:["hablan","hablaría","hable"]},
 "m:7A:1":{p:PAPA_MOM},
 "m:9A:8":{p:PAPA_FAM},"m:7A:7":{p:PAPA_FAM},"m:17D:0":{p:PAPA_FAM},
 "m:19C:0":{p:[["her parents are","her mom is"]]},"m:24C:1":{p:[["her parents are","her mom is"]]},
 "c:5C:3":{p:[["Her parents like","Her brothers like"]]},
 "m:19C:13":{p:[["Su papá me","Su tío me"],["Her dad gave","Her uncle gave"]],w:["dará","daría","doy"]},
 "m:19C:22":{p:[["su papá ___ de su juventud en Colombia","su tío ___ de su juventud en el Caribe"]],w:["habla","hable","hablará"]},
 /* distractors that were also right */
 "m:15A:0":{w:["vinimos","vengamos","vendrán"]},
 "m:15A:2":{w:["quiso","quiera","querrán"]},
 "m:15A:3":{w:["podía","pude","podrá"]},
 "m:15A:6":{w:["fueron","iré","irás"]},
 "m:15A:7":{w:["vino","vendrán","venga"]},
 "m:15A:11":{w:["quisimos","queramos","querrán"]},
 "m:9A:7":{w:["grabó","grabe","grabamos"]},
 "m:9A:10":{w:["fuimos","vayamos","van"]},
 "m:9B:2":{w:["duermo","dormirían","duerman"]},
 "m:9B:4":{w:["duerma","duermes","duermen"]},
 "m:9B:6":{w:["sirva","sirve","servimos"]},
 "m:9C:0":{w:["conocen","conozcamos","conozco"]},
 "m:9C:1":{w:["hace","haga","haces"]},
 "m:9C:3":{w:["quieres","quiera","quieren"]},
 "m:9C:4":{w:["estén","estás","está"]},
 "m:9C:6":{w:["vengo","vienen","vengamos"]},
 "m:9C:8":{w:["saben","sepamos","sé"]},
 "m:9C:11":{w:["diga","dice","dices"]},
 "m:9E:1":{w:["esperas","espere","esperen"]},
 "m:9E:7":{w:["vuelven","vuelva","vuelvo"]},
 "m:9E:9":{w:["dejo","dejas","dejemos"]},
 "m:9E:11":{w:["compones","compongan","compone"]},
 "m:7B:0":{w:["sepa","supiste","sabrá"]},
 "m:7B:2":{w:["estaríamos","estamos","estuvieron"]},
 "m:7B:11":{w:["quisieron","quise","querremos"]},
 "m:7D:8":{w:["extrañó","extraño","extrañaré"]},
 "m:14B:10":{w:["somos","seremos","seríamos"]},
 "m:8C:10":{w:["éramos","eres","serás"]},
 "m:8C:6":{w:["tienen","tenías","tendrán"]},
 "m:8C:4":{w:["iba","vamos","iremos"]},
 "m:8C:8":{p:[["___ al fútbol.","___ fútbol todos los sábados."]],w:["juego","jugábamos","jugaré"]},
 "m:8D:1":{p:[["___ la una de la tarde.","___ la una de la tarde cuando llegó Emily."]]},
 "m:8D:5":{p:[["La casa de mi abuela ___","De niño, la casa de mi abuela ___"]]},
 "m:14E:0":{p:[["Cada mañana mi abuelo","Antes, cada mañana mi abuelo"]]},
 "m:14E:5":{w:["Habían","Hay","Habrá"]},
 "m:5D:1":{w:["nuestras","nuestro","nuestros"]},
 "m:18B:3":{w:["para","a","de"]},
 "m:17F:3":{w:["ayuda","ayudaría","ayudó"]},"m:24C:18":{w:["ayuda","ayudaría","ayudó"]},
 "m:17F:5":{w:["comes","comerías","comías"]},
 "m:17C:4":{w:["llovió","llovía","llover"]},"m:24C:17":{w:["llovió","llovía","llover"]},
 "m:19C:15":{w:["hablaríamos","hablaremos","hablan"]},
 "m:19C:16":{w:["estaré","estaría","estoy"]},
 "m:19C:19":{w:["somos","es","eres"]},
 "m:20C:14":{p:[["El ingeniero ___","Ayer el ingeniero ___"]]},
 "m:20C:15":{w:["de","en","a"]},
 "m:20C:17":{w:["escucho","escucharé","escuche"]},
 "m:20C:19":{p:[["De repente, ___","De repente, yo ___"]]},
 "m:22C:10":{p:[["La abuela de Emily ___ todas","Cuando Emily era niña, su abuela ___ todas"]]},
 "m:22C:16":{w:["cantará","cantaría","cantabas"]},
 "m:11C:19":{p:[["Todas las noches, yo ___","Cuando estaba lejos, todas las noches yo ___"]]},
 "m:11C:20":{w:["rezaré","rezo","rezaría"]},
 "m:11C:13":{w:["arreglaré","arreglaría","arreglo"]},
 "m:24F:4":{w:["Es cierto que compartamos mucho, pero todavía hay diferencias.","Es cierto que compartimos mucho, pero todavía hay diferentes.","Es cierto que compartimos mucho, pero ya no hay diferencias."]},
 "m:12A:8":{w:["el tinto","regálame","la vaina"]},
 "m:24A:6":{w:["Qué pena.","¡Qué rico! Está deliciosa.","Hablando en serio..."]},
 "c:24A:1":{w:LUCK},"c:24A:2":{w:LUCK},
 "c:24A:6":{w:["Qué pena.","Es lo que hay.","Hablando en serio..."]},
 "m:12B:8":{w:["La red está caída.","Que Dios te bendiga.","Qué pena."]},
 "c:12B:2":{w:["Qué pena.","¡Hola! ¿Qué más?","Que le vaya bien"]},
 "c:12A:8":{w:["tirar pinta","bacano","la vaina"]},
 "c:19F:1":{w:["Tengo calor","Bendición, Abuela","¿Ya almorzaste?"]},
 "c:19F:4":{w:["Tengo calor","Bendición, Abuela","Siéntate, estás en tu casa"]},
 "c:12H:0":{w:["mamar gallo","¡Qué jartera!","Estoy casado"]},
 "c:12H:1":{w:["¿sí o qué?","¡Hola! ¿Qué más?","¿Qué es la que hay?"]},
 /* Costeño wording */
 "m:18F:6":{p:[["unas polas","unas frías"],["some beers","some cold ones"]]},
 "m:9D:1":{p:[["(ducharse)","(bañarse)"],["se ducha","se baña"]],w:["me baño","baña","se bañan"]},
 "m:9D:6":{a:"bañarme",p:[["ducharme","bañarme"]],w:["bañarse","me bañar","bañar"]},
 "m:8B:9":{p:SUMMER_DEC,w:["iremos","iríamos","vayamos"]},"m:14A:8":{p:SUMMER_DEC,w:["iremos","iríamos","vayamos"]},
 "m:8C:3":{p:[["Cada verano, yo","De niño, cada diciembre yo"],["Every summer","As a kid, every December"]],w:["seré","éramos","eran"]},"m:8C:7":{p:SUMMER_DEC},
 "m:8C:11":{p:[["Cada verano","Cada domingo"],["Every summer","Every Sunday"]]},
 "m:8A:0":{p:OFTEN},"m:8A:4":{p:OFTEN},"m:8A:5":{p:OFTEN},"m:8A:9":{p:OFTEN},"m:8A:10":{p:OFTEN},
 "m:1E:4":{a:"afán",p:[["prisa","afán"]]},
 "m:8B:1":{p:[["tortillas","arepas"]]},"m:14A:3":{p:[["tortillas","arepas"]]},
 "m:5C:5":{p:[["los tacos","los patacones"]]},
 "m:17A:10":{p:[["___ tacos.","___ el pescado frito."]]},
 "m:9D:7":{p:[["el Nacional","el Junior"]]},
 "m:8B:8":{p:[["amigos de la escuela","amigos del colegio"]]},"m:14C:1":{p:[["amigos de la escuela","amigos del colegio"]]},
 "m:8B:0":{p:[["___ al fútbol","___ fútbol"]]},"m:14A:1":{p:[["___ al fútbol","___ fútbol"]]},"m:9B:7":{p:[["___ al fútbol","___ fútbol"]]},
 "m:7B:9":{p:WALK},"m:7B:13":{p:WALK},"m:17A:9":{p:WALK},
 "m:8B:6":{p:COLD},"m:14B:4":{p:COLD,w:["hará","hizo","haría"]},"m:8D:2":{p:COLD,w:["hizo","había","haría"]},
 "m:8C:9":{p:[["De niño, nosotros","De niños, nosotros"]]},
 "m:8C:1":{p:[["De niño, ellos","De niños, ellos"]]},
 "m:7C:11":{p:[["Ayer, yo ___. (caer)","Ayer, yo me ___ en la calle. (caerse)"]]},
 "m:9E:10":{p:[["Los fines de semana, tú ___ el cumpleaños","Todos los años, tú ___ el cumpleaños"]]}
};
var SWM161c={};SW161c.forEach(function(x){SWM161c[x[0]]=x[1]});
function sw161c(t){return (typeof t==="string"&&own161c(SWM161c,t))?SWM161c[t]:t}
function subs161c(s,P){if(typeof s!=="string"||!P)return s;P.forEach(function(x){s=s.split(x[0]).join(x[1])});return s}
var LOG161c={items:0,rest:0,expl:0};
function data161c(){
  var IT=window.ITEMS||(typeof ITEMS!=="undefined"?ITEMS:null);if(!IT)return;
  var REST=(window.HZfx160b&&HZfx160b.REST)||{},EX=(typeof EXPL!=="undefined"&&EXPL)||null;
  IT.forEach(function(it){if(!it)return;var ch=0;
    var a2=sw161c(it.a);if(a2!==it.a){it.a=a2;ch=1}
    if(Array.isArray(it.wrong)){var w2=it.wrong.map(sw161c);if(w2.join("|")!==it.wrong.join("|")){it.wrong=w2;ch=1}}
    var F=own161c(FIX161c,it.id)?FIX161c[it.id]:null;
    if(F){if(F.p){it.q=subs161c(it.q,F.p);if(it.why)it.why=subs161c(it.why,F.p);
        if(own161c(REST,it.id)&&Array.isArray(REST[it.id])){REST[it.id]=[subs161c(REST[it.id][0],F.p),subs161c(REST[it.id][1],F.p)];LOG161c.rest++}}
      if(F.a)it.a=F.a;if(F.w)it.wrong=F.w.slice();ch=1}
    if(ch)LOG161c.items++;
    /* trap explanations: keep the notes for renamed strings, drop the ones for options the item no longer offers */
    if(EX&&own161c(EX,it.id)&&EX[it.id]&&EX[it.id].w){var W=EX[it.id].w;
      Object.keys(W).forEach(function(k){if(own161c(SWM161c,k)){W[SWM161c[k]]=W[k];delete W[k];LOG161c.expl++}});
      if(F&&F.w)Object.keys(W).forEach(function(k){if(F.w.indexOf(k)<0&&!/^That's the answer to a different question/.test(W[k])){delete W[k];LOG161c.expl++}})}});
}
try{data161c()}catch(e){window.HZ161cerr=String(e&&e.stack||e)}

/* outer makeQ pass: what the player sees matches the fixed data */
function opts161c(it,q){
  if(!q||!it||!Array.isArray(q.opts)||q.mirror||q.recall)return q;
  q.opts.forEach(function(o){if(o&&typeof o.t==="string"){var t=sw161c(o.t);if(t!==o.t)o.t=t}});
  var F=own161c(FIX161c,it.id)?FIX161c[it.id]:null;if(!F||!F.w)return q;
  var A=q.opts.filter(function(o){return o&&o.ok})[0];if(!A||String(A.t).trim()!==String(it.a).trim())return q; /* a flipped card asks something else */
  var k=0;q.opts=q.opts.map(function(o){if(o===A)return o;var t=F.w[k++];return t?{t:t,ok:false}:null}).filter(Boolean);
  while(k<F.w.length&&q.opts.length<4)q.opts.push({t:F.w[k++],ok:false});
  return q}
try{if(typeof makeQ==="function"&&!makeQ.__z161c){var _mq161c=makeQ;makeQ=function(it){var q=_mq161c.apply(this,arguments);try{q=opts161c(it,q)}catch(e){}return q};makeQ.__z161c=1}}catch(e){}

/* ---------- 2/3. battle HUD and Spanish-first battle stems ---------- */
var ENW161c=/\b(the|you|your|how|what|which|say|is|are|do|does|means?|word|in Colombia)\b/i;
function inBattle161c(){var v=D.getElementById("view");return !!(v&&v.querySelector(".bt")&&typeof battle!=="undefined"&&battle)}
function badge161c(){var b=D.querySelector(".combo-badge");if(!b)return;var on=inBattle161c();b.classList.toggle("off161c",on)}
function chip161c(){var r=D.getElementById("run");if(!r||!inBattle161c())return;var R=r.getBoundingClientRect();
  [].forEach.call(D.querySelectorAll(".hz-chips>.hz-chip"),function(c){
    if(c.classList.contains("run161c"))return;
    if(Math.abs(parseFloat(c.style.left)-Math.round(R.left))<=1&&Math.abs(parseFloat(c.style.top)-Math.round(R.top))<=1){
      c.classList.add("run161c");c.style.left=Math.round(R.right+8)+"px";c.style.top=Math.round(R.top+R.height/2)+"px"}})}
function stem161c(){if(!inBattle161c())return;var v=D.getElementById("view"),b=battle,q=b.queue&&b.queue[b.i];if(!q||!q.it)return;
  var el=v.querySelector(".bt #qtxt"),ty=el&&el.querySelector("#qtype");if(!ty||el.__z161c===q)return;
  var txt=ty.textContent.trim(),it=q.it;if(txt!==String(q.q||"").trim()||/[¿¡]/.test(txt)||!ENW161c.test(txt))return;
  var f=null;try{f=window.HZq160b&&HZq160b(it,q)}catch(e){}if(!f||!f.es)return;
  el.__z161c=q;el.classList.add("q161c");var sr=el.querySelector(".sr");if(sr)sr.textContent=f.es+(f.t?" "+f.t:"")+" · "+(f.en||txt);
  ty.innerHTML='<span class="f161c">'+E161c(f.es)+"</span>"+(f.t?' <span class="t161c hz-nogl">'+E161c(f.t)+"</span>":"")+'<span class="en154 s161c" data-l96="1">'+E161c(f.en||txt)+"</span>"}
var T161c=0;
function pass161c(){T161c=0;try{badge161c();chip161c();stem161c()}catch(e){window.HZ161cerr=String(e&&e.stack||e)}}
function soon161c(){if(!T161c)T161c=setTimeout(pass161c,30)}
try{new MutationObserver(soon161c).observe(D.body,{childList:true,subtree:true,characterData:true})}catch(e){}
window.HZfx161c={FIX:FIX161c,SW:SW161c,log:LOG161c,pass:pass161c,opts:opts161c};
})();
