/* ---------- 72. Ruta y sonido (2026-12-04, research roadmap steps 1 and 5, runtime half) ----------
   Step 1: one answer to "what now?". HZstep72() names the move Siguiente paso (HZnext) will make, in the same order:
   ¿Te acuerdas? first on a new day, then a pending NPC question, then the next route node. The late script (road-js)
   adds the Las Tierras offer on top and draws it on the map HUD, the menu's Continuar tile and the View recap.
   Step 5: every recorded voice line now counts as Spanish heard (it used to be story audio only, so "Hoy has oído 0 min"
   stayed at 0 after scenes and fights), and music ducks under the voice for the length of the line.
   HZvdur72(t) gives a line's length in seconds; HZvfile72(t) its file, for the speaker's voice. */
const STEPK72={lesson:["Lección","Lesson"],ci:["Cuento","Story"],lt:["Pensar","Thinking track"],boss:["Jefe","Boss"],pt:["Prueba de nivel","Placement check"]};
const split72=t=>{const m=String(t||"").match(/^(.+?)\s+·\s+(.+)$/);return m?[m[1],m[2]]:[String(t||""),""]};
window.HZstep72=function(){
  try{if(I48.ta!==td54()&&recallLines53().length)return{k:"recall",es:"¿Te acuerdas?",en:"Voices from earlier days, about 1 minute"}}catch(e){}
  try{if(PEND54&&I48.ta===td54())return{k:"pend",es:"Alguien te tiene una pregunta",en:"Someone from yesterday has a question for you"}}catch(e){}
  const n=nextNode();if(!n)return{k:"done",es:"Todo listo en tu nivel",en:"Everything at your level is done"};
  const kd=STEPK72[n.k]||["Paso","Step"],[es,en]=split72(n.t);
  const same=es.toLowerCase().startsWith(kd[0].toLowerCase());return{k:n.k,es:same?es:kd[0]+": "+es,en:same?(en||kd[1]):kd[1]+(en?": "+en:"")}};
window.HZroute72=function(){try{const all=nodes(),fl=curFL(),mine=all.filter(n=>n.lv<=fl);return{done:mine.filter(n=>n.done()).length,total:mine.length,fl}}catch(e){return null}};
window.HZvdur72=t=>{const e=VMAP[String(t||"").trim()];return e&&e[2]!=null?Math.max(.3,e[2]-Math.max(0,e[1])):0};
window.HZvfile72=t=>{const e=VMAP[String(t||"").trim()];return e?e[0]:""};
/* Root cause of the 0 min: window.HZplayLine was bound to the first playLine (line ~541), before the wrapper that
   adds each line's length to st.ci.sec (~958). Las Tierras and the late scripts call window.HZplayLine, so their
   lines were never counted. Rebinding it to the current playLine counts them once, through that wrapper. */
{const _pl72=playLine;
  playLine=function(t){const ok=_pl72.apply(this,arguments);if(ok){const d=HZvdur72(t)/(window.HZrate?HZrate():1);if(d>0){try{window.HZduck&&HZduck(d+.2)}catch(e){}window.HZvoiceUntil72=performance.now()+d*1000}}return ok};
  window.HZplayLine=playLine}
window.HZ72ok=true;
