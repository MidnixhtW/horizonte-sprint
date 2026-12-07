const SPR={};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),tohex=a=>"#"+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
const tint=(h,f)=>{if(!h||h[0]!=="#"||h.length<7)return h;const c=hx(h);return tohex(c.map(v=>f>0?v+(255-v)*f:v*(1+f)))};
/* hats as pixels on your 10-wide head; negative rows sit above the head */
const HCAT=k=>!k||k==="none"?null:/crown/.test(k)?"crown":/beret/.test(k)?"beret":/beanie|ushanka/.test(k)?"beanie":/boonie|cowboy|pirate/.test(k)?"brim":/helmet|kevlar|lid|firehat|viking/.test(k)?"helmet":/tophat|chefhat|wizard|santa|party|wedge/.test(k)?"tall":/headset|gamerset/.test(k)?"phones":/goggles|nvg/.test(k)?"goggles":["halo","horns","antlers","mohawk","bandana","pumpkin"].includes(k)?k:"cap";
const HCOL={patrol:"#3D4A2F",ball:"#1D3E8C",beret:"#7A1F2B",crown:"#E8B923",goldberet:"#C9A227",helmet:"#1A1A1A",wheel:"#1D3E8C",wedge:"#F4F1E8",boonie:"#8C7652",beanie:"#3A4A5A",headset:"#2a2a2a",firehat:"#C8102E",santa:"#C8102E",viking:"#9AA3B5",redcap:"#C8102E",blackcap:"#1A1A1A",sqcap:"#FCD116",pjberet:"#6B1F2B",tacpberet:"#1A1A1A",sfberet:"#1D4F9C",cctberet:"#B22234",srberet:"#7A8294",wheelw:"#F4F1E8",wheelg:"#1D3E8C",kevlar:"#3A3A3A",desertlid:"#E8C547",pilotlid:"#2E6FB0",goldlid:"#C9A227",redbeanie:"#C8102E",bluebeanie:"#1D4F9C",tanboonie:"#E8DCC0",woodboonie:"#C9B58A",cowboy:"#8B5A2B",tophat:"#151515",chefhat:"#F4F4F4",bandana:"#C8102E",goggles:"#2E8B9A",gamerset:"#00C2FF",mohawk:"#E02424",party:"#F472B6",halo:"#FFE066",horns:"#C8102E",wizard:"#5B3A8C",antlers:"#8B5A2B",pumpkin:"#F28C28",pcrown:"#D7DCE3",nvg:"#22C55E",piratehat:"#1A1A1A",ushanka:"#6B4A2A"};
function hatPix(k){const cat=HCAT(k);if(!cat)return[];const c=HCOL[k]||"#3D4A2F",d=tint(c,-.3),l=tint(c,.35),K=SP.K,o=[];const P=(x,y,col)=>o.push([x,y,col]);const row=(y,a,b,col)=>{for(let x=a;x<=b;x++)P(x,y,col)};
  switch(cat){
   case"cap":row(-1,2,7,K);row(0,1,8,c);row(1,1,8,c);P(3,0,l);row(2,1,8,d);row(3,0,9,d);break;
   case"beret":P(5,-2,K);row(-1,2,8,K);row(0,1,9,c);row(1,1,8,c);P(3,0,l);row(2,1,8,d);break;
   case"beanie":row(-2,3,6,K);row(-1,2,7,c);row(0,1,8,c);row(1,1,8,c);row(2,1,8,l);row(3,1,8,l);if(k==="ushanka"){P(0,3,c);P(0,4,c);P(9,3,c);P(9,4,c)}break;
   case"brim":row(-2,3,6,K);row(-1,2,7,c);row(0,2,7,c);row(1,2,7,c);row(2,2,7,k==="tanboonie"?"#1b1726":d);row(3,0,9,c);break;
   case"helmet":row(-2,3,6,K);row(-1,2,7,c);row(0,1,8,c);row(1,1,8,c);row(2,1,8,c);P(3,0,l);P(3,1,l);row(3,1,8,d);if(k==="viking"){P(0,-2,"#F2EAD3");P(0,-1,"#F2EAD3");P(9,-2,"#F2EAD3");P(9,-1,"#F2EAD3")}break;
   case"tall":row(-4,3,6,K);for(let y=-3;y<=1;y++)row(y,2,7,c);row(2,1,8,k==="santa"||k==="chefhat"?"#F4F4F4":d);if(k==="santa")P(7,-4,"#F4F4F4");if(k==="wizard")P(4,-1,"#FFE066");if(k==="party")P(5,-4,"#FFE066");break;
   case"crown":P(2,-2,c);P(4,-2,c);P(5,-2,c);P(7,-2,c);row(-1,2,7,c);row(0,2,7,d);P(4,-1,"#C8102E");break;
   case"phones":row(-1,2,7,c);P(1,0,c);P(8,0,c);for(let y=3;y<=5;y++){P(0,y,c);P(9,y,c)}break;
   case"goggles":row(5,1,8,d);P(2,5,l);P(3,5,l);P(6,5,l);P(7,5,l);break;
   case"halo":row(-3,2,7,c);P(1,-2,c);P(8,-2,c);break;
   case"horns":P(2,-2,c);P(2,-1,c);P(7,-2,c);P(7,-1,c);break;
   case"antlers":[[2,-4],[1,-3],[2,-3],[2,-2],[2,-1],[7,-4],[8,-3],[7,-3],[7,-2],[7,-1]].forEach(([x,y])=>P(x,y,c));break;
   case"mohawk":for(let y=-3;y<=1;y++){P(4,y,c);P(5,y,c)}break;
   case"bandana":row(1,1,8,c);row(2,1,8,d);P(9,2,c);break;
   case"pumpkin":for(let y=0;y<=8;y++)row(y,1,8,c);P(5,-1,"#3a6b2a");P(3,5,K);P(6,5,K);row(7,3,6,K);break}
  return o}
