/* fx150safe (s138, Phase 0 "trust"): error net, save guard, old-save defaults, version line, restore row. Runs after fx147text.
   head  <script id="fx150head">  runs BEFORE the runtime reads the save:
     1 save guard: a save that does not parse (or is not an object) is kept as horizonteSprint1.bad (one older copy as .bad0), never overwritten here;
       one rolling daily backup horizonteSprint1.bak (+ .bakday), skipped while a damaged save is unresolved and never replacing a richer copy;
       a quota error on the main key frees our own copies (.bak .bad .bad0 .undo) and retries once, otherwise the game's own toast shows and we count it
     2 old saves: the game's loader is a shallow Object.assign, so getItem(KEY) hands it a copy whose nested objects are filled in (DEFAULTS below)
     3 error net: window error + unhandledrejection + the render loop's console.error("render"), counted in HZerr150, never swallowed (still reach the console)
   body  <script id="fx150rt">  (last script in the page):
     4 on an error: a blank/dead screen or stuck overlay is closed and the map returns (at most 3 times in 30 s), a Spanish-first toast with an English sub-line;
       when the screen looks alive but has no way out, B / MENU (the pad's Escape fallback) leave it for 2 minutes after the error
     5 Ajustes rows under Backup: «Versión 1.51» with the save size; a quiet note only when space runs low or errors were caught;
       when a copy exists, Recuperar copia (date and pesos; A asks, A on the same button confirms, No or B leaves)
     6 a save that was damaged at start offers its copy once, on a screen the pad reaches
   RELEASE is the one constant to bump each ship ('1.52' next; an old-style 's152' still shows as 1.52).
   Usage: node tools/fx150safe.js [page.html] */
const fs = require('fs');
const RELEASE = '1.53';
const VERSION = String(RELEASE).replace(/^s(\d)(\d\d)$/, '$1.$2');

/* nested defaults for old or partial saves: key -> object of defaults. Only fills what is missing (never overwrites). */
const DEFAULTS = {
  pos: { x: 17, y: 25, dir: 'up' },
  theme: { map: 'day', ui: 'night', own: ['th:day', 'ui:night'] },
  gear: { own: [], eq: { weapon: '', armor: '', charm: '' }, lv: {} },
  pets: { own: [], on: '', xp: {} },
  look: { skin: 3, uni: 'tee', hat: 'none', own: ['tee', 'bluetee', 'ocp', 'patrol', 'none'], civ: 1 },
  mods: { own: [], off: [] },
  relics: { own: [], on: [], cand: {}, met: {} },
  gaunt: { best: 0, bestStreak: 0, runs: 0, redeemed: 0, big: false },
  pass: { xp: 0, claimed: 0 },
  sjt: { done: 0, right: 0 }, seq: { done: 0, right: 0 }, best: { light: 0, rush: 0 },
  streak: { last: '', n: 0 }
};

