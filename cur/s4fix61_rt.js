/* ---------- 61. Promesas: Dre S4 and the second Palteca audit (2026-12-01) ----------
   1  NPCs keep promises: a "mañana te pregunto" question comes before any tutor talk.
   2  One streak: 🔥 is the study streak (the Hoy box's racha) everywhere; answers in a row show as ⚡ only from 3.
   3  Quick check: picking Sure / Think so / No idea shows the choices at once; choices stay in one language; the end
      screen drops the 0/1872 count and the second countdown.
   4  Stories at your level: Emily offers the story you'll understand best; a story with lots of new words says so.
   5  Dicha without Dilo tú: finishing 🎙 Sombra on a line from an earlier day counts as saying it; Cazapalabras says so.
   6  English fades: once the 30-day sprint's fade level is 1+, scenes stop auto-showing the English gist.
   7  Small fixes: no glosses inside drill answers, "hermanos = brothers", Emily's story offer titled as a story, and a
      dialog never opens hidden behind a screen. */

/* ---- 1. promises first ---- */
talkTo=(function(prev){return function(n){try{const Q=st.npc54&&st.npc54[n&&n.id];if(Q&&Q.w&&Q.d<td54()&&Q.asked!==td54()&&CZ.w[Q.w]&&!CZ.w[Q.w].c&&gl54(Q.w)){
    const L=lvl55();dialog([{_c54:1,who:n.n,t:greet55(n)+(L===1?" Ayer te prometí una pregunta. (I promised you a question yesterday.)":(P55(n).tu?" Ayer te prometí una pregunta.":" Ayer le prometí una pregunta."))}],()=>openScreen(()=>ask54(n)));return}}catch(e){console.warn(e)}return prev.apply(this,arguments)}})(talkTo);

/* ---- 2. one streak ---- */
const streak61=()=>(st.hoy&&st.hoy.streak)||0;
hudRefresh59=(function(prev){return function(){const r=prev.apply(this,arguments);try{const s=streak61(),h=st.hot||0;const hot=document.getElementById("hzTopHot");if(hot){hot.textContent="🔥 "+s+(h>=3?" · ⚡ "+h:"");hot.title="🔥 study streak (days) · ⚡ right answers in a row"}
  const w=document.getElementById("hzWH");if(w)w.textContent="❤️ "+Math.max(0,st.hp|0)+"/"+maxHP()+" · 🔥 "+s}catch(e){}return r}})(hudRefresh59);
toast=(function(prev){return function(t){const m=String(t==null?"":t).match(/^Day (\d+) streak/);if(m){try{if(fresh60())return}catch(e){}const s=streak61();t=s>0?"🔥 Racha "+s+(s===1?" día":" días")+". Practice today and it grows.":"🔥 A new streak starts today. ¡Vamos!"}return prev.call(this,t)}})(toast);

/* ---- 3. quick check ---- */
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-cf]");if(!b)return;setTimeout(()=>{const rv=document.getElementById("drRev");if(rv&&rv.isConnected){rv.disabled=false;rv.click()}},120)});
const isEs61=t=>{t=String(t||"").trim();if(!t)return false;if(/[áéíóúñ¿¡]/i.test(t))return true;const ws=t.toLowerCase().match(/[a-zñ]+/g)||[];if(!ws.length)return false;let g=0;ws.forEach(w=>{try{if(gl54(w)||HELP55.has(w))g++}catch(e){}});return g/ws.length>=.6};
try{makeQ=(function(prev){return function(it){const q=prev.apply(this,arguments);try{if(!q||!q.opts||q.opts.length<3||q.recall)return q;const ok=q.opts.find(o=>o.ok);if(!ok)return q;const L=isEs61(strip51(ok.t));
  const keep=q.opts.filter(o=>o.ok||isEs61(strip51(o.t))===L);if(keep.length===q.opts.length)return q;const have=new Set(keep.map(o=>strip51(o.t).toLowerCase()));
  const pool=shuffle(ITEMS.filter(x=>x.id!==it.id)).map(x=>({a:strip51(x.a),d:Math.abs((x.ch||0)-(it.ch||0))+(met51(x)?0:.5)})).filter(o=>o.a&&o.a.length<40&&o.a.split(" ").length<=Math.max(4,ok.t.split(" ").length+2)&&isEs61(o.a)===L&&!have.has(o.a.toLowerCase())).sort((p,q2)=>p.d-q2.d).map(o=>o.a);
  while(keep.length<q.opts.length&&pool.length){const a=pool.shift();if(!have.has(a.toLowerCase())){have.add(a.toLowerCase());keep.push({t:a,ok:false})}}
  if(keep.length>=3)q.opts=shuffle(keep)}catch(e){}return q}})(makeQ)}catch(e){}
