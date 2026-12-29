/* cv11 Título y menús: the title is a main menu (Continuar or Empezar, Ajustes, Salir), the pause menu has La Tienda,
   "Menú completo" is gone from both settings lists with Salir in its place, B returns to the screen that opened a
   page, and the controller guide lists the buttons the game really has. The runtime is cv11_rt.js (HZcv11). */
const ID = "cv11", MARK = '<meta name="cv11" content="applied">';
const RT = "W.HZcv11";

const QUIT_PAGE = [
  'row("quit","Salir del juego","Save and quit","back")]},',
  ' quit:{title:"¿Salir del juego?",english:"Quit the game?",art:"bg_plaza",items:()=>[',
  ' row("quit-no","No, seguir jugando","Keep playing","play",true),',
  ' row("quit-yes","Sí, guardar y salir","Save and quit","save")]},'
].join("\n");

/* [label, anchor, replacement] */
const EDITS = [
  ["title rows",
    'function prompt174d(){var pr=el.querySelector(".pr");if(!pr)return;var es=T.had?"Continuar":"Empezar",en=T.had?"Continue":"Start";',
    'function prompt174d(){var pr=el.querySelector(".pr");if(!pr)return;if(' + RT + "){" + RT + '.titleRows(T,el,pr);return}var es=T.had?"Continuar":"Empezar",en=T.had?"Continue":"Start";'],
  /* until the page is ready there are no rows, and a press is kept for Continuar as before */
  ["title pad",
    "if(T.on){if(p&&!T.prev[id]&&!T.first&&(k===0||k===9))a=true}else if(T.held[id]&&!p)delete T.held[id];T.prev[id]=p}}",
    "if(T.on){if(p&&!T.prev[id]&&!T.first){if(" + RT + "&&T.ready){if(" + RT + ".titlePad(k))a=true}else if(k===0||k===9)a=true}}else if(T.held[id]&&!p)delete T.held[id];T.prev[id]=p}}"],
  ["title keys",
    'if(e.type==="keydown"){down174d[e.code]=1;if(GO174d[e.key]&&!e.repeat)go174d("key")}}',
    'if(e.type==="keydown"){down174d[e.code]=1;if(' + RT + "&&T.ready){if(!e.repeat&&" + RT + '.titleKey(e.key))go174d("key")}else if(GO174d[e.key]&&!e.repeat)go174d("key")}}'],
  ["title pointer",
    'if(e.type==="pointerup"||e.type==="click"){T.eatClick=true;go174d("click")}return}',
    'if(e.type==="pointerup"||e.type==="click"){T.eatClick=true;if(' + RT + "&&T.ready){if(" + RT + '.titleTap(e))go174d("click")}else go174d("click")}return}'],
  ["La Tienda in the pause menu",
    'row("settings","Ajustes","Settings & save","settings")]},',
    'row("shop","La Tienda","Clothes, pantry & pets","star"),\n row("settings","Ajustes","Settings & save","settings")]},'],
  ["its action, and the two answers of Salir",
    "story:openStory, casa:()=>window.HZCasa?.places(),",
    'story:openStory, casa:()=>window.HZCasa?.places(), shop:()=>window.HZCasa?.openShop(), quit:()=>show("quit"), "quit-no":()=>{show("settings");G()?.focus?.("quit")}, "quit-yes":()=>window.HZcv11?.quit(),'],
  ["Salir in place of the full menu", 'row("classic","Menú completo","Every original feature","settings")]},', QUIT_PAGE],
  ["the full menu leaves Ajustes de Vida", '+button("classic","Menú completo","","Original game options")', ""],
  ["B returns to the opener",
    'function back(){if(activePage==="home"){toWorld();return}',
    'function back(){if(window.HZcv11?.back(activePage,show))return;if(activePage==="home"){toWorld();return}'],
  /* the list itself starts right after this, and another build rewords its first line */
  ["controller guide",
    "function controllerGuide(){return '<dl class=\"alma-guide\">",
    "function controllerGuide(){if(window.HZcv11)return HZcv11.guide();return '<dl class=\"alma-guide\">"]
];

/* The title sits outside the page body, so none of the game's text sizing reaches it; its sizes are plain pixels.
   The pause menu gains a sixth row: at the two larger text sizes its rows sit closer, so the list still fits. */
