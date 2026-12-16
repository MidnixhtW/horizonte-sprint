/* fx158a_rt (s144 Dre agent A: opening, La Campaña, scenes, Libreta, Cazapalabras). Shared global scope: every name ends in 158a. No chance. */
/* 1. Árbol fairness: replies from another question of the same tree that a Cartagena speaker would accept for this question.
      They are never shown as a wrong option (costeño-advisor review, s144). Key: tree id + "." + question index, or ".cb" + curveball index. */
const OK158a={
 "t01.0":["Bien. Mucho trabajo, pero bien.","¡Ajá! Todo bien, ¿y ustedes?","Aquí, en la lucha. ¿Y ustedes en qué andan?"],
 "t01.1":["Cansado, pero feliz de verla."],
 "t01.2":["¡Ajá! Todo bien, ¿y ustedes?","Aquí, en la lucha. ¿Y ustedes en qué andan?","Cansado, pero feliz de verla."],
 "t01.3":["Bien. Mucho trabajo, pero bien."],
 "t01.cb1":["¡Jaja, poquito! Por eso vine."],
 "t02.0":["De pronto el otro año. ¡Quiero ir!"],
 "t02.3":["Con Emily y Tari. Vamos a ver a Baye."],
 "t02.cb2":["En enero."],
 "t03.0":["No puedo contar mucho, pero me gusta."],
 "t03.3":["Estoy en la Fuerza Aérea."],
 "t03.cb0":["Tranquila, señorita Rina, todo bien. Me cuido."],
 "t03.cb1":["No puedo contar mucho, pero me gusta."],
 "t06.0":["No, gracias, estoy lleno."],
 "t06.1":["¡Estoy lleno, de verdad! Bueno... un poquito.","Poquito, por favor."],
 "t06.cb0":["No, gracias, estoy lleno.","Un poquito más, por favor.","Poquito, por favor."],
 "t06.cb1":["Un poquito más, por favor."],
 "t07.1":["¡Claro, de una!","De pronto. Cuadremos.","Listo, no hay problema."],
 "t07.2":["¡Claro, de una!"],
 "t07.cb0":["Listo, no hay problema."],
 "t07.cb1":["¡De una! ¿A qué hora?","Listo, no hay problema."],
 "t08.2":["Un poquito. ¿Qué canción me recomienda?"],
 "t08.cb0":["¡Quiero aprender! Enséñame.","Bueno, pero no se rían, jaja."],
 "t09.0":["Somos muy parecidos. La diferencia más grande es lo del papa."],
 "t09.1":["Es muy parecido a ser católico. Le cuento..."],
 "t10.2":["No, yo soy más de videojuegos, jaja."],
 "t10.cb1":["Jaja... espérate, ¿cómo así?"]};
window.HZok158a=function(tid,qi){try{if(!tid||qi==null)return [];return OK158a[tid+"."+qi]||[]}catch(_){return []}};

/* 2. «Remember it» aids: no doubled quote marks, no letter link on a cut-off word, no «Lesson hook» about the yo form on an item that asks another person. */
const PER158a=/\b(yo|t[uú]|[eé]l|ella|usted|nosotros|ellos|ellas|ustedes)\b/i;
function quotes158a(t){return String(t).replace(/“\s*["«]([^"»”]*?)["»]\s*(\?)?\s*”/g,(m,a,q)=>"“"+a+(q&&!/\?$/.test(a)?q:"")+"”").replace(/“"/g,"“").replace(/"”/g,"”")}
window.HZmem158a=function(out,it){try{const why=String((it&&it.why)||"")+" "+String((it&&it.q)||"");
  return out.filter(o=>{
    if(o.k==="Lesson hook"&&/\byo\b[^.]*-o\b|\byo-go\b/i.test(o.t)&&PER158a.test(why)&&!/\byo\b/i.test(why))return false;   /* «Yo always ends in -o» on a tú/ellos item */
    if(o.k==="Letter link"){const m=/“([^”]+)” and/.exec(o.t),q=String((it&&it.q)||"");if(m&&new RegExp(m[1].replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü]/g,"")+"[a-záéíóúñü]","i").test(q))return false}   /* «canci» cut out of «canción» */
    return true}).map(o=>Object.assign({},o,{t:quotes158a(o.t)}))}catch(_){return out}};
