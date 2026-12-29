/* Style of cv03a: a floor under small text, middle rows that use the whole screen, Bitácora and the shop inside it.

   Everything sits in the layer of cv00 ("hzfull", all important), so it wins against the page's older rules without
   longer selectors, and against cv00 where the two meet because this block comes later.

   Sizes. The text-size setting zooms #view by --hzcv-z (1, 1.12, 1.25). The floor is given per setting so that what
   reaches the glass still grows with each step while a screen stays one screen tall:
     --hzcv03a-a   English lines, notes, labels      16 / 15 / 14 px   on the glass 16, 16.8, 17.5
     --hzcv03a-b   button glyphs and the hint bar    15 / 14 / 13 px   on the glass 15, 15.7, 16.3
     --hzcv03a-c   the Spanish label of a button     18 / 17 / 16 px   so it stays above its English line
   The map strip is not zoomed, so its floor is a plain 15 px. The old hub gets 14 px, as the plan asks.

   Without a goal from the shared bar the game's own goal line takes the second row of the map strip, whole, where
   the shared bar would be; before it was cut off at 150 px beside the buttons.

   Panels inside a screen lose their frame and corners: one screen, one surface. Buttons keep theirs.

   A house or shop button that carries the panel's own English (.casa-en) hides the older gloss beside it, so no
   button reads "Volver / Back / Back". In the room the English sits on the same line as the Spanish, because the
   room's hint bar is one line tall.

   Shop cards. The grid is a size container. When its rows come out too short for a picture above three lines of
   text (a daily-care banner, English shown, a larger text size), the cards turn on their side: picture left, text
   right, so the picture keeps the height of the card. ROW is the card height under which that happens.

   Mi colección can hold every item of the shop. pages() below shows it twelve at a time. */
const ROW = 160, GAP = 12;
const side = (rows, grid) => `@container hzcv03a-grid (max-height:${rows * ROW + (rows - 1) * GAP}px){
${grid}>.shop-card{display:grid!important;grid-template-columns:minmax(0,2fr) minmax(0,3fr)!important;grid-template-rows:minmax(0,1fr) auto auto minmax(0,1fr)!important;gap:3px 12px!important;padding:0 10px 0 0!important;justify-items:start!important;text-align:left!important}
${grid}>.shop-card>.shop-media{grid-column:1!important;grid-row:1/-1!important;align-self:stretch!important;justify-self:stretch!important;border-bottom:0!important}
${grid}>.shop-card>.shop-card-name{grid-column:2!important;grid-row:2!important;padding:0!important}
${grid}>.shop-card>.shop-price{grid-column:2!important;grid-row:3!important}
}`;

