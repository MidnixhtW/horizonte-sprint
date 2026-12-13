/* fx152play (s152, Phase 2 plan items 2.6 and 2.7 + a pad bug). A late step: runs after fx150safe.
   2.6 Las Tierras order: the baked rk72 (tools/../cur/tierras68_rt.js line 133) ranked due 0, unseen 1, seen 2. Now: due 0, unseen lines whose words are
       >= 70% known 1, the other unseen lines 2 (closest to known first), seen 3. «Known» = the words of the phrases La Campaña has met
       (HZcampana124.words() returns an ARRAY OF SPANISH PHRASES, not an object keyed by word; this step tokenizes them). window.HZwk152(line) = known share 0..1.
   2.7 English: one 4-value row (Siempre / Auto / Al mantener Y / Nunca) replaces the «Ayuda en inglés» row and the 3-button «Inglés · English» row.
         Siempre = hz_en72 siempre + prog.en on; Auto = siempre + auto; Al mantener Y = mantener + off; Nunca = nunca + off. Saved values keep their meaning.
       HP: st.hp is clamped to maxHP() before updHud / renderBattle / renderMenu draw (the boot clamp ran once). The «Vida máx. 27 ▶ 30» toast already exists (s133).
       Scene money: the scene result line says «+12 COP» (HUD and shops keep $).
       Pad: option chips show the face-button glyph (A B X Y, or ✕ ○ □ △ on a PlayStation pad) in place of the digit while body[data-input=pad]; Tierras intro says LB.
       Director: no 🎙 row and no say-aloud counter exist any more (verified); nothing changed.
   Bug: the D-pad stalled at «Otro» (tipNext) on the long Status screen. Closed <details> content keeps a layout box (content-visibility:hidden), so the pad runtime's vis()
       counted controls inside closed sections as visible, focused one it could not focus, and never scrolled. vis() now ignores controls inside a closed <details>
       (a closed section's own <summary> still counts).
   Usage: node tools/fx152play.js [page.html] */
const fs = require('fs'), path = require('path');
const MARK = 'name="fx152play"';

const ANCHORS = {
  rk72: 'const rk72=v=>due72(v)?0:SEEN68.has(v)?2:1;',
  vis: 'const vis = el => { if (!el || !document.contains(el)) return false;',
  cop: 'dc>0?"+$"+dc:""',
  lb: 'A B X Y para responder, L1 para oír otra vez.'
};
const NEW = {
  rk72: 'const rk72=v=>due72(v)?0:SEEN68.has(v)?3:(window.HZwk152?(w=>w>=.7?1:2+(1-w)*.9)(HZwk152(v)):2);',
  vis: 'const vis = el => { if (!el || !document.contains(el)) return false; for (let d = el.closest && el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) if (!d.open && !(el.tagName === "SUMMARY" && el.parentElement === d)) return false;',
  cop: 'dc>0?"+"+dc+" COP":""',
  lb: 'A B X Y para responder, LB para oír otra vez.'
};

const CSS = String.raw`
html body[data-input=pad]:not(#a152):not(#b152):not(#c152) button.opt>span.k[data-n126],html body[data-input=pad]:not(#a152):not(#b152):not(#c152) button.hzi-opt>.chip[data-n126]{font-size:0!important}
body[data-input=pad] button.opt>.k[data-n126]::after,body[data-input=pad] button.hzi-opt>.chip[data-n126]::after{font-size:13px;font-weight:800;line-height:1}
body[data-input=pad] button[data-n126="1"]>.k::after,body[data-input=pad] button[data-n126="1"]>.chip::after{content:"A"}
body[data-input=pad] button[data-n126="2"]>.k::after,body[data-input=pad] button[data-n126="2"]>.chip::after{content:"B"}
body[data-input=pad] button[data-n126="3"]>.k::after,body[data-input=pad] button[data-n126="3"]>.chip::after{content:"X"}
body[data-input=pad] button[data-n126="4"]>.k::after,body[data-input=pad] button[data-n126="4"]>.chip::after{content:"Y"}
body[data-input=pad][data-pad77=ps] button[data-n126="1"]>.k::after,body[data-input=pad][data-pad77=ps] button[data-n126="1"]>.chip::after{content:"✕"}
body[data-input=pad][data-pad77=ps] button[data-n126="2"]>.k::after,body[data-input=pad][data-pad77=ps] button[data-n126="2"]>.chip::after{content:"○"}
body[data-input=pad][data-pad77=ps] button[data-n126="3"]>.k::after,body[data-input=pad][data-pad77=ps] button[data-n126="3"]>.chip::after{content:"□"}
body[data-input=pad][data-pad77=ps] button[data-n126="4"]>.k::after,body[data-input=pad][data-pad77=ps] button[data-n126="4"]>.chip::after{content:"△"}
`;

