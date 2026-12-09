const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
console.log('MEM112 at',s.indexOf('MEM112'),'HZstep at',s.indexOf('HZstep=function'),'goal103 at',s.indexOf('function goal103'),'len',s.length);
let i=s.indexOf('function navTarget');console.log(s.slice(i,i+500));
i=s.indexOf('function wildEncounter');console.log(s.slice(i-1600,i-1000).replace(/\s+/g,' ').slice(0,10));
// count script tags around MEM112
const m=s.indexOf('MEM112');console.log('script open before:',s.lastIndexOf('<script',m),'close before:',s.lastIndexOf('</script>',m));
const h=s.indexOf('HZstep=function');console.log('HZstep script open:',s.lastIndexOf('<script',h),'close',s.lastIndexOf('</script>',h));