const HEAD = String.raw`(function(){
if(window.HZsave150)return;
var K="horizonteSprint1",LS=null;try{LS=window.localStorage}catch(e){}
var L=window.HZerr150={n:0,busy:0,last:[],seen:{},nseen:0,on:null,armedAt:0};
var S=window.HZsave150={key:K,release:"__REL__",bad:0,fixed:0,quota:0,lost:0,freed:0,hold:null};
var DEF=__DEF__;
function isObj(o){return !!o&&typeof o==="object"&&!Array.isArray(o)}
function xpOf(r){try{var o=JSON.parse(r);return isObj(o)?(+o.xp||0):-1}catch(e){return -1}}
function fill(o,d){var ch=0;for(var k in d){var v=d[k];if(isObj(v)){if(!isObj(o[k])){o[k]=JSON.parse(JSON.stringify(v));ch=1}else if(fill(o[k],v))ch=1}else if(o[k]===undefined||o[k]===null){o[k]=Array.isArray(v)?v.slice():v;ch=1}}return ch}
S.norm=function(o){var ch=0;try{if(fill(o,DEF))ch=1}catch(e){}return ch};
var gi=Storage.prototype.getItem,si=Storage.prototype.setItem,ri=Storage.prototype.removeItem;
function day(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
try{if(LS){
  var raw=gi.call(LS,K);
  if(raw!=null){
    var o=null;try{o=JSON.parse(raw)}catch(e){o=null}
    if(!isObj(o)){
      S.bad=1;
      try{var b=gi.call(LS,K+".bad");if(b!==raw){if(b!=null)si.call(LS,K+".bad0",b);si.call(LS,K+".bad",raw)}si.call(LS,K+".badflag","1")}catch(e){}
    }else{
      try{var t=day();if(gi.call(LS,K+".bakday")!==t&&gi.call(LS,K+".badflag")==null){
        var bk=gi.call(LS,K+".bak");
        if(bk==null||xpOf(raw)>=xpOf(bk)){si.call(LS,K+".bak",raw);si.call(LS,K+".bakday",t)}}}catch(e){S.bakFail=1;try{ri.call(LS,K+".bak")}catch(_){}}
    }
  }
}}catch(e){}
/* the game reads KEY once; hand it a copy with the nested defaults in. The stored text is not touched. */
Storage.prototype.getItem=function(k){var v=gi.apply(this,arguments);
  if(k===K&&v!=null&&this===LS&&!S.noNorm){try{var o=JSON.parse(v);if(isObj(o)&&S.norm(o)){S.fixed++;return JSON.stringify(o)}}catch(e){}}
  return v};
Storage.prototype.setItem=function(k,v){
  if(k===K&&this===LS&&S.hold!=null)v=S.hold;
  try{return si.call(this,k,v)}catch(e){
    if(k===K&&this===LS){S.quota++;
      try{["bak","bad","bad0","undo"].forEach(function(x){ri.call(LS,K+"."+x)});S.freed++;return si.call(this,k,v)}catch(e2){S.lost++;try{window.HZerr150.note("quota","save did not fit: "+e2.message)}catch(_){}throw e2}}
    throw e}};
function note(kind,m){if(L.busy)return;L.busy=1;try{L.n++;L.last.push(new Date().toISOString().slice(11,19)+" "+kind+" "+String(m).slice(0,140));if(L.last.length>8)L.last.shift();if(typeof L.on==="function")L.on(kind,String(m))}catch(e){}L.busy=0}
L.note=note;
addEventListener("error",function(e){var m=e&&e.message||"error";if(/ResizeObserver loop/.test(m))return;note("error",m+(e.lineno?" @"+e.lineno:""))});
addEventListener("unhandledrejection",function(e){var r=e&&e.reason;note("promise",(r&&r.message)||r)});
var ce=console.error;
console.error=function(){try{if(arguments[0]==="render"){var m=String(arguments[1]&&arguments[1].message||arguments[1]).slice(0,100);if(!L.seen[m]&&L.nseen<30){L.seen[m]=1;L.nseen++;note("render",m)}}}catch(e){}return ce.apply(console,arguments)};
})()`.replace('__REL__', VERSION).replace('__DEF__', JSON.stringify(DEFAULTS));

