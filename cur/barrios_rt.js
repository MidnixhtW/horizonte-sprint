
/* ---------- 26. Barrios by level: colored roofs, level tags, a legend and a travel menu ----------
   Every building keeps its place. Its roof gets the color of the level that opens it, with a small tag (A1, A2, B1, B2, C1),
   and the Barrios menu lists places grouped by level. Pick one with A and you walk there on the gold trail. */
const LVCOL={1:["#3fb950","verde"],2:["#4f8cff","azul"],3:["#e3b341","dorado"],4:["#a371f7","morado"],5:["#f85149","rojo"]};
const isExtra=b=>typeof SIDE!=="undefined"&&SIDE.includes(b.id);
const _dbC=drawBuilding;drawBuilding=function(b,ox,oy,s){_dbC.apply(this,arguments);try{if(cx!==cv.getContext("2d"))return;const l=bLevel(b),c=LVCOL[l]||LVCOL[1];
  const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,W=b.w*T*s;cx.save();cx.fillStyle=c[0];cx.fillRect(px,py,W,Math.max(2,2.2*s));
  const fs=Math.max(7,Math.round(4.2*s)),label=isExtra(b)&&!st.toast?"EX":LVN[l],tw=Math.max(fs*1.9,cx.measureText?0:0);cx.font=`${fs}px "Press Start 2P", monospace`;const w=cx.measureText(label).width+fs*.8,h=fs*1.5;
  cx.fillStyle="rgba(10,14,30,.85)";cx.fillRect(px+2*s,py+2.6*s,w,h);cx.strokeStyle=c[0];cx.lineWidth=Math.max(1,s*.5);cx.strokeRect(px+2*s,py+2.6*s,w,h);
  cx.fillStyle=c[0];cx.textAlign="left";cx.textBaseline="middle";cx.fillText(label,px+2*s+fs*.4,py+2.6*s+h/2+1);cx.restore()}catch(e){}};
/* legend under the map */
function barLegend(){const st0=document.getElementById("stage")||(cv&&cv.parentElement);if(!st0||document.getElementById("lvLegend"))return;const d=document.createElement("div");d.id="lvLegend";d.setAttribute("aria-label","Level colors");
  d.style.cssText="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;font:600 12px system-ui,sans-serif;padding:4px 6px;color:var(--ink,#eee)";
  d.innerHTML=[1,2,3,4,5].map(l=>`<span style="display:inline-flex;align-items:center;gap:4px"><i style="width:12px;height:12px;border-radius:3px;background:${LVCOL[l][0]};display:inline-block"></i>${LVN[l]}</span>`).join("")+`<span>EX = Extras, after the toast</span>`;
  st0.insertAdjacentElement("afterend",d)}
setTimeout(barLegend,1500);setInterval(barLegend,5000);
/* travel menu */
function renderBarrios(){const fl=curFL(),rows=[1,2,3,4,5].map(l=>({l,bs:BUILD.filter(b=>bLevel(b)===l&&!isExtra(b))})),ex=BUILD.filter(isExtra);
  const card=(b,open)=>`<button class="btn sm" data-bt="${b.id}" style="text-align:left;justify-content:flex-start" ${open?"":"disabled"}>${open?"📍":"🔒"} ${esc(b.n)}</button>`;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🗺️ Barrios por nivel</h1><button class="btn sm" id="brBack">Back</button></div>
   <div class="small muted">Places are grouped by the level that opens them; on the map their roofs carry the same color. Pick one and you'll walk there on the gold trail.</div>
   ${rows.map(({l,bs})=>`<div class="win stack" style="gap:6px;border-left:6px solid ${LVCOL[l][0]}"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>${LVN[l]} · ${esc(LVES[l])}</b><span class="chip ${l<=fl?"good":""}">${l<=fl?"Abierto · open":"Se abre en "+LVN[l]}</span></div>
     <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px">${bs.length?bs.map(b=>card(b,l<=fl)).join(""):`<div class="small muted">No new buildings here: at C1 the whole city talks to you at full speed, costeño and all.</div>`}</div></div>`).join("")}
   <div class="win stack" style="gap:6px;border-left:6px solid #9aa3b5"><div class="row" style="justify-content:space-between"><b>🥂 Extras</b><span class="chip ${st.toast?"good":""}">${st.toast?"Abierto · open":"After the family toast"}</span></div>
     <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px">${ex.map(b=>card(b,!!st.toast&&bLevel(b)<=fl)).join("")}</div></div></div>`;
  document.getElementById("brBack").onclick=()=>openScreen(renderMenu);
  view.querySelectorAll("[data-bt]").forEach(x=>x.onclick=()=>{const b=BUILD.find(y=>y.id===x.dataset.bt);if(!b)return;toWorld();setTimeout(()=>{setNav({b:b.id},b.n);if(st.nav){autoWalk=true;updHud();navRefresh();autoStep();toast("🗺️ Rumbo a "+b.n+". Walking there on the gold trail.")}},150)})}
window.HZbarrios=()=>openScreen(renderBarrios);
const _rmB=renderMenu;renderMenu=function(){const r=_rmB.apply(this,arguments);try{const lb=document.getElementById("lifeBtn");if(lb&&!document.getElementById("barBtn")){lb.insertAdjacentHTML("afterend",`<button class="btn wide" id="barBtn">🗺️ Barrios por nivel · travel by level</button>`);document.getElementById("barBtn").onclick=()=>openScreen(renderBarrios)}}catch(e){}return r};
/* the Mapa tab links here too */
const _lmB=lifeMap;lifeMap=function(body){_lmB(body);body.insertAdjacentHTML("beforeend",`<button class="btn wide" id="mapBar">🗺️ Barrios por nivel · travel by level</button>`);document.getElementById("mapBar").onclick=()=>openScreen(renderBarrios)};