const css = `@layer hzfull{
body{--hzcv03a-a:16px;--hzcv03a-b:15px;--hzcv03a-c:18px}
body.ts1{--hzcv03a-a:15px;--hzcv03a-b:14px;--hzcv03a-c:17px}
body.ts2{--hzcv03a-a:14px;--hzcv03a-b:13px;--hzcv03a-c:16px}

#hzr small,#hzr :is(.en154,.hz-gl,.casa-en,.shop-en,.vida-muted,.vida-empty,.vida-eyebrow,.vida-speaker,.vida-clock,.vida-coins,.casa-note,.casa-speaker,.shop-chip,.shop-price,.shop-muted,.hzr-note,.hzr-kicker),
#hzr .vida-assist .vida-btn,#hzr .vida-assist .vida-btn b,#hzr .vida-fightstats :is(div,b),#hzr .vida-jobbar span,#hzr .vida-listrow p,#hzr .vida-chapters :is(li,span),
#hzr .alma-stats em,#hzr :is(.alma-chapter,.alma-crumb) span,#hzr .casa-head p,#hzr .casa-roomfooter .casa-btn{font-size:var(--hzcv03a-a)!important}
#hzr kbd,#hzr>footer,#hzr>footer :is(span,div,small){font-size:var(--hzcv03a-b)!important}
#hzr :is(.vida-btn,.vida-back,.casa-btn):not(.vida-option,.shop-card,.vida-assist>*),#hzr :is(.vida-btn,.vida-back):not(.vida-option,.vida-assist>*)>b{font-size:var(--hzcv03a-c)!important}
#hzr small{line-height:1.25!important}
#hzr .casa-btn:has(>.casa-en)>.hz-gl{display:none!important}

#world .hud :is(small,.en154,.alma-map-rank,.lv169b),#world .hud #almaMapStatus span,#hzcvBar :is(small,kbd){font-size:15px!important}
#world .hud #almaMapQuest :is(span,small){font-size:15px!important}
#world .hud:not(.hzcv-goal)>#almaMapQuest{order:30!important;flex:0 0 100%!important;box-sizing:border-box!important;display:flex!important;flex-wrap:wrap!important;align-items:baseline!important;gap:2px 12px!important;margin:-10px 0 0!important;padding:0 4px!important;overflow:visible!important}
#world .hud:not(.hzcv-goal)>#almaMapQuest>*{white-space:normal!important;overflow:visible!important;text-overflow:clip!important}
#m164 :is(.en154,.s164,.st164,.k72,.lad171b,.mk169c,.sn169c,.ts169c,.nx169c,.cp169c,.go169c,.hr169c,.p169c,.rn169c,kbd,i),#m164 .tp169c b,#m164 .lg169c span,#m164 #almaHomeReturn{font-size:14px!important}

#hzr :is(.vida-panel,.vida-work,.vida-battle-art,.vida-scene-art,.vida-dialogue-copy,.vida-journalhero,.vida-job-order,.alma-hero,.hzr-hero,.shop-detail,.shop-confirm,.shop-care-banner){border-color:transparent!important;border-radius:0!important}
#hzr :is(.vida-panel,.vida-work,.vida-dialogue-copy,.shop-detail,.shop-confirm){background:none!important;box-shadow:none!important}

#hzr>.vida-journal:has(.vida-journalactions){grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr) auto!important;gap:12px 20px!important;align-content:stretch!important}
#hzr>.vida-journal:has(.vida-journalactions)>section{display:contents!important}
#hzr .vida-journalhero{grid-column:1!important;grid-row:1!important;align-self:stretch!important;height:auto!important;min-height:0!important;margin:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}
#hzr .vida-journalhero>img{flex:1 1 0!important;min-height:0!important;height:auto!important;width:100%!important;object-fit:cover!important}
#hzr .vida-journalhero>div{flex:none!important}
#hzr .vida-journalactions{grid-column:1/-1!important;grid-row:2!important;margin:0!important;grid-template-columns:repeat(4,minmax(0,1fr))!important}
#hzr>.vida-journal:has(.vida-journalactions)>aside{grid-column:2!important;grid-row:1!important;align-self:stretch!important;height:auto!important;min-height:0!important;margin:0!important;padding:4px 0 0!important;display:flex!important;flex-direction:column!important;gap:6px!important}
#hzr .vida-journal .vida-chapters{flex:1 1 auto!important;min-height:0!important;margin:0!important;gap:2px!important;grid-auto-rows:minmax(0,1fr)!important;grid-template-rows:none!important}
#hzr .vida-journal .vida-chapters>li{min-height:0!important;padding-top:0!important;padding-bottom:0!important;align-items:center!important}
#hzr .vida-journal>aside>:is(h2,.vida-muted){flex:none!important;margin:0!important}

#hzr>:is(.vida-dialogue,.vida-fight,.vida-split){grid-template-rows:minmax(0,1fr)!important;align-items:stretch!important}
#hzr>.vida-dialogue>*{min-height:0!important;height:auto!important;max-height:none!important;align-self:stretch!important}
#hzr .vida-scene-art>img{height:100%!important;object-fit:cover!important}
#hzr .vida-dialogue-copy>.vida-assist{margin-top:auto!important}

#hzr>.vida-fight>.vida-work{display:flex!important;flex-direction:column!important;min-height:0!important}
#hzr>.vida-fight>.vida-work>*{flex:none!important}
#hzr>.vida-fight>.vida-work>.vida-combat-actions{flex:1 1 auto!important;min-height:0!important;grid-auto-rows:minmax(0,1fr)!important;grid-template-rows:none!important}

#hzr>.vida-split>.vida-panel{display:flex!important;flex-direction:column!important;min-height:0!important}
#hzr>.vida-split>.vida-panel>*{flex:none!important}
#hzr>.vida-split>.vida-panel>.vida-listrow{flex:1 1 auto!important;max-height:132px!important;align-items:center!important}

#hzr>.hzr-journal{grid-template-rows:minmax(0,1fr)!important;align-items:stretch!important}
#hzr>.hzr-journal>:is(section,aside){display:flex!important;flex-direction:column!important;min-height:0!important}
#hzr>.hzr-journal>:is(section,aside)>*{flex:none!important}
#hzr>.hzr-journal>section>.hzr-hero{flex:1 1 auto!important;min-height:0!important}
#hzr>.hzr-journal>aside>.hzr-chapters{flex:1 1 auto!important;min-height:0!important;grid-auto-rows:minmax(0,1fr)!important;grid-template-rows:none!important}

#hzr>.casa-content:has(>.casa-grid){display:flex!important;flex-direction:column!important}
#hzr>.casa-content>.casa-grid{flex:0 1 auto!important;min-height:0!important;grid-auto-rows:minmax(52px,88px)!important}
#hzr>.casa-content:has(>.casa-grid)>.casa-choices{flex:0 1 auto!important;min-height:0!important}
#hzr>.casa-content:has(>.casa-grid)>.casa-choices>.casa-btn{flex:0 1 88px!important;min-height:52px!important}

#hzr .shop-shell{box-sizing:border-box!important;max-width:none!important;width:100%!important;height:100%!important;margin:0!important}
#hzr .shop-intro{padding:0 0 6px!important;margin:0!important;min-height:0!important}
#hzr .shop-intro .shop-wallet{display:none!important}
#hzr .shop-grid{flex:1 1 0!important;min-height:0!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-auto-rows:minmax(0,1fr)!important;grid-template-rows:none!important}
#hzr .shop-card{min-height:0!important;max-height:236px!important}
#hzr .shop-card>.shop-media{flex:1 1 0!important;min-height:0!important;height:auto!important}
#hzr .shop-card>.shop-media>*{max-height:100%!important;max-width:100%!important;min-height:0!important;object-fit:contain!important}
#hzr .shop-card>span{flex:none!important}
#hzr .shop-shell>:is(.shop-detail,.shop-confirm){flex:1 1 auto!important;min-height:0!important;grid-template-rows:minmax(0,1fr)!important;align-items:center!important}
#hzr :is(.shop-detail,.shop-confirm)>.shop-media{align-self:stretch!important;height:auto!important;min-height:0!important}
#hzr :is(.shop-detail,.shop-confirm)>.shop-media>canvas{width:min(100%,384px)!important;height:auto!important;aspect-ratio:4/3!important}
body:is(.ts1,.ts2) #hzr .shop-intro{display:none!important}
body:is(.ts1,.ts2) #hzr .shop-care-banner{padding-top:6px!important;padding-bottom:6px!important}
body:is(.ts1,.ts2) #hzr .shop-shell{gap:8px!important}

#hzr.casa-explore>footer :is(span,small){font-size:var(--hzcv03a-a)!important}
#hzr.casa-explore .casa-roomfooter .casa-btn>.casa-en,#hzr.casa-explore .casa-roomfooter .casa-btn:not(:has(>.casa-en))>.hz-gl{display:inline!important;margin:0 0 0 8px!important}

#hzr .shop-grid{container:hzcv03a-grid/size!important}
#hzr .shop-grid.hzcv03a-paged{grid-template-rows:repeat(3,minmax(0,1fr))!important}
#hzr .shop-grid.hzcv03a-paged>.shop-card[hidden]{display:none!important}
${side(1, "#hzr .shop-grid:not(.hzcv03a-paged,:has(>:nth-child(5)))")}
${side(2, "#hzr .shop-grid:not(.hzcv03a-paged,:has(>:nth-child(9))):has(>:nth-child(5))")}
${side(3, "#hzr .shop-grid:is(.hzcv03a-paged,:has(>:nth-child(9)))")}
#hzr .hzcv03a-pages{flex:none!important;display:flex!important;align-items:center!important;gap:12px!important}
#hzr .hzcv03a-pages>.casa-btn{flex:1 1 0!important;min-height:44px!important;margin:0!important;padding:5px 16px!important;text-align:center!important}
#hzr .hzcv03a-pages>span{flex:none!important;min-width:150px!important;text-align:center!important;font-size:var(--hzcv03a-c)!important;font-weight:650!important;color:#f5e9d4!important}
#hzr .hzcv03a-pages>span>small{display:block!important}

#hzr .vida-tray>span{font-size:var(--hzcv03a-a)!important}
body:is(.ts1,.ts2) #hzr .vida-job>.vida-work{padding-top:10px!important;padding-bottom:10px!important}
body:is(.ts1,.ts2) #hzr .vida-job :is(.vida-cart,.vida-items) .vida-btn{min-height:40px!important;padding-top:4px!important;padding-bottom:4px!important}
body:is(.ts1,.ts2) #hzr .vida-job>.vida-work>.vida-muted{margin-top:4px!important;margin-bottom:0!important}
}`;

