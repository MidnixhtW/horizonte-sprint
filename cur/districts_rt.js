
/* ---------- 27. Real districts by level ----------
   Town (Horizonte): A1 south-west (next to the family's barrio), A2 north-west, B1 center, B2 east, extras on the bottom row.
   Cartagena keeps its real landmarks where they are; whole districts open together:
   A1 Manga (home and parish) · A2 Walled City, Getsemaní and Bazurto · B1 Bocagrande beach and the Castillo · B2 La Popa. */
Object.assign(BLV,{ct_casa:1,ct_parroquia:1,ct_catedral:2,ct_sdomingo:2,ct_torre:2,ct_bovedas:2,ct_claver:2,ct_trinidad:2,ct_sanjorge:2,ct_bazurto:2,ct_kiosco:3,ct_muelle:3,ct_castillo:3,ct_popa:4});
const ZONES={1:[[2,22],[9,17],[2,16],[9,22],[21,17]],2:[[2,2],[10,2],[2,8],[8,8],[20,2]],3:[[27,2],[37,2],[21,8],[28,8],[37,8],[27,17],[37,17],[27,22]],4:[[46,2],[46,8],[46,17]],x:[[3,28],[10,28],[20,28],[29,28]]};
const ZNAME={1:"BARRIO A1 · PRIMEROS PASOS",2:"BARRIO A2 · YA TE DEFIENDES",3:"CENTRO B1 · YA CONVERSAS",4:"ESTE B2 · HABLAS CON SOLTURA",x:"EXTRAS"};
(function relayout(){const town=BUILD.filter(b=>!b.ctg);if(town.length!==25)return;
  const lotOf={};town.forEach(b=>lotOf[b.x+","+b.y]={x:b.x,y:b.y,w:b.w,h:b.h,door:b.door,short:!!b.short});
  /* who stands near which building before the move */
  const centre=b=>[b.x+b.w/2,b.y+b.h/2];const follow=[];NPCS.forEach(n=>{if(/^ct_/.test(n.id))return;let best=null,bd=1e9;town.forEach(b=>{const c=centre(b),d=Math.hypot(n.x-c[0],n.y-c[1]);if(d<bd){bd=d;best=b}});if(best&&bd<=6)follow.push([n,best,n.x-best.x,n.y-best.y])});
  const zoneKey=b=>SIDE.includes(b.id)?"x":String(Math.min(4,bLevel(b)));const pools={};Object.keys(ZONES).forEach(k=>pools[k]=ZONES[k].map(p=>p.join(",")).filter(k2=>lotOf[k2]));
  const order=["x","1","2","3","4"],spill={x:["4","3"],1:["2","3"],2:["1","3"],3:["2","4"],4:["3","x"]};const plan=new Map();
  order.forEach(z=>{town.filter(b=>zoneKey(b)===z).sort((a,b)=>{const own=b2=>pools[z].includes(b2.x+","+b2.y)?0:1;return own(a)-own(b)}).forEach(b=>{let k=pools[z].includes(b.x+","+b.y)?b.x+","+b.y:pools[z][0];
    if(!k){for(const s of spill[z]){if(pools[s]&&pools[s].length){k=pools[s][0];break}}}if(!k)return;Object.keys(pools).forEach(p=>pools[p]=pools[p].filter(v=>v!==k));plan.set(b,k)})});
  if(plan.size!==25)return;plan.forEach((k,b)=>{const L=lotOf[k];Object.assign(b,{x:L.x,y:L.y,w:L.w,h:L.h,door:L.door});if(L.short)b.short=true;else delete b.short});
  follow.forEach(([n,b,dx,dy])=>{n.x=b.x+dx;n.y=b.y+dy});
  buildMap();
  const ok=(x,y)=>MAP[y]&&MAP[y][x]&&!solid(MAP[y][x])&&MAP[y][x]!=="D"&&MAP[y][x]!=="=";
  NPCS.forEach(n=>{if(ok(n.x,n.y)){n.hx=n.x;n.hy=n.y;return}for(let r=1;r<8;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(ok(n.x+dx,n.y+dy)){n.x+=dx;n.y+=dy;n.hx=n.x;n.hy=n.y;return}}}});
  if(MAP[P.y]&&solid(MAP[P.y][P.x])){P.x=16;P.y=24}
  /* signs now describe the zones */
  const names=z=>town.filter(b=>zoneKey(b)===z).map(b=>b.n).join(", ");
  SIGNS.forEach(s=>{if(s.x===19&&s.y===12)s.t="Al norte · North-west: "+ZNAME[2]+". "+names("2")+".";if(s.x===43&&s.y===12)s.t="Al este · East: "+ZNAME[4]+". "+names("4")+". Center: "+ZNAME[3]+".";
    if(/^MANGA\./.test(s.t))s.t="MANGA · A1. The family's house and their parish: your home neighborhood.";if(/^CIUDAD AMURALLADA\./.test(s.t))s.t="CIUDAD AMURALLADA · A2. The Catedral, Santo Domingo, Las Bóvedas, San Pedro Claver and the Torre del Reloj.";
    if(/^BOCAGRANDE\./.test(s.t))s.t="BOCAGRANDE · B1. Sand, sea, arepas de huevo and the boats to the islands.";if(/^LA POPA\./.test(s.t))s.t="LA POPA · B2. Climb to the convent for the best view of the city.";
    if(/^AVENIDA PEDRO DE HEREDIA/.test(s.t))s.t="AVENIDA PEDRO DE HEREDIA. East: Getsemaní (A2) and the Castillo (B1). South: Manga (A1), Bazurto (A2) and the beach (B1).";});
  SIGNS.push({x:16,y:16,t:"BARRIO A1 · PRIMEROS PASOS. La Escuelita, the Clinic and your first buildings, right next to the road to Manga and the family's house."},{x:43,y:16,t:ZNAME[3]+": "+names("3")+"."});
  buildMap();try{navRefresh()}catch(e){}})();
/* the place label shows the zone and its level */
const CTLV={"CIUDAD AMURALLADA":"A2","MANGA":"A1","BAZURTO":"A2","GETSEMANÍ":"A2","SAN FELIPE":"B1","BOCAGRANDE":"B1","LA POPA":"B2"};
const townZone=(x,y)=>{if(x>55||y>31)return null;if(y>=27)return"x";if(x>=46)return 4;if(x>=19&&x<44)return y>=15&&x<26&&y<=21?1:(y<13&&x<26?2:3);if(x<17)return y>=15?1:2;return null};
const _ulZ=updLoc;updLoc=function(){_ulZ.apply(this,arguments);try{const el=$("#loc");if(!el)return;const t=el.textContent;if(t==="HORIZONTE"){const z=townZone(P.x,P.y);if(z)el.textContent=ZNAME[z]}else if(CTLV[t])el.textContent=t+" · "+CTLV[t]}catch(e){}};
