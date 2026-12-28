/* arteUI: buttons, fights, rewards and title font of the five new layers (Barrio, Alma, Vida, Casa, Arte). First step of the arte chain.
   1  Focused gold buttons keep their gold: the older focus rule (un174a) painted a dark background under the layers' dark text.
   2  Vida fights: only the answer to the intent line helps; a misread costs energy, trust and health. The order of intents comes from the
      saved state, and a repeated rhythm of moves is noticed. Barrio duels: strong and quick attacks ask for different actions.
   3  No EXP on screen: rewards show the pesos that were really added.
   4  Titles use the body font (the pixel C reads as an O).
   Anchors through rep() exactly once. Refuses to apply twice. Exports patch(s). Usage: node tools/arte/arteUI.js in.html out.html */
const fs = require('fs');
const MARK = '<meta name="arteUI" content="applied">';
/* un174a's rules carry eleven ids */
const H = 'html' + [...'abcdefghijkl'].map(c => ':not(#' + c + '186)').join('') + ' body #hzr';
const CSS = `<style id="arteUI">
${H} :is(h1,h2,h3){font-family:"Atkinson Hyperlegible","Chakra Petch",system-ui,sans-serif!important}
${H} button:is(.hzr-focus,:focus-visible){outline:none!important;box-shadow:0 0 0 3px #0f1216,0 0 0 6px #ffe6a6!important}
/* A presses the .hzr-focus button, so only that one shows the ring */
${H}:has(.hzr-focus) button:focus-visible:not(.hzr-focus){box-shadow:none!important}
/* the old "#view button" rule had repainted these dark */
${H}:not(.vida-shell,.alma-shell,.casa-shell) button.gold{background:#edc477!important;color:#20211d!important;border-color:#edc477!important}
${H}.casa-panel button.gold{background:#bd8b4e!important;color:#1b2220!important;border-color:#f2ca91!important}
${H} button.casa-btn.gold small{color:#1b2220!important}
${H} button:disabled{opacity:.62!important}
${H} .hzr-option:disabled{opacity:.8!important}
${H} .hzr-option:is(.correct,.wrong):disabled{opacity:1!important}
/* room for the ring inside the scrolling panel */
${H} .casa-content{margin:0 -7px!important;padding-left:9px!important;padding-right:9px!important}
${H}.alma-shell .alma-stats{grid-template-columns:repeat(3,1fr)}
</style>`;

