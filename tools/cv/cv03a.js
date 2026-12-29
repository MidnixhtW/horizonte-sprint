/* cv03a Letra y medida: text that can be read in the hand, and every screen inside 1280x800.
   One source edit: the shop and house panels carry hz-nogl, as the story shell already does, so the older gloss pass
   stops writing a second English word inside their buttons. The rest is in cv03a_rt.js: the style, and the pages of
   Mi colección. */
const ID = "cv03a", MARK = '<meta name="cv03a" content="applied">';

const PANEL = '\'<section id="hzr" class="hzr-wrap casa-shell casa-panel">\'';
const anchors = [PANEL];

function patch(html, o) {
  const rt = require("./cv03a_rt.js");
  html = o.rep(html, PANEL, PANEL.replace("casa-panel", "casa-panel hz-nogl"), "panels are not glossed twice");
  o.style(ID, rt.css);
  o.script(ID, rt.code);
  o.log.edits = 1;
  return html;
}

module.exports = { patch, anchors, MARK };
