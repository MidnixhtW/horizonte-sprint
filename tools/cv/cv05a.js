/* cv05a Una vida: the health on the map is the health you fight with. What a fight leaves stays until a night in
   the bed, a cooked meal or a new Rango fills it, and each Rango adds one to the maximum. */
const ID = "cv05a", MARK = '<meta name="cv05a" content="applied">';

const SHOWN = "try{const v=window.HZcv05a&&HZcv05a.shown();if(v){hp=v.hp;mh=v.max}}catch(_){}";

/* [label, anchor, replacement] */
const EDITS = [
  ["a fight starts with what is carried",
    "hp:f.hp,hero:maxHealth(),maxHero:maxHealth(),",
    "hp:f.hp,hero:window.HZcv05a?HZcv05a.start(side,maxHealth(),s.fightRetries):maxHealth(),maxHero:maxHealth(),"],
  /* before the meal is used up, so the fight's own maximum still holds */
  ["a win or peace keeps what is left",
    "S().fightRetries=0;window.HZCasa?.consumeMeal?.();S().outcome=result;",
    "S().fightRetries=0;if(window.HZcv05a)HZcv05a.keep(b);window.HZCasa?.consumeMeal?.();S().outcome=result;"],
  ["each Rango adds to the maximum",
    "function maxHealth(){const s=S();return 24+4*(s.perks.vigor||0)+",
    "function maxHealth(){const s=S();return (window.HZcv05a?HZcv05a.rank():0)+24+4*(s.perks.vigor||0)+"],
  ["handle for the map bar and the grass",
    'window.HZVida={version:"4.1",usesAmbience,',
    'window.HZVida={version:"4.1",cv:{maxHealth,startFight,award,finish,persist},usesAmbience,'],
  ["map strip reads the carried health",
    "const c=objective();let hp=0,mh=1,cash=0,lv=1;try{hp=st.hp;mh=maxHP();cash=st.cash;lv=level(st.xp)}catch(_){}",
    "const c=objective();let hp=0,mh=1,cash=0,lv=1;try{hp=st.hp;mh=maxHP();cash=st.cash;lv=level(st.xp)}catch(_){}" + SHOWN],
  ["pause menu reads the carried health",
    "let lv=1,hp=0,mh=1,cash=0;try{lv=level(st.xp);hp=st.hp;mh=maxHP();cash=st.cash}catch(_){}",
    "let lv=1,hp=0,mh=1,cash=0;try{lv=level(st.xp);hp=st.hp;mh=maxHP();cash=st.cash}catch(_){}" + SHOWN],
  /* n is how far the clock was moved in one go; only the bed moves it a whole day */
  ["a night in the bed",
    "s.minute-=DAY;s.day++;s.weather=(s.day*7+2)%3;",
    "s.minute-=DAY;s.day++;s.weather=(s.day*7+2)%3;try{if(window.HZcv05a)HZcv05a.day(n)}catch(_){}"],
  ["a cooked meal",
    'reward(10,0);selected=[];frame("¡Buen provecho!",',
    'reward(10,0);try{if(window.HZcv05a)HZcv05a.fill("meal")}catch(_){}selected=[];frame("¡Buen provecho!",']
];

/* the strip's bar is 7 px tall; hurt, it gets a warmer edge, and its fill breathes unless motion is switched off */
const CSS = `#almaMapStatus.low05a .alma-map-health{border-color:#d9776a}
#almaMapStatus.low05a .alma-map-health i{background:#ff8d7e}
#almaMapStatus.beat05a .alma-map-health i{animation:hz05a-beat 1.2s ease-in-out infinite}
@keyframes hz05a-beat{0%,100%{opacity:1}50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){#almaMapStatus.beat05a .alma-map-health i{animation:none}}`;

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.style(ID, CSS);
  o.early(ID, o.read("cv05a_rt.js"));
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK };
