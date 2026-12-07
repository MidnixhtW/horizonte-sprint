
/* ---------- 19. People adapt to your Spanish ----------
   A1: conversations are short (up to 3 turns), you get 3 choices instead of 4, and recorded voices play a little slower.
   A2: full conversations, 4 choices, voices close to normal.
   B1: people start using everyday coastal shortcuts (pa').
   B2 and C1: they talk like real costeños (usté, 'tá, cansao, verdá, na', má'); the standard Spanish is in the help line (Y, or ¿Qué dijo?).
   Street characters also comment on your level the first time they see you at each new level. */
const NOTL="(?<![A-Za-zÁÉÍÓÚáéíóúÑñÜü])",NOTR="(?![A-Za-zÁÉÍÓÚáéíóúÑñÜü])";
const W=(w)=>new RegExp(NOTL+w+NOTR,"g");
function costeno(t,fl){if(fl<3||!t)return t;let s=t.replace(W("para"),"pa'").replace(W("Para"),"Pa'");
  if(fl>=4){s=s.replace(W("usted"),"usté").replace(W("Usted"),"Usté").replace(W("está"),"'tá").replace(W("Está"),"'Tá").replace(W("nada"),"na'").replace(W("más"),"má'").replace(W("pues"),"pue'")
    .replace(W("verdad"),"verdá").replace(W("Verdad"),"Verdá").replace(W("todo"),"to'o").replace(/([A-Za-zñáéíóú]{3,})ado(?![A-Za-zñáéíóú])/g,"$1ao")}
  return s}
window.HZcosteno=costeno;
const ORIG={};
function adaptScene(key){const S0=ORIG[key]||(ORIG[key]=SCN[key]);if(!S0||!S0.rounds||!S0.rounds.length||!S0.rounds[0].ok)return;const fl=curFL();
  let rounds=S0.rounds.map(r=>{const r2=Object.assign({},r);if(fl<=1&&r.wrong&&r.wrong.length>2)r2.wrong=r.wrong.slice(0,2);
    if(r.say){const t=costeno(r.say,fl);if(t!==r.say){r2.say=t;if(VMAP[r.say])VMAP[t]=VMAP[r.say];r2.en="Estándar: «"+r.say+"» · "+(r.en||"");ENSET.add(r2.en.trim())}}return r2});
  if(fl<=1&&rounds.length>3)rounds=rounds.slice(0,3);
  const S=Object.assign({},S0,{rounds});if(fl<=1&&!S.ordered)S.pick=Math.min(S.pick||rounds.length,3);SCN[key]=S}
const _ssL=startScene;startScene=function(key){try{adaptScene(key)}catch(e){}return _ssL.apply(this,arguments)};
/* recorded voices: slower for beginners */
window.HZrate=()=>({1:.86,2:.93,3:1,4:1,5:1.04})[curFL()]||1;
/* dialogue: level remarks from street characters, costeño speech at high levels */
const LVL={1:["Tranquilo, te hablo despacito.","Easy, I'll talk slowly."],2:["Vas bien. Ahora te hablo normal, ¿listo?","You're doing well. I'll talk normally now, OK?"],
 3:["¡Ey, ya te defiendes en español!","Hey, you get by in Spanish now!"],4:["¡Erda, ya hablas como uno de aquí!","Wow, you already talk like someone from here!"],5:["¡Ajá, mi llave! ¿Seguro que no eres costeño?","Ha, buddy! Are you sure you're not from the coast?"]};
const ENCN=new Set(Object.values(typeof ENC!=="undefined"?ENC:{}).map(e=>e[0]));
const looksES=t=>/[¿¡ñáéíóú]/.test(t)&&!/\b(the|you|your|and|this|with|that|is|are|to)\b/i.test(t);
if(!st.prog.npcLv)st.prog.npcLv={};
const _dlgL=dialog;dialog=function(lines,cb){try{const fl=curFL();if(Array.isArray(lines)&&lines.length){
  lines=lines.map(l=>l&&l.t&&l.who&&looksES(l.t)?Object.assign({},l,{t:costeno(l.t,fl)}):l);
  const who=lines[0]&&lines[0].who;if(who&&ENCN.has(who)&&st.prog.npcLv[who]!==fl){st.prog.npcLv[who]=fl;const v=LVL[fl];lines=[{who,t:v[0]+(fl<=2?" ("+v[1]+")":"")},...lines]}}}catch(e){}
  return _dlgL.call(this,lines,cb)};
