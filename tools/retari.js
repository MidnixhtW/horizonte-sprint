// Tari is Emily's older brother, about 23; Fredo is 16. Rewrite Tari's lines for a young adult and fix the brothers' ages.
// Each line keeps the grammar point of the one it replaces (level, tense trap in the wrong answers).
const fs=require('fs'),D=__dirname+'/../';
const TALK=[[1,"¿Qué más, cuñado? ¿Vamos por una cerveza?",["¡De una! ¿A qué hora?","Sí, fuimos mañana.","Cerveza vamos es."]],
 [1,"¿Trabajas o estudias?",["Trabajo. ¿Y tú?","Trabajé mañana.","Estudio trabajo es."]],
 [2,"¿Qué hiciste anoche?",["Salí a comer con Emily.","Salgo a comer ayer.","Anoche hago nada."]],
 [2,"¿Me ayudas con mi inglés para una entrevista?",["¡Claro! ¿Cuándo es la entrevista?","Sí, te ayudé mañana.","No sé inglés."]],
 [2,"¿Viste el partido del Junior?",["Sí, lo vi con Baye. ¡Qué partidazo!","Sí, lo veo ayer.","Partido vi es."]],
 [2,"¿Cuál es tu comida favorita de aquí?",["Me encanta el arroz con coco de Rina.","Me gusta arroz ayer.","Comida favorita es."]],
 [3,"¿Es verdad que en tu país hace frío?",["En algunas partes sí, y en invierno puede nevar.","Sí, hizo frío mañana.","Frío es país."]],
 [3,"¿Me acompañas al gimnasio mañana?",["Claro, pero ten paciencia conmigo.","Claro, te acompañé mañana.","Gimnasio sí ayer."]],
 [4,"Si me sale la beca, quiero hacer una maestría afuera.",["¡Qué bueno! Si te la dan, te ayudo con el inglés.","¡Qué bueno! Si te la darán, te ayudo.","Si saldrá la beca, viajo."]]];
const TALK2=[[4,"¿Me ayudarías a revisar mi hoja de vida en inglés?",["Con mucho gusto. Mándamela y la revisamos juntos.","Con mucho gusto, mándamela y la revisaremos ayer.","Hoja de vida inglés sí."]],
 [5,"¿Por qué te gusta tanto Cartagena?",["Porque aquí encontré una segunda familia, y eso no tiene precio.","Porque aquí encontraba una segunda familia.","Cartagena gusta."]]];
const MOMENT=[["Oye, cuñado, tu español ya suena costeño. ¡Bacano!","Hey, your Spanish already sounds costeño. Cool!"],
 ["¿Me enseñas unas frases en inglés para el trabajo y yo te enseño a hablar como un costeño de verdad?","Teach me some English for work, and I'll teach you to talk like a real costeño?"],
 ["Tu acento todavía es chistoso, pero ya te entiendo todo.","Your accent is still funny, but I understand everything now."],
 ["Cuida mucho a mi hermana, ¿oíste? Eres un buen tipo.","Take good care of my sister, okay? You're a good guy."]];
const EV='["tari","💼 Tari y la entrevista","¿Me ayudas con mi inglés para una entrevista?",["¡Claro! ¿Cuándo es la entrevista?","Sí, te ayudé mañana.","No, gracias."]]';
const TOASTOLD='{who:"Tari",t:"¡Salud! ¿Puedo tomar gaseosa?"}',TOASTNEW='{who:"Tari",t:"¡Salud, cuñado! Eso merece otra ronda."}';
const j=x=>JSON.stringify(x);
/* replace the array that follows `key` (bracket matched) */
function swapArr(s,key,val,from){const i=s.indexOf(key,from||0);if(i<0)return [s,-1];let k=i+key.length;if(s[k]!=='[')throw new Error('no [ after '+key);let d=0,e=k;for(;e<s.length;e++){if(s[e]==='[')d++;else if(s[e]===']'){d--;if(!d){e++;break}}}return [s.slice(0,k)+val+s.slice(e),k+val.length]}
function evSwap(s){const k='["tari","📚 Tari con la tarea"';const i=s.indexOf(k);if(i<0)return s;let d=0,e=i;for(;e<s.length;e++){if(s[e]==='[')d++;else if(s[e]===']'){d--;if(!d){e++;break}}}return s.slice(0,i)+EV+s.slice(e)}
function fix(file,ops){let s=fs.readFileSync(D+file,'utf8');const before=s;for(const op of ops)s=op(s);if(s!==before){fs.writeFileSync(D+file,s);console.log('updated',file)}else console.log('unchanged',file)}
const talkOp=s=>{ // TALK (first " tari:[[1,") ; MOMENT (" tari:[[\"") ; TALK2 (" tari:[[4,")
  let p=s.indexOf(' tari:[[1,"¿Cómo se dice');if(p>=0)s=swapArr(s,' tari:',j(TALK),p-1)[0];
  p=s.indexOf(' tari:[["¿Tú hablas inglés?');if(p>=0)s=swapArr(s,' tari:',j(MOMENT),p-1)[0];
  p=s.indexOf(' tari:[[4,"¿Me ayudarías a escribir un cuento');if(p>=0)s=swapArr(s,' tari:',j(TALK2),p-1)[0];return s};
const misc=s=>evSwap(s).split(TOASTOLD).join(TOASTNEW).split('["fredo","Fredo","🧑"],["tari","Tari","👦"]').join('["fredo","Fredo","👦"],["tari","Tari","🧑"]');
fix('tools/talk2.js',[talkOp]);fix('cur/b2c1_rt.js',[talkOp]);fix('cur/life_rt.js',[talkOp,misc]);fix('cur/emp_rt.js',[talkOp,misc]);
fix('cur/open.html',[s=>s.split("My little brother Tari wants to play too. He's the baby of the family, so he always wins.").join("My big brother Tari says he's the best player in the family. He's not.")]);
let v=fs.readFileSync(D+'tools/voicelines.js','utf8');v=v.split("tari:'jU52n2bq8LoPvq1kal2C'").join("tari:'LAVrBh3I6l6Gchfdid84'").split("['tari','¡Salud! ¿Puedo tomar gaseosa?']").join("['tari','¡Salud, cuñado! Eso merece otra ronda.']");fs.writeFileSync(D+'tools/voicelines.js',v);
console.log('done');
