const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const show=(p,n=1,a=60,b=360)=>{let re=new RegExp(p,'g'),m,k=0;while((m=re.exec(s))&&k<n){k++;console.log('=== '+p+' @'+m.index+'\n'+s.slice(Math.max(0,m.index-a),m.index+b).replace(/data:[^"')]{200,}/g,'DATA').replace(/\s+/g,' '))}};
show('window.HZnext\\s*=',3,0,500);
show('Un paso a la vez',2,400,200);
show('Próxima meta',2,300,300);
show('HZres',3,80,200);
