/* Make a profiling copy of the build: a prelude script times every MutationObserver callback,
   setInterval callback and requestAnimationFrame callback, keyed by the first characters of its source. */
const fs = require('fs');
const out = process.argv[2];
let s = fs.readFileSync(__dirname + '/../cur/emp.html', 'utf8');
const pre = `<script>(function(){const P=window.__prof={};const rec=(k,ms)=>{const o=P[k]||(P[k]={n:0,ms:0,max:0});o.n++;o.ms+=ms;if(ms>o.max)o.max=ms};
const key=(t,f)=>t+": "+String(f).replace(/\\s+/g," ").slice(0,110);
const MO=window.MutationObserver;window.MutationObserver=function(cb){const k=key("MO",cb);return new MO(function(){const t=performance.now();try{return cb.apply(this,arguments)}finally{rec(k,performance.now()-t)}})};
const SI=window.setInterval;window.setInterval=function(f,ms){if(typeof f!=="function")return SI.apply(this,arguments);const k=key("SI"+ms,f);return SI.call(window,function(){const t=performance.now();try{return f.apply(this,arguments)}finally{rec(k,performance.now()-t)}},ms)};
const RAF=window.requestAnimationFrame;window.requestAnimationFrame=function(f){const k=key("RAF",f);return RAF.call(window,function(ts){const t=performance.now();try{return f(ts)}finally{rec(k,performance.now()-t)}})};
window.__profTop=(n)=>Object.entries(P).sort((a,b)=>b[1].ms-a[1].ms).slice(0,n||15).map(([k,o])=>o.ms.toFixed(0)+"ms n="+o.n+" max="+o.max.toFixed(1)+" | "+k);
window.__profReset=()=>{for(const k in P)delete P[k]};})();</script>`;
s = s.replace('<head>', '<head>' + pre);
fs.writeFileSync(out, s); console.log('wrote', out);
