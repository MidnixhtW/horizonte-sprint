/* ---------- 46. Ritmo (attention) and Tu entrenador (learner model), 2026-11-30 ----------
   Builds on the learning director (33) and the memory model (st.mem).
   A  Learner model: every battle answer records its skill (comprender, decir, usar), its lesson, how fast it came
      compared with your own usual speed, and which wrong answer you picked. From that it knows your weak lessons,
      the pairs you mix up, and the phrases you know but still have to think about (not automatic yet).
   B  Tu entrenador: a screen that shows what the game learned about you, plus a 10-question "a tu medida" session
      built from it: weak lessons, mix-ups and slow-but-right phrases. Fluency here means right AND automatic.
   C  Ritmo: watches the last answers. Too easy (right and fast) brings the hardest questions forward and opens a
      speed challenge with a fixed XP reward; too hard (misses piling up) brings a sure one forward; rushing (fast
      misses) gets a calm reminder; a long silence gets a check-in. Nothing random, nothing lost. */
if(!st.lm)st.lm={les:{},sk:{},conf:{},rt:{},slow:{},day:{},rush:0};
const LM46=st.lm;
const SK46={comp:"Comprender · understand",decir:"Decir · say it",usar:"Usar · use it right"};
const skill46=q=>{const t=String(q&&q.q||"");if(/«[^»]+»[^?]*mean|significa/i.test(t))return"comp";if(/say it in spanish|how do you say|cómo se dice|:\s*$/i.test(t))return"decir";return"usar"};
const ew46=(o,k,v,a)=>{o[k]=o[k]==null?v:+(o[k]*(1-a)+v*a).toFixed(3)};
let sv46=0;const save46=()=>{clearTimeout(sv46);sv46=setTimeout(()=>{try{save()}catch(e){}},1200)};
const strip46=t=>String(t||"").replace(/<[^>]+>/g,"").trim();

/* A. learn from every answer */
let q46={b:null,i:-1,t:0};
const _rb46=renderBattle;renderBattle=function(){const r=_rb46.apply(this,arguments);try{const b=battle;if(b&&b.phase==="q"&&(q46.b!==b||q46.i!==b.i)){q46={b,i:b.i,t:performance.now()};idle46(b,b.i)}}catch(e){}return r};
function learn46(q,ok,sec,pick){const it=q.it,id=it.id,sk=skill46(q),td=today(),s=Math.max(.4,Math.min(60,sec));
  const K=LM46.sk[sk]||(LM46.sk[sk]={n:0});K.n++;ew46(K,"acc",ok?1:0,.08);const ratio=s/(K.rt||s);if(ok)ew46(K,"rt",s,.1);
  const Ls=LM46.les[it.lid]||(LM46.les[it.lid]={n:0});Ls.n++;ew46(Ls,"acc",ok?1:0,.25);
  if(ok){ew46(LM46.rt,id,ratio,.5);if(LM46.rt[id]>1.35)LM46.slow[id]=1;else delete LM46.slow[id]}
  else{const p=q.opts&&q.opts[pick],c=q.opts&&q.opts.find(o=>o.ok);if(p&&c){const key=id+"\u0001"+strip46(p.t);const o=LM46.conf[key]||(LM46.conf[key]={n:0,id,c:strip46(c.t),p:strip46(p.t)});o.n++;o.d=td;
      const ks=Object.keys(LM46.conf);if(ks.length>80){ks.sort((a,b)=>LM46.conf[a].n-LM46.conf[b].n).slice(0,ks.length-80).forEach(k=>delete LM46.conf[k])}}
    if(s<1.6)LM46.rush=(LM46.rush||0)+1}
  const D=LM46.day[td]||(LM46.day[td]={n:0,ok:0,fast:0});D.n++;if(ok)D.ok++;if(ok&&ratio<.85)D.fast++;
  const ds=Object.keys(LM46.day).sort();if(ds.length>30)ds.slice(0,ds.length-30).forEach(d=>delete LM46.day[d]);
  save46();return{sk,ratio,s}}
