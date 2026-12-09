const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const show=(p,n=1,a=60,b=360)=>{let re=new RegExp(p,'g'),m,k=0;while((m=re.exec(s))&&k<n){k++;console.log('=== '+p+'\n'+s.slice(Math.max(0,m.index-a),m.index+b).replace(/data:[^"')]{200,}/g,'DATA').replace(/\s+/g,' '))}};
show('cv.style.height=\\(tile\\*VH\\)',1,700,20);
show('VW=|const VH',2,20,120);
show('st.hp-=|st.hp=Math.max',4,120,120);
show('Math.random\\(\\)<\\.13',2,200,100);
show('encMin|stepsSince|repel',3,80,160);
