(function () {
  "use strict";
  const W = window, D = document;

  /* What each guardian says, by enemy number (0 El Vigía, 1 El Farolero, 2 El Guardián).
     id is the campaign phrase. It stays out of the fight until the campaign has shown it. */
  const LINES02 = [
    [
      { id: "p019", k: "charge", es: "¡Dale, de una!", en: "Bet, let's go." },
      { id: "p005", k: "guard", es: "Espérate, no te entendí.", en: "Wait, I didn't get that." },
      { id: "p003", k: "guard", es: "Más despacio, por favor.", en: "Slower, please." },
      { id: "p034", k: "open", es: "Tranquilo, no pasa nada.", en: "No worries, it's fine." },
      { id: "p010", k: "open", es: "¿Qué más?", en: "Hey, what's up?" }
    ],
    [
      { id: "p018", k: "charge", es: "¡De una!", en: "Bet." },
      { id: "p006", k: "guard", es: "¿Cómo así?", en: "What do you mean?" },
      { id: "p109", k: "guard", es: "Un momentico, déjame pensar.", en: "One sec, let me think." },
      { id: "p011", k: "open", es: "¡Ajá! ¿Y entonces?", en: "Hey! So, what's up?" },
      { id: "p092", k: "open", es: "Estoy cansado.", en: "I'm tired." }
    ],
    [
      { id: "p480", k: "charge", es: "Con permiso.", en: "Excuse me, coming through." },
      { id: "p163", k: "guard", es: "Depende.", en: "It depends." },
      { id: "p160", k: "guard", es: "Mmm, no sé.", en: "Hmm, I'm not sure." },
      { id: "p158", k: "open", es: "Tienes razón.", en: "You're right." },
      { id: "p090", k: "open", es: "Todo bien por acá.", en: "All good over here." }
    ]
  ];
  /* El Vigía never fakes */
  const TAIL02 = [
    null,
    { es: "Pero no te quita el ojo.", en: "But he keeps his eye on you." },
    { es: "Pero aprieta el puño.", en: "But he clenches his fist." }
  ];
  const HINT02 = {
    charge: "He says he is coming. Defender or Esquivar.",
    guard: "He asks you to wait, so he is behind his shield. Concentrarse.",
    open: "He is calm, so his guard is down. Atacar or Dialogar.",
    feint: "He sounds calm, but he is watching for his chance. Defender or Esquivar."
  };
  const PAD02 = { 0: "strike", 1: "dodge", 5: "guard", 6: "parley", 7: "focus" };
  const GLYPH02 = { strike: "A", dodge: "B", guard: "RB", parley: "LT", focus: "RT", next: "A", finish: "A" };
  /* ms: wait before the next line comes by itself, time before a press counts on a new line and on a page that waits
     to be read (a misread or the end of the fight), and the misread shake */
  const NEXT02 = 650, UNREAD02 = 220, READ02 = 450, SHAKE02 = 220;
  /* attack gear needs this many right reads in a row, and brings the next opening one turn closer for every 4 points */
  const RHYTHM02 = 3, CLOSER02 = 4;

  let before = null, strong = false, fx = null, bars = null, drawn = 0, shown = { b: null, turn: -1, last: false, until: 0 };

  function mix02(a, n) {
    let h = Math.imul((a >>> 0) ^ 0x9e3779b9, 0x9e3779b1) ^ Math.imul((n >>> 0) + 1, 0x5f356495);
    h = Math.imul(h ^ h >>> 15, 0x85ebca77); h = Math.imul(h ^ h >>> 13, 0xc2b2ae3d);
    return (h ^ h >>> 16) >>> 0;
  }
  /* st.cv.c02: said = how often each phrase was used, feint = one has been seen, rule = the note on how the guardians
     talk has been shown */
  function store02() {
    const root = HZcv.S();
    let g = root.c02;
    if (!g || typeof g !== "object" || Array.isArray(g)) g = root.c02 = {};
    if (!g.said || typeof g.said !== "object" || Array.isArray(g.said)) g.said = {};
    return g;
  }
  function met02(id) { try { return W.HZcampana124.met(id) } catch (_) { return false } }
  function due02() { try { return W.HZcampana124.due(500) } catch (_) { return [] } }
  /* until the note has been shown he keeps to the three old sentences, on a new save and on an old one */
  function known02(b, k) { return !store02().rule ? [] : (LINES02[b.foe] || []).filter(l => l.k === k && met02(l.id)) }

  /* ---- rules ---- */

  /* Called once a turn, when the enemy's move is chosen. b.intent stays "open" on a feint so older releases can read it. */
  function plan02(b, k) {
    if (k !== "open") return k;
    b.cvO = (Number(b.cvO) || 0) + 1;
    if (b.cvO > 1 && TAIL02[b.foe] && mix02(b.seed, 7000 + b.cvO) % 3 === 0 && known02(b, "open").length) b.cvF = b.turn;
    return k;
  }
  const real02 = (b, k) => k === "open" && b.cvF === b.turn ? "feint" : k;
  function eff02(b, k) {
    before = { energy: b.energy, morale: b.morale }; strong = false;
    return real02(b, k);
  }

  /* Phrases due in the campaign go first, then the ones heard least. After two phrases in a row, one of the old sentences. */
  function choose02(b, key) {
    const last = b.cvT ? b.cvT.p || b.cvT.o || "" : "", list = known02(b, key === "feint" ? "open" : key);
    b.cvR = Number(b.cvR) || 0;
    if (!list.length || (b.cvR >= 2 && key !== "feint")) { b.cvR = 0; return { t: b.turn, k: key, p: "", o: last } }
    const due = due02(), said = store02().said, rank = l => (due.includes(l.id) ? 0 : 1000) + (said[l.id] || 0) + (mix02(b.seed, 3000 + b.turn + l.id.charCodeAt(3)) % 100) / 100;
    const pick = list.filter(l => list.length < 2 || l.id !== last).sort((x, y) => rank(x) - rank(y))[0];
    said[pick.id] = Math.min(999, (said[pick.id] || 0) + 1);
    b.cvR++;
    return { t: b.turn, k: key, p: pick.id, o: last };
  }
  /* The sentence for this turn, kept in the fight so that a reload shows the same one.
     cvT: t turn, k meaning, p phrase id or "" for an old sentence, o the phrase before it. */
  function tell02(b, table, k) {
    const key = real02(b, k);
    let t = b.cvT;
    if (!t || t.t !== b.turn || t.k !== key) {
      t = b.cvT = choose02(b, key);
      if (key === "feint" && !store02().feint) {
        store02().feint = 1;
        b.cvH = b.turn; b.assistKey = "fight:" + b.turn; b.assistSeen = true;
      }
      try { save() } catch (_) {}
    }
    const l = t.p && LINES02[b.foe].find(x => x.id === t.p);
    if (!l) return table[key];
    const tail = key === "feint" && TAIL02[b.foe];
    return { es: "Te dice: " + l.es + (tail ? " " + tail.es : ""), en: "He says: " + l.en + (tail ? " " + tail.en : ""), hint: HINT02[key] };
  }

  /* What attack above the bare 5 does, as long as the last reads were right: a strike counts as strong from 2 energy
     instead of 3 and its ceiling goes up, the counter after a dodge hits harder, and a strong hit brings the next
     opening closer. A spare point or two counts by chance of the fight's seed, so every level shortens some fights.
     With no extra attack no number changes. The first strong hit never ends a fight: a win still takes two openings. */
  function extra02(b, power) {
    return (Number(b.cvM) || 0) >= Math.min(b.turn, RHYTHM02) ? Math.max(0, power - 5) : 0;
  }
  function strike02(b, f, full, power) {
    const x = extra02(b, power);
    strong = full || (x > 0 && b.energy > 1);
    let d = Math.min(Math.ceil(f.hp / (strong ? 2 : 5)) + (strong ? x : 0), power + 3 * b.energy);
    if (!strong || !x) return d;
    if (!b.cvS) d = Math.min(d, Math.max(1, b.hp - Math.ceil(f.hp / 5)));
    b.cvS = 1;
    /* two turns is enough only when a strike with the 2 energy earned in between would end it */
    const soon = b.hp - d <= power + 6 ? 2 : 3, cut = Math.floor((x + mix02(b.seed, 9000 + b.cvO) % CLOSER02) / CLOSER02);
    b.nextOpen = Math.max(b.turn + soon, b.nextOpen - cut);
    return d;
  }
  function counter02(b, power) { return Math.max(0, Math.min(2 + extra02(b, power), b.hp - 1)) }

  /* Called at the end of a resolved move. */
  function hit02(b, move, i, good) {
    const p = before || { energy: 0, morale: 0 };
    fx = { b, turn: b.turn, move, good, big: strong, dmg: b.last.dmg, hurt: b.last.hit, energy: b.energy - p.energy, morale: b.morale - p.morale };
    if (strong) b.last.en = "A full-strength hit!";
    before = null;
    b.cvM = good ? (Number(b.cvM) || 0) + 1 : 0;
    const t = b.cvT;
    if (good || !t || t.t !== b.turn || !t.p) return;
    /* striking into a feint means the phrase itself was understood */
    if (i === "feint" && (move === "strike" || move === "parley")) return;
    try { W.HZcampana124.queue(t.p) } catch (_) {}
  }

  /* ---- screen ---- */

  const box02 = () => D.querySelector("#hzr .vida-fight");
  function live02() {
    try { const a = st.vida.activity; return a && a.kind === "fight" && box02() ? a : null } catch (_) { return null }
  }
  function click02(id) {
    const e = D.querySelector('#hzr [data-hzr="' + id + '"]:not([disabled])');
    if (e) e.click();
  }
  function button02(k) {
    const c = st.vida.config || {};
    if (c.swapAB && (k === "A" || k === "B")) return k === "A" ? "B" : "A";
    if (c.swapXY && (k === "X" || k === "Y")) return k === "X" ? "Y" : "X";
    return k;
  }
  const small02 = en => { try { return HZBarrioRebuild.assist() === "spanish" ? "" : ' <small class="en186" lang="en">' + en + "</small>" } catch (_) { return "" } };

  function labels02(root) {
    for (const id in GLYPH02) {
      const e = root.querySelector('[data-hzr="' + id + '"]');
      if (!e || e.querySelector(".g02")) continue;
      const g = D.createElement("kbd"), n = button02(GLYPH02[id]);
      g.className = "g02 g02-" + n.toLowerCase(); g.textContent = n; g.setAttribute("aria-hidden", "true");
      e.classList.add("has02"); e.insertBefore(g, e.firstChild);
    }
    const back = root.querySelector(".vida-back"), foot = root.querySelector(".vida-footer");
    if (back) back.innerHTML = "Salir · Menú" + small02("Leave");
    if (!foot) return;
    const rows = [[button02("X"), "Pista", "Hint"], [button02("Y"), "English", ""], ["Menú", "Salir", "Leave"]];
    /* the page drops its Listen button when a line has no recording */
    if (root.querySelector('[data-hzr="listen"]')) rows.unshift(["LB", "Escuchar", "Listen"]);
    foot.innerHTML = rows.map(r => "<span><kbd>" + r[0] + "</kbd> " + r[1] + (r[2] && small02(r[2])) + "</span>").join("");
  }
  function notes02(box, b) {
    const line = box.querySelector(".vida-intent");
    if (b.cvH === b.turn && !b.last && line && !line.querySelector("small")) {
      const s = D.createElement("small"); s.textContent = HINT02.feint; line.appendChild(s);
    }
    if (b.finished && !store02().rule) {
      store02().rule = 1; b.cvN = 1;
      try { save() } catch (_) {}
    }
    if (b.finished && b.cvN) {
      const p = D.createElement("p"), end = box.querySelector('[data-hzr="finish"]');
      p.className = "rule02";
      p.innerHTML = "Los guardianes también hablan. Si dice vamos, viene. Si dice espera, se cubre. Si está tranquilo, es tu momento." + small02("The guardians talk too. If he says let's go, he is coming. If he says wait, he covers up. If he is calm, it's your moment.");
      if (end) end.before(p);
    }
  }
  function hurt02(host, n, calm) {
    if (!host) return;
    const p = D.createElement("span");
    p.className = "hurt02"; p.textContent = "−" + n; host.appendChild(p);
    if (calm) { setTimeout(() => p.remove(), 700); return }
    p.animate([{ transform: "translateY(8px)", opacity: 0 }, { transform: "translateY(-4px)", opacity: 1, offset: .25 }, { transform: "translateY(-12px)", opacity: 0 }], { duration: 650, easing: "ease-out" }).onfinish = () => p.remove();
  }
  function play02(box, e) {
    const calm = HZcv.calm(), foe = box.querySelector(".vida-monster"), me = box.querySelector(".vida-fightstats>div");
    if (e.hurt) hurt02(me, e.hurt, calm);
    if (!e.good) {
      HZcv.rumble(SHAKE02, .9, .4);
      if (!calm) box.animate([[0, 0], [-10, 3], [8, -3], [-6, 2], [4, -1], [0, 0]].map(p => ({ transform: "translate(" + p[0] + "px," + p[1] + "px)" })), { duration: SHAKE02 });
      return;
    }
    const o = { stop: true };
    if (e.dmg) {
      Object.assign(o, { el: foe, dir: [1, 0], num: "−" + e.dmg, at: foe });
      if (!calm) foe.animate([{ filter: "brightness(3)" }, { filter: "brightness(1)" }], { duration: e.big ? 220 : 140 });
    } else {
      o.at = box.querySelector(".vida-jobbar span");
      o.num = e.move === "parley" ? (e.morale > 0 ? "+" + e.morale + " paz" : "") : e.energy > 0 ? "+" + e.energy + " energía" : "";
    }
    HZcv.fb(e.big ? "l" : "m", o);
  }
  /* health bars start from where they were and move when the hit-stop is over */
  function slide02(box, b) {
    const now = [".hero", ".enemy"].map(c => { const e = box.querySelector(".vida-meter" + c + " i"); return { e, w: e ? e.style.width : "" } });
    const old = bars && bars.b === b ? bars.w : null;
    bars = { b, w: now.map(x => x.w) };
    if (!old) return;
    now.forEach((x, i) => {
      if (!x.e || x.w === old[i]) return;
      x.e.style.transition = "none"; x.e.style.width = old[i]; void x.e.offsetWidth;
      HZcv.after(() => { x.e.style.transition = ""; x.e.style.width = x.w });
    });
  }
  /* Runs after every redraw of the fight page. */
  function draw02(b) {
    const box = box02();
    if (!box) return;
    const my = ++drawn, root = box.closest("#hzr");
    box.classList.add("cv02");
    labels02(root); notes02(box, b);
    if (shown.b !== b || shown.turn !== b.turn || shown.last !== !!b.last) {
      const wait = !b.last ? UNREAD02 : b.finished || !b.last.ok ? READ02 : 0;
      shown = { b, turn: b.turn, last: !!b.last, until: performance.now() + wait };
    }
    const e = fx;
    if (e && e.b === b && e.turn === b.turn && b.last) {
      fx = null;
      play02(box, e);
      if (HZcv.frozen()) { box.classList.add("stop02"); HZcv.after(() => box.classList.remove("stop02")) }
    }
    slide02(box, b);
    if (b.last && b.last.ok && !b.finished) {
      const turn = b.turn;
      HZcv.after(() => setTimeout(() => { if (my === drawn && live02() === b && b.last && b.turn === turn) click02("next") }, NEXT02));
    }
  }

  /* ---- pad ---- */

  /* X, Y and LB keep the meaning they have on every screen, and Menu leaves. They are pressed here and not left to the
     page, because a press kept through a hit-stop has nobody else to go to. */
  const PAGE02 = { 2: "hint", 3: "english", 4: "listen", 9: "back" };
  function pad02(i) {
    const b = live02(), ready = performance.now() >= shown.until;
    if (PAGE02[i]) { click02(PAGE02[i]); return true }
    /* the game notes the change from mouse to pad a moment later, too late for this press to rumble */
    if (!HZcv.pad()) D.body.dataset.input = "pad";
    if (!ready) return true;
    if (b.last) { if (i === 0) click02(b.finished ? "finish" : "next") }
    else if (PAD02[i]) click02(PAD02[i]);
    return true;
  }
  HZcv.keys("fight", { on: () => !!live02(), pad: pad02, dir: () => true });

  /* the ladder grades a feint like the moves it hides */
  W.addEventListener("load", () => { try { HZlv186.levels.intent.feint = 3 } catch (_) {} });

  W.HZcv02 = { plan: plan02, eff: eff02, tell: tell02, strike: strike02, counter: counter02, hit: hit02, draw: draw02, live: () => !!live02(), lines: LINES02, tails: TAIL02 };
})();
