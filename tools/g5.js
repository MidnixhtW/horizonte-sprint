const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const show=(p,a=0,b=900,max=4)=>{const re=new RegExp(p,'g');let m,n=0;while((m=re.exec(s))&&n<max){n++;console.log('=== '+p+' @'+m.index+'\n'+s.slice(m.index-a,m.index+b).replace(/data:[^"')]{200,}/g,'DATA'))}};
show('function clearNav',300,600,1);show('function setNav',0,700,2);
const i=s.indexOf('requestAnimationFrame(render);return}animT=t;');console.log('=== RENDER\n'+s.slice(i-300,i+5200).replace(/data:[^"')]{200,}/g,'DATA'));
