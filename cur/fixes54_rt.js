/* ---------- 54. Compañeros: Dre's S3 fixes, a calm level gate, NPCs that teach at your level, one hook registry (2026-12-01) ----------
   1  Catches resist luck: a word is caught after right answers on two different days, or one right answer plus an honest
      "Lo sabía · I knew it" tap. Names (Emily, Rina, Cartagena...) are never words to collect. Key phrases (por favor,
      ¿qué más?, mucho gusto, para llevar...) are entries of their own, and usted / más count as words.
   2  Gloss gaps: domingo, otra, pregunta, rico; «se llaman» = are named.
   3  One start per day: Emily's story offer waits until ¿Te acuerdas? is done (the card says it's next).
   4  Lesson 1A: one rule plus a "¿Ser o estar?" sorting game with family sentences, boss variants last.
   5  Level gate: the old exam is replaced by a 6-line gist check (4 of 6, retry anytime, nothing lost).
   6  NPCs at your level: barrio NPCs teach you a word from your own Cazapalabras, play a real recorded line with it and
      ask you about it the next day. Level 1 talk is bilingual, level 2 Spanish with the meaning, level 3+ Spanish only and
      they ask you to use words you've caught. In scenes they help by level: a gist hint (1), a key-word button (2), and
      after a miss they repeat the line slower and point at the key word.
   7  HZafter(name, fn): one wrapper per function for all new hooks, so chains stop growing. tools/hookreport.js counts them. */

/* ---- 7. hook registry: wraps a function once, then runs a list of after-hooks ---- */
const HK54={};
function hook54(name,get,set){if(HK54[name])return HK54[name];const L=[];const prev=get();if(typeof prev!=="function")return L;
  set(function(){let r=prev.apply(this,arguments);for(const f of L){try{const x=f.call(this,r,arguments);if(x!==undefined)r=x}catch(e){console.warn("HZafter "+name,e)}}return r});return HK54[name]=L}
const HKS54={renderMenu:[()=>renderMenu,f=>renderMenu=f],hoyBox:[()=>hoyBox,f=>hoyBox=f],routeNodes:[()=>routeNodes,f=>routeNodes=f],showLine:[()=>showLine,f=>showLine=f],
  scnPost:[()=>window.HZscnPost,f=>window.HZscnPost=f],teachLines:[()=>teachLines,f=>teachLines=f]};
function HZafter54(name,fn){const g=HKS54[name];if(!g)throw new Error("HZafter: unknown hook "+name);hook54(name,g[0],g[1]).push(fn)}
window.HZafter=HZafter54;window.HZhooks=()=>Object.fromEntries(Object.entries(HK54).map(([k,v])=>[k,v.length]));

const lv54=()=>{try{return curFL()}catch(e){return 1}};
const td54=()=>today();
const nacc54=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const gl54=w=>{try{if(PHR52[w])return PHR52[w];const g=gloss48(w);return g?g.g:""}catch(e){return ""}};

