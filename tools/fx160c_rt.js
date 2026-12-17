/* fx160c runtime (s146, Dre agent C: later-day game, luck games, Doblaje, La gente).
   1. Dominó con Baye: Baye puts up the prize (no coin stake any more). HZdmLeft160c() = prize games left today (3 a day, like El chance
      and Raspa y gana), HZdmTake160c() uses one. A loss costs nothing. State st.c160c {dmDay, dmN}.
   2. HZdmEn160c: English sub-lines for Baye's ten taunts (wording checked by the costeño advisor, s146), so a zero-Spanish player
      understands the joke he is answering instead of guessing.
   3. Doblaje empty state: HZdjGoBtn160c() renders a button that opens the first neighbourhood scene not played yet (HZenc108), so a
      fresh save is no longer a dead end. HZdjGo160c() is its action.
   No random calls. Unique names end in 160c. */
(function(){
if(window.HZfx160c)return;window.HZfx160c=1;
function day160c(){try{return today()}catch(e){return new Date().toISOString().slice(0,10)}}
function S160c(){try{if(typeof st==="undefined")return null;return st.c160c=st.c160c||{}}catch(e){return null}}
var DM_MAX160c=3;
window.HZdmLeft160c=function(){var s=S160c();if(!s)return 0;if(s.dmDay!==day160c())return DM_MAX160c;return Math.max(0,DM_MAX160c-(s.dmN|0))};
window.HZdmTake160c=function(){var s=S160c();if(!s)return false;var d=day160c();if(s.dmDay!==d){s.dmDay=d;s.dmN=0}if((s.dmN|0)>=DM_MAX160c)return false;s.dmN=(s.dmN|0)+1;try{save()}catch(e){}return true};
window.HZdmEn160c={
 "Mijo, hoy te voy a dejar sin fichas.":"Son, today I'm going to clean you out.",
 "Ese doble seis es mío, ¿oíste?":"That double six is mine, you hear?",
 "Juegas más lento que una tortuga en Bocagrande.":"You play slower than a turtle in Bocagrande.",
 "¿Vas a jugar o vas a mirar las fichas?":"Are you going to play or just stare at the tiles?",
 "Con esa cara de susto, ya perdiste.":"With that scared face, you've already lost.",
 "Ajá, ¿y esa jugada quién te la enseñó?":"Well, well… and who taught you that move?",
 "Dime la verdad, ¿tú sí sabes jugar dominó?":"Tell me the truth, do you even know how to play dominoes?",
 "Si pierdes, hoy te toca lavar los platos.":"If you lose, you're washing the dishes today.",
 "¡Capicúa! Mijo, cerré por los dos lados.":"Capicúa! Son, I went out on both ends.",
 "¡Se trancó! Nadie puede jugar, a contar puntos.":"It's blocked! Nobody can play, let's count points."};
var ORD160c=["kiosco","casa","bendicion","bazurto","bovedas","plaza","lancha"];
function next160c(){try{var D=window.HZd108&&HZd108(),S=window.HZs108&&HZs108(),done=(S&&S.done)||{};if(!D||!D.enc)return null;
  var ks=ORD160c.filter(function(k){return D.enc[k]}).concat(Object.keys(D.enc).filter(function(k){return ORD160c.indexOf(k)<0}));
  for(var i=0;i<ks.length;i++)if(!done[ks[i]])return {k:ks[i],t:D.enc[ks[i]].title||ks[i]};return null}catch(e){return null}}
function esc160c(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
window.HZdjGoBtn160c=function(){var n=next160c();if(!n||typeof window.HZenc108!=="function")return "";
  return '<button class="btn gold wide" id="dj160c" onclick="HZdjGo160c()">🎬 Vamos: '+esc160c(n.t)+'<span class="small muted en154" style="display:block">Let\'s go: '+esc160c(n.t)+' (its lines come to the booth)</span></button>'};
window.HZdjGo160c=function(){var n=next160c();if(!n)return false;try{return HZenc108(n.k)}catch(e){return false}};
})();
