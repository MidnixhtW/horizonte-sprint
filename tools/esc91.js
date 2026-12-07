/* esc91: La escalera, the user's 40-lesson progressive scaffolding rubric (0-to-Fluent Spanish Syllabus) inside the game.
   Colombianized: el carro (not el coche), extrañar (not echar de menos), coastal fillers (ajá, eche), tú forms, no vosotros.
   1 A 40-step ladder in 4 stages mapped to ILR (stage 1 ILR 0+, stage 2 ILR 1, stage 3 ILR 1+, stage 4 ILR 2 and 2+).
     Each step finds its own evidence in your play: lesson and check items whose Spanish matches the step's pattern,
     and the stories you finished. Status: visto (met), entiendes (3+ right), dominas (5+ right and still remembered).
     Checkpoint steps (10, 20, 30, 40) read the Brújula: you handle that band and most of the stage is understood.
   2 Each step has Escuchar (a story that uses it) and, from stage 2 on, Practicar (a drill on its items).
   3 The rubric's stage 1 rule: no grammar drills before step 11. At ILR 0+ drills only use ILR 0+ lines.
   4 The Brújula card on Tu entrenador names your next step and opens the ladder.
   No typing, no new audio: speaking steps (29, 30, 39) use the existing choice and tile practice. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('esc91-applied')) throw new Error('esc91 already applied');
if (!s.includes('br90-applied')) throw new Error('esc91 needs br90');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('esc91: expected ' + n + ' of ' + a.slice(0, 70) + ', found ' + c); s = s.split(a).join(b); }

const CORE = String.raw`/* ---------- 91. La escalera: the 40-step rubric, evidence from play ---------- */
const ESC_ST=[[1,"El mundo que se ve","The concrete, visual world",1],[2,"El motor: los verbos","Building the engine: verbs",2],[3,"El tiempo: pasado y cuentos","Unlocking time: the past and stories",3],[4,"Opiniones y matices","Opinions, what ifs and nuance",4]];
const ESC=[
["Colores y cosas","Colors and things: el carro rojo, la casa blanca",/\b(roj|azul|verde|amarill|blanc|negr)[oa]?s?\b/],
["Números y ¿cuántos hay?","Numbers 1 to 20, plurals",/\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte)\b|cuánt[oa]s/],
["Grande, pequeño y opuestos","Sizes and opposites",/\b(grande|pequeñ[oa]|alt[oa]|baj[oa]|buen[oa]|mal[oa]|nuev[oa]|viej[oa])s?\b/],
["Palabras gemelas","Cognates: -tion is -ción, -ty is -dad",/\w{3,}(ción|sión|dad)\b/],
["¿Dónde está? ¿Dónde queda?","Where things are",/dónde (está|queda)|\b(aquí|allí|allá|acá|encima|debajo|al lado|cerca|lejos)\b/],
["Es y está","What it is, where and how it is",/\b(ser|estar|soy|eres|estoy|estás)\b|\bes\b[^.?!]*\bestá\b|\bestá\b[^.?!]*\bes\b/],
["La familia y la gente","Family and people",/\b(mamá|papá|madre|padre|herman[oa]|tí[oa]|abuel[oa]|hij[oa]|familia|amig[oa]|niñ[oa]|hombre|mujer)s?\b/],
["El cuerpo y la ropa","Body and clothes",/\b(cabeza|mano|ojo|pie|boca|brazo|pierna|camisa|zapato|pantal[oó]n|vestido|sombrero|gorra)s?\b/],
["Comer, tomar, tener, querer","Food, drink and first verbs",/\b(come|bebe|toma|tiene|quiere)\b|\b(agua|pan|café|tinto|jugo|arroz|pescado|arepa)\b/],
["Cuentos con dibujos","Checkpoint: picture stories",null,1],
["La forma base","Infinitives: hablar, comer, vivir",/\b(hablar|comer|vivir|ir|ser|estar|tener|hacer|comprar|trabajar|llegar|salir|tomar|pagar|ver|decir|poder|querer|bailar|caminar)\b/],
["Quiero, puedo, tengo que","Power verbs plus a base verb",/\b(quiero|quieres|quiere|puedo|puedes|puede|tengo que|tienes que|tiene que|necesito)\s+\w+(ar|er|ir)\b/],
["Yo, tú, ellos, nosotros","Who does it: hablo, hablas, hablan, hablamos",/\b\w{2,}(amos|emos|imos)\b|\b(hablo|hablas|hablan|vivo|vives|viven|trabajo|trabajas|trabajan)\b/],
["Voy a...","The instant future: ir a plus a verb",/\b(voy|vas|va|vamos|van) a \w+(ar|er|ir)\b/],
["Hoy, mañana y el clima","Time, days and weather",/\b(hoy|mañana|ayer|lunes|martes|miércoles|jueves|viernes|sábado|domingo|llueve|son las|es la una)\b|hace (calor|frío|sol|brisa)/],
["Tu día","Daily routine",/\b(me levanto|se levanta|levantarse|me acuesto|me baño|me ducho|desayun\w*|almuerz\w*|vengo de|viene de)\b/],
["Me gusta, me encanta, me duele","Likes and reactions",/\b(me|te|le|nos|les) (gusta|gustan|encanta|encantan|duele|duelen)\b/],
["Verlo, hacerlo","Pronouns stuck on the verb",/\b\w+(ar|er|ir)(lo|la|los|las|me|te|nos)\b/],
["Más que, mejor, peor","Comparing",/\b(más|menos) \w+ que\b|\b(mejor|peor)\b/],
["Describir la escena","Checkpoint: describe a busy scene",null,2],
["He comido","The have done past",/\b(he|has|ha|hemos|han) \w+(ado|ido)\b/],
["Ayer compré","The completed past",/\b(compré|comí|llegué|hablé|pagué|tomé|salí|viví|bailé|habló|comió|llegó|pagó|tomó|salió|vivió|compró|bailó|llamó|terminó)\b/],
["Fui, tuve, hice, dije, pude","The big five story verbs",/\b(fui|fue|fuimos|fueron|tuve|tuvo|hice|hizo|dije|dijo|pude|pudo)\b/],
["Cuando era niño","Background and used to",/\b(era|eras|éramos|eran|tenía|vivía|jugaba|estaba|había|hacía|iba|comía|trabajaba)\b|\w{3,}aba\b/],
["Caminaba cuando vi","Mixing the two pasts",/\w+(aba|ía)\b[^.?!]*\bcuando\b|\bcuando\b[^.?!]*\w+(aba|ía)\b/],
["¡Mira! ¡Ven! ¡Dime!","Commands",/\b(mira|ven|dime|oye|dame|espera|siéntate|tranquil[oa]|cuéntame|pásame)\b/],
["Se lo di","Double pronouns",/\b(se lo|se la|se los|se las|me lo|me la|te lo|te la|nos lo)\b/],
["Entonces, por eso, aunque","Conversation glue",/\b(entonces|por eso|aunque|sin embargo|además|así que)\b/],
["La cosa que...","Explaining around a word",/la cosa (que|para)|algo (que|para)|es como (un|una)|¿cómo se llama/],
["Tus propios cuentos","Checkpoint: your own stories",null,3],
["Quiero que vengas","The mood switch",/\b(quiero|quiere|espero|ojalá)( que)?\b[^.?!]*\b\w+(e|es|en|a|as|an|emos|amos)\b|\bojalá\b/],
["Es importante que, no creo que","Advice and reactions",/\b(es importante|es mejor|me alegra|no creo|dudo|es bueno|es raro) que\b/],
["Hablaré, hablaría","Future and would",/\b\w{3,}(aré|eré|iré|ará|erá|irá|aría|ería|iría|aríamos|eríamos)\b/],
["Si tuviera...","What if",/\bsi \w+(ara|iera|ase|iese)\b/],
["Se me cayó","The no blame se",/\bse (me|te|le|nos|les) \w+(ó|ió|aron|ieron)\b/],
["Aquí se habla español","The general se",/\bse (habla|dice|vende|puede|come|usa|hace|necesita|busca)\b/],
["O sea, pues, ajá, eche","Fillers and coastal rhythm",/\b(o sea|pues|es que|a ver|ajá|eche|oye|bueno)\b/],
["Tener ganas, extrañar, dar papaya","Idioms and everyday metaphors",/\b(ganas|extraño|extrañas|extrañar|da igual|papaya|qué pena|de una|chévere|bacano|vaina|parce|mondá|pelao)\b/],
["Creo que, no estoy de acuerdo","Opinions and debate",/\b(creo que|pienso que|de acuerdo|en mi opinión|me parece que|tienes razón|para mí)\b/],
["A velocidad nativa","Checkpoint: native speed, real people",null,5]];
const ESC_B="(?:(?<=\\p{L})(?!\\p{L})|(?<!\\p{L})(?=\\p{L}))",escR=re=>new RegExp(re.source.split("\\b").join(ESC_B).split("\\w").join("\\p{L}"),"u");ESC.forEach(b=>{if(b[2])b[2]=escR(b[2])});
const escN=t=>String(t||"").toLowerCase().replace(/<[^>]+>/g," ");
let ESC_IX=null;function escIx(){if(ESC_IX)return ESC_IX;ESC_IX=ESC.map(b=>{if(!b[2])return{ids:[],ci:[]};
  const ids=ITEMS.filter(it=>b[2].test(escN(it.a))||b[2].test(escN(it.q))).map(it=>it.id);
  const ci=CI.filter(x=>(x.s||[]).some(l=>b[2].test(escN(l)))).map(x=>x.id);return{ids,ci}});return ESC_IX}
