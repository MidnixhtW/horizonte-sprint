/* HZcv07: the café ring and daily care.
   draw(b)             after every redraw of the café page: the six goods in a ring with their pictures, the glyphs
                       on the tray buttons, and the feedback for a good just added or a tray just served
   answer(r, id, q)    a care answer was judged: remembers a wrong one, starts Emily's reaction, answers the notice
   missed(id)          true when that answer of the question on screen was already tried and was wrong
   focus(q, id)        the button the pad stands on after a wrong answer: the first one still open
   care(q)             after every redraw of the care page: the place scene on a "where" question, and the animal's
                       reaction. q is the question on screen, or null on the day's result
   card(id, en)        the line an animal's card shows while today's care counts, as html, else ""
   goods, places       the drawings, by name
   The ring is live only on a page that has cv01 and cv02: they bring the stick and the buttons to a screen. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv07) return;

  /* clockwise, the first one up and to the right: leche is straight right, agua straight left */
  const RING = ["tinto", "leche", "azucar", "arepa", "agua", "pan"];
  /* the stick points once it is past ON and keeps pointing until it falls under OFF; a good keeps the pointer
     until the stick is EDGE degrees from it, six more than half its share of the ring */
  const ON = .55, OFF = .38, EDGE = 36, NEXT_MS = 1300, FRESH_MS = 900;
  const RIGHT = "¡Eso! Mira cómo se alegra.", ALMOST = "Casi, mi amor. Escucha otra vez.";
  /* "where" questions by row: the place each answer stands for, right answer first */
  const WHERE = { 1: ["shade", "sun", "house"], 6: ["house", "beach", "park"], 12: ["house", "beach", "street"] };

  const svg = (box, body) => '<svg viewBox="0 0 ' + box + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + body + "</svg>";
  const GOODS = {
    tinto: svg("24 24", '<path d="M9 2.5v3.5M13 1.5v4.5" stroke="#cfd8d6" stroke-width="1.6" stroke-linecap="round"/><path d="M17 11h1.6a2.4 2.4 0 0 1 0 4.8H17" fill="none" stroke="#efe6d6" stroke-width="2"/><rect x="5.5" y="8.5" width="12" height="10" rx="2.5" fill="#efe6d6"/><rect x="7" y="10" width="9" height="3" rx="1" fill="#3b2418"/><rect x="3.5" y="19.5" width="16" height="2.2" rx="1.1" fill="#b9ad98"/>'),
    leche: svg("24 24", '<path d="M7.5 3.5h9l-1.2 3.2V19a2 2 0 0 1-2 2h-2.6a2 2 0 0 1-2-2V6.7z" fill="#f4f6f8"/><rect x="8.7" y="11" width="6.6" height="4.4" fill="#7fb6d9"/><rect x="7" y="2.6" width="10" height="2.2" rx="1" fill="#b9c4cc"/>'),
    azucar: svg("24 24", '<rect x="6.5" y="4" width="5.6" height="5.6" rx=".8" fill="#ffffff"/><rect x="12" y="6" width="5.6" height="5.6" rx=".8" fill="#dfe7ec"/><path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z" fill="#c98b5a"/><rect x="8.5" y="19.4" width="7" height="2.2" rx="1" fill="#a06a3f"/>'),
    arepa: svg("24 24", '<ellipse cx="12" cy="17.5" rx="9.5" ry="3.4" fill="#b9ad98"/><ellipse cx="12" cy="13.2" rx="8" ry="5.8" fill="#d9ad4f"/><ellipse cx="12" cy="11.8" rx="8" ry="5.8" fill="#f3d98a"/><path d="M8 9.8l2.6 2.6M12 8.6l2.8 2.8M9.4 13.4l2 2" stroke="#b9822f" stroke-width="1.5" stroke-linecap="round"/>'),
    agua: svg("24 24", '<path d="M7.7 9.5h8.6l-.9 10.2H8.6z" fill="#58b7e6"/><path d="M6.8 3.5h10.4l-1.5 17h-7.4z" fill="#dff1f7" fill-opacity=".25" stroke="#cfe6ee" stroke-width="1.5" stroke-linejoin="round"/>'),
    pan: svg("24 24", '<path d="M2.5 13.5c0-4.4 4.2-6.5 9.5-6.5s9.5 2.1 9.5 6.5V17a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 17z" fill="#d49a55"/><path d="M2.5 14.5h19V17a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 17z" fill="#b67a3a"/><path d="M7.5 9.2l1.8 3.8M11.6 8.6l1.8 3.8M15.7 9.2l1.8 3.8" stroke="#8f5a26" stroke-width="1.5" stroke-linecap="round"/>')
  };
  const land = (sky, ground, body) => svg("48 32", '<rect width="48" height="32" fill="' + sky + '"/><rect y="21" width="48" height="11" fill="' + ground + '"/>' + body);
  const PLACES = {
    shade: land("#7fc4e8", "#6fae5a", '<ellipse cx="25" cy="26" rx="15" ry="3.6" fill="#3f7a3c"/><rect x="22" y="12" width="4" height="13" fill="#7a5230"/><circle cx="24" cy="10" r="9" fill="#2f7d46"/><circle cx="16.5" cy="13" r="5.5" fill="#37904f"/><circle cx="31.5" cy="13" r="5.5" fill="#37904f"/>'),
    sun: land("#9ad4f2", "#e3c178", '<circle cx="24" cy="10" r="6" fill="#ffd34d"/><path d="M24 1v2.4M24 16.6V19M15 10h2.4M30.6 10H33M17.6 3.6l1.7 1.7M28.7 14.7l1.7 1.7M30.4 3.6l-1.7 1.7M19.3 14.7l-1.7 1.7" stroke="#ffd34d" stroke-width="1.6" stroke-linecap="round"/><path d="M7 26h9M30 28h11M18 30h8" stroke="#c9a257" stroke-width="1.4" stroke-linecap="round"/>'),
    house: land("#7fc4e8", "#b9a27c", '<rect x="12" y="13" width="24" height="15" fill="#f0d9a8"/><path d="M9 14L24 4l15 10z" fill="#b5533c"/><rect x="21" y="18" width="6" height="10" fill="#7a5230"/><circle cx="25.6" cy="23" r=".7" fill="#f6d79c"/><rect x="14.5" y="17" width="4.5" height="4.5" fill="#5d8fa8"/><rect x="29" y="17" width="4.5" height="4.5" fill="#5d8fa8"/>'),
    beach: land("#8fd0f0", "#ecd592", '<rect y="15" width="48" height="6" fill="#2f8fc2"/><path d="M0 21q6-2 12 0t12 0 12 0 12 0v2H0z" fill="#ecd592"/><path d="M34 27c-1-7 0-12 2-15" fill="none" stroke="#7a5230" stroke-width="2"/><path d="M36 12c-4-3-8-2-10 1 4-1 7 0 10-1zM36 12c4-3 8-2 10 1-4-1-7 0-10-1zM36 12c0-4-2-7-6-8 2 3 3 5 6 8z" fill="#2f7d46"/>'),
    park: land("#7fc4e8", "#6fae5a", '<path d="M0 27q14-5 48-2v7H0z" fill="#d8c08a"/><circle cx="38" cy="11" r="6.5" fill="#2f7d46"/><rect x="36.6" y="15" width="2.8" height="8" fill="#7a5230"/><rect x="8" y="16" width="18" height="2.4" fill="#8a5a33"/><rect x="8" y="12" width="18" height="2.4" fill="#8a5a33"/><path d="M10 18.4V23M24 18.4V23M9 12v6" stroke="#5e3d22" stroke-width="1.8"/>'),
    street: land("#7fc4e8", "#565c66", '<rect x="0" y="9" width="14" height="12" fill="#e8b98a"/><rect x="14" y="6" width="15" height="15" fill="#9fc3b3"/><rect x="29" y="10" width="19" height="11" fill="#e3c178"/><rect x="4" y="13" width="4" height="8" fill="#7a5230"/><rect x="19" y="11" width="5" height="4" fill="#5d8fa8"/><rect x="36" y="14" width="4" height="7" fill="#7a5230"/><path d="M2 26.5h8M16 26.5h8M30 26.5h8M44 26.5h4" stroke="#f1f5f9" stroke-width="1.4"/><circle cx="12" cy="29" r="2" fill="#f6d79c"/>')
  };

  /* the game hands a screen a pad with every value at rest, so the stick is read from the browser's own list, kept
     from before the game loaded */
  const pads0 = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : null;
  function stick() {
    const o = { x: 0, y: 0, m: 0, step: 0 };
    let list = [];
    try { list = pads0 ? pads0() : [] } catch (_) {}
    for (const g of list) {
      if (!g || g.connected === false) continue;
      const x = g.axes[0] || 0, y = g.axes[1] || 0, m = Math.hypot(x, y), b = g.buttons || [];
      if (m > o.m) { o.x = x; o.y = y; o.m = m }
      if (b[14] && b[14].pressed) o.step = -1; else if (b[15] && b[15].pressed) o.step = 1;
    }
    return o;
  }

  const cv = () => W.HZcv;
  const hooks = () => !!cv() && cv().has("cv01") && cv().has("cv02");
  const calm = () => !cv() || cv().calm();
  const tick = () => { if (cv()) cv().rumble(14, 0, .22) };
  const byPad = () => { if (!cv().pad()) D.body.dataset.input = "pad" };
  function click(id) {
    const e = D.querySelector('#hzr [data-hzr="' + id + '"]:not([disabled])');
    if (e) e.click();
    return !!e;
  }
  /* A and B as the pad has them after a swap in the settings */
  function face(k) {
    try { const c = st.vida.config; if (c && c.swapAB) return k === "A" ? "B" : "A" } catch (_) {}
    return k;
  }
  function chip(btn, glyph) {
    if (!btn || btn.querySelector(".g07")) return;
    const k = D.createElement("kbd");
    k.className = "g07 g07-" + glyph.toLowerCase(); k.textContent = glyph; k.setAttribute("aria-hidden", "true");
    btn.classList.add("has07"); btn.insertBefore(k, btn.firstChild);
  }
  function nudge(el) {
    if (el && el.animate && !calm()) el.animate([{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "0" }], { duration: 160 });
  }

  /* ---- café ---- */

  const ring = { b: null, index: -1, k: "", hot: false, n: 0, served: false, loop: false, drawn: 0 };
  const job = () => D.querySelector("#hzr .vida-job.cv07");
  function shift() {
    try { const a = st.vida.activity; return a && a.kind === "cafe" && job() ? a : null } catch (_) { return null }
  }

  function mark(root) {
    const box = root.querySelector(".ring07");
    if (!box) return;
    for (const e of box.querySelectorAll(".vida-btn")) e.classList.toggle("on07", e.dataset.hzr === "item-" + ring.k);
    const hub = box.querySelector(".hub07"), i = RING.indexOf(ring.k);
    if (hub) { hub.classList.toggle("on07", i >= 0); if (i >= 0) hub.style.setProperty("--a07", i * 60 + 30 + "deg") }
  }
  function point(k) {
    if (k === ring.k) return;
    ring.k = k;
    const root = job();
    if (root) mark(root);
    if (k) tick();
  }
  /* runs while the ring is on screen: the good the stick points at, by angle, with nothing in between */
  function aim() {
    const root = job();
    if (!root || !root.querySelector(".ring07")) { ring.loop = false; ring.hot = false; return }
    const s = stick();
    ring.hot = s.m >= (ring.hot ? OFF : ON);
    if (ring.hot) {
      byPad();
      /* clockwise from straight up */
      const deg = (Math.atan2(s.x, -s.y) * 180 / Math.PI + 360) % 360, cur = RING.indexOf(ring.k);
      const off = cur < 0 ? 180 : Math.abs((deg - (cur * 60 + 30) + 540) % 360 - 180);
      if (off > EDGE) point(RING[Math.floor(deg / 60) % 6]);
    }
    requestAnimationFrame(aim);
  }

  function dress(root, b) {
    const box = root.querySelector(".vida-items");
    if (box) {
      box.classList.add("ring07");
      RING.forEach((k, i) => {
        const e = box.querySelector('[data-hzr="item-' + k + '"]');
        if (!e) return;
        const name = e.querySelector("b"), en = e.querySelector("small"), text = name ? name.textContent : "";
        const a = (i * 60 - 60) * Math.PI / 180;
        e.style.setProperty("--x07", Math.cos(a).toFixed(3));
        e.style.setProperty("--y07", Math.sin(a).toFixed(3));
        e.innerHTML = '<i class="pic07">' + GOODS[k] + "</i><b></b>";
        e.lastChild.textContent = text.slice(text.indexOf(" ") + 1);
        if (en) e.appendChild(en);
      });
      const hub = D.createElement("div");
      hub.className = "hub07"; hub.setAttribute("aria-hidden", "true"); hub.innerHTML = "<i></i>";
      box.appendChild(hub);
    }
    root.querySelectorAll(".vida-tray>span:not(.vida-empty)>i").forEach((e, i) => {
      if (GOODS[b.tray[i]]) { e.className = "pic07"; e.innerHTML = GOODS[b.tray[i]] }
    });
    chip(root.querySelector('[data-hzr="undo"]'), "RT");
    chip(root.querySelector('[data-hzr="serve"]'), "RB");
    chip(root.querySelector('[data-hzr="next"]'), face("A"));
    const foot = root.parentNode.querySelector(":scope>footer");
    if (foot && W.HZcv03b) foot.innerHTML = W.HZcv03b.hints(b.last
      ? [["A", "Siguiente", "Next"], "b"]
      : [["LS", "Apuntar", "Point"], ["A", "A la bandeja", "Onto the tray"], ["RT", "Quitar", "Take back"], ["RB", "Servir", "Serve"], "b", "x", "y", "lb"]);
  }

  function draw(b) {
    const root = D.querySelector("#hzr .vida-job");
    if (!root || !b || !hooks()) return;
    root.classList.add("cv07");
    const my = ++ring.drawn;
    if (ring.b !== b || ring.index !== b.index) Object.assign(ring, { b, index: b.index, k: "", n: b.tray.length, served: !!b.last });
    dress(root, b);
    mark(root);
    if (b.tray.length > ring.n && !b.last) cv().fb("s", { el: root.querySelector(".vida-tray>span:last-child"), dir: [0, -4] });
    ring.n = b.tray.length;
    if (b.last && !ring.served) {
      ring.served = true;
      if (b.last.ok) cv().fb("m", { num: "+$" + b.last.tip, at: root.querySelector(".vida-jobbar span"), el: root.querySelector(".vida-feedback") });
      else nudge(root.querySelector(".vida-feedback"));
    }
    /* a happy customer makes room for the next one; a wrong tray waits to be read */
    if (b.last && b.last.ok) {
      const index = b.index;
      setTimeout(() => { if (my === ring.drawn && shift() === b && b.last && b.index === index && !D.hidden) click("next") }, NEXT_MS);
    }
    if (!ring.loop && root.querySelector(".ring07")) { ring.loop = true; requestAnimationFrame(aim) }
  }

  /* A, RT and RB work the tray; the triggers do nothing once it is served; every other button is the page's own */
  function cafePad(i) {
    const b = shift();
    byPad();
    if (b.last) { if (i === 0) click("next"); return i === 0 || (i >= 5 && i <= 7) }
    if (i === 0) { if (!ring.k || !click("item-" + ring.k)) nudge(D.querySelector("#hzr .hub07")) }
    else if (i === 7) click("undo");
    else if (i === 5) click("serve");
    else if (i !== 6) return false;
    return true;
  }
  /* the stick points by its angle in aim(); here only the D-pad steps round the ring */
  function cafeDir(d) {
    const b = shift(), s = stick();
    if (b.last || !s.step || (d !== "left" && d !== "right")) return true;
    const i = RING.indexOf(ring.k);
    point(RING[i < 0 ? (s.step > 0 ? 0 : 5) : (i + s.step + 6) % 6]);
    return true;
  }

  /* ---- daily care ---- */

  const care0 = () => { try { return W.HZShopCore.state(st).care } catch (_) { return null } };
  const turn = c => c ? c.day + ":" + c.pet + ":" + c.index : "";
  let felt = null, spot = -1;

  function tried() {
    const s = cv().S(), k = turn(care0());
    return s.c7 && s.c7.k === k ? s.c7.m : [];
  }
  function missed(id) { try { return tried().indexOf(id) >= 0 } catch (_) { return false } }
  function answer(r, id, q) {
    felt = { right: !!r.right, t: performance.now() };
    if (r.right) { try { cv().say(RIGHT) } catch (_) {} return RIGHT }
    /* the question is still the one that was asked: a wrong answer does not move on */
    const s = cv().S(), k = turn(care0());
    if (!s.c7 || s.c7.k !== k) s.c7 = { k, m: [] };
    if (s.c7.m.indexOf(id) < 0) s.c7.m.push(id);
    /* Emily says it again after the nudge; a line with no recording is skipped */
    try { W.HZv184w.chain([ALMOST, q.prompt], () => !!D.querySelector("#hzr .shop-care")) } catch (_) {}
    return ALMOST;
  }
  function focus(q, id) {
    const open = q.options.find(o => !missed(o.id));
    return open ? "answer-" + open.id : id;
  }
  function card(id, en) {
    const c = care0();
    let today = 0;
    try { today = W.HZShopCore.careDay(st) } catch (_) {}
    if (!c || c.pet !== id || c.index < 3 || c.day !== today) return "";
    return '<p class="cared07">Bien cuidado hoy: te ayuda una vez y media hasta mañana.' + (en ? '<small lang="en">Well cared for today: it helps you one and a half times until tomorrow.</small>' : "") + "</p>";
  }

  const spots = () => D.querySelector("#hzr .shop-care .spots07");
  function stand(to) {
    const row = spots();
    if (!row) return;
    spot = to;
    row.dataset.at = to;
    for (const e of row.querySelectorAll(".spot07")) e.classList.toggle("at07", +e.dataset.slot === to);
  }
  function scene(box, q, where) {
    const row = box.querySelector(".shop-care-answers");
    if (!row) return null;
    box.classList.add("place07");
    row.classList.add("spots07");
    q.options.forEach((o, i) => {
      const e = row.querySelector('[data-hzr="answer-' + o.id + '"]');
      if (!e) return;
      e.classList.add("spot07"); e.dataset.slot = i;
      e.insertAdjacentHTML("afterbegin", '<i class="pic07">' + PLACES[where[o.id]] + "</i>");
    });
    const pet = D.createElement("canvas");
    pet.className = "pet07"; pet.width = 154; pet.height = 116; pet.setAttribute("aria-hidden", "true");
    row.appendChild(pet);
    try { W.HZArte.shopPreview(pet, care0().pet) } catch (_) {}
    /* with a mouse, or on a page where the stick only moves the focus, the animal goes where the focus is */
    row.addEventListener("focusin", e => { const s = e.target.closest && e.target.closest(".spot07"); if (s) stand(+s.dataset.slot) });
    const at = hooks() ? null : row.querySelector(".spot07.hzr-focus");
    stand(at ? +at.dataset.slot : -1);
    return pet;
  }
  function react(el) {
    const f = felt;
    felt = null;
    if (!f || !el || performance.now() - f.t > FRESH_MS) return;
    if (f.right) {
      cv().fb("s", { num: "♥", at: el, color: "#ff8fa3" });
      if (!calm() && el.animate) el.animate([{ translate: "0 0" }, { translate: "0 -16px" }, { translate: "0 0" }, { translate: "0 -7px" }, { translate: "0 0" }], { duration: 420, easing: "ease-out" });
    } else if (!calm() && el.animate) {
      el.animate([{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "9deg" }, { rotate: "-6deg" }, { rotate: "0deg" }], { duration: 380 });
    }
  }
  function care(q) {
    const box = D.querySelector("#hzr .shop-care");
    if (!box) return;
    const where = q && WHERE[q.id];
    const pet = where ? scene(box, q, where) : null;
    react(pet || box.querySelector(".shop-media canvas"));
  }

  const placeLive = () => !!spots() && hooks();
  function placePad(i) {
    if (i !== 0) return false;
    byPad();
    const e = spot >= 0 && spots().querySelector('.spot07[data-slot="' + spot + '"]');
    if (e && !e.disabled) e.click(); else nudge(spots().querySelector(".pet07"));
    return true;
  }
  /* left, up and right are the three places; down walks back to the start */
  function placeDir(d) {
    const to = d === "left" ? 0 : d === "up" ? 1 : d === "right" ? 2 : -1;
    const e = to >= 0 && spots().querySelector('.spot07[data-slot="' + to + '"]');
    if (to >= 0 && (!e || e.disabled)) return true;
    if (to !== spot) { stand(to); tick() }
    return true;
  }

  if (cv()) {
    cv().keys("cafe", { on: () => !!shift() && hooks(), pad: cafePad, dir: cafeDir });
    cv().keys("care", { on: placeLive, pad: placePad, dir: placeDir });
  }
  /* A new page waits until the pad is let go, except in a fight. The thumb rests on the stick here as well: it is
     pointing at the next good, or at the place the animal goes. */
  if (W.HZcv02 && typeof W.HZcv02.live === "function") {
    const live0 = W.HZcv02.live;
    W.HZcv02.live = () => live0() || (hooks() && (!!shift() || !!spots()));
  }

  W.HZcv07 = { draw, answer, missed, focus, care, card, goods: GOODS, places: PLACES, ring: RING, where: WHERE, lines: { right: RIGHT, almost: ALMOST }, state: () => ({ k: ring.k, hot: ring.hot, spot }) };
})();
