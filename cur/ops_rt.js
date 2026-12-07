/* ---------- 47. Operaciones: rapid fluency, military method, 2026-11-30 ----------
   Built from the military-language-ops skill (evidence grades in its research.md).
   A  Informe (after-action review, grade A): after each battle, your own misses with the reason, then a re-run while the answer is fresh.
   B  Equipo (spacing made visible): three phrases you carry; durability is your recall, Repaso repairs it, using them pays.
   C  Aseguradas (overlearning, grade B): a known phrase locks after two more right answers on later days.
   D  Operación Puente (DLI Bridge lessons, grade B): every 5 rooms cleared opens a review-only op, interleaved.
   E  Oído costeño (many-voice listening, grade A): hear a recorded voice, pick what was said, rotating speakers.
   F  Patrones (DLI Lesson 1 drill): statement, then the yes/no question, then the open question.
   G  Campaña de 30 días: phases from the DLI order and the user's 30-day plan, daily orders, and field ops for real conversations.
   Nothing random is sold or wagered; every drill is chosen, never sprung. Recorded voices only, never the device voice. */
if(!st.ops)st.ops={};const O47=st.ops;
O47.gear=O47.gear||[];O47.lk=O47.lk||{};O47.br=O47.br||0;O47.ear=O47.ear||{v:{},ln:{}};O47.log=O47.log||{};O47.field=O47.field||[];O47.pat=O47.pat||{};
if(!O47.start)O47.start=today();
let sv47=0;const save47=()=>{clearTimeout(sv47);sv47=setTimeout(()=>{try{save()}catch(e){}},800)};
const strip47=t=>String(t==null?"":t).replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
const P47=id=>{try{const p=recallP(id);return p==null?null:p}catch(e){return null}};
const open47=it=>it&&(typeof itemOpen!=="function"||itemOpen(it));
function log47(k,n){const td=today(),D=O47.log[td]||(O47.log[td]={});D[k]=(D[k]||0)+(n||1);const ds=Object.keys(O47.log).sort();if(ds.length>45)ds.slice(0,ds.length-45).forEach(d=>delete O47.log[d]);save47()}
const day47=()=>O47.log[today()]||{};
const bar47=(v,col)=>`<div class="bar" style="height:8px"><i style="width:${Math.round(Math.max(0,Math.min(1,v||0))*100)}%;background:${col}"></i></div>`;
const pcol47=p=>p==null?"#888":p>=.8?"#4ad991":p>=.6?"#f5c542":"#ff6b6b";

/* C. Aseguradas: overlearning. Known (recall 80%+) and right again on a later day, twice, locks the phrase. */
const locked47=id=>!!(O47.lk[id]&&O47.lk[id].n>=2);
const _rec47=record;record=function(id,ok){let p0=null;try{if(IBY[id])p0=P47(id)}catch(e){}const r=_rec47.apply(this,arguments);
  try{if(IBY[id]){const td=today(),k=O47.lk[id]||{n:0,d:""};
    if(ok&&p0!=null&&p0>=.8&&k.d!==td){k.n++;k.d=td;O47.lk[id]=k;if(k.n===2){log47("lock");setTimeout(()=>toast("🔒 Asegurada: «"+es47(IBY[id]).slice(0,40)+"». Overlearned, it will fade slower."),400)}}
    else if(!ok&&O47.lk[id]){k.n=Math.max(0,k.n-1);O47.lk[id]=k}
    if(ok&&O47.gear.includes(id)&&typeof battle!=="undefined"&&battle&&battle.active&&!battle._gear47){battle._gear47=1;gainXP(5);setTimeout(()=>toast("🛡️ Usaste tu equipo: +5 XP"),300)}
    save47()}}catch(e){console.warn(e)}return r};

/* A. Informe: log each first attempt, then a debrief on the result screen */
const _an47=answer;answer=function(k){const b=battle;let q=null;try{if(b&&b.phase==="q")q=b.queue[b.i]}catch(e){}
  const r=_an47.apply(this,arguments);
  try{if(q&&q.it&&b&&b.phase!=="q"){const id=q.it.id;b.aar47=b.aar47||{};if(!(id in b.aar47)){const ok=!!b.lastOk,right=(q.opts||[]).find(o=>o.ok);
    b.aar47[id]={ok,sk:typeof skill46==="function"?skill46(q):"usar",q:strip47(q.q),pick:q.recall?(ok?"":"(no salió)"):strip47(q.opts&&q.opts[k]&&q.opts[k].t),right:strip47(right&&right.t),why:strip47(q.why||q.it.why||"")}}}}catch(e){console.warn(e)}return r};
const SKN47={comp:"Comprender",decir:"Decir",usar:"Usar"};
function aarHTML47(b){const L0=Object.entries(b.aar47||{});if(L0.length<3)return"";const ok=L0.filter(([,x])=>x.ok).length,miss=L0.filter(([,x])=>!x.ok);
  const sk={};L0.forEach(([,x])=>{const o=sk[x.sk]||(sk[x.sk]={n:0,ok:0});o.n++;if(x.ok)o.ok++});
  const goal=b.mode==="boss"?"Sostener la conversación: "+b.title:b.lid&&LBY[b.lid]?"Dominar «"+LBY[b.lid].t+"»":b.title;
  const lockT=(day47().lock||0);
  return `<div class="win stack" id="aar47" style="gap:8px;text-align:left"><b>📋 Informe · After-action review</b>
   <div><span class="muted small">Objetivo</span><br>${esc(goal)}</div>
   <div><span class="muted small">Resultado</span><br>${ok} de ${L0.length} a la primera (${Math.round(ok/L0.length*100)}%) ${Object.entries(sk).map(([k,o])=>`<span class="chip ${o.ok===o.n?"good":""}">${SKN47[k]||k} ${o.ok}/${o.n}</span>`).join(" ")}</div>
   ${miss.length?`<div class="stack" style="gap:6px"><span class="muted small">Por qué · what went wrong</span>${miss.slice(0,5).map(([,x])=>`<div class="stack" style="gap:2px;border-left:3px solid #ff6b6b;padding-left:8px"><div>${esc(x.q)}</div>${x.pick?`<div class="small">Elegiste: <s>${esc(x.pick)}</s></div>`:""}<div class="small">Era: <b>${esc(x.right)}</b></div>${x.why?`<div class="small muted">${esc(x.why)}</div>`:""}</div>`).join("")}</div>`:""}
   <div><span class="muted small">Siguiente</span><br>${miss.length?"Estas vuelven en tu Repaso. Repetirlas ahora, con la respuesta fresca, las fija mejor.":"Sin fallos. Next: speed (Ritmo) or an Operación Puente."}${lockT?` · 🔒 ${lockT} aseguradas hoy`:""}</div>
   ${miss.length?`<button class="btn gold wide" id="aarGo47">🔁 Repetir los fallos ahora (${miss.length})</button>`:""}</div>`}
function aarRun47(b){const its=Object.keys(b.aar47||{}).filter(id=>!b.aar47[id].ok).map(id=>IBY[id]).filter(Boolean);if(!its.length)return;log47("aar");
  startBattle({mode:"train",title:"Repaso del informe",items:shuffle(its),requeue:true,atk:2,safe:true,ops47:"aar"})}
function aarInject47(b){try{if(!b||!b.aar47||document.getElementById("aar47"))return;const h=view.querySelector("h1");if(!h)return;const html=aarHTML47(b);if(!html)return;
  const anchor=h.parentElement&&h.parentElement.querySelector("p.muted")||h;anchor.insertAdjacentHTML("afterend",html);const g=document.getElementById("aarGo47");if(g)g.onclick=()=>aarRun47(b)}catch(e){console.warn(e)}}

/* end of battle: debrief, plus the ops modes' own buttons and rewards */
const _ebn47=endButtons;endButtons=function(b,ko){if(b&&b.ops47&&!ko)return `<button class="btn gold wide" id="ops47b">🎖️ Volver a Operaciones</button><button class="btn wide" data-act="world">Listo · Done</button>`;return _ebn47.apply(this,arguments)};
const _eb47=endBattle;endBattle=function(){const b=battle;const r=_eb47.apply(this,arguments);
  try{if(b){if(b.ops47&&st.stars&&"undefined" in st.stars)delete st.stars["undefined"];
      if(b.ops47&&!(st.hp<=0)){const fv=Object.values(b.firstTry||{}),acc=fv.length?fv.filter(Boolean).length/fv.length:0;
        if(b.ops47==="bridge"&&acc>=.7&&b.brN>O47.br){O47.br=b.brN;gainXP(60);log47("bridge");setTimeout(()=>toast("🌉 Operación Puente "+b.brN+" cumplida: +60 XP"),300)}
        if(b.ops47==="gear")log47("repair");
        const h=view.querySelector("h1");if(h&&!/Knocked/i.test(h.textContent))h.textContent=b.ops47==="bridge"?(acc>=.7?"Puente cruzado":"Puente: casi. 70% abre el siguiente"):b.ops47==="gear"?"Equipo reparado":"Fallos repasados"}
      const fix=()=>{aarInject47(b);const c=document.getElementById("ops47b");if(c)c.onclick=()=>openScreen(opsScreen47)};fix();
      if(typeof screen==="function"){const sc=screen;screen=function(){const x=sc.apply(this,arguments);fix();return x}}save47()}}catch(e){console.warn(e)}return r};

/* B. Equipo */
const es47=it=>{const m=String(it.q||"").match(/«([^»]+)»/);return strip47(m&&!/[a-z]{3,} [a-z]{3,}.*mean/i.test(m[1])?m[1]:it.a)};
const wc47=it=>es47(it).split(/s+/).length;
const gearItems47=()=>O47.gear.map(id=>IBY[id]).filter(Boolean);
function gearCands47(){return Object.keys(st.mem||{}).map(id=>IBY[id]).filter(it=>it&&open47(it)&&!O47.gear.includes(it.id)&&es47(it).length<=60&&(P47(it.id)||0)>=.8)
  .sort((a,b)=>(wc47(b)>1?1:0)-(wc47(a)>1?1:0)||(locked47(b.id)?1:0)-(locked47(a.id)?1:0)||(P47(b.id)||0)-(P47(a.id)||0)).slice(0,12)}
function gearAuto47(){if(O47.gear.length)return;gearCands47().slice(0,3).forEach(it=>O47.gear.push(it.id))}
const gearWorst47=()=>{const g=gearItems47();return g.length?Math.min(...g.map(it=>P47(it.id)??0)):null};
function gearRepair47(){const g=gearItems47(),have=new Set(g.map(x=>x.id));const extra=Object.keys(st.mem||{}).map(id=>IBY[id]).filter(it=>it&&open47(it)&&!have.has(it.id)).sort((a,b)=>(P47(a.id)??0)-(P47(b.id)??0)).slice(0,Math.max(0,8-g.length));
  const its=g.concat(extra);if(its.length<3){toast("Aprende unas frases más primero. Learn a few more phrases first.");return}startBattle({mode:"train",title:"Reparar equipo",items:shuffle(its),requeue:true,atk:2,safe:true,ops47:"gear"})}
function gearScreen47(){gearAuto47();const g=gearItems47(),c=gearCands47();
  const row=(it,inSlot)=>{const p=P47(it.id);return `<div class="stack" style="gap:3px"><div class="row" style="justify-content:space-between;gap:8px"><span style="flex:1"><b>${esc(es47(it))}</b><br><span class="small muted">${esc(strip47(it.q)).slice(0,70)}</span></span>${locked47(it.id)?`<span class="chip good">🔒</span>`:""}<button class="btn sm" data-${inSlot?"un":"eq"}47="${esc(it.id)}">${inSlot?"Quitar":"Equipar"}</button></div>${bar47(p,pcol47(p))}<div class="small muted">Durabilidad ${p==null?"?":Math.round(p*100)+"%"}</div></div>`};
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🎒 Tu equipo</h1>${backBtn("Back")}</div>
   <div class="small muted">Three phrases you carry. Durability is how likely you are to remember each one right now, so it wears down with time. Repaso repairs it. Using an equipped phrase right in a battle pays +5 XP.</div>
   <div class="win stack" style="gap:10px"><b>Equipado (${g.length}/3)</b>${g.length?g.map(it=>row(it,true)).join(""):`<div class="muted">Vacío. Equip a phrase you already know below.</div>`}
    ${g.length?`<button class="btn gold wide" id="rep47">🔧 Reparar equipo</button>`:""}</div>
   <div class="win stack" style="gap:10px"><b>Frases que ya sabes</b>${c.length?c.map(it=>row(it,false)).join(""):`<div class="muted">When a phrase reaches 80% recall it shows up here.</div>`}</div>
   <button class="btn wide" id="ops47g">🎖️ Operaciones</button></div>`;
  wireBack();const rp=document.getElementById("rep47");if(rp)rp.onclick=gearRepair47;document.getElementById("ops47g").onclick=()=>openScreen(opsScreen47);
  view.querySelectorAll("[data-eq47]").forEach(x=>x.onclick=()=>{if(O47.gear.length>=3){toast("Quita una primero. Remove one first.");return}O47.gear.push(x.dataset.eq47);save47();gearScreen47()});
  view.querySelectorAll("[data-un47]").forEach(x=>x.onclick=()=>{O47.gear=O47.gear.filter(id=>id!==x.dataset.un47);O47.gearOff=1;save47();gearScreen47()})}

/* D. Operación Puente */
const cleared47=()=>L.filter(l=>(st.stars[l.id]||0)>=1&&ITEMS.some(it=>it.lid===l.id));
const brAvail47=()=>Math.floor(cleared47().length/5)>O47.br;
function bridgeRun47(){const ls=cleared47();if(Math.floor(ls.length/5)<=O47.br){toast("Despeja 5 salas para abrir el próximo Puente. Clear 5 rooms first.");return}
  const n=O47.br+1,per={},out=[];const pool=ITEMS.filter(it=>open47(it)&&ls.some(l=>l.id===it.lid)).sort((a,b)=>(P47(a.id)??.5)-(P47(b.id)??.5));
  for(const it of pool){if(out.length>=12)break;if((per[it.lid]||0)>=2)continue;per[it.lid]=(per[it.lid]||0)+1;out.push(it)}
  startBattle({mode:"train",title:"Operación Puente "+n+" · solo repaso",items:shuffle(out),requeue:true,atk:3,safe:true,ops47:"bridge",brN:n})}

/* drill runner for Oído and Patrones */
function drill47(cfg){const D={i:0,ok:0,res:[]};const R=cfg.rounds;
  const draw=()=>{if(D.i>=R.length)return done();const r=R[D.i];
    view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">${esc(cfg.title)}</h1><span class="chip">${D.i+1}/${R.length}</span></div>
     ${r.pre?`<div class="small muted">${r.pre}</div>`:""}${r.play?`<button class="btn wide" id="pl47">🔊 Escuchar otra vez</button>`:""}
     <div class="win"><b>${r.q}</b></div><div class="stack" style="gap:6px" id="op47">${r.opts.map((o,j)=>`<button class="btn wide" data-o47="${j}" style="text-align:left;text-transform:none">${esc(o.t)}</button>`).join("")}</div>
     <div id="fb47"></div><button class="btn sm" id="qt47">Salir · Quit</button></div>`;
    const pl=()=>{try{playLine(r.play)}catch(e){}};if(r.play){setTimeout(pl,250);document.getElementById("pl47").onclick=pl}
    document.getElementById("qt47").onclick=()=>openScreen(opsScreen47);
    const bs=[...view.querySelectorAll("[data-o47]")];try{bs[0].focus()}catch(e){}
    bs.forEach(x=>x.onclick=()=>{if(D.lock)return;D.lock=1;const j=+x.dataset.o47,ok=!!r.opts[j].ok;if(ok)D.ok++;D.res.push(ok);try{(ok?sfx.ok:sfx.bad)()}catch(e){}
      bs.forEach((y,m)=>{y.disabled=true;if(r.opts[m].ok)y.style.borderColor="#4ad991";else if(m===j)y.style.borderColor="#ff6b6b"});
      try{r.on&&r.on(ok)}catch(e){}
      document.getElementById("fb47").innerHTML=`<div class="win stack" style="gap:4px;border-color:${ok?"#4ad991":"#ff6b6b"}!important"><b>${ok?"¡Eso!":"Casi."}</b>${r.why?`<div class="small">${r.why}</div>`:""}<button class="btn gold wide" id="nx47">Siguiente</button></div>`;
      const nx=document.getElementById("nx47");nx.onclick=()=>{D.lock=0;D.i++;draw()};try{nx.focus()}catch(e){}})};
  const done=()=>{const pct=R.length?D.ok/R.length:0;const xp=pct>=.7?(cfg.xp||20):0;if(xp)gainXP(xp);try{cfg.done&&cfg.done(pct)}catch(e){}save47();
    view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:15px">${esc(cfg.title)}</h1><div style="font-size:22px">${D.ok} / ${R.length}</div>
     <div class="muted">${xp?"+"+xp+" XP. ":"70% earns the XP. "}${cfg.after?cfg.after(pct):""}</div>
     <button class="btn gold wide" id="ag47">${esc(cfg.againLabel||"Otra ronda")}</button>${cfg.noOps?"":`<button class="btn wide" id="bk47">🎖️ Operaciones</button>`}</div>`;
    document.getElementById("ag47").onclick=cfg.again;{const bk=document.getElementById("bk47");if(bk)bk.onclick=()=>openScreen(opsScreen47)}try{document.getElementById("ag47").focus()}catch(e){}};
  openScreen(draw)}

/* E. Oído costeño */
const VL47=(__VLINES47__).filter(x=>VMAP[x[0]]);
const WHO47={rina:"Señorita Rina",baye:"Baye",fredo:"Fredo",tari:"Tari",tachi:"Tachi",emily:"Emily",claudia:"Claudia",mechi:"Mechi",taxi:"Taxista",doc:"Doctor",santi:"Santi"};
const TIPS47=["En la Costa la s final se suaviza o se pierde: «ehto», «lo' pelao'». Si no oyes la s, el resto de la frase te dice si es plural.","La d entre vocales se cae: «cansao», «pescao», «to'».","«Pa'» es para: «pa' la playa», «pa'lante».","A veces la r suena como l: «puelta» por puerta.","Cada voz suena distinta. Understanding many voices is what carries over to the street."];
const words47=t=>new Set(t.toLowerCase().replace(/[¿?¡!.,;:«»"]/g,"").split(/\s+/).filter(w=>w.length>2));
function earRounds47(n){const byV={};VL47.forEach(x=>{(byV[x[2]]=byV[x[2]]||[]).push(x)});const vs=shuffle(Object.keys(byV));if(!vs.length)return[];
  const out=[];let k=0,guard=0;while(out.length<n&&guard++<200){const v=vs[k++%vs.length];const ls=byV[v].slice().sort((a,b)=>((O47.ear.ln[a[0]]||0)-(O47.ear.ln[b[0]]||0))||Math.random()-.5);
    const t=ls.find(x=>!out.some(o=>o.play===x[0]));if(!t)continue;const w=words47(t[0]);
    const ds=shuffle(VL47.filter(x=>x[0]!==t[0]).map(x=>{let s=0;words47(x[0]).forEach(y=>{if(w.has(y))s+=2});return{x,s:s-Math.abs(x[0].length-t[0].length)/12}}).sort((a,b)=>b.s-a.s).slice(0,6)).slice(0,2).map(o=>o.x[0]);
    const who=WHO47[t[1]]||"Voz de Cartagena";
    out.push({play:t[0],pre:"🎙️ "+esc(who)+" · "+esc(pick(TIPS47)),q:"¿Qué dijo? · What did you hear?",opts:shuffle([{t:t[0],ok:true}].concat(ds.map(d=>({t:d,ok:false})))),
      why:"Dijo: «"+esc(t[0])+"»",on:ok=>{const V=O47.ear.v[t[2]]||(O47.ear.v[t[2]]={n:0,ok:0,who:t[1]});V.n++;if(ok)V.ok++;O47.ear.ln[t[0]]=(O47.ear.ln[t[0]]||0)+(ok?1:0)}})}
  return out}
function earRun47(){if(st.prog&&st.prog.voice===false){toast("Turn voices on in Settings first. Las voces están apagadas.");return}const R=earRounds47(8);if(R.length<4){toast("No hay suficientes voces grabadas.");return}
  log47("ear");drill47({title:"👂 Oído costeño",rounds:R,xp:20,again:earRun47,after:()=>{const vs=Object.values(O47.ear.v).filter(v=>v.n>=3);return vs.length?"Voces: "+vs.map(v=>(WHO47[v.who]||"Voz")+" "+Math.round(v.ok/v.n*100)+"%").join(" · "):""}})}

/* F. Patrones: statement → yes/no question → open question */
const PAT47=[
 ["La señorita Rina tiene hambre.","Señorita Rina is hungry.","¿La señorita Rina tiene hambre?",["¿La señorita Rina tienes hambre?","¿La señorita Rina tiene hambrienta?"],"¿Quién tiene hambre?",["¿Qué tiene hambre?","¿Dónde tiene hambre?"],"Tener hambre = to be hungry. Quién asks for a person."],
 ["Fredo va a la playa mañana.","Fredo is going to the beach tomorrow.","¿Fredo va a la playa mañana?",["¿Fredo vas a la playa mañana?","¿Fredo ir a la playa mañana?"],"¿Adónde va Fredo mañana?",["¿Qué va Fredo mañana?","¿Cuánto va Fredo mañana?"],"Ir: va for él. Adónde (a dónde) asks where to."],
 ["Tachi quiere un tinto.","Tachi wants a black coffee.","¿Tachi quiere un tinto?",["¿Tachi quiero un tinto?","¿Tachi quiere una tinto?"],"¿Qué quiere Tachi?",["¿Quién quiere Tachi?","¿Cómo quiere Tachi?"],"Querer: e→ie, quiere. Qué asks for a thing. Tinto is el, it's coffee."],
 ["Baye está en el mercado de Bazurto.","Baye is at Bazurto market.","¿Baye está en el mercado de Bazurto?",["¿Baye es en el mercado de Bazurto?","¿Baye estás en el mercado de Bazurto?"],"¿Dónde está Baye?",["¿Adónde está Baye?","¿Cuál está Baye?"],"Location uses estar. Dónde = where something is; adónde = where to."],
 ["Tari tiene veintitrés años.","Tari is twenty-three.","¿Tari tiene veintitrés años?",["¿Tari es veintitrés años?","¿Tari tienen veintitrés años?"],"¿Cuántos años tiene Tari?",["¿Cuántas años tiene Tari?","¿Qué años tiene Tari?"],"Age uses tener. Años is masculine: cuántos."],
 ["Ustedes van al centro a las cinco.","You all are going downtown at five.","¿Ustedes van al centro a las cinco?",["¿Vosotros vais al centro a las cinco?","¿Ustedes va al centro a las cinco?"],"¿A qué hora van ustedes al centro?",["¿Qué hora van ustedes al centro?","¿Cuándo hora van ustedes al centro?"],"Colombia uses ustedes, never vosotros. A qué hora asks what time."],
 ["Emily puede venir el sábado.","Emily can come on Saturday.","¿Emily puede venir el sábado?",["¿Emily puedo venir el sábado?","¿Emily pode venir el sábado?"],"¿Cuándo puede venir Emily?",["¿Cuánto puede venir Emily?","¿Cuál puede venir Emily?"],"Poder: o→ue, puede. Cuándo asks when."],
 ["El taxi cuesta quince mil pesos.","The taxi costs fifteen thousand pesos.","¿El taxi cuesta quince mil pesos?",["¿El taxi costa quince mil pesos?","¿El taxi cuestan quince mil pesos?"],"¿Cuánto cuesta el taxi?",["¿Cuánta cuesta el taxi?","¿Qué cuesta el taxi cuánto?"],"Costar: o→ue, cuesta. Cuánto asks how much."],
 ["Nosotros vamos a ver el partido del Real Cartagena.","We're going to watch the Real Cartagena game.","¿Ustedes van a ver el partido del Real Cartagena?",["¿Ustedes vamos a ver el partido del Real Cartagena?","¿Ustedes van a viendo el partido del Real Cartagena?"],"¿Qué van a ver ustedes?",["¿Quién van a ver ustedes?","¿Cuál van a ver ustedes?"],"Asking them, nosotros becomes ustedes: van. Ir a + infinitive = going to."],
 ["La señorita Rina necesita ayuda en la cocina.","Señorita Rina needs help in the kitchen.","¿La señorita Rina necesita ayuda en la cocina?",["¿La señorita Rina necesitas ayuda en la cocina?","¿La señorita Rina necesita a ayuda en la cocina?"],"¿Qué necesita la señorita Rina?",["¿Quién necesita la señorita Rina?","¿Cuánta necesita la señorita Rina?"],"Necesitar + noun, no a. Qué asks for a thing."],
 ["Hace mucho calor en Getsemaní.","It's very hot in Getsemaní.","¿Hace mucho calor en Getsemaní?",["¿Está mucho calor en Getsemaní?","¿Es mucho calor en Getsemaní?"],"¿Qué tiempo hace en Getsemaní?",["¿Cómo tiempo hace en Getsemaní?","¿Cuál tiempo está en Getsemaní?"],"Weather uses hacer: hace calor. Qué tiempo hace = what's the weather like."],
 ["Tachi vive cerca de la Torre del Reloj.","Tachi lives near the Clock Tower.","¿Tachi vive cerca de la Torre del Reloj?",["¿Tachi viva cerca de la Torre del Reloj?","¿Tachi vives cerca de la Torre del Reloj?"],"¿Dónde vive Tachi?",["¿Adónde vive Tachi?","¿Quién vive Tachi?"],"Vivir: vive for ella. Dónde asks where someone is or lives."]];
function patRun47(){const sets=shuffle(PAT47.map((x,i)=>[x,i])).sort((a,b)=>(O47.pat[a[1]]||0)-(O47.pat[b[1]]||0)).slice(0,4);const R=[];
  sets.forEach(([p,i])=>{const pre=`«${esc(p[0])}»<br><span class="small">${esc(p[1])}</span>`;
    R.push({pre,q:"1 · Hazla pregunta · Turn it into a question",opts:shuffle([{t:p[2],ok:true}].concat(p[3].map(t=>({t,ok:false})))),why:esc(p[6])});
    R.push({pre,q:"2 · Pregunta por el dato · Ask for the missing piece",opts:shuffle([{t:p[4],ok:true}].concat(p[5].map(t=>({t,ok:false})))),why:esc(p[6]),on:ok=>{if(ok)O47.pat[i]=(O47.pat[i]||0)+1}})});
  log47("pat");drill47({title:"🔁 Patrones",rounds:R,xp:20,again:patRun47,after:()=>"Say each question out loud before you pick. That turns recognition into speech."})}

/* G. Campaña de 30 días */
const PH47=[
 {n:"Fase 1 · Estructura y supervivencia",d:"Days 1 to 10. Present tense, ser and estar, tener, hay, ir a + infinitive (DLI Lessons 1 to 6). Hear it first, then drill.",o:[["Un paso en tu ruta","route"],["Oído costeño: una ronda","ear"],["Patrones: una ronda","pat"]]},
 {n:"Fase 2 · Conversación y escucha",d:"Days 11 to 20. Pasts and time (DLI Lessons 16 to 19). Catch the key nouns and verbs; don't translate every word.",o:[["Un paso en tu ruta","route"],["Una historia","story"],["Oído costeño: una ronda","ear"]]},
 {n:"Fase 3 · Hablar y retener",d:"Days 21 to 30 and after. Commands, subjunctive and conditional to understand when you hear them; review every day so early gains stick.",o:[["Un paso en tu ruta","route"],["Repaso de 3 minutos","review"],["Equipo al 80% o más","gear"],["Operación de campo (opcional)","field"]]}];
const cday47=()=>Math.max(1,dayDiff(O47.start,today())+1);
const phase47=()=>cday47()<=10?0:cday47()<=20?1:2;
function orderDone47(k){const D=day47(),td=today();try{if(k==="route")return typeof hoyState==="function"&&hoyState().route;if(k==="story")return st.ci&&st.ci.day===td;if(k==="review")return typeof hoyState==="function"&&hoyState().review;
  if(k==="gear"){const w=gearWorst47();return w!=null&&w>=.8}if(k==="field")return O47.field.some(f=>f.d===td);return (D[k]||0)>=1}catch(e){return false}}
const FIELD47=[["talk","Hablé 5+ minutos en español con alguien","Talked 5+ minutes in Spanish with someone"],["group","Fui a un grupo de conversación","Went to a conversation group"],["family","Llamada o mensaje de voz con la familia","Call or voice message with the family"]];
function field47(k){const td=today(),first=!O47.field.some(f=>f.d===td);O47.field.push({d:td,k});if(O47.field.length>200)O47.field.shift();if(first){gainXP(25);toast("🗺️ Operación de campo registrada: +25 XP")}else toast("🗺️ Registrada.");save47();opsScreen47()}

/* hub */
window.HZops=()=>openScreen(opsScreen47);
function opsScreen47(){gearAuto47();const d=cday47(),P=PH47[phase47()],lk=Object.keys(O47.lk).filter(id=>locked47(id)&&IBY[id]).length,w=gearWorst47(),cl=cleared47().length;
  const ord=P.o.map(([t,k])=>{const ok=orderDone47(k);return `<div class="row" style="gap:8px;align-items:center"><span class="chip ${ok?"good":""}" style="min-width:26px;text-align:center">${ok?"✓":"·"}</span><span>${esc(t)}</span></div>`}).join("");
  const fieldN=O47.field.length;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🎖️ Operaciones</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>Campaña · Día ${d>30?"30+":d} de 30</b><span class="chip">${esc(P.n)}</span></div>${bar47(Math.min(30,d)/30,"#f5c542")}
    <div class="small muted">${esc(P.d)}</div><b class="small">Órdenes de hoy</b>${ord}
    ${d>30?`<div class="small">Campaña completa. Day 30 means ready for survival situations. Fluency is hundreds of hours more, and you keep going in Fase 3.</div><button class="btn sm" id="rs47">Nueva campaña</button>`:""}</div>
   ${(()=>{try{const n=nextNode();return n?`<button class="btn gold wide" id="nx47h">▶️ Siguiente paso: ${esc(n.t)}</button>`:""}catch(e){return ""}})()}<div class="win stack" style="gap:8px"><b>Entrenamiento</b>
    <button class="btn wide" id="ear47">👂 Oído costeño · many voices</button>
    <button class="btn wide" id="pat47">🔁 Patrones · statement to questions</button>
    <button class="btn wide" id="br47" ${brAvail47()?"":"disabled"}>🌉 Operación Puente ${O47.br+1} ${brAvail47()?"· lista":"· "+cl+"/"+((O47.br+1)*5)+" salas"}</button>
    <button class="btn wide" id="gr47">🎒 Tu equipo ${w==null?"":"· "+Math.round(w*100)+"% mín."}</button>
    ${typeof coachScreen46==="function"?`<button class="btn wide" id="co47">🧠 Tu entrenador</button>`:""}</div>
   <div class="win stack" style="gap:6px"><b>🗺️ Operación de campo</b><div class="small muted">The game can't replace real conversations. Log one when it happens (honor system): a conversation group near you, a call with the family, a chat with a Spanish speaker. +25 XP once a day.</div>
    ${FIELD47.map(([k,es,en])=>`<button class="btn wide" data-f47="${k}" style="text-align:left;text-transform:none">${esc(es)}<br><span class="small muted">${esc(en)}</span></button>`).join("")}
    <div class="small muted">Registradas: ${fieldN}</div></div>
   <div class="win stack" style="gap:4px"><b>Estado</b><div class="small">🔒 Aseguradas: <b>${lk}</b> (overlearned phrases fade slower) · 🌉 Puentes: <b>${O47.br}</b> · 📋 Informes repasados hoy: <b>${day47().aar||0}</b></div></div></div>`;
  wireBack();const on=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=f};
  on("ear47",earRun47);on("nx47h",()=>HZnext());on("pat47",patRun47);on("br47",bridgeRun47);on("gr47",()=>openScreen(gearScreen47));on("co47",()=>openScreen(coachScreen46));
  on("rs47",()=>{O47.start=today();save47();opsScreen47()});view.querySelectorAll("[data-f47]").forEach(b=>b.onclick=()=>field47(b.dataset.f47));
  try{document.getElementById("ear47").focus()}catch(e){}}

