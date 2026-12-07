/* ---------- 52. Cazapalabras: honest word collection, catch moments, phrase glosses, 2026-11-30 ----------
   Every Spanish word you meet in stories, scenes and checks goes into your Cazapalabras with an honest stage:
     👁 Vista (seen)  →  🔎 Reconocida (met on 2+ days, or looked up)  →  ✋ Atrapada (got it right on a later day with no help)
     →  🗣️ Dicha (built it yourself in Dilo tú). Looking a caught word up again on a later day means it slipped.
   Catches happen in normal play: a word you met before turns up again and you understand it without tapping. No quiz.
   Also: phrase-aware glosses (hace calor, tiene sed, a la orden...), numbers in the glossary, a gender heads-up before
   un/una is judged, scenes count for "what you can do", Dilo tú offered after a scene, the path box tells the real level rule. */
if(!st.cz)st.cz={w:{}};const CZ=st.cz;CZ.w=CZ.w||{};
let sv52=0;const save52=()=>{clearTimeout(sv52);sv52=setTimeout(()=>{try{save()}catch(e){}},700)};
const nrm52=w=>String(w||"").toLowerCase().replace(/^[¿¡«"'(]+|[?!.,;:»"')]+$/g,"").trim();
const SKIP52=new Set("el la los las un una unos unas de del al a en y o que se lo le me te mi tu su es no si por para con muy más mas ya yo tú él ella nos les sus mis tus".split(" "));
const COSTA52=new Set("ajá eche llave bacano pelao pelaos cuñao mondao vaina chévere tinto parce nojoda ombe 'toy pa' cansao seño mana manito".split(" "));
let words52=t=>(String(t||"").match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ']+/g)||[]).map(nrm52).filter(w=>w.length>1&&!SKIP52.has(w));
function W52(w){return CZ.w[w]||(CZ.w[w]={f:today(),d:[],n:0,t:0})}
function stage52(o){if(o.s)return 3;if(o.c)return 2;if(o.t>0||(o.d||[]).length>=2)return 1;return 0}
const ST52=[["👁","Vista","Seen"],["🔎","Reconocida","Recognized"],["✋","Atrapada","Caught"],["🗣️","Dicha","Said"]];
const MT52={};function meet52(text,where){const td=today(),key=String(text||"").slice(0,200),now=Date.now();if(MT52[key]&&now-MT52[key]<90000)return;MT52[key]=now;words52(text).forEach(w=>{const o=W52(w);o.n++;if(!o.d.includes(td)){o.d.push(td);if(o.d.length>12)o.d.shift()}if(!o.h&&where)o.h=String(where).slice(0,40)});save52()}
let catchDay52="";
function catch52(ws,why){const td=today(),got=[];ws.forEach(w=>{const o=CZ.w[w];if(!o||o.c||o.f>=td||o.lt===td)return;o.c=td;got.push(w)});
  if(got.length){save52();const first=catchDay52!==td;catchDay52=td;setTimeout(()=>{try{toast("✋ ¡Atrapada! «"+got.slice(0,3).join("», «")+"»: you knew "+(got.length>1?"them":"it")+" without help."+(first?" ✨":""));popText("✋ ¡Atrapada!","#f5c542");sfx.rank()}catch(e){}},350)}}
function said52(ws){const td=today();let n=0;ws.forEach(w=>{const o=W52(w);if(!o.s){o.s=td;n++}});if(n){save52();setTimeout(()=>{try{toast("🗣️ ¡Dicha! You built it yourself: "+n+" word"+(n>1?"s":"")+" said.")}catch(e){}},300)}}

/* exposure: words shown in story and scene lines */
const _wr52=wrap48;wrap48=function(root){const r=_wr52.apply(this,arguments);try{if(root){meet52(root.textContent,(view.querySelector("h1")||{}).textContent);phraseBind52(root)}}catch(e){}return r};
/* looking a word up: counts as help; a caught word looked up on a later day has slipped */
const _tp52=tap48;tap48=function(w){const r=_tp52.apply(this,arguments);try{const n=nrm52(w),o=W52(n),td=today();o.t++;if(o.c&&o.c<td){o.c=null;o.sl=(o.sl||0)+1}o.lt=td;save52()}catch(e){}return r};
/* catching: a right answer on a later day, with no lookup that day */
const _rc52=record;record=function(id,ok){const r=_rc52.apply(this,arguments);try{const it=IBY[id];if(it){const p=typeof pair51==="function"?pair51(it):[it.a,""];const ws=words52(p[0]);meet52(p[0]);
    if(ws.length&&ws.length<=3){if(ok)catch52(ws);else ws.forEach(w=>{const o=CZ.w[w];if(o&&o.c&&o.c<today()){o.c=null;o.sl=(o.sl||0)+1}})}}}catch(e){}return r};
/* scenes: a first-try right reply on a later day catches the words you understood */
const _post52=window.HZscnPost;window.HZscnPost=function(s,again){const r0=_post52?_post52.apply(this,arguments):undefined;try{if(!s)return r0;const r=s.rounds&&s.rounds[s.i];
    if(s.phase==="a"&&r&&r.opts&&s.pick!=null&&r.opts[s.pick].ok&&!r._miss48&&!r._cz52){r._cz52=1;catch52(words52(r.say+" "+r.ok))}
    if(s.phase==="q"&&r&&r.opts&&!(st.stars["5A"]>0)&&!document.getElementById("gx52")){const ts=r.opts.map(o=>String(o.t));if(ts.some(t=>/\b(un|el)\b/i.test(t))&&ts.some(t=>/\b(una|la)\b/i.test(t))){const q=view.querySelector('.q[lang="es"]');if(q)q.insertAdjacentHTML("afterend",`<div class="small" id="gx52" style="color:var(--gold)">💡 Heads-up: Spanish nouns are masculine or feminine. un / el go with masculine words (un tinto), una / la with feminine ones (una arepa).</div>`)}}
    if(s.phase==="end"&&s.key&&SCN[s.key]&&!/^boss_/.test(s.key)&&typeof diloTu==="function"&&!document.getElementById("dt52")){const h=view.querySelector("[data-back]");if(h)h.insertAdjacentHTML("beforebegin",`<button class="btn gold wide" id="dt52" style="text-transform:none">🗣️ Dilo tú · build your own reply from word tiles</button>`);const b=document.getElementById("dt52");if(b){b.onclick=()=>diloTu(s.key);try{b.focus()}catch(e){}}}}catch(e){console.warn(e)}return r0};
/* Dilo tú: a correctly built reply marks its words as said */
try{const _dr52=dtRender;dtRender=function(){const r=_dr52.apply(this,arguments);try{if(DT&&DT.checked&&DT.checked.ok){DT._s52=DT._s52||{};if(!DT._s52[DT.i]){DT._s52[DT.i]=1;said52(words52(DT.rs[DT.i].ok))}}}catch(e){}return r}}catch(e){}

/* ---- phrase-aware glosses and numbers ---- */
Object.assign(CORE48,{uno:"one",dos:"two",tres:"three",cuatro:"four",cinco:"five",seis:"six",siete:"seven",ocho:"eight",nueve:"nine",diez:"ten",once:"eleven",doce:"twelve",quince:"fifteen",veinte:"twenty",treinta:"thirty",cuarenta:"forty",cincuenta:"fifty",cien:"a hundred",ciento:"a hundred (and...)",quinientos:"five hundred",mil:"a thousand",millón:"a million",orden:"order (a la orden = at your service)",claro:"clear, of course",un:"a, one (masculine)",una:"a, one (feminine)",el:"the (masculine)",la:"the (feminine)"});GL48=null;
const PHR52={"hace calor":"it's hot (weather)","hace frío":"it's cold (weather)","hace sol":"it's sunny","hace mucho calor":"it's very hot","tiene sed":"is thirsty","tengo sed":"I'm thirsty","tienes sed":"you're thirsty","tiene hambre":"is hungry","tengo hambre":"I'm hungry","a la orden":"at your service, you're welcome","claro que sí":"of course","con mucho gusto":"my pleasure","mucho gusto":"nice to meet you","por favor":"please","para llevar":"to go (takeout)","para tomar aquí":"for here","qué más":"what's up? (Colombian)","de una":"let's do it, right away","qué pena":"sorry, excuse me","me regala":"can I get... (polite ordering)","está bien":"it's fine","no sé":"I don't know","lo siento":"I'm sorry","buenas tardes":"good afternoon","buenos días":"good morning","buenas noches":"good evening, good night","mil pesos":"a thousand pesos","cómo así":"what do you mean? (Colombian)","qué le provoca":"what would you like?","sin azúcar":"without sugar","con azúcar":"with sugar","es de mañana":"it's morning"};
const PHRK52=Object.keys(PHR52).sort((a,b)=>b.split(" ").length-a.split(" ").length);
function phraseAt52(spans,i){const ws=spans.map(s=>nrm52(s.dataset.w));for(const p of PHRK52){const pw=p.split(" ");for(let k=0;k<pw.length;k++){const st0=i-k;if(st0<0||st0+pw.length>ws.length)continue;let ok=true;for(let j=0;j<pw.length;j++){if(ws[st0+j]!==pw[j]){ok=false;break}}if(ok)return p}}return null}
function phraseBind52(root){const spans=[...root.querySelectorAll(".gl48")];spans.forEach((s,i)=>{const p=phraseAt52(spans,i);if(!p)return;s.onclick=e=>{e.stopPropagation();const g=gloss48(s.dataset.w);try{bubble48("«"+p+"» · "+PHR52[p]+(g?"   ("+s.dataset.w+": "+g.g+")":""))}catch(x){}tap48(s.dataset.w)}})}

/* ---- "what you can do" counts the matching scenes too ---- */
canDo47=function(lv){const C=CAN47[lv];if(!C)return[];const sceneDone=lid=>{const k=LSCN48[lid];return !!(k&&st.in48&&st.in48.scn&&st.in48.scn[k])};
  return C.c.map(([es,en,ids])=>{const v=ids.filter(id=>LBY[id]);const d=v.filter(id=>(st.stars[id]||0)>0||sceneDone(id)).length;return{es,en,d,n:v.length,ok:v.length>0&&d===v.length}})};

/* ---- the Cazapalabras screen ---- */
function czList52(){return Object.entries(CZ.w).map(([w,o])=>({w,o,s:stage52(o)}))}
function czCount52(){const c=[0,0,0,0];czList52().forEach(x=>c[x.s]++);return c}
function lemma52(w){try{const ir=IRR48[w]||IRR48[w.normalize("NFD").replace(/[̀-ͯ]/g,"")];if(ir)return ir;const g=gloss48(w);if(g&&/^[a-zñáéíóú]+:/.test(g.g))return g.g.split(":")[0]}catch(e){}return w}
function czScreen52(){const L0=czList52(),c=czCount52(),fam={};L0.forEach(x=>{const l=lemma52(x.w);(fam[l]=fam[l]||[]).push(x)});
  const row=x=>{const g=(()=>{try{if(PHR52[x.w])return PHR52[x.w];const y=gloss48(x.w);return y?y.g:""}catch(e){return""}})();const S=ST52[x.s];const fm=fam[lemma52(x.w)];const ev=fm&&fm.length>1?fm.filter(y=>y.w!==x.w).map(y=>y.w).slice(0,3):[];
    return `<div class="row" style="gap:8px;align-items:flex-start;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06)"><span title="${S[2]}" style="min-width:24px">${S[0]}</span><div style="flex:1"><b lang="es">${esc(x.w)}</b>${COSTA52.has(x.w)?` <span class="chip" style="font-size:10px">costeña</span>`:""}${x.o.sl?` <span class="chip" style="font-size:10px">se escapó ×${x.o.sl}</span>`:""}<div class="small muted">${esc(g||"·")}${ev.length?` · evoluciones: ${esc(ev.join(", "))}`:""}</div></div><div class="small muted" style="text-align:right">${x.o.n}× · ${(x.o.d||[]).length} día${(x.o.d||[]).length===1?"":"s"}${x.o.h?`<br>${esc(x.o.h)}`:""}</div></div>`};
  const by=k=>L0.filter(x=>x.s===k).sort((a,b)=>b.o.n-a.o.n);const near=by(1).slice(0,12);
  view.innerHTML=`<div class="stack hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🪝 Cazapalabras · Word catcher</h1>${backBtn("Back")}</div>
   <div class="small muted">Every word you meet lands here. It only moves up when you show you know it: catch it by getting it right on a later day without looking it up, then say it yourself in Dilo tú. Look it up again later and it slips back. No grades, just what's really yours.</div>
   <div class="row" style="gap:6px;flex-wrap:wrap">${ST52.map((S,i)=>`<span class="chip ${i>=2&&c[i]?"good":""}">${S[0]} ${S[1]} · ${c[i]}</span>`).join("")}</div>
   ${c[2]+c[3]?`<div class="win stack" style="gap:2px"><b>✋ Atrapadas y dichas · Caught and said</b>${by(3).concat(by(2)).slice(0,40).map(row).join("")}</div>`:`<div class="win small">No catches yet. A catch happens when a word you met on an earlier day comes back and you get it right without tapping it.</div>`}
   ${near.length?`<div class="win stack" style="gap:2px"><b>🔎 Casi · Almost caught</b><div class="small muted">Met more than once or looked up. Next time one shows up, try it without tapping.</div>${near.map(row).join("")}</div>`:""}
   ${by(0).length?`<div class="win stack" style="gap:2px"><b>👁 Vistas · Seen once</b><div class="small">${by(0).slice(0,60).map(x=>esc(x.w)).join(" · ")}${by(0).length>60?" …":""}</div></div>`:""}
   <button class="btn wide" id="cz52p">📈 Tu progreso</button></div>`;
  wireBack();document.getElementById("cz52p").onclick=()=>openScreen(progScreen47)}
window.HZcaza=()=>openScreen(czScreen52);

/* entry points: mission card, progress screen, HUD */
const _hb52=hoyBox;hoyBox=function(){let h=_hb52.apply(this,arguments);try{const c=czCount52(),pc='<button class="btn sm" id="pc47p">';if(h.includes(pc))h=h.replace(pc,`<button class="btn sm" id="cz52m" style="text-transform:none">🪝 ${c[2]+c[3]} atrapadas</button>`+pc)}catch(e){}return h};
const _rm52=renderMenu;renderMenu=function(){const r=_rm52.apply(this,arguments);try{const b=document.getElementById("cz52m");if(b)b.onclick=()=>openScreen(czScreen52);
    const pb=document.getElementById("pathBox");if(pb){const sm=[...pb.querySelectorAll(".small")].find(e=>/Beat \d+ bosses/.test(e.textContent));if(sm)sm.textContent="To move up: finish 90% of your route steps, take in enough Spanish lines, and pass the gist check. 📈 Progreso shows exactly where you are."}}catch(e){}return r};
const _ps52=progScreen47;progScreen47=function(){const r=_ps52.apply(this,arguments);try{const c=czCount52();const h=view.querySelector("h1");if(h&&!document.getElementById("cz52b")){h.parentElement.insertAdjacentHTML("afterend",`<button class="btn gold wide" id="cz52b" style="text-transform:none">🪝 Cazapalabras · ✋ ${c[2]} atrapadas · 🗣️ ${c[3]} dichas · 🔎 ${c[1]} casi</button>`);document.getElementById("cz52b").onclick=()=>openScreen(czScreen52)}}catch(e){}return r};
const _hi52=hudIn50;hudIn50=function(){const r=_hi52.apply(this,arguments);try{const e=document.getElementById("hIn50");if(e){const c=czCount52();e.textContent=e.textContent.replace(/🧠 \d+$/,"✋ "+(c[2]+c[3]));e.title="Spanish lines taken in · scenes lived · words caught"}}catch(x){}return r};
/* ---- S1 fixes: strict Dicha, separate counts, clean Dilo tú, verb glosses first, ¿Te acuerdas? ---- */
/* Dicha only for words already caught or met on an earlier day; building one the same day it was taught is just "built" */
said52=function(ws){const td=today();let n=0,b=0;ws.forEach(w=>{const o=W52(w);if(o.s)return;if(o.c||o.f<td){o.s=td;n++}else if(o.b!==td){o.b=td;b++}});save52();
  setTimeout(()=>{try{if(n)toast("🗣️ ¡Dicha! "+n+" word"+(n>1?"s":"")+" you already knew, now said by you.");else if(b)toast("🧱 Built it! Come back to it on another day and it counts as yours.")}catch(e){}},300)};
document.head.insertAdjacentHTML("beforeend",`<style>[data-tile] .hz-gl,.chip .hz-gl{display:none!important}</style>`);
try{const _dr53=dtRender;dtRender=function(){const r=_dr53.apply(this,arguments);try{
    const tw=document.createTreeWalker(view,NodeFilter.SHOW_TEXT);let x;while(x=tw.nextNode()){if(/HP (fully )?restored\.?\s*/.test(x.nodeValue))x.nodeValue=x.nodeValue.replace(/HP (fully )?restored\.?\s*/g,"")}
    const R=DT&&DT.rs&&DT.rs[DT.i];if(DT&&DT.checked&&R&&VMAP[String(R.ok).trim()]&&!document.getElementById("dtp53")){const nx=document.getElementById("dtNext");if(nx){nx.insertAdjacentHTML("beforebegin",`<button class="btn wide" id="dtp53">🔊 Escucha cómo suena · hear it</button>`);document.getElementById("dtp53").onclick=()=>{try{playLine(String(R.ok).trim())}catch(e){}}}}}catch(e){}return r}}catch(e){}
/* glossary: verb forms before the accent-stripped fallback (está = is, not esta = this) */
Object.assign(CORE48,{regala:"gives (regalar); «¿me regala...?» = can I get...?",regalar:"to give (as a gift)",regálame:"give me / can I get (regalar)"});GL48=null;
const _gl53=gloss48;gloss48=function(w){try{if(!GL48)GL48=glBuild48();const n=nrm48(w);if(!GL48[n]){const ir=IRR48[n];if(ir&&GL48[ir])return{w:n,g:ir+": "+GL48[ir]}}}catch(e){}return _gl53.apply(this,arguments)};
/* separate counts everywhere */
const czC53=()=>{const c=czCount52();return{caught:c[2],said:c[3]}};
hoyBox=(function(prev){return function(){let h=prev.apply(this,arguments);try{const k=czC53();h=h.replace(/🪝 \d+ atrapadas/,"🪝 ✋ "+k.caught+" · 🗣️ "+k.said)}catch(e){}return h}})(hoyBox);
hudIn50=(function(prev){return function(){const r=prev.apply(this,arguments);try{const e=document.getElementById("hIn50");if(e){const k=czC53();e.textContent=e.textContent.replace(/✋ \d+$/,"✋ "+k.caught+" · 🗣️ "+k.said)}}catch(x){}return r}})(hudIn50);
/* ¿Te acuerdas?: a voice from an earlier day; understand it without tapping and those words are caught */
function recallLines53(){const td=today(),done=Object.keys((st.in48&&st.in48.scn)||{});const out=[];
  done.forEach(k=>{const S=SCN[k];(S&&S.rounds||[]).forEach(r=>{const say=String(r.say||"").trim();if(!say||!r.en||!VMAP[say])return;const ws=words52(say);if(ws.some(w=>{const o=CZ.w[w];return o&&o.f<td&&!o.c}))out.push({es:say,en:r.en,who:r.who||S.who||""})})});return shuffle(out)}
function recallRun53(){const L=recallLines53().slice(0,4);if(!L.length){toast("Nothing from earlier days yet. Play today, and tomorrow some voices come back.");return}I48.ta=today();save52();
  const all=voicedPool49();const R=L.map(x=>({play:x.es,pre:"☕ ¿Te acuerdas? "+esc(x.who||"Someone")+" from an earlier day. No tapping: just get the gist.",q:"¿Qué dijo? · What did they say?",
    opts:shuffle([{t:x.en,ok:true}].concat(shuffle(all.filter(y=>y.en!==x.en)).slice(0,3).map(y=>({t:y.en,ok:false})))),why:"«"+esc(x.es)+"»",on:ok=>{if(ok)catch52(words52(x.es))}}));
  drill47({title:"☕ ¿Te acuerdas?",rounds:R,xp:10,again:()=>HZnext(),againLabel:"▶️ Siguiente paso",noOps:true})}
window.HZrecuerda=recallRun53;
hoyBox=(function(prev){return function(){let h=prev.apply(this,arguments);try{if(I48.ta!==today()&&recallLines53().length){const row=`<div class="row" style="gap:8px;align-items:center;margin-top:2px"><span class="chip" style="min-width:26px;text-align:center">☕</span><span style="flex:1">¿Te acuerdas? · voices from earlier days (1 min)</span><button class="btn sm gold" id="hoyTA53">Escuchar</button></div>`;const k=h.lastIndexOf("</div>");if(k>0)h=h.slice(0,k)+row+h.slice(k)}}catch(e){}return h}})(hoyBox);
renderMenu=(function(prev){return function(){const r=prev.apply(this,arguments);try{const b=document.getElementById("hoyTA53");if(b)b.onclick=recallRun53}catch(e){}return r}})(renderMenu);

window.HZ52ok=true;
