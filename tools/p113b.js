const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const show=(p,n=1,a=60,b=360)=>{let re=new RegExp(p,'g'),m,k=0;while((m=re.exec(s))&&k<n){k++;console.log('=== '+p+' @'+m.index+'\n'+s.slice(Math.max(0,m.index-a),m.index+b).replace(/data:[^"')]{200,}/g,'DATA'))}};
show('const d=Math.min\\(2,window.devicePixelRatio',1,700,1500);
show('function nextNode',2,0,700);
show("getElementById\\('obj72'\\)|getElementById\\(\"obj72\"\\)",3,100,400);
