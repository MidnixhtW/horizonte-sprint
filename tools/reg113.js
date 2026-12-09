const fs=require('fs');const f='tools/e108_rt.js';let s=fs.readFileSync(f,'utf8');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('count '+n+' for '+a.slice(0,50));s=s.replace(a,b)};
rep('kiosco:()=>({who:"Vendedor de la playa",say:"¡Volviste, mi llave! ¿Otra vez dos arepas, con bastante ají?",en:"You\'re back, buddy! Two arepas again, with lots of hot sauce?"}),',
'kiosco:e=>e.aji113==="sin"?{who:"Vendedor de la playa",say:"¡Volviste, mi llave! ¿Otra vez dos arepas, sin ají?",en:"You\'re back, buddy! Two arepas again, no hot sauce?"}:e.aji113==="poco"?{who:"Vendedor de la playa",say:"¡Volviste, mi llave! ¿Otra vez dos arepas, con poquito ají?",en:"You\'re back, buddy! Two arepas again, with a little hot sauce?"}:{who:"Vendedor de la playa",say:"¡Volviste, mi llave! ¿Otra vez dos arepas?",en:"You\'re back, buddy! Two arepas again?"},');
rep('r.pick=k;r.ack=null;','r.pick=k;r.ack=null;try{if(r.key==="kiosco"&&r.i===1)S108().aji113=k===1?"sin":"poco"}catch(_){}');
fs.writeFileSync(f,s);
const NL={M113a:"¡Volviste, mi llave! ¿Otra vez dos arepas, con poquito ají?",M113b:"¡Volviste, mi llave! ¿Otra vez dos arepas, sin ají?",M113c:"¡Volviste, mi llave! ¿Otra vez dos arepas?"};
const L=JSON.parse(fs.readFileSync('tools/lines108.json','utf8')),S=JSON.parse(fs.readFileSync('tools/segs108.json','utf8'));
for(const n in NL){if(!s.includes(NL[n]))throw 'text '+n;const b=fs.readFileSync('audio/v108/'+n+'.mp3');let i=0;
 if(b.slice(0,3).toString()==='ID3'){i=10+(((b[6]&127)<<21)|((b[7]&127)<<14)|((b[8]&127)<<7)|(b[9]&127))}while(i<b.length&&!(b[i]===0xFF&&(b[i+1]&0xE0)===0xE0))i++;
 const br=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][(b[i+2]>>4)&15];const d=+(((b.length-i)*8)/(br*1000)).toFixed(2);
 L[n]=[NL[n]];S[n]=[[0,d]];console.log(n,b.length,d)}
fs.writeFileSync('tools/lines108.json',JSON.stringify(L,null,1));fs.writeFileSync('tools/segs108.json',JSON.stringify(S));
