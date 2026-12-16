/* fx159a runtime (s145, Dre agent A). Names end in 159a (one shared scope). No chance. */
(function(){
"use strict";
/* 1. Las Tierras distractors: kinds of heard line whose usual replies fit each other. A reply o is kept out of the wrong options
   for heard line say when say is of kind K, o looks like a K reply, and o's own scene line is also of kind K (so a reply is only
   ever dropped as a distractor, never accepted as right). Checked against every voiced SCN round (216 on s144). */
const K159a=[
  {q:/¿c[oó]mo est[aá]s?\b|¿c[oó]mo est[aá] hoy|todo bien o qu[eé]|qu[eé] m[aá]s, mi llave|c[oó]mo est[aá] la familia/i,
   a:/^¡?(todo bien|bien\b|muy bien|estoy muy bien|un poco cansado)/i},
  {q:/de d[oó]nde (es|eres)|eres de aqu[ií]/i, a:/^(soy de |no soy de aqu[ií])/i},
  {q:/d[oó]nde est[aá] (su novia|emily)/i, a:/^est[aá] en /i},
  {q:/provoca|para tomar|qu[eé] van a pedir|tinto o un jugo/i,nq:/aqu[ií] o para llevar/i,
   a:/^(¿me regala |s[ií], para m[ií] )?(un|una|dos|tres) [^?]*por favor/i},
  {q:/^listo, aqu[ií] tiene\.?$|son [a-z ]+ pesos/i, a:/^(listo, aqu[ií] tiene|aqu[ií] tiene|¿cu[aá]nto le debo)/i},
  {q:/dios (lo|te|la|los) bendiga/i, a:/^am[eé]n/i},
  {q:/¿(vamos|vienes|te vienes|quieres venir|vas a ver)\b|jugamos/i, a:/^(¡de una|¡claro|s[ií], me gustar[ií]a ir|¡claro que s[ií])/i},
  {q:/me ayudas|me ayudar[ií]as|me ense[nñ]as|me hace un favor/i, a:/^¡?claro/i},
  {q:/te gusta|te gustan|le gusta|qu[eé] le parece|qu[eé] tal le parece|le gust[oó]|todo bien con la comida/i,nq:/qu[eé] (m[uú]sica|no|comida)/i,
   a:/^(¡?s[ií],? me (gusta|encant)|¡?me encant|me parece muy bonito|s[ií], todo est[aá] muy rico)/i},
  {q:/cristo ha resucitado|qu[eé] se responde|c[oó]mo lo dicen ustedes/i, a:/en verdad ha resucitado/i},
  {q:/qu[eé] comieron|comiste algo|qu[eé] comes/i, a:/^(comimos|s[ií], com[ií]|como )/i},
  {q:/vuelva pronto|eres un amor|est[aá] en su casa|siempre eres bienvenido/i, a:/^(muchas )?gracias/i}
];
const qk159a=(K,t)=>K.q.test(t)&&!(K.nq&&K.nq.test(t));
let SAYS159a=null;
function says159a(o){
  if(!SAYS159a){SAYS159a={};try{const S=window.SCN||{};for(const k in S){const R=S[k]&&S[k].rounds;if(!R)continue;
    R.forEach(x=>{if(x&&x.say&&x.ok)(SAYS159a[x.ok]=SAYS159a[x.ok]||[]).push(x.say)})}}catch(_){}}
  return SAYS159a[o]||[]}
window.HZalt159a=function(say,o){try{if(!say||!o)return false;say=String(say).replace(/[«»]/g,"").trim();
  for(const K of K159a){if(!qk159a(K,say)||!K.a.test(o))continue;if(says159a(o).some(s=>qk159a(K,s)))return true}}catch(_){}return false};
window.HZaltKinds159a=K159a;

/* 5. 💭 Recuerdo / 🔥 Reto: the options carry A B X Y glyphs; B / X / Y now pick the 2nd / 3rd / 4th option (A stays: press the focused
   one). Without this, B left the screen (the recall was lost) and X / Y did nothing. Chained onto the shared pad hook HZsc77. */
const prev159a=window.HZsc77;
window.HZsc77=function(down,fe,setFocus){
  try{const v=document.getElementById("view");
    if(v&&!v.hidden&&v.querySelector(".ai118")){const L=[...v.querySelectorAll("[data-rc118]")].filter(b=>b.getClientRects().length&&!b.disabled);
      if(L.length){for(const [i,k] of [[1,1],[2,2],[3,3]]){if(down(i)&&L[k]){try{setFocus&&setFocus(L[k])}catch(_){}L[k].click();return true}}}}}catch(_){}
  return prev159a?prev159a.apply(this,arguments):false};
window.HZ159aok=true;
})();
