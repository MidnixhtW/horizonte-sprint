const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const show=(p,n=1,a=60,b=360)=>{let re=new RegExp(p,'g'),m,k=0;while((m=re.exec(s))&&k<n){k++;console.log('=== '+p+'\n'+s.slice(Math.max(0,m.index-a),m.index+b).replace(/data:[^"')]{200,}/g,'DATA').replace(/\s+/g,' '))}};
show('const FEEL67',1,0,700);
show('imageSmoothingEnabled',2,120,120);
show('function resize',2,0,500);
show('const T=',2,0,120);
show('function wildEncounter',1,0,400);
show('hitstop|HITSTOP',3,80,200);
show('shake',2,80,160);