const RT = String.raw`(function(){
var D=document,S=window.HZsave150,L=window.HZerr150,K="horizonteSprint1";
if(!S||!L||window.HZ150)return;
var REL=S.release;
var gi=Storage.prototype.getItem,LS=localStorage;
var rec=[],lastQ=0,lastToast=0,nToast=0,chk=0,offered=0;
/* ---- toast: Spanish first, English sub-line (the page's .toast box, two lines) ---- */
function toast2(es,en){try{var t=D.createElement("div");t.className="toast";t.setAttribute("role","status");
  t.innerHTML='<div style="font-size:15px;font-weight:700">'+es+'</div><div style="font-size:13px;font-weight:400;opacity:.85">'+en+'</div>';
  D.body.appendChild(t);setTimeout(function(){t.remove()},4200)}catch(e){}}
var T1=["Algo falló y volviste al mapa.","Something broke; you are back on the map."],
    T2=["Algo falló. Presiona MENÚ para volver al mapa.","Something went wrong. Press MENU to go back to the map."],
    T3=["Algo falló en el mapa. Sigue jugando.","Something broke on the map. Keep playing."],
    T4=["Algo falló, pero sigues en el mapa.","Something broke, but you are still on the map."],
    T5=["No pude guardar tu partida. Respalda en Ajustes.","Could not save your game. Back it up in Ajustes, Backup."];
/* ---- recovery ---- */
function view(){return D.getElementById("view")}
function blank(){var v=view();if(!v||v.hidden)return false;
  var n=[].slice.call(v.querySelectorAll("button,[role=button],a[href],.opt,[tabindex]")).filter(function(e){return !e.disabled&&e.getClientRects().length});return !n.length}
function overlay(){try{return typeof B129!=="undefined"&&B129&&B129.ov?B129.ov:null}catch(e){return null}}
function stuck(){try{if(typeof mode==="undefined")return false;if(mode!=="world"&&blank())return true;if(overlay()&&mode!=="world")return false}catch(e){}return false}
function budget(){var n=Date.now();rec=rec.filter(function(t){return n-t<30000});return rec.length<3}
function go(){rec.push(Date.now());
  try{if(overlay()&&typeof closeOv==="function")closeOv(true)}catch(e){}
  try{toWorld()}catch(e){try{mode="world";view().hidden=true;D.getElementById("world").hidden=false}catch(_){}}}
function keep(kind,m){try{var e=st.err150;if(!e||typeof e!=="object")e=st.err150={n:0,last:[]};e.n=(e.n||0)+1;e.last=(e.last||[]).concat([new Date().toISOString().slice(0,10)+" "+kind+" "+m.slice(0,100)]).slice(-5)}catch(_){}}
L.on=function(kind,m){
  keep(kind,m);var did=0;
  try{if(kind!=="render"&&kind!=="quota"){if(stuck()&&budget()){go();did=1}else L.armedAt=Date.now()}}catch(e){}
  try{var n=Date.now();if(kind==="quota"){if(n-lastQ>30000){lastQ=n;lastToast=n;toast2(T5[0],T5[1])}}else{nToast++;if(n-lastToast>4000&&(nToast<=5||nToast%10===0)){lastToast=n;var T=kind==="render"?T3:did?T1:(typeof mode!=="undefined"&&mode==="world")?T4:T2;toast2(T[0],T[1])}}}catch(e){}
  if(!chk&&kind!=="render"&&kind!=="quota"){chk=setTimeout(function(){chk=0;try{if(mode==="world"&&!D.hidden&&performance.now()-(window.HZrlT||0)>1500&&budget())go()}catch(e){}},900)}
};
/* pad fallback: B and MENU send Escape when a screen has no Back button; after an error that leaves the screen */
D.addEventListener("keydown",function(e){try{if(e.key!=="Escape"||Date.now()-L.armedAt>120000)return;
  if(mode==="world"&&!overlay())return;
  var v=view();if(v&&!v.hidden&&v.querySelector("[data-back]"))return;
  L.armedAt=0;e.stopImmediatePropagation();e.preventDefault();go()}catch(_){}},true);
/* ---- restore ---- */
function bakInfo(){var b=gi.call(LS,K+".bak");if(b==null)return null;try{var o=JSON.parse(b);if(!o||typeof o!=="object"||Array.isArray(o))return null;return{xp:+o.xp||0,cash:(typeof o.cash==="number"&&isFinite(o.cash))?Math.round(o.cash):null,day:gi.call(LS,K+".bakday")||"",raw:b}}catch(e){return null}}
var MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
/* the copy's date and pesos: [Spanish, English], e.g. ["del 24 dic · $1200","from Dec 24 · $1200"] */
function whenOf(b){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(b.day||""),es="",en="";
  if(m&&+m[2]>=1&&+m[2]<=12){var y=+m[1]!==new Date().getFullYear();es="del "+(+m[3])+" "+MES[m[2]-1]+(y?" de "+m[1]:"");en="from "+MON[m[2]-1]+" "+(+m[3])+(y?", "+m[1]:"")}
  else{es="guardada";en="saved"}
  if(b.cash!=null){es+=" · $"+b.cash;en+=" · $"+b.cash}
  return [es,en]}
function restore(){var b=bakInfo();if(!b){toast2("No hay copia para recuperar.","There is no copy to restore.");return false}
  try{var cur=gi.call(LS,K);if(cur!=null)LS.setItem(K+".undo",cur)}catch(e){if(!S.bad){toast2("No cabe la copia. Nada cambió.","No room for the copy. Nothing changed.");return false}}
  try{S.hold=b.raw;LS.setItem(K,b.raw);LS.removeItem(K+".badflag")}catch(e){S.hold=null;toast2("No se pudo recuperar. Nada cambió.","Could not restore. Nothing changed.");return false}
  location.reload();return true}
window.HZ150={release:REL,restore:restore,bakInfo:bakInfo};
/* ---- Ajustes rows ---- */
function usedKB(){var n=0;try{for(var i=0;i<LS.length;i++){var k=LS.key(i);n+=k.length+(gi.call(LS,k)||"").length}}catch(e){}return Math.round(n/1024)}
function saveKB(){try{return Math.round(JSON.stringify(st).length/1024)}catch(e){return 0}}
var SUB='display:block;font-size:12.5px;font-weight:400;opacity:.8';
function rows(){try{var v=view();if(!v||v.hidden)return;var b=v.querySelector("#bkp");if(!b)return;var it=b.closest(".item");if(!it)return;
  var info=D.getElementById("v150row"),bk=bakInfo();
  var kb=saveKB(),used=usedKB(),ne=(st.err150&&+st.err150.n)||0,NOTE='<div class="small muted" style="font-size:13px">';
  var txt='<div><span>Versión '+REL+'</span>'+NOTE+kb+' KB guardados<span style="'+SUB+'">'+kb+' KB saved</span></div>'+
    (used>=4000?NOTE+'Poco espacio: '+used+' de unos 5000 KB<span style="'+SUB+'">Low on space: '+used+' of about 5000 KB</span></div>':'')+
    (ne>0?NOTE+'El juego se recuperó de '+ne+(ne===1?' fallo':' fallos')+'<span style="'+SUB+'">The game recovered from '+ne+(ne===1?' error':' errors')+'</span></div>':'')+'</div>';
  if(!info){it.insertAdjacentHTML("afterend",'<div class="item" id="v150row">'+txt+'</div>');info=D.getElementById("v150row")}
  var rr=D.getElementById("v150rest");
  if(bk&&!rr){info.insertAdjacentHTML("afterend",'<div class="item" id="v150rest"></div>');rr=D.getElementById("v150rest");draw(rr,0)}
  if(!bk&&rr)rr.remove()}catch(e){}}
function draw(rr,ask){var b=bakInfo();if(!b){rr.remove();return}
  var w=whenOf(b);
  if(!ask){rr.removeAttribute("data-ask");rr.innerHTML='<div><span>Recuperar copia</span><span style="'+SUB+'">Restore backup</span><div class="small muted" style="font-size:13px">Copia '+w[0]+'<span style="'+SUB+'">Copy '+w[1]+'</span></div></div><button class="btn sm" id="v150ask" type="button">Recuperar<span style="'+SUB+'">Restore</span></button>'}
  else{var b0=rr.querySelector("#v150ask");if(!b0)return;rr.setAttribute("data-ask","1");
    rr.firstChild.innerHTML='<span>¿Seguro? Se cambia tu partida por la copia.</span><span style="'+SUB+'">Sure? Your save is replaced by the copy. The current one is kept as an undo copy.</span>';
    b0.classList.add("gold");b0.innerHTML='Sí, recuperar<span style="'+SUB+'">Yes, restore</span>';
    b0.insertAdjacentHTML("afterend",'<button class="btn sm" id="v150no" type="button">No, dejar así<span style="'+SUB+'">No, leave it</span></button>')}}
D.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("#v150ask,#v150yes,#v150no,#v150fresh");if(!t)return;e.preventDefault();e.stopImmediatePropagation();
  var rr=D.getElementById("v150rest");
  if(t.id==="v150ask"&&rr){if(rr.getAttribute("data-ask")==="1")restore();else draw(rr,1)}   /* same button, so the pad's ring stays on it: A asks, A again restores */
  else if(t.id==="v150no"&&rr)draw(rr,0);
  else if(t.id==="v150yes")restore();
  else if(t.id==="v150fresh"){try{LS.removeItem(K+".badflag")}catch(_){}try{toWorld()}catch(_){}}},true);
/* ---- damaged save: offer the copy once, on a screen the pad reaches ---- */
function offer(){if(offered)return;offered=1;
  var b=bakInfo(),f=null;try{f=gi.call(LS,K+".badflag")}catch(e){}
  if(!S.bad&&f==null)return;
  if(!b){toast2("Tu partida se dañó. Guardé una copia del archivo.","Your save was damaged. I kept a copy of the file.");return}
  try{openScreen(function(){var w=whenOf(b);
    view().innerHTML='<div class="stack"><div class="win stack"><h1 class="pix" style="font-size:18px">Tu partida se dañó</h1><div class="small" style="font-size:13px;opacity:.8">Your save was damaged</div>'+
      '<p style="font-size:15px">Guardé el archivo dañado y tengo una copia '+w[0]+'.</p><div style="font-size:13px;opacity:.8">I kept the damaged file and I have a copy '+w[1]+'.</div>'+
      '<button class="btn gold wide" id="v150yes" type="button">Recuperar la copia<span style="'+SUB+'">Restore the copy</span></button>'+
      '<button class="btn wide" id="v150fresh" type="button" data-back aria-label="Cerrar · Close: seguir con la partida nueva">Seguir con partida nueva<span style="'+SUB+'">Keep the new save</span></button></div></div>';
    try{wireBack()}catch(e){}})}catch(e){}}
function boot(n){try{if(n>=2&&typeof openScreen==="function"&&typeof mode!=="undefined"&&!dlgOpen&&(S.bad||gi.call(LS,K+".badflag")!=null)){offer();return}}catch(e){}
  if(n<30)setTimeout(function(){boot(n+1)},500)}
/* ---- start-up: boot errors are counted into the save; rows follow the screen ---- */
(function(){var n=L.n;try{if(n){var e=st.err150;if(!e||typeof e!=="object")e=st.err150={n:0,last:[]};e.n=(e.n||0)+n;e.last=(e.last||[]).concat(L.last.slice(-3)).slice(-5)}}catch(x){}})();
var q=0;try{new MutationObserver(function(){if(!q)q=setTimeout(function(){q=0;rows()},120)}).observe(D.body,{childList:true,subtree:true})}catch(e){}
if(S.bad||gi.call(LS,K+".badflag")!=null)boot(0);
rows();
})()`;

