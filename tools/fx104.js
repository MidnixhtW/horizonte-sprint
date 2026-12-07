/* fx104 (2026-12-07): one look for every character, readable dialog box.
   1 Characters without a painted sprite (Don Gustavo, the street characters, the bus helpers and boat drivers) were
     flat code figures next to the shaded, outlined townspeople. Each now gets its own painted sprite, drawn from its
     own description (build, height, skin, hair, face, clothes, shoes, hat, accessory, prop) in front, back and side
     views with two walking frames, the same outline and shading as the townspeople. No sprite is reused: nobody is a
     recolor of the player or of anyone else. Any future character without a description gets one built from its id.
   2 The map now tells the drawer which character it is drawing (the seven bus helpers share one shirt color).
   3 The player already matched the townspeople (checked in the lineup), so the player is unchanged.
   4 The world dialog box (and other hd panels) lost its background: its gradient used --slate, which was only defined
     inside battles, so the box was see-through over the grass. --slate is now defined everywhere.
   window.HZlineup104() shows every character side by side (tap to close); window.HZnpcOld104=true draws the old way. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx104-applied')) throw new Error('fx104 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx104: expected ' + n + ' of ' + a.slice(0, 90) + ', found ' + c); s = s.split(a).join(b); }

const CORE = String.raw`
/* ---------- 104. a painted sprite of its own for every character ---------- */
const pix104=()=>(typeof HD!=="function"||HD())&&st.artStyle==="pixel";
const hx104=h=>[1,3,5].map(i=>parseInt(String(h||"#000000").slice(i,i+2),16)||0);
const tint104=(h,f)=>"#"+hx104(h).map(v=>Math.round(f>0?v+(255-v)*f:v*(1+f))).map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,"0")).join("");
const hasPainted104=id=>!!(window.PIXART&&PIXART["n_"+id]);
const hash104=t=>[...String(t)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const SPEC104={
 hale:{sk:"#F3D3B5",hc:"#E8E8E8",hair:"bald",fh:"mus",b:3,top:"guay",tc:"#5A3A22",bot:"pants",bc:"#C9B79C",sh:"#4a2e1a",gl:1,prop:"cane"},
 ct_palenquera:{sk:"#4A2B1C",hc:"#1b1416",hair:"wrap",wrap:"#F4C542",b:2,top:"dress",tc:"#E0457B",sh:"#C8A060",acc:["ruffle"],head:"bowl"},
 ct_tintero:{sk:"#8D5524",hc:"#2a2020",hair:"short",fh:"mus",b:1,top:"tee",tc:"#7A4A2B",bot:"pants",bc:"#2E3A55",sh:"#2a2a2a",hat:"cap",hatc:"#C0392B",prop:"thermos"},
 ct_moto:{sk:"#A0703A",hc:"#1b1416",hair:"short",b:2,h:1,top:"jacket",tc:"#2B3A55",bot:"pants",bc:"#1f1f24",sh:"#111111",hat:"helmet",hatc:"#D33A2C",acc:["vest:#C6E23A"]},
 ct_coco:{sk:"#6B3E26",hc:"#1b1416",hair:"buzz",b:3,h:-1,top:"tank",tc:"#2E8B57",bot:"shorts",bc:"#C9B79C",sh:"#8a5a2a",hat:"straw",hatc:"#E3C77A",prop:"coconut"},
 ct_guia:{sk:"#C68642",hc:"#3b2417",hair:"short",b:2,h:1,top:"polo",tc:"#C9A228",bot:"pants",bc:"#8B7B5A",sh:"#5a3a22",gl:2,acc:["badge"],prop:"flag"},
 ct_muralista:{sk:"#8D5524",hc:"#1b1416",hair:"afro",b:1,top:"tee",tc:"#9B59B6",bot:"pants",bc:"#4A6FA5",sh:"#F5F5F5",acc:["splat"],prop:"brush"},
 ct_pescador:{sk:"#6B3E26",hc:"#9a9a9a",hair:"short",fh:"stub",b:2,top:"button",tc:"#3E6E8D",bot:"capri",bc:"#4A3B2A",sh:null,hat:"bucket",hatc:"#C8B48A",prop:"rod"},
 ct_sombrerero:{sk:"#A0703A",hc:"#1b1416",hair:"short",fh:"mus",b:2,top:"guay",tc:"#F2E6C9",bot:"pants",bc:"#3B3B3B",sh:"#2a2a2a",hat:"vueltiao",prop:"hats"},
 ct_champeta:{sk:"#4A2B1C",hc:"#1b1416",hair:"buzz",fh:"beard",b:2,h:1,top:"button",tc:"#E67E22",bot:"pants",bc:"#F2F2F2",sh:"#F5F5F5",gl:2,acc:["print","chain"],prop:"drum"},
 ct_vecina:{sk:"#C68642",hc:"#2a1a14",hair:"curly",b:3,h:-1,top:"dress",tc:"#C0567B",sh:"#E0457B",acc:["rollers","apron"],prop:"bag"},
 st98_0:{sk:"#8D5524",hc:"#1b1416",hair:"short",b:1,top:"tee",tc:"#F4C542",bot:"pants",bc:"#2E3A55",sh:"#E8E8E8",hat:"capback",hatc:"#C0392B",acc:["towel"]},
 st98_1:{sk:"#A0703A",hc:"#1b1416",hair:"buzz",fh:"mus",b:3,top:"tee",tc:"#F4C542",bot:"shorts",bc:"#8B7B5A",sh:"#3a2a1a",prop:"bills"},
 st98_2:{sk:"#4A2B1C",hc:"#1b1416",hair:"curly",b:2,top:"tank",tc:"#F4C542",bot:"pants",bc:"#1f1f24",sh:"#D33A2C",acc:["band:#D33A2C","trackstripe"]},
 st98_3:{sk:"#C68642",hc:"#2a1a14",hair:"pony",b:2,h:1,top:"tee",tc:"#F4C542",bot:"pants",bc:"#4A6FA5",sh:"#2a2a2a",gl:2,acc:["chain"]},
 st98_4:{sk:"#6B3E26",hc:"#1b1416",hair:"bald",fh:"beard",b:3,top:"polo",tc:"#F4C542",bot:"pants",bc:"#2a2a2a",sh:"#111111",acc:["whistle"]},
 st98_5:{sk:"#A0703A",hc:"#1b1416",hair:"braids",b:2,h:-1,top:"tee",tc:"#F4C542",bot:"pants",bc:"#2a2a40",sh:"#F5F5F5",hat:"cap",hatc:"#F5F5F5",acc:["fanny"]},
 st98_6:{sk:"#E0AC80",hc:"#5a3a22",hair:"short",b:1,h:1,top:"tank",tc:"#F4C542",bot:"shorts",bc:"#2E86DE",sh:"#F5F5F5",acc:["shadeshead"]},
 st98_7:{sk:"#6B3E26",hc:"#1b1416",hair:"short",b:2,top:"tee",tc:"#1E6FA8",bot:"shorts",bc:"#3B3B3B",sh:null,hat:"straw",hatc:"#E3C77A",acc:["lifevest"]},
 st98_8:{sk:"#4A2B1C",hc:"#1b1416",hair:"buzz",b:3,top:"tank",tc:"#1E6FA8",bot:"capri",bc:"#C9B79C",sh:null,gl:2,prop:"rope"},
 st98_9:{sk:"#8D5524",hc:"#9a9a9a",hair:"short",fh:"beard",b:2,h:1,top:"jacket",tc:"#1E6FA8",bot:"capri",bc:"#4A3B2A",sh:"#3a2a1a",hat:"bucket",hatc:"#F2F2F2",prop:"oar"}};
/* any character without a description gets one built from its id, so it still looks like nobody else */
function spec104(n){if(SPEC104[n.id])return SPEC104[n.id];const g=(typeof GEN!=="undefined"&&GEN[n.id])||{},lk=NLOOK[n.id]||{},h=hash104(n.id),pick=(a,k)=>a[(h>>>k)%a.length];
  const fem=g.g==="f"||/^(Doña|Señora|Abuela|Tía|Vecina|Hermana|Enfermera|Doctora|Dra\.|Capitana|Profe Lucía)/.test(n.n||"");
  const sp={sk:g.skin||lk.k||pick(["#E0AC80","#C68642","#A0703A","#8D5524","#6B3E26","#4A2B1C"],1),hc:g.hair||lk.h||pick(["#1b1416","#2a1a14","#3b2417","#9a9a9a"],4),
    hair:fem?pick(["long","braids","bun","pony","curly","afro"],7):pick(["short","buzz","curly","bald","afro"],7),fh:fem?null:pick([null,null,"mus","beard","stub"],10),
    b:1+((h>>>13)%3),h:((h>>>15)%3)-1,top:fem?pick(["dress","tee","button","tank"],17):pick(["tee","button","polo","guay","tank","jacket"],17),tc:g.shirt||n.c,
    bot:pick(["pants","pants","shorts","capri"],20),bc:pick(["#2E3A55","#4A3B2A","#3B3B3B","#C9B79C","#4A6FA5","#3D4A2F"],22),sh:pick(["#2a2a2a","#F5F5F5","#5a3a22","#C8A060"],25),
    gl:pick([0,0,0,1,2],27)};
  if(g.hat)Object.assign(sp,{hat:/boonie/.test(g.hat)?"bucket":/cap/.test(g.hat)?"cap":"helmet",hatc:({helmet:"#2B2F36",blackcap:"#1C1C1F",woodboonie:"#6B4F2A",tanboonie:"#C8B48A",boonie:"#55663A"})[g.hat]||"#3D4A2F"});
  return SPEC104[n.id]=sp}
const FIG104=new Map(),OUT104="#1a1410";
function paint104(sp,view,fr){
  const W=21,H=34,ox=2,oy=2,C=[...Array(H)].map(()=>Array(W).fill(null)),R=[...Array(H)].map(()=>Array(W).fill(null)),Dm=[...Array(H)].map(()=>Array(W).fill(false));
  const P=(x,y,col,reg)=>{x+=ox;y+=oy;if(x<0||y<0||x>=W||y>=H||!col)return;C[y][x]=col;R[y][x]=reg||col;Dm[y][x]=false};
  const D=(x,y,col)=>{x+=ox;y+=oy;if(x<0||y<0||x>=W||y>=H||!col)return;C[y][x]=col;Dm[y][x]=true};
  const E=(x,y)=>{x+=ox;y+=oy;if(x<0||y<0||x>=W||y>=H)return;C[y][x]=null;R[y][x]=null;Dm[y][x]=false};
  const rect=(x0,y0,x1,y1,col,reg)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)P(x,y,col,reg)};
  const drect=(x0,y0,x1,y1,col)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)D(x,y,col)};
  const X=8,T=5-(sp.h||0),b=sp.b||2,side=view==="r",back=view==="b",front=view==="f";
  const tw=side?[0,5,7,9][b]:[0,7,9,11][b],tL=X-(tw-1)/2,tR=X+(tw-1)/2,tT=T+9,belt=T+16,lT=T+17;
  const sk=sp.sk,hc=sp.hc,hd=tint104(hc,-.3),hl=tint104(hc,.28),acc=sp.acc||[],has=a=>acc.some(v=>v===a||v.indexOf(a+":")===0),accv=a=>{const v=acc.find(v=>v.indexOf(a+":")===0);return v?v.split(":")[1]:null};
  const dress=sp.top==="dress",bot=dress?"skirt":sp.bot||"pants",sl=sp.sl!=null?sp.sl:({tank:0,jacket:2})[sp.top]!=null?({tank:0,jacket:2})[sp.top]:1;
  const walk=fr===1,lw=b===1?2:3;
  /* legs and shoes */
  const cover=bot==="shorts"?3:bot==="skirt"?3:bot==="capri"?5:99;
  const leg=(x0,w,i,lift,shade)=>{const yb=27-lift;for(let y=lT;y<=yb;y++){const up=y-lT<cover,c=up?(bot==="capri"&&y-lT===4?tint104(sp.bc,.25):sp.bc):sk;P(x0,y,shade?tint104(c,-.18):c,(up?"lg":"sk")+i);for(let x=x0+1;x<x0+w;x++)P(x,y,shade?tint104(c,-.18):c,(up?"lg":"sk")+i)}
    if(sp.sh){rect(x0,yb+1,x0+w-1+(side?1:0),yb+2,sp.sh,"sh"+i);if(sp.sh!=="#111111")D(x0+(side?w:0),yb+2,tint104(sp.sh,-.35))}else rect(x0,yb+1,x0+w-1+(side?1:0),yb+1,sk,"ft"+i);
    if(has("trackstripe")&&!side)for(let y=lT;y<=yb;y++)D(i?x0+w-1:x0,y,"#F5F5F5")};
  if(side){if(walk){leg(X-2,3,0,0,1);leg(X,3,1,0,0)}else leg(X-1,3,1,0,0)}
  else{leg(X-lw,lw,0,walk?1:0,0);leg(X+1,lw,1,0,0)}
  /* hips, skirt */
  if(bot==="skirt"){const c=dress?sp.tc:sp.bc;rect(side?X-2:X-lw,belt,side?X+2:X+lw,belt,c,"tor");rect(side?X-3:X-lw-1,lT,side?X+3:X+lw+1,lT+2,c,"skt");if(!side)rect(X-lw-1,lT+3,X+lw+1,lT+3,tint104(c,-.15),"skh")}
  else rect(side?X-2:X-lw,belt,side?X+2:X+lw,belt,sp.bc,"hip");
  /* torso */
  rect(tL,tT,tR,belt-1,sp.tc,"tor");
  if(sp.top==="tank"&&!side){rect(tL,tT,tR,tT,sk,"tor_s");P(X-2,tT,sp.tc,"tor");P(X+2,tT,sp.tc,"tor")}
  if(front){const dk=tint104(sp.tc,-.32),lt=tint104(sp.tc,.35);
    if(sp.top==="button"||sp.top==="guay"){[tT+1,tT+3,tT+5].forEach(y=>D(X,y,dk));D(X-1,tT,lt);D(X+1,tT,lt);if(sp.top==="guay"){for(let y=tT+1;y<belt;y++){D(X-2,y,tint104(sp.tc,-.14));D(X+2,y,tint104(sp.tc,-.14))}}}
    if(sp.top==="polo"){D(X-1,tT,lt);D(X+1,tT,lt);D(X,tT+1,dk);D(X,tT+2,dk)}
    if(sp.top==="jacket"){for(let y=tT;y<belt;y++)D(X,y,dk)}
    if(sp.top==="tee"){D(X,tT,tint104(sk,-.1))}
    if(dress){D(X-1,tT,sk);D(X,tT,sk);D(X+1,tT,sk)}}
  if(has("print")&&!back)for(let y=tT;y<belt;y++)for(let x=tL;x<=tR;x++)if((x*2+y*3)%5===0)D(x,y,y%2?"#F4C542":"#2E86DE");
  if(has("splat")&&!back){[[tL+1,tT+2,"#F4C542"],[tR-1,tT+4,"#3BB2E0"],[X,tT+5,"#E03A3A"],[X-1,lT+2,"#F4C542"],[X+2,lT+4,"#7CB342"],[tL+2,tT+6,"#3BB2E0"]].forEach(([x,y,c])=>D(x,y,c))}
  if(has("ruffle")){const y1="#F4C542",bl="#2E86DE";for(let x=tL-1;x<=tR+1;x++)P(x,tT,y1,"ruf");if(!side)for(let x=tL;x<=tR;x++)D(x,tT+4,bl);for(let x=(side?X-3:X-lw-1);x<=(side?X+3:X+lw+1);x++)D(x,lT+2,y1)}
  /* vests */
  const vc=accv("vest")||(has("lifevest")?"#FF7A1A":null);
  if(vc){rect(tL,tT,tR,belt-1,vc,"vest");if(front)for(let y=tT;y<belt;y++)P(X,y,sp.tc,"tor");for(let x=tL;x<=tR;x++)D(x,tT+4,has("lifevest")?"#2a2a2a":"#E8E8E8");if(has("lifevest")&&front){D(X-2,tT+2,"#E8E8E8");D(X+2,tT+2,"#E8E8E8")}}
  /* arms and hands */
  const arm=(x,i,lift)=>{const top=tT,bot2=belt-lift;for(let y=top;y<=bot2;y++){const sv=sl===2||(sl===1&&y-top<3);P(x,y,sv?sp.tc:sk,(sv?"ar":"as")+i)}P(x,bot2+1,sk,"hd"+i)};
  if(side){const sw=walk?1:0;for(let y=tT+1;y<=belt;y++){const sv=sl===2||(sl===1&&y-tT<4);P(X-1+(y>tT+4?sw:0),y,sv?tint104(sp.tc,-.1):sk,"ar");P(X+(y>tT+4?sw:0),y,sv?tint104(sp.tc,-.1):sk,"ar")}rect(X-1+sw,belt+1,X+sw,belt+1,sk,"hd")}
  else{arm(tL-1,0,walk?1:0);arm(tR+1,1,0)}
  if(has("towel")&&!side){const x0=back?tR-1:tL;rect(x0,tT-1,x0+1,tT+5,"#F5F5F5","tw");D(x0,tT+3,"#2E86DE");D(x0+1,tT+3,"#2E86DE")}
  if(has("apron")){if(front){rect(X-2,tT+2,X+2,belt+3,"#F5F1E6","apr");D(X-2,belt,"#d8cfb8");D(X+2,belt,"#d8cfb8")}else if(back){rect(X-1,belt-1,X+1,belt-1,"#F5F1E6","apr")}else rect(X+1,tT+2,X+2,belt+3,"#F5F1E6","apr")}
  if(has("fanny")&&!back)rect(side?X:X-2,belt,side?X+2:X+2,belt+1,"#2a2a2a","fan");
  if(front&&has("chain")){D(X-2,tT,"#E8C14A");D(X+2,tT,"#E8C14A");D(X-1,tT+1,"#E8C14A");D(X+1,tT+1,"#E8C14A");D(X,tT+2,"#FFE27A")}
  if(front&&has("badge")){D(X-1,tT,"#2E86DE");D(X+1,tT,"#2E86DE");D(X-2,tT+1,"#2E86DE");D(X+2,tT+1,"#2E86DE");drect(X-1,tT+3,X+1,tT+4,"#F5F5F5");D(X-1,tT+3,"#2E86DE")}
  if(front&&has("whistle")){D(X-1,tT,"#D33A2C");D(X+1,tT,"#D33A2C");D(X,tT+1,"#D33A2C");D(X,tT+2,"#D0D4D8");D(X+1,tT+2,"#9AA0A6")}
  /* neck and head */
  rect(X-1,T+8,X+1,T+8,tint104(sk,-.12),"nk");
  if(side){rect(X-3,T+1,X+2,T+7,sk,"hed");E(X-3,T+1);E(X+2,T+1);E(X-3,T+7);P(X+3,T+5,sk,"hed");D(X-1,T+4,tint104(sk,-.22))}
  else{rect(X-3,T+1,X+3,T+7,sk,"hed");E(X-3,T+1);E(X+3,T+1);E(X-3,T+7);E(X+3,T+7);if(front){P(X-4,T+4,sk,"ear0");P(X+4,T+4,sk,"ear1")}}
  const eye="#2a1a14",mouth=tint104(sk,-.38);
  if(front){D(X-2,T+4,eye);D(X+2,T+4,eye);D(X,T+6,mouth);if(sp.hair!=="bald"){D(X-2,T+3,hd);D(X+2,T+3,hd)}D(X-1,T+5,tint104(sk,-.12))}
  if(side){D(X+1,T+4,eye);D(X+2,T+6,mouth);if(sp.hair!=="bald")D(X+1,T+3,hd)}
  /* hair */
  const H_=(x0,y0,x1,y1)=>rect(x0,y0,x1,y1,hc,"hr"),hs=sp.hair;
  const cap=()=>{if(side){H_(X-3,T,X+1,T+1);E(X-3,T);H_(X-3,T+2,X-1,T+4)}else if(back){H_(X-3,T,X+3,T+6);E(X-3,T);E(X+3,T)}else{H_(X-3,T,X+3,T+1);E(X-3,T);E(X+3,T);P(X-3,T+2,hc,"hr");P(X+3,T+2,hc,"hr");P(X-3,T+3,hc,"hr");P(X+3,T+3,hc,"hr")}};
  if(hs==="short"||hs==="long"||hs==="braids"||hs==="bun"||hs==="pony"||hs==="curly"||hs==="rollers")cap();
  if(hs==="buzz"){if(side){H_(X-2,T,X+1,T);H_(X-3,T+1,X-1,T+3)}else if(back){H_(X-2,T,X+2,T);H_(X-3,T+1,X+3,T+4)}else{H_(X-2,T,X+2,T);P(X-3,T+1,hc,"hr");P(X+3,T+1,hc,"hr")}D(X-1,T,hl)}
  if(hs==="bald"){P(X-3,T+3,hc,"hr");P(X-3,T+4,hc,"hr");if(!side){P(X+3,T+3,hc,"hr");P(X+3,T+4,hc,"hr")}if(back)H_(X-3,T+4,X+3,T+5);D(X-1,T+1,tint104(sk,.35));D(X,T+1,tint104(sk,.2))}
  if(hs==="curly"){for(let x=X-3;x<=X+3;x+=2)P(x,T-1,hc,"hr");for(let x=X-2;x<=X+2;x+=2)D(x,T,hd)}
  if(hs==="afro"){if(side){H_(X-5,T-2,X+1,T+3);E(X-5,T-2);E(X+1,T-2);H_(X-5,T+4,X-2,T+6)}else if(back){H_(X-5,T-2,X+5,T+7);E(X-5,T-2);E(X+5,T-2);E(X-5,T+7);E(X+5,T+7)}else{H_(X-5,T-2,X+5,T+2);E(X-5,T-2);E(X+5,T-2);H_(X-5,T+3,X-4,T+6);H_(X+4,T+3,X+5,T+6);E(X-4,T+4);E(X+4,T+4);rect(X-3,T+2,X+3,T+2,sk,"hed")}
    [[X-3,T-1],[X+1,T-2],[X+3,T],[X-1,T]].forEach(([x,y])=>D(x,y,hd));D(X-2,T-2,hl)}
  if(hs==="long"){if(side)H_(X-4,T+1,X-2,T+10);else if(back)H_(X-3,T+6,X+3,T+11);else{H_(X-4,T+1,X-4,T+10);H_(X+4,T+1,X+4,T+10);H_(X-3,T+8,X-3,T+10);H_(X+3,T+8,X+3,T+10)}}
  if(hs==="braids"){const br=(x,y0,y1)=>{for(let y=y0;y<=y1;y++)P(x,y,y%2?hc:hd,"hr")};if(side)br(X-3,T+3,T+13);else if(back){br(X-2,T+6,T+13);br(X+2,T+6,T+13)}else{br(X-4,T+2,T+13);br(X+4,T+2,T+13)}}
  if(hs==="bun"){if(side)H_(X-4,T-1,X-3,T);else H_(X-1,T-2,X+1,T-1)}
  if(hs==="pony"){if(side)H_(X-4,T+3,X-4,T+9);else if(back)H_(X,T+6,X,T+11)}
  if(hs==="wrap"){const wc=sp.wrap||"#F4C542";if(side){rect(X-4,T-1,X+2,T+2,wc,"wr");rect(X-4,T+3,X-2,T+4,wc,"wr")}else{rect(X-4,T-1,X+4,T+2,wc,"wr");E(X-4,T-1);E(X+4,T-1);if(back)rect(X-3,T+3,X+3,T+5,wc,"wr")}
    for(let x=X-4;x<=X+4;x++)D(x,T+1,"#2E86DE");D(X-2,T,"#E03A3A");D(X+2,T,"#E03A3A");if(front)D(X,T,"#E03A3A")}
  if(has("rollers")){[[X-2,T-1],[X+2,T-1],[X-3,T+1],[X+3,T+1],[X,T-1]].forEach(([x,y])=>{if(!(side&&x>X+1))D(x,y,"#F49AC1")})}
  /* face hair and glasses */
  if(sp.fh&&!back){const fc=hc;if(sp.fh==="mus"){if(side){D(X+1,T+5,fc);D(X+2,T+5,fc)}else{D(X-1,T+5,fc);D(X,T+5,fc);D(X+1,T+5,fc)}}
    if(sp.fh==="beard"){if(side){rect(X-1,T+5,X+2,T+7,fc,"bd");E(X+2,T+7);P(X-2,T+4,fc,"bd");D(X+2,T+6,mouth)}else{rect(X-3,T+5,X+3,T+7,fc,"bd");E(X-3,T+7);E(X+3,T+7);P(X-3,T+4,fc,"bd");P(X+3,T+4,fc,"bd");D(X,T+6,mouth);D(X-1,T+6,tint104(fc,.2))}}
    if(sp.fh==="stub"){const st=tint104(sk,-.28);if(side)drect(X,T+6,X+2,T+7,st);else drect(X-2,T+6,X+2,T+7,st);if(!side)D(X,T+6,mouth)}}
  if(sp.gl&&!back){const g=sp.gl===2?"#141414":"#2a2a2a";if(side){D(X+1,T+4,g);D(X+2,T+4,g);D(X,T+4,g);D(X-1,T+4,g);if(sp.gl===2)D(X+1,T+5,g)}else{if(sp.gl===2){drect(X-3,T+4,X+3,T+4,g);D(X-2,T+5,g);D(X+2,T+5,g);D(X-2,T+4,"#4a5560")}else{[X-3,X-1,X,X+1,X+3].forEach(x=>D(x,T+4,g))}}}
  if(has("shadeshead")&&!back){if(side)drect(X-1,T+1,X+2,T+1,"#141414");else{drect(X-3,T+1,X+3,T+1,"#141414");D(X-2,T+1,"#4a5560")}}
  const band=accv("band");if(band){if(side)rect(X-3,T+2,X+2,T+2,band,"bn");else rect(X-3,T+2,X+3,T+2,band,"bn")}
  /* hats */
  const ht=sp.hat,hcol=sp.hatc||"#3D4A2F",hdk=tint104(hcol,-.32),hlt=tint104(hcol,.3);
  if(ht==="cap"||ht==="capback"){if(side){rect(X-3,T-1,X+1,T+1,hcol,"hat");E(X-3,T-1);if(ht==="cap")rect(X+1,T+2,X+4,T+2,hdk,"brm");else rect(X-6,T+1,X-3,T+1,hdk,"brm")}
    else{rect(X-3,T-1,X+3,T+1,hcol,"hat");E(X-3,T-1);E(X+3,T-1);if((ht==="cap")===front)rect(X-3,T+2,X+3,T+2,hdk,"brm");else D(X,T+1,hdk)}D(X-1,T-1,hlt)}
  if(ht==="straw"){rect(X-2,T-2,X+2,T,hcol,"hat");rect(X-5,T+1,X+5,T+1,hcol,"brm");drect(X-2,T,X+2,T,"#7a3a1a");D(X-1,T-2,hlt);D(X-5,T+1,hdk);D(X+5,T+1,hdk)}
  if(ht==="bucket"){rect(X-3,T-1,X+3,T+1,hcol,"hat");E(X-3,T-1);E(X+3,T-1);rect(X-4,T+2,X+4,T+2,hdk,"brm");P(X-5,T+3,hdk,"brm");P(X+5,T+3,hdk,"brm");D(X-1,T-1,hlt)}
  if(ht==="vueltiao"){const cr="#F2E6C9",bk="#1a1410";rect(X-2,T-3,X+2,T,cr,"hat");rect(X-6,T+1,X+6,T+1,cr,"brm");for(let x=X-2;x<=X+2;x++){if((x+T)%2)D(x,T-2,bk);D(x,T,bk)}for(let x=X-6;x<=X+6;x+=2)D(x,T+1,bk);D(X-1,T-3,"#fffaf0")}
  if(ht==="helmet"){if(side){rect(X-4,T-1,X+2,T+1,hcol,"hat");E(X-4,T-1);rect(X-4,T+2,X-2,T+6,hcol,"hat");drect(X,T+2,X+3,T+2,"#cfd8e0")}
    else if(back){rect(X-4,T-1,X+4,T+6,hcol,"hat");E(X-4,T-1);E(X+4,T-1)}else{rect(X-4,T-1,X+4,T+1,hcol,"hat");E(X-4,T-1);E(X+4,T-1);rect(X-4,T+2,X-4,T+6,hcol,"hat");rect(X+4,T+2,X+4,T+6,hcol,"hat");drect(X-3,T+2,X+3,T+2,"#cfd8e0")}
    D(X-2,T-1,hlt);D(X-1,T-1,hlt)}
  if(sp.head==="bowl"){rect(X-5,T-3,X+5,T-2,"#C8C8C8","bwl");drect(X-5,T-2,X+5,T-2,"#9a9a9a");const fc=["#F4C542","#E03A3A","#7CB342","#FF9F1C","#F4C542","#7CB342","#E03A3A","#FF9F1C","#F4C542"];for(let x=X-4;x<=X+4;x++){P(x,T-4,fc[x-X+4],"fr"+x);if(Math.abs(x-X)<3)P(x,T-5,fc[(x-X+6)%9],"fr"+x)}}
  /* props in hand */
  const pr=sp.prop;if(pr&&!back){const hx=side?X+1:tR+1,hy=belt+1,wd="#6b4a2a";
    if(pr==="cane"){rect(hx+1,hy-1,hx+1,29,wd,"cn");P(hx,hy-1,wd,"cn")}
    if(pr==="thermos"){rect(hx+1,hy-3,hx+3,hy+2,"#D33A2C","th");drect(hx+1,hy-1,hx+3,hy-1,"#F5F5F5");rect(hx+1,hy-4,hx+3,hy-4,"#E8E8E8","thc");D(hx+2,hy-5,"#2a2a2a")}
    if(pr==="coconut"){rect(hx,hy-2,hx+2,hy,"#3E8E2E","cc");E(hx,hy-2);D(hx+2,hy-2,"#6CBF4A");D(hx+1,hy-3,"#F5F5F5");D(hx+2,hy-4,"#F5F5F5")}
    if(pr==="flag"){rect(hx+1,T+3,hx+1,hy+1,wd,"fs");rect(hx+2,T+3,hx+4,T+4,"#F4C542","fl");rect(hx+2,T+5,hx+4,T+5,"#2E5AAC","fl2");rect(hx+2,T+6,hx+4,T+6,"#D33A2C","fl3")}
    if(pr==="brush"){rect(hx+1,hy-3,hx+1,hy,"#8a5a2a","bh");P(hx+1,hy-4,"#cfcfcf","bm");P(hx+1,hy-5,"#3BB2E0","bt");P(hx+1,hy-6,"#3BB2E0","bt")}
    if(pr==="rod"){for(let i=0;i<=8;i++)P(hx+Math.round(i*.6),hy-1-Math.round(i*1.6),"#3a2a1a","rd");const tx=hx+5,ty=hy-14;for(let y=ty+1;y<=ty+8;y++)D(tx+1,y,"#d0d0d0")}
    if(pr==="hats"){[0,3].forEach((o,i)=>{rect(hx-1,hy-1+o,hx+3,hy-1+o,"#F2E6C9","hb"+i);rect(hx,hy-2+o,hx+2,hy-2+o,"#F2E6C9","hc"+i);for(let x=hx-1;x<=hx+3;x+=2)D(x,hy-1+o,"#1a1410")})}
    if(pr==="drum"){rect(hx-1,hy-1,hx+2,hy+3,"#8a5a2a","dr");drect(hx-1,hy-1,hx+2,hy-1,"#F2E6C9");D(hx,hy+1,"#F2E6C9");D(hx+1,hy+2,"#F2E6C9")}
    if(pr==="bills"){P(hx+1,hy-1,"#5FAF5F","bl");P(hx+2,hy-2,"#8FD18F","bl2");P(hx+1,hy-2,"#5FAF5F","bl")}
    if(pr==="rope"){rect(hx,hy,hx+3,hy+2,"#C8A060","rp");D(hx+1,hy+1,"#7a5a30");D(hx+2,hy+1,"#7a5a30")}
    if(pr==="oar"){rect(hx+1,T+1,hx+1,24,"#8a5a2a","op");rect(hx,25,hx+2,29,"#A9743F","ob")}
    if(pr==="bag"){rect(hx,hy,hx+2,hy+3,"#F5F5F5","bg");D(hx,hy-1,"#d8d8d8");D(hx+2,hy-1,"#d8d8d8");D(hx+1,hy,"#7CB342");D(hx+2,hy,"#E03A3A")}}
  /* shading: light from the left */
  const out=[...Array(H)].map(()=>Array(W).fill(null));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=C[y][x];if(!c)continue;if(Dm[y][x]){out[y][x]=c;continue}const r=R[y][x],l=x>0?R[y][x-1]:null,rr=x<W-1?R[y][x+1]:null;
    out[y][x]=l!==r?tint104(c,.2):rr!==r?tint104(c,-.24):c}
  /* outline */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!C[y][x]&&((y>0&&C[y-1][x])||(y<H-1&&C[y+1][x])||(x>0&&C[y][x-1])||(x<W-1&&C[y][x+1])))out[y][x]=OUT104;
  const cv2=document.createElement("canvas");cv2.width=W;cv2.height=H;const g=cv2.getContext("2d"),im=g.createImageData(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=out[y][x];if(!c)continue;const v=hx104(c),i=(y*W+x)*4;im.data[i]=v[0];im.data[i+1]=v[1];im.data[i+2]=v[2];im.data[i+3]=255}
  g.putImageData(im,0,0);cv2.cx104=X+ox+.5;cv2.foot104=29+oy+1;return cv2}