/* the hub sits in the Hoy box */
const _hb47=hoyBox;hoyBox=function(){let h=_hb47.apply(this,arguments);try{const d=cday47(),br=brAvail47(),w=gearWorst47();
  const note=br?"🌉 Puente listo":w!=null&&w<.6?"🎒 Equipo desgastado":PH47[phase47()].n.split(" · ")[1];
  const row=`<div class="row" style="gap:8px;align-items:center;margin-top:2px"><span class="chip" style="min-width:26px;text-align:center">🎖️</span><span style="flex:1">Operaciones · Día ${d>30?"30+":d}/30 · ${esc(note)}</span><button class="btn sm ${br?"gold":""}" id="hoyO47">Abrir</button></div>`;
  const k=h.lastIndexOf("</div>");if(k>0)h=h.slice(0,k)+row+h.slice(k)}catch(e){}return h};
const _rm47=renderMenu;renderMenu=function(){const r=_rm47.apply(this,arguments);try{const a=document.getElementById("hoyO47");if(a)a.onclick=()=>openScreen(opsScreen47)}catch(e){}return r};
/* H. Una sola ruta: the route follows the DLI order, survival lessons sit where you can use them, a Bridge op every 5 lessons,
   chapter bosses after the chapter's last lesson, and wild battles only use what you have already learned. */
