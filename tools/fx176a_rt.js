/* fx176a runtime (s176 «Criaturas» on the main path; Dre playtest S9 fix #1). Loaded by tools/fx176a.js at the end of <body>.
   One shared scope: every top-level name ends in 176a. No chance, no timers for the player, nothing leaves the page.
   1  A «Criaturas» door on the ☰ menu (#m164 .g164), appended after the other doors (fx175a's «Islas» included) and kept last.
      A opens the creature hub (HZcr170.open: the starter pick on a first visit, then El monte with Tu llave, the Barriodex and the
      Retos); B / Volver comes back to the menu with the ring on the door. The doors stay one row (as many columns as doors), so the
      menu keeps its height and fits 1280x800 at default, ts1 and ts2 without the pager.
   2  «Siguiente paso»: when today's four steps are done (fx164e1 would say «Hoy está hecho · sigue: …», its k "more" bonus), the
      bonus is the creature game once a day (no starter yet: pick your buddy; with one: one fight on El monte, when a fight is
      available). It never goes ahead of the four steps (¿Te acuerdas?, today's La Campaña step, Repaso, the family talk) and never
      replaces the after-day-30 bonus (Las Tierras, k "tz"). One finished creature fight today ticks it.
      Hooks: HZflow164.next / label / go (wrapped), window.HZnext / HZstep (outermost wrappers), and the labels fx164e1 draws from its
      own closure (#cont72 in the menu, #hudNext, #p122camp, #cpn164, the map's quest pill #obj72).
   3  The old crew screen «El Combo» (fx129p: #p129menu in the Mochila pane and its «pandilla» tile in the Parche hub) leaves the visible
      UI; its code stays (one partner creature replaced it). */