/* ---- 1. names are not vocabulary; usted and más are ---- */
const NAMES54="emily rina baye fredo tari tachi andrés andres rosa valencia juan lucía lucia carmen camilo jairo valentina ríos rios cartagena colombia bogotá bogota medellín medellin barranquilla horizonte álvaro alvaro jennifer khi dre".split(" ");
NAMES54.forEach(n=>{SKIP52.add(n);if(CZ.w[n])delete CZ.w[n]});SKIP52.delete("más");SKIP52.delete("mas");SKIP52.delete("usted");
/* phrases as entries of their own */
const CATCHP54=["por favor","qué más","mucho gusto","para llevar","para tomar aquí","a la orden","con mucho gusto","claro que sí","me regala","qué pena","no sé","está bien","de una","se llaman","me llamo"];
words52=(function(prev){return function(t){const out=prev.apply(this,arguments);try{const n=" "+nacc54(t).replace(/[^a-zñ' ]+/g," ").replace(/\s+/g," ")+" ";CATCHP54.forEach(p=>{if(n.includes(" "+nacc54(p)+" ")&&!out.includes(p))out.push(p)})}catch(e){}return out}})(words52);
/* a tapped phrase counts as help for the phrase too */
phraseBind52=function(root){const spans=[...root.querySelectorAll(".gl48")];spans.forEach((s,i)=>{const p=phraseAt52(spans,i);if(!p)return;s.onclick=e=>{e.stopPropagation();const g=gloss48(s.dataset.w);
  try{bubble48("«"+p+"» · "+PHR52[p]+(g?"   ("+s.dataset.w+": "+g.g+")":""))}catch(x){}tap48(s.dataset.w);try{const o=CZ.w[p],td=td54();if(o){o.t++;if(o.c&&o.c<td){o.c=null;o.sl=(o.sl||0)+1}o.lt=td;save52()}}catch(x){}}})};

/* ---- 2. gloss gaps ---- */
Object.assign(CORE48,{domingo:"Sunday",lunes:"Monday",sábado:"Saturday",otra:"another, other (feminine)",otro:"another, other",otras:"other (feminine plural)",otros:"others",pregunta:"question; asks (preguntar)",preguntar:"to ask",rico:"tasty (food); rich",rica:"tasty (food); rich",ricos:"tasty",llaman:"call (llamar); «se llaman» = are named",usted:"you (polite: elders, strangers, Emily's parents)",más:"more"});GL48=null;
Object.assign(PHR52,{"se llaman":"are named, are called (llamarse)","se llama":"is named, is called (llamarse)","me llamo":"my name is","muy rico":"really tasty","qué rico":"how tasty!"});
Object.keys(PHR52).forEach(p=>{if(!PHRK52.includes(p))PHRK52.push(p)});PHRK52.sort((a,b)=>b.split(" ").length-a.split(" ").length);

/* ---- 1. catches resist luck ---- */
const _c54=catch52;
catch52=function(ws,why){ws=(ws||[]).filter(w=>!recent53(w));if(why==="sure")return _c54.call(this,ws,why);const td=td54(),ready=[];let half=0;
  ws.forEach(w=>{const o=CZ.w[w];if(!o||o.c||o.f>=td||o.lt===td)return;if(o.h1&&o.h1<td)ready.push(w);else if(!o.h1){o.h1=td;half++}});
  if(half)save52();if(ready.length)return _c54.call(this,ready,why)};
/* adds an honest "I knew it" button under a right answer in a drill47 round */
function sure54(ws){setTimeout(()=>{try{const fb=document.getElementById("fb47");if(!fb||document.getElementById("sure54"))return;const live=(ws||[]).filter(w=>{const o=CZ.w[w];return o&&!o.c&&o.f<td54()&&o.lt!==td54()&&!recent53(w)});if(!live.length)return;
  const nx=document.getElementById("nx47");if(!nx)return;nx.insertAdjacentHTML("beforebegin",`<button class="btn wide" id="sure54" style="text-transform:none">✋ Lo sabía · I knew it, it wasn't a guess</button><div class="small muted" id="sure54n">Not sure? Skip it. A right answer on another day catches it too.</div>`);
  document.getElementById("sure54").onclick=e=>{e.target.disabled=true;e.target.textContent="✋ Anotado · noted";catch52(live,"sure");try{nx.focus()}catch(x){}}}catch(e){}},0)}
recallRun53=function(){const L=recallLines53().slice(0,6);if(!L.length){toast("Nothing from earlier days yet. Play today, and tomorrow some voices come back.");return}I48.ta=td54();save52();
  const all=voicedPool49();const R=L.map(x=>({play:x.es,pre:"☕ ¿Te acuerdas? "+esc(x.who||"Someone")+" from an earlier day. No tapping: just get the gist.",q:"¿Qué dijo? · What did they say?",
    opts:shuffle([{t:x.en,ok:true}].concat(shuffle(all.filter(y=>y.en!==x.en)).slice(0,3).map(y=>({t:y.en,ok:false})))),why:"«"+esc(x.es)+"»",on:ok=>{if(ok){const ws=words52(x.es);catch52(ws);sure54(ws)}}}));
  drill47({title:"☕ ¿Te acuerdas?",rounds:R,xp:10,again:()=>{if(PEND54){toWorld();setTimeout(firePend54,600)}else HZnext()},againLabel:PEND54?"🎧 Emily's story is next":"▶️ Siguiente paso",noOps:true})};
window.HZrecuerda=recallRun53;

/* ---- 3. one start per day ---- */
let PEND54=null;
dirOffer=(function(prev){return function(who,line,opts){try{if(who==="Emily"&&opts&&opts[0]&&opts[0].k==="ci"&&I48.ta!==td54()&&recallLines53().length){PEND54=[...arguments];return}}catch(e){}return prev.apply(this,arguments)}})(dirOffer);
function firePend54(){if(!PEND54||I48.ta!==td54())return;const a=PEND54;PEND54=null;try{if(typeof dlgOpen!=="undefined"&&dlgOpen)return;dirOffer.apply(null,a)}catch(e){}}
HZafter54("hoyBox",h=>{try{if(PEND54&&h.includes('id="ta53"'))return h.replace("Understand them without tapping and those words are yours.</div>","Understand them without tapping and those words are yours. After it: 🎧 a story with Emily.</div>")}catch(e){}});
HZafter54("renderMenu",()=>{if(PEND54&&I48.ta===td54())setTimeout(firePend54,800);try{const b=document.getElementById("hoyTA53");if(b)b.onclick=recallRun53}catch(e){}});

/* ---- 4. lesson 1A: ¿ser o estar? ---- */
try{const l=LBY["1A"];if(l){l.hook="Two verbs mean \"to be\". Ser is what someone or something is: origin, job, what they're like. Estar is how or where they are right now.";
  l.pts=["Emily es de Cartagena (origin) · Emily está cansada (right now).","Where something is uses estar: ¿Dónde está el baño?"];l.trap="Events are the exception: la fiesta es en la casa. You'll meet it as a boss variant."}}catch(e){}
const SER54=[["Emily ___ de Cartagena.","es","está","Where she's from never changes: ser."],["Rina ___ cansada hoy.","está","es","How she feels right now: estar."],["Baye ___ muy alto.","es","está","What he's like: ser."],
  ["Fredo ___ en la playa.","está","es","Where he is right now: estar."],["Tari ___ estudiante.","es","está","What she is (her role): ser."],["El tinto ___ caliente.","está","es","How it is right now: estar."],
  ["Emily ___ feliz con su familia.","está","es","A feeling right now: estar."],["La casa de Tachi ___ grande.","es","está","What it's like: ser."],["¿Dónde ___ el baño?","está","es","Where something is: estar."],
  ["Yo ___ de Estados Unidos.","soy","estoy","Where you're from: ser (yo soy)."],["Yo ___ bien, gracias.","estoy","soy","How you are right now: estar (yo estoy)."]];
const SERB54=[["La fiesta ___ en la casa de Tachi.","es","está","Events use ser for where they happen: la fiesta es en la casa."],["Baye ___ listo para salir.","está","es","Estar listo = ready. Ser listo = smart."]];
function sort54(){const R=shuffle(SER54).slice(0,6).map(([s,a,b,why])=>({pre:"Ser = what it is (origin, role, what it's like) · Estar = how or where it is right now.",q:"¿Ser o estar? · <span class=\"hz-nogl\" style=\"font-size:20px\" lang=\"es\">"+esc(s)+"</span>",opts:shuffle([{t:s.replace("___",a),ok:true},{t:s.replace("___",b),ok:false}]),why:esc(why)}))
    .concat(SERB54.map(([s,a,b,why])=>({pre:"⭐ Variante jefe · boss variant: this one bends the rule.",q:"¿Ser o estar? · <span class=\"hz-nogl\" style=\"font-size:20px\" lang=\"es\">"+esc(s)+"</span>",opts:shuffle([{t:s.replace("___",a),ok:true},{t:s.replace("___",b),ok:false}]),why:esc(why)})));
  drill47({title:"⚖️ ¿Ser o estar? · sort them",rounds:R,xp:20,again:()=>HZnext(),againLabel:"▶️ Siguiente paso",noOps:true,done:pct=>{const s=pct>=.9?3:pct>=.7?2:1;if(s>(st.stars["1A"]||0))st.stars["1A"]=s;try{st.day.wins++}catch(e){}save()}})}
check48=(function(prev){return function(lid){if(lid==="1A")return sort54();return prev.apply(this,arguments)}})(check48);

/* ---- 5. level gate: a calm gist check ---- */
I48.gist=I48.gist||{};
function gistLines54(lv){const done=Object.keys(I48.scn||{}),out=[],seen=new Set();done.forEach(k=>{const S=SCN[k];(S&&S.rounds||[]).forEach(r=>{const say=String(r.say||"").trim();if(say&&r.en&&VMAP[say]&&!seen.has(say)){seen.add(say);out.push({es:say,en:r.en,who:r.who||S.who||""})}})});
  if(out.length<6){const met=w=>!!CZ.w[w];voicedPool49().forEach(x=>{if(out.length>=12||seen.has(x.es))return;const ws=words52(x.es);if(ws.length&&ws.filter(met).length/ws.length>=.6){seen.add(x.es);out.push(x)}})}return shuffle(out)}
function gist54(lv){const L=gistLines54(lv).slice(0,6);if(L.length<4){toast("Play a few more scenes first. The gist check uses voices you've already met.");return}const all=voicedPool49();
  const R=L.map(x=>({play:x.es,pre:"🎧 Chequeo de comprensión · just the gist. Replay as often as you like.",q:"¿Qué dijo? · What did they say?",opts:shuffle([{t:x.en,ok:true}].concat(shuffle(all.filter(y=>y.en!==x.en)).slice(0,3).map(y=>({t:y.en,ok:false})))),why:"«"+esc(x.es)+"»"}));
  drill47({title:"🎧 Chequeo de comprensión "+esc(LVN[lv]||""),rounds:R,xp:20,noOps:true,againLabel:"▶️ Siguiente paso",again:()=>HZnext(),
    after:pct=>pct>=4/6?"Gist check passed. Nothing else to prove here.":"Under 4 of 6 this time. Nothing is lost; play a scene or story and try again whenever you like.",
    done:pct=>{if(pct>=4/6){if(pct<.7){try{gainXP(20)}catch(e){}setTimeout(()=>{try{const m=view.querySelector(".muted");if(m)m.textContent=m.textContent.replace("70% earns the XP. ","+20 XP. ")}catch(e){}},0)}I48.gist[lv]=td54();try{FC48.t=0;FC48.v=null}catch(e){}save()}}})}
window.HZgist=gist54;
lvParts48=function(fl){const ns=nodes().filter(n=>n.lv===fl&&n.k!=="gate"&&n.k!=="exam");let d=0;ns.forEach(n=>{try{if(n.done())d++}catch(e){}});
  const ex=!!(I48.gist&&I48.gist[fl])||(typeof examPass==="function"&&!!examPass(fl));return{d,n:ns.length,stepsOK:ns.length?d/ns.length>=.9:true,lines:linesTotal48(),need:LN48[fl]||0,ex}};
HZafter54("routeNodes",out=>{try{out.forEach(n=>{if(n.k==="exam"){const lv=n.lv;n.t="Chequeo de comprensión "+LVN[lv];n.sub="6 voices, just the gist · 4 of 6, retry anytime";n.go=()=>gist54(lv);n.done=()=>!!(I48.gist&&I48.gist[lv])||examPass(lv)||curFL()>lv}})}catch(e){}});
FC48.t=0;FC48.v=null;RN=null;

/* ---- 6. NPCs teach at your level ---- */
st.npc54=st.npc54||{};
function target54(lv){const td=td54();const ks=Object.keys(CZ.w).filter(w=>gl54(w));
  if(lv>=3){const c=ks.filter(w=>CZ.w[w].c);if(c.length)return c[(Math.random()*c.length)|0]}
  const fresh=ks.filter(w=>{const o=CZ.w[w];return !o.c&&!Object.values(st.npc54).some(x=>x.w===w&&x.d===td)}).sort((a,b)=>(CZ.w[b].n||0)-(CZ.w[a].n||0));return fresh[0]||null}
function example54(w){try{const P=voicedPool49().filter(x=>x.es.length<80&&words52(x.es).includes(w));return P.length?P[(Math.random()*P.length)|0]:null}catch(e){return null}}
function charla54(n){const who=n.n,lv=lv54(),w=target54(lv);if(!w)return [{who,t:lv<=1?"¡Hola! ¿Qué más? (Hi! What's up?) Play a story or a scene and I'll have words for you.":"¡Quiubo! Juega una escena y después hablamos."}];
  const g=gl54(w),ex=example54(w),L=[];st.npc54[n.id]={w,d:td54(),lv};save();
  if(lv<=1){L.push({who,t:"¡Hola! ¿Qué más? (Hi! What's up?)"},{who,t:"Te enseño una palabra (a word for you): «"+w+"» = "+g+"."});if(ex)L.push({who,t:"Escucha (listen): «"+ex.es+"» · "+ex.en,play:ex.es});L.push({who,t:"Mañana te pregunto, ¿listo? (I'll ask you tomorrow.)"})}
  else if(lv===2){L.push({who,t:"¡Quiubo! ¿Cómo va el español?"},{who,t:"Palabra del día: «"+w+"». Significa: "+g+"."});if(ex)L.push({who,t:"Escucha: «"+ex.es+"»",play:ex.es});L.push({who,t:"Mañana te la pregunto."})}
  else{L.push({who,t:"¿Qué más, pues? Cuénteme algo."},{who,t:"Use «"+w+"» en una frase, en voz alta. Yo le escucho."});if(ex)L.push({who,t:"Por ejemplo: «"+ex.es+"»",play:ex.es});L.push({who,t:"¡Eso! Así se aprende: hablando."})}
  L.forEach(l=>l._c54=1);return L}
function ask54(n){const P=st.npc54[n.id],w=P.w,g=gl54(w),lv=lv54();P.asked=td54();save();const pool=Object.keys(CZ.w).map(gl54).filter(x=>x&&x!==g);
  const opts=shuffle([{t:g,ok:true}].concat(shuffle([...new Set(pool)]).slice(0,3).map(t=>({t,ok:false})))).concat([{t:"No me acuerdo · I don't remember",ok:false,idk:1}]);
  const ex=example54(w);
  drill47({title:"💬 "+esc(n.n)+" te pregunta",noOps:true,xp:5,againLabel:"Volver al barrio",again:()=>toWorld(),
    rounds:[{play:ex?ex.es:null,pre:esc(n.n)+(lv<=1?": «Ayer te enseñé una palabra.» (Yesterday I taught you a word.)":": «Ayer te enseñé una palabra. ¿Te acuerdas?»"),q:"<span class=\"hz-nogl\">¿Qué significa «"+esc(w)+"»?</span>",opts,
      why:"«"+esc(w)+"» = "+esc(g)+(ex?" · «"+esc(ex.es)+"»":""),on:ok=>{if(ok){catch52([w]);sure54([w])}}}]})}
const _tt54=talkTo;talkTo=function(n){try{const Q=st.npc54&&st.npc54[n&&n.id];if(Q&&Q.w&&Q.d<td54()&&Q.asked!==td54()&&CZ.w[Q.w]&&!CZ.w[Q.w].c&&gl54(Q.w)&&!(typeof teachMap==="function"&&teachMap()[n.id])){
    n.dir={up:"down",down:"up",left:"right",right:"left"}[P.dir]||"down";dialog([{_c54:1,who:n.n,t:lv54()<=1?"¡Ey! ¿Te acuerdas de ayer? (Remember yesterday?)":"¡Ey! ¿Te acuerdas de ayer?"}],()=>openScreen(()=>ask54(n)));return}}catch(e){console.warn(e)}return _tt54.apply(this,arguments)};
npcLesson=function(n,k){try{return charla54(n)}catch(e){return []}};
/* every talk carries level-adapted lines: level 1 keeps the English tips and adds a word; level 2+ swaps the tips for Spanish talk */
let TK54=null;
const _tt54b=talkTo;talkTo=function(n){TK54=n;try{TK54.t54=!!(typeof teachMap==="function"&&teachMap()[n.id])}catch(e){}try{return _tt54b.apply(this,arguments)}finally{TK54=null}};
dialog=(function(prev){return function(lines,cb){try{const n=TK54;if(n&&!n.t54&&Array.isArray(lines)){const lv=lv54(),tips=new Set(n.lines||[]),hasTalk=lines.some(l=>l&&l._c54);
    let L=lines.slice();if(lv>=2)L=L.filter(l=>!tips.has(l.t));if(!hasTalk){const q=L.findIndex(l=>/^Quest/.test(l.t));const C=charla54(n);if(q>=0)L.splice(q,0,...C);else L.push(...C)}
    if(lv>=2)L.forEach(l=>{if(/^Quest/.test(l.t))l.t=l.t.replace(/^Quest/,"Misión")});if(L.length)lines=L}}catch(e){console.warn(e)}return prev.call(this,lines,cb)}})(dialog);
const _sl54=showLine;showLine=function(){const l=dq&&dq[0];const r=_sl54.apply(this,arguments);try{if(l&&l.play)setTimeout(()=>{try{playLine(l.play)}catch(e){}},200)}catch(e){}return r};
HZafter54("teachLines",L=>{try{const lv=lv54();if(!L||!L.length)return;const last=L.length-1;
    if(lv<=1){L[0].t="Oye, esta se te escapó (you missed this one). Let me walk you through it.";L[last].t="Ahora tú. (Your turn: one try, no pressure.)";return L}
    if(lv===2){L[0].t="Oye, esta se te escapó (you missed this one). Te la explico.";L[last].t="Ahora tú. (Your turn.)"}else{L[0].t="Oye, esta se te escapó. Te la explico.";L[last].t="Ahora tú."}return L}catch(e){}});
/* scenes: support by level, and a slower repeat plus the key word after a miss */
function key54(say){const ws=words52(say).filter(w=>!w.includes(" ")&&gl54(w));ws.sort((a,b)=>{const A=CZ.w[a]||{},B=CZ.w[b]||{};return(A.c?1:0)-(B.c?1:0)||(A.n||0)-(B.n||0)});return ws[0]||null}
HZafter54("scnPost",(r0,args)=>{try{const s=args[0];if(!s||!s.rounds||s.phase==="end")return;const r=s.rounds[s.i];if(!r)return;const lv=lv54(),who=r.who||(s.S&&s.S.who)||"",q=view.querySelector('.q[lang="es"]');if(!q)return;
  if(s.phase==="q"){if(lv<=1&&!document.getElementById("hint54")){const i0=s.i;setTimeout(()=>{try{if(s.i!==i0||s.phase!=="q"||!view.contains(q)||document.getElementById("hint54"))return;const b=document.getElementById("tools50")||q;b.insertAdjacentHTML("afterend",`<div class="small hz-nogl" id="hint54" style="color:var(--gold)">💡 ${esc(who)} gives you the gist: ${esc(r.en)}</div>`)}catch(e){}},4500)}
    else if(lv===2&&!document.getElementById("kw54")){const k=key54(r.say);if(k){const b=document.getElementById("tools50")||q;b.insertAdjacentHTML("afterend",`<button class="btn sm" id="kw54" style="text-transform:none">🔑 Palabra clave</button>`);document.getElementById("kw54").onclick=e=>{e.target.outerHTML=`<div class="small hz-nogl" style="color:var(--gold)">🔑 «${esc(k)}» = ${esc(gl54(k))}</div>`;try{tap48(k)}catch(x){}}}}}
  if(s.phase==="a"&&r.opts&&s.pick!=null&&!document.getElementById("rc54")){const ok=r.opts[s.pick].ok,k=key54(r.say),why=view.querySelector(".why");if(!why)return;
    if(!ok){why.insertAdjacentHTML("beforebegin",`<div class="small hz-nogl" id="rc54" style="color:var(--gold)">🐢 ${esc(who)} ${lv<=2?"te lo repite más despacio (says it again, slower)":"te lo repite más despacio"}${k?". Palabra clave: «"+esc(k)+"»"+(lv<=2?" = "+esc(gl54(k)):""):""}</div>`);if(!r._rc54){r._rc54=1;setTimeout(()=>{try{slow50(r.say)}catch(e){}},500)}}
    else if(lv<=2){const n=words52(r.say+" "+r.ok).find(w=>!w.includes(" ")&&gl54(w)&&!(CZ.w[w]&&CZ.w[w].c));if(n)why.insertAdjacentHTML("afterend",`<div class="small hz-nogl" id="rc54">➕ ${esc(who)} te enseña: «${esc(n)}» = ${esc(gl54(n))}</div>`)}}}catch(e){console.warn(e)}});
/* test and driver handles */
window.HZtalk=id=>{const n=NPCS.find(x=>x.id===id||x.n===id);if(n)talkTo(n)};window.HZcheck=lid=>check48(lid);
window.HZ54ok=true;
