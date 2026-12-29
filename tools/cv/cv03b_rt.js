/* HZcv03b: one hint bar for every screen, which screens get the pixel wipe, and a map with no frame.
   bar(shell, opts)   the hint bar of a shell as html. "vida", "alma", "hzr" and any other name give a whole <footer>;
                      "casa" and "room" give only the hints, for a footer that already holds buttons.
                      opts: page (kept on the bar as data-page), note (short text at the right), cls (class of the
                      footer), keys (a list that replaces the usual one)
                      The usual list is Mover, Elegir, Volver, then Pista, English and Escuchar. Each of the last three
                      is shown only while the screen has the button it presses, so the bar never names a dead key.
   hints(keys)        hints as html. A key is a name from KEYS or [glyph, Spanish, English]. A hint carries its own
                      small English, so it is marked hz-nogl and the older gloss pass leaves it alone.
   sig(el)            what a screen adds to its signature: ":battle" for a fight, ":place" for a room, for anything opened
                      inside a house, and for the shop opened from outside one
   kind(sig)          0, 1 for a fight, 2 for a place. The wipe runs when the kind changes.
   room(stage)        how tall the map canvas may be: from under the strip to the bottom edge of the screen
   fit()              adds the last few pixels the game's own sizing leaves out */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv03b) return;

  /* glyph, Spanish, English, and for the last three the data-hzr name of the button the key presses.
     A, B, X and Y are written as the pad has them after a swap in the settings. */
  const KEYS = {
    move: ["LS", "Mover", "Move"],
    walk: ["LS", "Caminar", "Walk"],
    a: ["A", "Elegir", "Select"],
    b: ["B", "Volver", "Back"],
    x: ["X", "Pista", "Hint", "hint"],
    y: ["Y", "English", "", "english"],
    lb: ["LB", "Escuchar", "Listen", "listen"]
  };
  const USUAL = ["move", "a", "b", "x", "y", "lb"];
  const SWAP = { A: "B", B: "A", X: "Y", Y: "X" };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function glyph(k) {
    let c = null;
    try { c = st.vida.config } catch (_) {}
    if (c && ((c.swapAB && (k === "A" || k === "B")) || (c.swapXY && (k === "X" || k === "Y")))) return SWAP[k];
    return k;
  }
  function english() {
    try { return W.HZBarrioRebuild.assist() !== "spanish" } catch (_) { return true }
  }

  function hints(keys, page) {
    const en = english();
    return keys.map((k, i) => {
      const h = typeof k === "string" ? KEYS[k] : k;
      if (!h) return "";
      return '<span class="hint03b hz-nogl"' + (i === 0 && page ? ' data-page="' + esc(page) + '"' : "") + (h[3] ? ' data-for="' + esc(h[3]) + '"' : "")
        + "><kbd>" + esc(glyph(h[0])) + "</kbd> " + esc(h[1])
        + (en && h[2] ? ' <small class="en186" lang="en">' + esc(h[2]) + "</small>" : "") + "</span>";
    }).join("");
  }

  const FOOT = { vida: "vida-footer", alma: "alma-footer", hzr: "hzr-foot" };
  function bar(shell, opts) {
    const o = opts || {};
    if (shell === "room") return hints(["walk"], "room");
    const keys = o.keys || USUAL;
    if (shell === "casa") return hints(keys, o.page || "panel");
    return '<footer class="' + esc(o.cls || FOOT[shell] || "hzr-foot") + ' bar03b" data-shell="' + esc(shell) + '"' + (o.page ? ' data-page="' + esc(o.page) + '"' : "") + ">"
      + hints(keys) + (o.note ? '<span class="note03b">' + esc(o.note) + "</span>" : "") + "</footer>";
  }

  let inside = false;
  function indoors() {
    try { return !!W.HZCasa.isInteriorSession() } catch (_) { return false }
  }
  /* A house is left through the map, and the game can go on holding its room after that. So a screen counts as
     indoors only while the screens have followed one another from a room. */
  function sig(el) {
    if (!el || el.id !== "hzr") return "";
    if ((W.HZfx174d && W.HZfx174d.sig === "world") || !indoors()) inside = false;
    if (el.classList.contains("casa-explore")) inside = true;
    const f = el.querySelector(":scope>footer"), m = f && (f.dataset.page ? f : f.querySelector("[data-page]"));
    const page = m ? m.dataset.page : "";
    if (page === "fight") return ":battle";
    return inside || page === "shop" ? ":place" : "";
  }
  function kind(s) {
    s = s || "";
    return /(^|\.)bt(\.|$)|:battle$/.test(s) ? 1 : /:place$/.test(s) ? 2 : 0;
  }

  /* Where the strip ends. The stage slides in by a few pixels, so its own box cannot be asked; the strip above it
     stands still. */
  function under(stage) {
    const strip = stage.previousElementSibling;
    if (strip && strip.getClientRects().length) return strip.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(stage.parentNode).rowGap) || 0);
    let y = 0;
    for (let e = stage; e; e = e.offsetParent) y += e.offsetTop;
    return y;
  }
  /* The strip's height follows its text and is seldom a whole number of pixels. The map starts on the next whole
     pixel, or the town is drawn half a pixel off and ends short of the bottom edge. */
  function top(stage) {
    const raw = under(stage), whole = Math.ceil(raw - .01);
    D.body.style.setProperty("--hz03b-gap", Math.max(0, whole - raw) + "px");
    D.body.style.setProperty("--hz03b-top", whole + "px");
    return whole;
  }
  /* How tall the map may be. The game's own sizing asks here; it used to keep 10 px free under the map. */
  function room(stage) {
    return Math.floor(innerHeight - top(stage));
  }
  /* The game grows the canvas to that height only when more than 4 px are missing. The last few are added here.
     The canvas is still whole tiles tall at that point, so the row count comes out exact. */
  function fit() {
    try {
      const stage = D.getElementById("stage"), b = D.body;
      if (!stage || mode !== "world" || !VH || !(b.classList.contains("nopad") || b.classList.contains("deckwide"))) return false;
      const h = parseFloat(cv.style.height) || 0, r = room(stage);
      if (!(h > 0) || r <= h || r - h > 4) return false;
      const k = cv.height / h, tile = h / VH;
      cv.style.height = r + "px";
      cv.height = Math.round(r * k);
      VH = Math.ceil(r / tile);
      cx.imageSmoothingEnabled = false;
      return true;
    } catch (_) { return false }
  }

  function hook() {
    try {
      if (typeof sizeCanvas !== "function" || sizeCanvas.hz03b) return;
      const was = sizeCanvas;
      sizeCanvas = function () {
        const r = was.apply(this, arguments);
        fit();
        return r;
      };
      sizeCanvas.hz03b = true;
      if (mode === "world") { W.HZszK = null; sizeCanvas() }
      /* with no room to spare, a strip that changes height leaves the map too tall or too short until it is sized again */
      const strip = D.querySelector("#world .hud");
      if (strip && W.ResizeObserver) new ResizeObserver(() => {
        try {
          const h = parseFloat(cv.style.height) || 0;
          if (mode === "world" && h && h !== room(D.getElementById("stage"))) { W.HZszK = null; sizeCanvas() }
        } catch (_) {}
      }).observe(strip);
    } catch (_) {}
  }
  if (D.readyState === "complete") hook(); else W.addEventListener("load", hook);

  W.HZcv03b = { KEYS, bar, hints, sig, kind, room, fit };
})();
