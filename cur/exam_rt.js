
/* ---------- 28. Puntaje Horizonte and the level exams ----------
   Puntaje: one number from 0 to 1000 on the SIELE bands (A1 0–249, A2 250–399, B1 400–549, B2 550–699, C1 700–1000).
   Inside your band it rises with route progress, the three conversation checks and your level exam.
   Examen de nivel: a DELE-style check at your level in three parts (listening, reading, writing).
   Pass with 70% overall and at least 50% in every part; passing is now part of moving up. */
const BAND={1:[0,249],2:[250,399],3:[400,549],4:[550,699],5:[700,1000]};
if(!st.exam)st.exam={};if(!st.score)st.score={hist:{}};
const examPass=L=>!!(st.exam[L]&&st.exam[L].pass);
function puntaje(){const fl=curFL(),b=BAND[fl];const ns=nodes().filter(n=>n.lv===fl),route=ns.length?ns.filter(n=>n.done()).length/ns.length:1;
  let w=.5*route;if(fl<5){const R=rubric(fl),f=(m,k)=>Math.min(1,m.n/Math.max(1,m.minN))*Math.min(1,k);w+=.12*f(R.acc,R.acc.v/R.acc.need)+.12*f(R.un,R.un.v/R.un.need)+.08*f(R.sp,R.sp.v?R.sp.need/R.sp.v:0)+.18*(examPass(fl)?1:0)}else w+=.5*Math.min(1,CI.filter(x=>st.ci.done[x.id]).length/CI.length);
  return Math.round(b[0]+(b[1]-b[0])*Math.min(.99,w))}
function puntajeLog(){const td=today(),p=puntaje();st.score.hist[td]=p;const ks=Object.keys(st.score.hist).sort();if(ks.length>60)delete st.score.hist[ks[0]];save();return p}
function puntajeDelta(){const td=today(),ks=Object.keys(st.score.hist).filter(k=>k<td).sort();const prev=ks.length?st.score.hist[ks[ks.length-1]]:null,now=puntaje();return prev==null?0:now-prev}
function scoreBadge(){const p=puntajeLog(),d=puntajeDelta(),fl=curFL(),b=BAND[fl];
  return `<div class="row" id="scoreRow" style="justify-content:space-between;flex-wrap:wrap;gap:6px;align-items:center"><span><b style="font-size:20px">📈 ${p}</b> <span class="small muted">/ 1000 · Puntaje Horizonte</span></span><span class="chip">${LVN[fl]} band ${b[0]}–${b[1]}${d?` · ${d>0?"+":""}${d} hoy`:""}</span></div>
   <div class="small muted">Same scale and bands as the SIELE exam, so you'll know roughly where you'd land if you take it.</div>`}
/* ---- the exam ---- */
let EX=null;
const exPick=(a,n)=>shuffle(a.slice()).slice(0,n);
function examBuild(L){const story=exPick(CI.filter(x=>x.lv===L&&VAUD[x.id+".mp3"]),1)[0]||exPick(CI.filter(x=>x.lv<=L),1)[0];
  const rd=ITEMS.filter(it=>it.kind==="m"&&itemLv(it)===L);const rdES=rd.filter(it=>esPart(it.q));const reading=exPick(rdES.length>=4?rdES:rd,4);
  const wr=[];LT.filter(t=>t.lv<=L).forEach(t=>t.s.forEach(s=>{if(s[1].split(/\s+/).length>=3)wr.push([s[0],s[1]])}));const writing=exPick(wr,2);
    return{L,story,reading,writing,part:0,score:{lis:[0,0],rea:[0,0],wri:[0,0]},i:0}}
