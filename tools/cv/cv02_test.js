/* cv02 Golpe on the real page, with a pad.
   node tools/cv/cv02_test.js [page] [port]      default out/cv02.html, port 9502
   SHOTS=folder keeps pictures. IDLE=60 waits the full minute with no input (default 12 s).
   The rules run through HZVida.debug, the page's own intent and resolve. The screen is driven with pad presses only.

   arteUI_test F1 to F5 choose a move with the D-pad, press A, and press A again a fifth of a second later to go on. Those
   were the old rules. Here A always attacks, each move has its own button, and a misread stays up for 450 ms before A
   counts, so those five fail on this build on purpose. What they checked (one button loses, a loss costs nothing, reading
   wins, the win pays and closes, talking can end in peace) is checked below with the new buttons. */
const { start, sleep, KEY } = require('./t.js');

const OLD = ['Se prepara para embestir.', 'Se protege detrás de su escudo.', 'Baja la guardia y queda expuesto.'];
/* what each sentence means, written out here and not read from the build */
const SAYS = [
  { charge: ['¡Dale, de una!'], guard: ['Espérate, no te entendí.', 'Más despacio, por favor.'], open: ['Tranquilo, no pasa nada.', '¿Qué más?'] },
  { charge: ['¡De una!'], guard: ['¿Cómo así?', 'Un momentico, déjame pensar.'], open: ['¡Ajá! ¿Y entonces?', 'Estoy cansado.'] },
  { charge: ['Con permiso.'], guard: ['Depende.', 'Mmm, no sé.'], open: ['Tienes razón.', 'Todo bien por acá.'] }
];
const TAIL = [null, 'Pero no te quita el ojo.', 'Pero aprieta el puño.'];
const MEAN = { [OLD[0]]: 'charge', [OLD[1]]: 'guard', [OLD[2]]: 'open' };
SAYS.forEach((g, f) => { for (const k in g) for (const t of g[k]) { MEAN['Te dice: ' + t] = k; if (k === 'open' && TAIL[f]) MEAN['Te dice: ' + t + ' ' + TAIL[f]] = 'feint' } });
const BTN = { strike: 0, dodge: 1, guard: 5, parley: 6, focus: 7 }, LETTER = { strike: 's', dodge: 'd', guard: 'g', focus: 'f', parley: 'p' };
const right = k => k === 'charge' || k === 'feint' ? 'dodge' : k === 'guard' ? 'focus' : 'strike';