const _an46=answer;answer=function(k){const b=battle;let q=null,i0=-1;try{if(b&&b.phase==="q"){q=b.queue[b.i];i0=b.i}}catch(e){}
  const t0=(q46.b===b&&q46.i===i0)?q46.t:null;const r=_an46.apply(this,arguments);
  try{if(q&&q.it&&!q.recall&&b.phase!=="q"&&t0!=null){const ok=b.pick===k&&b.lastOk!=null?!!b.lastOk:!!(q.opts&&q.opts[k]&&q.opts[k].ok);
    const L=learn46(q,ok,(performance.now()-t0)/1000,k);attend46(b,q,ok,L)}}catch(e){console.warn(e)}return r};

/* C. Ritmo: keep the challenge where your attention lives */
const R46={win:[],esc:0,de:0,rushT:0,ch:null};
const P46=q=>{try{return(q&&q.it&&recallP(q.it.id))??.5}catch(e){return .5}};
function bring46(b,pickFn){const n=b.i+1;if(n>=b.queue.length-1)return false;let best=-1,bv=null;for(let j=n;j<b.queue.length;j++){const v=pickFn(b.queue[j]);if(v!=null&&(bv==null||v>bv)){bv=v;best=j}}
  if(best>n){const [x]=b.queue.splice(best,1);b.queue.splice(n,0,x);return true}return false}
function attend46(b,q,ok,L){if(typeof dirOn==="function"&&!dirOn())return;const now=Date.now(),W=R46.win;W.push({ok,ratio:L.ratio,s:L.s});if(W.length>8)W.shift();
  /* speed challenge in progress */
  if(R46.ch){if(now>R46.ch.end){R46.ch=null}else if(ok&&L.s<5){if(++R46.ch.n>=3){R46.ch=null;gainXP(30);try{sfx.rank()}catch(e){}toast("⚡ ¡Reto cumplido! 3 seguidas y rápidas: +30 XP")}}else R46.ch.n=0}
  const last=k=>W.slice(-k);
  /* too easy: six right in a row, faster than your usual */
  const l6=last(6);if(l6.length===6&&l6.every(x=>x.ok)&&(l6.reduce((a,x)=>a+x.ratio,0)/6<.8||l6.reduce((a,x)=>a+x.s,0)/6<3)&&now-R46.esc>90000){R46.esc=now;
    const moved=bring46(b,x=>1-P46(x)+(skill46(x)==="decir"?.3:0));if(!R46.ch)R46.ch={n:0,end:now+120000};
    toast("⚡ Vas volando. "+(moved?"Lo más difícil va primero. ":"")+"Reto: 3 seguidas en menos de 5 s = +30 XP");return}
  /* too hard: three misses in the last five */
  const l5=last(5);if(l5.filter(x=>!x.ok).length>=3&&now-R46.de>60000){R46.de=now;W.length=0;const moved=bring46(b,x=>P46(x));
    toast(moved?"Tranquilo. Ahora una que ya dominas, y seguimos. (Easy one next.)":"Tranquilo. Lee despacio; los errores también enseñan.");return}
  /* rushing: two fast misses */
  const l4=last(4);if(l4.filter(x=>!x.ok&&x.s<1.6).length>=2&&now-R46.rushT>180000){R46.rushT=now;toast("🐢 Más despacio: lee la pregunta completa. Rushing hides what you know.")}}
function idle46(b,i){setTimeout(()=>{try{if(battle===b&&b.active&&b.i===i&&b.phase==="q"&&!b._idle46&&typeof mode!=="undefined"&&mode==="battle"){b._idle46=1;toast("¿Sigues ahí? Sin afán: piénsalo, o Run para un descanso.")}}catch(e){}},45000)}

