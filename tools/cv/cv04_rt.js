/* HZcv04: the first ten minutes, the X button and Repaso.
   hold()          true until the first story job is done; the day's greeting waits
   offer()         Emily offers the day's phrases, or nothing when they are done; false only with the story off
   onScreen()      X while a story screen is up, before that job: true, so no other route is set behind it
   going(o)        X on the map with a route: drops one that no longer leads to the goal o, keeps a walk going
   walk()          starts walking the route that was just set
   bar(o, when, day)   writes the goal, and the phrases prompt, into the map bar
   review()        Repaso: the campaign's due questions, else the story's, else a short check on the phrases met so
                   far, today's included; false when nothing was played
   oneJob(p, picks, spare, ph)   wrong options that do a different job from the answer p, two at most */
(function () {
  "use strict";
  const W = window, D = document;
  const OFFER = "Mi amor, te guardé unas frases para hoy. Cuando quieras, vamos.";
  const OFFER_EN = "Love, I saved you some phrases for today. Whenever you like, let's go.";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const shown = { goal: "", prompt: "" };
  let closedAt = -1e9;

  function story() {
    try { return W.HZVida && W.HZVida.enabled() ? W.HZVida.debug.S() : null } catch (_) { return null }
  }
  function phrasesLeft() {
    try { return W.HZcampana124.frases() } catch (_) { return false }
  }

  function hold() { const s = story(); return !!s && s.step < 2 }
  function offer() {
    if (!story()) return false;
    if (phrasesLeft()) dialog([{ who: "Emily", t: OFFER }]);
    return true;
  }
  function onScreen() { return mode !== "world" && hold() && !!D.querySelector("#view #hzr") }

  /* a campaign step can be finished from its page while the route to it still stands */
  function dropDone() {
    const n = st.nav;
    try { if (n && n.cp124 && W.HZcampana124.hecho(n.cpd, n.cp124)) clearNav() } catch (_) {}
  }

  function going(o) {
    dropDone();
    const n = st.nav;
    if (!n) return false;
    if (n.vidaEvent && o && n.npc !== o.npc && story().event) {
      /* the favour moved on to the next neighbour */
      setNav({ vida: true, npc: o.npc, vidaEvent: true }, o.subtitle);
      walk();
      return true;
    }
    if (n.vida && !(o && (n.vidaSpot ? n.vidaSpot === o.spot : n.npc === o.npc))) { clearNav(); return false }
    if (!autoWalk) return false;
    navRefresh();
    autoStep();
    return true;
  }
  function walk() {
    if (mode !== "world" || dlgOpen || !st.nav || !navPath || autoWalk) return;
    autoWalk = true;
    updHud();
    autoStep();
  }

  /* writes a slot only when its text changes, so a slot this build has nothing for is left alone */
  function slot(name, html) {
    if (!W.HZcv || shown[name] === html) return;
    shown[name] = html;
    W.HZcv.bar(name, html);
  }
  function bar(o, when, day) {
    dropDone();
    if (!W.HZcv) return;
    const n = st.nav;
    let title = "Encargos del barrio", sub = "Día " + day;
    if (n && !n.vida) { title = n.label || "Ruta"; sub = n.cp124 ? "La Campaña" : "Ruta marcada" }
    else if (o) { title = o.title; sub = o.subtitle }
    slot("goal", "<b>" + esc(title) + "</b> <small>" + esc(sub) + " · " + esc(when) + "</small>");
    /* only when the page it leads to has its full-screen form */
    slot("prompt", W.HZcv.has("cv03c") && !hold() && phrasesLeft() ? "<kbd>LT</kbd>Frases de hoy" : "");
  }

  function review() {
    try { if (W.HZcampana124.repaso()) return true } catch (_) {}
    const s = story();
    if (s && W.HZVida.debug.reviewItems().some(i => s.mem[i.id] && Number(s.mem[i.id].heard) > 0)) { W.HZVida.review(); return true }
    try { return W.HZcampana124.corto() } catch (_) { return false }
  }

  function oneJob(p, picks, spare, ph) {
    if (!p || !p.fn) return picks;
    const text = x => String(ph(x).es || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const out = [], said = new Set();
    for (const x of picks.concat(spare)) {
      if (out.length === 2) break;
      if (!ph(x) || ph(x).fn === p.fn || said.has(text(x))) continue;
      out.push(x); said.add(text(x));
    }
    return out;
  }

  W.HZcv04 = { hold, offer, onScreen, going, walk, bar, review, oneJob };

  /* the map bar belongs to the story; switched off, the game's own goal text comes back */
  const hud0 = updHud;
  updHud = function () {
    const r = hud0.apply(this, arguments);
    if (!story()) { slot("goal", ""); slot("prompt", "") }
    return r;
  };

  /* the game drew its top strip before this file was read; the listener runs after HZcv's own */
  const ready = () => { try { updHud() } catch (_) {} };
  if (D.readyState === "complete") ready(); else W.addEventListener("load", ready);

  const line0 = HZGL.line;
  HZGL.line = function (t) { return String(t == null ? "" : t).trim() === OFFER ? OFFER_EN : line0.apply(this, arguments) };

  /* The pad's X closes a dialog and, 120 ms later, clicks the route button. With a dialog open X only continues it,
     so that second click is dropped. Buttons 2 and 3: X and Y can be swapped in the settings. */
  const xDown = () => { const b = W.HZpadM && W.HZpadM.buttons; return !!b && [2, 3].some(i => b[i] && b[i].pressed) };
  const dlg = D.getElementById("dlg");
  new MutationObserver(() => { if (dlg.hidden && xDown()) closedAt = performance.now() }).observe(dlg, { attributes: true, attributeFilter: ["hidden"] });
  W.addEventListener("click", e => {
    if (e.isTrusted || performance.now() - closedAt > 220) return;
    if (e.target && e.target.closest && e.target.closest("#hudNext")) { e.preventDefault(); e.stopImmediatePropagation() }
  }, true);
})();
