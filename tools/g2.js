const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const i=s.indexOf('function renderMenu(){');console.log(s.slice(i,i+3500).replace(/data:[^"')]{200,}/g,'DATA'));