/* B. Tu entrenador */
function fluency46(){let seen=0,known=0,auto=0;for(const id in (st.mem||{})){if(!IBY[id])continue;seen++;const p=recallP(id);if(p!=null&&p>=.8){known++;const r=LM46.rt[id];if(r!=null&&r<1)auto++}}return{seen,known,auto}}
function weakLes46(n){return Object.entries(LM46.les).filter(([lid,o])=>o.n>=4&&LBY[lid]&&o.acc<.85).sort((a,b)=>a[1].acc-b[1].acc).slice(0,n)}
function confs46(n){return Object.values(LM46.conf).filter(o=>o.n>=2&&IBY[o.id]).sort((a,b)=>b.n-a.n).slice(0,n)}
function slow46(n){return Object.keys(LM46.slow).filter(id=>IBY[id]).sort((a,b)=>(LM46.rt[b]||0)-(LM46.rt[a]||0)).slice(0,n)}
function insights46(){const out=[],sk=LM46.sk,A=k=>sk[k]&&sk[k].n>=10?sk[k].acc:null;
  const c=A("comp"),d=A("decir"),u=A("usar");
  if(c!=null&&d!=null&&c-d>.12)out.push("Entiendes más de lo que dices: «decir» va "+Math.round((c-d)*100)+" puntos detrás. Your sessions now lean toward saying it.");
  if(d!=null&&c!=null&&d-c>.12)out.push("Dices bien, pero al escuchar o leer se te escapan cosas. More stories will help: they're in the Hoy plan.");
  if(u!=null&&u<.7)out.push("Las reglas de uso (ser/estar, tú/usted, tiempos) son tu punto flojo ahora. The mix-ups below show exactly which.");
  if((LM46.rush||0)>=6)out.push("Cuando fallas rápido, casi siempre es por afán. Slowing down a second wins you points.");
  const f=fluency46();if(f.known>=10)out.push("De "+f.known+" frases que ya sabes, "+f.auto+" te salen en automático. Fluency is that second number.");
  if(!out.length)out.push("Sigue jugando: después de unas 30 respuestas te digo qué aprendí de ti. Keep playing; insights appear after about 30 answers.");
  return out}
function coachItems46(){const pick=[],have=new Set(),add=it=>{if(it&&!have.has(it.id)&&(typeof itemOpen!=="function"||itemOpen(it))){have.add(it.id);pick.push(it)}};
  weakLes46(2).forEach(([lid])=>ITEMS.filter(x=>x.lid===lid).sort((a,b)=>(recallP(a.id)??0)-(recallP(b.id)??0)).slice(0,2).forEach(add));
  confs46(3).forEach(o=>add(IBY[o.id]));slow46(3).forEach(id=>add(IBY[id]));
  if(pick.length<10)Object.keys(st.mem||{}).map(id=>IBY[id]).filter(Boolean).sort((a,b)=>(recallP(a.id)??0)-(recallP(b.id)??0)).forEach(it=>{if(pick.length<10)add(it)});
  return pick.slice(0,10)}
function coachRun46(){const items=coachItems46();if(items.length<4){toast("Juega un poco más y armo tu práctica. Play a bit more first.");return}
  startBattle({mode:"train",title:"A tu medida · Made for you",items:shuffle(items),requeue:true,atk:2,safe:true,coach46:true})}
