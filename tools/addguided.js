const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
if(!s.includes('Guided route, thinking tracks')){const add=fs.readFileSync(dir+'guided_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k);fs.writeFileSync(dir+'emp_rt.js',s)}
let e=fs.readFileSync(dir+'emp.js','utf8');
const hook="const STORIES=JSON.parse(fs.readFileSync(AD+'stories.json','utf8'));STORIES.forEach(x=>{if(fs.existsSync(AD+'clips/'+x.id+'.mp3'))addF(x.id+'.mp3')});\n";
if(!e.includes('STORIES=')){const k=e.indexOf("const js=fs.readFileSync('cur/emp_rt.js'");if(k<0)throw new Error('js anchor');e=e.slice(0,k)+hook+e.slice(k);
  e=e.replace(".replace('__VMINE__',()=>JSON.stringify(VMINE))",".replace('__VMINE__',()=>JSON.stringify(VMINE)).replace('__STORIES__',()=>JSON.stringify(STORIES))");
  if(!e.includes("'__STORIES__'"))throw new Error('stories replace not added');fs.writeFileSync(dir+'emp.js',e)}
console.log('ok');