const PAGE = `(()=>{
const D=HZVida.debug,S=D.S,I=D.INTENTS,OLD=${JSON.stringify(OLD)},MEAN=${JSON.stringify(MEAN)};
const hash=s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
const read=k=>k==="charge"||k==="feint"?"dodge":k==="guard"?"focus":k==="open"?"strike":"none";
/* a player is given the sentence shown and the fight, and never the enemy's plan */
const PLAY={reader:t=>read(MEAN[t]),fooled:t=>MEAN[t]==="feint"?"strike":read(MEAN[t]),
 three:(t,b)=>OLD.includes(t)?read(MEAN[t]):["dodge","focus","strike"][hash(t+b.seed+":"+b.turn)%3],
 talker:t=>MEAN[t]==="open"?"parley":read(MEAN[t]),
 cycle:(t,b)=>["dodge","focus","strike"][b.turn%3]};
for(const m of ["strike","guard","dodge","focus","parley"])PLAY[m]=()=>m;
let quiet=false;
const line=b=>HZcv02.tell(b,I,D.intent(b)).es;
/* told: the note on how the guardians talk has been shown */
const own=()=>HZcv.S().c02||(HZcv.S().c02={}),told=v=>{if(v)own().rule=1;else delete own().rule;return !!v};
/* one fight with no screen: the object startFight makes and the step the page takes between turns */
function one(foe,who,o){const s=S(),f=D.FOES[foe];s.fights=o.n;told(!o.untold);const max=o.max||24;
 const b=s.activity={kind:"fight",retry:o.retry||0,seed:null,moves:"",side:true,foe,hp:f.hp,hero:max,maxHero:max,shopAttack:HZShopCore.bonus(st,"attack")||0,shopCalm:0,energy:1,morale:0,turn:0,last:null,finished:null};
 const r={turns:0,phrases:0,feints:0,caught:0,lost:0,lines:[],opens:[]};
 while(!b.finished&&r.turns<80){const t=line(b),h=b.hero,k=MEAN[t];r.lines.push(t);if(k==="open"||k==="feint")r.opens.push(k);if(!OLD.includes(t))r.phrases++;
  D.resolve(b,PLAY[who](t,b));r.turns++;if(k==="feint"){r.feints++;if(b.hero<h)r.caught++}if(b.hero<h)r.lost+=h-b.hero;
  if(!b.finished){b.last=null;b.turn++;b.assistKey=null;b.assistSeen=false}}
 r.end=b.finished||"none";r.atk=b.shopAttack;s.activity=null;return r}
function many(foe,who,n,o){const keep=[window.save,sfx.ok,sfx.no,st.cash];window.save=()=>{};sfx.ok=sfx.no=()=>{};quiet=true;const a=[];
 try{for(let i=0;i<n;i++)a.push(one(foe,who,Object.assign({},o,{n:(o&&o.from||400)+i})))}finally{window.save=keep[0];sfx.ok=keep[1];sfx.no=keep[2];quiet=false}
 const sum=k=>a.reduce((t,x)=>t+x[k],0);
 return {peace:a.filter(x=>x.end==="peace").length,win:a.filter(x=>x.end==="victory"||x.end==="peace").length,loss:a.filter(x=>x.end==="loss").length,turns:sum("turns")/n,share:sum("phrases")/sum("turns"),feints:sum("feints"),caught:sum("caught"),lost:sum("lost"),atk:a[0].atk,
  first:a.every(x=>x.opens[0]!=="feint"),laterFeint:sum("feints")/Math.max(1,a.reduce((t,x)=>t+Math.max(0,x.opens.length-1),0)),said:[...new Set(a.flatMap(x=>x.lines))]}}
const camp=()=>st.p122.campana;
/* the campaign's own record of which phrases have been shown */
function met(ids){HZcampana124.met("p001");const c=camp();c.seen={};ids.forEach(i=>c.seen[i]=today());c.queue={}}
/* a real fight on screen: the side fight picks its enemy by the day */
function open(foe,n){const s=S(),day=s.day;s.activity=null;s.fightRetries=0;if(n!=null)s.fights=n;s.day=day-day%3+3+foe;D.startFight(true);s.day=day;return s.activity}
const log={ladder:[],voice:[],replay:[],stops:[],shakes:0};
const l0=HZlv186.intent;HZlv186.intent=function(i,text,move,help,good){if(quiet)return "";log.ladder.push({i,text,move,help:!!help,good});return l0.apply(this,arguments)};
const p0=HZvoz.page;HZvoz.page=function(v,t){log.voice.push(t||"");return p0.apply(this,arguments)};
const r0=HZvoz.replay;HZvoz.replay=function(t){log.replay.push(t||"");return r0.apply(this,arguments)};
const f0=HZcv.fb;HZcv.fb=function(){const ms=f0.apply(this,arguments);if(!quiet)log.stops.push(ms);return ms};
const an=Element.prototype.animate;Element.prototype.animate=function(){if(this.classList.contains("vida-fight"))log.shakes++;return an.apply(this,arguments)};
const see=()=>{const q=s=>document.querySelector("#hzr "+s),b=S().activity,e=q(".vida-intent b");
 return {line:e?e.textContent:"",en:!!q(".vida-intent .vida-en"),hint:(q(".vida-intent small")||{}).textContent||"",next:(q('[data-hzr="next"] b')||{}).textContent||"",fin:!!q('[data-hzr="finish"]'),msg:(q(".vida-feedback b")||{}).textContent||"",rule:(q(".rule02")||{}).textContent||"",
  b:b&&{turn:b.turn,moves:b.moves,last:b.last,fin:b.finished,hero:b.hero,max:b.maxHero,hp:b.hp,energy:b.energy,foe:b.foe,cvF:b.cvF,cvT:b.cvT,intent:b.intent,help:!!b.assistSeen}}};
const raf=()=>new Promise(r=>requestAnimationFrame(r));
/* the strike button, let go, then A again while the hit-stop is on */
async function pressInStop(move,then){const b=S().activity,turn=b.turn,t0=performance.now();__hold(move,1);
 while(!HZcv.frozen()&&performance.now()-t0<600)await raf();const t1=performance.now(),stopped=HZcv.frozen();
 __hold(move,0);await raf();await raf();const inside=HZcv.frozen();__hold(then,1);await raf();await raf();__hold(then,0);
 if(then!==0){await new Promise(r=>setTimeout(r,250));return {stopped,inside,was:turn,turn:b.turn,see:see(),mode,replay:log.replay.length}}
 while(S().activity&&S().activity.turn===turn&&performance.now()-t1<2000)await raf();
 return {stopped,inside,ms:Math.round(performance.now()-t1),was:turn,turn:S().activity&&S().activity.turn}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* two presses of 70 ms, 90 ms apart, the way a thumb double taps */
async function twice(i,j){await __press(i,70);await __press(j,70);await wait(150);return see()}
/* a real fight clicked to its end by reading, and every sentence it showed */
function readOut(){const b=S().activity,lines=[],go=id=>document.querySelector('#hzr [data-hzr="'+id+'"]').click();
 while(!b.finished&&lines.length<80){const t=see().line;lines.push(t);go(read(MEAN[t]));if(!b.finished)go("next")}return lines}
/* what is left of the learning record of the old sentences after one wrong and one right answer to a phrase, and after
   an old sentence */
function memory(){const s=S(),was=s.mem,queue=JSON.stringify(camp().queue),far=Date.now()+9e8,fill=()=>{s.mem={};for(const k of ["charge","guard","open"])s.mem["intent-"+k]={heard:5,right:5,box:3,due:far,cold:5,miss:0}};
 const r={same:[],old:0};fill();const start=JSON.stringify(s.mem);
 for(let n=200;n<240&&(r.same.length<8||!r.old);n++){const b=open(n%3,n);
  for(let t=0;t<12&&!b.finished;t++){const l=line(b),wrong=t%2===0,k=MEAN[l];fill();
   D.resolve(b,wrong?(k==="guard"?"parley":"focus"):read(k));const now=JSON.stringify(s.mem);
   if(OLD.includes(l)){if(now!==start)r.old++}else r.same.push([l,wrong,now===start,Object.keys(s.mem).length]);
   if(!b.finished){b.last=null;b.turn++;b.assistKey=null;b.assistSeen=false}}}
 s.mem=was;s.activity=null;camp().queue=JSON.parse(queue);return r}
/* fight text that leaves its button's padding or the screen, or that another box cuts */
function spill(){const z=parseFloat(getComputedStyle(document.body).getPropertyValue("--hzcv-z"))||1,bad=[],box=document.querySelector("#hzr");let n=0;
 const tw=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);let t;
 while(t=tw.nextNode()){if(!t.nodeValue.trim()||!t.parentElement.getClientRects().length)continue;const g=document.createRange();g.selectNodeContents(t);const r=g.getBoundingClientRect(),name=t.nodeValue.trim().slice(0,28);if(r.width<1)continue;n++;
  if(r.left<0||r.right>1280.5||r.top<-.5||r.bottom>800.5)bad.push(name+" leaves the screen");
  const b=t.parentElement.closest("button");
  if(b){const q=b.getBoundingClientRect(),c=getComputedStyle(b),p=k=>parseFloat(c[k])*z;
   if(r.right>q.right-p("paddingRight")-p("borderRightWidth")+.6||r.left<q.left+p("paddingLeft")+p("borderLeftWidth")-.6||r.bottom>q.bottom-p("borderBottomWidth")+.6||r.top<q.top+p("borderTopWidth")-.6)bad.push(name+" in "+b.dataset.hzr+" "+[r.left,r.right,q.left,q.right].map(v=>v.toFixed(1)))}
  for(let e=t.parentElement;e&&e!==box;e=e.parentElement){const c=getComputedStyle(e);if(c.overflowX==="visible"&&c.overflowY==="visible")continue;const q=e.getBoundingClientRect();if(r.right>q.right+1||r.bottom>q.bottom+1||r.left<q.left-1||r.top<q.top-1){bad.push(name+" cut by "+e.className);break}}}
 return {n,bad}}
window.__g={many,met,open,see,log,camp,pressInStop,line,told,twice,readOut,memory,spill};return 1})()`;

