/* Dominó prize games (3 a day, a loss costs nothing), English sub-lines for Baye's taunts, and the Doblaje empty-state button
   that opens the first neighbourhood scene not played yet. Unique names end in 160c. */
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
  return '<button class="btn gold wide" id="dj160c" onclick="HZdjGo160c()">Vamos: '+esc160c(n.t)+'<span class="small muted en154" style="display:block">Off to '+esc160c(n.t)+'; its lines go to the booth</span></button>'};
window.HZdjGo160c=function(){var n=next160c();if(!n)return false;try{return HZenc108(n.k)}catch(e){return false}};
})();
