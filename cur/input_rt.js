/* ---------- 38. Comprehensible input first ----------
   Understanding comes before drilling. 1 Every lesson opens with its Spanish in use (meaning beside it, recorded voice when there is one)
   before any rule. 2 On the route, a story at your level comes before each chapter's lessons (patched in routeNodes).
   3 Once a day the coach offers to start with a story; you can say no. */
function inLines(l){return (l.cards||[]).filter(c=>c&&typeof c[1]==="string"&&c[1].trim().split(/\s+/).length>=2&&c[1].length<=80).slice(0,5)}
const _obIN=openBrief;openBrief=function(lid){const b0=brief;const r=_obIN.apply(this,arguments);try{if(brief&&brief!==b0&&brief.l&&brief.l.id===lid&&brief.cards[0].k!=="in"){const ls=inLines(brief.l);if(ls.length>=3){brief.cards.unshift({k:"in",t:"",ls});renderBrief()}}}catch(e){console.warn(e)}return r};
const _rbIN=renderBrief;renderBrief=function(){const r=_rbIN.apply(this,arguments);try{const{cards,i}=brief,c=cards[i],win=view.querySelector(".win.intel");if(!win)return r;
  const lbl=win.children[0],body=win.children[1];
  if(c.k==="in"&&lbl&&body){lbl.textContent="Escucha primero · Spanish first";
    body.outerHTML=`<div class="stack" style="gap:10px"><div class="small muted">Read it for meaning before the rules. If you get the gist, that's the point.</div>${c.ls.map(([en,es],k)=>`<div class="row" style="align-items:flex-start;gap:8px">${VMAP[es.trim()]?`<button class="btn sm" data-inpl="${k}" aria-label="Play">▶</button>`:""}<div><div style="font-size:18px">${esc(es)}</div><div class="small muted">${esc(en)}</div></div></div>`).join("")}</div>`;
    view.querySelectorAll("[data-inpl]").forEach(b=>b.onclick=()=>{try{playLine(c.ls[+b.dataset.inpl][1].trim())}catch(e){}})}
  else if(c.k==="pt"&&lbl){const f=cards.findIndex(x=>x.k==="pt"),n=cards.filter(x=>x.k==="pt").length;lbl.textContent=lbl.textContent.replace(/\(pista \d+ of \d+\)/,"(pista "+(i-f+1)+" of "+n+")")}}catch(e){console.warn(e)}return r};
/* 3: a story first, once a day */
function inStory(){const fl=curFL(),ok=x=>x.lv<=fl&&VAUD&&(x.id+".mp3") in VAUD;return CI.find(x=>ok(x)&&!st.ci.done[x.id])||CI.filter(ok).sort((a,b)=>b.lv-a.lv)[0]}
setTimeout(()=>{try{const today=new Date().toDateString();if(!dirOn()||st.ci.day===today||typeof mode==="undefined"||mode!=="world"||dlgOpen||Date.now()-DIR.lastNudge<60000)return;
  const S=inStory();if(!S)return;st.ci.day=today;save();
  dirOffer("Emily","¿Empezamos escuchando un cuento? Después practicamos. (Start with a story? We'll practice after.)",[{k:"ci",t:"🎧 Escucha: "+S.t,sub:"A short story at your level",go:()=>ciStart(S.id)}],"Hearing Spanish you can follow is how it sinks in. Stories first, drills after.")}catch(e){console.warn(e)}},9000);