function examStart(L){EX=examBuild(L);openScreen(examRender)}
window.HZexam=L=>examStart(L||curFL());window.HZexState=()=>EX;
const PARTS=[["lis","🎧 Comprensión auditiva · Listening"],["rea","📖 Comprensión de lectura · Reading"],["wri","✍️ Expresión escrita · Writing"]];
function exHead(t){return `<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎓 Examen ${LVN[EX.L]} · ${t}</h1><button class="btn sm" id="exQuit">Salir</button></div>`}
function exWire(){const q=document.getElementById("exQuit");if(q)q.onclick=()=>{exStopAll();openScreen(renderMenu)}}
let exAud=null;
function exStopAll(){try{exAud&&exAud.pause()}catch(e){}}
function examRender(){const E=EX;
  if(E.part===-1||E.part==null){}
  if(E.part===0&&E.i===0&&!E.started){view.innerHTML=`<div class="stack">${exHead("Inicio")}<div class="win">About 8 minutes, three parts, DELE style: listening, reading and writing. Pass with 70% overall and at least 50% in each part. You can retake it anytime.</div>
    <div class="win stack" style="gap:4px">${PARTS.map(p=>`<div>${p[1]}</div>`).join("")}</div><button class="btn gold wide" id="exGo">Empezar · Start</button></div>`;exWire();document.getElementById("exGo").onclick=()=>{E.started=1;examRender()};return}
  if(E.part>=PARTS.length)return examEnd();const part=PARTS[E.part][0];
  if(part==="lis"){const S=E.story;if(E.i===0){view.innerHTML=`<div class="stack">${exHead("Listening")}<div class="win">Listen to «${esc(S.t)}». No text this time: just your ears. Play it as many times as you like, then answer.</div>
      <div class="row" style="gap:8px"><button class="btn" id="exPlay">▶️ Escuchar · Play</button><button class="btn gold" id="exNext" style="flex:1">Preguntas · Questions</button></div></div>`;exWire();
     document.getElementById("exPlay").onclick=()=>{exStopAll();const src=VAUD[S.id+".mp3"];if(src){exAud=new Audio(src);exAud.play().catch(()=>{});exAud.ontimeupdate=()=>{}}else{S.s.forEach((l,k)=>setTimeout(()=>{try{sayES(l)}catch(e){}},k*2500))}};
     document.getElementById("exNext").onclick=()=>{exStopAll();E.i=1;examRender()};return}
    const qi=E.i-1;if(qi>=S.q.length){E.part++;E.i=0;return examRender()}const q=S.q[qi];if(!E.opts||E.optsFor!=="l"+qi){E.opts=shuffle(q[1].map((t,k)=>({t,ok:k===0})));E.optsFor="l"+qi}
    return exMC("Listening "+(qi+1)+"/"+S.q.length,q[0],E.opts,ok=>{E.score.lis[1]++;if(ok)E.score.lis[0]++;E.i++;examRender()})}
  if(part==="rea"){const qi=E.i;if(qi>=E.reading.length){E.part++;E.i=0;return examRender()}const it=E.reading[qi];if(!E.opts||E.optsFor!=="r"+qi){E.opts=shuffle([{t:it.a,ok:true}].concat(it.wrong.map(t=>({t,ok:false}))));E.optsFor="r"+qi}
    return exMC("Reading "+(qi+1)+"/"+E.reading.length,it.q,E.opts,ok=>{E.score.rea[1]++;if(ok)E.score.rea[0]++;E.i++;examRender()})}
  if(part==="wri"){const qi=E.i;if(qi>=E.writing.length){return examEnd()}const [en,es]=E.writing[qi];const good=es.split(/\s+/),extra=exPick(["que","de","el","la","por","para","muy","es","está"].filter(w=>!good.includes(w)),2);
    if(!E.tiles||E.tilesFor!==qi){E.tiles=shuffle(good.concat(extra).map((w,k)=>({w,k})));E.built=[];E.tilesFor=qi}
    view.innerHTML=`<div class="stack">${exHead("Writing "+(qi+1)+"/"+E.writing.length)}<div class="win">Write it in Spanish: <b>${esc(en)}</b></div>
     <div class="win" style="min-height:44px;font-size:18px">${E.built.length?esc(E.built.map(t=>t.w).join(" ")):"<span class='muted'>· · ·</span>"}</div>
     <div class="row" style="gap:6px;flex-wrap:wrap">${E.tiles.map((t,k)=>E.built.includes(t)?"":`<button class="btn sm" data-et="${k}">${esc(t.w)}</button>`).join("")}</div>
     <div class="row" style="gap:6px"><button class="btn sm" id="etUndo">⌫ Borrar</button><button class="btn gold" id="etOk" style="flex:1" ${E.built.length?"":"disabled"}>Listo · Done</button></div></div>`;exWire();
    view.querySelectorAll("[data-et]").forEach(b=>b.onclick=()=>{E.built.push(E.tiles[+b.dataset.et]);examRender()});document.getElementById("etUndo").onclick=()=>{E.built.pop();examRender()};
    document.getElementById("etOk").onclick=()=>{const ok=E.built.map(t=>t.w).join(" ")===es;E.score.wri[1]++;if(ok){E.score.wri[0]++;albAdd(es)}st.rub.e.push({l:E.L,k:0,ok:ok?1:0,u:1,ms:0});E.i++;E.tilesFor=null;examRender()};return}
}
function exMC(label,q,opts,cb){view.innerHTML=`<div class="stack">${exHead(label)}<div class="win" style="font-size:18px">${esc(q)}</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-eo="${k}"><span>${esc(o.t)}</span></button>`).join("")}</div></div>`;exWire();
  view.querySelectorAll("[data-eo]").forEach(b=>b.onclick=()=>cb(opts[+b.dataset.eo].ok))}
function examEnd(){const E=EX,S=E.score,pc=k=>S[k][1]?S[k][0]/S[k][1]:0;const parts=PARTS.map(p=>[p,pc(p[0])]);const tot=parts.reduce((a,x)=>a+x[1],0)/parts.length;const pass=tot>=.7&&parts.every(x=>x[1]>=.5);
  const prev=st.exam[E.L];st.exam[E.L]={d:today(),pass:pass||!!(prev&&prev.pass),best:Math.max(tot,prev?prev.best||0:0),last:{tot,parts:parts.map(x=>Math.round(x[1]*100))}};if(pass){gainXP(120);try{sfx.rank()}catch(e){}}save();RN=null;
  view.innerHTML=`<div class="stack">${pass?`<div class="win" style="text-align:center;border:3px double #FFC93C;padding:16px"><div class="pix" style="font-size:12px;color:#FFC93C">CERTIFICADO HORIZONTE</div><h1 class="pix" style="font-size:20px;margin:8px 0">Nivel ${LVN[E.L]}</h1><div>${esc(LVES[E.L])} · ${new Date().toLocaleDateString("es-CO",{day:"numeric",month:"long",year:"numeric"})}</div><div class="small muted" style="margin-top:6px">Listening, reading and writing. Puntaje ${puntaje()} / 1000.</div></div>`:`<h1 class="pix" style="font-size:16px">🎓 Examen ${LVN[E.L]}: casi</h1>`}
   <div class="win stack" style="gap:4px">${parts.map(([p,v])=>`<div class="row" style="justify-content:space-between"><span>${p[1]}</span><span class="chip ${v>=.5?"good":""}">${Math.round(v*100)}%</span></div>`).join("")}<div class="row" style="justify-content:space-between"><b>Total</b><b>${Math.round(tot*100)}%</b></div></div>
   <div class="small muted">${pass?"+120 XP. The exam now counts toward moving up a level, along with the bosses and the three checks.":"You need 70% overall and 50% in every part. Retake it anytime: each try draws new questions."}</div>
   <button class="btn gold wide" id="exDone">${pass?"¡Listo!":"Back"}</button>${pass?"":`<button class="btn wide" id="exAgain">Intentar otra vez · Retake</button>`}</div>`;
  document.getElementById("exDone").onclick=()=>openScreen(renderMenu);const a=document.getElementById("exAgain");if(a)a.onclick=()=>examStart(E.L)}
/* the exam is part of moving up (levels you already reached are kept) */
const _gateX=gateOK;gateOK=function(L){if(st.prog.gate[L])return true;if(!examPass(L))return false;return _gateX(L)};
/* route: an exam step before each level gate */
const _rNX=routeNodes;routeNodes=function(){const out=_rNX();[1,2,3,4].forEach(lv=>{const i=out.findIndex(n=>n.id==="g"+lv);const node={k:"exam",id:"x"+lv,lv,t:"Examen de nivel "+LVN[lv],sub:"Listening, reading, writing · 70% to pass",done:()=>examPass(lv)||curFL()>lv,go:()=>examStart(lv)};if(i>=0)out.splice(i,0,node);else out.push(node)});return out};
RN=null;ICON.exam="🎓";
/* score on the Hoy card; exam row on the level checks */
const _rmPX=renderMenu;renderMenu=function(){const r=_rmPX.apply(this,arguments);try{const h=document.getElementById("hoyBox");if(h&&!document.getElementById("scoreRow"))h.insertAdjacentHTML("afterbegin",scoreBadge());
  const rb=document.getElementById("rubBox"),fl=curFL();if(rb&&fl<5&&!document.getElementById("exRow")){const ok=examPass(fl);rb.insertAdjacentHTML("beforeend",`<div class="row" id="exRow" style="gap:8px;align-items:center"><span class="chip ${ok?"good":""}" style="min-width:26px;text-align:center">${ok?"✓":"·"}</span><div style="flex:1"><b>Examen de nivel ${LVN[fl]}</b> <span class="small">${st.exam[fl]&&st.exam[fl].best?"best "+Math.round(st.exam[fl].best*100)+"%":"not taken"}</span><div class="small muted">70% overall, 50% in each part</div></div><button class="btn sm gold" id="exTake">${ok?"Retake":"Take it"}</button></div>`);document.getElementById("exTake").onclick=()=>examStart(fl)}}catch(e){console.warn(e)}return r};
