
/* ---------- 18. Every character the same size ----------
   Painted townspeople are scaled to one standard height (24 pixels, the same as you and Emily). The eleven characters that never
   had a painted sprite (Don Gustavo and the Cartagena street characters) get pixel figures built on the same 10x24 frame. */
[["ct_pescador","#3E6E8D"],["ct_guia","#C9A228"],["ct_vecina","#C0567B"]].forEach(([id,c])=>{const n=NPCS.find(x=>x.id===id);if(n)n.c=c});
const GEN={
 hale:{g:"m",shirt:"#5A3A22",skin:"#F3D3B5",hair:"#E8E8E8",bald:1,stache:1},
 ct_palenquera:{g:"f",shirt:"#E0457B",skin:"#6B432C",hair:"#1b1416"},
 ct_tintero:{g:"m",shirt:"#7A4A2B",skin:"#A0703A",hair:"#1b1416",hat:"blackcap"},
 ct_moto:{g:"m",shirt:"#2B3A55",skin:"#8a5a3c",hair:"#1b1416",hat:"helmet"},
 ct_coco:{g:"m",shirt:"#2E8B57",skin:"#A0703A",hair:"#1b1416",hat:"woodboonie"},
 ct_guia:{g:"m",shirt:"#C9A228",skin:"#C68E5E",hair:"#2b1d14",hat:"tanboonie"},
 ct_muralista:{g:"f",shirt:"#9B59B6",skin:"#8D5524",hair:"#2b1d14"},
 ct_pescador:{g:"m",shirt:"#3E6E8D",skin:"#6B432C",hair:"#1b1416",hat:"boonie",stache:1},
 ct_sombrerero:{g:"m",shirt:"#F2E6C9",skin:"#A0703A",hair:"#1b1416",hat:"tanboonie"},
 ct_champeta:{g:"m",shirt:"#E67E22",skin:"#4a2f1f",hair:"#141016"},
 ct_vecina:{g:"f",shirt:"#C0567B",skin:"#D8A47F",hair:"#2b1d14"}};
const GENC={};Object.entries(GEN).forEach(([id,o])=>{const n=NPCS.find(x=>x.id===id);if(n)GENC[n.c]=o});
const GSPR={};
function genSprite(o,view){const key=JSON.stringify(o)+view;if(GSPR[key])return GSPR[key];
  const grid=o.g==="f"?GR[view==="b"?"em_b":"em_f"]:GR["me_"+view];const sh=o.shirt,sk=o.skin,hr=o.hair;
  const map=o.g==="f"?{r:sh,R:tint(sh,.35),c:tint(sh,.55),e:sk,E:tint(sk,-.15),b:hr,B:tint(hr,.25),d:"#23212a"}
   :{p:sh,P:tint(sh,.18),w:tint(sh,-.3),l:tint(sh,.3),s:sk,S:tint(sk,-.2),m:o.stache?(o.bald?"#d8d8d8":"#221814"):sk,h:o.bald?sk:hr,H:o.bald?tint(sk,.15):tint(hr,.2)};
  const c=document.createElement("canvas");c.width=10;c.height=28;const g=c.getContext("2d");
  grid.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch===".")return;g.fillStyle=map[ch]||SP[ch];g.fillRect(x,y+4,1,1)}));
  if(o.hat&&o.g==="m")hatPix(o.hat).forEach(([x,y,col])=>{if(x<0||x>9||y<-4)return;g.fillStyle=col;g.fillRect(x,y+4,1,1)});
  return GSPR[key]=c}
const _dpG=drawPerson;
drawPerson=function(px,py,s,shirt,dir,frame){const o=GENC[shirt];if(!o||cx!==cv.getContext("2d"))return _dpG.apply(this,arguments);
  const v=dir==="up"?"b":(dir==="left"||dir==="right")&&o.g==="m"?"r":"f",im=genSprite(o,v);const c=cx,w=Math.round(10*s),h=Math.round(28*s),x=Math.round(px+8*s-w/2),y=Math.round(py+15.5*s-h-(frame?s*.5:0));
  c.save();c.fillStyle="rgba(10,14,30,.3)";c.beginPath();c.ellipse(px+8*s,py+15.3*s,4.2*s,1.3*s,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=false;
  if(dir==="left"&&v==="r"){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h)}else c.drawImage(im,x,y,w,h);c.restore()};
