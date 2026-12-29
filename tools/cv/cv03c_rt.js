/* HZcv03c: the campaign pages as full-screen pages.
   wire()     called by the campaign after every redraw of one of its pages: names the page for the style
              (data-scr, data-step, data-ph on #cpRoot), tightens it if it is too tall and writes the hint bar
   hints()    what the bar shows now, as [[button, Spanish, English], ...]. A hint is listed only while the
              button it names does something on the page. Buttons are named as the pad has them after a swap
              in the settings, and the wording is the shared bar's when that build is in the page.

   The bar sits beside #view, not in it: the campaign rewrites #view on every redraw, and the pager counts every
   child of #view as a piece of the page. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv03c) return;
  const TIERS = ["c1169d", "c2169d", "c3169d", "c4169d"], REPORT = ["p166c", "f166c"];
  const SWAP = { A: "B", B: "A", X: "Y", Y: "X" };
  let barEl = null, shown = "";

  const view = () => D.getElementById("view");
  /* #call164b is the card that leads into a step when someone calls or visits; it is drawn like a campaign page */
  const PAGE = ":scope>#cpRoot,:scope>#call164b";
  const root = () => { const v = view(); return v && !v.hidden ? v.querySelector(PAGE) : null };
  const seen = e => !!e && e.getClientRects().length > 0;
  const any = (r, sel) => [...r.querySelectorAll(sel)].some(e => seen(e) && !e.disabled);
  const tall = () => (D.scrollingElement || D.documentElement).scrollHeight > W.innerHeight;

  /* the pad's buttons are swapped where it is read, so every page obeys the setting and only the names change */
  function glyph(k) {
    let c = null;
    try { c = st.vida.config } catch (_) {}
    if (c && ((c.swapAB && (k === "A" || k === "B")) || (c.swapXY && (k === "X" || k === "Y")))) return SWAP[k];
    return k;
  }
  function english() {
    try { return W.HZBarrioRebuild.assist() !== "spanish" } catch (_) { return true }
  }
  function key(name, own) {
    const k = W.HZcv03b && W.HZcv03b.KEYS && W.HZcv03b.KEYS[name];
    return (k || own).slice();
  }

  function hints() {
    const r = root(), out = [key("move", ["LS", "Mover", "Move"]), key("a", ["A", "Elegir", "Select"])];
    if (r) {
      if (any(r, "[data-cp=go]")) out.push(["X", "Vamos", "Take me there"]);
      if (any(r, "[data-pady]")) out.push(key("y", ["Y", "English", ""]));
      /* the shoulder buttons turn the pager's pages, unless the page has day buttons of its own on them */
      const pager = r.querySelector(".hz157bar");
      if (seen(pager) && !pager.classList.contains("hz157ns")) out.push(["LB / RB", "Página", "Page"]);
      else if (any(r, "[data-padlb],[data-padrb]")) out.push(["LB / RB", "Día", "Day"]);
    }
    out.push(key("b", ["B", "Volver", "Back"]));
    for (const h of out) h[0] = glyph(h[0]);
    return out;
  }

  function bar() {
    const v = view();
    if (!v || !v.parentNode) return;
    if (!barEl) {
      barEl = D.createElement("footer");
      barEl.id = "hzcv03cBar";
      barEl.className = "hz-nogl";
    }
    if (barEl.parentNode !== v.parentNode || barEl.previousElementSibling !== v) v.insertAdjacentElement("afterend", barEl);
    const en = english();
    const html = hints().map(h => "<span><kbd>" + h[0] + "</kbd> " + h[1] + (en && h[2] ? ' <small lang="en">' + h[2] + "</small>" : "") + "</span>").join("");
    if (html !== shown) { shown = html; barEl.innerHTML = html }
  }

  /* the page draws its own button names on some buttons; they follow the same swap */
  function chips(r) {
    for (const e of r.querySelectorAll(".key174b")) {
      if (e.children.length) continue;
      const was = e.dataset.k03c || e.textContent.trim();
      if (!SWAP[was]) continue;
      e.dataset.k03c = was;
      const now = glyph(was);
      if (e.textContent.trim() !== now) e.textContent = now;
    }
  }

  /* what the fit of a page depends on: its content, the text size and the screen. The pager's bar and the
     report's "and N more" note are left out, because they are themselves results of fitting. */
  function sigOf(r) {
    let n = r.getElementsByTagName("*").length, t = r.textContent.length;
    for (const e of r.querySelectorAll(".hz157bar,.n166c")) { n -= e.getElementsByTagName("*").length + 1; t -= e.textContent.length }
    const b = D.body.classList;
    return [n, t, b.contains("ts1") ? 1 : b.contains("ts2") ? 2 : 0, W.innerHeight].join(":");
  }

  /* The page tightens itself in four steps while the document is taller than the screen, and never loosens again.
     Here the steps are taken afresh whenever the content or the text size changes, and only added to otherwise.
     The day report goes on with the first two steps of its own (no pictures on the misses, then no family line),
     taken here in the same pass so that the pager never looks at a report that is half fitted. What still does
     not fit is left to the report's later steps and to the pager, and a page the pager has split is left as it is. */
  function fit(r) {
    if (r.querySelector(".hz157bar")) return;
    const steps = r.querySelector(".cpMiss") ? TIERS.concat(REPORT) : TIERS, sig = sigOf(r);
    if (r.__sig03c !== sig) {
      r.__sig03c = sig;
      r.classList.remove(...steps);
    }
    for (const s of steps) {
      if (!tall()) break;
      r.classList.add(s);
    }
  }

  function wire() {
    const r = root();
    if (!r) return;
    if (r.id === "cpRoot") try {
      const P = W.HZcampana122.CP, step = P.scr === "step" ? P.step || "" : "";
      r.dataset.scr = P.scr || "";
      r.dataset.step = step;
      r.dataset.ph = step ? P.ph || "" : "";
    } catch (_) {}
    chips(r);
    fit(r);
    bar();
  }

  W.HZcv03c = { wire, hints };

  /* a campaign page that is too tall for the screen is paged like the menu pages, never scrolled */
  try { W.HZfit157.mine.push(v => !!v.querySelector(PAGE)) } catch (_) {}

  const start = () => {
    const v = view();
    if (!v) return;
    const again = () => { const r = root(); if (r) { chips(r); fit(r); bar() } };
    /* the pager adds and removes its own bar a moment after a redraw, and that changes the hints */
    new MutationObserver(again).observe(v, { childList: true, subtree: true });
    /* the text size is a class on the body */
    new MutationObserver(again).observe(D.body, { attributes: true, attributeFilter: ["class"] });
    wire();
  };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
})();
