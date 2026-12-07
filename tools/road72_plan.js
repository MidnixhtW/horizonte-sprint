/* Plan the section 72 recordings: groups of up to 12 lines per voice, checked for duplicates. Writes audio/vgroups72.json (no segments yet). */
const fs=require('fs');const {V,BARK,PREC,RUM}=require('./road72_lines.js');
const keys=new Set(JSON.parse(fs.readFileSync(process.argv[2],'utf8')));
const by={};const add=(k,t)=>{(by[k]=by[k]||[]).push(t)};
Object.entries(BARK).forEach(([k,o])=>[...o.ok,...o.no].forEach(x=>add(k,x[0])));
PREC.forEach(p=>{add('P',p[1]);add(p[5],p[3])});RUM.forEach(r=>add(r[3],r[1]));
const all=Object.values(by).flat();const dup=all.filter((t,i)=>all.indexOf(t)!==i);const clash=all.filter(t=>keys.has(t));
console.log('lines',all.length,'chars',all.join('').length,'dups',dup,'clash with game',clash);
const G={};Object.entries(by).forEach(([k,L])=>{const n=Math.ceil(L.length/12),per=Math.ceil(L.length/n);for(let i=0;i<n;i++)G['V72_'+k+(i+1)]={v:V[k],who:k==='P'?'me':'npc72',lines:L.slice(i*per,(i+1)*per)}});
console.log(Object.entries(G).map(([g,o])=>g+':'+o.lines.length).join(' '));
if(!dup.length&&!clash.length)fs.writeFileSync('audio/vgroups72.json',JSON.stringify(G,null,1));
