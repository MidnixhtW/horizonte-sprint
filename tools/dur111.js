const fs=require('fs');const out={};
for(const n of ['P111a','P111b','P111c','P111d','A111a','A111b','N111','B111']){const b=fs.readFileSync('audio/v108/'+n+'.mp3');let i=0;
 if(b.slice(0,3).toString()==='ID3'){const sz=((b[6]&127)<<21)|((b[7]&127)<<14)|((b[8]&127)<<7)|(b[9]&127);i=10+sz}
 while(i<b.length&&!(b[i]===0xFF&&(b[i+1]&0xE0)===0xE0))i++;
 const br=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][(b[i+2]>>4)&15],sr=[44100,48000,32000][(b[i+2]>>2)&3];
 out[n]=[0,+(((b.length-i)*8)/(br*1000)).toFixed(2)];console.log(n,br,sr,out[n][1])}
fs.writeFileSync('tools/segs111.json',JSON.stringify(out));