/* ---------- Vida fights ---------- */
const VIDA = `/* Each intent has its own answers; anything else is a misread. */
const FIGHT_OK={charge:["guard","dodge"],guard:["focus"],open:["strike","parley"]},FIGHT_KEY={strike:"s",guard:"g",dodge:"d",focus:"f",parley:"p"};
function fightMix(a,n){let h=Math.imul((a>>>0)^0x9e3779b9,0x9e3779b1)^Math.imul((n>>>0)+1,0x5f356495);h=Math.imul(h^h>>>15,0x85ebca77);h=Math.imul(h^h>>>13,0xc2b2ae3d);return (h^h>>>16)>>>0}
function fightSeed(s){return [s.fights,s.day,s.minute,s.rep,s.walked,s.jobs].reduce((h,n)=>fightMix(h,Math.floor(Number(n)||0)),7)}
/* The move that followed the same last moves before: a player on a fixed rhythm is predictable. */
function fightHabit(h){for(let n=h.length-1;n>1;n--){const end=h.slice(-n);for(let i=h.length-n-1;i>=0;i--)if(h.slice(i,i+n)===end)return h[i+n]}return ""}
function intent(b){
 if(b.seed==null)b.seed=fightSeed(S());if(b.moves==null)b.moves="";
 if(b.planned===b.turn&&b.intent)return b.intent;
 if(b.nextOpen==null)b.nextOpen=b.turn+2+fightMix(b.seed,997)%2;
 const habit=fightHabit(b.moves),read=k=>FIGHT_OK[k].some(m=>FIGHT_KEY[m]===habit),past=b.trail||"";let k;
 if(b.turn>=b.nextOpen&&!read("open")){k="open";b.nextOpen=b.turn+3+fightMix(b.seed,500+b.turn)%2}
 else{const n=b.moves.replace(/[^gd]/g,"").length-b.moves.replace(/[^f]/g,"").length;/* it leans away from the answer you use most */k=fightMix(b.seed,b.turn)%8<Math.max(0,Math.min(8,4-2*n))?"charge":"guard";const other=k==="charge"?"guard":"charge";if(past.endsWith(k[0]+k[0])||read(k))k=other}
 b.trail=(past+k[0]).slice(-4);b.planned=b.turn;return b.intent=k
}
function resolve(b,move){if(b.last||b.finished)return;const s=S(),f=FOES[b.foe],i=intent(b),good=FIGHT_OK[i].includes(move),full=b.energy>2;let power=5+2*(s.perks.fuerza||0)+(s.equipped==="charm"?2:0),dmg=0,hit=0,calm=1+(s.perks.calma||0)+(s.equipped==="bracelet"?2:0),heal=0,msg="",tr="";
 if(good){
 if(move==="strike"){dmg=Math.min(Math.ceil(f.hp/(full?2:5)),power+3*b.energy);b.energy=0;msg="¡Atacas! −"+dmg+" HP";tr=full?"A full-strength hit!":"You hit, but with little energy."}
 if(move==="guard"){hit=Math.min(1,b.hero-1);b.energy=Math.min(4,b.energy+1);b.morale=Math.max(b.morale,Math.min(5,b.morale+1));msg="Bloqueas y recuperas fuerza.";tr="You block and get your strength back."}
 if(move==="dodge"){b.energy=Math.min(4,b.energy+2);dmg=Math.min(2,b.hp-1);msg="¡Esquivas y contraatacas!";tr="You dodge and strike back!"}
 if(move==="focus"){b.energy=Math.min(4,b.energy+2);b.hero=Math.min(Math.max(b.hero,maxHealth()),b.hero+3);msg="Respiras y recuperas energía.";tr="You breathe and recover energy."}
 if(move==="parley"){if(full)b.talks=(b.talks||0)+1;b.morale+=full?1+calm:1;if((b.talks||0)<2)b.morale=Math.min(5,b.morale);b.energy=0;msg="«No quiero pelear. Hablemos.»";tr="\\"I don't want to fight. Let's talk.\\""+(full?"":" With more energy it would listen better.")}
 }else{
 hit=i==="charge"?f.power+2:f.power;heal=Math.min(f.hp-b.hp,Math.ceil(f.hp/5));b.energy=0;b.morale=Math.max(0,b.morale-2);
 if(i==="charge"){msg="¡La embestida te alcanza!";tr="The charge hits you!"}
 else if(i==="guard"){msg=move==="strike"?"El escudo frena tu golpe.":move==="parley"?"Detrás del escudo no te oye.":"No venía ningún golpe. El escudo te empuja.";tr=move==="strike"?"The shield stops your hit.":move==="parley"?"It can't hear you behind the shield.":"No hit was coming. The shield pushes you back."}
 else{msg="Se te fue la oportunidad.";tr="You missed your chance."}
 }
 b.moves+=FIGHT_KEY[move];
 b.hp=Math.max(0,b.hp-dmg+heal);b.hero=Math.max(0,b.hero-hit);b.last={msg,en:tr,hit,heal,dmg,ok:good};if(b.hp<=0)b.finished="victory";else if(b.morale>=6&&move==="parley"&&good)b.finished="peace";else if(b.hero<=0)b.finished="loss";
 remember("intent-"+i,good,english()||hintShown);try{if(good)sfx.ok(1);else sfx.no()}catch(_){}persist()}
`;