/* every outfit recolors your own figure; Empathik is its own figure */
function sprite(key,uni,hat){const id=key+"|"+(uni||"")+"|"+(hat||"");if(SPR[id])return SPR[id];const c=document.createElement("canvas");c.width=10;c.height=28;const g=c.getContext("2d");
  let map={};if(uni&&key.startsWith("me_")){const u=UNI[uni]||UNI.me;map={p:u.s,P:tint(u.s,.18),w:u.d,l:u.d,n:u.p,N:tint(u.p,-.25)}}
  GR[key].forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch===".")return;g.fillStyle=map[ch]||SP[ch];g.fillRect(x,y+4,1,1)}));
  if(hat&&key.startsWith("me_"))hatPix(hat).forEach(([x,y,col])=>{if(x<0||x>9||y<-4)return;g.fillStyle=col;g.fillRect(x,y+4,1,1)});
  return SPR[id]=c}
function drawPix(base,px,py,s,dir,world,uni,hat){const c=cx,now=performance.now();
  const v=dir==="up"?"b":dir==="left"||dir==="right"?"r":"f",im=sprite(base+"_"+v,uni,hat);
  const moving=world&&typeof P!=="undefined"&&P.moving,bob=moving?Math.floor(now/140)%2:0;
  const w=Math.round(10*s),h=Math.round(28*s),x=Math.round(px+8*s-w/2),y=Math.round(py+15.5*s-h-bob*s*.6);
  c.save();
  c.fillStyle="rgba(10,14,30,.3)";c.beginPath();c.ellipse(px+8*s,py+15.3*s,4.2*s,1.3*s,0,0,Math.PI*2);c.fill();
  c.imageSmoothingEnabled=false;
  if(dir==="left"){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h)}else c.drawImage(im,x,y,w,h);
  c.restore()}
const _dp=drawPlayer;
drawPlayer=function(px,py,s,dir,frame){const u=(st.look&&st.look.uni)||"me",hat=st.look&&st.look.hat;
  const world=cx===cv.getContext("2d")&&typeof mode!=="undefined"&&mode==="world";
  if(u==="empathik")return drawPix("ep",px,py,s,dir||"down",world,null,null);
  drawPix("me",px,py,s,dir||"down",world,UNI[u]?u:"me",hat)};
/* shop and locker previews: your figure in that outfit or cap, at its real proportions */
function lookPreviews(){view.querySelectorAll("canvas[data-look]").forEach(c=>{const k=c.dataset.look,L=LOOKS[k];if(!L)return;
  const uni=L.t==="uni"?k:(st.look.uni||"me"),hat=L.t==="hat"?k:st.look.hat,ep=uni==="empathik";
  c.width=72;c.height=72;const g=c.getContext("2d");g.clearRect(0,0,72,72);g.imageSmoothingEnabled=false;
  const im=sprite(ep?"ep_f":"me_f",ep?null:uni,ep?null:hat),sc=2.5,w=10*sc,h=28*sc;g.drawImage(im,Math.round((72-w)/2),72-h,w,h)})}
if(typeof shopPreviews==="function"){const _sp=shopPreviews;shopPreviews=function(){_sp.apply(this,arguments);try{lookPreviews()}catch(e){}}}
new MutationObserver(()=>{if(view.querySelector("canvas[data-look]"))requestAnimationFrame(()=>{try{lookPreviews()}catch(e){}})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
