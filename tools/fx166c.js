/* fx166c (s166 Dre round, agent c: the course and progress). Late step after fx165b (and after fx166a / fx166b when they exist).
   Found in an autonomous playthrough of La Campaña days 1-30, Semana libre and the progress screens (out/dre166/c_report.md):
   1  «Siguiente paso» said «Un paso de tu ruta» on every day from day 2 while X opened La Campaña's Repaso (the flow put the route
      in the «1 paso» slot whenever the campaign's next step was Repaso). Now, while the campaign's Repaso is pending, the flow is
      Repaso first («Día N: Repaso»), then «Día N: <the day's next step>»: the label always says what X opens.
   2  A check (🎯 Frases nuevas, 🔁 Repaso) asked the same situation 2-3 times in a row («Llegas a la casa. ¿Cómo saludas?» x3 with
      three different right answers). A repeated situation now takes the next moment for that function (SIT2, then a third set).
   3  Runtime tools/fx166c_rt.js: the day report fits 800 px (misses fold, like fx165a's fight report), the Oído screen fits,
      A never lands on a silent card, and the ☰ «Reto de 30 días» door opens La Campaña (one 30-day course).
   Every anchor goes through rep() and must match exactly once. Refuses to apply twice. Exports patch(s, rt) for the test.
   Usage: node tools/fx166c.js [page.html]   (default cur/emp.html). */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx166c" content="applied">';
const B = 'html body:not(#z166c):not(#y166c):not(#x166c)';
const CSS = `<style id="fx166c">
/* day report: folded misses (fx166c_rt.js) */
${B} #view #cpRoot .h166c{display:none!important}
${B} #view #cpRoot .n166c{opacity:.85;text-align:left}
${B} #view #cpRoot.p166c .cpMiss .ln76{display:none!important}
${B} #view #cpRoot.f166c .cpMiss>.muted{display:none!important}
</style>`;

/* a third moment per function, so a 3-item check never repeats a situation (text only, never voiced) */
/* s167 (advisor, out/dre166/advisor_bc.md A1/A5/A8/A9/A10/A11/A13): the cousins by name; señorita Rina lives in Florida, so at the
   table she is visiting (never living with Baye) */
const SIT3 = `const SIT3_166c={greet:["Te abren la puerta de la casa. ¿Qué dices?","Someone opens the door for you. What do you say?"],
 respect:["Llega un señor mayor a la casa. ¿Qué le dices?","An older man arrives at the house. What do you say?"],
 "about-me":["En la mesa te preguntan por tu vida.","At the table they ask about your life."],
 "ask-back":["Ahora te toca a ti preguntar.","Now it's your turn to ask."],
 react:["Fredo y Tari te cuentan un chisme. ¿Qué les dices?","Fredo and Tari tell you some gossip. What do you say?"],
 opinion:["Fredo quiere saber qué piensas.","Fredo wants to know what you think."],
 faith:["La señorita Rina te habla de la misa del domingo.","Miss Rina tells you about Sunday Mass."],
 music:["Fredo y Tari ponen champeta.","Fredo and Tari put on champeta."],
 food:["La señorita Rina está de visita y te pregunta si quieres más.","Miss Rina is visiting and asks if you want more."],
 plans:["Fredo y Tari arman plan pa'l sábado.","Fredo and Tari are making plans for Saturday."],
 past:["Tía Tachi te pregunta por tu semana.","Tía Tachi asks about your week."],
 feelings:["Por videollamada, Baye te pregunta cómo vas.","On a video call, Baye asks how you're doing."],
 jokes:["Fredo te echa un chiste.","Fredo tells you a joke."],
 rescue:["En la tienda te hablan rapidísimo.","At the shop they talk to you really fast."],
 goodbye:["Se acaba la visita. ¿Qué dices?","The visit is over. What do you say?"],
 emily:["Emily te mira y sonríe.","Emily looks at you and smiles."]};
/* a line said to or by Baye, or naming him, only ever gets a video-call moment: he is never at a house or a table */
const BAYE_166c={_:["Estás en una videollamada con Baye. ¿Qué le dices?","You're on a video call with Baye. What do you say?"],
 alt:["Baye te llama por video. ¿Qué le dices?","Baye video-calls you. What do you say?"],
 alt2:["Emily te pasa el celular: es Baye, por videollamada.","Emily hands you the phone: it's Baye, on a video call."],
 alt3:["En la videollamada, Baye se queda esperando tu respuesta.","On the video call, Baye waits for your answer."],
 greet:["Baye te hace una videollamada. ¿Cómo lo saludas?","Baye video-calls you. How do you greet him?"],
 respect:["Por videollamada, Emily te presenta a Baye. ¿Qué le dices?","On a video call, Emily introduces you to Baye. What do you say?"],
 food:["Por videollamada, Baye te cuenta qué cocinó hoy.","On a video call, Baye tells you what he cooked today."],
 faith:["Por videollamada, Baye te habla de su fe.","On a video call, Baye tells you about his faith."],
 goodbye:["Se acaba la videollamada con Baye. ¿Qué le dices?","The video call with Baye is ending. What do you say?"]};
const BAYEPH_166c={"Vamos a hablar con Baye.":["Emily te recuerda el plan de esta noche: hay videollamada con Baye.","Emily reminds you of tonight's plan: there's a video call with Baye."]};
const isBaye166c=p=>!!p&&(p.who==="baye"||/\\bBaye\\b/.test(p.es||""));
/* s166c: one check never shows the same situation twice: a repeat takes that function's next moment (SIT2, then SIT3_166c) */
function sit166c(q){try{const seen=new Set();(q||[]).forEach(x=>{if(!x||!x.sit||!x.sit[0])return;
  const pb=ph(x.pid);if(isBaye166c(pb)){const B=BAYE_166c,L=[BAYEPH_166c[pb.es],B[pb.fn],B._,B.alt,B.alt2,B.alt3].filter(Boolean);
    x.sit=L.find(a=>!seen.has(a[0]))||L[0];seen.add(x.sit[0]);return}
  if(seen.has(x.sit[0])&&(x.mode==="sit"||!x.cue)){const p=ph(x.pid)||{},f=FNSIT[p.fn]?p.fn:"react";
    const alt=[SIT2[f],SIT3_166c[f],SITPH[p.es],FNSIT[f],SIT2.react,SIT3_166c.react,FNSIT.react].find(a=>a&&!seen.has(a[0]));if(alt)x.sit=alt}
  seen.add(x.sit[0])})}catch(_){}return q}
`;

