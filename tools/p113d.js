const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const show=(p,n=1,a=60,b=360)=>{let re=new RegExp(p,'g'),m,k=0;while((m=re.exec(s))&&k<n){k++;console.log('=== '+p+' @'+m.index+'\n'+s.slice(Math.max(0,m.index-a),m.index+b).replace(/data:[^"')]{200,}/g,'DATA'))}};
show('HZstep\\s*=',4,0,300);
show("Próxima meta",1,1200,10);
show('function setNav',1,0,500);
show('data-goal103',3,100,300);