const RT = String.raw`(function(){
if(window.HZfx152)return;
var K152={t:0,set:null,memo:{}};
function tok152(t){return String(t==null?"":t).toLowerCase().match(/[a-záéíóúüñ]+/g)||[]}
/* the words of every phrase La Campaña has met (words() = array of Spanish phrases) */
function known152(){var now=Date.now();if(K152.set&&now-K152.t<3000)return K152.set;var set=Object.create(null);
  try{var W=window.HZcampana124&&HZcampana124.words&&HZcampana124.words();(W||[]).forEach(function(p){tok152(p).forEach(function(w){set[w]=1})})}catch(e){}
  K152.set=set;K152.t=now;K152.memo={};return set}
function wk152(line){var S=known152(),m=K152.memo;if(m[line]!=null)return m[line];var T=tok152(line),n=0;if(!T.length)return m[line]=0;
  for(var i=0;i<T.length;i++)if(S[T[i]])n++;return m[line]=n/T.length}
window.HZwk152=wk152;

/* HP never above max in what is drawn */
function clamp152(){try{if(typeof st!=="undefined"&&typeof maxHP==="function"&&st&&st.hp>maxHP())st.hp=maxHP()}catch(e){}}
function wrap152(name){try{var f=window[name];if(typeof f!=="function"||f.__fx152)return;var g=function(){clamp152();return f.apply(this,arguments)};g.__fx152=1;window[name]=g}catch(e){}}
wrap152("updHud");wrap152("renderBattle");wrap152("renderMenu");

/* one English control */
var EK152="hz_en72";
function val152(){var m="siempre";try{m=localStorage.getItem(EK152)||"siempre"}catch(e){}
  if(m!=="siempre")return m;var p=(typeof st!=="undefined"&&st.prog&&st.prog.en)||"auto";return p==="auto"?"auto":p==="off"?"nunca":"siempre"}
function set152(k){
  var m=k==="auto"?"siempre":k;
  try{if(window.HZen72&&HZen72.set)HZen72.set(m);else localStorage.setItem(EK152,m)}catch(e){}
  try{st.prog=st.prog||{};st.prog.en=k==="siempre"?"on":k==="auto"?"auto":"off";if(typeof save==="function")save();if(typeof tagEnglish==="function")tagEnglish()}catch(e){}
  merge152()}
var OPT152=[["siempre","Siempre"],["auto","Auto"],["mantener","Al mantener Y"],["nunca","Nunca"]];
function merge152(){try{var v=document.getElementById("view");if(!v)return;var r=v.querySelector("#en72"),b=v.querySelector("#enBtn");
  if(b){var it=b.closest(".item");if(it)it.remove()}
  if(!r)return;var row=r.querySelector(".row");if(!row)return;
  var d=r.querySelector(".small.muted");var want="Siempre: se ve. Auto: se oculta cuando ya entiendes. Al mantener Y: solo mientras lo mantienes. Nunca: sin inglés. · Always shown, auto-fading, hold Y, or never.";
  if(d&&d.textContent!==want)d.textContent=want;
  var cur=val152();if(row.querySelector("[data-en152]")&&row.getAttribute("data-cur152")===cur)return;
  row.setAttribute("data-cur152",cur);
  row.innerHTML=OPT152.map(function(o){return '<button class="btn sm'+(cur===o[0]?" on72":"")+'" data-en152="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>'}).join("");
  row.querySelectorAll("[data-en152]").forEach(function(bt){bt.onclick=function(){set152(bt.getAttribute("data-en152"))}})}catch(e){}}
try{new MutationObserver(function(){merge152()}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true})}catch(e){}
window.HZfx152={wk:wk152,known:known152,val:val152,set:set152,merge:merge152,clamp:clamp152};
})();`;

function patch(html) {
  if (html.indexOf(MARK) >= 0) throw new Error('fx152play: already applied');
  if (html.indexOf('name="fx150safe"') < 0) throw new Error('fx152play: needs fx150safe applied first');
  for (const k in ANCHORS) { const n = html.split(ANCHORS[k]).length - 1; if (n !== 1) throw new Error('fx152play: anchor "' + k + '" found ' + n + ' times (need exactly 1)'); }
  try { new Function(RT) } catch (e) { throw new Error('fx152play: runtime does not parse: ' + e.message) }
  for (const k in ANCHORS) html = html.split(ANCHORS[k]).join(NEW[k]);
  const i = html.lastIndexOf('</body>'); if (i < 0) throw new Error('fx152play: no </body>');
  const add = '<meta ' + MARK + ' content="s152"><style id="fx152play">' + CSS + '</style><script id="fx152play-rt">' + RT + '</script>';
  return html.slice(0, i) + add + html.slice(i);
}
module.exports = { patch, ANCHORS, NEW, RT };
if (require.main === module) {
  const f = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
  const out = patch(fs.readFileSync(f, 'utf8')); fs.writeFileSync(f, out); console.log('fx152play applied to ' + f);
}
