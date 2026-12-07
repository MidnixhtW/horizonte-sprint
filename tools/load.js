const fs=require('fs'),vm=require('vm');
module.exports=function(dir){const x={};vm.createContext(x);
const c=fs.readFileSync(dir+'/script0.js','utf8')+'\n'+fs.readFileSync(dir+'/script1.js','utf8');
vm.runInContext(c.replace(/\bconst\s+([A-Za-z_]+)\s*=/g,'var $1='),x);return x;}
