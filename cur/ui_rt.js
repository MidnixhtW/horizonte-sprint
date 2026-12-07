
/* ---------- 29. Design critique fixes ----------
   1 Today block at the top of the menu · 2 route starts at your placed level · 3 capture bonuses lower the accuracy you need
   4 one suggested person in Tu vida · 5 route grouped by chapter · 6 battle twist shown once (page patch) */
/* 3: capture needs a share of first-try right answers; rarer gremlins need more, and every capture bonus lowers it */
window.HZcapNeed=b=>{try{const sp=SPECIES[b.foe.sp],base=RAR[sp.r].cap,acc=window.HZcapAcc?HZcapAcc(b):0;const bonus=Math.max(0,capChance(b)-base-acc*.15);
  return Math.max(.4,Math.min(.95,.75+(.5-base)*.3-bonus))}catch(e){return .75}};
/* 4: gold only on the person to talk to next */
function FAMLOW(){const td=today();const left=FAM.filter(([id])=>st.fam.talk[id]!==td);if(!left.length)return null;return left.sort((a,b)=>(st.fam[a[0]]||0)-(st.fam[b[0]]||0))[0][0]}
/* 2: steps below the level you were placed at count as passed for the route (they stay replayable) */
const placedLv=()=>Math.max(1,Math.min(curFL(),st.prog.placed||1));
nextNode=function(){const fl=curFL(),pl=placedLv();return nodes().find(n=>n.lv<=fl&&n.lv>=pl&&!n.done())||null};
/* 5: route grouped by chapter; finished chapters fold, the current one is open */
function routeGroups(list){const gs=[];let g=null;
  const chName=ch=>(ch===0?"Orientación":"Capítulo "+ch)+(typeof CHN!=="undefined"&&CHN[ch]?" · "+CHN[ch]:"");
  const keyOf=n=>{if(n.k==="pt")return["pt","Empieza aquí · Start here"];if(n.k==="lesson"){if(EARLY.includes(n.id))return["kit","Kit de supervivencia · Survival kit"];const l=LBY[n.id];return l?["ch"+l.ch,chName(l.ch)]:null}
    if(n.k==="boss"){const ch=+n.id.slice(1);return["ch"+ch,chName(ch)]}if(n.k==="exam"||n.k==="gate"||n.k==="toast")return["end","Cierre de nivel · Level finish"];return null};
  list.forEach(n=>{const k=keyOf(n);if(k&&(!g||g.key!==k[0])){g={key:k[0],name:k[1],ns:[]};gs.push(g)}if(!g){g={key:"misc",name:"Pasos · Steps",ns:[]};gs.push(g)}g.ns.push(n)});return gs}
renderRuta=function(){const fl=curFL(),ns=nodes(),cur=nextNode(),pl=placedLv();
  const lvls=[1,2,3,4,5].map(lv=>{const a=ns.filter(n=>n.lv===lv),d=a.filter(n=>n.done()).length;return{lv,a,d}});
  const nodeBtn=n=>{const isC=n===cur,dn=n.done();return `<button class="btn ${isC?"gold":""}" data-rn="${n.id}" style="text-align:left;justify-content:flex-start;${!dn&&!isC?"opacity:.6":""}">${dn?"✅":isC?"▶️":ICON[n.k]||"·"} ${esc(n.t)} <span class="small muted">· ${esc(n.sub)}</span></button>`};
  const lvBody=({lv,a})=>{if(lv>fl)return `<div class="small muted">Se abre en ${LVN[lv]} · Opens at ${LVN[lv]}.</div>`;if(lv<pl)return `<div class="small muted">Passed by your placement test. Everything here stays open to replay from the buildings.</div>`;if(lv<fl)return `<div class="small muted">Done. Replay anything from the buildings.</div>`;
    return routeGroups(a).map(g=>{const gd=g.ns.filter(n=>n.done()).length,hasCur=g.ns.includes(cur),all=gd===g.ns.length;
      return `<details class="win" ${hasCur||(!all&&!cur)?"open":""} style="padding:6px 10px"><summary style="cursor:pointer;font-weight:700">${all?"✅":hasCur?"▶️":"📁"} ${esc(g.name)} <span class="small muted">· ${gd}/${g.ns.length}</span></summary><div class="stack" style="gap:4px;margin-top:6px">${g.ns.map(nodeBtn).join("")}</div></details>`}).join("")};
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Tu ruta · Your route</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:6px"><div class="small muted">One step at a time, in order. X opens the next step from anywhere.</div>
    ${cur?`<button class="btn gold wide" id="rgoNext">${ICON[cur.k]||"▶️"} Siguiente paso: ${esc(cur.t)}</button>`:`<div class="small">Everything open at ${LVN[fl]} is done.</div>`}</div>
   ${lvls.map(L=>`<div class="win stack" style="gap:6px;border-left:6px solid ${(typeof LVCOL!=="undefined"&&LVCOL[L.lv]?LVCOL[L.lv][0]:"#555")}"><div class="row" style="justify-content:space-between"><b>${LVN[L.lv]} · ${esc(LVES[L.lv])}</b><span class="chip ${L.d===L.a.length||L.lv<pl?"good":""}">${L.lv>fl?"🔒 ":""}${L.lv<pl&&L.d<L.a.length?"✓ placement":L.d+"/"+L.a.length}</span></div>${lvBody(L)}</div>`).join("")}</div>`;
  wireBack();const g=document.getElementById("rgoNext");if(g)g.onclick=()=>cur.go();
  view.querySelectorAll("[data-rn]").forEach(b=>b.onclick=()=>{const n=ns.find(x=>x.id===b.dataset.rn);if(!n)return;if(!n.done()&&n!==cur){toast("Primero: "+(cur?cur.t:"")+". Do the steps in order.");return}n.go()});
  const c=view.querySelector("details[open] .btn.gold");if(c)try{c.scrollIntoView({block:"center"})}catch(e){}};
/* 1: today's plan sits at the top of the menu; the older sections stay below, reachable with LB / RB */
const _rmTD=renderMenu;renderMenu=function(){const r=_rmTD.apply(this,arguments);try{if(!document.getElementById("todayTop")){const top=document.createElement("div");top.id="todayTop";top.className="stack";top.style.gap="8px";
   ["hoyBox","rutaBtn","lifeBtn","barBtn"].forEach(id=>{const e=document.getElementById(id);if(e)top.appendChild(e)});
   const rb=top.querySelector("#rutaBtn"),hb=top.querySelector("#hoyBox");if(rb&&hb)hb.insertAdjacentElement("afterend",rb);
   const row=document.createElement("div");row.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:8px";["lifeBtn","barBtn"].forEach(id=>{const e=top.querySelector("#"+id);if(e){e.classList.remove("wide");row.appendChild(e)}});top.appendChild(row);
   const bar=document.getElementById("secBar"),head=view.firstElementChild;(bar||head).insertAdjacentElement("afterend",top);
   const sec=document.querySelector("#secBar [data-sec]");if(sec)sec.textContent="Hoy";window.scrollTo(0,0);document.scrollingElement.scrollTop=0}}catch(e){console.warn(e)}return r};
