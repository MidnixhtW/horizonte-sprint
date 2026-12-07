/* ---------- 57. Pulido Método: fixes from Dre's S1 on the Método build (2026-12-01) ----------
   1  Honest new-word lists: a story's list adds the other words that are new for you (up to 8, plus a count), and the
      "only new words" claim is gone. Level 1 stories play a little slower the first time and their pictures are bigger.
   2  Emily's first talk is short: one tip and one family line, then her word lesson (the "pop quiz" tip is gone).
   3  Oído fino has three choices per round (pero/perro retired, since no recording says perro) and a cheer at the end.
   4  Small fixes: cheers come from the person you talked to (Don Chepe), Dilo tú names the speaker, Sombra ×3 counts
      1/3 2/3 3/3, "1 listo", and NPCs don't teach words everyone already knows (hola, gracias...). */

const KNOWN57=new Set("hola gracias taco sí si no adiós".split(" "));
/* ---- 1. honest new-word lists, easier level-1 stories ---- */
let CI57=null;
ciStart=(function(prev){return function(id){CI57=id;const r=prev.apply(this,arguments);try{if(!/Palabras nuevas|New words/i.test(view.textContent))return r;const S=CI.find(x=>x.id===id);if(!S)return r;
    const listed=new Set();(S.nw||[]).forEach(x=>words52(Array.isArray(x)?x.join(" "):String(x)).forEach(w=>listed.add(w)));
    const all=[...new Set((S.s||[]).flatMap(l=>words52(Array.isArray(l)?l[0]:l)))];
    const extra=all.filter(w=>!w.includes(" ")&&!listed.has(w)&&!CZ.w[w]&&!KNOWN57.has(w)&&!HELP55.has(w)&&w.length>2&&gl54(w));
    const tw=document.createTreeWalker(view,NodeFilter.SHOW_TEXT);let x;while(x=tw.nextNode()){if(/These are the only new words in this story\.?|You've met all of these before\.?/.test(x.nodeValue))x.nodeValue=x.nodeValue.replace(/These are the only new words in this story\.?/,extra.length?"The key new words for this story.":"These are the new words in this story.").replace(/You've met all of these before\.?/,extra.length?"You've met most of these already.":"You've met all of these before.")}
    if(extra.length){const show=extra.slice(0,8),more=extra.length-show.length;const go=document.getElementById("nwGo");
      const html=`<div class="win stack hz-nogl" id="nw57" style="gap:4px"><b>También nuevas para ti · also new for you</b>${show.map(w=>`<div class="row" style="gap:8px"><span style="min-width:22px">${emo56(w)||"·"}</span><b lang="es">${esc(w)}</b><span class="small muted">${esc(gl54(w))}</span></div>`).join("")}${more>0?`<div class="small muted">+${more} more: tap any dotted word in the story.</div>`:""}</div>`;
      if(go)go.insertAdjacentHTML("beforebegin",html);try{shown53(show.join(" "))}catch(e){}}}catch(e){console.warn(e)}return r}})(ciStart);
document.head.insertAdjacentHTML("beforeend",`<style>.ci57pic{font-size:28px!important;line-height:1.1;min-width:36px;display:inline-block;text-align:center}</style>`);
const _cr57=ciRender;ciRender=function(){const r=_cr57.apply(this,arguments);try{const emo=/^\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*$/u;view.querySelectorAll("span,div").forEach(e=>{if(!e.children.length&&emo.test(e.textContent.trim())&&!e.closest("button,h1"))e.classList.add("ci57pic")})}catch(e){}return r};
document.addEventListener("play",e=>{try{if(typeof ciAud!=="undefined"&&e.target===ciAud&&lv54()<=1&&CI57&&!(st.ci.done&&st.ci.done[CI57])&&e.target.playbackRate===1)e.target.playbackRate=.85}catch(x){}},true);

