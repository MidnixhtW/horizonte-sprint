/* cv10 Prueba del Deck: a three-minute check reached from Menú, Ajustes. It measures the screen, frame pacing, the
   pad, rumble, sound, sleep and the save, sets text size, frame limit, dead zone and rumble level from what it
   found, and ends on one short code the player reads back, with the full one a press away. The runtime is
   cv10_rt.js (HZcv10); both codes are packed and unpacked by cv10_code.js, which is embedded as it is. */
const ID = "cv10", MARK = '<meta name="cv10" content="applied">';

const ROW = 'row("saves","Partida guardada","Export & restore","save"),';
const ACTIONS = 'language:()=>show("language"), controls:()=>show("controls"),';

/* [label, anchor, replacement] */
const EDITS = [
  ["settings row", ROW, ROW + '\n row("deck-check","Prueba del Deck","Three-minute console check","settings"),'],
  ["settings action", ACTIONS, ACTIONS + ' "deck-check":()=>{if(window.HZcv10)HZcv10.open()},']
];

/* The pad readers of the page hand out an emptied pad while a screen is up. The check has to see the stick at
   rest and every button, so the page's first reader is kept before any of them wraps it. */
const EARLY = `(function(){var read=navigator.getGamepads;window.HZcv10pads=function(){try{return read?Array.from(read.call(navigator)||[]):[]}catch(e){return[]}}})();`;

/* The settings page gains a sixth row: at the two larger text sizes its rows sit closer, so the list still fits. */
const CSS = `@layer hzfull{
#hzr.hzcv10{background:#0c1317!important;color:#f1ebdf!important;font:500 18px/1.4 "Atkinson Hyperlegible",system-ui,sans-serif!important}
#hzr.hzcv10 .hzcv10-top{display:flex!important;align-items:baseline!important;justify-content:space-between!important;gap:16px!important;padding:0 0 10px!important;border-bottom:1px solid #26363c!important}
#hzr.hzcv10 h1{margin:0!important;font:700 24px/1.2 "Chakra Petch",system-ui,sans-serif!important;letter-spacing:0!important;color:#f6d79c!important}
#hzr.hzcv10 .hzcv10-step{font-size:17px!important;color:#b9c6c3!important}
#hzr.hzcv10 .hzcv10-mid{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:12px!important;text-align:center!important}
#hzr.hzcv10 .hzcv10-mid>*{margin:0!important;max-width:900px!important}
#hzr.hzcv10 .hzcv10-big{font:700 30px/1.15 "Chakra Petch",system-ui,sans-serif!important;color:#f6d79c!important}
#hzr.hzcv10 .hzcv10-es{font-size:21px!important;line-height:1.35!important}
#hzr.hzcv10 .hzcv10-en{font-size:16px!important;line-height:1.35!important;color:#b9c6c3!important;margin-top:-6px!important}
#hzr.hzcv10 .hzcv10-note{font-size:17px!important;color:#d9d2c3!important}
#hzr.hzcv10 .hzcv10-note small{display:block!important;font-size:16px!important;color:#b9c6c3!important}
#hzr.hzcv10 .hzcv10-sample,#hzr.hzcv10 .hzcv10-quote{display:grid!important;gap:4px!important;padding:12px 22px!important;border:1px solid #33484f!important;border-radius:8px!important;background:#121d22!important}
#hzr.hzcv10 :is(.hzcv10-sample,.hzcv10-quote) :is(b,span){font-family:"Atkinson Hyperlegible",system-ui,sans-serif!important}
#hzr.hzcv10 .hzcv10-sample b{font-size:18px!important;font-weight:600!important}
#hzr.hzcv10 .hzcv10-sample span{font-size:13px!important;color:#c9d3d0!important}
#hzr.hzcv10 .hzcv10-quote b{font-size:22px!important;font-weight:600!important}
#hzr.hzcv10 .hzcv10-quote span{font-size:16px!important;color:#b9c6c3!important}
#hzr.hzcv10 .hzcv10-btns{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:14px!important;padding:6px 0 2px!important}
#hzr.hzcv10 .hzcv10-btn{display:inline-flex!important;align-items:center!important;gap:10px!important;min-height:52px!important;margin:0!important;padding:8px 22px!important;border:1px solid #3a5158!important;border-radius:8px!important;background:#16232a!important;color:#f1ebdf!important;font:600 19px/1.2 "Atkinson Hyperlegible",system-ui,sans-serif!important;text-align:left!important;cursor:pointer!important;box-shadow:none!important;transform:none!important;user-select:none!important;transition:opacity .12s!important}
#hzr.hzcv10 .hzcv10-mid[data-wait] .hzcv10-btn{opacity:.5!important}
#hzr.hzcv10 .hzcv10-btn.gold{border-color:#e9b949!important;background:#e9b949!important;color:#1a1408!important}
#hzr.hzcv10 .hzcv10-btn :is(b,small){color:inherit!important;font-family:inherit!important}
#hzr.hzcv10 .hzcv10-btn small{font-size:16px!important;font-weight:500!important;opacity:.85!important}
#hzr.hzcv10 .hzcv10-btn.hzr-focus{outline:3px solid #fff3cf!important;outline-offset:3px!important}
#hzr.hzcv10 kbd{display:inline-block!important;min-width:14px!important;padding:1px 7px!important;border:1px solid currentColor!important;border-radius:5px!important;background:none!important;color:inherit!important;font:700 16px/1.3 "Chakra Petch",system-ui,sans-serif!important;text-align:center!important}
#hzr.hzcv10 .hzcv10-foot{display:flex!important;justify-content:center!important;gap:26px!important;font-size:16px!important;color:#b9c6c3!important}
#hzr.hzcv10 .hzcv10-foot [hidden]{display:none!important}
#hzr.hzcv10 .hzcv10-quit{cursor:pointer!important;user-select:none!important}
#hzr.hzcv10 .hzcv10-track{width:560px!important;height:120px!important;border-radius:8px!important;background:#101a1f!important}
#hzr.hzcv10 .hzcv10-bar{width:560px!important;height:10px!important;border-radius:5px!important;background:#1c2b31!important;overflow:hidden!important}
#hzr.hzcv10 .hzcv10-bar i{display:block!important;width:0;height:100%!important;background:#e9b949!important}
#hzr.hzcv10 .hzcv10-pad{display:flex!important;align-items:center!important;gap:28px!important}
#hzr.hzcv10 .hzcv10-chips{display:grid!important;grid-template-columns:repeat(8,66px)!important;gap:8px!important}
#hzr.hzcv10 .hzcv10-chips span{display:grid!important;place-items:center!important;height:42px!important;border:1px solid #3a5158!important;border-radius:8px!important;background:#121d22!important;color:#b9c6c3!important;font:700 16px/1 "Chakra Petch",system-ui,sans-serif!important}
#hzr.hzcv10 .hzcv10-chips span.on{border-color:#e9b949!important;background:#e9b949!important;color:#1a1408!important}
#hzr.hzcv10 .hzcv10-stick{width:150px!important;height:150px!important}
#hzr.hzcv10 .hzcv10-list{display:grid!important;gap:5px!important;padding:0!important;list-style:none!important;font-size:17px!important;color:#d9d2c3!important}
#hzr.hzcv10 .hzcv10-list li{margin:0!important}
#hzr.hzcv10 .hzcv10-rows{border-collapse:collapse!important;text-align:left!important;font-size:17px!important}
#hzr.hzcv10 .hzcv10-rows :is(th,td){padding:4px 14px!important;border:0!important;border-bottom:1px solid #26363c!important;background:none!important;color:#f1ebdf!important;font-weight:500!important;vertical-align:baseline!important}
#hzr.hzcv10 .hzcv10-rows th small{margin-left:8px!important;font-size:16px!important;color:#b9c6c3!important}
#hzr.hzcv10 .hzcv10-rows td:last-child{color:#f6d79c!important;font-weight:700!important}
#hzr.hzcv10 .hzcv10-code{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:6px 14px!important;padding:10px 16px!important;border:1px solid #e9b949!important;border-radius:8px!important;background:#101b20!important;color:#f6d79c!important;font:700 24px/1.2 ui-monospace,Consolas,"Courier New",monospace!important}
#hzr.hzcv10 .hzcv10-code.full{font-size:17px!important}
body:is(.ts1,.ts2) #hzr.alma-shell .alma-nav:has(>[data-hzr="deck-check"]){gap:7px!important}
body:is(.ts1,.ts2) #hzr.alma-shell .alma-nav:has(>[data-hzr="deck-check"])>.alma-row{min-height:0!important;padding-top:7px!important;padding-bottom:7px!important}
#hzr.hzcv10 .hzcv10-mono{font:700 16px/1.3 ui-monospace,Consolas,"Courier New",monospace!important;color:#f6d79c!important}
}`;

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.early(ID, EARLY);
  o.style(ID, CSS);
  o.script(ID, o.read("cv10_code.js"));
  o.script(ID, o.read("cv10_rt.js"));
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK };
