const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
let i=s.indexOf('function playSeq(');console.log(s.slice(i,i+400));
i=s.indexOf('/* play each new line as it appears on screen */');console.log(s.slice(i,i+700));
i=s.indexOf('window.HZplaySeq=playSeq;');console.log(s.slice(i+20,i+900));
i=s.indexOf('function playLine(');console.log(s.slice(i,i+300));
i=s.indexOf('function backBtn');console.log(i, s.slice(s.indexOf('backBtn=')-20,s.indexOf('backBtn=')+200));