/* [old, new] : each old must occur exactly once */
const EDITS = [
  /* 1. the daily flow (fx164e1): campaign Repaso first, labelled; then the day's next step in the «1 paso» slot */
  ['  return [rec,paso,rep,fam]}',
   '  if(T&&T.step&&T.step.k==="repaso"){try{const x166c=window.HZnxs166c&&HZnxs166c(T.day);rep.es="Día "+T.day+": "+rep.es;rep.en="La Campaña · "+rep.en;\n' +
   '    if(!rep.done){if(x166c){paso.es="Día "+T.day+": "+x166c.es;paso.en="La Campaña · "+x166c.en}return [rec,rep,paso,fam]}\n' +
   '    if(!paso.done){paso.es=rep.es;paso.en=rep.en}}catch(_){}}   /* s166c: the label says what X opens */\n' +
   '  return [rec,paso,rep,fam]}'],
  /* the campaign tells the flow its next step after Repaso */
  ['const nextStep=n=>stepsFor(n).find(s=>!stepDone(n,s)&&!STEP[s].opt)||null;',
   'const nextStep=n=>stepsFor(n).find(s=>!stepDone(n,s)&&!STEP[s].opt)||null;\n' +
   'window.HZnxs166c=n=>{try{const s=stepsFor(n).find(x=>x!=="repaso"&&!stepDone(n,x)&&!STEP[x].opt);return s?{k:s,es:STEP[s].es,en:STEP[s].en}:null}catch(_){return null}};   /* s166c */'],
  /* 2. no repeated situation inside one check */
  ['const sitFor=p=>SITPH[p.es]||FNSIT[p.fn]||FNSIT.react;',
   'const sitFor=p=>SITPH[p.es]||FNSIT[p.fn]||FNSIT.react;\n' + SIT3],
  ['  return {q,i:0,got:null,t0:Date.now(),pool}}', '  sit166c(q);return {q,i:0,got:null,t0:Date.now(),pool}}'],
  ['  return {q,i:0,got:null,t0:Date.now(),pool:pool.concat(NP(n))}}', '  sit166c(q);return {q,i:0,got:null,t0:Date.now(),pool:pool.concat(NP(n))}}'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx166c: anchor not found: ' + a.slice(0, 80));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx166c: anchor matches more than once: ' + a.slice(0, 80));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt) || /Math\.random/.test(SIT3)) throw new Error('fx166c: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx166c: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx166c: runtime contains a closing script tag');
  new Function(rt); new Function(SIT3);
  if (s.includes(MARK) || s.includes('<style id="fx166c">') || s.includes('window.HZnxs166c')) throw new Error('fx166c already applied');
  if (!s.includes('<script id="fx165b_rt">')) throw new Error('fx166c: run after fx165b');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx166c: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx166c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, MARK, EDITS, SIT3 };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx166c already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx166c_rt.js'), 'utf8')));
  console.log('fx166c ok');
}
