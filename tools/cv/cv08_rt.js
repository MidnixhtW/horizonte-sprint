/* HZcv08: pause, sleep and wake, sound under voices, frame pacing. Loads in <head>, before the game.

   pause(why) / resume(why)   the game stops and comes back. Reasons: "hidden", "sleep", "lock", "blur", "freeze".
                              It is paused while any reason stands; resume() with no reason clears all but a hidden page.
   paused() / still()         paused now / paused or inside the half second after coming back
                              While paused the game sees the pad at rest. A pad button or a key brings it
                              back, and that press is not passed on to the game.
   gap(ms)                    a hole in the frames; over K.wakeGap it is treated as a wake from sleep
   sample()                   notes the work of the last frame beside the gap the governor just stored
   slow(gaps) / good(gaps)    the governor's two questions about a window of sorted frame gaps
   bootTier(t)                the tier a saved tier t starts at
   amb(el)                    the town ambience element, so it can dip under voices and stop with the game
   work()                     ms spent inside frame callbacks in the last frame
   gov, bar                   set by the page: the governor's own record, and the game's "Activar sonido" button
   state()                    a snapshot for the Deck check and the tests

   Every frame loop of the game asks for its next frame through one queue here. That is where the work of a frame
   is timed, and where the loops drop to K.pausedFps while the game is paused. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv08 || !W.HZcv) return;
  const K = W.HZcv.K;
  const stats = { pauses: 0, resumes: 0, wakes: 0, soundLost: 0, held: 0, warmed: 0 };
  const why = new Set();
  let paused = false, settleUntil = 0, lastWake = 0, lastUp = 0, padWatch = 0;

  /* ---- frames ---- */
  const raf0 = W.requestAnimationFrame.bind(W), caf0 = W.cancelAnimationFrame.bind(W);
  const FIRST_ID = 1e9;
  let queue = [], running = null, nextId = FIRST_ID, armed = false, slowTimer = 0, work = 0, frames = 0;

  function report(e) {
    if (typeof W.reportError === "function") W.reportError(e); else setTimeout(() => { throw e });
  }
  function frame(t) {
    armed = false;
    const run = running = queue;
    queue = [];
    const a = performance.now();
    for (let i = 1; i < run.length; i += 2) {
      const cb = run[i];
      if (cb) try { cb(t) } catch (e) { report(e) }
    }
    running = null;
    work = performance.now() - a;
    frames++;
  }
  function arm() {
    armed = true;
    if (paused) slowTimer = setTimeout(() => { slowTimer = 0; raf0(frame) }, 1000 / K.pausedFps);
    else raf0(frame);
  }
  W.requestAnimationFrame = function (cb) {
    if (typeof cb !== "function") return raf0(cb);
    const id = nextId++;
    queue.push(id, cb);
    if (!armed) arm();
    return id;
  };
  W.cancelAnimationFrame = function (id) {
    if (!(id >= FIRST_ID)) return caf0(id);
    for (const list of [queue, running]) {
      const i = list ? list.indexOf(id) : -1;
      if (i >= 0) list[i + 1] = null;
    }
  };

  /* ---- the pad ---- */
  /* A paused game sees the pad at rest, so nothing moves or is chosen under a pause. The press that brings the
     game back is not passed on either: the buttons read as up until every one of them is. A stick that is still
     held when the game comes back is seen again, so the hero walks on. */
  const NAV = W.navigator, pads0 = NAV.getGamepads ? NAV.getGamepads.bind(NAV) : null;
  const UP = Object.freeze({ pressed: false, touched: false, value: 0 });
  let wakePress = false, barWatch = 0;

  function atRest(p, sticks) {
    return p && {
      id: p.id, index: p.index, connected: p.connected, mapping: p.mapping, timestamp: p.timestamp,
      axes: sticks ? p.axes : Array.from(p.axes || [], () => 0), buttons: Array.from(p.buttons || [], () => UP),
      vibrationActuator: p.vibrationActuator, hapticActuators: p.hapticActuators
    };
  }

  function padDown() {
    try {
      for (const p of pads0 ? pads0() : []) if (p && p.buttons.some(b => b.pressed)) return true;
    } catch (_) {}
    return false;
  }
  if (pads0) NAV.getGamepads = function () {
    if (wakePress && !paused && !padDown()) wakePress = false;
    const pads = pads0();
    return paused || wakePress ? Array.from(pads || [], p => atRest(p, !paused)) : pads;
  };
  /* The game's sound button answers to a pointer only. On the pad any button presses it. */
  function barBeat() {
    const b = D.getElementById("sound64");
    if (!b) { clearInterval(barWatch); barWatch = 0; return }
    if (!paused && !wakePress && padDown()) { wakePress = true; b.click() }
  }

  /* ---- the governor, judged by work ---- */
  let works = [], verdict = null;

  function sample() {
    works.push(work);
    if (works.length > 120) works.shift();
  }
  /* the frame limit this window ran under: a stored one, else the smallest known limit that fits the fastest gaps */
  function capOf(gaps) {
    const own = +W.HZcv.S().cap;
    if (own > 0) return own;
    const fast = gaps[Math.floor(gaps.length * .1)];
    for (const c of K.caps) if (c >= fast * K.capFit) return c;
    return K.caps[K.caps.length - 1];
  }
  function judge(gaps) {
    const cap = capOf(gaps);
    let sum = 0, spikes = 0, w = 0;
    for (const d of gaps) { sum += d; if (d > cap * K.spikeAt) spikes++ }
    for (const x of works) w += x;
    const avg = sum / gaps.length, avgWork = works.length ? w / works.length : 0, share = spikes / gaps.length;
    works = [];
    verdict = {
      gaps, cap, avg, work: avgWork, spikes: share,
      slow: avgWork > cap * K.slowWork || avg > cap * K.slowGap || share > K.slowSpikes,
      good: avgWork < cap * K.goodWork && avg <= cap * (1 + K.goodGap) && share < K.goodSpikes
    };
    return verdict;
  }
  function slow(gaps) { return judge(gaps).slow }
  function good(gaps) { return (verdict && verdict.gaps === gaps ? verdict : judge(gaps)).good }

  /* A tier 3 stored before this release came from a frame limit read as a slow machine, so it is dropped once. */
  function bootTier(t) {
    t = +t || 0;
    const s = W.HZcv.S();
    if (!s.govFix) { s.govFix = 1; if (t >= 3) t = 0 }
    return Math.max(0, Math.min(K.bootTier, t));
  }

  /* ---- sound ---- */
  const MEDIA = W.HTMLMediaElement && W.HTMLMediaElement.prototype;
  const VOL = MEDIA && Object.getOwnPropertyDescriptor(MEDIA, "volume");
  const live = new Set(), later = new Set(), known = new WeakSet();
  let amb = null, ambWant = .32, duckK = 1, fadeK = 1, duckTimer = 0, fadeTimer = 0;
  let play1 = null, pause1 = null, resume1 = null;

  function mix() {
    if (!amb || !VOL) return;
    try { VOL.set.call(amb, Math.max(0, Math.min(1, ambWant * duckK * fadeK))) } catch (_) {}
  }
  /* The game sets the ambience volume every two seconds; what it sets is kept as the level to dip from. */
  function setAmb(el) {
    if (!el || el === amb || !VOL) return;
    amb = el;
    live.delete(el);
    ambWant = VOL.get.call(el);
    Object.defineProperty(el, "volume", { configurable: true, get: () => ambWant, set: v => { ambWant = +v || 0; mix() } });
    mix();
  }
  function duckTo(target, ms) {
    clearInterval(duckTimer);
    const from = duckK, t0 = performance.now();
    if (from === target) return;
    duckTimer = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      duckK = from + (target - from) * k;
      mix();
      if (k >= 1) clearInterval(duckTimer);
    }, 40);
  }
  function voices() {
    let n = 0;
    for (const el of live) if (el !== amb && !el.paused && !el.ended) n++; else if (el !== amb) live.delete(el);
    return n;
  }
  function duckSync() {
    if (voices()) duckTo(K.duck, 120); else duckTo(1, Math.max(120, K.duckBack - 300));
  }
  function track(el) {
    if (known.has(el)) return;
    known.add(el);
    for (const ev of ["pause", "ended", "emptied", "error"]) el.addEventListener(ev, () => { if (live.delete(el)) duckSync() });
  }
  function context() {
    try { return typeof actx !== "undefined" && actx ? actx : null } catch (_) { return null }
  }
  function suspendContext(c) {
    const AC = W.AudioContext || W.webkitAudioContext;
    try { return Promise.resolve((W.HZsus64 || AC.prototype.suspend).call(c)).catch(() => {}) } catch (_) { return Promise.resolve() }
  }
  function resumeContext(c) {
    try { return Promise.resolve((resume1 || c.resume).call(c)).catch(() => {}) } catch (_) { return Promise.resolve() }
  }
  function soundOff() {
    for (const el of live) if (!el.paused && !el.ended) { later.add(el); if (el !== amb) try { pause1.call(el) } catch (_) {} }
    clearInterval(fadeTimer);
    const t0 = performance.now();
    fadeTimer = setInterval(() => {
      fadeK = Math.max(0, 1 - (performance.now() - t0) / 180);
      mix();
      if (fadeK > 0) return;
      clearInterval(fadeTimer);
      try { if (amb) pause1.call(amb) } catch (_) {}
    }, 30);
    const c = context();
    if (c && c.state === "running") suspendContext(c);
  }
  function soundLost() {
    stats.soundLost++;
    try { const s = W.HZcv.S(); s.soundLost = (+s.soundLost || 0) + 1 } catch (_) {}
    try { if (api.bar) api.bar() } catch (_) {}
  }
  /* cycle: the context is put down and brought up again, which restarts an output that died during a sleep */
  function soundOn(cycle) {
    clearInterval(fadeTimer);
    fadeK = 1;
    mix();
    for (const el of later) {
      try { live.add(el); track(el); const p = play1.call(el); if (p && p.catch) p.catch(() => { live.delete(el); duckSync() }) } catch (_) {}
    }
    later.clear();
    duckSync();
    const c = context();
    let on = false;
    try { on = !!st.sound } catch (_) {}
    if (!c || !on || c.state === "closed") return;
    const t0 = c.currentTime;
    (cycle && c.state === "running" ? suspendContext(c) : Promise.resolve()).then(() => resumeContext(c));
    /* An output that is only slow to start is asked once more before it is called lost. */
    const dead = () => !paused && !D.hidden && (c.state !== "running" || c.currentTime === t0);
    setTimeout(() => {
      if (!dead()) return;
      resumeContext(c);
      setTimeout(() => { if (dead()) soundLost() }, 900);
    }, 600);
  }

  /* ---- pause and wake ---- */
  function letGo() {
    try { held = null; autoWalk = false } catch (_) {}
  }
  function pause(reason) {
    why.add(reason || "sleep");
    if (paused) return;
    paused = true;
    stats.pauses++;
    padWatch = setInterval(padWake, 50);
    letGo();
    W.HZcv.emit("pause", reason || "sleep");
    try { save() } catch (_) {}
    soundOff();
  }
  function back(reason) {
    paused = false;
    clearInterval(padWatch);
    stats.resumes++;
    lastUp = Date.now();
    settleUntil = performance.now() + 500;
    works = [];
    if (api.gov) api.gov.frames = [];
    if (slowTimer) { clearTimeout(slowTimer); slowTimer = 0; raf0(frame) }
    letGo();
    soundOn(false);
    W.HZcv.emit("resume", reason || "");
  }
  function resume(reason) {
    if (reason) why.delete(reason);
    else { why.clear(); if (D.hidden) why.add("hidden") }
    if (paused && !why.size) back(reason);
  }
  /* The machine slept or the page was frozen, whether or not anything said so first. Two signs of the same
     wake (a host message and the hole in the frames) bring the game back once. */
  function wake() {
    const now = Date.now();
    if (now - lastWake > 1500) stats.wakes++;
    lastWake = now;
    why.delete("sleep"); why.delete("freeze");
    if (paused) { if (!why.size) back("gap"); return }
    if (now - lastUp < 1500) return;
    lastUp = now;
    settleUntil = performance.now() + 500;
    letGo();
    soundOn(true);
    W.HZcv.emit("resume", "gap");
  }
  function gap(ms) {
    works = [];
    if (ms > K.wakeGap) wake();
  }
  function still() { return paused || performance.now() < settleUntil }

  function host(type) {
    if (type === "suspend") pause("sleep");
    else if (type === "lock") pause("lock");
    else if (type === "blur") pause("blur");
    else if (type === "resume") wake();
    else if (type === "unlock") resume("lock");
    else if (type === "focus") resume("blur");
  }
  /* Input that reaches the game means the player is here, whatever was said last. The one exception is a pad
     press while the window is behind something else: that press belongs to whatever is in front. */
  function here() {
    if (!paused || D.hidden) return false;
    resume();
    return !paused;
  }
  function padWake() {
    if (!paused || !padDown() || (why.has("blur") && !D.hasFocus())) return;
    if (here()) wakePress = true;
  }
  W.addEventListener("keydown", e => {
    if (here()) { e.stopImmediatePropagation(); e.preventDefault() }
  }, true);

  /* ---- effects ---- */
  /* "Efectos: Suaves" answers every older reduced-motion test in the page, so the older fights go soft as well. */
  function soft() {
    try { return typeof st !== "undefined" && !!st.cv && st.cv.fx === 0 } catch (_) { return false }
  }
  const media0 = W.matchMedia && W.matchMedia.bind(W);
  if (media0) W.matchMedia = function (q) {
    const real = media0(q);
    if (!/prefers-reduced-motion\s*:\s*reduce/.test(String(q))) return real;
    return new Proxy(real, {
      get(target, key) {
        if (key === "matches") return target.matches || soft();
        const v = target[key];
        return typeof v === "function" ? v.bind(target) : v;
      },
      set(target, key, v) { target[key] = v; return true }
    });
  };

  /* ---- shop pictures ---- */
  /* The first shop visit used to stall: five large pictures were decoded and every outfit was recoloured in one
     go. Both are done ahead, one piece a second, while the hero stands on the map. */
  let warmList = null, warming = false, idleFor = 0, lastSpot = "";
  function warmSteps() {
    const steps = [], art = W.HZArteAssets || {}, cat = (W.HZShopCore && W.HZShopCore.CAT) || {};
    for (const key in art) if (/^shop/.test(key)) steps.push(() => {
      const z = W.HZArte.debug.get(key, Object.keys(art[key].rects || {})[0]);
      return z && z.im.decode ? z.im.decode() : null;
    });
    for (const id in cat) if (cat[id] && cat[id].cat === "fits") steps.push(() => {
      const c = D.createElement("canvas");
      c.width = 154; c.height = 116;
      W.HZArte.shopPreview(c, id);
    });
    return steps;
  }
  function idleBeat() {
    let spot = "";
    try {
      if (mode === "world" && !dlgOpen && !held && !autoWalk && !paused && !D.getElementById("hzr")) spot = P.x + "," + P.y;
    } catch (_) {}
    idleFor = spot && spot === lastSpot ? idleFor + 1 : 0;
    lastSpot = spot;
    D.body.classList.toggle("hzcv08-calm", soft());
    if (idleFor < 4 || warming || !W.HZArte || (warmList && !warmList.length)) return;
    if (!warmList) warmList = warmSteps();
    const step = warmList.shift();
    if (!step) return;
    warming = true;
    const done = () => { warming = false; stats.warmed++ };
    try { Promise.resolve(step()).then(done, done) } catch (_) { done() }
  }

  function setup() {
    if (MEDIA && !play1) {
      play1 = MEDIA.play;
      MEDIA.play = function () {
        const el = this;
        if (paused) { later.add(el); stats.held++; return Promise.resolve() }
        track(el);
        live.add(el);
        const p = play1.apply(el, arguments);
        if (el !== amb) {
          duckSync();
          if (p && p.catch) p.catch(() => { if (live.delete(el)) duckSync() });
        }
        return p;
      };
    }
    /* a sound the game stops during a pause is not one to start again afterwards */
    if (MEDIA && !pause1) {
      pause1 = MEDIA.pause;
      MEDIA.pause = function () {
        if (paused) later.delete(this);
        return pause1.apply(this, arguments);
      };
    }
    const AC = W.AudioContext || W.webkitAudioContext;
    if (AC && !resume1) {
      resume1 = AC.prototype.resume;
      AC.prototype.resume = function () { return paused ? Promise.resolve() : resume1.apply(this, arguments) };
    }

    /* a line with no recording stays silent; whoever waits for its end still hears of it */
    const dev = W.speechSynthesis;
    const mute = u => { setTimeout(() => { try { u.dispatchEvent(new Event("end")) } catch (_) {} }, 0) };
    try { if (dev) { dev.cancel(); dev.speak = mute } } catch (_) {}

    D.addEventListener("visibilitychange", () => { if (D.hidden) pause("hidden"); else resume("hidden") });
    D.addEventListener("freeze", () => pause("freeze"));
    D.addEventListener("resume", () => resume("freeze"));
    W.addEventListener("hz:host", e => host(e.detail && e.detail.type));
    if (W.HZhost) {
      W.addEventListener("blur", () => pause("blur"));
      W.addEventListener("focus", () => resume("blur"));
    }
    W.addEventListener("pointerdown", here, { capture: true, passive: true });
    D.addEventListener("dragstart", e => e.preventDefault());

    let beat = Date.now(), n = 0;
    setInterval(() => {
      const now = Date.now(), d = now - beat;
      beat = now;
      if (d > K.wakeGap) wake();
      if (!barWatch && D.getElementById("sound64")) barWatch = setInterval(barBeat, 50);
      if (++n % 4 === 0) idleBeat();
    }, 250);
    if (D.hidden) pause("hidden");
  }
  const api = W.HZcv08 = {
    pause, resume, paused: () => paused, still, gap, sample, slow, good, bootTier, amb: setAmb, work: () => work,
    gov: null, bar: null,
    state() {
      const c = context(), g = api.gov;
      return {
        paused, why: [...why], frames, work,
        gov: g ? { tier: g.tier, sampled: g.frames.length, slow: g.slow, good: g.good, cool: g.cool } : null,
        window: verdict ? { cap: verdict.cap, avg: verdict.avg, work: verdict.work, spikes: verdict.spikes, slow: verdict.slow, good: verdict.good } : null,
        amb: amb ? { want: ambWant, real: VOL.get.call(amb), playing: !amb.paused } : null,
        duck: duckK, voices: voices(), context: c ? c.state : "", warmLeft: warmList ? warmList.length : -1, stats: Object.assign({}, stats)
      };
    }
  };

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", setup); else setup();
})();
