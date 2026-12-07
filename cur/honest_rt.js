/* ---------- 53. Honestidad: fixes from Dre's S2 (next-day) playtest, 2026-11-30 ----------
   1  Catches stay honest: a word shown on a teaching screen in the last 10 minutes (quick look, teach card, new-words list,
      Escucha primero) can't be caught, and first playthroughs of scenes don't catch. Catches come from ¿Te acuerdas?,
      replays and review on later days.
   2  On a new day ¿Te acuerdas? leads the Hoy box, with up to 6 voices from every finished scene.
   3  Pensar counts: "Lo dije bien" on a first try builds the sentence's words (Dicha on a later day, same rule as tiles).
   4  Review runs 6 at a time and skips accent-mark traps.
   5  Lesson 5A is one rule plus an el/la sorting game that tests the idea, with exceptions as boss variants. */
const RX53=10*60*1000;
function shown53(text){try{const now=Date.now();words52(text).forEach(w=>{const o=CZ.w[w];if(o)o.rx=now});save52()}catch(e){}}
try{Object.keys(CZ.w).forEach(w=>{const o=CZ.w[w];if(!o.n&&!o.t&&!o.c&&!o.s&&!o.b)delete CZ.w[w]})}catch(e){}
const recent53=w=>{const o=CZ.w[w];return !!(o&&o.rx&&Date.now()-o.rx<RX53)};
catch52=(function(prev){return function(ws,why){return prev.call(this,(ws||[]).filter(w=>!recent53(w)),why)}})(catch52);
/* mark teaching screens */
check48=(function(prev){return function(){const r=prev.apply(this,arguments);try{const q=view.querySelector("[data-pv51]");if(q)shown53(q.textContent)}catch(e){}return r}})(check48);
startScene=(function(prev){return function(){const r=prev.apply(this,arguments);try{if(/te enseña/.test((view.querySelector("h1")||{}).textContent||""))shown53(view.textContent)}catch(e){}return r}})(startScene);
ciStart=(function(prev){return function(){const r=prev.apply(this,arguments);try{if(/Palabras nuevas|New words/i.test(view.textContent))shown53([...view.querySelectorAll(".win")].map(w=>w.textContent).join(" "))}catch(e){}return r}})(ciStart);
renderBrief=(function(prev){return function(){const r=prev.apply(this,arguments);try{const c=brief&&brief.cards[brief.i];if(c&&c.k==="in")shown53((c.ls||[]).map(x=>x[1]).join(" "))}catch(e){}return r}})(renderBrief);
/* no catches from a scene's first playthrough: only replays of finished scenes count */
window.HZscnPost=(function(prev){return function(s,again){if(s&&s.phase==="a"){const r=s.rounds&&s.rounds[s.i];if(r&&!(st.in48&&st.in48.scn&&st.in48.scn[s.key]))r._cz52=1}return prev.apply(this,arguments)}})(window.HZscnPost);

/* ---- 2. ¿Te acuerdas? first on a new day, up to 6 voices ---- */
recallRun53=function(){const L=recallLines53().slice(0,6);if(!L.length){toast("Nothing from earlier days yet. Play today, and tomorrow some voices come back.");return}I48.ta=today();save52();
  const all=voicedPool49();const R=L.map(x=>({play:x.es,pre:"☕ ¿Te acuerdas? "+esc(x.who||"Someone")+" from an earlier day. No tapping: just get the gist.",q:"¿Qué dijo? · What did they say?",
    opts:shuffle([{t:x.en,ok:true}].concat(shuffle(all.filter(y=>y.en!==x.en)).slice(0,3).map(y=>({t:y.en,ok:false})))),why:"«"+esc(x.es)+"»",on:ok=>{if(ok)catch52(words52(x.es))}}));
  drill47({title:"☕ ¿Te acuerdas?",rounds:R,xp:10,again:()=>HZnext(),againLabel:"▶️ Siguiente paso",noOps:true})};
window.HZrecuerda=recallRun53;
hoyBox=(function(prev){return function(){let h=prev.apply(this,arguments);try{const m=h.match(/<div class="row"[^>]*>(?:(?!<div class="row").)*?id="hoyTA53"[^]*?<\/div>/);if(m){h=h.replace(m[0],"");const big=`<div class="win stack" id="ta53" style="gap:4px;border-color:var(--gold)!important;margin-bottom:6px"><b>☕ ¿Te acuerdas? · start here today</b><div class="small">Voices from earlier days. Understand them without tapping and those words are yours.</div><button class="btn gold wide" id="hoyTA53">🎧 Escuchar (1 min)</button></div>`;const k=h.indexOf('<div class="win stack" id="hoyBox"');if(k>=0)h=h.slice(0,k)+big+h.slice(k);else h=big+h}}catch(e){}return h}})(hoyBox);