/* ---- 2. Emily's first talk: short ---- */
dialog=(function(prev){return function(lines,cb){try{const n=TK54;if(n&&Array.isArray(lines)&&lv54()<=1&&Array.isArray(n.lines)&&n.lines.length>2){const tips=new Set(n.lines);const tl=lines.filter(l=>l&&tips.has(l.t));
    if(tl.length>=3){const keep=new Set([tl[0].t]);const sp=tl.find(l=>l!==tl[0]&&/[¡¿]/.test(l.t)&&typeof HZGL!=="undefined"&&HZGL.line&&HZGL.line(l.t));if(sp)keep.add(sp.t);lines=lines.filter(l=>!(l&&tips.has(l.t))||keep.has(l.t))}}}catch(e){}return prev.call(this,lines,cb)}})(dialog);
charla54=(function(prev){return function(n){const L=prev.apply(this,arguments);try{if(lvl55()===1&&L.length>=4){const last=L[L.length-1];if(/Mañana te pregunto/.test(last.t)){L.pop();const w=L.find(l=>/Te enseño una palabra/.test(l.t));if(w)w.t+=" Mañana te pregunto. (I'll ask you tomorrow.)"}}}catch(e){}return L}})(charla54);

/* ---- 3. Oído fino: three choices ---- */
const EARS57=[{w:["está","es","esta"],lv:1,tip:"es: one quick syllable. está: two, stressed at the end (es-TÁ). esta (ES-ta) means this."},
  {w:["una","un","uno"],lv:1,tip:"Listen for the last sound: un (no vowel), una (ends in a), uno (ends in o)."},
  {w:["la","el","lo"],lv:1,tip:"la, el, lo: the vowel is the whole difference."},
  {w:["me","mi","te"],lv:1,tip:"me (meh), mi (mee), te (teh): short, pure vowels."},
  {w:["quiero","quiere","quieres"],lv:2,tip:"quiero = I want, quiere = he/she/you (usted) want, quieres = you (tú) want. Listen to the ending."},
  {w:["tengo","tiene","tienes"],lv:2,tip:"tengo = I have, tiene = he/she/usted has, tienes = tú have."},
  {w:["están","está","estás"],lv:2,tip:"está, están (+n = more than one), estás (+s = tú). Costeños may soften that final s."},
  {w:["estoy","soy","es"],lv:2,tip:"estoy (how I am), soy (who I am), es (he/she/it is)."},
  {w:["voy","va","vas"],lv:2,tip:"voy = I go, va = he/she/usted goes, vas = tú go."},
  {w:["puedo","puede","puedes"],lv:2,tip:"puedo = I can, puede = he/she/usted can, puedes = tú can."}];
let EL57=null;function earLines57(){if(EL57)return EL57;EL57=[];try{const keys=Object.keys(VMAP);EARS57.forEach(p=>keys.forEach(es=>{if(es.length>90)return;const t=toks56(es),inn=p.w.filter(w=>t.includes(" "+w+" "));if(inn.length===1)EL57.push({p,es,hear:inn[0]})}))}catch(e){}return EL57}
ear56=function(){const lv=lv54(),pool=earLines57().filter(x=>x.p.lv<=Math.max(1,lv));if(pool.length<4){toast("Oído fino needs a few more recordings at your level.");return}
  const by={};shuffle(pool).forEach(x=>{const k=x.p.w.join("/");(by[k]=by[k]||[]).push(x)});const keys=shuffle(Object.keys(by)),R=[];let i=0;
  while(R.length<8&&i<60){const L=by[keys[i%keys.length]];const x=L&&L.shift();i++;if(!x)continue;const hl=x.es.replace(new RegExp("(^|[^A-Za-zÁÉÍÓÚáéíóúñÑ])("+x.hear+")(?![A-Za-zÁÉÍÓÚáéíóúñÑ])","i"),"$1<b style=\"color:var(--gold)\">$2</b>");
    R.push({play:x.es,pre:"👂 Oído fino · listen as many times as you like. Just this one sound.",q:"<span class=\"hz-nogl\">¿Cuál oíste? · "+x.p.w.map(w=>"«"+esc(w)+"»").join(" · ")+"</span>",opts:shuffle(x.p.w.map(w=>({t:w,ok:w===x.hear}))),
      why:"<span class=\"hz-nogl\">«"+hl+"»</span><br>"+esc(x.p.tip),on:ok=>{const k=x.p.w.join("/"),e=I56.ear[k]=I56.ear[k]||{n:0,ok:0};e.n++;if(ok)e.ok++}})}
  I56.earDay=today();save();drill47({title:"👂 Oído fino",rounds:R,xp:10,noOps:true,againLabel:"▶️ Siguiente paso",again:()=>HZnext(),
    done:pct=>{try{if(pct>=.6)cheer55("vega",cmsg55("¡Qué oído, primo! "+Math.round(pct*R.length)+" de "+R.length+".","sharp ears: "+Math.round(pct*R.length)+" of "+R.length+"!"));else cheer55("vega",cmsg55("Así se entrena el oído. Mañana más.","that's how ears get trained. More tomorrow."))}catch(e){}}})};
