/* HZcv: what the cv builds share. It loads in <head> and touches nothing in the game until it is called.

   S()                        st.cv, made as {v:1} on first use
   K                          every tunable number, in one table
   rumble(ms, strong, weak)   pad rumble scaled by S().rum (0 off, 1 normal, 2 strong). Silent unless the pad was the
                              last input. Never throws. Answers true when the pad was asked to rumble.
   fb(tier, opts)             feedback for tier "s", "m" or "l": rumble, and from opts: el (punched), dir ([x,y] of
                              the punch), flash (true or a colour), num (popped at opts.at, an element, or at x,y),
                              color, stop (true for the tier's hit-stop, or ms; never over K.stopMax). Answers the
                              hit-stop in ms. With S().fx===0 or reduced motion only the number is shown.
   frozen() / after(fn)       true during a hit-stop / run fn when it is over
   bar(slot, html)            writes one slot of the map bar: "goal", "clue", "prompt" or "extra". An empty value
                              clears it. bar(slot) reads it back. While "goal" is empty the game's own goal text shows.
   keys(page, {pad, dir, on}) registers a page. pad(i) and dir(d) answer true when they used the input. The page is
                              live while on() is true, or after keys.show(page, el) for as long as el is in the page.
   keys.pad(i) / keys.dir(d)  called by the pad router; true when the live page used it. A press that arrives
                              during a hit-stop is kept and delivered when it ends, but only to the page it was made
                              on. One press is kept and the last one wins. Directions during a hit-stop are dropped.
   keys.page()                name of the live page, or ""
   on(name, fn) / emit(name, data)   event bus: pause, resume, day, door, fightEnd. on answers the function that
                              removes the listener. "day" is sent from here when the story day changes.
   has(id)                    true when that build is in the page
   pad()                      true when the pad was the last input
   voiced(text) / say(text)   is there a recorded clip / play it. say answers false when there is none, so the
                              text stands alone. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv) return;

  const K = {
    /* stick */
    dzIn: .24, dzOut: .18, dzMin: .12, dzMax: .35, sectorHold: 12, runOn: .9, runOff: .8,
    /* rumble: scale for S().rum 0, 1, 2 and the level used when none is stored */
    rum: [0, 1, 1.5], rumDef: 1,
    /* feedback tiers: rumble, punch in px, hit-stop in ms, flash strength */
    fb: {
      s: { ms: 25, strong: 0, weak: .35, px: 3, stop: 0, flash: .14 },
      m: { ms: 50, strong: .3, weak: .5, px: 6, stop: 60, flash: .2 },
      l: { ms: 120, strong: .8, weak: .5, px: 10, stop: 110, flash: .3 }
    },
    stopMax: 150,
    /* frame pacing: known frame limits in ms and how a window of frames is judged */
    caps: [11.1, 16.7, 22.2, 25, 33.3], capFit: .93,
    slowWork: .6, slowGap: 1.15, slowSpikes: .08, spikeAt: 1.8, slowWindows: 2,
    goodWork: .35, goodGap: .08, goodSpikes: .02, goodWindows: 6, bootTier: 1,
    /* pause, wake and sound */
    pausedFps: 4, wakeGap: 2000, duck: .35, duckBack: 700,
    /* text size given to a new save */
    textSize: 0
  };

  const SLOTS = ["goal", "clue", "prompt", "extra"];
  const subsCv = {}, pagesCv = {}, slotsCv = { goal: "", clue: "", prompt: "", extra: "" };
  const looseCv = { v: 1 };
  let stopEndCv = 0, shownCv = null, keptCv = null, barElCv = null, barHCv = -1, dayCv = null, marksCv = null;

  function stateCv() {
    try { if (!st.cv || typeof st.cv !== "object") st.cv = { v: 1 }; return st.cv } catch (_) { return looseCv }
  }
  function padCv() { try { return D.body.dataset.input === "pad" } catch (_) { return false } }
  function calmCv() {
    if (stateCv().fx === 0) return true;
    try { return W.matchMedia("(prefers-reduced-motion: reduce)").matches } catch (_) { return false }
  }

  function rumbleCv(ms, strong, weak) {
    try {
      const lv = stateCv().rum, k = K.rum[lv === 0 || lv === 1 || lv === 2 ? lv : K.rumDef] || 0;
      if (!k || !padCv()) return false;
      const a = W.HZpadM && W.HZpadM.vibrationActuator;
      if (!a || typeof a.playEffect !== "function") return false;
      const one = v => Math.max(0, Math.min(1, (+v || 0) * k));
      const p = a.playEffect("dual-rumble", { startDelay: 0, duration: Math.max(1, Math.round(+ms || 0)), strongMagnitude: one(strong), weakMagnitude: one(weak) });
      if (p && p.catch) p.catch(() => {});
      return true;
    } catch (_) { return false }
  }

  /* feedback layers never take the pointer, so nothing under them stops answering */
  function layerCv(css) {
    const e = D.createElement("div");
    e.className = "hzcv-fx";
    e.setAttribute("aria-hidden", "true");
    e.style.cssText = "position:fixed;pointer-events:none;z-index:2147483000;" + css;
    D.body.appendChild(e);
    return e;
  }
  function popCv(o, still) {
    let x = o.x, y = o.y;
    if (o.at && o.at.getBoundingClientRect) { const r = o.at.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height * .3 }
    if (!(x >= 0) || !(y >= 0)) { x = innerWidth / 2; y = innerHeight * .4 }
    const e = layerCv("left:" + Math.round(x) + "px;top:" + Math.round(y) + "px;transform:translate(-50%,-50%);font:700 26px/1 'Chakra Petch',system-ui,sans-serif;color:" + (o.color || "#ffe08a") + ";text-shadow:0 2px 0 #000,0 0 6px rgba(0,0,0,.8);white-space:nowrap");
    e.textContent = String(o.num);
    if (still || !e.animate) { setTimeout(() => e.remove(), 700); return }
    e.animate([{ transform: "translate(-50%,-30%) scale(.7)", opacity: 0 }, { transform: "translate(-50%,-70%) scale(1.15)", opacity: 1, offset: .2 }, { transform: "translate(-50%,-190%) scale(1)", opacity: 0 }], { duration: 650, easing: "ease-out" }).onfinish = () => e.remove();
  }
  function flashCv(color, a) {
    const e = layerCv("inset:0;background:" + color + ";opacity:" + a);
    if (!e.animate) { setTimeout(() => e.remove(), 90); return }
    e.animate([{ opacity: a }, { opacity: 0 }], { duration: 130, easing: "ease-out" }).onfinish = () => e.remove();
  }
  function punchCv(el, px, dir) {
    if (!el || !el.animate) return;
    const d = dir || [0, -1];
    el.animate([{ transform: "translate(" + d[0] * px + "px," + d[1] * px + "px) scale(1.03)" }, { transform: "none" }], { duration: 150, easing: "cubic-bezier(.2,.9,.3,1)" });
  }
  function fbCv(tier, opts) {
    const t = K.fb[tier] || K.fb.s, o = opts || {};
    try {
      rumbleCv(t.ms, t.strong, t.weak);
      const still = calmCv();
      if (o.num != null && o.num !== "") popCv(o, still);
      if (still) return 0;
      if (o.el) punchCv(o.el, t.px, o.dir);
      if (o.flash) flashCv(o.flash === true ? "#fff" : o.flash, t.flash);
      const stop = Math.max(0, Math.min(K.stopMax, o.stop === true ? t.stop : +o.stop || 0));
      if (stop) {
        stopEndCv = Math.max(stopEndCv, performance.now() + stop);
        setTimeout(flushCv, stop + 1);
      }
      return stop;
    } catch (_) { return 0 }
  }
  function frozenCv() { return performance.now() < stopEndCv }
  function afterCv(fn) { setTimeout(fn, Math.max(0, stopEndCv - performance.now())) }

  function onCv(name, fn) {
    (subsCv[name] = subsCv[name] || []).push(fn);
    return () => { const a = subsCv[name] || [], i = a.indexOf(fn); if (i >= 0) a.splice(i, 1) };
  }
  function emitCv(name, data) {
    for (const fn of (subsCv[name] || []).slice()) { try { fn(data) } catch (e) { console.warn("HZcv " + name, e) } }
  }

  function livePageCv() {
    for (const page in pagesCv) {
      const h = pagesCv[page];
      try {
        if (typeof h.on === "function") { if (h.on()) return page; continue }
        if (shownCv && shownCv.page === page && (!shownCv.el || shownCv.el.isConnected)) return page;
      } catch (_) {}
    }
    return "";
  }
  function sendCv(kind, v) {
    const page = livePageCv(), h = page && pagesCv[page];
    if (!h || typeof h[kind] !== "function") return false;
    try { return h[kind](v) === true } catch (e) { console.warn("HZcv keys " + page, e); return false }
  }
  function flushCv() {
    if (frozenCv() || keptCv === null) return;
    const k = keptCv; keptCv = null;
    if (k.page === livePageCv()) sendCv("pad", k.i);
  }
  function keysCv(page, handlers) {
    if (handlers === undefined) return pagesCv[page] || null;
    if (handlers === null) delete pagesCv[page]; else pagesCv[page] = handlers;
    return handlers;
  }
  keysCv.show = (page, el) => { shownCv = page ? { page, el: el || null } : null };
  keysCv.page = livePageCv;
  keysCv.pad = i => {
    const page = livePageCv();
    if (!page) return false;
    if (frozenCv()) { keptCv = { page, i }; return true }
    return sendCv("pad", i);
  };
  keysCv.dir = d => {
    if (!livePageCv()) return false;
    if (frozenCv()) return true;
    return sendCv("dir", d);
  };

  function hudCv() { return D.querySelector("#world .hud") }
  function barSyncCv() {
    const hud = hudCv();
    if (!hud) return false;
    if (!barElCv) {
      barElCv = D.createElement("div");
      barElCv.id = "hzcvBar";
      barElCv.className = "hz-nogl";
      for (const s of SLOTS) { const e = D.createElement("span"); e.dataset.slot = s; barElCv.appendChild(e) }
    }
    if (barElCv.parentNode !== hud) hud.appendChild(barElCv);
    let any = false;
    for (const e of barElCv.children) {
      const v = slotsCv[e.dataset.slot] || "";
      if (e.innerHTML !== v) e.innerHTML = v;
      if (v) any = true;
    }
    barElCv.hidden = !any;
    hud.classList.toggle("hzcv-goal", !!slotsCv.goal);
    /* the map canvas is sized from where the stage starts, so it is fitted again when the bar changes height */
    const h = any ? barElCv.offsetHeight : 0;
    if (h !== barHCv) {
      barHCv = h;
      try { if (typeof mode !== "undefined" && mode === "world" && typeof sizeCanvas === "function") { W.HZszK = null; sizeCanvas() } } catch (_) {}
    }
    return true;
  }
  function barCv(slot, html) {
    if (SLOTS.indexOf(slot) < 0) return html === undefined ? "" : false;
    if (html === undefined) return slotsCv[slot];
    slotsCv[slot] = html == null || html === false ? "" : String(html);
    barSyncCv();
    return true;
  }

  function hasCv(id) {
    if (!marksCv || D.readyState === "loading") {
      marksCv = {};
      for (const m of D.querySelectorAll('meta[content="applied"]')) marksCv[m.getAttribute("name")] = true;
    }
    return marksCv[id] === true;
  }

  function voicedCv(text) { try { return !!(W.HZvoiced && W.HZvoiced(text)) } catch (_) { return false } }
  function sayCv(text) { try { return voicedCv(text) && !!(W.HZplayLine && W.HZplayLine(text)) } catch (_) { return false } }

  function dayCheckCv() {
    let d = null;
    try { d = st.vida && st.vida.day } catch (_) { return }
    if (typeof d !== "number") return;
    if (dayCv !== null && d !== dayCv) emitCv("day", d);
    dayCv = d;
  }
  /* the game redraws its top strip through updHud; the bar and the day are checked on the same beat */
  function hookCv() {
    try {
      if (typeof updHud !== "function" || updHud.hzcv) return;
      const was = updHud;
      updHud = function () {
        const r = was.apply(this, arguments);
        try { if (barElCv || slotsCv.goal || slotsCv.clue || slotsCv.prompt || slotsCv.extra) barSyncCv(); dayCheckCv() } catch (_) {}
        return r;
      };
      updHud.hzcv = true;
      dayCheckCv();
    } catch (_) {}
  }
  if (D.readyState === "complete") hookCv(); else W.addEventListener("load", hookCv);

  W.HZcv = { S: stateCv, K, rumble: rumbleCv, fb: fbCv, frozen: frozenCv, after: afterCv, calm: calmCv, bar: barCv, keys: keysCv, on: onCv, emit: emitCv, has: hasCv, pad: padCv, voiced: voicedCv, say: sayCv };
})();