function npcFig104(n,view,fr){const key=n.id+"|"+view+"|"+fr;if(FIG104.has(key))return FIG104.get(key);const c=paint104(spec104(n),view,fr);FIG104.set(key,c);return c}
/* which NPC a drawPerson call is for: the map names it (window.CUR104); otherwise match by look or shirt */
let NPCMAP104=null,NPCLEN104=-1;
function npcFor104(shirt,skin,lk){const c=window.CUR104;window.CUR104=null;if(c&&c.c===shirt)return c;
  if(NPCLEN104!==NPCS.length){NPCLEN104=NPCS.length;NPCMAP104=new Map();NPCMAP104.lk=new Map(Object.entries(NLOOK).map(([id,v])=>[v,id]));NPCS.forEach(n=>{if(!NLOOK[n.id]&&!NPCMAP104.has(n.c))NPCMAP104.set(n.c,n)})}
  if(lk){const id=NPCMAP104.lk.get(lk);return id?NPCS.find(n=>n.id===id&&n.c===shirt)||null:null}return NPCMAP104.get(shirt)||null}
function blit104(c,px,py,s,dir,bob){const k=24*s/26,w=Math.round(c.width*k),h=Math.round(c.height*k),x=Math.round(px+8*s-c.cx104*k),y=Math.round(py+15.5*s-c.foot104*k-(bob?s*.5:0));
  cx.fillStyle="rgba(10,14,30,.3)";cx.beginPath();cx.ellipse(px+8*s,py+15.4*s,5*s,1.6*s,0,0,Math.PI*2);cx.fill();
  if(dir==="left"){cx.save();cx.translate(Math.round(px+8*s)*2-x,y);cx.scale(-1,1);cx.drawImage(c,0,0,w,h);cx.restore()}else cx.drawImage(c,x,y,w,h)}
{const _dp104=drawPerson;drawPerson=function(px,py,s,shirt,dir,frame,hat,skin,lk){
  try{if(!window.HZnpcOld104&&pix104()&&cx===cv.getContext("2d")){const n=npcFor104(shirt,skin,lk);
    if(n&&n.id!=="boone"&&!hasPainted104(n.id)){const view=dir==="up"?"b":dir==="left"||dir==="right"?"r":"f",walking=typeof window.VWALK==="number"&&window.VWALK>=0,c=npcFig104(n,view,walking&&frame?1:0);if(c){blit104(c,px,py,s,dir,walking?0:frame);return}}}}catch(e){}
  return _dp104.apply(this,arguments)}}