function escStat(i){const b=ESC[i];if(!b[2]){const L=b[3],th=window.HZbr90?HZbr90.th():-9,lo=(L-1)*10,ok=ESC.slice(lo,lo+9).filter((_,j)=>escStat(lo+j)>=2).length;
    const h=th>=BR_B0[L]+.85;return h&&ok>=7?3:h?2:(L===1&&Object.keys(st.ci&&st.ci.done||{}).length>=1)||ok>=3?1:0}
  const X=escIx()[i];let met=0,right=0,kept=0;X.ids.forEach(id=>{const v=st.seen[id];if(!v)return;met++;if(v.r>v.w){right++;let p=1;try{if(st.mem&&st.mem[id])p=recallP(id)}catch(_){}if(p>=.8)kept++}});
  const ciDone=X.ci.filter(id=>st.ci&&st.ci.done&&st.ci.done[id]).length;
  return kept>=5?3:right>=3?2:(met||ciDone)?1:0}
const ESC_CH=["·","👀","✓","★"],ESC_TX=["Por delante · ahead","Visto · met","Lo entiendes · understood","Lo dominas · owned"];
/* ---- Niveles 1 to 10, subniveles A to G (see the tester skill's references/fluency-model.md) ----
   Nivel n covers ladder steps 4n-3..4n and ILR band ceil(n/2) (odd n: lower half, even n: upper half).
   The 7 sublevels are 7 kinds of evidence, receptive to productive to automatic. Met ones stay met. */
const NV_NAME=[["Escuchas","heard this level's Spanish"],["Reconoces","recognize it, 80%+"],["Entiendes","its ladder steps make sense"],["Oyes","catch it by ear, 75%+"],["Recuerdas","still there days later"],["Usas","say it in scenes and tiles, 70%+"],["Fluyes","the coach says you handle it"]];
function nv91(){if(!st.nv91)st.nv91={b:{},done:{}};return st.nv91}
const nvBand=L=>{const B=nv91().b;return B[L]||(B[L]={rec:{n:0,a:0},lis:{n:0,a:0},use:{n:0,a:0}})};
const nvEw=(o,ok)=>{o.n++;o.a=+(o.a+((ok?1:0)-o.a)*Math.max(1/o.n,.1)).toFixed(3)};
function nvLog(id,L,ok,kind){if(brHelp())return;L=Math.max(1,Math.min(5,+L||1));const B=nvBand(L),p=String(id).slice(0,2);
  nvEw(p==="t:"||p==="c:"||kind==="audio"?B.lis:p==="s:"||p==="n:"||p==="d:"||kind==="prod"?B.use:B.rec,ok)}
const nvSeen=L=>Object.keys(st.seen||{}).filter(id=>IBY[id]&&(CHLV[IBY[id].ch]||1)===L).length;
const nvKept=L=>{let k=0;for(const id in (st.mem||{})){const m=st.mem[id];if(!IBY[id]||(CHLV[IBY[id].ch]||1)!==L||!m||m.h<2)continue;if(Math.pow(2,-((Date.now()-m.t)/864e5)/m.h)>=.8)k++}return k};
function nvCrit(n){const L=Math.ceil(n/2),hi=n%2===0,B=nvBand(L),th=window.HZbr90?HZbr90.th():-9,steps=[0,1,2,3].map(j=>escStat(4*n-4+j));
  const pct=o=>o.n?Math.round(o.a*100)+"% de "+o.n:"0";
  return [[nvSeen(L),hi?40:15,nvSeen(L)>=(hi?40:15),nvSeen(L)+"/"+(hi?40:15)],
   [B.rec.n,0,B.rec.n>=(hi?20:10)&&B.rec.a>=.8,pct(B.rec)],
   [0,0,steps.filter(v=>v>=2).length>=(hi?3:2),steps.filter(v=>v>=2).length+"/"+(hi?3:2)],
   [B.lis.n,0,B.lis.n>=(hi?12:6)&&B.lis.a>=.75,pct(B.lis)],
   [nvKept(L),0,nvKept(L)>=(hi?15:6),nvKept(L)+"/"+(hi?15:6)],
   [B.use.n,0,B.use.n>=(hi?10:5)&&B.use.a>=.7,pct(B.use)],
   [0,0,th>=BR_B0[L]+(hi?.85:.25),th>=BR_B0[L]+(hi?.85:.25)?"sí":"todavía"]].map((c,k)=>{const D=nv91().done,key=n+":"+k;if(c[2])D[key]=1;return{ok:!!D[key],txt:c[3]}})}
