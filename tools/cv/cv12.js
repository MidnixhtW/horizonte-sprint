/* cv12 Una sola ayuda: one English switch. Y turns the small English on or off and the choice holds in the story,
   the chats, the shop and daily care, and between sessions. Left alone, a sentence shows its English the first time
   it is met and not after. The options of a question that is being assessed never carry English. */
const ID = "cv12", MARK = '<meta name="cv12" content="applied">';

/* [label, anchor, replacement] */
const EDITS = [
  /* story */
  ["a line never met shows its English",
    "return attempts<3;",
    "return window.HZcv12?HZcv12.first():attempts<3;"],
  ["the story reads the shared switch first",
    "const english=()=>translated===null?autoEnglish():translated;",
    "const english=()=>{const v=window.HZcv12?HZcv12.en():null;return v!==null?v:translated===null?autoEnglish():translated};"],
  ["Y in the story sets the shared switch",
    "all.english=()=>{assistSeen=true;translated=!english();opts.redraw()};",
    "all.english=()=>{assistSeen=true;translated=!english();if(window.HZcv12)HZcv12.set(translated);opts.redraw()};"],
  ["the story names the line it is drawing",
    "const en=(es,tr)=>english()&&tr?",
    "const en=(es,tr)=>(window.HZcv12?HZcv12.show(es,english):english())&&tr?"],
  ["a new line starts from nothing",
    "function resetAssist(){translated=null;hintShown=false;assistSeen=false}",
    "function resetAssist(){translated=null;hintShown=false;assistSeen=false;if(window.HZcv12)HZcv12.fresh()}"],
  /* shop, houses, chats, daily care */
  ["the shop and houses read the same switch",
    'const en=()=>S().help||G()?.assist?.()==="full";',
    'const en=(es,id)=>window.HZcv12?HZcv12.casa(es,id):S().help||G()?.assist?.()==="full";'],
  ["a house text is judged by itself",
    "const txt=(es,eng)=>esc(es)+(eng&&en()?",
    "const txt=(es,eng,id)=>esc(es)+(eng&&en(es,id)?"],
  ["a button says which one it is",
    "'>'+txt(es,eng)+'</button>';",
    "'>'+txt(es,eng,id)+'</button>';"],
  ["a joined label is judged by itself",
    'two=(es,eng)=>es+(en()?" · "+eng:"");',
    'two=(es,eng)=>es+(en(es)?" · "+eng:"");'],
  ["a shop text is judged by itself",
    "const shopBoth=(es,eng)=>esc(es)+(eng&&en()?",
    "const shopBoth=(es,eng)=>esc(es)+(eng&&en(es)?"],
  ["Y in the shop and houses sets the shared switch",
    'else if(k==="english"){S().help=!S().help;saveIt();opts.redraw?.()}',
    'else if(k==="english"){if(window.HZcv12)HZcv12.flip();else S().help=!S().help;saveIt();opts.redraw?.()}'],
  ["a recipe is helped when its own line shows English",
    "if(en()){recipeAssisted=true;",
    "if(en(x.line)){recipeAssisted=true;"],
  ["the shop's greeting is a line like any other",
    "(en()?'<p class=\"shop-en\">Choose your next goal.</p>':\"\")",
    "(en(\"Elige tu próximo objetivo.\")?'<p class=\"shop-en\">Choose your next goal.</p>':\"\")"],
  ["ingredients are the answer, so Spanish only",
    'es+" ×"+(S().inv[id]||0),eng,selected.includes(id)',
    'es+" ×"+(S().inv[id]||0),"",selected.includes(id)']
];

/* the goods of the café are the answer to the order; the market's buttons keep their counts */
const CSS = `@layer hzfull{
#hzr .vida-items .vida-btn[data-hzr^="item-"]>small{display:none!important}
}`;

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.style(ID, CSS);
  o.early(ID, o.read("cv12_rt.js"));
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK };
