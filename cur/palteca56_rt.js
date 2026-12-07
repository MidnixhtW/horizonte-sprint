/* ---------- 56. Método: fixes from the Palteca audit (2026-12-01) ----------
   1  👂 Oído fino: ear training with real recordings. Hear a line, say which of two sounds was in it (está/esta, un/una,
      quiero/quiere...). Level 1 starts with articles and stress; level 2+ adds verb endings. Daily row in Hoy.
   2  📻 Fuera del juego: a daily 10-minute real-world listening mission with a timer; minutes count toward your Spanish
      lines (5 lines a minute) and today's input.
   3  From level 2, ¿Te acuerdas? and the gist check are answered with a Spanish reply ("¿Qué le respondes?"), not an
      English translation. Level 1 keeps English.
   4  Input before rules: each scene now comes before the lesson it uses on the route.
   5  No punishment framing left in drills: finishing always earns XP; safe battles hide the HP bar.
   6  Picture hooks: every Cazapalabras word gets an emoji (from the story line it came from, or a small dictionary).
   7  Hoy is a 15-20 minute plan and shows today's Spanish listening minutes. */

if(!st.in56)st.in56={d:"",sec0:0,out:{},ear:{}};const I56=st.in56;I56.out=I56.out||{};I56.ear=I56.ear||{};
const sec56=()=>(st.ci&&st.ci.sec)||0;
if(I56.d!==today()){I56.d=today();I56.sec0=sec56();try{save()}catch(e){}}
const minsToday56=()=>Math.round(Math.max(0,sec56()-(I56.sec0||0))/60+(I56.out[today()]||0));

/* ---- 1. Oído fino ---- */
const EARP56=[
  {a:"está",b:"esta",lv:1,tip:"está has the stress at the end (es-TÁ) and means is; esta (ES-ta) means this."},
  {a:"una",b:"un",lv:1,tip:"una ends in an a: listen for the last vowel. un goes with masculine words, una with feminine."},
  {a:"la",b:"el",lv:1,tip:"la vs el: the vowel flips. la casa, el tinto."},
  {a:"me",b:"mi",lv:1,tip:"me (meh) vs mi (mee): Spanish vowels are short and pure."},
  {a:"está",b:"es",lv:1,tip:"es is one quick syllable; está has two, stress on the end."},
  {a:"pero",b:"perro",lv:1,tip:"pero has a single tap r, like the tt in butter. perro (dog) has a rolled rr."},
  {a:"quiero",b:"quiere",lv:2,tip:"quiero = I want, quiere = he/she/you want. The last vowel tells you who."},
  {a:"tengo",b:"tiene",lv:2,tip:"tengo = I have, tiene = he/she/you have."},
  {a:"están",b:"está",lv:2,tip:"están ends in an n: more than one person or thing."},
  {a:"estoy",b:"soy",lv:2,tip:"estoy (how I am right now) vs soy (who I am)."},
  {a:"voy",b:"va",lv:2,tip:"voy = I go, va = he/she/you go."},
  {a:"tu",b:"te",lv:2,tip:"tu (too) vs te (teh)."},
  {a:"puedo",b:"puede",lv:2,tip:"puedo = I can, puede = he/she/you can."},
  {a:"qué",b:"que",lv:3,tip:"qué (stressed, a question) vs que (unstressed, that). Listen for the rising voice."}];