const ORD47={1:["0","5A","1A","24D","1B","12K","9A","19A","5D","5B","12B","19D","1C","1E","19G","18C","9B","19E","9C","12C","1F","5C","5E","9E","1D"],
 /* ILR 1: reflexives and pronouns, then the preterite, then the imperfect (DLI 8 to 18); family and faith lessons spread between them */
 2:["9D","18A","19F","18F","22A","18D","18B","9G","19C","22B","7A","7B","7E","9F","22D","7C","7D","19B","18E","22E","8A","8C","8B","8D","22F","8E","22C","22G"],
 /* ILR 1+: preterite vs imperfect, future, subjunctive, conditional (DLI 19 to 33); Cartagena lessons between them */
 3:["12E","14A","14B","12A","14D","12D","14E","15C","15A","12F","12G","17A","17B","12H","17E","17C","12I","17D","15B","12J","15D","14C"],
 4:["11A","20A","11B","20B","11D","20D","11C","20C","11E","20E","17F"],
 5:["24A","24E","24B","24F","24C"]};
try{ICON.bridge="🌉"}catch(e){}
function reroute47(src){const out=[];let seen=0,brN=0;
  for(let lv=1;lv<=5;lv++){const A=src.filter(n=>n.lv===lv);if(!A.length)continue;
    const ls=A.filter(n=>n.k==="lesson"),order=(ORD47[lv]||[]).map(id=>ls.find(n=>n.id===id)).filter(Boolean);ls.forEach(n=>{if(!order.includes(n))order.push(n)});
    const anch={},head=[],tail=[],ex=[];let last=null;
    A.forEach(n=>{if(n.k==="lesson"){last=n.id;return}if(n.k==="gate"||n.k==="exam"||n.k==="toast"){tail.push(n);return}if(n.k==="pt"){head.push(n);return}if(n.k==="ci"||n.k==="lt"){ex.push(n);return}
      const m=/^b(\d+)$/.exec(n.id||"");if(n.k==="boss"&&m){const chl=order.filter(x=>LBY[x.id]&&LBY[x.id].ch===+m[1]);const key=chl.length?chl[chl.length-1].id:last;if(key==null)head.push(n);else(anch[key]=anch[key]||[]).push(n);return}
      if(last==null)head.push(n);else(anch[last]=anch[last]||[]).push(n)});
    head.forEach(n=>out.push(n));
    let li=0;const exN=ex.length;order.forEach(n=>{out.push(n);(anch[n.id]||[]).forEach(x=>out.push(x));seen++;li++;while(ex.length&&exN-ex.length<Math.round(li*exN/(order.length+1)))out.push(ex.shift());
      if(seen%5===0){const k=++brN,L0=lv;out.push({k:"bridge",id:"br"+k,lv,t:"Operación Puente "+k,sub:"Solo repaso · review only, the DLI way",done:()=>O47.br>=k||(st.prog&&(st.prog.placed||0)>L0),go:()=>bridgeRun47()})}});
    ex.forEach(n=>out.push(n));tail.sort((a,b)=>(a.k==="gate")-(b.k==="gate")).forEach(n=>out.push(n))}
  return out}