window.HZcoach=()=>openScreen(coachScreen46);
function coachScreen46(){const sk=LM46.sk,f=fluency46(),days=[];for(let i=13;i>=0;i--){const d=addDays(today(),-i);days.push([d,LM46.day[d]])}
  const bar=(v,col)=>`<div class="bar" style="height:8px"><i style="width:${Math.round((v||0)*100)}%;background:${col}"></i></div>`;
  const cf=confs46(4),wl=weakLes46(3),sl=slow46(5);
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🧠 Tu entrenador</h1>${backBtn("Back")}</div>
   <div class="small muted">What the game has learned from your answers. It uses this to pick your practice.</div>
   <div class="win stack" style="gap:6px"><b>Lo que aprendí de ti</b>${insights46().map(t=>`<div>• ${esc(t)}</div>`).join("")}</div>
   <div class="win stack" style="gap:8px"><b>Tus habilidades · Skills</b>${Object.keys(SK46).map(k=>{const o=sk[k];return `<div class="stack" style="gap:3px"><div class="row" style="justify-content:space-between"><span>${SK46[k]}</span><span class="small muted">${o&&o.n>=5?Math.round(o.acc*100)+"% · "+o.rt.toFixed(1)+" s":"aún sin datos"}</span></div>${bar(o&&o.n>=5?o.acc:0,"#4ad991")}</div>`}).join("")}</div>
   <div class="win stack" style="gap:6px"><b>Fluidez · right and automatic</b><div>Sabes <b>${f.known}</b> frases · <b>${f.auto}</b> te salen en automático (de ${f.seen} vistas).</div>
    <div class="row" style="gap:3px;align-items:flex-end;height:46px">${days.map(([d,o])=>`<div title="${d}" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%"><div style="height:${o&&o.n?Math.round(o.ok/o.n*40):2}px;background:${o&&o.n?"#4ad991":"rgba(255,255,255,.12)"};border-radius:2px"></div><div style="height:${o&&o.n?Math.round(o.fast/o.n*40):0}px;background:#f5c542;border-radius:2px;margin-top:1px"></div></div>`).join("")}</div>
    <div class="small muted">Last 14 days: green = % right, gold = % right and fast for you.</div></div>
   ${cf.length?`<div class="win stack" style="gap:6px"><b>Lo que confundes · Your mix-ups</b>${cf.map(o=>`<div class="stack" style="gap:2px"><div>«${esc(o.p)}» cuando era «${esc(o.c)}» <span class="chip">×${o.n}</span></div><div class="small muted">${esc(strip46(IBY[o.id].why||""))}</div></div>`).join("")}</div>`:""}
   ${wl.length?`<div class="win stack" style="gap:6px"><b>Lecciones flojas · Weak lessons</b>${wl.map(([lid,o])=>`<div class="row" style="justify-content:space-between;gap:8px"><span>${esc(LBY[lid].t)} · ${Math.round(o.acc*100)}%</span><button class="btn sm" data-wl="${esc(lid)}">Practicar</button></div>`).join("")}</div>`:""}
   ${sl.length?`<div class="win stack" style="gap:4px"><b>Casi automáticas · Right, but slow</b><div class="small muted">You get these right but still have to think. Speed comes from seeing them again.</div>${sl.map(id=>`<div class="small">• ${esc(strip46(IBY[id].q))} → ${esc(strip46(IBY[id].a))}</div>`).join("")}</div>`:""}
   <button class="btn gold wide" id="co46">🎯 Práctica a tu medida (10 preguntas)</button></div>`;
  wireBack();document.getElementById("co46").onclick=coachRun46;view.querySelectorAll("[data-wl]").forEach(b=>b.onclick=()=>startTraining(b.dataset.wl));try{document.getElementById("co46").focus()}catch(e){}}
const _ebn46=endButtons;endButtons=function(b,ko){if(b&&b.coach46&&!ko)return `<button class="btn gold wide" id="co46b">🧠 Ver mi entrenador</button><button class="btn wide" data-act="world">Listo · Done</button>`;return _ebn46.apply(this,arguments)};
const _eb46=endBattle;endBattle=function(){const b=battle;const r=_eb46.apply(this,arguments);try{if(b&&b.coach46){const h=view.querySelector("h1");if(h&&!/Knocked/i.test(h.textContent))h.textContent="Práctica a tu medida lista";const c=document.getElementById("co46b");if(c)c.onclick=()=>openScreen(coachScreen46)}}catch(e){}return r};
/* the coach sits in the Hoy box: a bonus row and a link */
const _hb46=hoyBox;hoyBox=function(){let h=_hb46.apply(this,arguments);try{const n=Object.values(LM46.sk).reduce((a,o)=>a+o.n,0);const row=`<div class="row" style="gap:8px;align-items:center;margin-top:2px"><span class="chip" style="min-width:26px;text-align:center">🧠</span><span style="flex:1">${n>=30?"Bonus: práctica a tu medida":"Tu entrenador (learns as you play)"}</span><button class="btn sm" id="hoyK46">${n>=30?"Ver":"Ver"}</button>${n>=30?`<button class="btn sm" id="hoyC46">Practicar</button>`:""}</div>`;
  const k=h.lastIndexOf("</div>");if(k>0)h=h.slice(0,k)+row+h.slice(k)}catch(e){}return h};
const _rm46=renderMenu;renderMenu=function(){const r=_rm46.apply(this,arguments);try{const a=document.getElementById("hoyK46");if(a)a.onclick=()=>openScreen(coachScreen46);const c=document.getElementById("hoyC46");if(c)c.onclick=coachRun46}catch(e){}return r};
window.HZ46ok=true;
