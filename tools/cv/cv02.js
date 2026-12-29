/* cv02 Golpe: fights with one button per move, hit feedback, campaign phrases as the enemy's tells, feints, and attack
   gear that shortens a well-read fight. */
const ID = "cv02", MARK = '<meta name="cv02" content="applied">';

/* [label, anchor, replacement] */
const EDITS = [
  ["fourth intent",
    'const FIGHT_OK={charge:["guard","dodge"],guard:["focus"],open:["strike","parley"]},',
    'const FIGHT_OK={charge:["guard","dodge"],guard:["focus"],open:["strike","parley"],feint:["guard","dodge"]},'],
  ["feint entry",
    'open:{es:"Baja la guardia y queda expuesto.",en:"It lowers its guard and is exposed.",hint:"Atacar is strongest while it is exposed."}};',
    'open:{es:"Baja la guardia y queda expuesto.",en:"It lowers its guard and is exposed.",hint:"Atacar is strongest while it is exposed."},'
    + 'feint:{es:"Te dice: Estoy cansado. Pero no te quita el ojo.",en:"He says: I\'m tired. But he keeps his eye on you.",hint:"He sounds calm, but he is watching for his chance. Defender or Esquivar."}};'],
  ["feint planned with the turn",
    "b.trail=(past+k[0]).slice(-4);b.planned=b.turn;return b.intent=k",
    "k=HZcv02.plan(b,k);b.trail=(past+k[0]).slice(-4);b.planned=b.turn;return b.intent=k"],
  ["feint decides the turn",
    "const s=S(),f=FOES[b.foe],i=intent(b),good=FIGHT_OK[i].includes(move),full=b.energy>2;",
    "const s=S(),f=FOES[b.foe],i=HZcv02.eff(b,intent(b)),good=FIGHT_OK[i].includes(move),full=b.energy>2;"],
  ["attack raises the strike",
    "dmg=Math.min(Math.ceil(f.hp/(full?2:5)),power+3*b.energy);",
    "dmg=HZcv02.strike(b,f,full,power);"],
  ["attack sharpens the counter",
    "dmg=Math.min(2,b.hp-1);",
    "dmg=HZcv02.counter(b,power);"],
  ["feint miss",
    'else{msg="Se te fue la oportunidad.";tr="You missed your chance."}',
    'else if(i==="feint"){msg="¡Era una finta! Te golpea.";tr="It was a feint! He hits you."}else{msg="Se te fue la oportunidad.";tr="You missed your chance."}'],
  ["ladder hears the sentence shown",
    "HZlv186.intent(i,INTENTS[i].es,move,used,b.last&&b.last.ok);",
    "HZlv186.intent(i,HZcv02.tell(b,INTENTS,i).es,move,used,b.last&&b.last.ok);"],
  ["move handed to the feedback",
    'remember("intent-"+i,good,used);try{if(good)sfx.ok(1);else sfx.no()}catch(_){}persist()}',
    'if(!b.cvT.p)remember("intent-"+i,good,used);try{if(good)sfx.ok(1);else sfx.no()}catch(_){}HZcv02.hit(b,move,i,good);persist()}'],
  ["sentence for the turn",
    "session=b;const f=FOES[b.foe],i=INTENTS[intent(b)],result=b.finished;",
    "session=b;const f=FOES[b.foe],i=HZcv02.tell(b,INTENTS,intent(b)),result=b.finished;"],
  ["fight page dressed after each redraw",
    'frame(f.name,body,a,{line:i.es,redraw:fightPage,back:world,page:"fight"})',
    'frame(f.name,body,a,{line:i.es,redraw:fightPage,back:world,page:"fight"});HZcv02.draw(b)'],
  ["misread waits to be read",
    'button("next","Siguiente turno","gold")',
    'button("next",b.last.ok===false?"Entendido":"Siguiente turno","gold")'],
  ["review keeps to the three old sentences",
    '...Object.entries(INTENTS).map(([k,i])=>({id:"intent-"+k,',
    '...Object.entries(INTENTS).filter(([k])=>k!=="feint").map(([k,i])=>({id:"intent-"+k,'],
  ["registered pages take the pad first",
    "function handlePad(i){if(!kb&&window.HZCasa?.roomPad?.(i))return;",
    "function handlePad(i){if(!kb&&window.HZcv?.keys?.pad?.(i))return;if(!kb&&window.HZCasa?.roomPad?.(i))return;"],
  /* each redraw is a new page, and a new page waits until everything is let go. In a fight a thumb rests on the stick,
     and a button still held cannot fire again anyway, because only a fresh press counts. */
  ["held stick does not lock a fight",
    'if(ex&&any)gate=true;}if(gate&&!any&&!D.hidden)gate=false;',
    'if(ex&&any&&!HZcv02.live())gate=true;}if(gate&&(!any||HZcv02.live())&&!D.hidden)gate=false;'],
  ["triggers reach the screens",
    "for(const i of [0,1,2,3,4,5,9])if(b[i]&&!prev[i]){handlePad(i);break}",
    "for(const i of [0,1,2,3,4,5,6,7,9])if(b[i]&&!prev[i]){handlePad(i);break}"]
];

