const fs=require('fs');let t=fs.readFileSync('tools/smoke72.js','utf8');
const r=(a,b)=>{if(t.split(a).length!==2)throw new Error('count '+a);t=t.replace(a,b)};
r("Chakra Petch is the body font,","Trebuchet MS is the body font (the user's s107 style),");
r("check('Chakra Petch body font', /Chakra/i.test(R.font)","check('Trebuchet MS body font', /Trebuchet/i.test(R.font)");
fs.writeFileSync('tools/smoke72.js',t);console.log('ok',/escapó/.test(t));
