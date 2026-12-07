const fs=require('fs'),vm=require('vm');
module.exports=function(){const x={console};vm.createContext(x);
let c=fs.readFileSync(__dirname+'/../chr/script7.js','utf8');
c=c.replace(/^(const|let) ([A-Za-z_$]+)\s*=/gm,'var $2=');
vm.runInContext(c,x);return x;}
