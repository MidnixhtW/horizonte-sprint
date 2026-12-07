/* fx94: two gaps from Dre's S2 playtest (s93 build).
   1 Skill bars (Comprender, Decir, Usar) learn from every answer the coach hears: stories, scenes, talks,
     Conversación, drills, checks and Dilo. Battles already feed them through learn46, so those are skipped.
   2 Real reasons: 63 hand-written reasons for chapters 0 and 1, a conjugation explainer for the verb drills,
     pattern rules for common grammar, and a plainer fallback instead of "the exact form the lesson teaches". */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx94-applied')) throw new Error('fx94 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx94: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }

const WHY = {
  "c:0:0": "Hola works with anyone, any time of day.",
  "c:0:1": "Gracias is thanks. Add muchas for a bigger thank you.",
  "c:0:2": "Por favor softens any request. Colombians use it a lot, even after ¿me regala?",
  "c:0:3": "¿Qué más? is the Colombian how's it going. Answer with Bien, ¿y tú?",
  "c:0:4": "Mucho gusto is what you say when you meet someone. Literally, much pleasure.",
  "c:0:5": "Latin America uses ustedes for any group of you, friends or strangers.",
  "c:0:6": "Usted shows respect. Use it with Emily's parents and older people until they tell you to use tú.",
  "c:0:7": "¿Cómo se dice...? asks how to say something. Point at a thing and ask.",
  "c:0:8": "¿Me regala...? is literally gift me. It's the polite Colombian way to order in any shop.",
  "c:0:9": "¡Claro que sí! is a warm of course. Claro alone works too.",
  "c:0:10": "Sellers say A la orden to mean at your service. You'll hear it at every stall.",
  "c:0:11": "Para llevar means to carry away, so to go. For here is para aquí.",
  "c:0:12": "Sin means without. Tinto often comes sweet, so ask sin azúcar if you want it plain.",
  "c:0:13": "Provocar here means to feel like. Sellers ask ¿Qué le provoca? for what do you fancy.",
  "c:0:14": "A hot thing you can touch, like the coffee, takes estar: está caliente.",
  "c:0:15": "Weather uses hacer: hace calor, it's hot out. In Cartagena you'll say it daily.",
  "c:0:16": "Spanish has thirst: tener sed. Hunger works the same way, tener hambre.",
  "c:0:17": "¿Cuánto vale? asks the price. ¿Cuánto es? works too.",
  "c:1A:0": "Ser de tells where someone is from: soy de Georgia.",
  "c:1A:1": "Tired is a state, so it takes estar. Cansada ends in a because it's about her.",
  "c:1A:2": "Where an event happens takes ser: la fiesta es en mi casa. Where a thing sits takes estar.",
  "c:1A:3": "With estar, listo means ready.",
  "c:1A:4": "With ser, listo means smart. The verb changes the meaning.",
  "c:1A:5": "Where a thing is takes estar: ¿dónde está el baño?",
  "c:1B:0": "Spanish says I have hunger: tengo hambre.",
  "c:1B:1": "Thirst also uses tener: tengo sed.",
  "c:1B:2": "Sleepy is tener sueño, to have sleep.",
  "c:1B:3": "Being right is tener razón, to have reason.",
  "c:1B:4": "Tener que plus a verb means have to.",
  "c:1B:5": "Weather uses hacer: hace calor, hace frío.",
  "c:1B:6": "Hay means there is or there are. It stays the same for one or many.",
  "c:1C:0": "Ir a plus a verb is the everyday future. Te goes before the verb: te voy a llamar.",
  "c:1C:1": "Estar plus an -iendo word says what is happening right now.",
  "c:1C:2": "Acabar de plus a verb means you just did it.",
  "c:1C:3": "Estar plus trabajando is happening now. Canción nueva puts the describing word after the noun.",
  "c:1C:4": "Haber plus comido is have eaten, and ya means already. Many Colombians just say ya comí.",
  "c:1D:0": "With estar, aburrido means bored right now.",
  "c:1D:1": "With ser, aburrido means boring. Say estoy aburrido about yourself, or it sounds like you're dull.",
  "c:1D:2": "Estar listo is being ready.",
  "c:1D:3": "Ser lista is being smart. Lista ends in a for a woman.",
  "c:1D:4": "Estar rica is tasty right now. Ser rico would mean rich.",
  "c:1D:5": "Being rich is a trait, so it takes ser: son ricos.",
  "c:1D:6": "Estar malo means sick. Ser malo means bad as a person.",
  "c:1D:7": "Estar verde means not ripe yet. Banano is the Colombian word for banana.",
  "c:1D:8": "Mi hermano y yo is we, so the verb is somos. Height is a trait, so ser.",
  "c:1E:0": "Hurry uses tener: tengo prisa. Colombians also say tengo afán.",
  "c:1E:1": "Fear uses tener: tengo miedo, I have fear.",
  "c:1E:2": "Lucky is tener suerte, to have luck.",
  "c:1E:3": "Tener ganas de plus a verb means you feel like doing it.",
  "c:1E:4": "Ten is the tú command of tener. Ten cuidado, have care.",
  "c:1E:5": "You feeling hot is tener calor, and mucho makes it really. The weather would be hace calor.",
  "c:1E:6": "Tener en cuenta is to keep in mind. Ten is the tú command.",
  "c:1E:7": "Tener que is have to. Irnos is ir plus nos: us leaving.",
  "c:1F:0": "Estar plus haciendo asks what's happening now. Estás is the tú form.",
  "c:1F:1": "Estar plus ayudando is right now. People you help take a: a la señora Rina.",
  "c:1F:2": "Dormir becomes durmiendo: the o turns to u.",
  "c:1F:3": "Leer becomes leyendo: the i turns to y between vowels.",
  "c:1F:4": "Ver becomes viendo. Junior is Barranquilla's team, the coast's big club.",
  "c:1F:5": "Seguir plus an -iendo word means still doing it: sigo aprendiendo.",
  "c:1F:6": "Llevar plus a time plus an -ando word says how long you've been at it.",
  "c:1F:7": "Lo can go before estoy or join the end: estoy haciéndolo. Both are right.",
  "c:1F:8": "Decir becomes diciendo. Están is the they form.",
  "c:1F:9": "Irse, me voy, is leaving a place. The present often covers plans for tomorrow."
};
if (Object.keys(WHY).length !== 63) throw new Error('fx94: WHY count ' + Object.keys(WHY).length);
for (const v of Object.values(WHY)) if (/[—–"]/.test(v)) throw new Error('fx94: copy rule broken in ' + v);

const CORE = String.raw`/* ---- fx94: reasons for every answer, and skill bars fed by the coach ---- */
const WHY94=${JSON.stringify(WHY)};
const TNS94={"now or usually":"present","done, in the past":"past (preterite)","used to / was ...ing":"imperfect, for background and habits","will":"future","would":"conditional","that... (wish or doubt)":"subjunctive, used after que for wishes and doubts"};
const PER94={"I":"yo","you (friend)":"tú","he / she / you (formal)":"él, ella or usted","we":"nosotros","they / you all":"ellos or ustedes"};
const RULE94=[
 [/^¿?me regala/i,"¿Me regala...? is the polite Colombian way to ask for something in a shop."],
 [/^¿?(estoy|estás|está|estamos|están)\s+\S*(ando|iendo|yendo)(?![a-záéíóúñü])/i,"Estar plus an -ando or -iendo word says what is happening right now."],
 [/^¿?(tengo|tienes|tiene|tenemos|tienen)\s+(mucho\s+|mucha\s+)?(hambre|sed|sueño|frío|calor|miedo|prisa|suerte|razón|ganas|afán|cuidado)/i,"Spanish says these with tener: you have hunger, thirst, fear or luck."],
 [/^¿?(tengo|tienes|tiene|tenemos|tienen)\s+que\s/i,"Tener que plus a verb means have to."],
 [/(^|[\s¿])(voy|vas|va|vamos|van)\s+a\s+\S+(ar|er|ir)(?![a-záéíóúñü])/i,"Ir a plus a verb is the everyday way to say what's going to happen."],
 [/(^|[\s¿])(acabo|acabas|acaba|acabamos|acaban)\s+de\s/i,"Acabar de plus a verb means it just happened."],
 [/^¿?(sé|sabes|sabe|sabemos|saben)(?![a-záéíóúñü])/i,"Saber is knowing a fact or how to do something."],
 [/^¿?(conozco|conoces|conoce|conocemos|conocen)(?![a-záéíóúñü])/i,"Conocer is knowing a person or a place from experience."],
 [/^¿?(quiero|quieres|quiere|queremos|quieren)\s+\S+(ar|er|ir)(?![a-záéíóúñü])/i,"Querer plus a verb is want to."],
 [/^¿?(puedo|puedes|puede|podemos|pueden)\s+\S+(ar|er|ir)(?![a-záéíóúñü])/i,"Poder plus a verb is can."],
 [/(^|\s)donde\s+[A-ZÁÉÍÓÚ]/,"Donde plus a name is the coastal way to say at someone's place: donde Baye."],
 [/(^|\s)(gracias|preguntó|pregunta|pregunté)\s+por\s/i,"Thanks and asking about someone take por: gracias por, preguntar por."],
 [/(^|\s)para\s/i,"Para points to a goal, a deadline or who something is for."],
 [/(^|\s)por\s/i,"Por marks a reason, an exchange, a route or a stretch of time."],
 [/^¿?(me|te|se|nos)\s+\S+/i,"Me, te, se and nos mark something you do to yourself, like me levanto, I get myself up."],
 [/^¿?hay(?![a-záéíóúñü])/i,"Hay means there is or there are."],
 [/^¿?(soy|eres|es|somos|son)(?![a-záéíóúñü])/i,"Ser is for what someone or something is: who, where from, what it's like."],
 [/^¿?(dónde\s+)?(estoy|estás|está|estamos|están)(?![a-záéíóúñü])/i,"Estar is for how something is right now, or where it is."]];
function conj94(it){const m=String(it.q||"").match(/^(\S+)[^→]*→\s*(.+?),\s*(.+)$/);if(!m)return"";const verb=m[1].toLowerCase(),per=PER94[m[2].trim()]||m[2].trim(),tn=TNS94[m[3].trim()];if(!tn||!/(ar|er|ir)$/.test(verb))return"";
  const a=String(it.a||"").trim(),a2=a.replace(/^que\s+/i,"").toLowerCase(),stem=verb.slice(0,-2);let t=verb+" for "+per+", "+tn+": «"+a+"».";
  if(/future|conditional/.test(tn)&&a2.startsWith(verb))t+=" These add the ending to the whole verb: "+verb+" plus -"+a2.slice(verb.length)+".";
  else if(a2.startsWith(stem)&&a2.length>stem.length)t+=" The stem "+stem+"- stays, and -"+a2.slice(stem.length)+" marks "+per+".";
  else t+=" "+verb+" changes its stem here, so learn «"+a2+"» as a chunk.";return t}
window.HZwhy94=function(it){try{if(!it)return"";if(WHY94[it.id])return WHY94[it.id];const c=conj94(it);if(c)return c;const a=String(it.a||"").trim();
  const q=String(it.q||"").replace(/<[^>]+>/g,"").replace(/^(say it in spanish|how do you say)[:\s]*/i,"").replace(/\s*in colombian spanish\??$/i,"").replace(/["“”]/g,"").replace(/\s*[—–]\s*/g,", ").trim();
  if(/^[A-Z][a-z]+( [a-z]+)?:\s/.test(a)&&!/[¿¡]/.test(a)||a.length>45&&(a.match(/\b(the|is|an|of|with|or|for|and|action|past|when|like)\b/g)||[]).length>=3)return"The answer is the rule itself. Spot its clue words in the question.";
  const g=a.match(/^(el|la)\s+([a-záéíóúñü]+)$/i);if(g){const art=g[1].toLowerCase(),w=g[2].toLowerCase();
    if(art==="el"&&/a$/.test(w))return"«"+a+"» takes el even though it ends in a. Learn the article with the word.";
    if(art==="la"&&/o$/.test(w))return"«"+a+"» takes la even though it ends in o. Learn the article with the word.";
    if(art==="la"&&/(ción|sión|dad|tad)$/.test(w))return"Words ending in -ción, -sión, -dad and -tad take la: «"+a+"».";
    return"Learn el or la together with the noun: «"+a+"»."}
  if(/^don't/i.test(q)&&/^no\s/i.test(a))return"No plus the subjunctive form tells someone not to do something, like no te preocupes.";
  for(const [re,t] of RULE94)if(re.test(a))return t;return q?"«"+a+"» means: "+q.replace(/[.:]+$/,"")+(/\?$/.test(q)?"":"."):""}catch(e){return""}};
/* skill bars: every coach answer outside battles feeds Comprender, Decir or Usar */
function sk94(id,ok,kind){if(kind==="help")return;const p=String(id).slice(0,2),raw=String(id).slice(2);
  const LT=window.L46T||{};if(p==="m:"&&LT[raw]&&Math.abs(Date.now()-LT[raw])<4000)return;
  let k="usar";if(p==="t:"||p==="c:"||kind==="audio")k="comp";else if(p==="p:"||kind==="prod")k="decir";
  else if(p==="m:"){try{const it=IBY[raw];k=it?skill46({q:it.q}):"comp"}catch(_){k="comp"}}
  if(!st.lm)st.lm={les:{},sk:{},conf:{},rt:{},slow:{},day:{},rush:0};const K=st.lm.sk[k]||(st.lm.sk[k]={n:0});K.n++;K.acc=K.acc==null?(ok?1:0):+(K.acc+((ok?1:0)-K.acc)*Math.max(1/K.n,.08)).toFixed(3)}
(function hook94(n){const B=window.HZbr90;if(!B){if(n<50)setTimeout(()=>hook94(n+1),200);return}if(B._sk94)return;B._sk94=1;const a0=B.ans;
  B.ans=function(id,L,ok,kind){const r=a0.apply(this,arguments);const k=kind;setTimeout(()=>{try{sk94(id,!!ok,k)}catch(e){}},1500);return r}})(0);
`;

// learn46 stamps its items so the coach feed skips battle answers it already counted
rep('function learn46(q,ok,sec,pick){const it=q.it,', 'function learn46(q,ok,sec,pick){try{(window.L46T||(window.L46T={}))[q.it.id]=Date.now()}catch(_){}const it=q.it,');
// skill rows: the speed half only shows when there is a speed to show
rep('Math.round(o.acc*100)+"% · "+o.rt.toFixed(1)+" s"', 'Math.round(o.acc*100)+"%"+(o.rt?" · "+o.rt.toFixed(1)+" s":"")');
// reasons: explanations and every makeQ question get one
rep('(yn?q.it.a:keyPoint(q.it))', '(yn?q.it.a:(keyPoint(q.it)||(window.HZwhy94?HZwhy94(q.it):"")))');
rep('"That is the exact form the lesson teaches here."', '"That\'s the natural way to say it here."');
rep('const q=makeQ93(it,noRecall,noMirror);try{', 'const q=makeQ93(it,noRecall,noMirror);try{if(q&&!q.why&&q.it&&window.HZwhy94)q.why=HZwhy94(q.it)}catch(_){}try{');
rep('const ptWait=setInterval(', CORE + 'const ptWait=setInterval(');
rep('</head>', '<meta name="fx94-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx94 ok', s.length);