/* player size hook (1 = unchanged: the lineup showed the player already matches the townspeople) */
window.HZpls104=1;
{const _dpl104=drawPlayer;drawPlayer=function(px,py,s,dir,frame){
  try{if(!window.HZnpcOld104&&pix104()&&cx===cv.getContext("2d")&&st.playerArt!=="classic"){const f=window.HZpls104||1,s2=s*f;if(f!==1)return _dpl104.call(this,px+8*s-8*s2,py+15.5*s-15.6*s2,s2,dir,frame)}}catch(e){}
  return _dpl104.apply(this,arguments)}}
/* lineup: every character side by side, for checking the look; HZlineup104(0,"r") or "b" for other views */
window.HZlineup104=function(old,dirv){const prev=window.HZnpcOld104;window.HZnpcOld104=!!old;try{const s=3,cols=12,seen=new Set(),L=NPCS.filter(n=>n.c&&!seen.has(n.id)&&seen.add(n.id)&&!/^(ct_(catedral|sdomingo|bovedas|torre|popa|trinidad|castillo|bazurto|casa|parroquia|claver|sanjorge|kiosco|muelle|teatro|claustro))$/.test(n.id));
  const dr=dirv==="r"?"right":dirv==="b"?"up":"down",W=cols*18*s,Hh=(Math.ceil((L.length+1)/cols))*30*s;cx.fillStyle="#4d7a35";cx.fillRect(0,0,W,Hh);window.VWALK=-1;
  L.forEach((n,i)=>{const lk=NLOOK[n.id];window.CUR104=n;drawPerson((i%cols)*18*s+s,Math.floor(i/cols)*30*s+12*s,s,n.c,dr,0,n.hat,lk?lk.k:"#A0703A",lk)});
  const j=L.length;drawPlayer((j%cols)*18*s+s,Math.floor(j/cols)*30*s+12*s,s,dr,0);
  const o=document.createElement("canvas");o.width=W;o.height=Hh;o.getContext("2d").drawImage(cv,0,0,W,Hh,0,0,W,Hh);o.id="lineup104";o.style.cssText="position:fixed;left:0;top:0;z-index:99999;image-rendering:pixelated;max-width:100vw;background:#4d7a35";o.onclick=()=>o.remove();document.body.appendChild(o);return L.map(n=>n.id+(hasPainted104(n.id)?"*":"")).join(" ")}finally{window.HZnpcOld104=prev}};
document.head.insertAdjacentHTML("beforeend","<style id=\"fx104css\">:root{--slate:#120b07}</style>");
window.HZ104ok=true;
`;
rep('window.HZ103ok=true;\n', 'window.HZ103ok=true;\n' + CORE);
rep('window.VWALK=walking?(t-n.mt)/320:-1;drawPerson((nx_*T', 'window.VWALK=walking?(t-n.mt)/320:-1;window.CUR104=n;drawPerson((nx_*T');
rep('</head>', '<meta name="fx104-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx104 ok');
