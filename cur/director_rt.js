
/* ---------- 33. Learning director ----------
   Runs in the background and steers practice toward what helps you learn, using the memory model (recallP, half-life per word).
   1 Words you are about to forget come back inside normal battles (spacing, interleaving).
   2 Challenge follows your last 20 answers: a sure win first when it's going rough, harder words when it's easy.
   3 When one activity repeats or answers slip, Emily suggests a different kind of practice. You can say no.
   4 After two or more days away, a five-word warm-up of what faded most.
   5 A toast when a word locks in for a week; a break suggestion after 50 minutes. No guilt, no urgency, no chance. */
if(!st.dir)st.dir={rec:[],acts:[],on:true};
const DIR={sess0:Date.now(),lastNudge:0,breakShown:false,comebackDone:false,lastToWorld:0};
const dirOn=()=>st.dir.on!==false;
const dirAcc=n=>{const r=st.dir.rec.slice(-(n||20));return r.length<8?null:r.reduce((a,b)=>a+b,0)/r.length};
const dirZone=()=>{const a=dirAcc(20);return a==null?"flow":a<.65?"rough":a>.92?"easy":"flow"};
window.HZdir={zone:dirZone,acc:dirAcc,due:n=>dirDue(n||10).map(x=>x.id)};
/* words the model predicts you are losing (recall under 75%), weakest useful ones first */
function dirDue(n,skip){const now=Date.now(),out=[];const mem=st.mem||{};
  for(const id in mem){if(!IBY[id]||(skip&&skip.has(id)))continue;const p=window.recallP?recallP(id):null;if(p==null||p>=.75)continue;out.push({id,p})}
  out.sort((a,b)=>Math.abs(a.p-.55)-Math.abs(b.p-.55));return out.slice(0,n)}
function dirAct(k){st.dir.acts.push(k);if(st.dir.acts.length>12)st.dir.acts.shift()}
/* 1 + 2: shape the items of wild and training battles */
const _sbD=startBattle;startBattle=function(cfg){try{if(dirOn()&&cfg&&!cfg.queue&&Array.isArray(cfg.items)&&(cfg.mode==="wild"||cfg.mode==="train")&&!cfg.hoyR&&!cfg.ig){
    let items=cfg.items.slice();const have=new Set(items.map(it=>it&&it.id));const due=dirDue(cfg.mode==="wild"?2:2,have);let added=0;
    if(items.length>=3)due.forEach((d,k)=>{const it=IBY[d.id];if(!it)return;if(cfg.mode==="wild"){items[items.length-1-k]=it}else{items.splice(Math.min(items.length,3+k*3),0,it)}added++});
    const z=dirZone(),P=it=>(window.recallP&&recallP(it.id))||0;
    if(z==="rough"&&items.length>2){let bi=0;items.forEach((it,i)=>{if(P(it)>P(items[bi]))bi=i});const [b]=items.splice(bi,1);items.unshift(b)}
    if(z==="easy"&&items.length>2&&cfg.mode==="wild"){items.sort((a,b)=>P(a)-P(b))}
    cfg=Object.assign({},cfg,{items,dirAdded:added});if(added&&!st.dir.toldSpacing){st.dir.toldSpacing=1;setTimeout(()=>toast("🧠 Palabras que se te estaban olvidando vuelven en esta pelea. Words you were losing come back here."),900)}}
    dirAct("b:"+((cfg&&cfg.mode)||"?"))}catch(e){console.warn(e)}return _sbD.call(this,cfg)};
/* track every answer; a toast when a word's memory passes one week */
const _recD=record;record=function(id,ok){const h0=(st.mem&&st.mem[id]&&st.mem[id].h)||0;const r=_recD.apply(this,arguments);
  try{st.dir.rec.push(ok?1:0);if(st.dir.rec.length>40)st.dir.rec.shift();const h1=(st.mem&&st.mem[id]&&st.mem[id].h)||0;
    if(dirOn()&&h0<7&&h1>=7&&IBY[id]){const a=String(IBY[id].a||"").replace(/<[^>]+>/g,"").slice(0,40);if(a)setTimeout(()=>toast("🔒 «"+a+"» guardada por una semana · saved for a week"),400)}}catch(e){}return r};
const _ciD=ciStart;ciStart=function(){dirAct("ci");return _ciD.apply(this,arguments)};
const _ltD=ltStart;ltStart=function(){dirAct("lt");return _ltD.apply(this,arguments)};
const _sitD=sitStart;sitStart=function(){dirAct("sit");return _sitD.apply(this,arguments)};
const _tkD=talkScreen;talkScreen=function(){dirAct("talk");return _tkD.apply(this,arguments)};
/* 3: a different kind of practice when one repeats or answers slip */
function dirOptions(){const fl=curFL(),o=[];
  const story=CI.find(x=>x.lv<=fl&&!st.ci.done[x.id]&&VAUD&&(x.id+".mp3") in VAUD);if(story)o.push({k:"ci",t:"🎧 Escucha: "+story.t,sub:"A short story, just listening",go:()=>ciStart(story.id)});
  const fam=typeof FAMLOW==="function"?FAMLOW():null;if(fam&&FAMN[fam])o.push({k:"talk",t:"💬 Habla con "+FAMN[fam][1],sub:"Family talk, one quick exchange",go:()=>openScreen(()=>talkScreen(fam))});
  const lt=LT.find(x=>x.lv<=fl&&!st.lt[x.id]);if(lt)o.push({k:"lt",t:"🧩 Pensar: "+lt.t,sub:"Build sentences step by step",go:()=>ltStart(lt.id)});
  const sit=Object.keys(SIT).find(id=>SIT[id].lv<=fl&&(st.sit&&st.sit[id]||0)<2);if(sit)o.push({k:"sit",t:"🎭 "+SIT[sit].t,sub:"A real conversation; your words change the ending",go:()=>sitStart(sit)});
  return o}