new MutationObserver(()=>{try{view.querySelectorAll(".small.muted").forEach(d=>{if(!d.dataset.l61&&/\d+\/\d+ locked · \d+ never seen · \d+ day\(s\) left/.test(d.textContent)){d.dataset.l61=1;const m=d.textContent.match(/^(\d+)\//);d.textContent="🔒 "+(m?m[1]:0)+" locked in so far · a word locks when you get it right on two different days"}});
  view.querySelectorAll("div,span").forEach(e=>{if(!e.children.length&&/^Locked in for Cartagena$/i.test(e.textContent.trim()))e.textContent="Locked in"})}catch(e){}}).observe(view,{childList:true,subtree:true});

/* ---- 4. stories at your level ---- */
const known61=w=>{const o=CZ.w[w];return !!(o&&((o.n||0)>=2||o.c||o.t))||KNOWN57.has(w)||HELP55.has(w)};
const share61=S=>{const ws=(S.s||[]).flatMap(l=>words52(Array.isArray(l)?l[0]:l)).filter(w=>!w.includes(" "));return ws.length?ws.filter(known61).length/ws.length:0};
try{inStory=(function(prev){return function(){try{const fl=curFL(),ok=x=>x.lv<=fl&&VAUD&&(x.id+".mp3") in VAUD;const open=CI.filter(x=>ok(x)&&!st.ci.done[x.id]);if(open.length>1){return open.map(x=>({x,s:share61(x)})).sort((a,b)=>b.s-a.s||a.x.lv-b.x.lv)[0].x}}catch(e){}return prev.apply(this,arguments)}})(inStory)}catch(e){}
ciStart=(function(prev){return function(id){const r=prev.apply(this,arguments);try{if(!/Palabras nuevas|New words/i.test(view.textContent)||document.getElementById("hard61"))return r;const S=CI.find(x=>x.id===id);if(!S)return r;const s=share61(S);
  if(s<.65){const go=document.getElementById("nwGo");const html=`<div class="win small hz-nogl" id="hard61" style="border-color:var(--gold)!important">🌤 This story has a lot of new words for you (about ${Math.round(s*100)}% familiar). Listen once just for the idea: the pictures carry it. Tap any word you're curious about. A second listen tomorrow will feel very different.</div>`;if(go)go.insertAdjacentHTML("beforebegin",html)}}catch(e){}return r}})(ciStart);

/* ---- 5. Dicha via Sombra; Cazapalabras copy ---- */
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("button");if(!b||!/Sombra/i.test(b.textContent)||b.dataset.s61)return;try{const card=b.closest(".win");const line=card&&[...card.querySelectorAll("div")].find(d=>d.children.length===0&&/^«[\s\S]+»$/.test(d.textContent.trim()));if(!line)return;
  const t=line.textContent.trim().slice(1,-1),L=lineLen(t),gap=(L*2+1.1)*1000;b.dataset.s61=1;setTimeout(()=>{try{delete b.dataset.s61;said52(words52(t))}catch(x){}},2*gap+L*1000+800)}catch(x){}},true);
if(typeof czScreen52==="function"){czScreen52=(function(prev){return function(){const r=prev.apply(this,arguments);try{const tw=document.createTreeWalker(view,NodeFilter.SHOW_TEXT);let x;while(x=tw.nextNode()){if(/say it yourself in Dilo tú/.test(x.nodeValue))x.nodeValue=x.nodeValue.replace("say it yourself in Dilo tú","say it yourself on a later day (🎙 Sombra on a scene line, or 🧠 Pensar)")}}catch(e){}return r}})(czScreen52)}

/* ---- 6. English fades with the sprint ---- */
HZafter54("scnPost",()=>{try{if(typeof window.englishFadeLevel==="function"&&window.englishFadeLevel()>=1){const h=document.getElementById("hint54");if(h)h.remove();window.__noHint61=1}}catch(e){}});
new MutationObserver(()=>{try{if(window.__noHint61&&typeof window.englishFadeLevel==="function"&&window.englishFadeLevel()>=1){const h=document.getElementById("hint54");if(h)h.remove()}}catch(e){}}).observe(view,{childList:true,subtree:true});

/* ---- 7. small fixes ---- */
document.head.insertAdjacentHTML("beforeend",`<style id="s61">#op47 .hz-gl,[data-o47] .hz-gl,#view:has(#op47) .win > b .hz-gl,[data-pk] .hz-gl{display:none!important}</style>`);
Object.assign(CORE48,{hermanos:"brothers, siblings",hermanas:"sisters",hijos:"children, sons",abuelos:"grandparents",papás:"parents"});GL48=null;
new MutationObserver(()=>{try{if(!/Escucha:/.test(view.textContent))return;const tw=document.createTreeWalker(view,NodeFilter.SHOW_TEXT);let x;while(x=tw.nextNode()){if(/¿Cambiamos\? · Switch it up\?/.test(x.nodeValue)&&!/se nota cansancio|dipped/i.test(view.textContent))x.nodeValue=x.nodeValue.replace("¿Cambiamos? · Switch it up?","🎧 Un cuento para ti · story time")}}catch(e){}}).observe(view,{childList:true,subtree:true});
dialog=(function(prev){return function(){try{if(typeof mode!=="undefined"&&mode!=="world"&&view&&!view.hidden&&mode!=="battle"){toWorld()}}catch(e){}return prev.apply(this,arguments)}})(dialog);
window.HZ61ok=true;
