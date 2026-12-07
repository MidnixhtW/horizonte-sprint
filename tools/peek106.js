const fs=require('fs');const s=fs.readFileSync(process.argv[2]+'/cur/emp.html','utf8');
const i=s.indexOf('Object.assign(VMAP');console.log(JSON.stringify(s.slice(i-100,i+400)));