const _rn47=routeNodes;routeNodes=function(){const src=_rn47.apply(this,arguments);try{return reroute47(src)}catch(e){console.warn(e);return src}};RN=null;
/* the route screen says why this step matters and where you are */
const _rr47=renderRuta;renderRuta=function(){const r=_rr47.apply(this,arguments);try{const cur=nextNode(),g=document.getElementById("rgoNext");if(cur&&g){const ns=nodes().filter(n=>n.lv===cur.lv),k=ns.indexOf(cur)+1;
    const why=cur.k==="lesson"&&LBY[cur.id]&&LBY[cur.id].hook?LBY[cur.id].hook:cur.k==="bridge"?"Review only: five lessons mixed together, so you have to recognize which rule applies. 70% opens the next stretch.":cur.k==="boss"?"A conversation that uses the whole chapter. Beat it to move on.":"";
    g.insertAdjacentHTML("afterend",`<div class="small">Paso ${k} de ${ns.length} en ${esc(LVN[cur.lv])}${why?" · 🎯 "+esc(strip47(why)):""}</div>`)}}catch(e){}return r};
/* wild battles: only what you have learned, plus what is due */
const _wp47=wildPool;wildPool=function(fl){try{const n=(typeof WILDN!=="undefined"&&WILDN[fl])||4;const open=ITEMS.filter(itemOpen);
    const known=open.filter(it=>(st.stars[it.lid]||0)>0||(st.seen[it.id]&&(st.seen[it.id].r||0)>0));
    if(known.length>=n){const due=(typeof dueWounds==="function"?dueWounds():[]).map(id=>IBY[id]).filter(it=>it&&itemOpen(it));const pk=a=>window.adaptivePick?adaptivePick(a):shuffle(a);
      return shuffle(due).slice(0,2).concat(pk(known)).filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,n)}}catch(e){}return _wp47.apply(this,arguments)};
