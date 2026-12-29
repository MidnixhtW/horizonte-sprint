/* HZcv12: one English switch for the story, the chats, the shop and daily care.

   The switch is st.cv.en: true shows the small English, false hides it, absent means the player has left it alone.
   Left alone, the language setting decides: Bilingüe shows it, Inmersión hides it, and Contexto shows it for a
   sentence the first time it is met. Choosing another language setting puts the switch back to "left alone".
   Sentences met are kept as short hashes in st.cv.met, the oldest dropped after CAP.

   en()               the switch: true, false, or null when left alone
   set(on)            Y: stores the switch
   show(es, english)  the story draws the line es; answers the story's own english() for that line
   first()            the story's rule for Contexto: is the line on screen new to the player
   fresh()            the story moved on to another line or screen; the lines it leaves are now met
   casa(es, id)       shop and houses: does the text es of button id carry its English. With no text: is English
                      on this screen, which is what a chat or a recipe records as help
   flip()             Y in the shop and houses
   met(es)            true when the sentence has been met */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv12 || !W.HZcv) return;
  const CAP = 600, SAVE_MS = 700;
  /* footer buttons follow the rest of their screen and are not sentences */
  const CHROME = { back: 1, english: 1, listen: 1 };
  /* the options of daily care are the answer */
  const ANSWER = /^answer-/;

  let known = null, knownOf = null, saving = 0;
  /* story: the lines of the screen that is up, each with whether it was new when it came up */
  let cur = null, asking = null;
  /* shop and houses: sentences new in this visit, and whether the screen being built, and the last one, show English */
  const live = new Set();
  let any = false, lastAny = false, closed = true;

  const S = () => W.HZcv.S();
  function mode() {
    try { const m = W.HZBarrioRebuild.assist(); return m === "full" || m === "spanish" ? m : "context" } catch (_) { return "context" }
  }
  function tapers() {
    try { return st.vida.config.adaptive !== false } catch (_) { return true }
  }
  function keep() {
    if (saving) return;
    saving = setTimeout(() => { saving = 0; try { save() } catch (_) {} }, SAVE_MS);
  }
  function mirror(on) {
    try { if (st.casa && typeof st.casa === "object") st.casa.help = !!on } catch (_) {}
  }

  function en() {
    const c = S();
    if (typeof c.en !== "boolean") {
      /* a save that had the shop's English switched on before this switch existed */
      let old = false;
      try { old = st.casa.help === true } catch (_) {}
      if (!old) return null;
      c.en = true; c.enM = mode();
      return true;
    }
    if (c.enM !== mode()) { delete c.en; delete c.enM; mirror(false); keep(); return null }
    return c.en;
  }
  function set(on) {
    const c = S();
    c.en = !!on; c.enM = mode();
    mirror(c.en);
    keep();
  }

  function hash(es) {
    const t = String(es == null ? "" : es).toLowerCase().replace(/\d+/g, "#").replace(/[^\p{L}#]+/gu, " ").trim();
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) }
    return (h >>> 0).toString(36);
  }
  function list() {
    const c = S();
    if (!Array.isArray(c.met)) c.met = [];
    if (knownOf !== c.met || known.size !== c.met.length) { knownOf = c.met; known = new Set(c.met) }
    return c.met;
  }
  function has(h) { list(); return known.has(h) }
  function mark(h) {
    const a = list();
    if (known.has(h)) return;
    a.push(h); known.add(h);
    if (a.length > CAP) for (const old of a.splice(0, a.length - CAP)) known.delete(old);
    keep();
  }

  /* ---- story ---- */

  function show(es, english) {
    const h = hash(es);
    if (!cur) cur = { main: h, was: {} };
    if (!(h in cur.was)) cur.was[h] = !has(h);
    asking = h;
    try { return !!english() } finally { asking = null }
  }
  /* asked with no line named (the reply buttons, the record of an answer): the first line of the screen answers */
  function first() {
    return !!cur && cur.was[asking !== null ? asking : cur.main] === true;
  }
  /* a line counts as met once the story has moved on from it. Until then it keeps its English, also after a
     reload, so an answer cannot be given bare to a line that was read with its English a moment ago. */
  function fresh() {
    if (cur) for (const h in cur.was) mark(h);
    cur = null; asking = null;
  }

  /* ---- shop and houses ---- */

  /* a screen is built text by text and ends with its footer; the footer's own Y button closes it */
  function begin() {
    if (!closed) return;
    closed = false; any = false;
    const up = D.getElementById("hzr");
    if (!(up && up.classList.contains("casa-panel") && up.getClientRects().length)) live.clear();
  }
  function auto() {
    const m = mode();
    return m === "full" ? true : m === "spanish" || !tapers() ? false : null;
  }
  function casa(es, id) {
    const sw = en(), fixed = sw !== null ? sw : auto();
    if (es == null) return fixed !== null ? fixed : closed ? lastAny : any;
    if (id && CHROME[id]) {
      const r = fixed !== null ? fixed : closed ? lastAny : any;
      if (id === "english" && !closed) { lastAny = r || any; closed = true }
      return r;
    }
    begin();
    if (id && ANSWER.test(id)) return false;
    const h = hash(es), was = has(h);
    mark(h);
    let r = fixed;
    if (r === null) { if (!was) live.add(h); r = live.has(h) }
    if (r) any = true;
    return r;
  }
  function flip() {
    set(!casa());
  }

  W.HZcv12 = { en, set, show, first, fresh, casa, flip, met: es => has(hash(es)) };
})();