const CSS = `
#hzr.vida-shell .vida-fight.cv02 .vida-meter i{transition:width .3s ease-out}
#hzr.vida-shell .vida-fight.cv02 .vida-fightstats>div{position:relative}
#hzr.vida-shell .vida-fight.stop02 .vida-monster img,#hzr.vida-shell .vida-fight.stop02 .vida-ghost{animation-play-state:paused}
#hzr.vida-shell .rule02{margin:12px 0;font-size:16px;line-height:1.4}
#hzr.vida-shell .hurt02{position:absolute;right:8px;top:-8px;font-size:24px;font-weight:800;color:#ff9d91;text-shadow:0 2px 0 #1b1208;pointer-events:none}
@layer hzfull{
#hzr .vida-fight.cv02{align-items:stretch!important;height:100%!important}
#hzr .vida-fight.cv02 .vida-monster img{height:230px!important}
#hzr .vida-fight.cv02 .vida-intent b{font-size:23px!important}
#hzr .vida-fight.cv02 .vida-combat-actions .vida-btn{min-height:84px!important}
body:has(#hzr .vida-fight.cv02) .pr134{display:none!important}
#hzr .has02{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;column-gap:14px!important;row-gap:2px!important;align-items:center!important;align-content:center!important;justify-items:start!important;text-align:left!important}
#hzr .has02>.g02{grid-row:1/span 2!important}
#hzr .has02>b,#hzr .has02>small{grid-column:2!important}
#hzr .has02>b:last-child{grid-row:1/span 2!important}
#hzr .g02{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:38px!important;height:34px!important;padding:0 8px!important;box-sizing:border-box!important;border-radius:17px!important;background:#0c1d22!important;border:2px solid #8fa3a8!important;color:#eef4f2!important;font-size:16px!important;font-weight:700!important;line-height:1!important}
body.ts1 #hzr .has02,body.ts2 #hzr .has02{column-gap:8px!important}
body.ts1 #hzr .g02,body.ts2 #hzr .g02{min-width:32px!important;padding:0 4px!important}
#hzr .g02-a{border-color:#6cc36c!important;color:#b9ecb0!important}
#hzr .g02-b{border-color:#e07060!important;color:#ffc4b8!important}
body[data-input="pad"] #hzr .vida-fight.cv02 button:is(.hzr-focus,:focus-visible){outline:none!important;border-color:var(--v-line)!important;box-shadow:0 2px 0 #0c2022!important}
body[data-input="pad"] #hzr .vida-fight.cv02 button.gold:is(.hzr-focus,:focus-visible){border-color:#e8ca8f!important;box-shadow:0 3px 0 #8b7046!important}
}`;

function patch(html, o) {
  for (const [label, anchor, replacement] of EDITS) html = o.rep(html, anchor, replacement, label);
  o.style(ID, CSS);
  o.early(ID, o.read("cv02_rt.js"));
  return html;
}

module.exports = { patch, anchors: EDITS.map(e => e[1]), MARK };
