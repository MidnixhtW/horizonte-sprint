/* fx168f runtime (s168 Dre fix loop 3, agent f). See tools/fx168f.js.
   One shared scope: every top-level name ends in 168f. No chance, no timers for the player, nothing leaves the page. */
(function(){
"use strict";
if(window.HZ168fok)return;

/* 1  Wild fights on a fresh save: fx166b keeps a new player's wild fight to chapter 0 (Primeros pasos) or items already studied, but
      fx126c's foes then add two theme questions of their own (Murciélago Mañana: past tense, La Duda: ser / estar, Excusa: present,
      Falso Amigo / Tilde Perdida: their banks). Until 8 items are studied, the theme questions obey the same limit; when none fits,
      the foe fights without its theme (its theme note never promises questions that are not there). */
function seen168f(it){try{return !!it&&(it.ch===0||!!(st.seen&&st.seen[it.id])||!!(st.stars&&it.lid&&st.stars[it.lid]))}catch(_){return true}}
function fresh168f(){try{return ITEMS.filter(it=>(st.seen&&st.seen[it.id])||(st.stars&&st.stars[it.lid])).length<8}catch(_){return false}}
window.HZtheme168f=function(extra){try{if(!Array.isArray(extra)||!fresh168f())return extra;return extra.filter(seen168f)}catch(_){return extra}};

window.HZ168fok=1;
})();