/* Mi colección, twelve items a page. The cards stay in the page so their pictures are still painted; the ones of
   other pages are hidden, which also takes them out of the pad's reach. Two buttons under the grid turn the page and
   go round at either end; each is half the width of the grid, so down from any column lands on one of them.
   Coming back from an item opens the page that item is on, with the ring on it. */
function pages() {
  "use strict";
  const W = window, D = document, PER = 12;
  if (W.HZcv03a) return;
  let count = 0, page = 0, key = "";

  const english = () => !!D.querySelector('#hzr .casa-footer [data-hzr="back"] .casa-en');
  const both = (es, en) => es + (english() ? '<small class="casa-en" lang="en">' + en + "</small>" : "");
  const ring = k => { try { W.HZBarrioRebuild.focus(k) } catch (_) {} };

  function show(grid, bar) {
    const cards = [...grid.children], last = Math.ceil(cards.length / PER) - 1;
    page = page < 0 ? last : page > last ? 0 : page;
    cards.forEach((c, i) => { c.hidden = Math.floor(i / PER) !== page });
    bar.querySelector("span").innerHTML = both("Página " + (page + 1) + " de " + (last + 1), "Page " + (page + 1) + " of " + (last + 1));
  }

  function split() {
    const grid = D.querySelector("#hzr .shop-grid");
    if (!grid || grid.classList.contains("hzcv03a-paged") || grid.children.length <= PER) return;
    const cards = [...grid.children];
    if (cards.length !== count) { count = cards.length; page = 0; key = "" }
    const at = cards.findIndex(c => c.dataset.hzr === key);
    if (at >= 0) page = Math.floor(at / PER);
    grid.classList.add("hzcv03a-paged");
    const bar = D.createElement("div");
    bar.className = "hzcv03a-pages";
    bar.innerHTML = '<button type="button" class="casa-btn" data-hzr="page-prev">' + both("Anterior", "Previous") + '</button><span></span><button type="button" class="casa-btn" data-hzr="page-next">' + both("Siguiente", "Next") + "</button>";
    bar.onclick = e => {
      const b = e.target.closest("button");
      if (!b) return;
      page += b.dataset.hzr === "page-next" ? 1 : -1;
      key = b.dataset.hzr;
      show(grid, bar);
    };
    grid.after(bar);
    /* the ring is put on a button just before the browser's focus, so this follows the ring as the pad moves it */
    grid.parentNode.addEventListener("focusin", e => {
      const b = e.target.closest(".shop-card,.hzcv03a-pages>button");
      if (b && b.classList.contains("hzr-focus")) key = b.dataset.hzr;
    });
    show(grid, bar);
    if (key) ring(key);
    else if (page) ring(cards[page * PER].dataset.hzr);
  }

  /* opening the collection from the shop starts at its first page */
  D.addEventListener("click", e => {
    if (e.target.closest && e.target.closest('#hzr [data-hzr="wardrobe"]')) { page = 0; key = "" }
  }, true);
  const view = D.getElementById("view");
  if (view) new MutationObserver(split).observe(view, { childList: true });
  W.HZcv03a = { per: PER, page: () => page };
}

