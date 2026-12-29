/* HZcv11: the main menu on the title, and menus that go back where the player came from.
   titleRows(T, el, box)   draws the menu of the title into box: Continuar or Empezar, Ajustes, Salir
   titlePad(k)             one pad press on the title; true when the game is to be entered
   titleKey(key)           the same for a key
   titleTap(ev)            the same for a tap or click, which picks the row under it
   back(page, show)        B on a page of the pause menu; true when it was sent somewhere other than the usual place
   guide()                 the controller guide as html, listing the buttons the page really has
   quit()                  saves and closes the game
   sig()                   the screen in the view, as a short name
   boot()                  called at the end of the page, when the menus exist

   Who opened what is kept in three notes, all dropped when the map comes back:
     via.alma    a screen that a row of the pause menu opened; B on that screen returns to the row
     via.vida    a pause menu page opened from Ajustes de Vida; B returns there
     via.title   the settings were opened from the title; B returns to the title */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv11) return;

  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const cv = id => { try { return !!W.HZcv.has(id) } catch (_) { return false } };

  /* ---- title ---- */

  const ASK = [["stay", "No, volver", "No, go back"], ["leave", "Sí, salir", "Yes, quit"]];
  const title = { T: null, el: null, box: null, view: "menu", sel: 0, want: "play", had: false, tapAt: 0, raf: 0, frames: 0, axis: 0, axisAt: 0 };
  /* set while the title is up for a second time: the buttons that were down on the frame before */
  let again = null, eatAt = 0;
  const keysDown = {};

  function titleList() {
    if (title.view === "ask") return ASK;
    return [["play", title.had ? "Continuar" : "Empezar", title.had ? "Continue" : "Start"], ["settings", "Ajustes", "Settings"], ["quit", "Salir", "Quit"]];
  }
  function titleDraw() {
    const t = title;
    if (!t.box) return;
    if (t.view === "bye") {
      t.box.innerHTML = '<p class="hzcv11-ask" lang="es">Ya puedes cerrar esta ventana.<small lang="en">You can close this window now.</small></p>';
      return;
    }
    const rows = titleList();
    t.sel = Math.max(0, Math.min(rows.length - 1, t.sel));
    t.box.innerHTML = (t.view === "ask" ? '<p class="hzcv11-ask" lang="es">¿Salir del juego?<small lang="en">Quit the game?</small></p>' : "")
      + '<div class="hzcv11-rows" role="menu">' + rows.map((r, i) =>
        '<div class="hzcv11-row' + (i === t.sel ? " on" : "") + '" role="menuitem" data-cv11="' + r[0] + '"><kbd>A</kbd><span lang="es">' + r[1] + '</span><small lang="en">' + r[2] + "</small></div>").join("") + "</div>";
  }
  /* the painted town of the pause menu comes in over the drawn skyline once the game holds its pictures */
  function titleArt(el) {
    if (el.querySelector(".hzcv11-art")) return;
    const src = W.PIXART && W.PIXART.bg_casa_menu, word = el.querySelector("canvas.wm");
    if (!src || !word) return;
    const img = D.createElement("img"), shade = D.createElement("div");
    img.className = "hzcv11-art"; img.alt = ""; img.draggable = false;
    shade.className = "hzcv11-shade";
    img.onload = () => { img.classList.add("on"); shade.classList.add("on") };
    el.insertBefore(img, word);
    el.insertBefore(shade, word);
    img.src = src;
  }
  function titleDown() {
    const down = {};
    for (const g of title.T.pads()) if (g) for (let k = 0; k < g.buttons.length; k++) if (g.buttons[k] && g.buttons[k].pressed) down[g.index + ":" + k] = 1;
    return down;
  }
  /* every frame while the title is up: the stick, the picture, and on a second showing the buttons too */
  function titleFrame(now) {
    const t = title, T = t.T;
    if (!T || !T.on) { t.raf = 0; return }
    if (again && !t.el.isConnected) D.documentElement.appendChild(t.el);
    if (++t.frames % 20 === 0) try { titleArt(t.el) } catch (_) {}
    let y = 0;
    for (const g of T.pads()) if (g && g.axes && Math.abs(g.axes[1] || 0) > Math.abs(y)) y = g.axes[1];
    const d = y < -.5 ? -1 : y > .5 ? 1 : 0;
    if (d && (d !== t.axis || now > t.axisAt)) { titleMove(d); t.axisAt = now + (d !== t.axis ? 320 : 170) }
    t.axis = d;
    if (again && !T.raf) {
      const down = titleDown();
      let go = false;
      for (const id in down) if (!again[id] && titlePad(+id.split(":")[1])) go = true;
      again = down;
      if (go) T.enter("pad");
    }
    t.raf = T.on ? requestAnimationFrame(titleFrame) : 0;
  }
  function titleRows(T, el, box) {
    const t = title;
    t.T = T; t.el = el; t.box = box;
    t.had = !!T.had;
    t.view = "menu"; t.want = "play"; t.sel = 0;
    el.classList.add("hzcv11");
    try { titleArt(el) } catch (_) {}
    titleDraw();
    if (!t.raf) t.raf = requestAnimationFrame(titleFrame);
  }
  /* where the window cannot be closed the last line stays up; any press brings the menu back */
  function titleBye() {
    if (title.view !== "bye") return false;
    title.view = "menu"; title.sel = 0;
    titleDraw();
    return true;
  }
  function titleMove(d) {
    const t = title;
    if (t.view === "bye") return;
    const to = Math.max(0, Math.min(titleList().length - 1, t.sel + d));
    if (to === t.sel) return;
    t.sel = to;
    titleDraw();
  }
  function titlePick() {
    const t = title, row = titleList()[t.sel], id = row && row[0];
    if (id === "play" || id === "settings") { t.want = id; return true }
    if (id === "quit") { t.view = "ask"; t.sel = 0 }
    else if (id === "stay") { t.view = "menu"; t.sel = 2 }
    else if (id === "leave") {
      quit();
      setTimeout(() => { if (t.T && t.T.on) { t.view = "bye"; titleDraw() } }, 600);
      return false;
    }
    titleDraw();
    return false;
  }
  function titleCancel() {
    if (title.view !== "ask") return;
    title.view = "menu"; title.sel = 2;
    titleDraw();
  }
  function titlePad(k) {
    const t = title;
    if (!t.box || titleBye()) return false;
    if (k === 12) titleMove(-1);
    else if (k === 13) titleMove(1);
    else if (k === 0) return titlePick();
    else if (k === 1) titleCancel();
    else if (k === 9 && t.view === "menu") { t.want = "play"; return true }
    return false;
  }
  function titleKey(key) {
    const t = title;
    if (!t.box || titleBye()) return false;
    if (key === "ArrowUp" || key === "w") titleMove(-1);
    else if (key === "ArrowDown" || key === "s") titleMove(1);
    else if (key === "Enter" || key === " " || key === "Spacebar") return titlePick();
    else if (key === "Escape") titleCancel();
    return false;
  }
  /* a tap arrives as pointerup and then click; the second of the pair is dropped */
  function titleTap(ev) {
    const t = title, now = performance.now();
    if (!t.box) return false;
    if (ev.type === "click" && now - t.tapAt < 500) return false;
    if (t.view === "bye") { t.tapAt = now; titleBye(); return false }
    const row = ev.target && ev.target.closest ? ev.target.closest("[data-cv11]") : null;
    if (!row || !t.box.contains(row)) return false;
    t.tapAt = now;
    t.sel = Math.max(0, titleList().findIndex(r => r[0] === row.dataset.cv11));
    titleDraw();
    return titlePick();
  }

  /* The title a second time. Its element was only taken out of the page, and switched on again its own code
     blanks the pad for the game and closes it as before. Its polling stopped when it closed, though, and its key
     and pointer listeners take themselves off, so while it is up again those are done here. Where one of its
     own listeners is still on, it runs first and stops the event, and the ones below never see it. */
  function titleAgain() {
    const t = title, T = t.T;
    if (!T || !t.el || !t.box || T.on) return false;
    t.el.classList.remove("out");
    D.documentElement.appendChild(t.el);
    T.on = true;
    t.view = "menu"; t.want = "play"; t.sel = 1;
    titleDraw();
    again = titleDown();
    if (!t.raf) t.raf = requestAnimationFrame(titleFrame);
    return true;
  }
  function againKey(e) {
    const T = title.T;
    if (!again || !T || !T.on) {
      /* the key that closed it is still down: its release is not for the game */
      if (e.type === "keyup" && keysDown[e.code]) { delete keysDown[e.code]; e.stopImmediatePropagation(); e.preventDefault() }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key || "")) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.type === "keyup") delete keysDown[e.code];
    if (e.type !== "keydown") return;
    keysDown[e.code] = 1;
    if (!e.repeat && titleKey(e.key)) T.enter("key");
  }
  function againPointer(e) {
    const T = title.T;
    if (again && T && T.on) {
      e.stopImmediatePropagation();
      if (e.type === "click" || e.type === "contextmenu") e.preventDefault();
      if ((e.type === "pointerup" || e.type === "click") && titleTap(e)) { eatAt = performance.now(); T.enter("click") }
      return;
    }
    if (e.type === "click" && eatAt && performance.now() - eatAt < 600) { eatAt = 0; e.stopImmediatePropagation(); e.preventDefault() }
  }
  ["keydown", "keyup", "keypress"].forEach(n => W.addEventListener(n, againKey, true));
  ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click", "contextmenu"].forEach(n => W.addEventListener(n, againPointer, { capture: true, passive: false }));

  /* ---- who opened what ---- */

  const PAGES = { "Menú": "home", "Aventura": "adventure", "Personaje": "character", "Practicar": "practice", "Ajustes": "settings", "Idioma": "language", "Controles": "controls" };
  const VIDA_SETTINGS = "vida|Ajustes de Vida";
  const BACKS = '[data-hzr="back"],[data-back],.bk164,#bkb';
  const drawn = new WeakMap();
  let via = {}, show0 = null, drawnN = 0;

  /* the screen in the view, told apart by its shell and its heading */
  function sig() {
    const v = D.getElementById("view");
    if (!v || v.hidden) return "";
    const h = v.querySelector(":scope>#hzr");
    if (h) {
      if (h.querySelector('[data-hzr^="tab-"]')) return "casa|shop";
      const shell = /\b(alma|vida|casa)-shell\b/.exec(h.className), head = h.querySelector("h1");
      return (shell ? shell[1] : "hzr") + "|" + (h.getAttribute("aria-label") || (head ? head.textContent : "")).trim();
    }
    const pane = v.querySelector(":scope>#m164>.p164.on");
    if (pane) return "m164|" + pane.dataset.p;
    /* an older screen is known by the function that draws it; its heading is reworded after it is drawn */
    const fn = typeof screen === "function" ? screen : null;
    if (fn && !drawn.has(fn)) drawn.set(fn, ++drawnN);
    return v.firstElementChild ? "old|" + (fn ? drawn.get(fn) : "") : "";
  }
  function focusRow(key) { try { W.HZBarrioRebuild.focus(key) } catch (_) {} }
  function toAlma(page, row) {
    try {
      W.HZAlma.home();
      if (page && page !== "home") show0(page);
      if (row) {
        focusRow(row);
        /* coming from an older screen the pad router starts over on its next frame and takes the first row */
        setTimeout(() => { if (sig().indexOf("alma|") === 0) focusRow(row) }, 90);
      }
    } catch (_) { try { toWorld() } catch (e) {} }
  }

  /* a row of the pause menu was pressed: what it opened is noted once the row has done its work */
  function noteRow(page, row, tries) {
    const s = sig();
    if (!s || mode === "world") return;
    if (s.indexOf("alma|") === 0) { if (tries) setTimeout(() => noteRow(page, row, tries - 1), 150); return }
    via.alma = { page, row, sig: s };
  }
  function onClick(e) {
    const t = e.target && e.target.closest ? e.target : null;
    if (!t || !t.closest("#view")) return;
    const row = t.closest("#hzr.alma-shell [data-hzr]");
    if (row) {
      if (row.dataset.hzr === "back") return;
      const page = PAGES[row.closest("#hzr").getAttribute("aria-label")];
      if (page) setTimeout(() => noteRow(page, row.dataset.hzr, 2), 0);
      return;
    }
    const b = t.closest(BACKS);
    if (!b) return;
    const s = sig(), a = via.alma;
    if (a && a.sig === s) {
      e.preventDefault(); e.stopImmediatePropagation();
      via.alma = null;
      toAlma(a.page, a.row);
    } else if (b.classList.contains("bk164") && s.indexOf("m164|") === 0 && s !== "m164|top") {
      /* the older panes used to go back to the full menu, which no row leads to any more */
      e.preventDefault(); e.stopImmediatePropagation();
      toAlma("home");
    }
  }

  /* B on the settings opened from the title: what was under the title comes back, then the title itself */
  function toTitle() {
    const u = via.title;
    try { if (u.fn) openScreen(u.fn); else toWorld() } catch (_) {}
    via = {};
    titleAgain();
  }
  function onEnter() {
    again = null;
    if (title.want !== "settings") return;
    title.want = "play";
    try {
      const fn = mode !== "world" && typeof screen === "function" ? screen : null;
      W.HZAlma.home();
      show0("settings");
      via = { title: { fn } };
    } catch (_) {}
  }
  W.addEventListener("hz:title174d", onEnter);

  function back(page, show) {
    if (page === "quit") { show("settings"); focusRow("quit"); return true }
    if (via.vida && via.vida === page) {
      via.vida = null;
      try { W.HZVida.settings(); focusRow(page === "controls" ? "guide" : page); return true } catch (_) { return false }
    }
    if (page === "settings" && via.title) { toTitle(); return true }
    return false;
  }

  /* ---- quit ---- */

  function quit() {
    const inTitle = !!(title.T && title.T.on);
    try { if (!inTitle || title.had) save() } catch (_) {}
    try { if (D.fullscreenElement) D.exitFullscreen() } catch (_) {}
    try { W.close() } catch (_) {}
    if (!inTitle) setTimeout(() => { try { toast("Partida guardada. Ya puedes cerrar esta ventana.") } catch (_) {} }, 600);
  }

  /* ---- controller guide ---- */

  const SWAP = { A: "B", B: "A", X: "Y", Y: "X" };
  function glyph(k) {
    let c = null;
    try { c = st.vida.config } catch (_) {}
    if (c && ((c.swapAB && (k === "A" || k === "B")) || (c.swapXY && (k === "X" || k === "Y")))) return SWAP[k];
    return k;
  }
  function guide() {
    let en = true;
    try { en = W.HZBarrioRebuild.assist() !== "spanish" } catch (_) {}
    const free = cv("cv01");
    const part = (head, headEn, rows) => '<section><h3 lang="es">' + head + (en ? ' <small lang="en">' + headEn + "</small>" : "") + "</h3><dl>"
      + rows.filter(Boolean).map(r => "<dt><kbd>" + esc(glyph(r[0])) + "</kbd></dt><dd>" + esc(r[1]) + (en ? ' <small lang="en">' + esc(r[2]) + "</small>" : "") + "</dd>").join("") + "</dl></section>";
    const town = part("En el barrio", "In town", [
      free ? ["LS", "Caminar en ocho direcciones; a fondo, correr", "Walk eight ways; full tilt runs"] : ["LS", "Caminar", "Walk"],
      ["D-pad", free ? "Caminar en cuatro direcciones" : "Caminar y elegir", free ? "Walk four ways" : "Walk and select"],
      ["A", "Hablar y aceptar", "Talk and confirm"],
      ["B", "Volver; mantenido, correr", "Back; held, run"],
      ["X", "Ruta a tu encargo", "Route to your goal"],
      ["Y", "Inglés pequeño; en el mapa, Bitácora", "Small English; on the map, journal"],
      ["LB", "Escuchar otra vez", "Hear it again"],
      cv("cv04") && cv("cv03c") ? ["LT", "Frases de hoy", "Today's phrases"] : null,
      ["Menu", "Menú de pausa", "Pause menu"]
    ]);
    const fight = cv("cv02") ? part("En una pelea", "In a fight", [
      ["A", "Atacar", "Strike"],
      ["B", "Esquivar", "Dodge"],
      ["RB", "Defender", "Guard"],
      ["RT", "Concentrarse", "Focus"],
      ["LT", "Dialogar", "Talk it out"],
      ["Menu", "Salir de la pelea", "Leave the fight"]
    ]) : "";
    const cafe = cv("cv07") ? part("En el café", "In the café", [
      ["LS", "Apuntar", "Point"],
      ["A", "Poner en la bandeja", "Onto the tray"],
      ["RT", "Quitar lo último", "Take the last one back"],
      ["RB", "Servir", "Serve"]
    ]) : "";
    return '<div class="hzcv11-guide hz-nogl">' + town + (fight || cafe ? "<div>" + fight + cafe + "</div>" : "") + "</div>";
  }

  /* ---- start ---- */

  function boot() {
    if (show0 || !W.HZAlma) return;
    show0 = W.HZAlma.show;
    W.HZAlma.show = function (name) {
      if (sig() === VIDA_SETTINGS) via.vida = name;
      return show0.apply(this, arguments);
    };
    const world0 = toWorld;
    toWorld = function () { via = {}; return world0.apply(this, arguments) };
    D.addEventListener("click", onClick, true);
    /* a room is left through its own door, so whatever led to it is forgotten */
    const v = D.getElementById("view");
    if (v) new MutationObserver(() => { if (via.alma && v.querySelector(":scope>#hzr.casa-explore")) via.alma = null }).observe(v, { childList: true });
  }

  W.HZcv11 = { titleRows, titlePad, titleKey, titleTap, back, guide, quit, sig, boot };
})();
