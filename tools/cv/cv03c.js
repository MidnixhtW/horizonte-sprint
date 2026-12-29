/* cv03c La Campaña en pantalla completa: the daily phrase pages fill the screen like the rest of the game.

   Every campaign page is a title row and one or more .win boxes inside #cpRoot, the only child of #view. The style
   below makes #cpRoot at least one screen tall less the hint bar, turns the title row into a strip with Volver on it
   and lays the boxes out under it: the day page in three columns, the report in two, every other page as one centred
   column. The runtime names the page on #cpRoot (data-scr, data-step, data-ph) and keeps the hint bar beside #view.
   The pages keep their own focus and keys; they are not #hzr screens.

   Nothing in here scrolls. A page that is too tall still makes the document taller than the screen, which is what
   the page's own four tightening steps (c1169d to c4169d) and the pager look at, so both go on working. For that
   the wrapper keeps the bar's 40 px free at the bottom, and #cpRoot stops 1 px short so that rounding at the larger
   text sizes never reads as "too tall".

   The report's two boxes are given their columns by name: the pager can hide the first, and the second must not
   slide into its place.

   --hzcv-z is the text-size zoom on #view (see core_css.js); the bar gets the same zoom so both scale together.
   The talk map's labels are sized in the drawing's own units, so the text floor leaves everything inside an svg alone. */
const ID = "cv03c", MARK = '<meta name="cv03c" content="applied">';

/* end of the campaign's wire(): it runs after every redraw of a campaign page */
const WIRE = "if(f&&f.focus)f.focus()}catch(_){}hudSync();chipUpd()}";

/* #call164b is the «te llaman» and «visita» card that leads into a step of the day; it has the same two parts */
const PAGE = ":is(#cpRoot,#call164b)", V = "body.hz-screen #view:not([hidden])", R = V + ">" + PAGE;
const STEP = R + "[data-scr=step]", HOME = R + "[data-scr=home]", RECAP = R + "[data-scr=recap]", ONE = R + ":not([data-scr=home],[data-scr=recap])";