const toks56=t=>(" "+String(t).toLowerCase().replace(/[¿¡.,!?«»:;"()]/g," ").replace(/\s+/g," ")+" ");
let EL56=null;function earLines56(){if(EL56)return EL56;EL56=[];try{const keys=Object.keys(VMAP);EARP56.forEach(p=>{keys.forEach(es=>{const t=toks56(es);if(es.length<=90&&t.includes(" "+p.a+" ")&&!t.includes(" "+p.b+" "))EL56.push({p,es,hear:p.a})})});
  EARP56.forEach(p=>{if(p.b==="perro")return;keys.forEach(es=>{const t=toks56(es);if(es.length<=90&&t.includes(" "+p.b+" ")&&!t.includes(" "+p.a+" "))EL56.push({p,es,hear:p.b})})})}catch(e){}return EL56}
function ear56(){const lv=lv54(),pool=earLines56().filter(x=>x.p.lv<=Math.max(1,lv));if(pool.length<4){toast("Oído fino needs a few more recordings at your level.");return}
  const byP={};shuffle(pool).forEach(x=>{const k=x.p.a+"/"+x.p.b;(byP[k]=byP[k]||[]).push(x)});const keys=shuffle(Object.keys(byP)),R=[];let i=0;
  while(R.length<8&&i<40){const L=byP[keys[i%keys.length]];const x=L&&L.shift();i++;if(!x)continue;const hl=x.es.replace(new RegExp("(^|[^A-Za-zÁÉÍÓÚáéíóúñÑ])("+x.hear+")(?![A-Za-zÁÉÍÓÚáéíóúñÑ])","i"),"$1<b style=\"color:var(--gold)\">$2</b>");
    R.push({play:x.es,pre:"👂 Oído fino · listen as many times as you like. Just this one sound.",q:"<span class=\"hz-nogl\">¿Oíste «"+esc(x.p.a)+"» o «"+esc(x.p.b)+"»?</span>",opts:shuffle([{t:x.p.a,ok:x.hear===x.p.a},{t:x.p.b,ok:x.hear===x.p.b}]),why:"<span class=\"hz-nogl\">«"+hl+"»</span><br>"+esc(x.p.tip),on:ok=>{const k=x.p.a+"/"+x.p.b,e=I56.ear[k]=I56.ear[k]||{n:0,ok:0};e.n++;if(ok)e.ok++}})}
  I56.earDay=today();save();drill47({title:"👂 Oído fino",rounds:R,xp:10,noOps:true,againLabel:"▶️ Siguiente paso",again:()=>HZnext()})}
window.HZoido=ear56;

/* ---- 2. Fuera del juego ---- */
const OUT56=[
  ["💬","Emily","Ask Emily for one short voice note in Spanish today. Listen twice before you ask what it meant."],
  ["📻","Radio costeña","Search «emisoras de Cartagena en vivo» and leave one on while you drive, cook or work out."],
  ["🎶","Champeta o vallenato","Pick a song, search its name plus «letra», listen once, then listen again reading along."],
  ["🎧","Podcast","Search «podcast español colombiano para principiantes» and play one episode at your level."],
  ["⛪","Liturgia","Listen to a prayer service or liturgy in Spanish. You already know what's being said, so the Spanish sticks."]];
function out56(){const T={on:false,t0:0,acc:0};const draw=()=>{const m=Math.floor((T.acc+(T.on?Date.now()-T.t0:0))/60000);
  view.innerHTML=`<div class="stack hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📻 Fuera del juego</h1>${backBtn("Back")}</div>
   <div class="win small">10 minutes of real Costeño Spanish outside the game. Don't translate: follow the gist, notice words you've caught. Every minute counts toward your Spanish lines (5 a minute).</div>
   ${OUT56.map(([e,t,d])=>`<div class="win row" style="gap:10px;align-items:flex-start"><span style="font-size:22px">${e}</span><div><b>${esc(t)}</b><div class="small">${esc(d)}</div></div></div>`).join("")}
   <div class="win stack" style="text-align:center;gap:6px"><div style="font-size:26px" id="o56m">${m} min</div><div class="small muted">Hoy: ${I56.out[today()]||0} min logged outside the game</div>
   <button class="btn gold wide" id="o56s">${T.on?"⏸️ Pausa":"▶️ Empezar el reloj · start the timer"}</button><button class="btn wide" id="o56d" ${m<1?"disabled":""}>${m<1?"Start the timer: minutes log once you've listened":"✅ Listo · log "+m+" min"}</button></div></div>`;
  wireBack();document.getElementById("o56s").onclick=()=>{if(T.on){T.acc+=Date.now()-T.t0;T.on=false}else{T.t0=Date.now();T.on=true}draw()};
  document.getElementById("o56d").onclick=()=>{const m2=Math.min(60,Math.floor((T.acc+(T.on?Date.now()-T.t0:0))/60000)||0);if(m2<1)return;
    I56.out[today()]=(I56.out[today()]||0)+m2;I48.lines=(I48.lines||0)+5*m2;try{FC48.t=0}catch(e){}save();clearInterval(T.iv);
    try{cheer55("boone",{es:"¡"+m2+" minutos de español de verdad!",en:m2+" minutes of real Spanish!"})}catch(e){}toast("📻 "+m2+" min logged · +"+5*m2+" Spanish lines");toWorld()}};
  draw();T.iv=setInterval(()=>{const e=document.getElementById("o56m");if(!e){clearInterval(T.iv);return}draw()},15000)}
window.HZfuera=()=>openScreen(out56);

/* ---- 7. Hoy: 15-20 minutes, minutes heard today, ear and outside rows ---- */
HZafter54("hoyBox",h=>{try{let x=h.replace(/\(about \d+ min\)/,"(15-20 min)");const mins=minsToday56();
  const row=(e,t,id,lbl,done)=>`<div class="row" style="gap:8px;align-items:center;margin-top:2px"><span class="chip" style="min-width:26px;text-align:center">${done?"✓":e}</span><span style="flex:1">${t}</span><button class="btn sm${done?"":" gold"}" id="${id}">${lbl}</button></div>`;
  const add=`<div class="small muted" style="margin-top:4px">🎧 Hoy has oído ${mins} min de español · Spanish heard today (goal 15+)</div>`+row("👂","Oído fino · train your ear (2 min)","hoyEar56","Oír",I56.earDay===today())+row("📻","Fuera del juego · 10 min of real Costeño audio","hoyOut56","Ir",(I56.out[today()]||0)>=10);
  const k=x.indexOf("Miss a day");if(k>0){const j=x.lastIndexOf("<div",k);x=x.slice(0,j)+add+x.slice(j)}else{const z=x.lastIndexOf("</div>");x=x.slice(0,z)+add+x.slice(z)}return x}catch(e){}});
HZafter54("renderMenu",()=>{try{const a=document.getElementById("hoyEar56"),b=document.getElementById("hoyOut56");if(a)a.onclick=ear56;if(b)b.onclick=()=>openScreen(out56)}catch(e){}});

/* ---- 3. Spanish replies from level 2 ---- */
function reply56(x,kind){try{const S=SCN[x.k];const r=S&&(S.rounds||[]).find(y=>String(y.say||"").trim()===x.es);if(!r||!r.ok||!r.wrong||!r.wrong.length)return null;
  return {play:x.es,pre:kind,q:"<span class=\"hz-nogl\">¿Qué le respondes? · Pick your reply</span>",opts:shuffle([{t:r.ok,ok:true}].concat(r.wrong.slice(0,3).map(w=>({t:w[0],ok:false})))),
    why:"<span class=\"hz-nogl\">«"+esc(x.es)+"» → «"+esc(r.ok)+"»</span> · "+esc(x.who||"")+(x.title?", "+esc(x.title):"")+(r.why?"<br>"+esc(r.why):""),on:ok=>{if(ok){const ws=words52(x.es);catch52(ws);sure54(ws)}}}}catch(e){return null}}
const _rr56=recallRun53;recallRun53=function(){if(lv54()<2)return _rr56.apply(this,arguments);const L=recallLines55().slice(0,8);const R=[];
  for(const x of L){const q=reply56(x,"☕ ¿Te acuerdas? A voice from an earlier day. Listen, no tapping, and answer like you would in real life.");if(q)R.push(q);if(R.length>=6)break}
  if(R.length<3)return _rr56.apply(this,arguments);I48.ta=today();save52();drill47({title:"☕ ¿Te acuerdas?",rounds:R,xp:10,again:()=>{if(PEND54){toWorld();setTimeout(firePend54,600)}else _nx55()},againLabel:PEND54?"🎧 Emily's story is next":"▶️ Siguiente paso",noOps:true})};
window.HZrecuerda=recallRun53;
const _g56=gist54;gist54=function(lv){if(lv54()<2)return _g56.apply(this,arguments);const done=Object.keys(I48.scn||{}),L=[];done.forEach(k=>{const S=SCN[k];(S&&S.rounds||[]).forEach(r=>{const es=String(r.say||"").trim();if(es&&VMAP[es])L.push({es,en:r.en,who:r.who||S.who||"",k,title:S.title||""})})});
  const R=[];for(const x of shuffle(L)){const q=reply56(x,"🎧 Chequeo de comprensión · listen and answer like in real life. Replay as often as you like.");if(q)R.push(q);if(R.length>=6)break}
  if(R.length<4)return _g56.apply(this,arguments);drill47({title:"🎧 Chequeo de comprensión "+esc(LVN[lv]||""),rounds:R,xp:20,noOps:true,againLabel:"▶️ Siguiente paso",again:()=>HZnext(),
    after:pct=>pct>=4/6?"Gist check passed. You answered like a local.":"Under 4 of 6 this time. Nothing is lost; try again whenever you like.",done:pct=>{if(pct>=4/6){I48.gist[lv]=today();try{FC48.t=0;FC48.v=null}catch(e){}save()}}})};
window.HZgist=gist54;

/* ---- 4. scenes before their lessons ---- */
HZafter54("routeNodes",out=>{try{for(let i=1;i<out.length;i++){const n=out[i],p=out[i-1];if(n&&p&&n.k==="scene"&&/^sc48_/.test(n.id)&&p.k==="lesson"&&LSCN48[p.id]===n.id.slice(5)){out[i-1]=n;out[i]=p}}}catch(e){}});
RN=null;

/* ---- 5. finishing always pays; safe battles hide HP ---- */
drill47=(function(prev){return function(cfg){try{const d0=cfg.done,title=String(cfg.title||"");cfg.done=pct=>{try{if(d0)d0(pct)}finally{try{const gistPaid=/Chequeo de comprensión/.test(title)&&pct>=4/6;
    if(pct<.7&&!gistPaid){const x=Math.max(5,Math.round((cfg.xp||20)/2));gainXP(x);setTimeout(()=>{try{const m=view.querySelector(".muted");if(m)m.textContent=m.textContent.replace("70% earns the XP. ","+"+x+" XP for finishing. ")}catch(e){}},0)}}catch(e){}}}}catch(e){}return prev.apply(this,arguments)}})(drill47);
document.head.insertAdjacentHTML("beforeend",`<style>body.hz-safe56 .hpg,body.hz-safe56 [data-hp56]{display:none!important}</style>`);
new MutationObserver(()=>{try{const safe=typeof battle!=="undefined"&&battle&&battle.safe&&!view.hidden;document.body.classList.toggle("hz-safe56",!!safe);if(safe)[...view.querySelectorAll("div")].forEach(d=>{if(!d.children.length&&/^You \d+\/\d+$/.test(d.textContent.trim()))d.setAttribute("data-hp56","1")})}catch(e){}}).observe(view,{childList:true});

/* ---- 6. picture hooks ---- */
const EMO56={tinto:"☕",café:"☕",agua:"💧",jugo:"🧃",casa:"🏠",familia:"👨‍👩‍👦",mamá:"👩",papá:"👨",hermano:"👦",hermanos:"👦",hermana:"👧",tía:"👵",abuela:"👵",playa:"🏖️",arroz:"🍚",pescado:"🐟",patacones:"🍌",mesa:"🪑",perro:"🐶",gato:"🐱",calor:"☀️",sol:"☀️",tienda:"🏪",pesos:"💵",mil:"💵",día:"📅",domingo:"📅",hoy:"📅",música:"🎶",fiesta:"🎉",iglesia:"⛪",misa:"⛪",avión:"✈️",viaje:"🧳",aeropuerto:"🛫",azúcar:"🍬",caliente:"🔥",frío:"🧊",gracias:"🙏",hola:"👋",dónde:"📍",usted:"🎩",tú:"🫵",novia:"💗",novio:"💗",amor:"💗",feliz:"😊",cansado:"😴",cansada:"😴",comer:"🍽️",comida:"🍽️",rico:"😋",trabajo:"💼",trabajar:"💼",escuela:"🏫",ciudad:"🏙️",carro:"🚗",taxi:"🚕",llevar:"🥡",regala:"🙏",quiere:"🤲",quiero:"🤲",hay:"👉",sí:"✅",no:"❌",bien:"👍",mucho:"➕",más:"➕",pequeño:"🤏",grande:"🐘",noche:"🌙",mañana:"🌅",tarde:"🌇",llaman:"🏷️","se llaman":"🏷️","por favor":"🙏","mucho gusto":"🤝","qué más":"👋","para llevar":"🥡","a la orden":"🙌","claro que sí":"👍"};
let SE56=null;function storyEmo56(){if(SE56)return SE56;SE56={};try{CI.forEach(x=>(x.s||[]).forEach((l,i)=>{const pic=(x.pics||[])[i];if(!pic)return;words52(Array.isArray(l)?l[0]:l).forEach(w=>{if(!SE56[w]&&!HELP55.has(w)&&w.length>2)SE56[w]=pic})}))}catch(e){}return SE56}
const emo56=w=>EMO56[w]||storyEmo56()[w]||"";
if(typeof czScreen52==="function"){czScreen52=(function(prev){return function(){const r=prev.apply(this,arguments);try{view.querySelectorAll("b,strong").forEach(b=>{const w=b.textContent.trim();if(CZ.w[w]&&!b.dataset.e56){const e=emo56(w);if(e){b.dataset.e56=1;b.insertAdjacentHTML("afterbegin",`<span aria-hidden="true" style="margin-right:4px">${e}</span>`)}}});
    view.querySelectorAll("b").forEach(b=>{if(!/Vistas/.test(b.textContent))return;const d=b.parentElement&&b.parentElement.querySelector(".small");if(!d||d.dataset.e56)return;d.dataset.e56=1;d.textContent=d.textContent.split(" · ").map(w=>{const e=emo56(w.trim());return e?e+" "+w:w}).join(" · ")})}catch(e){}return r}})(czScreen52)}
window.HZ56ok=true;
