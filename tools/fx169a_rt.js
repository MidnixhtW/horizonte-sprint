/* fx169a runtime (s169 overhaul, package a: visual system). See tools/fx169a.js.
   One shared scope: every top-level name ends in 169a. No chance, no timers for the player, nothing leaves the page.
   1  HZtok169a(name) reads a shared token (for canvas drawing in later packages: HZtok169a("gold") -> "#f0b429"); HZtok169a() returns all.
   2  Slate pass: about 180 older rules (fx101 wood, fx126c HUD chips, fx141-fx164 overlays, s129-s134 screens, pager, Tierras map) hard-code
      warm wood browns or flat navy fills. Once at load, and again for any <style> a screen adds later, every such colour in a stylesheet's
      background, border, shadow, outline, fill or stroke becomes the slate colour with the same lightness and alpha (hue 222).
      Lightness is kept, so contrast and the light/dark order of every surface stay as they were. Gold, green, red and other signal colours are
      out of range and untouched. Sheets from fx169* (this overhaul) are skipped; they use the tokens.
      HZslate169a = {rules, values, run()} reports what it changed. */
(function(){
"use strict";
if(window.HZ169aok)return;
const NAMES169a=["s0","s1","s2","s3","line","line2","gold","gold2","ink","ink2","ok","bad","glass","r","r2","ui","sh","hi","ring"];
window.HZtok169a=function(name){try{const cs=getComputedStyle(document.body||document.documentElement);
  if(name)return cs.getPropertyValue("--"+String(name).replace(/^--/,"")).trim();
  const o={};for(const n of NAMES169a)o[n]=cs.getPropertyValue("--"+n).trim();return o}catch(_){return name?"":{}}};

/* ---- 2 slate pass ---- */
const PROPS169a=["background-color","background-image","border-top-color","border-right-color","border-bottom-color","border-left-color","box-shadow","outline-color","fill","stroke","stop-color","text-shadow"];
function hsl169a(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;let h=0,s=0;
  if(M!==m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [h,s,l]}
function rgb169a(h,s,l){const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)))));return [f(0),f(8),f(4)]}
/* wood browns (hue 5-52, muted, dark) and the old flat navy fills (hue 212-242, dark) -> slate of the same lightness */
function slateOf169a(r,g,b,a){const [h,s,l]=hsl169a(r,g,b);
  const brown=h>=5&&h<=52&&s>=.15&&s<=.72&&l>=.03&&l<=.5, navy=h>=212&&h<=242&&s>=.35&&l>=.02&&l<=.2;
  if(!brown&&!navy)return null;const c=rgb169a(222,Math.min(.25,Math.max(.12,s*.6)),l);
  return a<1?"rgba("+c[0]+", "+c[1]+", "+c[2]+", "+a+")":"rgb("+c[0]+", "+c[1]+", "+c[2]+")"}
function hex169a(x){if(x.length<=4)x=x.replace(/[0-9a-f]/gi,c=>c+c);return [parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16),x.length===8?Math.round(parseInt(x.slice(6,8),16)/255*1000)/1000:1]}
function recolor169a(v){if(!v||v.indexOf("var(")>=0||v.indexOf("url(")>=0)return null;let ch=0;
  const out=v.replace(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,\/]+([\d.]+%?))?\s*\)|#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi,(m,r,g,b,a,hx)=>{
    let q;if(hx)q=hex169a(hx);else{let al=a===undefined?1:(String(a).endsWith("%")?parseFloat(a)/100:+a);q=[+r,+g,+b,al]}
    if(q[3]<.05)return m;const n=slateOf169a(q[0],q[1],q[2],q[3]);if(!n)return m;ch=1;return n});
  return ch?out:null}
const S169a={rules:0,values:0,sheets:0};
function walk169a(rules){for(const r of rules){
  if(r.cssRules&&r.cssRules.length&&!r.style){try{walk169a(r.cssRules)}catch(_){}continue}
  const st=r.style;if(!st)continue;let hit=0;
  for(const p of PROPS169a){const v=st.getPropertyValue(p);if(!v)continue;const n=recolor169a(v);if(n==null)continue;
    try{st.setProperty(p,n,st.getPropertyPriority(p));hit=1;S169a.values++}catch(_){}}
  if(hit)S169a.rules++}}
const seen169a=new WeakSet();
function sheet169a(ss){try{const o=ss.ownerNode;if(!o||seen169a.has(ss))return;if(o.id&&/^fx169/.test(o.id))return;if(o.tagName!=="STYLE")return;
  seen169a.add(ss);S169a.sheets++;walk169a(ss.cssRules)}catch(_){}}
function run169a(){for(const ss of document.styleSheets)sheet169a(ss);return S169a}
S169a.run=run169a;window.HZslate169a=S169a;
run169a();
/* screens that add their own <style> later get the same pass when it lands */
/* 3  XP stays hidden (one headline score: Parche rank + FP, plus +$): reward tables (the fight report's table.br and any like it) lose
      their «XP» row. The row is only hidden (class x169a), nothing about XP itself changes. */
let xpq169a=0;
function xp169a(){xpq169a=0;try{for(const td of document.querySelectorAll("table.br tr>td:first-child")){const tr=td.parentElement;
  if(!tr.classList.contains("x169a")&&/^\s*XP\s*$/i.test(td.textContent))tr.classList.add("x169a")}}catch(_){}}
window.HZxp169a=xp169a;
try{new MutationObserver(()=>{if(!xpq169a){xpq169a=1;requestAnimationFrame(xp169a)}}).observe(document.body,{childList:true,subtree:true})}catch(_){}
try{new MutationObserver(ms=>{let any=0;for(const m of ms)if(m.target&&m.target.tagName==="STYLE")any=1;else for(const n of m.addedNodes)if(n.tagName==="STYLE")any=1;if(any)run169a()})
  .observe(document.documentElement,{childList:true,subtree:true})}catch(_){}

window.HZ169aok=1;
})();