const once = (s, a, what) => { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; if (n !== 1) throw new Error('fx150safe: anchor "' + what + '" found ' + n + ' times, expected 1'); };

function patch(s) {
  if (s.includes('<script id="fx150head">') || s.includes('<script id="fx150rt">')) throw new Error('fx150safe already applied');
  if (!s.includes('<meta name="fx147text"')) { /* the text step leaves a meta tag in some builds; only the fx147ui one is certain */ }
  if (!s.includes('<style id="fx147ui">') || !s.includes('<script id="fx147ui-rt">')) throw new Error('fx150safe: run after fx147ui / fx147text');
  once(s, '<head>', '<head>');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx150safe: no </body>');
  s = s.slice(0, i) + '<script id="fx150rt">' + RT + '</script>\n' + s.slice(i);
  s = s.replace('<head>', () => '<head><script id="fx150head">' + HEAD + '</script><meta name="fx150safe" content="applied">');
  /* Dre s141: family scenes gave +4/+8 Confianza on EVERY replay (no daily cap), and Confianza milestones pay cash, so one lunch replayed
     maxed trust to 100 and farmed ~2,000 coins on Day 1. Now each family scene counts once per day; replays stay free practice. */
  const TA = 'gainTrust(r===n?8:4);return m';
  if (s.length > 1e7 || s.includes(TA)) once(s, TA, 'family scene trust');   /* small test fixtures don't carry the base game */
  if (s.includes(TA)) s = s.replace(TA, () => '{const dd=new Date().toDateString();if(!st.trustScn||st.trustScn.d!==dd)st.trustScn={d:dd,k:{}};if(!st.trustScn.k[k]){st.trustScn.k[k]=1;gainTrust(r===n?8:4)}}return m');
  return s;
}
module.exports = { patch, RELEASE, VERSION, HEAD, RT, DEFAULTS };
if (require.main === module) { const F = process.argv[2] || 'cur/emp.html'; fs.writeFileSync(F, patch(fs.readFileSync(F, 'utf8'))); console.log('fx150safe applied (' + VERSION + ')'); }
