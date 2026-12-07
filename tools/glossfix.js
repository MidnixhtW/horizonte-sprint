/* Costeño rewrites (section 19) changed the line, so the English lookup found nothing. Remember each rewrite's original
   and look the English up with it (section 40). */
const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const a="    .replace(W(\"verdad\"),\"verdá\").replace(W(\"Verdad\"),\"Verdá\").replace(W(\"todo\"),\"to'o\").replace(/([A-Za-zñáéíóú]{3,})ado(?![A-Za-zñáéíóú])/g,\"$1ao\")}\n  return s}";
const b="    .replace(W(\"verdad\"),\"verdá\").replace(W(\"Verdad\"),\"Verdá\").replace(W(\"todo\"),\"to'o\").replace(/([A-Za-zñáéíóú]{3,})ado(?![A-Za-zñáéíóú])/g,\"$1ao\")}\n  if(s!==t){const M=window.HZcostOrig||(window.HZcostOrig={});M[s.trim()]=t.trim()}return s}";
if(!s.includes(b)){if(s.split(a).length!==2)throw new Error('costeno anchor '+(s.split(a).length-1));s=s.replace(a,()=>b)}
const add=`/* ---------- 40. English for costeño lines ----------
   When a line was rewritten the costeño way, the English help is looked up with the standard Spanish it came from. */
try{if(window.HZGL&&!HZGL._cost){const _ln=HZGL.line;HZGL.line=function(t){const r=_ln.apply(this,arguments);if(r||!t)return r;const o=window.HZcostOrig&&HZcostOrig[String(t).trim()];return o?_ln.call(this,o):r};HZGL._cost=1}}catch(e){console.warn(e)}
`;
if(!s.includes('40. English for costeño lines')){const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(dir+'emp_rt.js',s);console.log('ok');
