const fs=require('fs');
const NL={M112a:"¡Volviste, mi llave! ¿Otra vez dos arepas, con bastante ají?",M112b:"¡Mis clientes! ¿Dos limonadas de coco, como la otra vez?",M112c:"¡Mi llave! ¿Otra vez pa' las islas?",
M112d:"Mijo, todo el barrio me pregunta por la mochila. ¡Qué regalo tan lindo!",M112e:"Mijo, el jugo de mango de anoche quedó buenísimo.",M112f:"¡Volviste! Aquí siempre hay un plato para ti.",
M112g:"¡Ay, volvió mi amor! ¿Le gustaron los mangos a la señora?",M112h:"¡Usted otra vez! ¿A la señora le gustó la mochila?",
F112a:"¡Mira, una concha! Qué linda.",F112b:"¡Una moneda de mil! Guárdala, mi amor.",F112c:"Una postal vieja de Cartagena. ¡Para el álbum!",F112d:"¡Una flor de cayena! A mi mamá le encantan.",F112e:"Una pluma de pelícano. ¡Qué grande!"};
const L=JSON.parse(fs.readFileSync('tools/lines108.json','utf8')),S=JSON.parse(fs.readFileSync('tools/segs108.json','utf8'));
const rt=fs.readFileSync('tools/e108_rt.js','utf8');
for(const n in NL){if(!rt.includes(NL[n]))throw 'text mismatch '+n;const b=fs.readFileSync('audio/v108/'+n+'.mp3');if(b.length<5000)throw 'bad '+n;let i=0;
 if(b.slice(0,3).toString()==='ID3'){i=10+(((b[6]&127)<<21)|((b[7]&127)<<14)|((b[8]&127)<<7)|(b[9]&127))}while(i<b.length&&!(b[i]===0xFF&&(b[i+1]&0xE0)===0xE0))i++;
 const br=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][(b[i+2]>>4)&15];const d=+(((b.length-i)*8)/(br*1000)).toFixed(2);
 L[n]=[NL[n]];S[n]=[[0,d]];console.log(n,b.length,d)}
fs.writeFileSync('tools/lines108.json',JSON.stringify(L,null,1));fs.writeFileSync('tools/segs108.json',JSON.stringify(S));
