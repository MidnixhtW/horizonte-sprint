const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+' x '+a.slice(0,60));s=s.replace(a,b)};
// memory on open
rep('R108={key,E:Object.assign({},D,{beats:bs}),i:0,','const mem=e.done[key]&&MEM112[key]?MEM112[key](e):null;if(mem)try{meet52(mem.say,D.title)}catch(_){}\n  R108={key,mem,E:Object.assign({},D,{beats:bs}),i:0,');
rep('if(b.say)setTimeout(()=>say108([b.say]),250)','setTimeout(()=>say108([r.i===0&&r.mem?r.mem.say:null,b.say]),250)');
rep('<p class="nar108 hz-nogl">${r.nh}</p>\n','${r.i===0&&r.phase==="q"&&r.mem?`<div class="mem112"><div class="lbl">${esc(r.mem.who)} 💬</div><div class="q108" lang="es">«${esc(r.mem.say)}»</div><div class="small muted hz-nogl">${esc(r.mem.en)}</div></div>`:""}<p class="nar108 hz-nogl">${r.nh}</p>\n');
// gift date
rep('e.gift[b.has]=1;','e.gift[b.has]=today();');
// libreta finds section
rep('   ${R108&&R108.phase==="end"?','   ${hall112()}\n   ${R108&&R108.phase==="end"?');
s=s.replace('document.head.insertAdjacentHTML("beforeend",`<style id="e108css">',fs.readFileSync('tools/m112_part.js','utf8')+'\ndocument.head.insertAdjacentHTML("beforeend",`<style id="e108css">.e108 .mem112{border-left:3px solid var(--gold);padding-left:8px}');
fs.writeFileSync('tools/e108_rt.js',s);console.log('rt ok');