window.HZoido=ear56;

/* ---- 4. small fixes ---- */
/* Dilo tú names the speaker */
try{const _dt57=dtRender;dtRender=function(){const r=_dt57.apply(this,arguments);try{const who=(DT.rs[DT.i]&&DT.rs[DT.i].who)||(DT.S&&DT.S.who)||"";if(who)view.querySelectorAll(".small.muted").forEach(e=>{if(e.textContent.trim()===":")e.textContent=who+":"})}catch(e){}return r}}catch(e){}
/* Sombra ×3 counts the repeats */
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("button");if(!b||!/^🎙\s*Sombra/i.test(b.textContent.trim()))return;let n=0;const lbl=b.firstChild&&b.firstChild.nodeType===3?b.firstChild:null;const set=t=>{try{if(lbl)lbl.nodeValue=t;else b.textContent=t}catch(x){}};
  let L=2.5;try{const card=b.closest(".win");const line=card&&[...card.querySelectorAll("div")].find(d=>d.children.length===0&&/^«[\s\S]+»$/.test(d.textContent.trim()));if(line)L=lineLen(line.textContent.trim().slice(1,-1))}catch(x){}
  const gap=(L*2+1.1)*1000;set("🎙 1/3 · say it with the voice ");setTimeout(()=>set("🎙 2/3 · say it with the voice "),gap);setTimeout(()=>set("🎙 3/3 · say it with the voice "),2*gap);setTimeout(()=>set("✓ Sombra hecha · done "),2*gap+L*1000+600)},true);
/* "1 listo" */
HZafter54("hoyBox",h=>{try{return h.replace(/Repaso · 1 listos/,"Repaso · 1 listo")}catch(e){}});
/* NPCs don't teach words everyone knows */
const _tg57=target54;target54=function(lv,n){const keep=KNOWN57;const saved={};keep.forEach(w=>{if(CZ.w[w]&&!CZ.w[w].c){saved[w]=CZ.w[w];delete CZ.w[w]}});try{return _tg57.apply(this,arguments)}finally{Object.assign(CZ.w,saved)}};
HZafter54("scnPost",(r0,args)=>{try{const s=args[0];const rc=document.getElementById("rc54");if(!s||!rc||s.phase!=="a")return;const m=rc.textContent.match(/te enseña: «([^»]+)»/);if(!m||!KNOWN57.has(m[1]))return;const r=s.rounds[s.i];
  const alt=words52(r.say+" "+r.ok).find(w=>!w.includes(" ")&&!KNOWN57.has(w)&&!HELP55.has(w)&&w.length>2&&gl54(w)&&!(CZ.w[w]&&CZ.w[w].c));if(alt)rc.textContent=rc.textContent.replace(/«[^»]+» = .*$/,"«"+alt+"» = "+gl54(alt));else rc.remove()}catch(e){}});
window.HZ57ok=true;
