/* fx167d runtime (s167 Dre fix loop 2, agent d: Spanish text and story logic). See tools/fx167d.js.
   One shared scope: every top-level name ends in 167d. No chance, no timers for the player, nothing leaves the page. */
(function(){
"use strict";
if(window.HZ167dok)return;

/* 1  Prayers and blessings are never «misses». The table blessing («Oh Cristo Dios, bendice…») came back in the day report's
      «Para oír otra vez» list and could land in a fight report's «Por qué». A prayer is said with the family, not graded. */
const PRAY167d=/Oh Cristo Dios|\bAm[eé]n\b|Padre nuestro|Dios te salve|Ave Mar[ií]a|\bbendice\b|ten piedad|en el nombre del Padre|Gloria al Padre/i;
function pray167d(x){try{if(!x)return false;const t=typeof x==="string"?x:[x.es,x.fam,x.q,x.right,x.say]/* the item, never the player's pick */.filter(v=>typeof v==="string").join(" · ");return PRAY167d.test(t)}catch(_){return false}}
window.HZpray167d=pray167d;

/* 2  Emily's milestone lines (fx118): one stat, one name. Both day 7 / 14 / 21 and day 30 cite «recuerdos de memoria» (cold recalls,
      right from memory on a later day). With 2 or fewer she says the warm line with no number: «0 recuerdos de memoria. ¡Mi familia lo
      va a notar!» read as sarcasm. */
function mile167d(m,a,rk){const n=Math.max(0,(a&&+a.cold)||0),p=Math.max(0,(a&&+a.prod)||0),low=n<=2;
  if(m===30)return low?"¡Treinta días, mi amor! Llegaste hasta el final. ¡Mi familia va a notar el esfuerzo! (Thirty days, love! You made it to the end. My family will notice the effort!)"
    /* s168 advisor_167 rows 2-3: the stat is «frases de memoria» everywhere; what he said himself is «tú solito» */
    :"¡Treinta días, mi amor! Hoy eres «"+rk+"». Ya recordaste "+n+" frases de memoria"+(p===1?" y una frase que dijiste tú solito":p>1?" y "+p+" frases que dijiste tú solito":"")+". ¡Mi familia lo va a notar! (Thirty days, love! Today you're "+rk+". You've recalled "+n+" lines from memory"+(p===1?" and one line you said on your own":p>1?" and "+p+" lines you said on your own":"")+". My family will notice!)";
  return low?"¡Día "+m+", mi amor! Vas bien. Hoy eres «"+rk+"». (Day "+m+", love! You're doing well. Today you're "+rk+".)"
    :"¡Día "+m+", mi amor! Ya van "+n+" frases recordadas de memoria y eres «"+rk+"». (Day "+m+", love! You've recalled "+n+" lines from memory so far; today you're "+rk+".)"}
window.HZmile167d=mile167d;

/* 3  💭 Recuerdo, English line: «Remember El almuerzo llega a casa?» named the encounter's Spanish title. Now it says the moment. */
const RCEN167d={kiosco:"the arepa kiosk",casa:"lunch at the family house",bendicion:"the blessing at the table",bazurto:"the mangos at Bazurto",bovedas:"the gift at Las Bóvedas",
  plaza:"the lemonade at Santo Domingo",lancha:"the boat to the islands",regalo:"the gifts for Miss Rina"};
window.HZrcEn167d=c=>{try{return (c&&RCEN167d[c.key])||String((c&&c.E&&c.E.title)||"")}catch(_){return ""}};

window.HZ167dok=1;
})();