const CSS = `@layer hzfull{
body.hz-screen .wrap:has(>#view:not([hidden])>${PAGE}){margin:0!important;padding:0 0 calc(40px * var(--hzcv-z))!important;overflow:clip!important}
${V}:has(>${PAGE}){box-sizing:border-box!important;max-width:none!important;min-height:0!important;margin:0!important;padding:0!important}
${R}{box-sizing:border-box!important;min-height:calc(100dvh / var(--hzcv-z) - 41px)!important;max-width:none!important;margin:0!important;padding:0 32px 14px!important;gap:12px!important;align-content:start!important}

${R}>.row:first-child{position:static!important;grid-column:1/-1!important;box-sizing:border-box!important;min-height:68px!important;margin:0 -32px!important;padding:6px 32px!important;align-items:center!important;gap:16px!important;background:rgba(6,9,12,.55)!important;border:0!important;border-bottom:1px solid #426164!important;border-radius:0!important}
${R}>.row:first-child>h1{margin:0!important;font-size:26px!important;line-height:1.15!important}
${R}>.row:first-child>h1 .small{font-size:16px!important}
${R} #cpBack{min-height:52px!important;padding:6px 16px!important}

${R}>.win{box-sizing:border-box!important;min-width:0!important;margin:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;padding:0!important;gap:12px!important}
${ONE}{display:flex!important;flex-direction:column!important;align-items:stretch!important}
${ONE}>.row:first-child{margin-bottom:auto!important}
${ONE}>.win{width:100%!important;max-width:1120px!important;margin:0 auto!important}
${ONE}>.hz157bar{align-self:center!important}
${ONE}>:last-child{margin-bottom:auto!important}
${R}[data-scr=bank]>.win{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px 16px!important}
${R}[data-scr=bank]>.win>.small{grid-column:1/-1!important}
${R}[data-scr=datos]>.win{max-width:none!important;gap:8px!important}
${R}[data-scr=datos] .opts{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:8px!important}
${R}[data-scr=datos] .opt{min-height:48px!important;height:auto!important;padding:4px 10px!important;gap:8px!important}
${R}[data-scr=datos] .opt .c108{font-size:16px!important;line-height:1.2!important}
${R}[data-scr=datos].c2169d .opt .k{display:none!important}
${R}[data-scr=datos].c2169d .opt{grid-template-columns:minmax(0,1fr)!important}
${R}[data-scr=map]>.win{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;gap:6px 32px!important;align-content:start!important}
${R}[data-scr=map]>.win>:first-child{grid-column:1/-1!important}
${R}[data-scr=map] .cpMap{grid-column:1!important;grid-row:2/span 20!important;width:min(500px,calc(100dvh / var(--hzcv-z) - 190px))!important;max-width:none!important;height:auto!important}
${R}[data-scr=map] .cpMap text{font-size:4px!important}
${R}[data-scr=kit]>.win{max-width:none!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important}
${R}[data-scr=kit] .cpCards{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:8px!important}
${R}[data-scr=kit] .cpCard .es{font-size:17px!important}
${R}[data-ph=cards]>.win{max-width:none!important}
${R}:is([data-scr=between],[data-scr=offer],#call164b)>.win{max-width:760px!important}
${R}:is([data-scr=between],[data-scr=offer],#call164b) .ln76{justify-content:center!important}
${R}[data-scr=offer]>.win .row>.btn{min-width:180px!important;min-height:56px!important;justify-content:center!important;text-align:center!important}

${R} :is(.small,.muted,.pl,.en,.en154,.hz-gl,.en71,.lb,.wh169d,.yo169d,small,kbd,.key174b,.k,.k164f span):not(svg *){font-size:15px!important;line-height:1.3!important}
${R} .f76::after{font-size:15px!important;line-height:1.2!important}
${R} .hz157bar>button{font-size:15px!important}
${R} :is(.btn,.nm,.ln169d,.cpn164){font-size:16px!important}
${R} :is(.q108,.opt .c108,.cpCard .es,.lbl[lang=es]){font-size:22px!important;line-height:1.25!important}

${R} .cpCards{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:12px!important}
${R}[data-step=frases] .cpCard{min-height:132px!important}
${STEP} .opts{display:flex!important;flex-direction:column!important;gap:10px!important}
${STEP} .opt{box-sizing:border-box!important;width:100%!important;min-height:56px!important}
${STEP}.c3169d .opt{min-height:48px!important}
${STEP}.c3169d .opts{gap:6px!important}
${R}.c4169d :is(.q108,.opt .c108,.cpCard .es,.lbl[lang=es]){font-size:19px!important}
${R}.c1169d,${R}.c1169d>.win{gap:8px!important}
${R}.c1169d>.row:first-child{min-height:60px!important;padding:3px 32px!important}

${HOME}{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) minmax(0,.8fr)!important;grid-auto-rows:auto!important;column-gap:28px!important;align-items:start!important}
${HOME}>*{grid-column:1!important;grid-row:auto!important}
${HOME}>.cpn164{grid-column:2!important;grid-row:2!important;margin:0!important}
${HOME}>.win:has(.cpArt){grid-row:2/span 2!important}
${HOME}>.win:has(.cpPromise){grid-row:4!important}
${HOME}>.win:has(.cpStep){grid-column:2!important;grid-row:3/span 3!important}
${HOME}>.win:has([data-cp=map]){grid-column:3!important;grid-row:2/span 4!important}
${HOME}>.win:has([data-cp=map])>.row{flex-direction:column!important;align-items:stretch!important;gap:8px!important}
${HOME}>.win:has([data-cp=map]) .btn{text-align:left!important}
${HOME}>.hz157bar{grid-column:1/-1!important;justify-self:center!important}
${HOME}.c1169d .cpArt{display:none!important}
${HOME}.c2169d .cpStep{padding-top:2px!important;padding-bottom:2px!important}

${RECAP}{display:grid!important;grid-template-columns:minmax(0,.8fr) minmax(0,1.7fr)!important;column-gap:32px!important;align-items:start!important}
${RECAP}>.win{grid-column:1!important}
${RECAP}>.win~.win{grid-column:2!important;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px 12px!important}
${RECAP}>.win~.win>*{grid-column:1/-1!important}
${RECAP}>.win~.win>.btn{grid-column:auto!important}
${RECAP} div:has(>.cpMiss){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px 12px!important}
${RECAP} div:has(>.cpMiss)>.lbl{grid-column:1/-1!important}
${RECAP} .cpMiss .btn{min-height:40px!important;padding:2px 10px!important}
${RECAP}>.hz157bar{grid-column:1/-1!important;justify-self:center!important}
${RECAP}.c1169d .cpArt{display:none!important}

body:has(#view:not([hidden])>${PAGE}) :is(#hzTop,.hz-chips){display:none!important}
#hzcv03cBar{display:none!important}
#view:not([hidden]):has(>${PAGE})~#hzcv03cBar{position:fixed!important;left:0!important;right:0!important;bottom:0!important;z-index:6!important;zoom:var(--hzcv-z)!important;box-sizing:border-box!important;height:40px!important;margin:0!important;padding:0 32px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:20px!important;white-space:nowrap!important;background:#0b0e12!important;border-top:1px solid #426164!important;font:600 16px/1.2 "Atkinson Hyperlegible",system-ui,sans-serif!important;color:#b4c7c2!important}
#hzcv03cBar small{font-size:15px!important;font-weight:400!important;color:#8fa3a0!important}
#hzcv03cBar kbd{font:inherit!important;font-size:15px!important;border:1px solid #547875!important;border-radius:5px!important;padding:2px 6px!important;margin-right:4px!important;color:#f6d79c!important;background:none!important}
}`;

const anchors = [WIRE];

function patch(html, o) {
  html = o.rep(html, WIRE, "if(f&&f.focus)f.focus()}catch(_){}hudSync();chipUpd();try{window.HZcv03c&&HZcv03c.wire()}catch(_){}}", "wire");
  o.style(ID, CSS);
  o.script(ID, o.read("cv03c_rt.js"));
  return html;
}

module.exports = { patch, anchors, MARK };