function nvNow(){const fl=curFL();let n=Math.max(1,2*fl-1);while(n<=10&&nvCrit(n).every(c=>c.ok))n++;if(n>10)return{n:10,sub:7,L:5};const met=nvCrit(n).filter(c=>c.ok).length;return{n,sub:Math.min(6,met),L:Math.ceil(n/2)}}
const nvLabel=v=>"Nivel "+v.n+(v.sub>=7?"★":"ABCDEFG"[v.sub]);
const _ans91=window.HZbr90.ans;window.HZbr90.ans=function(id,L,ok,kind){const r=_ans91.apply(this,arguments);try{nvLog(id,L,ok,kind);
  const v=nvNow(),fl=curFL(),M=br90();if(fl<5&&v.n>2*fl&&!M.off[fl+1]&&M.ready!==fl+1){M.ready=fl+1;toast("🧭 "+nvLabel(v)+": ya puedes subir a "+LVN[fl+1]+". Míralo en Hoy. Ready to move up: see Hoy.")}save()}catch(_){}return r};
window.HZnivel=()=>{const v=nvNow();return Object.assign({label:nvLabel(v),crit:nvCrit(v.n)},v)};
function escNext(){const v=nvNow();for(let i=0;i<4*v.n&&i<ESC.length;i++)if(escStat(i)<2)return i;return -1}
function escStory(i){const X=escIx()[i],fl=curFL();const ok=X.ci.map(id=>CI.find(x=>x.id===id)).filter(x=>x&&x.lv<=fl);return ok.find(x=>!(st.ci.done||{})[x.id])||ok[0]||null}
function escDrill(i){const X=escIx()[i];const open=X.ids.map(id=>IBY[id]).filter(it=>it&&(typeof itemOpen!=="function"||itemOpen(it)));
  const seen=open.filter(it=>st.seen[it.id]);const its=shuffle(seen.length>=6?seen:open).slice(0,10);
  if(!its.length){toast("Este peldaño llega más adelante en tu ruta. This step comes later on your route.");return}startDrill("ch",its)}