window.HZwildPool=wildPool;
window.HZroute47=()=>nodes().map(n=>[n.lv,n.k,n.id,n.t]);

/* I. Tu progreso: one mission, one bar, can-do goals from your own life, weekly growth, and orders that follow your weak spot */
const ME47={goal:"Hablar con la familia de Emily en Cartagena y dar el brindis en la gran noche.",goalEN:"Talk with Emily's family in Cartagena and give the toast on the big night."};
const CAN47={
 1:{t:"Llegar a Cartagena",en:"Arrive in Cartagena",c:[["Saludar y presentarte a la familia","Greet the family and introduce yourself",["0","5A","1A","24D"]],["Pedir que te repitan","Ask them to repeat or slow down",["12K"]],["Decir qué hay y qué tienes","Say what there is and what you have",["1B"]],["Hablar de la familia","Talk about the family",["19A","5D"]],["Pedir a lo colombiano: «¿me regala...?»","Order the Colombian way",["12B","19E"]],["Decir la hora y hacer planes","Tell time and make plans",["19D","19G","1C"]],["Usted con Baye, tú con Fredo","Usted with Baye, tú with Fredo",["18C"]],["Contar tu día","Talk about your day",["9A","9B","9C","9E","1E","1F","12C"]],["Decir lo que te gusta","Say what you like",["5C","5B","5E","1D"]]]},
 2:{t:"El almuerzo en casa de la familia",en:"Lunch at the family's house",c:[["Moverte en la mesa: «¿me lo pasas?»","Handle the family table",["19F","18F","18A","18D"]],["Tu rutina con verbos reflexivos","Your routine",["9D"]],["Contar lo que hiciste ayer","Say what you did yesterday",["7A","7B","7C","7D","7E"]],["Describir cómo era antes","Describe how things used to be",["8A","8B","8C","8D","8E"]],["Seguir la Divina Liturgia y hablar de tu fe","Follow the Liturgy and talk about your faith",["22A","22B","22C","22D","22E","22F","22G"]],["Conversar con la familia de Emily","Talk with Emily's family",["19B","19C"]],["Por y para, saber y conocer","Por and para, saber and conocer",["18B","18E","9F","9G"]]]},
 3:{t:"Moverte por Cartagena y contar historias",en:"Get around Cartagena and tell stories",c:[["Moverte por Cartagena","Get around the city",["12E"]],["Contar una historia completa","Tell a whole story",["14A","14B","14C","14D","14E"]],["Hablar del futuro","Talk about the future",["15A","15C"]],["Pedir con cortesía y decir qué harías","Polite requests and what you would do",["15B","15D"]],["Deseos, dudas y consejos","Wishes, doubts and advice",["17A","17B","17C","17D","17E"]],["Entender el costeño de verdad","Understand real costeño speech",["12A","12D","12F","12G","12H","12I","12J"]]]},
 4:{t:"Tu trabajo y tu música",en:"Your work and your music",c:[["Hablar de tu trabajo en la base","Talk about your work at the base",["11A","11B","11C","11D","11E"]],["Hablar de tu música en el estudio","Talk about your music",["20A","20B","20C","20D","20E"]],["«Si yo fuera...»: hipótesis","If I were...: hypotheticals",["17F"]]]},
 5:{t:"Hablar como tú: el brindis",en:"Talk like yourself: the toast",c:[["Sonar natural: conectores y muletillas","Sound natural",["24B","24E"]],["Hablar como tú, a lo costeño","Talk like you, costeño style",["24A","24F","24C"]]]}};
const lsDone47=id=>(st.stars[id]||0)>0;
function canDo47(lv){const C=CAN47[lv];if(!C)return[];return C.c.map(([es,en,ids])=>{const v=ids.filter(id=>LBY[id]);const d=v.filter(lsDone47).length;return{es,en,d,n:v.length,ok:v.length>0&&d===v.length}})}
function steps47(lv){const ns=nodes().filter(n=>n.lv===lv);let d=0;ns.forEach(n=>{try{if(n.done())d++}catch(e){}});return{d,n:ns.length,ns}}
function known47(){let k=0;for(const id in(st.mem||{})){if(IBY[id]&&(P47(id)||0)>=.8)k++}return k}
function totalSteps47(){let d=0;nodes().forEach(n=>{try{if(n.done())d++}catch(e){}});return d}
function snap47(){const td=today();O47.snap=O47.snap||{};O47.snap[td]={steps:totalSteps47(),known:known47(),lock:Object.keys(O47.lk).filter(locked47).length,listen:Math.round(((st.ci&&st.ci.sec)||0)/60)};
  const ds=Object.keys(O47.snap).sort();if(ds.length>60)ds.slice(0,ds.length-60).forEach(d=>delete O47.snap[d]);save47()}
function ago47(n){const ds=Object.keys(O47.snap||{}).sort(),lim=addDays(today(),-n);let b=null;ds.forEach(d=>{if(d<=lim)b=d});return b?O47.snap[b]:(ds.length?O47.snap[ds[0]]:null)}
function milestone47(lv){const {ns}=steps47(lv);const nx=nextNode();if(!nx)return null;const i=ns.indexOf(nx);if(i<0)return null;
  for(let j=i;j<ns.length;j++){const n=ns[j];if(n.k==="bridge"||n.k==="boss"||n.k==="exam"||n.k==="gate")return{n,away:j-i}}return null}
function weak47(){try{const sk=LM46.sk,c=["comp","decir","usar"].filter(k=>sk[k]&&sk[k].n>=10);if(!c.length)return null;return c.sort((a,b)=>sk[a].acc-sk[b].acc)[0]}catch(e){return null}}
const WEAKO47={comp:["Oído costeño: una ronda · tu punto flojo: comprender","ear"],decir:["Patrones: una ronda · tu punto flojo: decir","pat"],usar:["Práctica a tu medida · tu punto flojo: usar","coach"]};
/* daily orders: the second order follows your weakest skill once the game knows it */
PH47.forEach(P=>{P.o0=P.o.slice()});
function orders47(){const P=PH47[phase47()],w=weak47(),o=P.o0.slice();if(w&&WEAKO47[w]){const i=o.findIndex(x=>x[1]==="ear"||x[1]==="pat"||x[1]==="story");if(i>=0)o[i]=WEAKO47[w]}return o}
if(typeof coachRun46==="function"){const _cr47=coachRun46;coachRun46=function(){log47("coach");return _cr47.apply(this,arguments)}}
const _ops47=opsScreen47;opsScreen47=function(){PH47.forEach(P=>{P.o=P.o0});PH47[phase47()].o=orders47();return _ops47.apply(this,arguments)};
window.HZops=()=>openScreen(opsScreen47);
/* the progress screen */
function levelHow47(fl){try{if(fl>=5)return "Top level in the game. Keep the toast sharp and talk with people for real.";const have=bossesAt(fl),need=NEED[fl];
  return `Para subir a ${esc(LVN[fl+1])}: vence ${need} jefes de este nivel (${Math.min(have,need)}/${need}) y aprueba el examen de nivel.<br><span class="muted">To move up: beat ${need} bosses at this level and pass the level exam.</span>`}catch(e){return ""}}