(async () => {
  const T = await start('cv02', 9502);
  const see = () => T.J('__g.see()');
  const mean = s => MEAN[s.line] || '?';
  /* waits for a line that can be answered, or for the end of the fight */
  const line = async () => {
    for (let i = 0; i < 60; i++) { const s = await see(); if (s.b && (s.b.fin || (!s.b.last && s.line))) { await sleep(s.b.fin ? 520 : 260); return see() } await sleep(80) }
    return see();
  };
  const ALL = await (async () => { try { await T.fresh(); await T.ev(PAGE); return T.J('HZcv02.lines.map(g=>g.map(l=>[l.id,l.k,l.es]))') } catch (e) { T.fail(e); return null } })();
  try {
    T.chk('a new game reaches the map', await T.world());
    await T.spy();
    const ids = g => ALL[g].map(l => l[0]), every = [].concat(ids(0), ids(1), ids(2));

    /* ---- the phrases are the campaign's own ---- */
    const src = await T.J(`(()=>{const p={};HZmi124.phrases.forEach(x=>p[x.id]=x);return ${JSON.stringify(every)}.map(i=>p[i]&&[p[i].es,p[i].day])})()`);
    T.note('campaign day of each phrase: ' + src.map((s, i) => every[i] + ' ' + (s && s[1])).join(', '));
    T.chk('all fifteen phrases are in the campaign word for word and are taught in its first eleven days', src.length === 15 && src.every((s, i) => s && s[0] === ALL.flat()[i][2] && s[1] >= 1 && s[1] <= 11), src);
    T.chk('each phrase stands for the move the plan gives it', ALL.every((g, f) => g.every(l => SAYS[f][l[1]].includes(l[2]))), ALL);

    /* ---- which sentences are said ---- */
    const day1 = every.filter((_, i) => src[i][1] === 1), three = ids(0).slice(1, 3).concat(ids(0)[4]);
    const W = await T.J(`(()=>{const o={},m=__g.many;__g.met([]);o.none=[0,1,2].map(f=>m(f,"reader",30));
      __g.met(${JSON.stringify(every)});const s=HZVida.debug.S();o.untold=[0,1,2].map(f=>m(f,"reader",5,{from:1,untold:1}));o.untoldOld=[0,1,2].map(f=>m(f,"reader",5,{from:40,untold:1}));
      __g.met(${JSON.stringify(day1)});delete HZcv.S().c02;o.day1=[0,1,2].map(f=>m(f,"reader",3));__g.met(${JSON.stringify(three)});delete HZcv.S().c02;o.three=m(0,"reader",3);__g.met(${JSON.stringify(day1)});o.day1all=[0,1,2].map(f=>m(f,"reader",30));
      o.half=[0,1,2].map(f=>{const L=HZcv02.lines[f].map(l=>l.id);let low=1;for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)for(let c=b+1;c<5;c++){__g.met([L[a],L[b],L[c]]);low=Math.min(low,m(f,"reader",40).share)}return low});return o})()`);
    T.chk('with no campaign phrase met, only the three old sentences appear', W.none.every(x => x.said.length === 3 && x.said.every(t => OLD.includes(t))), W.none.map(x => x.said));
    T.chk('until the note on how they talk has been shown only the three old sentences are used, on a new save and an old one', W.untold.concat(W.untoldOld).every(x => x.said.every(t => OLD.includes(t)) && !x.feints), W.untold.concat(W.untoldOld).map(x => x.said));
    const say = (g, list) => ALL[g].filter(l => list.includes(l[0])).map(l => 'Te dice: ' + l[2]);
    T.chk('once met, three phrases of El Vigía all appear within three fights', say(0, three).length === 3 && say(0, three).every(x => W.three.said.includes(x)), W.three.said);
    T.chk('after campaign day 1 every phrase met is heard within three fights against its owner', day1.length >= 3 && [0, 1, 2].every(f => say(f, day1).every(x => W.day1[f].said.some(y => y.startsWith(x)))), [day1, W.day1.map(x => x.said)]);
    const known = ALL.map(g => g.filter(l => day1.includes(l[0])).map(l => l[2]));
    T.chk('after day 1 no phrase that has not been met appears', W.day1all.every((x, f) => x.said.every(t => OLD.includes(t) || known[f].some(k => t === 'Te dice: ' + k || t === 'Te dice: ' + k + ' ' + TAIL[f]))), W.day1all.map(x => x.said));
    T.chk('with any three of an enemy\'s phrases met, at least half his turns use one (least ' + W.half.map(x => Math.round(x * 100) + '%').join(', ') + ')', W.half.every(x => x >= .5), W.half);

    /* ---- the rules ---- */
    const R = await T.J(`(()=>{const o={},m=__g.many;__g.met(${JSON.stringify(every)});const F=[0,1,2];
      o.reader=F.map(f=>m(f,"reader",30));o.talk=F.map(f=>m(f,"talker",30));o.fooled=[1,2].map(f=>m(f,"fooled",60));o.three=F.map(f=>m(f,"three",60));o.strike=F.map(f=>m(f,"strike",30));
      o.mash=F.map(f=>["strike","guard","dodge","focus","parley","cycle"].map(p=>m(f,p,30).win));return o})()`);
    T.chk('reading every sentence wins at least 27 of 30 against each enemy (' + R.reader.map(x => x.win).join(', ') + ')', R.reader.every(x => x.win >= 27 && x.said.every(t => t in MEAN)), R.reader);
    T.chk('reading and talking instead of attacking ends in peace at least 27 of 30 times (' + R.talk.map(x => x.peace).join(', ') + ')', R.talk.every(x => x.peace >= 27), R.talk);
    T.chk('Atacar every turn loses 30 of 30', R.strike.every(x => x.loss === 30), R.strike.map(x => x.loss));
    T.chk('one button all fight, or dodge-focus-strike in a circle, wins 0', R.mash.every(a => a.every(w => w === 0)), R.mash);
    T.chk('knowing only the three old sentences wins under 40% against El Farolero (' + R.three.map(x => Math.round(x.win / .6) + '%').join(', ') + ')', R.three[1].win < 24, R.three.map(x => x.win));
    T.chk('El Farolero and El Guardián feint, El Vigía never, and never on the first opening', R.reader[0].feints === 0 && R.fooled.every(x => x.feints > 10 && x.first), [R.reader.map(x => x.feints), R.fooled.map(x => [x.feints, x.first])]);
    T.chk('about one later opening in three is a feint (' + R.fooled.map(x => Math.round(x.laterFeint * 100) + '%').join(', ') + ')', R.fooled.every(x => x.laterFeint > .2 && x.laterFeint < .47), R.fooled.map(x => x.laterFeint));
    T.chk('attacking into a feint costs health every time', R.fooled.every(x => x.caught === x.feints), R.fooled.map(x => [x.feints, x.caught]));

    /* ---- attack gear ---- */
    const G = await T.J(`(()=>{const m=__g.many,s=HZVida.debug.S(),shop=HZShopCore.state(st),keep=JSON.stringify([s.perks,s.equipped,shop.owned,shop.pet,shop.levels]),o={};
      const back=()=>{const k=JSON.parse(keep);s.perks=k[0];s.equipped=k[1];shop.owned=k[2];shop.pet=k[3];shop.levels=k[4]};
      const run=()=>{const a=[0,1,2].map(f=>m(f,"reader",60));return {t:a.map(x=>x.turns),win:a.map(x=>x.win),atk:a[0].atk}};
      o.none=run();
      for(const lv of [1,2,3]){shop.owned.push("goose");shop.pet="goose";shop.levels.goose=lv;o["goose"+lv]=run();back();
        shop.owned.push("lantern");shop.levels.lantern=lv;o["lantern"+lv]=run();back();s.perks.fuerza=lv;o["fuerza"+lv]=run();back()}
      s.equipped="charm";o.charm=run();back();
      shop.owned.push("goose","lantern");shop.pet="goose";shop.levels.goose=3;shop.levels.lantern=3;o.both=run();s.equipped="charm";s.perks.fuerza=3;o.all=run();
      o.mash=[0,1,2].map(f=>["strike","guard","dodge","focus","parley","cycle"].map(p=>m(f,p,30).win+m(f,p,30,{retry:3,max:60}).win));back();o.after=run();return o})()`);
    T.note('mean turns to win by reading, per enemy: ' + Object.keys(G).filter(k => G[k].t).map(k => k + ' ' + G[k].t.map(t => t.toFixed(2)).join('/')).join(', '));
    T.chk('the shop reports +1, +2 and +3 attack for the goose and the lantern', [1, 2, 3].every(l => G['goose' + l].atk === l && G['lantern' + l].atk === l) && G.none.atk === 0, [G.goose1.atk, G.lantern3.atk]);
    T.chk('each attack item lowers the turns to win against every enemy: goose, lantern, copper lantern, Fuerza', ['goose1', 'lantern1', 'charm', 'fuerza1'].every(k => G[k].t.every((t, f) => t < G.none.t[f])), G);
    T.chk('every level of each one lowers them again', ['goose', 'lantern', 'fuerza'].every(k => [2, 3].every(l => G[k + l].t.every((t, f) => t < G[k + (l - 1)].t[f] || (f === 0 && t <= G[k + (l - 1)].t[f])))), G);
    T.chk('the goose and the lantern together are faster than either', G.both.t.every((t, f) => t < G.goose3.t[f]), [G.both.t, G.goose3.t]);
    T.chk('with all of it a reader still wins every fight, and one button or the circle still wins 0, practice mode included', G.all.win.every(w => w === 60) && G.mash.every(a => a.every(w => w === 0)), [G.all.win, G.mash]);
    T.chk('the gear was put back', JSON.stringify(G.after.t) === JSON.stringify(G.none.t), [G.after.t, G.none.t]);

    /* ---- the first fight on screen: El Vigía ---- */
    await T.ev(`HZcv.S().c02={};__g.met(${JSON.stringify(every)});HZVida.debug.S().mem={"intent-charge":{heard:4,right:4,box:1,due:0,cold:4,miss:0}};HZVida.debug.S().fights=0;__g.log.ladder.length=0;1`);
    await T.ev('__g.open(0);1'); await sleep(700);
    let s = await line(); await T.shot('cv02_fight');
    const ui = await T.J(`(()=>{const g=id=>{const e=document.querySelector('#hzr [data-hzr="'+id+'"] .g02');return e?e.textContent:""},f=document.querySelector("#hzr .vida-fight .hzr-focus"),c=f&&getComputedStyle(f),o=[...document.querySelectorAll("#hzr .vida-combat-actions button")].filter(x=>x!==f&&x.classList.contains("gold")===!!(f&&f.classList.contains("gold")))[0],oc=o&&getComputedStyle(o);
      return {g:["strike","dodge","guard","focus","parley"].map(g).join(),foot:document.querySelector("#hzr .vida-footer").innerText.replace(/\\s+/g," "),back:document.querySelector("#hzr .vida-back").innerText.replace(/\\s+/g," "),ring:c&&[c.outlineStyle,c.boxShadow,c.borderTopColor].join("|"),gold:f&&f.classList.contains("gold"),input:document.body.dataset.input}})()`);
    T.chk('each move shows its button: Atacar A, Esquivar B, Defender RB, Concentrarse RT, Dialogar LT', ui.g === 'A,B,RB,RT,LT', ui);
    T.chk('the hint bar reads LB, X, Y and Menú, and Back reads Salir · Menú', /LB.*X.*Y.*Menú/.test(ui.foot) && !/Mover|Volver/.test(ui.foot) && /^Salir · Menú/.test(ui.back), ui);
    T.chk('no focus ring in a pad fight', ui.input === 'pad' && (!ui.ring || /^none\|/.test(ui.ring) && !/255, 2\d\d, 1\d\d/.test(ui.ring)), ui);
    await T.fits('the fight screen'); await T.text12('the fight screen', '#hzr');
    await T.ev('__g.log.replay.length=0;1'); await T.tap(4); await sleep(250);
    const rep = await T.J('__g.log.replay.slice()');
    T.chk('LB says the sentence on screen', rep.length === 1 && rep[0] === s.line && OLD.includes(s.line), [rep, s.line]);

    let presses = 0, turns = 0; const lines = [], tiers = []; let tiersOk = true;
    for (let i = 0; i < 30 && s.b && !s.b.fin; i++) {
      lines.push(s.line);
      const move = right(mean(s)), big = move === 'strike' && s.b.energy > 2;
      await T.ev('__rum.length=0;1'); await T.tap(BTN[move]); presses++; turns++; await sleep(140);
      const a = await see(), r = await T.rumbles();
      tiers.push(move + ' ' + r.map(x => x.ms));
      if (a.b.moves.slice(-1) !== LETTER[move] || !a.b.last || !a.b.last.ok || r.length !== 1 || r[0].ms !== (big ? 120 : 50)) tiersOk = false;
      if (big && i < 6) await T.shot('cv02_hit');
      s = await line();
    }
    T.chk('reading the sentence on screen wins with no health lost', s.b && s.b.fin === 'victory' && s.b.hero === s.b.max, s.b);
    T.chk('one press a turn: ' + presses + ' presses, ' + turns + ' turns, and the next line comes by itself', turns >= 3 && s.b.turn + 1 === turns && presses === turns, [presses, turns, s.b && s.b.turn]);
    T.chk('every good move rumbles once with its tier: 120 ms for a strong hit, 50 ms otherwise', tiersOk && tiers.some(t => / 120$/.test(t)), tiers);
    T.chk('the first fight showed only old sentences', lines.every(l => OLD.includes(l)), lines);
    T.chk('its result page says how the guardians talk', /Si dice vamos, viene\. Si dice espera, se cubre\. Si está tranquilo, es tu momento\./.test(s.rule), s.rule);
    await T.shot('cv02_first_end'); await T.fits('the first result page'); await T.text12('the first result page', '#hzr');
    await T.ev('HZVida.debug.S().side={id:"trial",found:[]};1');
    const pay = await T.J('st.cash'); await T.tap(0); await sleep(700);
    const paid = await T.J('({act:!!HZVida.debug.S().activity,cash:st.cash,line:(document.querySelector(".vida-reward")||{}).textContent||""})');
    T.chk('A closes the won fight and the pay shown is the pay added', !paid.act && paid.cash > pay && paid.line.includes('+$' + (paid.cash - pay)), [pay, paid]);
    await T.toMap();

    /* ---- a save from before the phrases: twelve fights fought, all phrases met, the note never shown ---- */
    await T.ev(`__g.told(false);HZVida.debug.S().fights=12;__g.met(${JSON.stringify(every)});__g.open(2);1`); await sleep(500);
    const old1 = await T.J('__g.readOut()'); await sleep(200); s = await see(); await T.shot('cv02_old_save_end');
    T.chk('an old save with twelve fights meets no phrase before the note, and gets the note on its first result page', old1.length > 3 && old1.every(l => OLD.includes(l)) && s.b.fin && /Si dice vamos, viene\. Si dice espera, se cubre\./.test(s.rule), [old1, s.rule]);
    await T.tap(3); await sleep(250); const r3 = (await see()).rule; await T.tap(3); await sleep(250);
    T.chk('the note stays while the English is switched', /tu momento/.test(r3) && /tu momento/.test((await see()).rule), r3);
    await T.ev('HZVida.debug.S().activity=null;__g.open(2);1'); await sleep(300);
    const old2 = await T.J('__g.readOut()'); await sleep(200); s = await see();
    T.chk('the phrases start in the next fight, and the note is not shown again', old2.some(l => /^Te dice/.test(l)) && s.b.fin && !s.rule, [old2, s.rule]);
    await T.ev('(()=>{HZVida.debug.S().activity=null;toWorld()})();1'); await sleep(400);

    /* ---- the learning record ---- */
    const M = await T.J('__g.memory()');
    T.chk('an answer to a phrase, right or wrong, leaves the record of the old sentences alone (' + M.same.length + ' phrases)', M.same.length >= 8 && M.same.some(x => x[1]) && M.same.some(x => !x[1]) && M.same.every(x => x[2]), M.same.filter(x => !x[2]));
    T.chk('an answer to an old sentence is still recorded', M.old > 0, M.old);

    /* ---- the next fight: El Guardián, all phrases met ---- */
    await T.ev('__g.log.ladder.length=0;__g.open(2);1'); await sleep(700);
    s = await line();
    if (s.en) { await T.tap(3); await sleep(300) }
    const e0 = (await see()).en; await T.tap(3); await sleep(300); const e1 = (await see()).en; await T.tap(3); await sleep(300);
    T.chk('Y shows and hides the English', !e0 && e1 && !(await see()).en, [e0, e1]);
    await T.tap(2); await sleep(300); const h1 = (await see()).hint; await T.shot('cv02_hint'); await T.fits('the fight with the hint open'); await T.tap(2); await sleep(300);
    T.chk('X shows and hides the hint', h1.length > 10 && !(await see()).hint, h1);
    T.chk('LB, X and Y never use the turn', (await see()).b.moves === '' && (await see()).b.turn === 0);
    await T.tap(13); await T.tap(15); await sleep(250);
    const dp = await see();
    T.chk('the D-pad makes no move and leaves the line as it was', dp.b.moves === '' && dp.b.turn === 0 && dp.line === s.line, dp);

    /* a phrase misread on purpose, on a phrase that is not queued yet */
    let miss = null;
    for (let i = 0; i < 12 && s.b && !s.b.fin && !miss; i++) {
      if (/^Te dice/.test(s.line) && mean(s) !== 'feint') { miss = s; break }
      await T.tap(BTN[right(mean(s))]); s = await line();
    }
    const id = miss && miss.b.cvT.p, wrong = mean(miss) === 'guard' ? 'parley' : 'focus';
    const q0 = await T.J('Object.keys(__g.camp().queue)'), due0 = await T.J('HZcampana124.due(500)');
    await T.ev('__rum.length=0;__g.log.shakes=0;1'); await T.tap(BTN[wrong]); await sleep(120); await T.shot('cv02_miss'); await sleep(700);
    let m = await see(); const rm = await T.rumbles();
    T.chk('a misread shakes the screen, rumbles 220 ms, costs health', rm.length === 1 && rm[0].ms === 220 && (await T.J('__g.log.shakes')) === 1 && m.b.last && m.b.last.ok === false && m.b.hero < miss.b.hero && m.b.moves.slice(-1) === LETTER[wrong], [rm, m.b]);
    T.chk('and its button reads «Entendido»', m.next === 'Entendido', m.next);
    await T.fits('the fight after a misread');
    for (const b of [1, 5, 6, 7]) await T.tap(b);
    await sleep(1000); m = await see();
    T.chk('a misread waits for A; the other move buttons and time change nothing', m.b.last && m.b.turn === miss.b.turn && m.b.moves.length === miss.b.moves.length + 1, m.b);
    const q1 = await T.J('Object.keys(__g.camp().queue)');
    T.chk('the misread phrase goes into the campaign\'s Repaso', !q0.includes(id) && !due0.includes(id) && q1.includes(id), [id, q0, q1]);
    const due1 = await T.J(`(()=>{const c=__g.camp(),was=JSON.stringify([c.seen,c.queue]),back=d=>new Date(Date.parse(d)-864e5).toISOString().slice(0,10);for(const o of [c.seen,c.queue])for(const k in o)o[k]=back(o[k]);const r=HZcampana124.due(500);[c.seen,c.queue]=JSON.parse(was);return r})()`);
    T.chk('and is the first one due there the next day', due1[0] === id, due1);
    await T.tap(0); s = await line();
    T.chk('A goes on after a misread', !s.b.last && s.b.turn === miss.b.turn + 1, s.b);

    /* play on until every button has made its move, and press A inside a hit-stop once */
    const used = new Set([wrong]), pairs = [], said = new Set(); let kept = null, extra = 1;
    for (let fight = 0; fight < 4 && !(used.size === 5 && kept); fight++) {
      if (!s.b || s.b.fin) { if (s.b) { await T.tap(0); await sleep(700); await T.toMap() } await T.ev('__g.open(2);1'); await sleep(700); s = await line() }
      for (let i = 0; i < 40 && s.b && !s.b.fin; i++) {
        said.add(s.line);
        const k = mean(s);
        let move = right(k);
        if (move === 'dodge' && !used.has('guard')) move = 'guard';
        if (k === 'open' && !used.has('parley')) move = 'parley';
        const n = await T.J('__g.log.ladder.length'), v = await T.J('__g.log.voice.slice(-1)[0]'), len = s.b.moves.length;
        if (move === 'strike' && s.b.energy > 2 && s.b.hp > 20 && !kept) kept = await T.J('__g.pressInStop(0,0)');
        else { await T.tap(BTN[move]); await sleep(120); const a = await see(); if (a.b && (a.b.moves.length === len + 1 || len >= 36) && a.b.moves.slice(-1) === LETTER[move]) used.add(move) }
        const lad = await T.J('__g.log.ladder[' + n + ']');
        pairs.push([s.line, lad && lad.text, v]);
        s = await line();
      }
    }
    T.chk('the sentence on screen, on the ladder and given to the voice are the same every turn (' + pairs.length + ' turns)', pairs.length >= 5 && pairs.every(p => p[0] === p[1] && p[0] === p[2]) && pairs.some(p => /^Te dice/.test(p[0])), pairs.filter(p => p[0] !== p[1] || p[0] !== p[2]));
    T.chk('A, B, RB, RT and LT each made their own move', ['strike', 'dodge', 'guard', 'focus', 'parley'].every(k => used.has(k)) , [...used]);
    T.chk('an A press inside a hit-stop is kept and goes to the next line when it ends', kept && kept.stopped && kept.inside && kept.turn === kept.was + 1 && kept.ms < 600, kept);
    const stops = await T.J('__g.log.stops.slice()');
    T.chk('hit-stops last 110 ms on a strong hit, 60 ms on other good moves, never over 150', stops.includes(110) && stops.includes(60) && Math.max(...stops) <= 150, stops);
    await T.ev('(()=>{HZVida.debug.S().activity=null;toWorld()})();1'); await sleep(400);

    /* ---- the other buttons inside a hit-stop. The stop is made longer here so the press surely falls inside it. ---- */
    const stopM = await T.J('HZcv.K.fb.m.stop');
    await T.ev('HZcv.K.fb.m.stop=150;__g.told(false);1');
    const inStop = async then => { await T.ev('(()=>{HZVida.debug.S().activity=null;__g.open(0)})();1'); await sleep(500); const a = await line(); await T.ev('__g.log.replay.length=0;1'); return [a, await T.J('__g.pressInStop(' + BTN[right(mean(a))] + ',' + then + ')')] };
    const hit = r => r[1].stopped && r[1].inside;
    const sx = await inStop(2), sy = await inStop(3), sl = await inStop(4), sm = await inStop(9);
    T.chk('X pressed inside a hit-stop opens the hint when it ends', hit(sx) && !sx[0].hint && sx[1].see.hint.length > 10, sx);
    T.chk('Y pressed inside a hit-stop switches the English', hit(sy) && sy[1].see.en !== sy[0].en, sy);
    T.chk('LB pressed inside a hit-stop says the line', hit(sl) && sl[1].replay === 1, sl);
    T.chk('Menu pressed inside a hit-stop leaves the fight', hit(sm) && sm[1].mode === 'world', sm);
    await T.ev('HZVida.debug.S().config.swapXY=true;1'); const sw2 = await inStop(3); await T.ev('HZVida.debug.S().config.swapXY=false;1');
    T.chk('with X and Y swapped the Y button inside a hit-stop opens the hint', hit(sw2) && sw2[1].see.hint.length > 10 && sw2[1].see.en === sw2[0].en, sw2);
    await T.ev('HZcv.K.fb.m.stop=' + stopM + ';__g.told(true);1');

    /* ---- a double tap does not skip a page that has to be read ---- */
    const reopen = async foe => { await T.ev('(()=>{HZVida.debug.S().activity=null;__g.open(' + foe + ')})();1'); await sleep(500); return line() };
    s = await reopen(2);
    for (let i = 0; i < 12 && !/^(charge|guard)$/.test(mean(s)); i++) { await T.tap(BTN[right(mean(s))]); s = await line() }
    m = await T.J('__g.twice(0,0)');
    T.chk('a double tap on A into a misread leaves the reason on screen', m.next === 'Entendido' && m.b.last && m.b.last.ok === false && m.b.turn === s.b.turn && m.b.moves.length === s.b.moves.length + 1, m);
    await sleep(400); await T.tap(0); m = await line();
    T.chk('one more A after it has been up goes on', !m.b.last && m.b.turn === s.b.turn + 1, m.b);
    s = await reopen(2); await T.ev('HZVida.debug.S().activity.hero=1;1'); const cash0 = await T.J('st.cash');
    m = await T.J('__g.twice(' + BTN[mean(s) === 'guard' ? 'parley' : 'focus'] + ',0)');
    T.chk('a double tap into a lost fight leaves «Volver a intentar» on screen', m.fin && m.b.fin === 'loss' && m.b.hero === 0, m);
    await sleep(500); await T.tap(0); await sleep(700); m = await see();
    T.chk('and A then starts the fight again at full health, with no money lost', m.b && !m.b.fin && m.b.turn === 0 && m.b.moves === '' && m.b.hero === m.b.max && await T.J('st.cash') === cash0, m.b);

    /* ---- a thumb resting on the stick or the D-pad ---- */
    const held = async (on, off) => {
      await T.ev('(()=>{HZVida.debug.S().activity=null;toWorld()})();1'); await sleep(300); await on(); s = await reopen(2); let n = 0;
      for (; n < 4 && s.b && !s.b.fin; n++) { await T.tap(BTN[right(mean(s))]); s = await line() }
      await off(); return [n, s.b.moves, s.b.turn];
    };
    const hd = await held(() => T.hold(13), () => T.release(13)), hs = await held(() => T.stick(0, -1), () => T.stick(0, 0));
    T.chk('with the D-pad held from before the fight every move still counts', hd[0] === 4 && hd[1].length === 4, hd);
    T.chk('with the stick held from before the fight every move still counts', hs[0] === 4 && hs[1].length === 4, hs);
    s = await reopen(2); const one = BTN[right(mean(s))]; await T.hold(one); await sleep(1500); m = await see();
    T.chk('a move button kept down makes one move, not one a turn', m.b.moves.length === 1 && m.b.turn === 1, m.b);
    await T.tap(one === 1 ? 5 : 1); await sleep(100); const roll = (await see()).b.moves.length; await T.release(one);
    T.chk('and another button counts while the first is still down', roll === 2, [mean(s), mean(m), roll]);
    await T.ev('(()=>{HZVida.debug.S().activity=null;toWorld()})();1'); await sleep(400);

    /* ---- the larger text sizes ---- */
    for (const ts of [0, 1, 2]) {
      const size = 'at text size ' + ts;
      await T.ev(`document.body.classList.remove("ts1","ts2");${ts ? 'document.body.classList.add("ts' + ts + '");' : ''}__g.told(true);1`);
      s = await reopen(1); let sp = await T.J('__g.spill()');
      T.chk('every label stays inside its button ' + size, sp.n > 15 && !sp.bad.length, sp.bad); await T.fits('the fight ' + size); await T.shot('cv02_ts' + ts);
      /* his longest sentence, with the English and the hint open */
      await T.ev('(()=>{const b=HZVida.debug.S().activity;b.intent="open";b.planned=b.turn;b.cvF=b.turn;b.cvO=2;b.cvT={t:b.turn,k:"feint",p:"p011",o:""};HZVida.debug.startFight(true)})();1'); await sleep(500);
      if (!(await see()).en) await T.tap(3); await sleep(200); if (!(await see()).hint) await T.tap(2); await sleep(300);
      m = await see(); sp = await T.J('__g.spill()'); await T.shot('cv02_ts' + ts + '_long');
      T.chk('the longest sentence fits with its English and hint ' + size, mean(m) === 'feint' && m.en && m.hint.length > 10 && !sp.bad.length, [m.line, m.en, m.hint, sp.bad]); await T.fits('that page ' + size);
      await T.ev('__g.told(false);HZVida.debug.S().activity.hero=1;1'); await T.tap(7); await sleep(400); m = await see(); sp = await T.J('__g.spill()'); await T.shot('cv02_ts' + ts + '_end');
      T.chk('the result page with the note fits ' + size, m.b.fin === 'loss' && /tu momento/.test(m.rule) && !sp.bad.length, [m.b, m.rule, sp.bad]); await T.fits('the result page ' + size);
    }
    await T.ev('document.body.classList.remove("ts1","ts2");__g.told(true);HZVida.debug.S().activity=null;toWorld();1'); await sleep(400);

    /* ---- a feint, saved on its own turn ---- */
    const F = await T.J(`(()=>{const D=HZVida.debug;delete HZcv.S().c02.feint;HZcampana124.met("p001");
      for(let n=50;n<110;n++){const b=__g.open(2,n);for(let t=0;t<30&&!b.finished;t++){const l=__g.line(b);if(b.cvF===b.turn){D.startFight(true);return {n,turn:b.turn,l}}D.resolve(b,{charge:"dodge",guard:"focus",open:"strike"}[D.intent(b)]);if(!b.finished){b.last=null;b.turn++;b.assistKey=null;b.assistSeen=false}}}return null})()`);
    await sleep(500); s = await see(); await T.shot('cv02_feint');
    T.chk('a feint is a calm phrase with «Pero aprieta el puño.» after it, saved as "open"', !!F && mean(s) === 'feint' && / Pero aprieta el puño\.$/.test(s.line) && s.b.cvF === s.b.turn && s.b.intent === 'open', [F, s]);
    T.chk('the first feint ever shows its hint by itself and counts as helped', /Defender or Esquivar/.test(s.hint) && s.b.help === true, [s.hint, s.b.help]);
    await T.fits('the feint'); await T.text12('the feint', '#hzr');
    const feint = s.line, feintTurn = s.b.turn, saveF = await T.saved();

    await T.load(T.BASE, { [KEY]: saveF }); await sleep(1200);
    const old = await T.J(`(()=>{const D=HZVida.debug,b=D.S().activity;if(!b)return {gone:1};D.startFight(true);const l=document.querySelector("#hzr .vida-intent b");return {line:l&&l.textContent,turn:b.turn,cvF:b.cvF,items:D.reviewItems().length}})()`);
    T.chk('a save taken on a feint opens the fight in the previous release', old.line === OLD[2] && old.turn === feintTurn && old.cvF === feintTurn && !T.C.exc.length, [old, T.C.exc]);
    const saveB = await T.saved();
    T.note('keys the previous release adds to this save by itself: ' + (Object.keys(JSON.parse(saveB)).filter(k => !(k in JSON.parse(saveF))).join(', ') || 'none'));
    T.chk('the previous release keeps the fight, the new fields and every top-level key', (() => { const a = JSON.parse(saveB), f = JSON.parse(saveF); return a.vida.activity && a.vida.activity.cvT && a.vida.activity.cvF === feintTurn && Object.keys(f).every(k => k in a) && JSON.stringify(a.cv) === JSON.stringify(f.cv) })());

    await T.load(T.page, { [KEY]: saveB }); await sleep(1200); await T.ev(PAGE); await T.spy();
    await T.ev('HZVida.debug.startFight(true);1'); await sleep(600); s = await see();
    T.chk('after both reloads the same feint sentence is on screen', s.line === feint && s.b.turn === feintTurn, [s.line, feint]);
    await T.tap(13); await sleep(250); await T.ev('__g.log.ladder.length=0;1');
    const h0 = s.b.hero; await T.tap(0); await sleep(500); m = await see(); await T.shot('cv02_caught');
    T.chk('attacking into it: «¡Era una finta! Te golpea.», health lost, «Entendido»', m.msg === '¡Era una finta! Te golpea.' && m.b.hero < h0 && m.next === 'Entendido', [m.msg, h0, m.b.hero, m.next]);
    const lad = await T.J('__g.log.ladder.slice(-1)[0]');
    T.chk('the ladder hears the feint sentence, marked wrong and helped', lad && lad.i === 'feint' && lad.text === feint && lad.good === false && lad.help === true, lad);
    const rev = await T.J(`HZVida.debug.reviewItems().filter(x=>/^intent-/.test(x.id)).map(x=>[x.line,x.answer,x.opts.includes(x.answer)])`);
    T.chk('the review list keeps to the three old sentences, each with an answer', rev.length === 3 && rev.every((x, i) => x[0] === OLD[i] && x[1] && x[2]), rev);
    await T.tap(9); await sleep(700);
    const left = await T.J('({mode,hzr:!!document.querySelector("#view:not([hidden]) #hzr"),act:!!HZVida.debug.S().activity})');
    T.chk('Menu leaves the fight and keeps it', left.mode === 'world' && !left.hzr && left.act, left);

    /* ---- the story fight resumes, and the swap setting ---- */
    await T.ev('(()=>{const s=HZVida.debug.S();s.activity=null;s.side=null;s.step=7;HZVida.debug.startFight();toWorld()})();1'); await sleep(400);
    await T.ev('HZVida.debug.startFight();1'); await sleep(600); s = await line();
    await T.tap(BTN[right(mean(s))]); await sleep(120); const t1 = (await line()).b.turn; await T.tap(9); await sleep(600);
    const away = await T.J('mode'); await T.ev('HZVida.route();1'); await sleep(900); s = await see();
    T.chk('a story fight left with Menu comes back on the same turn', away === 'world' && s.b && s.b.turn === t1 && t1 === 1, [away, t1, s.b]);
    await T.ev('(()=>{HZVida.debug.S().config.swapAB=true;HZVida.debug.S().activity=null;__g.open(1)})();1'); await sleep(700); s = await line();
    const sw = await T.J(`["strike","dodge"].map(id=>document.querySelector('#hzr [data-hzr="'+id+'"] .g02').textContent).join()`);
    await T.tap(1); await sleep(200); m = await see();
    T.chk('with A and B swapped Atacar shows B and the B button attacks', sw === 'B,A' && m.b.moves === 's', [sw, m.b.moves]);
    await T.ev('(()=>{HZVida.debug.S().config.swapAB=false;HZVida.debug.S().config.swapXY=true;HZVida.debug.S().activity=null;__g.open(1)})();1'); await sleep(700); s = await line();
    await T.tap(3); await sleep(300); m = await see();
    T.chk('with X and Y swapped the Y button opens the hint', m.hint.length > 10 && m.b.moves === '', m.hint);
    await T.ev('(()=>{HZVida.debug.S().config.swapXY=false;HZVida.debug.S().activity=null;__g.open(1)})();1'); await sleep(700);

    await T.ev('document.body.dataset.input="kb";__rum.length=0;1'); s = await line(); await T.tap(BTN[right(mean(s))]); await sleep(150);
    T.chk('the first press after using the mouse already rumbles', (await T.rumbles()).length === 1);

    await T.ev('HZVida.debug.S().activity=null;__g.open(1);1'); await sleep(700); await line();
    const kb = await T.J(`(async()=>{document.body.dataset.input="kb";HZBarrioRebuild.focus("guard");await new Promise(r=>setTimeout(r,200));const f=document.querySelector('#hzr [data-hzr="guard"]'),c=getComputedStyle(f),ring=c.outlineStyle+c.boxShadow!==getComputedStyle(document.querySelector('#hzr [data-hzr="focus"]')).outlineStyle+getComputedStyle(document.querySelector('#hzr [data-hzr="focus"]')).boxShadow;document.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));await new Promise(r=>setTimeout(r,200));return {ring,moves:__g.see().b.moves}})()`);
    T.chk('with a keyboard the ring shows and Enter still plays the highlighted move', kb.ring && kb.moves === 'g', kb);
    await T.ev('HZVida.debug.S().activity=null;__g.open(1);1'); await sleep(700);

    /* ---- nothing happens by itself, and calm effects ---- */
    s = await line(); const idle = JSON.stringify(s.b), wait = +process.env.IDLE || 12; await sleep(wait * 1000); m = await see();
    T.chk(wait + ' seconds with no input change nothing', JSON.stringify(m.b) === idle && !m.b.last, [idle, m.b]);
    await T.ev('HZcv.S().fx=0;__g.log.shakes=0;__g.log.stops.length=0;__rum.length=0;1');
    await T.tap(BTN[mean(s) === 'guard' ? 'strike' : 'focus']); await sleep(300);
    const calm = await T.J('({shakes:__g.log.shakes,rum:__rum.length,last:__g.see().b.last,pop:(document.querySelector("#hzr .hurt02")||{}).textContent||""})');
    T.chk('with effects off a misread does not shake but still rumbles and shows the damage', calm.shakes === 0 && calm.rum === 1 && calm.last && calm.last.hit > 0 && calm.pop === '−' + calm.last.hit, calm);
    await T.ev('delete HZcv.S().fx;1');
    await T.fits('the fight at the end'); await T.text12('the fight at the end', '#hzr');
    await T.tap(9); await sleep(600);
    /* the game makes this record the first time anything reads it, sometimes only in the closing reload */
    await T.ev('window.HZskills120&&HZskills120();1');
  } catch (e) { T.fail(e) }
  await T.finish({ skipFit: true, skipText: true });
})();
