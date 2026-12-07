// Make the comeback warm-up an offer (Yes / Not now) instead of starting on its own.
const fs=require('fs'),dir=__dirname+'/../cur/';
const NEW="  setTimeout(()=>{if(mode!==\"world\"||dlgOpen)return;dirOffer(\"Emily\",\"¡Volviste! ¿Calentamos con cinco palabras que se te estaban olvidando? (You're back! Warm up with five words you were losing?)\",[{k:\"warm\",t:\"🔥 Calentamiento: 5 palabras\",sub:\"About a minute, the words that faded most\",go:()=>startBattle({mode:\"train\",title:\"Calentamiento · Warm-up\",items:shuffle(items),requeue:true,atk:2,safe:true,hoyR:true})}],\"Words fade a little while you're away. One quick pass brings them back.\")},2500)}";
for(const f of ['director_rt.js','emp_rt.js']){let d=fs.readFileSync(dir+f,'utf8');
  const start='  setTimeout(()=>{if(mode!=="world"||dlgOpen)return;dialog([{who:"Emily",t:"¡Volviste!';const a=d.indexOf(start);
  if(a<0){if(d.includes('🔥 Calentamiento'))continue;throw new Error('anchor '+f)}
  const endTok='},2500)}';const b=d.indexOf(endTok,a)+endTok.length;d=d.slice(0,a)+NEW+d.slice(b);fs.writeFileSync(dir+f,d)}
console.log('warm offer ok');
