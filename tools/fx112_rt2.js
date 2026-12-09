const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+' x '+a.slice(0,60));s=s.replace(a,b)};
rep('function goal112(){const e=S108();for(const[k,id]of ORD112){if(e.done[k])continue;const b=BUILD.find(x=>x.id===id);if(b&&bopen112(b)&&avail108(k))return{b,k}}return null}',
`function goal112(){const e=S108();for(const[k,id]of ORD112){if(e.done[k])continue;const b=BUILD.find(x=>x.id===id);if(b&&avail108(k))return{b,k}}return null}
const ENC112={};ORD112.forEach(([k,id])=>ENC112[id]=k);
function mapOK112(k){const g=goal112();return !!(S108().done[k]||g&&g.k===k)&&avail108(k)}
{const bo112=window.bOpen;if(typeof bo112==="function"){window.bOpen=b=>{if(b&&ENC112[b.id]&&mapOK112(ENC112[b.id]))return true;return bo112(b)};try{bOpen=window.bOpen}catch(_){}}}
setTimeout(()=>{const eb112=enterBuilding;enterBuilding=function(b){const k=b&&ENC112[b.id];if(k&&mapOK112(k)&&!window.HZold108)return open108(k);return eb112.apply(this,arguments)}},0);`);
fs.writeFileSync('tools/e108_rt.js',s);console.log('ok');
