const fs=require('fs');const V='heUagVbSyc7SphaYWFT3';
for(const f of ['groups.json','vgroups.json','pgroups.json','ltgroups.json'].concat(fs.readdirSync('audio').filter(x=>/^ltgr.*json$/.test(x)))){let j;try{j=JSON.parse(fs.readFileSync('audio/'+f,'utf8'))}catch(e){continue}
 const ent=Array.isArray(j)?j.map((g,i)=>[i,g]):Object.entries(j);ent.forEach(([k,g])=>{if(g&&g.v===V){const ch=g.lines.join(' ').length;console.log(f,k,g.lines.length,'lines',ch,'chars | ',g.lines.slice(0,3).join(' / ').slice(0,200))}})}
