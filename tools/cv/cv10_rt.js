/* HZcv10: the Deck check, and the recorder of frame pacing that runs under the game.
   open()           the check, from Menú, Ajustes
   result()         the last result kept in the save: { at, code, r, was, now, did, undone }, or null. code is the
                    full code; the short one is HZcv10code.short(r)
   undo() / redo()  put back what the check set / set it again
   perf()           frame pacing of this session's play: { s, fps, late, worst, work, tier }, or null
   T                how long each part runs, in ms

   The check sets nothing until its last step. Then it writes the text size (st.textSize) and, in st.cv, cap (the
   frame limit in ms), dz (stick dead zone), rum (rumble level) and wake ("host" when the app reported the sleep,
   "gap" when only the jump of the clock showed it), keeps the result as st.cv.deck and the pacing of play as
   st.cv.perf.

   Pad: A is the gold button, B the second one, X leaves the check (on the first and last screens X and Y are
   named on their buttons). Only the gold button takes the focus, so a direction never changes what A does. This
   works through the screen router's own rules: A presses the focused button, B "back", X "hint", Y "english".

   Frame work is the time from the start of a frame to the first task after it was drawn: every frame callback of
   the page plus style, layout and paint. */
(function () {
  "use strict";
  const W = window, D = document, C = W.HZcv10code, KEY = "horizonteSprint1";
  if (!W.HZcv || !C || W.HZcv10) return;
  const K = W.HZcv.K, S = W.HZcv.S;
  const LINE = "¡Hola, mi amor! ¿Cómo estás?", LINE_EN = "Hi, my love! How are you?";
  const T = {
    settle: 500, pace: 10000,
    quiet: 8000, padMax: 45000, noInput: 15000, noPad: 6000, hold: 600, rest: 1200, letGo: 6000,
    pulse: 400, pulseAt: 500, pulseAgain: 1900, back: 1100,
    /* a press counts only this long after a screen came up, or once what it asks about has been played */
    guard: 350, voiceAt: 450, voiceWait: 1300, tonesAt: 450, tonesWait: 1500,
    /* the recorder: frames in a window, windows kept, and the play it takes before a summary replaces the saved one */
    window: 600, keep: 60, trust: 60000
  };
  const STEPS = ["text", "pace", "pad", "rumble", "sound", "sleep", "save"];
  const NAMES = { text: "Pantalla", pace: "Ritmo", pad: "Control", rumble: "Vibración", sound: "Sonido", sleep: "Suspender", save: "Guardado" };
  const LABELS = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "Vista", "Menú", "L3", "R3", "Arriba", "Abajo", "Izq.", "Der."];
  const PULSES = [
    { s: 1, w: 0, es: "Motor fuerte, el de la izquierda.", en: "Strong motor, the left one." },
    { s: 0, w: 1, es: "Motor suave, el de la derecha.", en: "Weak motor, the right one." },
    { s: 1, w: 1, es: "Los dos motores a la vez.", en: "Both motors together." }
  ];
  const SIZE = ["Normal", "Grande", "Más grande"], RUM = ["Apagada", "Normal", "Fuerte"];
  const ROWS = [["ts", "Tamaño de letra", "Text size"], ["cap", "Límite de cuadros", "Frame limit"], ["dz", "Zona muerta de la palanca", "Stick dead zone"], ["rum", "Vibración", "Rumble"], ["wake", "Señal para despertar", "Wake signal"]];
  const SHOW = {
    ts: v => SIZE[v === 1 || v === 2 ? v : 0],
    cap: v => typeof v === "number" ? Math.round(1000 / v) + " por segundo" : "sin medir",
    dz: v => typeof v === "number" ? v.toFixed(2) : K.dzIn.toFixed(2) + " de fábrica",
    rum: v => RUM[level(v)],
    wake: v => v === "host" ? "aviso de la aplicación" : v === "gap" ? "salto del reloj" : "sin probar"
  };

  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const level = v => v === 0 || v === 1 || v === 2 ? v : K.rumDef;
  const tier = () => { try { return W.HZgov.tier() | 0 } catch (_) { return 0 } };
  const textSize = () => { try { return st.textSize === 1 || st.textSize === 2 ? st.textSize : 0 } catch (_) { return 0 } };
  const stored = () => { try { return localStorage.getItem(KEY) } catch (_) { return null } };
  const keep = () => { try { save() } catch (_) {} };

  /* ---- frame pacing ---- */
  const gapsRec = [], workRec = [], windows = [], chan = new MessageChannel();
  let lastT = 0, frameAt = 0, lastWork = 0, probe = null, paused = false;
  chan.port1.onmessage = () => { lastWork = Math.max(0, Math.min(1000, performance.now() - frameAt)) };

  /* a run of frames: the frame limit it shows (the game's own rule), late frames against it, the worst, the work */
  function judge(gaps, work) {
    const f = gaps.slice().sort((a, b) => a - b), n = f.length, p10 = f[Math.floor(n * .1)];
    let cap = K.caps[K.caps.length - 1];
    for (const c of K.caps) if (c >= p10 * K.capFit) { cap = c; break }
    return { n, ms: f.reduce((a, b) => a + b, 0), cap, late: f.filter(x => x > cap * K.spikeAt).length, worst: f[n - 1], work: mean(work) };
  }
  function figures(j) {
    return { fps: Math.round(1000 / j.cap), late: Math.round(j.late * 1000 / j.n), worst: Math.round(j.worst), work: Math.round(j.work * 10) / 10 };
  }
  function perf() {
    if (!windows.length) return null;
    const n = windows.reduce((a, w) => a + w.n, 0), ms = windows.reduce((a, w) => a + w.ms, 0), caps = windows.map(w => w.cap).sort((a, b) => a - b);
    const all = { n, cap: caps[caps.length >> 1], late: windows.reduce((a, w) => a + w.late, 0), worst: Math.max(...windows.map(w => w.worst)), work: windows.reduce((a, w) => a + w.work * w.n, 0) / n };
    return Object.assign({ s: Math.round(ms / 1000), tier: tier() }, figures(all));
  }
  function closeWindow() {
    windows.push(judge(gapsRec, workRec));
    gapsRec.length = workRec.length = 0;
    if (windows.length > T.keep) windows.shift();
    /* a few seconds of this session do not replace the minutes kept from the last one */
    try { const p = perf(), s = S(); if (p.s * 1000 >= T.trust || !s.perf) s.perf = Object.assign({ v: 1, at: Date.now() }, p) } catch (_) {}
  }
  function tick(t) {
    requestAnimationFrame(tick);
    const d = t - lastT, w = lastWork;
    lastT = t; frameAt = t;
    chan.port2.postMessage(0);
    /* the game closed the screen under the check: it ends there, and the size it was showing goes with it */
    if (run && run.shown && !D.querySelector("#hzr.hzcv10")) { stop(); run = null; size(textSize()) }
    if (probe) { try { probe(t, d, w) } catch (e) { console.warn("HZcv10", e) } }
    if (D.hidden || paused || !(d >= 1 && d <= 1000)) return;
    let m = "";
    try { m = mode } catch (_) {}
    if (m !== "world" && m !== "battle") return;
    gapsRec.push(d); workRec.push(w);
    if (gapsRec.length >= T.window) closeWindow();
  }
  requestAnimationFrame(tick);

  /* ---- pad and sound, as the device gives them ---- */
  function firstPad() {
    const all = (W.HZcv10pads ? W.HZcv10pads() : []).filter(p => p && p.connected !== false && p.buttons && p.buttons.length);
    return all.find(p => p.mapping === "standard") || all[0] || null;
  }
  const down = (p, i) => { const b = p && p.buttons[i]; return !!b && (b.pressed || b.value > .5) };
  function actuator() {
    const p = firstPad(), a = p && p.vibrationActuator;
    return a && typeof a.playEffect === "function" ? a : null;
  }
  function audio() {
    try { actx = actx || new (W.AudioContext || W.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); return actx } catch (_) { return null }
  }
  function audioState() { try { return !actx ? 0 : actx.state === "running" ? 1 : actx.state === "suspended" ? 2 : 3 } catch (_) { return 0 } }
  function audioTime() { try { return actx ? actx.currentTime : null } catch (_) { return null } }
  function beep(pan, hz, when) {
    const c = audio();
    if (!c) return false;
    try {
      const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), t = c.currentTime + when;
      o.type = "sine"; o.frequency.value = hz; p.pan.value = pan;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .4);
      o.connect(g); g.connect(p); p.connect(c.destination);
      o.start(t); o.stop(t + .45);
      return true;
    } catch (_) { return false }
  }

  /* ---- what the check sets ---- */
  function size(k) { D.body.classList.toggle("ts1", k === 1); D.body.classList.toggle("ts2", k === 2) }
  function apply(v) {
    const s = S();
    try { st.textSize = v.ts === 1 || v.ts === 2 ? v.ts : 0 } catch (_) {}
    for (const k of ["cap", "dz", "rum", "wake"]) { if (v[k] === undefined || v[k] === null) delete s[k]; else s[k] = v[k] }
    size(textSize());
  }
  function result() { try { const d = S().deck; return d && d.code && d.was && d.now ? d : null } catch (_) { return null } }
  function undo() { const d = result(); if (!d || d.undone) return false; apply(d.was); d.undone = true; keep(); return true }
  function redo() { const d = result(); if (!d || !d.undone) return false; apply(d.now); delete d.undone; keep(); return true }
  function report(d) {
    return ["Horizonte Sprint 6.4 - Prueba del Deck", new Date(d.at).toISOString(), "", C.short(d.r), d.code, ""].concat(C.describe(d.r), "",
      ROWS.map(([k, , en]) => en + ": " + (d.did.indexOf(k) < 0 ? "left as it was" : JSON.stringify(d.was[k]) + " -> " + JSON.stringify(d.now[k])))).join("\n");
  }

  /* ---- the screens ---- */
  let run = null, gen = 0, timers = [];
  const view = () => D.getElementById("view");
  const both = () => { try { return W.HZBarrioRebuild.assist() !== "spanish" } catch (_) { return true } };
  const es = (a, b) => '<p class="hzcv10-es">' + a + "</p>" + (b && both() ? '<p class="hzcv10-en" lang="en">' + b + "</p>" : "");
  const note = (a, b) => '<p class="hzcv10-note">' + a + (b && both() ? '<small lang="en">' + b + "</small>" : "") + "</p>";
  const list = items => '<ul class="hzcv10-list">' + items.filter(Boolean).map(i => "<li>" + i + "</li>").join("") + "</ul>";
  const YES = { id: "yes", key: "A", es: "Sí", en: "Yes" }, NO = { id: "back", key: "B", es: "No", en: "No" };
  const NEXT = { id: "yes", key: "A", es: "Seguir", en: "Continue" }, AGAIN = { id: "back", key: "B", es: "Repetir", en: "Again" };
  const later = (fn, ms) => { const g = gen; timers.push(setTimeout(() => { if (run && g === gen) fn() }, ms)) };

  function stop() {
    gen++; probe = null;
    timers.forEach(clearTimeout); timers = [];
    if (run && run.watch) { clearInterval(run.watch); run.watch = 0 }
  }
  function go(name) {
    if (!run) return;
    stop();
    run.at = name;
    size(run.ts == null ? textSize() : run.ts);
    SCREENS[name]();
  }
  function leave() {
    stop();
    run = null;
    size(textSize());
    try { W.HZAlma.home(); W.HZAlma.show("settings") } catch (_) { try { toWorld() } catch (e) {} }
  }
  /* X: its own function, so a screen can tell it from its other answers and never hold it back */
  function quit() { leave() }
  function draw() { if (run) go(run.at); else leave() }
  function open() {
    run = { at: "intro", facts: {}, ts: null };
    openScreen(draw);
  }

  /* o: step, body, btns [{id, key, es, en}], on {id: fn}, foot, quit, wait.
     ids are the router's: "yes" is the gold button and the only real one (the others are plain spans with
     click listeners, which none of the game's focus layers adopts), so it alone takes the focus and A;
     "back" is pressed by B, "hint" by X, "english" by Y. quit puts «X Salir» on the bottom line. A handler in on
     with no button of its own still answers its key. wait: ms before a press counts. */
  function page(o) {
    const v = view();
    if (!v) return;
    const n = STEPS.indexOf(o.step) + 1, btns = o.btns || [], two = both(), on = Object.assign({}, o.on);
    if (o.quit) on.hint = quit;
    const inside = b => (b.key ? "<kbd>" + b.key + "</kbd>" : "") + "<b>" + esc(b.es) + "</b>" + (two ? '<small lang="en">' + esc(b.en) + "</small>" : "");
    const btn = b => b.id === "yes" ? '<button type="button" class="hzcv10-btn gold" data-hzr="yes" data-first>' + inside(b) + "</button>"
      : '<span class="hzcv10-btn" data-hzr="' + b.id + '">' + inside(b) + "</span>";
    const hints = btns.map(b => "<span><kbd>" + b.key + "</kbd> " + esc(b.es) + "</span>").concat(
      o.foot ? ["<span>" + esc(o.foot) + "</span>"] : [],
      o.quit ? ['<span class="hzcv10-quit" data-hzr="hint"><kbd>X</kbd> Salir de la prueba</span>'] : []).join("");
    const silent = Object.keys(on).filter(id => !btns.some(b => b.id === id) && !(id === "hint" && o.quit)).map(id => '<span data-hzr="' + id + '" hidden></span>').join("");
    v.innerHTML = '<section id="hzr" class="hzr-wrap hz-nogl hzcv10" aria-label="Prueba del Deck"><header class="hzcv10-top"><h1>Prueba del Deck</h1>' +
      (n ? '<span class="hzcv10-step">Paso ' + n + " de " + STEPS.length + " · " + NAMES[o.step] + "</span>" : "") + '</header><div class="hzcv10-mid" data-wait>' + o.body +
      (btns.length ? '<div class="hzcv10-btns">' + btns.map(btn).join("") + "</div>" : "") + '</div><footer class="hzcv10-foot">' + hints + silent + "</footer></section>";
    v.scrollTop = 0;
    run.shown = true;
    /* the pad's A presses the last button it held, even one of a screen that is gone: only this screen's count,
       and not the second half of a double press meant for the screen before */
    const g = gen, mid = v.querySelector(".hzcv10-mid");
    later(() => mid.removeAttribute("data-wait"), o.wait || T.guard);
    v.querySelectorAll("#hzr [data-hzr]").forEach(b => {
      const fn = on[b.dataset.hzr];
      b.addEventListener("click", e => { e.preventDefault(); if (fn && run && g === gen && (fn === quit || !mid.hasAttribute("data-wait"))) fn() });
    });
    try { W.HZBarrioRebuild.focus() } catch (_) {}
  }

  function drawTrack(g, cv, at) {
    const m = 14, a = cv.width - 2 * m, b = cv.height - 2 * m, p = at * .22 % (2 * a + 2 * b);
    let x = m, y = m;
    if (p < a) x = m + p; else if (p < a + b) { x = m + a; y = m + p - a } else if (p < 2 * a + b) { x = m + 2 * a + b - p; y = m + b } else y = m + 2 * a + 2 * b - p;
    g.clearRect(0, 0, cv.width, cv.height);
    g.strokeStyle = "#2f454c"; g.lineWidth = 2; g.strokeRect(m, m, a, b);
    g.fillStyle = "#f6d79c"; g.fillRect(Math.round(x) - 7, Math.round(y) - 9, 14, 18);
  }
  function drawStick(g, cv, x, y, sectors) {
    const c = cv.width / 2, r = c - 12;
    g.clearRect(0, 0, cv.width, cv.height);
    for (let s = 0; s < 8; s++) {
      g.beginPath(); g.arc(c, c, r, (s - .5) * Math.PI / 4 + .04, (s + .5) * Math.PI / 4 - .04);
      g.strokeStyle = sectors >> s & 1 ? "#e9b949" : "#33484f"; g.lineWidth = 8; g.stroke();
    }
    g.beginPath(); g.arc(c + x * (r - 14), c + y * (r - 14), 10, 0, Math.PI * 2); g.fillStyle = "#f1ebdf"; g.fill();
  }
  function sameSave(a, b) {
    try { const x = JSON.parse(a), y = JSON.parse(b); return x.xp === y.xp && x.cash === y.cash && Object.keys(x).length === Object.keys(y).length } catch (_) { return false }
  }
  function glLevel() {
    for (const [name, v] of [["webgl2", 2], ["webgl", 1]]) {
      try {
        const g = D.createElement("canvas").getContext(name);
        if (g) { const x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); return v }
      } catch (_) {}
    }
    return 0;
  }
  function fullScreen() {
    try { return D.fullscreenElement || matchMedia("(display-mode: fullscreen)").matches || (screen.width === innerWidth && screen.height === innerHeight) ? 1 : 0 } catch (_) { return 0 }
  }

  const SCREENS = {
    intro() {
      const last = result();
      page({
        body: '<h2 class="hzcv10-big">Unos tres minutos</h2>' +
          es("La prueba mide la pantalla, el ritmo, el control, la vibración, el sonido, la suspensión y el guardado, y ajusta el juego a tu consola. Nada cambia hasta el final, y todo se puede deshacer.",
            "The check measures the screen, frame pacing, the controller, rumble, sound, sleep and saving, and sets the game up for your console. Nothing changes until the end, and all of it can be undone.") +
          (last ? '<p class="hzcv10-note">Última prueba: <span class="hzcv10-mono">' + esc(C.short(last.r)) + "</span></p>" : ""),
        btns: [{ id: "yes", key: "A", es: "Empezar", en: "Start" }].concat(last ? [{ id: "hint", key: "X", es: "Ver el último resultado", en: "Last result" }] : [], [{ id: "back", key: "B", es: "Volver", en: "Back" }]),
        on: Object.assign({ yes: () => { run.ts = 0; go("text") }, back: leave }, last && { hint: () => go("end") })
      });
    },

    /* the screen is drawn at the size being judged, so what is read here is what the game will look like */
    text() {
      const last = run.ts === 2;
      page({
        step: "text", quit: true,
        body: '<div class="hzcv10-sample"><b>«Un tinto y dos empanadas, por favor.»</b><span>Así se ve la letra pequeña del juego.</span></div>' +
          (last ? es("Este es el tamaño más grande que tiene el juego.", "This is the largest size the game has.")
            : es("¿Lees bien las dos líneas, sin acercarte la consola?", "Can you read both lines comfortably, without bringing the console closer?")),
        btns: last ? [NEXT, { id: "back", key: "B", es: "Volver al tamaño normal", en: "Back to the normal size" }]
          : [{ id: "yes", key: "A", es: "Sí, así está bien", en: "Yes, this is fine" }, { id: "back", key: "B", es: "No, más grande", en: "No, larger" }],
        on: {
          yes: () => { run.facts.screen = { text: run.ts, w: innerWidth, h: innerHeight, ratio: W.devicePixelRatio || 1, full: fullScreen(), gl: glLevel() }; go("pace") },
          back: () => { run.ts = last ? 0 : run.ts + 1; go("text") }
        }
      });
    },

    pace() {
      page({
        step: "pace", quit: true,
        body: es("No toques nada durante diez segundos. El juego mira a qué ritmo le llegan los cuadros.", "Hands off for ten seconds. The game watches how evenly its frames arrive.") +
          '<canvas class="hzcv10-track" width="560" height="120"></canvas><div class="hzcv10-bar"><i></i></div>',
        foot: "Midiendo…"
      });
      const cv = view().querySelector(".hzcv10-track"), bar = view().querySelector(".hzcv10-bar i"), g = cv.getContext("2d"), gaps = [], work = [];
      let t0 = 0;
      probe = (t, d, w) => {
        if (!t0) t0 = t;
        const at = t - t0;
        if (at > T.settle && d >= 1 && d <= 1000) { gaps.push(d); work.push(w) }
        drawTrack(g, cv, at);
        bar.style.width = Math.min(100, at / T.pace * 100) + "%";
        if (at < T.pace || gaps.length < 30) return;
        const j = judge(gaps, work), p = perf(), kept = S().perf, play = p && p.s * 1000 >= T.trust ? p : kept || p;
        run.cap = j.cap; run.frames = j.n;
        run.facts.pace = Object.assign({ tier: tier() }, figures(j));
        run.facts.play = play ? { fps: play.fps, late: play.late, worst: play.worst, work: play.work, secs: play.s } : { fps: 0, late: 0, worst: 0, work: 0, secs: 0 };
        go("paceEnd");
      };
    },
    paceEnd() {
      const p = run.facts.pace, j = run.facts.play;
      page({
        step: "pace", quit: true,
        body: es("Límite visto: <b>" + p.fps + " cuadros por segundo</b>.", "Frame limit seen: " + p.fps + " a second.") + list([
          "En la prueba (" + run.frames + " cuadros): " + p.late + " de cada mil llegaron tarde · el peor tardó " + p.worst + " ms · trabajo por cuadro " + p.work + " ms",
          j.secs ? "Jugando (" + j.secs + " s): " + j.late + " de cada mil tarde · el peor " + j.worst + " ms · trabajo por cuadro " + j.work + " ms" : "Jugando: todavía no hay nada medido."
        ]),
        btns: [NEXT, AGAIN],
        on: { yes: () => go("pad"), back: () => go("pace") }
      });
    },

    /* no button on this screen: every press belongs to the check */
    pad() {
      page({
        step: "pad",
        body: es("Presiona cada botón y dale una vuelta completa a la palanca izquierda.", "Press every button and roll the left stick through a full circle.") +
          '<div class="hzcv10-pad"><div class="hzcv10-chips">' + LABELS.map(l => "<span>" + l + "</span>").join("") + '</div><canvas class="hzcv10-stick" width="150" height="150"></canvas></div>' +
          '<div class="hzcv10-say">' + note("Si algo no responde, espera: la prueba sigue sola.", "If something does not answer, wait: the check moves on by itself.") + "</div>",
        foot: "Midiendo…"
      });
      const v = view(), chips = [...v.querySelectorAll(".hzcv10-chips span")], say = v.querySelector(".hzcv10-say"), cv = v.querySelector(".hzcv10-stick"), g = cv.getContext("2d");
      const reach = [0, 0, 0, 0], lags = [];
      let t0 = 0, fresh = 0, mask = 0, sectors = 0, stamp = 0, found = false, armed = false, resting = false, letGo = 0, calm = 0, restAt = 0, drift = 0;
      const end = rested => {
        const dz = rested ? Math.max(K.dzMin, Math.min(K.dzMax, Math.round((drift + .08) * 100) / 100)) : 0;
        run.dz = dz || undefined; run.padFound = found; run.rested = rested;
        run.facts.pad = { all: mask === 0xFFFF ? 1 : 0, seen: mask, drift: rested ? drift : 0, left: reach[0], right: reach[1], up: reach[2], down: reach[3], lag: mean(lags), dz };
        go("padEnd");
      };
      probe = t => {
        if (!t0) t0 = fresh = t;
        const p = firstPad(), at = t - t0;
        if (!p) { if (found ? t - fresh > T.quiet : at > T.noPad) end(false); return }
        found = true;
        const x = +p.axes[0] || 0, y = +p.axes[1] || 0, m = Math.hypot(x, y);
        let held = false;
        for (let i = 0; i < 16; i++) {
          if (!down(p, i)) continue;
          held = true;
          if (armed && !(mask >> i & 1)) { mask |= 1 << i; chips[i].classList.add("on"); fresh = t }
        }
        /* the A that opened this screen is still down: it counts only once it was let go and pressed again */
        if (!held) armed = true;
        if (p.timestamp && p.timestamp !== stamp) { stamp = p.timestamp; const lag = t - stamp; if (lag >= 0 && lag < 250) lags.push(lag) }
        drawStick(g, cv, x, y, sectors);
        if (!resting) {
          [-x, x, -y, y].forEach((r, i) => { if (r > reach[i] + .05) fresh = t; if (r > reach[i]) reach[i] = Math.min(1, r) });
          if (m >= .7) { const s = Math.round(Math.atan2(y, x) / (Math.PI / 4)) & 7; if (!(sectors >> s & 1)) { sectors |= 1 << s; fresh = t } }
          const all = mask === 0xFFFF && sectors === 0xFF;
          if (all || at > T.padMax || (mask || sectors ? t - fresh > T.quiet : at > T.noInput)) {
            resting = true; letGo = t;
            say.innerHTML = es("Ahora suelta todo.", "Now let go of everything.");
          }
          return;
        }
        if (held || m >= .5) { calm = restAt = drift = 0; if (t - letGo > T.letGo) end(false); return }
        if (!calm) calm = t;
        if (t - calm < T.hold) return;
        if (!restAt) restAt = t;
        drift = Math.max(drift, m);
        if (t - restAt > T.rest) end(true);
      };
    },
    padEnd() {
      const m = run.facts.pad, lost = LABELS.filter((_, i) => !(m.seen >> i & 1)), pct = v => Math.round(v * 100);
      page({
        step: "pad", quit: true,
        body: !run.padFound ? es("No veo ningún control conectado. La zona muerta queda como estaba.", "No controller found. The dead zone stays as it was.")
          : es(run.rested ? "Zona muerta de la palanca: <b>" + m.dz.toFixed(2) + "</b>." : "No soltaste la palanca: la zona muerta queda como estaba.", run.rested ? "Stick dead zone: " + m.dz.toFixed(2) + "." : "The stick was never let go: the dead zone stays as it was.") + list([
            "Botones vistos: " + (16 - lost.length) + " de 16" + (lost.length ? " · faltan " + lost.join(", ") : ""),
            "Palanca: izquierda " + pct(m.left) + " · derecha " + pct(m.right) + " · arriba " + pct(m.up) + " · abajo " + pct(m.down) + " (de 100)",
            run.rested ? "En reposo se mueve " + m.drift.toFixed(2) : "",
            "Retraso del control al cuadro: " + (m.lag ? Math.round(m.lag) + " ms" : "sin dato")
          ]),
        btns: [NEXT, AGAIN],
        on: { yes: () => { run.felt = []; run.took = 0; go("rumble") }, back: () => go("pad") }
      });
    },

    /* the pad's own word is not trusted: three pulses, and the player says which were felt */
    rumble() {
      const act = actuator(), cur = level(S().rum);
      if (!act) {
        run.rum = undefined;
        run.facts.rumble = { strong: 2, weak: 2, both: 2, asked: 0, level: cur };
        return page({
          step: "rumble", quit: true,
          body: es("Este control no vibra, o el sistema no deja que el juego lo haga vibrar.", "This controller does not rumble, or the system does not let the game drive it.") + note("La vibración queda como estaba: " + RUM[cur] + "."),
          btns: [NEXT], on: { yes: () => go("voice") }
        });
      }
      const q = run.felt.length, P = PULSES[q];
      let took = false;
      const pulse = () => {
        try {
          const r = act.playEffect("dual-rumble", { startDelay: 0, duration: T.pulse, strongMagnitude: P.s, weakMagnitude: P.w });
          if (r && r.then) r.then(() => { took = true }, () => {}); else took = true;
        } catch (_) {}
      };
      const answer = felt => {
        run.felt.push(felt);
        if (took) run.took++;
        if (run.felt.length < PULSES.length) return go("rumble");
        const [s, w, b] = run.felt;
        run.rum = !s && !w && !b ? 0 : s && w ? undefined : 2;
        run.facts.rumble = { strong: s, weak: w, both: b, asked: run.took, level: run.rum === undefined ? cur : run.rum };
        go("voice");
      };
      page({
        step: "rumble", quit: true, wait: T.pulseAt + T.pulse,
        body: '<h2 class="hzcv10-big">Pulso ' + (q + 1) + " de " + PULSES.length + "</h2>" + note(P.es, P.en) + es("¿Sentiste vibrar el control?", "Did you feel the controller rumble?"),
        btns: [YES, NO], on: { yes: () => answer(1), back: () => answer(0) }
      });
      later(pulse, T.pulseAt); later(pulse, T.pulseAgain);
    },

    voice() {
      const f = run.facts.sound = { voice: 2, tones: 2, state: 0, clip: 0 };
      page({
        step: "sound", quit: true, wait: T.voiceWait,
        body: es("Escucha a Emily.", "Listen to Emily.") + '<div class="hzcv10-quote"><b>«' + LINE + "»</b>" + (both() ? '<span lang="en">' + LINE_EN + "</span>" : "") + "</div>" + es("¿La oíste?", "Did you hear her?"),
        btns: [YES, NO],
        on: { yes: () => { f.voice = 1; go("tones") }, back: () => { f.voice = 0; go("tones") } }
      });
      later(() => { f.clip = W.HZcv.say(LINE) ? 1 : 0; if (!f.clip) go("tones") }, T.voiceAt);
    },
    tones() {
      const f = run.facts.sound;
      let played = false;
      const heard = v => { f.tones = played ? v : 2; f.state = audioState(); go("sleep") };
      page({
        step: "sound", quit: true, wait: T.tonesWait,
        body: es("Ahora dos tonos: primero a la izquierda, después a la derecha.", "Now two tones: first on the left, then on the right.") + es("¿Oíste los dos, cada uno por su lado?", "Did you hear both, each on its own side?"),
        btns: [YES, NO], on: { yes: () => heard(1), back: () => heard(0) }
      });
      later(() => { played = beep(-1, 440, 0) && beep(1, 660, .55) }, T.tonesAt);
    },

    /* no gold button here: A does nothing, so a press meant for the screen before cannot skip the step */
    sleep() {
      const z = run.z = { seen: {}, text: stored(), wall: Date.now(), mono: performance.now() };
      const look = () => {
        const wall = Date.now(), mono = performance.now();
        if (wall - z.wall > K.wakeGap) { z.gap = wall - z.wall; z.jump = mono - z.mono > K.wakeGap; return go("sleepBack") }
        z.wall = wall; z.mono = mono;
      };
      page({
        step: "sleep", quit: true,
        body: es("Presiona el botón de encendido de la consola, espera diez segundos y vuelve a encenderla.", "Press the console's power button, wait ten seconds and wake it again.") +
          note("En un computador no hay nada que dormir: presiona B.", "On a computer there is nothing to put to sleep: press B."),
        btns: [{ id: "back", key: "B", es: "Saltar este paso", en: "Skip this step" }],
        on: {
          back: () => {
            run.wake = undefined;
            run.facts.sleep = { result: 2, gap: 0, mono: 0, frames: 0, audio: 0, pad: 0, save: 0, host: 0 };
            go("save");
          }
        }
      });
      /* frames can stop while timers go on, and the other way round */
      run.watch = setInterval(() => { if (run && run.at === "sleep") look() }, 250);
      probe = look;
    },
    sleepBack() {
      const z = run.z, a0 = audioTime();
      let t0 = 0, frames = 0;
      page({ step: "sleep", body: '<h2 class="hzcv10-big">¡De vuelta!</h2>' + es("Un momento: miro qué volvió con la consola.", "One moment: checking what came back with the console."), foot: "Midiendo…" });
      probe = t => { if (!t0) t0 = t; if (t - t0 <= 1000) frames++ };
      later(() => {
        const a1 = audioTime();
        z.frames = frames;
        z.audio = a0 == null || a1 == null ? 2 : audioState() === 1 && a1 - a0 > .3 ? 1 : 0;
        z.kept = sameSave(z.text, stored());
        go("sleepEnd");
      }, T.back);
    },
    sleepEnd() {
      const z = run.z, host = Object.keys(z.seen).some(k => /^host-(suspend|resume|lock|unlock)$/.test(k)), ok = z.frames >= 10 && z.kept && z.audio !== 0;
      page({
        step: "sleep", quit: true,
        body: '<h2 class="hzcv10-big">' + (ok ? "Todo volvió" : "Algo no volvió bien") + "</h2>" + list([
          "La consola durmió " + (z.gap / 1000).toFixed(1) + " s",
          "Cuadros en el primer segundo: " + z.frames,
          "Sonido: " + ["se quedó parado", "sigue andando", "todavía no había sonado"][z.audio],
          "Partida: " + (z.kept ? "intacta" : "cambió"),
          host ? "La aplicación avisó de la suspensión." : "La aplicación no avisó: el juego se fía del salto del reloj."
        ]),
        btns: [NEXT, AGAIN],
        on: {
          yes: () => {
            run.wake = host ? "host" : "gap";
            run.facts.sleep = { result: ok ? 1 : 0, gap: z.gap / 1000, mono: z.jump ? 1 : 0, frames: z.frames, audio: z.audio, pad: down(firstPad(), 0) ? 1 : 0, save: z.kept ? 1 : 0, host: host ? 1 : 0 };
            go("save");
          },
          back: () => go("sleep")
        }
      });
    },

    save() {
      page({ step: "save", body: es("Guardando la partida y el resultado…", "Saving the game and the result…"), foot: "Guardando…" });
      const s = S(), host = W.HZhost;
      if (!run.rec) {
        const was = { ts: textSize(), cap: s.cap, dz: s.dz, rum: s.rum, wake: s.wake }, now = { ts: run.ts, cap: run.cap, dz: was.dz, rum: was.rum, wake: was.wake }, did = ["ts", "cap"];
        for (const k of ["dz", "rum", "wake"]) if (run[k] !== undefined) { now[k] = run[k]; did.push(k) }
        run.rec = { v: 1, at: Date.now(), was, now, did };
        run.ts = null;
        apply(now);
      }
      const rec = s.deck = run.rec, g = run.facts.save = { written: 0, flushed: 0, mirror: 0, host: host ? 1 : 0, kb: 0 };
      /* the result carries a code from its first write, so one cut short here can still be shown and undone */
      const seal = () => { rec.r = C.norm(run.facts); rec.code = C.encode(rec.r); keep() };
      seal();
      later(() => {
        const text = stored() || "";
        try { g.written = JSON.parse(text).cv.deck.at === rec.at ? 1 : 0 } catch (_) {}
        g.kb = text.length / 1024;
        try { if (host && W.HZcv09) W.HZcv09.flush() } catch (_) {}
        later(() => {
          try {
            const status = host && host.status();
            if (status) { g.mirror = status.file && Date.now() - status.file < 20000 ? 1 : 0; g.flushed = status.flushed && Date.now() - status.flushed < 60000 ? 1 : 0 }
          } catch (_) {}
          seal();
          try { if (host && host.report) host.report(report(rec)) } catch (_) {}
          go("end");
        }, host ? 1200 : 60);
      }, 600);
    },

    /* the short code first; Y shows every number instead, for a photo */
    end() {
      const d = result();
      if (!d) return leave();
      const full = !!run.full, code = full ? d.code : C.short(d.r);
      const row = ([k, name, en]) => {
        const set = d.did.indexOf(k) >= 0;
        return "<tr><th>" + name + (both() ? '<small lang="en">' + en + "</small>" : "") + "</th><td>" + (set ? esc(SHOW[k](d.was[k])) + " → " + esc(SHOW[k](d.now[k])) : esc(SHOW[k](d.was[k]))) + "</td><td>" + (!set ? "Sin cambio" : d.undone ? "Deshecho" : "Aplicado") + "</td></tr>";
      };
      page({
        body: '<table class="hzcv10-rows">' + ROWS.map(row).join("") + '</table><div class="hzcv10-code' + (full ? " full" : "") + '" aria-label="Código">' + code.split(" · ").map(p => "<span>" + esc(p) + "</span>").join("") + "</div>" +
          (full ? note("Este es el código completo, con cada medida. Lo más fácil es una foto.", "This is the full code, with every measurement. A photo is the easy way.")
            : note("Lee este código tal cual, o anótalo: con él se ajusta la próxima versión." + (W.HZhost ? " También quedó en save/deck-check.txt." : ""), "Read this code back as it is, or write it down: the next version is tuned from it.")),
        btns: [{ id: "yes", key: "A", es: "Listo", en: "Done" }, d.undone ? { id: "hint", key: "X", es: "Aplicar otra vez", en: "Apply again" } : { id: "hint", key: "X", es: "Deshacer", en: "Undo" },
          full ? { id: "english", key: "Y", es: "Código corto", en: "Short code" } : { id: "english", key: "Y", es: "Código completo", en: "Full code" }],
        on: { yes: leave, back: leave, hint: () => { if (d.undone) redo(); else undo(); go("end") }, english: () => { run.full = !full; go("end") } }
      });
    }
  };

  const heard = type => { if (run && run.z && (run.at === "sleep" || run.at === "sleepBack")) run.z.seen[type] = (run.z.seen[type] || 0) + 1 };
  W.addEventListener("hz:host", e => heard("host-" + (e.detail && e.detail.type)));
  D.addEventListener("visibilitychange", () => heard(D.hidden ? "hidden" : "shown"));
  /* a paused game draws a few frames a second: they are not its pacing */
  W.HZcv.on("pause", () => { paused = true; heard("pause") });
  W.HZcv.on("resume", () => { paused = false; lastT = performance.now(); heard("resume") });

  W.HZcv10 = { open, result, undo, redo, perf, T, code: C };
})();