/* The ring (.hzr-focus) is what the pad presses; Enter on a keyboard presses the button the browser has focused.
   Two older helpers still move the browser's focus when a screen opens, each to the first or the gold button, so
   on the purchase confirm the ring stood on Cancelar while Enter bought. Here the browser's focus is brought back
   to the ring whenever something other than a pointer or the Tab key takes it to another button of the screen. */
function hold() {
  "use strict";
  const D = document;
  let pointer = -1e4, tab = -1e4;
  D.addEventListener("pointerdown", () => { pointer = performance.now() }, true);
  D.addEventListener("keydown", e => { if (e.key === "Tab") tab = performance.now() }, true);
  D.addEventListener("focusin", e => {
    const h = D.getElementById("hzr"), t = e.target;
    if (!h || !t || !h.contains(t) || t.classList.contains("hzr-focus")) return;
    const now = performance.now();
    if (now - pointer < 400 || now - tab < 100) return;
    const r = h.querySelector(".hzr-focus");
    if (!r || r.disabled || !r.getClientRects().length) return;
    try { r.focus({ preventScroll: true }) } catch (_) {}
    /* the older helper marks the button it tried to focus once it returns */
    Promise.resolve().then(() => { for (const x of h.querySelectorAll(".f126")) if (x !== D.activeElement) x.classList.remove("f126") });
  }, true);
}

module.exports = { css, code: "(" + pages + ")();(" + hold + ")();" };