/* ---------- Barrio duels ---------- */
const DUEL = `/* Every pair of rounds holds one quick and one strong attack; the saved seed decides which comes first. */
function duelMix(a,n){let h=Math.imul((a>>>0)^0x9e3779b9,0x9e3779b1)^Math.imul((n>>>0)+1,0x5f356495);h=Math.imul(h^h>>>15,0x85ebca77);h=Math.imul(h^h>>>13,0xc2b2ae3d);return (h^h>>>16)>>>0}
function intent(b){const pair=b.round>>1,strong=(b.round&1)===(duelMix(b.seed||0,pair)&1);return (strong?[7,6]:[3,4])[pair%2]+(b.idx===2?1:0)}
function resolveFight(b,correct){const m=MOVES[b.move],attack=intent(b),strong=attack>=6;let damage=0,taken=0,block=m.guard,note="";
 if(correct){damage=m.dmg;
 if(b.move==="strike"){if(strong){damage=2;block=-2;note=" Su ataque fuerte te corta el golpe."}else damage+=b.charge;b.charge=0}
 if(b.move==="guard"&&!strong){damage=0;block=1;b.hp=Math.min(b.max,b.hp+5);note=" Su ataque rápido pasa tu guardia y el eco se recupera."}
 if(b.move==="focus"){if(strong){damage=0;block=0;note=" Su ataque fuerte no te deja respirar."}else{b.hero=Math.min(22,b.hero+5);b.charge=4}}
 b.hp=Math.max(0,b.hp-damage)}
 if(b.hp>0){taken=Math.max(0,attack-(correct?block:b.move==="guard"?2:0));b.hero=Math.max(0,b.hero-taken)}b.result=b.hp===0?"win":b.hero===0?"lose":null;b.msg=(correct?"¡Acertaste! "+damage+" de daño."+note:"El eco resiste. "+b.question.hint)+(taken?" Recibiste "+taken+" de daño.":"");return b}
`;