let escOpen=null;
function escScreen(){const v=nvNow(),nx=escNext(),cr=nvCrit(v.n);if(escOpen==null)escOpen=v.n;
  const stats=ESC.map((_,i)=>escStat(i));
  const lvl=n=>{const L=Math.ceil(n/2),lo=4*n-4,done=stats.slice(lo,lo+4).filter(x=>x>=2).length,cur=n===v.n,past=n<v.n;
    let h='<button class="btn wide" data-esc-st="'+n+'" style="text-transform:none;justify-content:space-between;display:flex'+(cur?';border-color:var(--gold)':'')+'"><span>'+(past?"★ ":cur?"▶ ":"")+'Nivel '+n+'</span><span class="small">'+LVN[L]+(n%2?" · parte baja":" · parte alta")+' · '+done+'/4</span></button>';
    if(escOpen!==n)return h;
    for(let i=lo;i<lo+4;i++){const b=ESC[i],s2=stats[i],cp=!b[2],sto=b[2]?escStory(i):null;
      h+='<div class="row" style="gap:8px;align-items:center'+(i===nx?';outline:2px solid var(--gold);border-radius:var(--r-sm);padding:2px':'')+'"><span class="chip '+(s2>=2?"good":"")+'" style="min-width:30px;text-align:center" title="'+ESC_TX[s2]+'">'+ESC_CH[s2]+'</span>'
       +'<div style="flex:1"><b>'+(i+1)+'. '+esc(b[0])+'</b><div class="small muted">'+esc(b[1])+(cp?'':' · '+ESC_TX[s2])+'</div></div>'
       +(sto?'<button class="btn sm" data-esc-ci="'+sto.id+'">Escuchar</button>':'')
       +(b[2]&&i>=10?'<button class="btn sm gold" data-esc-dr="'+i+'">Practicar</button>':'')
       +(i===39?'<button class="btn sm" data-esc-out="1">Fuera del juego</button>':'')+'</div>'}
    return h};
  view.innerHTML='<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🪜 La escalera · '+nvLabel(v)+'</h1>'+backBtn("Back")+'</div>'
   +'<div class="win stack" style="gap:4px"><div class="small muted">10 niveles, cada uno con 7 subniveles (A a G). Cada prueba que muestras jugando te sube una letra, y no se bajan. 10 levels with 7 sublevels: each proof below moves you up a letter, and they never go down.</div>'
   +'<div class="row" style="flex-wrap:wrap;gap:6px">'+cr.map((c,k)=>'<span class="chip '+(c.ok?"good":"")+'" title="'+NV_NAME[k][1]+'">'+(c.ok?"✓ ":"· ")+NV_NAME[k][0]+(c.ok?"":" · "+c.txt)+'</span>').join("")+'</div></div>'
   +(nx>=0?'<div class="win small">Próximo peldaño · next: <b>'+(nx+1)+'. '+esc(ESC[nx][0])+'</b></div>':'')
   +[1,2,3,4,5,6,7,8,9,10].map(lvl).join("")
   +'<div class="small muted">Niveles 1 y 2: solo escuchar, sin ejercicios de gramática. Levels 1 and 2 are listening only, no grammar drills.</div></div>';
  wireBack();
  view.querySelectorAll("[data-esc-st]").forEach(b=>b.onclick=()=>{const k=+b.dataset.escSt;escOpen=escOpen===k?-1:k;escScreen();const f=view.querySelector('[data-esc-st="'+k+'"]');try{f&&f.focus()}catch(_){}});
  view.querySelectorAll("[data-esc-ci]").forEach(b=>b.onclick=()=>ciStart(b.dataset.escCi));
  view.querySelectorAll("[data-esc-dr]").forEach(b=>b.onclick=()=>escDrill(+b.dataset.escDr));
  view.querySelectorAll("[data-esc-out]").forEach(b=>b.onclick=()=>{toast("Fuera del juego: podcasts y charlas reales con gente de la costa. Find it in Hoy: Fuera del juego.")});
  try{(view.querySelector("[data-esc-dr],[data-esc-ci]")||view.querySelector("[data-esc-st]")).focus()}catch(_){}}