const CSS = `#title174d.hzcv11 .hzcv11-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s ease-out}
#title174d.hzcv11 .hzcv11-art.on{opacity:1}
#title174d.hzcv11 .hzcv11-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(9,14,18,.6) 0,rgba(9,14,18,.15) 40%,rgba(9,14,18,.75) 100%);opacity:0;transition:opacity .6s ease-out}
#title174d.hzcv11 .hzcv11-shade.on{opacity:1}
#title174d.hzcv11 .pr{bottom:6vh;gap:10px}
#title174d.hzcv11 .hzcv11-rows{display:flex;flex-direction:column;gap:10px;width:380px}
#title174d.hzcv11 .hzcv11-row{display:grid;grid-template-columns:30px 1fr auto;align-items:center;gap:14px;box-sizing:border-box;height:58px;padding:0 20px 0 16px;border:1px solid #33484f;border-radius:8px;background:rgba(15,22,27,.86);color:#ece7dc;cursor:pointer}
#title174d.hzcv11 .hzcv11-row span{font:600 22px/1.2 "Chakra Petch","Atkinson Hyperlegible",system-ui,sans-serif}
#title174d.hzcv11 .hzcv11-row small{font:400 16px/1.2 "Atkinson Hyperlegible",system-ui,sans-serif;color:#a9b0ba}
#title174d.hzcv11 .hzcv11-row kbd{display:grid;place-items:center;box-sizing:border-box;width:28px;height:28px;border-radius:8px;border-bottom:2px solid #a87e2e;background:#e6b450;color:#1a1408;font:600 15px/1 "Chakra Petch",system-ui,sans-serif;visibility:hidden}
#title174d.hzcv11 .hzcv11-row.on{border-color:#e6b450;background:rgba(24,34,40,.94);box-shadow:0 0 0 1px #e6b450}
#title174d.hzcv11 .hzcv11-row.on kbd{visibility:visible}
#title174d.hzcv11 .hzcv11-ask{margin:0;padding:10px 22px;border-radius:8px;background:rgba(15,22,27,.86);text-align:center;font:600 22px/1.3 "Chakra Petch","Atkinson Hyperlegible",system-ui,sans-serif;color:#ece7dc}
#title174d.hzcv11 .hzcv11-ask small{display:block;font:400 16px/1.3 "Atkinson Hyperlegible",system-ui,sans-serif;color:#a9b0ba}
@media (prefers-reduced-motion:reduce){#title174d.hzcv11 :is(.hzcv11-art,.hzcv11-shade){transition:none}}
@layer hzfull{
#hzr.alma-shell .alma-nav:has(>[data-hzr="shop"]){gap:9px!important}
#hzr.alma-shell .alma-nav:has(>[data-hzr="shop"])>.alma-row{min-height:0!important;padding-top:10px!important;padding-bottom:10px!important}
body:is(.ts1,.ts2) #hzr.alma-shell .alma-nav:has(>[data-hzr="shop"]){gap:7px!important}
body:is(.ts1,.ts2) #hzr.alma-shell .alma-nav:has(>[data-hzr="shop"])>.alma-row{padding-top:7px!important;padding-bottom:7px!important}
#hzr.alma-shell .alma-layout:has(.hzcv11-guide){grid-template-columns:minmax(0,1fr)!important}
#hzr.alma-shell .alma-layout:has(.hzcv11-guide)>.alma-hero{display:none!important}
#hzr.alma-shell .hzcv11-guide{display:grid!important;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)!important;gap:0 56px!important;align-items:start!important;max-width:1120px!important;color:#e5eeea!important}
#hzr.alma-shell .hzcv11-guide>div{display:grid!important;gap:16px!important}
#hzr.alma-shell .hzcv11-guide h3{margin:0 0 8px!important;font:700 17px/1.2 "Chakra Petch","Atkinson Hyperlegible",system-ui,sans-serif!important;letter-spacing:0!important;color:#f6d79c!important}
#hzr.alma-shell .hzcv11-guide dl{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;gap:7px 12px!important;align-items:baseline!important;margin:0!important;padding:0!important}
#hzr.alma-shell .hzcv11-guide dt{margin:0!important;text-align:center!important}
#hzr.alma-shell .hzcv11-guide dd{margin:0!important;font:500 var(--hzcv03a-a,16px)/1.25 "Atkinson Hyperlegible",system-ui,sans-serif!important;color:#e5eeea!important}
#hzr.alma-shell .hzcv11-guide small{font-size:var(--hzcv03a-b,15px)!important;font-weight:400!important;color:#a9b8b4!important}
#hzr.alma-shell .hzcv11-guide h3 small{display:inline!important;margin:0 0 0 6px!important}
#hzr.alma-shell .hzcv11-guide dd small{display:inline!important;margin:0 0 0 8px!important}
#hzr.alma-shell .hzcv11-guide kbd{display:inline-block!important;min-width:18px!important;padding:2px 7px!important;border:1px solid #547875!important;border-radius:5px!important;background:#14242a!important;color:#f6d79c!important;font:700 var(--hzcv03a-b,15px)/1.2 "Atkinson Hyperlegible",system-ui,sans-serif!important;white-space:nowrap!important;box-shadow:none!important}
}`;

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.style(ID, CSS);
  o.early(ID, o.read("cv11_rt.js"));
  o.script(ID, "window.HZcv11&&HZcv11.boot();");
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK };
