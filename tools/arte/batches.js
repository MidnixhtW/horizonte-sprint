const fs=require('fs');const L=JSON.parse(fs.readFileSync('data/arte186_lines.json','utf8'));
const cast={};for(const f of ['rec0','rec1'])for(const e of JSON.parse(fs.readFileSync(`audio/v184/${f}_manifest.json`,'utf8').replace(/^\uFEFF/,''))) (cast[e.speaker]=cast[e.speaker]||new Set()).add(e.voice);
const V=s=>s==='player'?'Mj3DqkaO7pGoLz6e6049':s==='Baye'?'XcXHoiygRdQvgfZ3z16a':s==='Emily'?'ZBwnRDv8bTJaHNXcXHiA':s==='Primo Camilo'?'MFczlrjgpEos5t8Rwlto':s==='Narrador'?'SsO7anq9lnFq4QW8bfch':(cast[s]?[...cast[s]].join('/'):'??');
const sp={};for(const x of L)sp[x.speaker]=V(x.speaker);console.log(sp);
const m=new Map();for(const x of L){const k=V(x.speaker)+'|'+x.text;if(!m.has(k))m.set(k,{ids:[],speakers:[],text:x.text,voice_id:V(x.speaker),priority:x.priority});const o=m.get(k);o.ids.push(x.id);if(!o.speakers.includes(x.speaker))o.speakers.push(x.speaker);o.priority=Math.min(o.priority,x.priority)}
const U=[...m.values()].sort((a,b)=>a.priority-b.priority);console.log('unique',U.length,U.reduce((a,x)=>a+x.text.length,0));
fs.mkdirSync('audio/v186',{recursive:true});const N=6,B=Array.from({length:N},()=>[]);U.forEach((x,i)=>{x.file='A186_'+String(i+1).padStart(3,'0')+'.mp3';B[i%N].push(x)});
B.forEach((b,i)=>{fs.writeFileSync(`audio/v186/batch${i}.json`,JSON.stringify(b,null,1));console.log(i,b.length)});