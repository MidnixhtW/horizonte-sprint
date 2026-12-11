/* Radio Familia for the phone: joins the recorded family lines into one MP3 per week, Pimsleur style.
   Each line: the line, a pause to answer out loud, the line again, a short gap.
   No encoder needed. All clips are MPEG-1 Layer III, 128 kbps, 44.1 kHz, mono (header fffb90c0).
   Silence is made from valid frames whose side info and main data are all zero, which decode as silence.
   Usage: node tools/radio124.js <outDir> */
const fs=require('fs'),path=require('path');
const out=process.argv[2]||'out/radio124';fs.mkdirSync(out,{recursive:true});
const M=JSON.parse(fs.readFileSync('data/v124_manifest.json','utf8')).entries;
const HDR=Buffer.from('fffb90c0','hex'),FRAME=417,FMS=1152/44100*1000;
const silence=ms=>{const n=Math.round(ms/FMS),one=Buffer.alloc(FRAME);HDR.copy(one,0);return Buffer.concat(Array(n).fill(one))};
const frames=file=>{const b=fs.readFileSync(file);let i=0;if(b.slice(0,3).toString()==='ID3')i=10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|(b[9]&127));
  while(i<b.length&&!(b[i]===0xFF&&(b[i+1]&0xE0)===0xE0))i++;const h=b.slice(i,i+4).toString('hex');
  if(!/^fffb90[c-f]/.test(h)&&!/^fffb92[c-f]/.test(h))throw new Error(file+': unexpected format '+h);return b.slice(i)};
const WEEK={1:'Semana 1 - Oído y yo',2:'Semana 2 - Devuelve la pregunta',3:'Semana 3 - Ayer y mañana',4:'Semana 4 - Italia'};
const items=Object.entries(M).map(([t,e])=>({t,...e})).sort((a,b)=>a.day-b.day||a.file.localeCompare(b.file));
const all=[];const lists={};
for(const w of [1,2,3,4]){const L=items.filter(x=>x.week===w);if(!L.length)continue;const parts=[silence(1000)];
  for(const x of L){const a=frames(path.join('audio/v124',x.file));parts.push(a,silence(4000),a,silence(1800))}
  const buf=Buffer.concat(parts),name=WEEK[w]+'.mp3';fs.writeFileSync(path.join(out,name),buf);all.push(buf);
  lists[name]=L.map(x=>'Día '+x.day+' · '+x.voice_name+': '+x.t);
  console.log(name,L.length,'lines',(buf.length/16000/60).toFixed(1),'min')}
fs.writeFileSync(path.join(out,'Todo - Radio Familia.mp3'),Buffer.concat(all));
fs.writeFileSync(path.join(out,'Letras - lines.txt'),'Radio Familia: escucha, responde en voz alta en la pausa, y escucha otra vez.\nListen, answer out loud in the pause, then hear it again.\n\n'+Object.entries(lists).map(([k,v])=>k+'\n'+v.join('\n')).join('\n\n')+'\n');
console.log('ok',out);