function progScreen47(){snap47();const fl=curFL(),S=steps47(fl),C=CAN47[fl]||{t:"",en:"",c:[]},cd=canDo47(fl),ms=milestone47(fl),nx=nextNode();
  const now=O47.snap[today()],wk=ago47(7),days=typeof TEST!=="undefined"?dayDiff(today(),TEST):0;
  const pace=wk&&now&&wk!==now?Math.max(0,now.steps-wk.steps):0,left=S.n-S.d,eta=pace>0?Math.ceil(left/(pace/7)):null;
  const delta=(k,lbl,en)=>`<div class="row" style="justify-content:space-between"><span>${lbl}<br><span class="small muted">${en}</span></span><b>${now[k]}${wk&&wk!==now?` <span class="small" style="color:${now[k]-wk[k]>0?"#4ad991":"inherit"}">${now[k]-wk[k]>=0?"+":""}${now[k]-wk[k]}</span>`:""}</b></div>`;
  view.innerHTML=`<div class="stack hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📈 Tu progreso</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:4px;border-color:var(--gold)!important"><b>🎯 Tu misión</b><div>${esc(ME47.goal)}</div><div class="small muted">${esc(ME47.goalEN)}</div>${days>0?`<div class="small">✈️ Faltan ${days} días para Cartagena · ${days} days to Cartagena</div>`:""}</div>
   <div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>${esc(LVN[fl])} · ${esc(C.t)}</b><span class="chip">${S.d}/${S.n} pasos</span></div><div class="small muted">${esc(C.en)}</div>
    ${bar47(S.n?S.d/S.n:0,"#f5c542")}
    ${ms?`<div class="small">Próximo hito · next milestone: ${ICON[ms.n.k]||"⭐"} ${esc(ms.n.t)}${ms.away>0?` en ${ms.away} paso${ms.away>1?"s":""}`:" · ahora"}</div>`:""}
    <div class="small">${eta?`A tu ritmo (${pace} pasos esta semana), terminas este nivel en unos ${eta} días. <span class="muted">At your pace you finish this level in about ${eta} days.</span>`:"Haz unos pasos esta semana y te digo cuándo terminas este nivel. <span class=\"muted\">A few steps this week and I can estimate when you finish this level.</span>"}</div>
    <div class="small">${levelHow47(fl)}</div>
    ${nx?`<button class="btn gold wide" id="pg47n">▶️ Siguiente paso: ${esc(nx.t)}</button>`:""}</div>
   <div class="win stack" style="gap:6px"><b>Lo que ya puedes hacer · What you can do</b>
    ${cd.map(x=>`<div class="row" style="gap:8px;align-items:center"><span class="chip ${x.ok?"good":""}" style="min-width:34px;text-align:center">${x.ok?"✓":x.d?x.d+"/"+x.n:"·"}</span><span style="flex:1">${esc(x.es)}<br><span class="small muted">${esc(x.en)}</span></span></div>`).join("")}</div>
   <div class="win stack" style="gap:6px"><b>Tu crecimiento · Your growth this week</b>${now?delta("known","Frases que sabes","Phrases you know (80%+ recall)")+delta("lock","Aseguradas","Overlearned phrases")+delta("listen","Minutos escuchando","Minutes of listening")+delta("steps","Pasos de la ruta","Route steps done"):""}
    ${!wk||wk===now?`<div class="small muted">From tomorrow on, each number shows how much it grew compared with a week earlier.</div>`:""}</div>
   <div class="win stack" style="gap:4px"><b>Todos los niveles · All levels</b>${[1,2,3,4,5].map(lv=>{const c=canDo47(lv),d=c.filter(x=>x.ok).length;return `<div class="row" style="justify-content:space-between"><span>${lv<fl?"✅":lv===fl?"▶️":"🔒"} ${esc(LVN[lv])} · ${esc((CAN47[lv]||{}).t||"")}<br><span class="small muted">${esc((CAN47[lv]||{}).en||"")}</span></span><span class="small muted">${d}/${c.length}</span></div>`}).join("")}</div>
   <button class="btn wide" id="pg47o">🎖️ Operaciones</button></div>`;
  wireBack();const g=document.getElementById("pg47n");if(g)g.onclick=()=>HZnext();document.getElementById("pg47o").onclick=()=>openScreen(opsScreen47);try{(g||document.getElementById("pg47o")).focus()}catch(e){}}
window.HZprog=()=>openScreen(progScreen47);
/* the mission card leads the menu: level bar, next milestone, one button forward */
function card47(){try{const fl=curFL(),S=steps47(fl),ms=milestone47(fl),nx=nextNode(),C=CAN47[fl]||{t:"",en:""};
  return `<div class="win stack hz-nogl" id="prog47" style="gap:6px;border-color:var(--gold)!important"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><span><b>🎯 ${esc(LVN[fl])} · ${esc(C.t)}</b><br><span class="small muted">${esc(C.en)}</span></span><span class="chip">${S.d}/${S.n} pasos</span></div>
   ${bar47(S.n?S.d/S.n:0,"#f5c542")}<div class="small">${ms?`Próximo hito: ${ICON[ms.n.k]||"⭐"} ${esc(ms.n.t)}${ms.away>0?` · en ${ms.away} paso${ms.away>1?"s":""}`:" · ahora"}`:"Todo listo en este nivel · everything at this level is done."}</div>
   <div class="row" style="gap:6px">${nx?`<button class="btn gold" style="flex:1" id="pc47n">▶️ ${esc(nx.t)}</button>`:""}<button class="btn sm" id="pc47p">📈 Progreso</button></div></div>`}catch(e){return ""}}
const _hb47b=hoyBox;hoyBox=function(){return card47()+_hb47b.apply(this,arguments)};
const _rm47b=renderMenu;renderMenu=function(){const r=_rm47b.apply(this,arguments);try{const a=document.getElementById("pc47n");if(a)a.onclick=()=>HZnext();const b=document.getElementById("pc47p");if(b)b.onclick=()=>openScreen(progScreen47);snap47()}catch(e){}return r};

window.HZ47ok=true;