renderMenu=(function(prev){return function(){const r=prev.apply(this,arguments);try{const t=document.getElementById("ta53"),tt=document.getElementById("todayTop");if(t&&tt&&t.parentElement!==tt){tt.insertBefore(t,tt.firstElementChild)}const b=document.getElementById("hoyTA53");if(b)b.onclick=recallRun53}catch(e){}return r}})(renderMenu);
/* ---- 3. Pensar counts ---- */
ltRender=(function(prev){return function(){const r=prev.apply(this,arguments);try{const ok=document.getElementById("ltOk");if(ok)ok.addEventListener("click",()=>{try{const S=LTS,k=S.q[0];if(S.miss&&S.miss[k])return;const es=S.T.s[k][1];said52(words52(es))}catch(e){}},true)}catch(e){}return r}})(ltRender);

/* ---- 4. review: 6 at a time, no accent traps ---- */
const trap53=q=>{try{const n=(q.opts||[]).map(o=>strip51(o.t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,""));return new Set(n).size<n.length}catch(e){return false}};
quickReview=(function(prev){return function(){let items=dueAll49().filter(met51);if(items.length<4){const pool=ITEMS.filter(it=>met51(it)&&!items.includes(it));(window.adaptivePick?adaptivePick(pool):shuffle(pool)).forEach(it=>{if(items.length<8)items.push(it)})}
    if(items.length<3)return prev.apply(this,arguments);const Q=[];for(const it of items){if(Q.length>=6)break;try{const q=makeQ(it,true,true);if(q&&q.opts&&q.opts.length>1&&!trap53(q))Q.push(q)}catch(e){}}
    if(Q.length<3)return prev.apply(this,arguments);const C={Q,i:0,first:{},again:new Set(),title:"Repaso · lo que ya conoces",heal:true,onEnd:revEnd49};try{stopSpeak()}catch(e){}openScreen(()=>chkDraw48(C))}})(quickReview);
window.HZrepaso=quickReview;
hoyBox=(function(prev){return function(){return prev.apply(this,arguments).replace("3-minute review","Repaso · 6 at a time")}})(hoyBox);

/* ---- 5. lesson 5A: one rule, then sort words into el / la ---- */
try{const l=LBY["5A"];if(l){l.hook="Spanish nouns are masculine or feminine, and the little word in front matches: el / un for masculine, la / una for feminine. Most -o words are masculine, most -a words feminine.";
  l.pts=["el tinto, un tinto · la casa, una casa. Learn the word together with its el or la.","A few break the pattern, like el día and la mano. You'll meet them as boss variants."];l.trap="Exceptions come later. For now: -o → el, -a → la."}}catch(e){}
const SORT53=[["mesa","la"],["tinto","el"],["casa","la"],["jugo","el"],["tienda","la"],["hermano","el"],["hermana","la"],["carro","el"],["playa","la"],["mercado","el"],["arepa","la"],["perro","el"]];
const BOSS53=[["día","el","El día ends in -a but takes el."],["mano","la","La mano ends in -o but takes la."],["problema","el","-ma words from Greek take el: el problema."],["ciudad","la","-dad words are feminine: la ciudad."]];
function sort53(){const met=w=>!!CZ.w[w];const pick=shuffle(SORT53).sort((a,b)=>(met(b[0])?1:0)-(met(a[0])?1:0)).slice(0,6),boss=shuffle(BOSS53).slice(0,2);
  const R=pick.map(([w,g])=>({pre:"Rule: -o words usually take <b>el</b>, -a words usually take <b>la</b>.",q:"¿El o la? · <span style=\"font-size:22px\" lang=\"es\">"+esc(w)+"</span>",opts:shuffle([{t:"el "+w,ok:g==="el"},{t:"la "+w,ok:g==="la"}]),why:(g==="el"?"el "+w+": ends in -o, masculine.":"la "+w+": ends in -a, feminine.")}))
    .concat(boss.map(([w,g,why])=>({pre:"⭐ Variante jefe · boss variant: this one breaks the pattern.",q:"¿El o la? · <span style=\"font-size:22px\" lang=\"es\">"+esc(w)+"</span>",opts:shuffle([{t:"el "+w,ok:g==="el"},{t:"la "+w,ok:g==="la"}]),why})));
  drill47({title:"🏷️ ¿El o la? · sort them",rounds:R,xp:20,again:()=>HZnext(),againLabel:"▶️ Siguiente paso",noOps:true,done:pct=>{const s=pct>=.9?3:pct>=.7?2:1;if(s>(st.stars["5A"]||0))st.stars["5A"]=s;try{st.day.wins++}catch(e){}save()}})}
check48=(function(prev){return function(lid){if(lid==="5A")return sort53();return prev.apply(this,arguments)}})(check48);
window.HZ53ok=true;
