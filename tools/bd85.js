/* bd85: blurred place backdrop behind menu, story, lesson and scene screens on wide screens.
   The current place's painted background (window.PIXART bg_*) is drawn once into a tiny canvas; the browser scales it
   up to fill the screen, which gives a soft blur for free (no CSS filter, so it stays cheap on the Deck).
   Low opacity and a flat dark wash keep the text panel readable. Hidden on the overworld, in fights
   (their arena already shows the place), in Las Tierras, and in the Retro art style. Place pick: words in the screen
   title, then the building you are in, then the last place shown. A call screen, or any screen naming Baye (only ever on a call),
   gets the neutral studio picture first, never the family home. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('bd85-applied')) throw new Error('bd85 already applied');
function rep(a, b) { const c = s.split(a).length - 1; if (c !== 1) throw new Error('bd85: expected 1 of ' + JSON.stringify(a.slice(0, 80)) + ', found ' + c); s = s.replace(a, b); }

const add = `<style id="bd85">
#bd85{position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;opacity:0;transition:opacity .5s ease-out;image-rendering:auto!important}
#bd85w{position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:0;transition:opacity .5s ease-out;
 background:rgba(9,10,13,.5)}
body.bd85 #bd85{opacity:.75}body.bd85 #bd85w{opacity:1}
@media (min-width:1000px){body.bd85 #view{background:rgba(18,13,11,.82);border-radius:10px;box-shadow:0 0 0 1px rgba(255,255,255,.05),0 12px 40px rgba(0,0,0,.45);padding-left:14px;padding-right:14px;padding-bottom:14px}}
@media (max-width:999px){#bd85,#bd85w{display:none}}
</style>
<script id="bd85js">(function(){
 if(!window.PIXART)return;
 var BY_B={bmt:"bg_classroom",heritage:"bg_plaza",hq:"bg_family",mpf:"bg_office",pme:"bg_classroom",fin:"bg_plaza",orderly:"bg_cafe",sq:"bg_studio",gym:"bg_church",eoc:"bg_office",desk:"bg_office",drill:"bg_classroom",studio:"bg_studio",brief:"bg_classroom",comm:"bg_exam",bunker:"bg_warehouse",chapel:"bg_church",hangar:"bg_warehouse",board:"bg_exam",spire:"bg_spire",clinic:"bg_clinic",lounge:"bg_family",lib:"bg_classroom",bx:"bg_plaza",motor:"bg_street"};
 var WORDS=[[/videollamada|video ?call|llamada|tel[eé]fono|celular|📱|📞|(^|[^a-záéíóúüñ])Baye(?![a-záéíóúüñ])/i,"bg_studio"],[/tinto|caf[eé]|carrito|desayuno|arepa|panader/i,"bg_cafe"],[/iglesia|misa|capilla|padre |oraci/i,"bg_church"],[/familia|casa|mam[aá]|Rina|Tachi|almuerzo|mesa|sobremesa/i,"bg_family"],
  [/taxi|calle|bus|buseta|moto/i,"bg_street"],[/cl[ií]nica|m[eé]dic|farmacia|doctor/i,"bg_clinic"],[/aeropuerto|vuelo|avi[oó]n|maleta/i,"bg_airport"],
  [/mercado|plaza|tienda|playa|Getseman|murallas|centro/i,"bg_plaza"],[/Spire|Torre|Aguja/i,"bg_spire"],[/examen|prueba/i,"bg_exam"],[/oficina|trabajo|jefe/i,"bg_office"],[/finca|cafetal|campo|monta/i,"bg_cafetal"]];
 var cv,wash,cur="",last="bg_plaza",cache={},q=0;
 function img(k){if(cache[k])return cache[k];var im=new Image();im.onload=function(){if(cur===k)draw(k)};im.src=PIXART[k];return cache[k]=im}
 function draw(k){var im=img(k);if(!im.complete||!im.naturalWidth)return;var g=cv.getContext("2d");g.imageSmoothingEnabled=true;
  var W=cv.width,H=cv.height,r=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;g.clearRect(0,0,W,H);g.drawImage(im,(W-w)/2,(H-h)*.55,w,h)}
 function pick(v){if(v.querySelector("#spx"))return"bg_spire";var t=((v.querySelector("h1")||v.querySelector(".lbl")||{}).textContent||"")+" "+((v.querySelector(".small")||{}).textContent||"").slice(0,160);
  for(var i=0;i<WORDS.length;i++)if(WORDS[i][0].test(t))return WORDS[i][1];
  try{if(typeof curB!=="undefined"&&curB&&BY_B[curB.id])return BY_B[curB.id]}catch(e){}return last}
 function upd(){q=0;var v=document.getElementById("view"),b=document.body;
  var on=!!(v&&b.classList.contains("hz-screen")&&b.classList.contains("hd")&&!v.querySelector(".arena")&&!document.getElementById("tz-root")&&v.childElementCount);
  if(on){var k=pick(v);if(!PIXART[k])k="bg_plaza";last=k;if(k!==cur){cur=k;draw(k)}}
  b.classList.toggle("bd85",on)}
 function soon(){if(!q)q=setTimeout(upd,40)}
 function init(){cv=document.createElement("canvas");cv.id="bd85";cv.width=48;cv.height=30;cv.setAttribute("aria-hidden","true");
  wash=document.createElement("div");wash.id="bd85w";wash.setAttribute("aria-hidden","true");document.body.prepend(wash);document.body.prepend(cv);
  var v=document.getElementById("view");if(v)new MutationObserver(soon).observe(v,{childList:true});
  new MutationObserver(soon).observe(document.body,{attributes:true,attributeFilter:["class"],childList:true});soon()}
 if(document.body)init();else addEventListener("DOMContentLoaded",init);
 window.HZbd85=function(){return{on:document.body.classList.contains("bd85"),k:cur}};
})();</script><meta name="hz-bd" content="bd85-applied">`;
rep('</body>', add + '</body>');
fs.writeFileSync(F, s);
console.log('bd85 ok');
