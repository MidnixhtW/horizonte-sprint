const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const rep=(a,b)=>{if(s.includes(b))return;if(!s.includes(a))throw new Error('missing: '+a.slice(0,70));s=s.replace(a,b)};
/* re-level chapters to the standard CEFR order */
rep('const CHLV={0:1,9:1,1:1,5:2,7:2,8:2,13:3,14:3,15:3,17:3,18:3,19:3,20:4,22:4,11:4,12:4,24:5};',
    'const CHLV={0:1,9:1,1:1,5:1,7:2,8:2,18:2,19:2,22:2,13:3,14:3,15:3,17:3,12:3,11:4,20:4,24:5};');
rep('const NEED={1:2,2:2,3:4,4:3};','const NEED={1:3,2:4,3:4,4:2};');
rep('const BLV={bmt:1,heritage:1,mpf:1,hq:2,pme:2,eoc:3,fin:4,sq:4,gym:4,','const BLV={bmt:1,heritage:1,mpf:1,hq:1,pme:2,eoc:2,fin:3,sq:4,gym:2,');
/* survival lessons open at A1 even though their chapter is later */
rep('let chOpen=ch=>','const EARLY=["12B","12C","18C","19D","24D"];\nlet chOpen=ch=>');
rep('if(ch==null||chOpen(ch)||x.dataset.lk)return;','if(ch==null||chOpen(ch)||x.dataset.lk||(x.dataset.l&&EARLY.includes(x.dataset.l)))return;');
rep('if(ch!=null&&!chOpen(ch)){toast(lockMsg(CHLV[ch]));return}return _ob.apply(this,arguments)','if(ch!=null&&!chOpen(ch)&&!EARLY.includes(lid)){toast(lockMsg(CHLV[ch]));return}return _ob.apply(this,arguments)');
/* battle and other panels: fit your figure inside its box, facing forward */
rep('drawPlayer=function(px,py,s,dir,frame){const u=(st.look&&st.look.uni)||"me",hat=st.look&&st.look.hat;\n  const world=cx===cv.getContext("2d")&&typeof mode!=="undefined"&&mode==="world";',
    'drawPlayer=function(px,py,s,dir,frame){const u=(st.look&&st.look.uni)||"me",hat=st.look&&st.look.hat;\n  const world=cx===cv.getContext("2d")&&typeof mode!=="undefined"&&mode==="world";\n  if(cx!==cv.getContext("2d")&&cx.canvas){const C=cx.canvas,ep=u==="empathik",im=sprite(ep?"ep_f":"me_f",ep?null:(UNI[u]?u:"me"),ep?null:hat);const sc=Math.max(1,Math.min(C.height*.94/28,C.width*.9/10));const w=Math.round(10*sc),h=Math.round(28*sc),x=Math.round((C.width-w)/2),y=Math.round(C.height-h-sc*.4);\n    cx.save();cx.fillStyle="rgba(10,14,30,.28)";cx.beginPath();cx.ellipse(C.width/2,C.height-sc*.9,w*.42,sc*1.1,0,0,Math.PI*2);cx.fill();cx.imageSmoothingEnabled=false;cx.drawImage(im,x,y,w,h);cx.restore();return}');
if(!s.includes('Learning from English: tips')){const add=fs.readFileSync(dir+'transfer_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(dir+'emp_rt.js',s);console.log('ok');