window.HZescalera=()=>openScreen(escScreen);
window.HZesc91={stat:escStat,next:escNext,ix:()=>escIx().map((x,i)=>[i+1,x.ids.length,x.ci.length])};/* the rubric's stage 1 rule: no grammar drills at ILR 0+, only ILR 0+ lines */
const _sd91=startDrill;startDrill=function(kind,its){if(curFL()<=1&&kind!=="lo"&&kind!=="rv"){const base=its||drillItems(kind);const keep=base.filter(it=>it&&(CHLV[it.ch]||1)<=1);
  if(!keep.length){toast("En la etapa 1 solo se escucha. Los ejercicios de gramática se abren en ILR 1. Stage 1 is listening; grammar drills open at ILR 1.");return}return _sd91.call(this,kind,keep)}return _sd91.apply(this,arguments)};
/* the Brújula card names the next step and opens the ladder */
const _bc91=brCard;brCard=function(){const h=_bc91.apply(this,arguments),nx=escNext(),v=nvNow();
  const add='<div class="row" style="gap:8px;align-items:center"><b style="flex:1">'+nvLabel(v)+' <span class="small muted">· '+LVN[v.L]+'</span></b><button class="btn sm gold" id="esc91b">La escalera</button></div>'
   +'<div class="small muted">🪜 Próximo peldaño: '+(nx>=0?(nx+1)+'. '+esc(ESC[nx][0]):'todos al día')+'</div>';
  return h.replace(/<\/div>$/,add+'</div>')};
/* the Hoy row shows the level and sublevel */
const nvRow=()=>{const h=document.getElementById("hoyBox");if(!h)return;const all=[...h.querySelectorAll("span,div,b")].filter(e=>/La Brújula ·|· La Brújula/.test(e.textContent));const sp=all.find(e=>![...e.children].some(c=>/La Brújula/.test(c.textContent)));if(!sp)return;const v=nvNow();sp.innerHTML="🧭 "+nvLabel(v)+" · "+LVN[v.L]+" · La Brújula"};
const _rm91=renderMenu;renderMenu=function(){const r=_rm91.apply(this,arguments);try{nvRow()}catch(_){}setTimeout(()=>{try{nvRow()}catch(_){}},0);return r};document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest("#esc91b"))HZescalera()});
`;
rep('const ptWait=setInterval(', CORE + 'const ptWait=setInterval(');
rep('const ok=r.opts[s.pick].ok;if(ok){s.right++;', 'const ok=r.opts[s.pick].ok;try{window.HZbr90&&HZbr90.ans("n:"+(s.key||"")+":"+s.i,(s.S&&s.S.lv)||(window.HZFL?HZFL():1),ok,"cold",r.opts.length)}catch(_){}if(ok){s.right++;');
rep('const ok=DT.built.map(t=>t.w).join(" ")===r.ok;DT.checked={ok};', 'const ok=DT.built.map(t=>t.w).join(" ")===r.ok;DT.checked={ok};try{window.HZbr90&&HZbr90.ans("d:"+r.ok,(DT.S&&DT.S.lv)||(window.HZFL?HZFL():1),ok,"prod",0)}catch(_){}');
rep('</head>', '<meta name="esc91-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('esc91 applied: 40-step ladder, stage 1 drill rule, Brújula next step');