const EDITS = [
  /* 1: the focus background of the older skin leaves the new screens' gold and chosen buttons alone */
  [':not(.btn.gold:not(.q71):not(.sm:not(.wide))):not(.primary):is(.hz-pf,:focus-visible){background:var(--un-s3)!important;',
    ':not(.btn.gold:not(.q71):not(.sm:not(.wide))):not(.primary):not(:where(#hzr .gold,#hzr .chosen)):is(.hz-pf,:focus-visible){background:var(--un-s3)!important;'],
  /* 2 */
  ['side:null,sideDay:{},jobs:0,walked:0,', 'side:null,sideDay:{},jobs:0,fights:0,walked:0,'],
  [',f=FOES[i];session=s.activity={kind:"fight",side,', ',f=FOES[i];s.fights=(s.fights||0)+1;session=s.activity={kind:"fight",seed:fightSeed(s),moves:"",side,'],
  ['<div class="vida-feedback \'+(result==="loss"?"no":"ok")+\'"><b>\'+H(b.last.msg)+\'</b><p>\'', '<div class="vida-feedback \'+(result==="loss"||b.last.ok===false?"no":"ok")+\'"><b>\'+H(b.last.msg)+\'</b>\'+en(b.last.msg,b.last.en)+\'<p>\''],
  ['"No damage taken"))+\'</p></div>\'+(result?', '"No damage taken"))+(b.last.heal?H(" · "+f.name+" +"+b.last.heal+" HP"):"")+\'</p></div>\'+(result?'],
  ['say("Golpe · usa energía","Strike · uses energy")', 'say("Usa tu energía","Uses your energy")'],
  ['say("Bloquea y carga","Block & charge")', 'say("Pies firmes","Stand firm")'],
  ['say("Evita una embestida","Avoid a charge")', 'say("Un paso al lado","Step aside")'],
  ['say("Recupera vida y energía","Recover HP & energy")', 'say("Respira hondo","Take a deep breath")'],
  ['say("Gana confianza","Build trust")', 'say("Usa tu voz","Use your voice")'],
  ['detail:"8 de daño si aciertas"', 'detail:"Hasta 8 de daño si aciertas"'],
  ['detail:"4 de daño; reduce el ataque"', 'detail:"Aguanta y responde"'],
  ['detail:"Recupera 5 de vida y carga el próximo golpe"', 'detail:"Recupera vida y carga el próximo golpe"'],
  ['function newFight(idx){const hp=idx===2?30:idx===1?26:22;return {idx,', 'function newFight(idx){const hp=idx===2?30:idx===1?26:22,s=state();s.duels=(Number(s.duels)||0)+1;return {seed:[s.duels,s.attempts,s.reviewed,idx].reduce((h,n)=>duelMix(h,Number(n)||0),11),idx,'],
  /* 3 */
  ['function award(cash,xp,points=0){const s=S();s.coins+=cash;s.points+=points;', 'let gained=null;\nfunction award(cash,xp,points=0){const s=S(),had=st.cash||0;s.coins+=cash;s.points+=points;'],
  ['st.xp=(st.xp||0)+xp}persist();try{sfx.cash()}catch(_){}}', 'st.xp=(st.xp||0)+xp}gained=st.cash-had;persist();try{sfx.cash()}catch(_){}}'],
  ['function finish(title,es,tr,cash=0,back=world){', 'function finish(title,es,tr,cash=0,back=world){if(cash&&gained!==null)cash=gained;gained=null;'],
  ['("+"+b.last.tip+" pesos · "+', '("+$"+b.last.tip+" · "+'],
  ["+'</b></span><span><small>EXP</small><b>'+H(xp)+'</b></span></div>'", "+'</b></span></div>'"],
  ['let lv=1,hp=0,mh=1,cash=0,xp=0;try{lv=level(st.xp);hp=st.hp;mh=maxHP();cash=st.cash;xp=st.xp}', 'let lv=1,hp=0,mh=1,cash=0;try{lv=level(st.xp);hp=st.hp;mh=maxHP();cash=st.cash}'],
  ['gainXP(ch.xp);gainCash(ch.cash);reward=ch;}', 'gainXP(ch.xp);const had=st.cash;gainCash(ch.cash);reward={...ch,cash:st.cash-had};}'],
  ["<span>+'+reward.xp+' XP base</span><span>+'+reward.cash+' pesos base</span>", "<span>+$'+reward.cash+'</span>"],
  ['+z.loot[1];gainCash(z.cash);', '+z.loot[1];const had=st.cash;gainCash(z.cash);z.got=st.cash-had;'],
  ["<span>+'+z.cash+' pesos base</span>", "<span>+$'+(z.got??z.cash)+'</span>"],
  ['const reward=(xp,cash)=>{if(xp)gainXP(xp);if(cash)gainCash(cash);saveIt()};', 'const reward=(xp,cash)=>{const had=st.cash;if(xp)gainXP(xp);if(cash)gainCash(cash);saveIt();return st.cash-had};'],
  ["+10 EXP · +'+S().buff.hp", "+'+S().buff.hp"],
  ['reward(35,20);panel(', 'const got=reward(35,20);panel('],
  ['<p>+35 EXP · +20 pesos</p>', "<p>+$'+got+'</p>"],
  ['reward(16,12);panel(', 'const got=reward(16,12);panel('],
  ['<p>+16 EXP · +12 pesos</p>', "<p>+$'+got+'</p>"],
  ['reward(20,f.reward);frame(', 'const got=reward(20,f.reward);frame('],
  ["<p>+'+f.reward+' pesos · ", "<p>+$'+got+' · "]
];
/* whole functions replaced between two code anchors */
const CUTS = [
  ['function intent(b){let f=FOES[b.foe];', 'function meter(n,max,cls=""){', VIDA],
  ['function intent(b){return [3,7,4,6]', 'function startDuel(idx){', DUEL]
];
const cnt = (s, a) => s.split(a).length - 1;
function rep(s, a, b) {
  const k = cnt(s, a);
  if (k !== 1) throw new Error('arteUI: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s) {
  if (s.includes(MARK)) throw new Error('arteUI already applied');
  if (/Math\.random/.test(VIDA + DUEL)) throw new Error('arteUI: fights must not use chance');
  for (const [a, z, code] of CUTS) {
    if (cnt(s, a) !== 1 || cnt(s, z) !== 1) throw new Error('arteUI: cut anchor matched ' + cnt(s, a) + 'x / ' + cnt(s, z) + 'x: ' + a);
    const i = s.indexOf(a), j = s.indexOf(z);
    if (j < i || j - i > 6000) throw new Error('arteUI: the fight section is not where it was');
    s = s.slice(0, i) + code + s.slice(j);
  }
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const e = s.lastIndexOf('</body>'); if (e < 0) throw new Error('arteUI: no </body>');
  s = s.slice(0, e) + CSS + '\n' + s.slice(e);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS, EDITS, CUTS, VIDA, DUEL };
if (require.main === module) {
  const s = fs.readFileSync(process.argv[2], 'utf8'), o = patch(s);
  fs.writeFileSync(process.argv[3], o);
  console.log('arteUI ok: ' + (EDITS.length + 2 * CUTS.length) + ' anchors; ' + s.length + ' -> ' + o.length);
}