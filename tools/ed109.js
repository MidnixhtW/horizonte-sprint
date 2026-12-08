const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');
const rep=(a,b)=>{if(s.split(a).length!==2)throw new Error('miss '+a.slice(0,60));s=s.replace(a,b)};
rep(`  if(r.key==="kiosco"){gainXP(30);gainCash(30)}
  else if(r.key==="casa"){gainXP(30);if(first)gainTrust(E.trust||10)}
  else gainXP(20);
  if(E.bag&&!e.bag.includes(E.bag))e.bag.push(E.bag);
  if(r.key==="casa"){const i=e.bag.indexOf("Arepas de huevo ×2");if(i>=0)e.bag.splice(i,1)}`,
`  gainXP(E.xp||20);if(E.cash)gainCash(E.cash);if(first&&E.trust)gainTrust(E.trust);
  if(E.bag&&!e.bag.includes(E.bag))e.bag.push(E.bag);
  if(E.use){const i=e.bag.indexOf(E.use);if(i>=0)e.bag.splice(i,1)}`);
rep('${r.key==="casa"&&E.trust?','${E.trust&&r.first?');
rep('const first=!e.done[r.key];','const first=!e.done[r.key];r.first=first;');
rep(`{const prev108=startScene;startScene=function(key){if(key==="lt_kiosco"&&!window.HZold108)return open108("kiosco");return prev108.apply(this,arguments)};
 if(window.startScene!==startScene){const pw108=window.startScene;window.startScene=function(key){if(key==="lt_kiosco"&&!window.HZold108)return open108("kiosco");return pw108.apply(this,arguments)}}}`,
`const SC108={};Object.keys(D108.enc).forEach(k=>{if(D108.enc[k].scene)SC108[D108.enc[k].scene]=k});
{const prev108=startScene;startScene=function(key){if(SC108[key]&&!window.HZold108)return open108(SC108[key]);return prev108.apply(this,arguments)};
 if(window.startScene!==startScene){const pw108=window.startScene;window.startScene=function(key){if(SC108[key]&&!window.HZold108)return open108(SC108[key]);return pw108.apply(this,arguments)}}}`);
fs.writeFileSync('tools/e108_rt.js',s);console.log('ok');
