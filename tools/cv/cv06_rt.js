/* HZcv06: a lost lantern is found by the sentence that says where it is.
   place(id, s, p)   the square of lantern id for the story day; p, the stored one, when there is nothing to choose
   keeps(id, p)      true when p is a square chosen here
   veil(id)          true while the lantern is not drawn as a chest
   clue(o, p)        X on a lantern goal: says the sentence again. False once the lantern is in sight, or when the
                     search has gone on long enough for the path to come back
   line(id, or)      the Spanish sentence for lantern id, or the second argument when there is none
   story()           Jairo's line in the story with the place in it; null when no place was chosen
   found(id)         a lantern was picked up
   table(all)        every sentence with its doors and the squares it can use now
   plan(day, all)    where the four lanterns would be on that day; nothing is stored
                     all: with the grass rows, which otherwise need cv05b in the page
   state()           what is stored, and which lanterns are in sight
   K                 the numbers

   Stored in st.cv.sena, per lantern: d the day it was placed, r its sentence, p its square, n steps searched since
   the sentence was first heard, h 1 when the English was shown. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv06 || !W.HZcv) return;

  const K = {
    near: 2,            /* squares from which the lantern comes into view */
    auto: 150,          /* steps of searching after which X adds the English */
    path: 300,          /* steps after which X draws the path again */
    hold: 550,          /* ms X is held for the English */
    lo: 3, hi: 9,       /* a square between two doors is this far from each */
    grow: 2,            /* how far the box between two doors reaches past them */
    reach: 3,           /* and how far from the middle of the two a square may be */
    far: 10,            /* a grass square is at most this far from its building */
    pick: 6             /* squares a sentence chooses from */
  };
  const PLACES = { plaza: "fin", iglesia: "gym", tienda: "bx", taller: "motor", muelle: "casa_muelle" };
  const IDS = ["lantern", "hunt1", "hunt2", "hunt3"];
  const SALT = { lantern: 0, hunt1: 1, hunt2: 0, hunt3: 2 };
  /* a row with a and b is half way between two doors; a row with grass is in the tall grass nearest that building */
  const SPOTS = {
    lantern: [
      { k: "farol", a: "plaza", b: "iglesia", es: "El farol está entre la plaza y la iglesia.", en: "The lantern is between the plaza and the church." }
    ],
    hunt1: [
      { k: "plaza_iglesia", a: "plaza", b: "iglesia", es: "Hay uno entre la plaza y la iglesia.", en: "There's one between the plaza and the church." },
      { k: "monte_plaza", grass: "plaza", es: "Hay uno en el monte, cerca de la plaza.", en: "There's one in the tall grass, near the plaza." }
    ],
    hunt2: [
      { k: "iglesia_tienda", a: "iglesia", b: "tienda", es: "Hay uno entre la iglesia y la tienda.", en: "There's one between the church and the shop." }
    ],
    hunt3: [
      { k: "taller_muelle", a: "taller", b: "muelle", es: "Hay uno entre el taller y el muelle.", en: "There's one between the workshop and the dock." },
      { k: "monte_taller", grass: "taller", es: "Hay uno en el monte, al lado del taller.", en: "There's one in the tall grass, beside the workshop." }
    ]
  };
  const JAIRO = ["Encontré una cuerda rota. ", " ¿Lo buscas?", "I found a broken rope. ", " Will you look for it?"];

  const shown = {};
  let barWas = null, holdTimer = 0, bannerEl = null;

  function vida() {
    try { return W.HZVida && W.HZVida.enabled() ? W.HZVida.debug.S() : null } catch (_) { return null }
  }
  function store() {
    const c = W.HZcv.S();
    if (!c.sena || typeof c.sena !== "object") c.sena = {};
    for (const f of ["d", "r", "p", "n", "h"]) if (!c.sena[f] || typeof c.sena[f] !== "object") c.sena[f] = {};
    return c.sena;
  }
  function active(id, s) {
    s = s || vida();
    if (!s) return false;
    if (id === "lantern") return s.step === 3 && !(s.found || []).includes(id);
    return !!s.side && s.side.id === "hunt" && !(s.side.found || []).includes(id);
  }

  const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  const tile = (x, y) => (MAP[y] ? MAP[y][x] : undefined);
  const walk = t => !!t && !solid(t) && t !== "D";
  const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const sides = (x, y) => SIDES.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => walk(tile(a, b)));

  /* every square that can be walked to from (x0, y0); with a square to leave out, stops once all of want are met */
  function flood(x0, y0, out, want) {
    const seen = new Set([y0 * MW + x0]), q = [[x0, y0]];
    let left = want ? want.length : -1;
    for (let h = 0; h < q.length && left !== 0; h++) {
      for (const [x, y] of sides(q[h][0], q[h][1])) {
        const k = y * MW + x;
        if (seen.has(k) || k === out) continue;
        seen.add(k); q.push([x, y]);
        if (want && want.includes(k)) left--;
      }
    }
    return seen;
  }
  /* a chest is solid: true when one on this square would cut one side of it off from another */
  function cuts(x, y) {
    const n = sides(x, y);
    if (n.length < 2) return true;
    const want = n.slice(1).map(([a, b]) => b * MW + a), seen = flood(n[0][0], n[0][1], y * MW + x, want);
    return want.some(k => !seen.has(k));
  }
  function fits(x, y, kind, reach) {
    if (!(x > 1 && y > 1 && x < MW - 1 && y < MH - 1) || tile(x, y) !== kind || doorAdj(x, y)) return false;
    /* where a neighbour lives, not where they wander: the same squares come out whenever this is asked */
    if (NPCS.some(n => (n.hx == null ? n.x : n.hx) === x && (n.hy == null ? n.y : n.hy) === y)) return false;
    const n = sides(x, y);
    return n.length >= 2 && n.some(([a, b]) => reach.has(b * MW + a)) && !cuts(x, y);
  }

  function door(name) {
    const b = BUILD.find(b => b.id === PLACES[name]);
    return b ? { x: b.dx, y: b.dy } : null;
  }
  function squares(row, reach) {
    reach = reach || flood(P.x, P.y, -1);
    const out = [];
    if (row.grass) {
      const g = door(row.grass), all = Object.keys(PLACES).map(door).filter(Boolean);
      if (!g) return out;
      for (let y = g.y - K.far; y <= g.y + K.far; y++) for (let x = g.x - K.far; x <= g.x + K.far; x++) {
        const q = { x, y }, d = cheb(q, g);
        if (d > K.far || all.some(o => cheb(q, o) < d) || !fits(x, y, ",", reach)) continue;
        out.push({ x, y, d });
      }
    } else {
      const a = door(row.a), b = door(row.b);
      if (!a || !b) return out;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mid = { x: Math.round(mx), y: Math.round(my) };
      for (let y = Math.min(a.y, b.y) - K.grow; y <= Math.max(a.y, b.y) + K.grow; y++)
        for (let x = Math.min(a.x, b.x) - K.grow; x <= Math.max(a.x, b.x) + K.grow; x++) {
          const q = { x, y }, da = cheb(q, a), db = cheb(q, b);
          if (da < K.lo || da > K.hi || db < K.lo || db > K.hi || cheb(q, mid) > K.reach || !fits(x, y, ".", reach)) continue;
          out.push({ x, y, d: (x - mx) * (x - mx) + (y - my) * (y - my) });
        }
    }
    out.sort((p, q) => p.d - q.d || p.y - q.y || p.x - q.x);
    return out.slice(0, K.pick).map(q => ({ x: q.x, y: q.y }));
  }
  function rowsOf(id, all) { return SPOTS[id].filter(r => !r.grass || all || W.HZcv.has("cv05b")) }
  /* the row turns with the day; inside a row the square moves on each time the row comes round */
  function choose(id, day, taken, all, reach) {
    const rows = rowsOf(id, all), n = rows.length;
    for (let i = 0; i < n; i++) {
      const row = rows[(day + i) % n];
      const list = squares(row, reach).filter(q => !taken.some(t => t.x === q.x && t.y === q.y));
      if (list.length) return { row, at: list[(Math.floor(day / n) + SALT[id]) % list.length] };
    }
    return null;
  }

  function rowOf(id, s) {
    const c = store(), at = c.p[id];
    s = s || vida();
    const p = s && s.spots && s.spots[id];
    if (!c.r[id] || !at || !p || p.x !== at[0] || p.y !== at[1]) return null;
    return SPOTS[id].find(r => r.k === c.r[id]) || null;
  }
  function forget(id) { const c = store(); for (const f of ["d", "r", "p", "n", "h"]) delete c[f][id] }

  function place(id, s, p) {
    try {
      if (!SPOTS[id] || shown[id]) return p;
      const c = store(), day = s.day, at = c.p[id], row = c.r[id] && SPOTS[id].find(r => r.k === c.r[id]);
      /* a search that has begun keeps its square over midnight */
      if (row && at && (c.d[id] === day || (c.n[id] != null && active(id, s))) && tile(at[0], at[1]) === (row.grass ? "," : ".")) {
        if (!p || p.x !== at[0] || p.y !== at[1]) p = s.spots[id] = { x: at[0], y: at[1] };
        return p;
      }
      /* only squares that hold for today are in the way: the others are chosen again in this same pass */
      const held = k => (shown[k] && s.spots[k]) || (c.p[k] && (c.d[k] === day || (c.n[k] != null && active(k, s))) && { x: c.p[k][0], y: c.p[k][1] });
      const taken = IDS.filter(k => k !== id).map(held).filter(Boolean);
      const got = choose(id, day, taken, false);
      forget(id);
      if (!got) return p;
      c.d[id] = day; c.r[id] = got.row.k; c.p[id] = [got.at.x, got.at.y];
      return (s.spots[id] = { x: got.at.x, y: got.at.y });
    } catch (e) { console.warn("HZcv06 place", e); return p }
  }
  function keeps(id, p) {
    const at = store().p[id];
    return !!at && !!p && p.x === at[0] && p.y === at[1] && !!store().r[id];
  }
  function veil(id) { return !shown[id] && keeps(id, (vida() || W.HZVida.debug.S()).spots[id]) }
  function line(id, or) { const r = rowOf(id); return r ? r.es : or }

  /* The game's own toast waits until the hero stands still and gets English word notes under it. This banner is
     the same box, shown at once and left alone by the notes: their English would give the place away. */
  function banner(text) {
    if (bannerEl) bannerEl.remove();
    const d = bannerEl = D.createElement("div");
    d.className = "toast hz-nogl";
    d.setAttribute("role", "status");
    d.textContent = text;
    D.body.appendChild(d);
    setTimeout(() => d.remove(), 2800);
  }

  function ensure() { try { W.HZVida.debug.ensureSpots() } catch (e) { console.warn("HZcv06 spots", e) } }
  function chestAt(id) { return CHESTS.findIndex(c => c.id === "vida_" + id) }
  function hide(id) {
    const i = chestAt(id);
    if (i >= 0) {
      const c = CHESTS[i];
      CHESTS.splice(i, 1);
      if (tile(c.x, c.y) === "T") MAP[c.y][c.x] = shown[id] || ".";
    }
    delete shown[id];
  }
  /* the chest is put on the map; not while somebody stands on its square */
  function reveal(id, quiet) {
    const s = vida(), p = s && s.spots[id];
    if (!p || shown[id] || (P.x === p.x && P.y === p.y) || npcAt(p.x, p.y)) return false;
    shown[id] = tile(p.x, p.y);
    ensure();
    if (chestAt(id) < 0) { delete shown[id]; return false }
    if (!quiet) {
      W.HZcv.fb("s", { flash: "#ffe08a" });
      W.HZcv.rumble(60, .5, .6);
      banner("¡Ahí está el farol!");
    }
    paint();
    return true;
  }
  function look() {
    const s = vida();
    if (!s || mode !== "world") return;
    for (const id of IDS) {
      if (shown[id] || !active(id, s) || !rowOf(id, s)) continue;
      if (cheb(P, s.spots[id]) <= K.near) reveal(id);
    }
  }

  /* the lantern goal on the bar, when it has a sentence */
  function current() {
    const s = vida();
    if (!s) return null;
    let o = null;
    try { o = W.HZVida.objective() } catch (_) {}
    const id = o && o.spot;
    return id && SPOTS[id] && active(id, s) && rowOf(id, s) ? id : null;
  }
  function english() {
    try { return W.HZBarrioRebuild.assist() !== "spanish" } catch (_) { return true }
  }
  function glyph() {
    try { return st.vida.config.swapXY ? "Y" : "X" } catch (_) { return "X" }
  }
  function paint() {
    const id = current(), hidden = !!id && !shown[id];
    let html = "";
    if (id && store().h[id]) html = '<span class="sena06" lang="en">' + rowOf(id).en + "</span>";
    else if (hidden) html = '<span class="sena06"><kbd>' + glyph() + "</kbd>Mantén: inglés" + (english() ? ' <small lang="en">Hold for English</small>' : "") + "</span>";
    D.body.classList.toggle("hzcv06-on", hidden);
    if (html === barWas) return;
    barWas = html;
    W.HZcv.bar("clue", html);
  }

  function help(id) {
    const c = store();
    if (c.h[id]) return;
    c.h[id] = 1;
    paint();
    try { save() } catch (_) {}
  }
  function padNow() {
    try {
      const m = W.HZpadM, all = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const g of all) if (g && g.connected && (!m || g.index === m.index)) return g;
      return m || null;
    } catch (_) { return W.HZpadM || null }
  }
  /* X and Y can be swapped in the settings, so the button that is down when the clue is asked for is the one watched */
  function watchHold(id) {
    clearInterval(holdTimer);
    if (!W.HZcv.pad()) return;
    const g = padNow(), i = g ? [2, 3].find(k => g.buttons[k] && g.buttons[k].pressed) : undefined;
    if (i === undefined) return;
    const t0 = performance.now();
    holdTimer = setInterval(() => {
      const now = padNow();
      if (!now || !now.buttons[i] || !now.buttons[i].pressed || mode !== "world") { clearInterval(holdTimer); return }
      if (performance.now() - t0 < K.hold) return;
      clearInterval(holdTimer);
      if (current() === id) { help(id); W.HZcv.rumble(25, 0, .35) }
    }, 40);
  }

  function clue(o, p) {
    try {
      const id = o && o.spot, row = id && SPOTS[id] ? rowOf(id) : null;
      if (!row || shown[id]) return false;
      const c = store();
      if (c.n[id] == null) c.n[id] = 0;
      if (c.n[id] >= K.path) {
        c.h[id] = 1;
        if (reveal(id, true)) return false;
      }
      if (c.n[id] >= K.auto) help(id);
      W.HZcv.say(row.es);
      banner("Tío Jairo: «" + row.es + "»");
      watchHold(id);
      paint();
      return true;
    } catch (e) { console.warn("HZcv06 clue", e); return false }
  }

  function story() {
    ensure();
    const r = rowOf("lantern");
    return r ? { es: JAIRO[0] + r.es + JAIRO[1], en: JAIRO[2] + r.en + JAIRO[3] } : null;
  }

  function found(id) {
    const c = store(), row = rowOf(id);
    if (row) { try { W.HZVida.remember("cv06_" + row.k, true, !!c.h[id]) } catch (_) {} }
    delete c.n[id]; delete c.h[id];
    if (shown[id]) hide(id);
    W.HZcv.fb("l", { num: "\u2713", color: "#ffe08a", flash: "#ffe08a" });
    setTimeout(paint, 0);
  }

  function table(all) {
    const reach = flood(P.x, P.y, -1), out = {};
    for (const id of IDS) out[id] = rowsOf(id, all).map(r => ({
      k: r.k, es: r.es, en: r.en, a: r.a || null, b: r.b || null, grass: r.grass || null,
      doors: [r.a, r.b, r.grass].filter(Boolean).map(door), squares: squares(r, reach)
    }));
    return out;
  }
  function plan(day, all) {
    const reach = flood(P.x, P.y, -1), taken = [], out = {};
    for (const id of IDS) {
      const got = choose(id, day, taken, all, reach);
      out[id] = got ? { k: got.row.k, es: got.row.es, x: got.at.x, y: got.at.y } : null;
      if (got) taken.push(got.at);
    }
    return out;
  }
  function state() { return { shown: Object.keys(shown), sena: JSON.parse(JSON.stringify(store())), goal: current() } }

  W.HZcv06 = { place, keeps, veil, clue, line, story, found, table, plan, state, K };

  /* the game put its chests down before this file was read */
  function start() {
    if (!W.HZVida || !W.HZVida.debug) return;
    for (const id of IDS) hide(id);
    ensure();
    /* a route to a lantern kept from an older save would lead straight to it */
    try { if (st.nav && st.nav.vidaSpot && veil(st.nav.vidaSpot)) clearNav() } catch (_) {}
    paint();
  }

  const arrive0 = arrive;
  arrive = function () {
    const r = arrive0.apply(this, arguments);
    try {
      const id = mode === "world" ? current() : null, c = store();
      if (id && !shown[id] && c.n[id] != null) c.n[id]++;
      look();
    } catch (e) { console.warn("HZcv06 step", e) }
    return r;
  };

  /* A on a square that hides a lantern does what A does on any empty square. The story lantern has no hook of its
     own in the game, so its pick-up is noticed here. */
  const interact0 = interact;
  interact = function () {
    const s = vida();
    if (!s || mode !== "world" || dlgOpen) return interact0.apply(this, arguments);
    look();
    const f = facing(), had = (s.found || []).includes("lantern"), kept = [];
    for (const id of IDS) {
      const p = s.spots[id];
      if (p && p.x === f.x && p.y === f.y && veil(id)) { kept.push([id, p]); s.spots[id] = { x: -9, y: -9 } }
    }
    try { return interact0.apply(this, arguments) }
    finally {
      for (const [id, p] of kept) s.spots[id] = p;
      if (!had && (s.found || []).includes("lantern")) found("lantern");
    }
  };

  const hud0 = updHud;
  updHud = function () {
    const r = hud0.apply(this, arguments);
    try { paint() } catch (_) {}
    return r;
  };

  W.HZcv.on("day", () => {
    for (const id of IDS) if (shown[id] && !active(id)) hide(id);
    ensure();
    paint();
  });

  try { start() } catch (e) { console.warn("HZcv06", e) }
})();