function dirOffer(who,line,opts,why){if(!opts.length)return;DIR.lastNudge=Date.now();
  dialog([{who,t:line}],()=>openScreen(()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">¿Cambiamos? · Switch it up?</h1>${backBtn("Sigo aquí")}</div>
    <div class="small muted">${esc(why)}</div>${opts.map((o,i)=>`<button class="btn ${i===0?"gold":""} wide" data-dir="${i}" style="text-align:left;justify-content:flex-start">${esc(o.t)}<span class="small muted" style="margin-left:6px">· ${esc(o.sub)}</span></button>`).join("")}
    <button class="btn wide" id="dirNo">Sigo con lo mío · Keep doing my thing</button></div>`;
    wireBack();document.getElementById("dirNo").onclick=()=>toWorld();view.querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>opts[+b.dataset.dir].go())}))}
function dirCheck(){if(!dirOn()||typeof mode==="undefined"||mode!=="world"||dlgOpen)return;const now=Date.now();
  /* 5: break after 50 minutes of play, once */
  if(!DIR.breakShown&&now-DIR.sess0>50*60000){DIR.breakShown=true;dialog([{who:"Emily",t:"Llevas un buen rato. Un descanso de cinco minutos ayuda a que se te quede. (You've been at it a while. A five minute break helps it stick.)"}]);return}
  if(now-DIR.lastNudge<15*60000)return;
  const a=st.dir.acts.slice(-3),same=a.length===3&&a.every(x=>x===a[0]),acc10=dirAcc(10),slipping=acc10!=null&&acc10<.55;
  if(!same&&!slipping)return;const last=a[a.length-1]||"";
  const opts=dirOptions().filter(o=>!last.startsWith(o.k)).slice(0,3);
  if(slipping)dirOffer("Emily","Oye, se nota cansancio. ¿Probamos algo distinto un ratico? (You seem tired. Try something different for a bit?)",opts,"Your last answers dipped. A change of activity often helps more than pushing through.");
  else dirOffer("Emily","¿Y si cambiamos de plan? Tengo una idea. (How about a change of plan? I have an idea.)",opts,"Mixing kinds of practice helps the Spanish stick.")}
/* 4: comeback warm-up after two or more days away */
function dirComeback(){if(!dirOn()||DIR.comebackDone)return;DIR.comebackDone=true;const last=st.dir.lastPlay||0;st.dir.lastPlay=Date.now();save();
  if(!last||Date.now()-last<2*86400000)return;const due=dirDue(12).filter(d=>d.p<.6);if(due.length<4)return;
  const items=due.slice(0,5).map(d=>IBY[d.id]).filter(Boolean);
  setTimeout(()=>{if(mode!=="world"||dlgOpen)return;dirOffer("Emily","¡Volviste! ¿Calentamos con cinco palabras que se te estaban olvidando? (You're back! Warm up with five words you were losing?)",[{k:"warm",t:"🔥 Calentamiento: 5 palabras",sub:"About a minute, the words that faded most",go:()=>startBattle({mode:"train",title:"Calentamiento · Warm-up",items:shuffle(items),requeue:true,atk:2,safe:true,hoyR:true})}],"Words fade a little while you're away. One quick pass brings them back.")},2500)}
const _twD=toWorld;toWorld=function(){const r=_twD.apply(this,arguments);try{if(!DIR.comebackDone)dirComeback();else setTimeout(dirCheck,700)}catch(e){}return r};
setInterval(()=>{try{st.dir.lastPlay=Date.now()}catch(e){}},60000);
setTimeout(()=>{try{if(typeof mode!=="undefined"&&mode==="world")dirComeback()}catch(e){}},4000);
const _rmDR=renderMenu;renderMenu=function(){const r=_rmDR.apply(this,arguments);try{const vo=document.getElementById("voBtn");const item=vo&&vo.closest(".item");if(item&&!document.getElementById("dirBtn")){
  item.insertAdjacentHTML("afterend",`<div class="item"><div><span>Coach suggestions</span><div class="small muted">Brings back words you're forgetting, adjusts difficulty, and suggests a change when you stall.</div></div><button class="btn sm" id="dirBtn">${dirOn()?"On":"Off"}</button></div>`);
  document.getElementById("dirBtn").onclick=e=>{st.dir.on=!dirOn();save();e.currentTarget.textContent=dirOn()?"On":"Off"}}}catch(e){}return r};