(function () {
  "use strict";
  if (window.HZcr176a) return;
  const D176a = document;
  const V176a = () => D176a.getElementById("view");
  const td176a = () => { try { return today() } catch (_) { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") } };
  const sv176a = () => { try { save() } catch (_) { } };
  const LOG176a = { tile: 0, open: 0, next: 0, label: 0, done: 0, hid: 0 };
  const ES176a = {
    tile: ["Criaturas", "Your buddy, El monte, Retos"],
    pick: ["Lo de hoy, listo · sigue: escoge tu criatura en El monte", "Today is done. Next: pick your buddy creature"],
    fight: ["Lo de hoy, listo · sigue: una pelea en El monte", "Today is done. Next: one creature fight on El monte"]
  };
  const svg176a = k => { try { return window.HZun174b && HZun174b.svg ? HZun174b.svg(k) : "" } catch (_) { return "" } };

  /* ---------- state: one creature step a day ---------- */
  function S176a() { try { if (typeof st === "undefined" || !st) return null; const d = td176a(); let s = st.cr176a; if (!s || s.d !== d) s = st.cr176a = { d, done: false }; return s } catch (_) { return null } }
  const cr0176a = () => { try { return (typeof st !== "undefined" && st && st.cr170) || null } catch (_) { return null } };
  const starter176a = () => { const c = cr0176a(); return !!(c && c.starter) };
  /* the opening is over once Day 1's Frases nuevas is done (or La Campaña is past day 1, or after day 30) */
  function opened176a() {
    try {
      const c = st.p122 && st.p122.campana; const d1 = c && c.days && c.days[1] && c.days[1].st;
      if (d1 && d1.frases) return true;
      const T = window.HZcampana124 && HZcampana124.today ? HZcampana124.today() : null;
      if (T && (T.day > 1 || T.done)) return true;
      if (window.HZflow164 && HZflow164.post30 && HZflow164.post30()) return true;
    } catch (_) { }
    return false;
  }
  /* is a creature fight on offer? (the route screen's own rule: a wild creature that can show up, or El Pelao / the Reto) */
  function fightOk176a() {
    try {
      const c = cr0176a(); if (!c || !c.starter) return true;            /* no starter: the pick is the step */
      const D = window.CR170DATA || {}, R = (D.routes || {}).monte_popa; if (!R) return false;
      const r = (c.routes || {}).monte_popa || {};
      if (!r.cleared && (r.n | 0) >= 4) return true;                     /* El Pelao waits */
      if (r.cleared) return true;                                       /* the Reto (rematch any time) */
      const SP = {}; (D.species || []).forEach(s => SP[s.id] = s);
      let nx = 1; try { if (window.HZcr170 && HZcr170._t && HZcr170._t.next) nx = +HZcr170._t.next() || 1 } catch (_) { }
      return (R.table || []).some(x => { const s = SP[x.sp]; return !!s && s.live !== false && s.catch !== false && ((s.step | 0) <= nx + 1 || !!(c.seen && c.seen[x.sp])) });
    } catch (_) { return false }
  }
  let nx0176a = null, lb0176a = null, go0176a = null;
  /* the creature bonus, or null. Only where fx164e1 itself would say «Hoy está hecho · sigue: …» (k "more"). */
  function dueFor176a(base) {
    try {
      if (!base || base.k !== "more") return null;
      if (!window.HZcr170 || typeof st === "undefined" || !st) return null;
      if (D176a.getElementById("cr170root")) return null;               /* already in the creature game */
      if (!opened176a()) return null;
      const s = S176a(); if (!s || s.done) return null;
      if (!fightOk176a()) return null;
      const p = starter176a() ? ES176a.fight : ES176a.pick;
      return { k: "cr176a", n: 0, es: p[0], en: p[1], done: false, starter: starter176a() };
    } catch (_) { return null }
  }
  const base176a = () => { try { return nx0176a ? nx0176a.call(window.HZflow164) : (window.HZflow164 ? HZflow164.next() : null) } catch (_) { return null } };
  const due176a = () => dueFor176a(base176a());

  /* ---------- open the hub ---------- */
  /* the ring goes back on the door once the menu is drawn (it can take a moment), and stays there through fx164e1's own
     «focus Siguiente paso» passes (200 / 500 ms after the menu); a player who already moved the ring keeps it where it is */
  function focusTile176a() {
    let n = 0, hits = 0;
    const tick = () => {
      try {
        const t = D176a.getElementById("tl176a"), a = D176a.activeElement;
        if (t && t.isConnected) {
          if (a !== t && (!a || a === D176a.body || a.id === "cont72" || !a.isConnected)) t.focus({ preventScroll: true });
          if (++hits < 5) setTimeout(tick, 220);
        } else if (n++ < 30) setTimeout(tick, 100);
      } catch (_) { }
    };
    setTimeout(tick, 60);
  }
  function toMenu176a() {
    try { if (window.HZmenu164 && HZmenu164.open) HZmenu164.open("top"); else openScreen(renderMenu) } catch (_) { try { toWorld() } catch (__) { } return }
    focusTile176a();
  }
  function open176a(from) {
    if (!window.HZcr170) return false;
    LOG176a.open++;
    const viaMenu = from === "menu" || !!D176a.querySelector("#view #m164");
    try {
      HZcr170.open();                                                    /* sets its own back to null */
      const S = HZcr170.state && HZcr170.state();
      if (S) S.back = viaMenu ? toMenu176a : null;                      /* null: Volver goes back to the barrio */
    } catch (e) { try { console.warn("creatures open", e) } catch (_) { } return false }
    return true;
  }

  /* ---------- 1. the ☰ menu door ---------- */
  function grid176a(g) {
    /* one column per visible door once the creature door is in (9 doors without fx175a's «Islas», 10 with it), so the door
       never wraps to a second row whichever steps ran before */
    const n = [...g.children].filter(b => b.matches && b.matches("button.t164") && getComputedStyle(b).display !== "none").length;
    if (n >= 9) {
      const v = "repeat(" + n + ",minmax(0,1fr))";
      if (g.style.getPropertyValue("grid-template-columns") !== v) g.style.setProperty("grid-template-columns", v, "important");
      g.classList.toggle("g10176a", n >= 10);
    } else if (g.style.getPropertyValue("grid-template-columns")) { g.style.removeProperty("grid-template-columns"); g.classList.remove("g10176a") }
  }
  function tile176a() {
    const v = V176a(), g = v && v.querySelector("#m164 .g164"); if (!g) return;
    let b = g.querySelector("#tl176a");
    if (!b) {
      b = D176a.createElement("button"); b.type = "button"; b.id = "tl176a"; b.className = "btn t164 hz-nogl tile174b tl176a"; b.dataset.en = ES176a.tile[1];
      const ic = svg176a("paw");
      b.innerHTML = (ic ? `<i class="ico174b x2" data-i="paw" aria-hidden="true">${ic}</i>` : "") + `<span class="s164">${ES176a.tile[0]}</span>`;
      b.setAttribute("aria-label", ES176a.tile[0] + " · " + ES176a.tile[1]);
      b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); open176a("menu") });
      g.appendChild(b); LOG176a.tile++;
    } else if (b !== g.lastElementChild) g.appendChild(b);           /* the creature door stays last, after «Islas» */
    grid176a(g);
  }

  /* ---------- 2. «Siguiente paso» ---------- */
  function wrap176a() {
    const F = window.HZflow164;
    if (F && !F.__z176a && typeof F.next === "function") {
      nx0176a = F.next; lb0176a = F.label; go0176a = F.go;
      F.next = function () { const b = nx0176a.apply(this, arguments); return dueFor176a(b) || b };
      F.label = function () { const d = due176a(); if (d) return { es: d.es, en: d.en, k: d.k, n: 0 }; return lb0176a.apply(this, arguments) };
      F.go = function (k) { if (k === "cr176a" || (!k && due176a())) { LOG176a.next++; return open176a("next") } return go0176a.apply(this, arguments) };
      F.due176a = due176a; F.__z176a = 1;
    }
    const n0 = window.HZnext;
    if (typeof n0 === "function" && !n0.__z176a) {
      const w = function () { try { if (due176a()) { LOG176a.next++; return open176a("next") } } catch (_) { } return n0.apply(this, arguments) };
      w.__z176a = 1; for (const k in n0) { try { w[k] = n0[k] } catch (_) { } } window.HZnext = w;
    }
    const s0 = window.HZstep;
    if (typeof s0 === "function" && !s0.__z176a) {
      const w = function () { try { const d = due176a(); if (d) return { k: "f164:cr176a", es: d.es, en: d.en } } catch (_) { } return s0.apply(this, arguments) };
      w.__z176a = 1; for (const k in s0) { try { w[k] = s0[k] } catch (_) { } } window.HZstep = w;
    }
  }
  /* labels fx164e1 draws from its own closure: swap the bonus text for the creature step (and back once it is done) */
  function swapTxt176a(el, d, sel) {
    if (!el) return;
    const s = el.querySelector(sel[0]), e = sel[1] ? el.querySelector(sel[1]) : null; if (!s) return;
    if (d) {
      if (s.textContent !== d.es) { if (el.dataset.o176a == null) el.dataset.o176a = (s.textContent || "") + "\u0001" + (e ? e.textContent : ""); s.textContent = d.es; if (e) e.textContent = d.en; LOG176a.label++ }
    } else if (el.dataset.o176a != null) {
      const o = String(el.dataset.o176a).split("\u0001"); s.textContent = o[0]; if (e && o.length > 1) e.textContent = o[1]; delete el.dataset.o176a;
    }
  }
  function labels176a() {
    const d = due176a();
    const ct = D176a.getElementById("cont72"); if (ct && ct.closest("#m164")) swapTxt176a(ct, d, [":scope>.s72", ":scope>.en154"]);
    const pc = D176a.getElementById("p122camp"); if (pc) swapTxt176a(pc, d, [":scope>b", ":scope>.en154"]);
    const h = D176a.getElementById("hudNext"); if (h) swapTxt176a(h, d, [".hn164"]);
    const cp = D176a.getElementById("cpn164");
    if (cp) { const L0 = (() => { try { return lb0176a ? lb0176a.call(window.HZflow164) : null } catch (_) { return null } })();
      if (d && L0) cp.childNodes.forEach(x => { if (x.nodeType === 3 && x.nodeValue.trim() === L0.es) { x.nodeValue = " " + d.es + " "; const en = cp.querySelector(".en154"); if (en) en.textContent = d.en } }) }
    const ob = D176a.getElementById("obj72");
    if (ob && d) { try { const L0 = lb0176a ? lb0176a.call(window.HZflow164) : null; if (L0 && L0.es) ob.querySelectorAll("*").forEach(x => { if (x.childNodes.length === 1 && x.firstChild.nodeType === 3 && x.firstChild.nodeValue.trim() === L0.es) x.firstChild.nodeValue = d.es }) } catch (_) { } }
  }

  /* one finished creature fight today ticks the step: won, caught, fled after the catch tries, or lost. Running away counts only
     after at least one answer in that fight (B at the first frame is not «una pelea») */
  function fight176a() {
    const R = D176a.getElementById("cr170root"); if (!R || R.dataset.scr !== "battle") return;
    const ph = R.dataset.ph || "";
    if (!/^(win|caught|flee|lose|ran)$/.test(ph)) return;
    if (ph === "ran") { let a = 0; try { const S = HZcr170.state().S; a = S ? (S.right | 0) + (S.wrong | 0) : 0 } catch (_) { } if (!a) return }
    const s = S176a(); if (s && !s.done) { s.done = true; s.t = Date.now(); LOG176a.done++; sv176a() }
  }

  /* ---------- 3. the old crew screen leaves the visible UI ---------- */
  function combo176a() {
    const v = V176a(); if (!v) return;
    v.querySelectorAll('#p129menu:not(.x176a),button[data-mod="pandilla"]:not(.x176a)').forEach(b => { b.classList.add("x176a"); b.hidden = true; b.tabIndex = -1; if (b.classList.contains("hz-pf")) b.classList.remove("hz-pf"); LOG176a.hid++ });
  }

  /* ---------- wiring ---------- */
  let q176a = 0;
  function pass176a() { q176a = 0; try { wrap176a() } catch (_) { } try { tile176a() } catch (_) { } try { combo176a() } catch (_) { } try { fight176a() } catch (_) { } try { labels176a() } catch (_) { } }
  const sched176a = () => { if (q176a) return; q176a = 1; requestAnimationFrame(pass176a) };
  function boot176a() {
    wrap176a();
    const v = V176a(); if (!v) { setTimeout(boot176a, 400); return }
    if (!boot176a.o) { boot176a.o = new MutationObserver(sched176a); boot176a.o.observe(v, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-ph", "data-scr"] }) }
    const hd = D176a.getElementById("hudNext"); if (hd && !boot176a.h) { boot176a.h = new MutationObserver(sched176a); boot176a.h.observe(hd, { childList: true, subtree: true, characterData: true }) }
    const ob = D176a.getElementById("obj72"); if (ob && !boot176a.b) { boot176a.b = new MutationObserver(sched176a); boot176a.b.observe(ob, { childList: true, subtree: true, characterData: true }) }
    pass176a();
  }
  if (D176a.readyState === "loading") D176a.addEventListener("DOMContentLoaded", boot176a); else boot176a();
  addEventListener("load", () => setTimeout(boot176a, 0));
  setTimeout(boot176a, 1600);                                          /* after fx164b / fx164e2 re-wrap HZnext on load */

  window.HZcr176a = { due: due176a, open: open176a, tile: tile176a, state: S176a, opened: opened176a, fightOk: fightOk176a, log: LOG176a, pass: pass176a, ES: ES176a };
})();
