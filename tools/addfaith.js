const fs=require('fs'),dir=__dirname+'/../cur/';
let f=fs.readFileSync(dir+'faith2_rt.js','utf8');
f=f.replace('const RELICS={','const R=(who,say,en,ok,wrong,why)=>({who,say,en,ok,wrong,why});\nconst RELICS={');
f=f.split('today_?today_():new Date().toDateString()').join('new Date().toDateString()');
let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const a=s.indexOf('\n/* ---------- 7. Churches');if(a>=0)s=s.slice(0,s.lastIndexOf('})();'))&&s.slice(0,a)+'\n})();\n';
const k=s.lastIndexOf('})();');s=s.slice(0,k)+f+s.slice(k);
fs.writeFileSync(dir+'emp_rt.js',s);
let b=fs.readFileSync(dir+'emp.js','utf8');
if(!b.includes('ct_claver')){b=b.replace("const photo=",`rep('{id:"ct_kiosco"','{id:"ct_claver",n:"Iglesia de San Pedro Claver",x:80,y:17,w:7,h:4,door:"top",col:"#E8D5B0",roof:"#8B5A2B"},\\n {id:"ct_sanjorge",n:"Capilla ortodoxa San Jorge",x:78,y:38,w:7,h:4,door:"top",col:"#F1EAD8",roof:"#2E5E9E"},\\n {id:"ct_kiosco"');\nconst photo=`);fs.writeFileSync(dir+'emp.js',b)}
console.log('ok',s.includes('renderChurch'),b.includes('ct_sanjorge'));
