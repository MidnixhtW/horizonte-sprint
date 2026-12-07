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
