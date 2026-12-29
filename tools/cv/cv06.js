/* cv06 Señas: a lost lantern is found by understanding where it is. For the lantern chapter of the story and for the
   daily «Faroles extraviados» no path is drawn and no chest stands on the map. Tío Jairo says where, the sentence stays
   on the top bar, and the lantern comes into view from two squares away. */
const ID = "cv06", MARK = '<meta name="cv06" content="applied">';

const JAIRO_ES = "Encontré una cuerda rota. El farol cayó cerca de la plaza, entre la cafetería y la Casa de la Cultura. ¿Lo buscas?";
const JAIRO_EN = "I found a broken rope. The lantern fell near the plaza, between the café and Casa de la Cultura. Will you look for it?";

/* [label, anchor, replacement] */
const EDITS = [
  /* a spot this build chose is kept even while somebody stands on it; without a choice the old search runs */
  ["placement",
    "if(p&&validSpot(p.x,p.y)){}else{",
    "if(window.HZcv06)p=HZcv06.place(id,s,p);if(p&&(validSpot(p.x,p.y)||(window.HZcv06&&HZcv06.keeps(id,p)))){}else{"],
  ["hidden until near",
    'if(!CHESTS.some(c=>c.id==="vida_"+id)){CHESTS.push(',
    'if(!CHESTS.some(c=>c.id==="vida_"+id)){if(window.HZcv06&&HZcv06.veil(id))continue;CHESTS.push('],
  ["no path",
    'if(!p){toast("Explora cerca de la plaza.");return true}',
    'if(!p){toast("Explora cerca de la plaza.");return true}if(window.HZcv06&&HZcv06.clue(o,p))return true;'],
  /* the sentence is the task itself, so it is Spanish whatever the language setting */
  ["the bar carries the clue, daily hunt",
    'subtitle:spot?say("Encuentra un farol","Find a lost lantern"):say("Habla con "+npc(side.npc)?.n,"Meet "+npc(side.npc)?.n),',
    'subtitle:spot?say(window.HZcv06?HZcv06.line(spot,"Encuentra un farol"):"Encuentra un farol",window.HZcv06?HZcv06.line(spot,"Find a lost lantern"):"Find a lost lantern"):say("Habla con "+npc(side.npc)?.n,"Meet "+npc(side.npc)?.n),'],
  ["the bar carries the clue, story",
    '{title:"La luz perdida",en:"The missing lantern",spot:"lantern",task:"Encuentra el farol",taskEn:"Find the missing lantern",art:"bg_plaza"},',
    '{title:"La luz perdida",en:"The missing lantern",spot:"lantern",get task(){return window.HZcv06?HZcv06.line("lantern","Encuentra el farol"):"Encuentra el farol"},get taskEn(){return window.HZcv06?HZcv06.line("lantern","Find the missing lantern"):"Find the missing lantern"},art:"bg_plaza"},'],
  ["found",
    'if(s.side?.id==="hunt"&&id.startsWith("hunt")&&!s.side.found.includes(id)){s.side.found.push(id);',
    'if(s.side?.id==="hunt"&&id.startsWith("hunt")&&!s.side.found.includes(id)){s.side.found.push(id);try{window.HZcv06&&HZcv06.found(id)}catch(_){}'],
  /* Jairo named two buildings the lantern is not between; he now says the place it is in */
  ["Jairo says where the story lantern is",
    "function jairo(n){dialogue(n," + JSON.stringify(JAIRO_ES) + "," + JSON.stringify(JAIRO_EN) + ",",
    "function jairo(n){const cv6=window.HZcv06&&HZcv06.story();dialogue(n,cv6?cv6.es:" + JSON.stringify(JAIRO_ES) + ",cv6?cv6.en:" + JSON.stringify(JAIRO_EN) + ","],
  ["the hint no longer promises a route",
    '"Walk around the plaza. X marks the route; A picks up the lantern.")}',
    'window.HZcv06?"Go where Jairo says. X repeats it; hold X for English. A picks up the lantern.":"Walk around the plaza. X marks the route; A picks up the lantern.")}']
];

/* With a clue on the bar the goal needs more than its usual third of the row. The route button says what X does. */
const CSS = `@layer hzfull{
#hzcvBar:has(>[data-slot=clue]>.sena06)>[data-slot=goal]{max-width:50%!important}
#hzcvBar>[data-slot=clue]:has(>.sena06){max-width:30%!important}
#hzcvBar>[data-slot=clue]>.sena06,#hzcvBar>[data-slot=clue]>.sena06 :is(small,kbd){font-size:15px!important}
#hzcvBar>[data-slot=clue]>.sena06[lang=en]{font-weight:500!important;color:#d9e2df!important}
html body.hz-alma.hzcv06-on:has(#almaMapStatus) #world .hud #hudNext:after{content:"Seña · X"!important}
html body.hz-alma.hzcv06-on.vida-swap-xy:has(#almaMapStatus) #world .hud #hudNext:after{content:"Seña · Y"!important}
}`;

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.style(ID, CSS);
  o.script(ID, o.read("cv06_rt.js"));
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK };
