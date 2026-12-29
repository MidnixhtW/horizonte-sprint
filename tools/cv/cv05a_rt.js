/* HZcv05a: one health bar for the map and the fights.
   The carried health is st.cv.hp. A save with no value yet is at full health. st.cv.lv is the last Rango seen.

   K                 floor (share of the maximum a story or side-job fight never starts below), low (share under
                     which the bar pulses), perRank and rankCap (what Rango adds to the maximum)
   rank()            what Rango adds to the maximum
   max()             the maximum, Rango included
   hp()              carried health, from 1 to max()
   set(v)            stores a carried value
   fill(why)         carried health to the maximum; "bed", "meal" or "rank" also says so on screen.
                     A fight left unfinished is topped up too, so the bed is never wasted.
   start(side, max, retries)   the health a fight starts with: a story (false) or side-job (true) fight never
                     below the floor, a rematch after a loss full, and any other kind of fight (side is a name)
                     exactly what is carried
   keep(b)           the fight b was won or ended in peace: what is left is carried from here on
   day(minutes)      the story day changed after the clock was moved that far in one go
   shown()           {hp, max, low} for the map strip and the pause menu; null with the story switched off.
                     While a fight is unfinished it is that fight's health. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv05a) return;

  const K = { floor: .5, low: .6, perRank: 1, rankCap: 8 };
  const HOME = "casa_hogar";
  /* Emily at home when the hero comes in hurt: the stove, then the bed, turn about */
  const STOVE = ["¿Cocinamos algo más tarde?", "Shall we cook something later?"];
  const BED = ["Mi amor, descansa un rato en la cama.", "Love, rest a while in the bed."];
  const SAID = {
    bed: ["Dormiste bien. Vida llena.", "You slept well. Full health."],
    meal: ["Comiste bien. Vida llena.", "You ate well. Full health."],
    rank: ["Subiste de Rango. Vida llena.", "Rank up. Full health."],
    more: ["Subiste de Rango. Vida máxima +1.", "Rank up. Max health +1."]
  };
  let visits = -1;

  const store = () => W.HZcv.S();
  function vida() {
    try { return W.HZVida && W.HZVida.enabled() ? W.HZVida.debug.S() : null } catch (_) { return null }
  }
  function fight() {
    const s = vida(), a = s && s.activity;
    return a && a.kind === "fight" ? a : null;
  }
  function english() {
    try { return W.HZBarrioRebuild.assist() !== "spanish" } catch (_) { return true }
  }
  function tell(pair) {
    try { toast(pair[0] + (english() ? " · " + pair[1] : "")) } catch (_) {}
  }

  function rank() {
    try { return K.perRank * Math.max(0, Math.min(K.rankCap, level(st.xp) - 1)) } catch (_) { return 0 }
  }
  function max() {
    try { return Math.max(1, Math.floor(W.HZVida.cv.maxHealth())) } catch (_) { return 24 + rank() }
  }
  function within(v, top) {
    v = Math.floor(Number(v));
    return v >= 1 ? Math.min(top, v) : v <= 0 ? 1 : top;
  }
  function hp() {
    const top = max(), v = store().hp;
    return v == null ? top : within(v, top);
  }
  function set(v) {
    store().hp = within(v, max());
    return store().hp;
  }

  function fill(why) {
    const top = max(), b = fight();
    store().hp = top;
    if (b && !b.finished) b.hero = Math.max(Number(b.hero) || 0, Number(b.maxHero) || top);
    if (SAID[why]) { tell(SAID[why]); try { W.HZcv.fb("s") } catch (_) {} }
    try { save(); updHud() } catch (_) {}
    return top;
  }

  function start(side, top, retries) {
    top = Math.max(1, Math.floor(Number(top)) || max());
    const v = store().hp, have = v == null ? top : within(v, top);
    if (side !== true && side !== false) return have;
    if (Number(retries) > 0) return top;
    return Math.max(have, Math.ceil(top * K.floor));
  }
  function keep(b) {
    if (b) store().hp = Math.max(1, Math.floor(Number(b.hero)) || 1);
  }

  /* the bed is the only thing that moves the clock a whole day from one of the house's own pages */
  function day(minutes) {
    const page = D.querySelector("#hzr.casa-shell");
    if (Number(minutes) >= 1440 && page && page.getClientRects().length) fill("bed");
  }

  function shown() {
    if (!vida()) return null;
    const b = fight();
    const top = b ? Math.max(1, Number(b.maxHero) || max()) : max();
    const v = b ? Math.max(0, Math.min(top, Number(b.hero) || 0)) : hp();
    return { hp: v, max: top, low: v < top * K.low };
  }

  /* a Rango gained since the last look fills the bar; below the cap it also made it longer */
  function ranks() {
    const s = store(), lv = level(st.xp);
    if (typeof s.lv !== "number") { s.lv = lv; return }
    if (lv === s.lv) return;
    const grew = lv > s.lv, longer = Math.min(K.rankCap, lv - 1) > Math.min(K.rankCap, s.lv - 1);
    s.lv = lv;
    if (!grew) return;
    if (vida()) fill(longer ? "more" : "rank"); else store().hp = max();
  }

  function mark() {
    const e = D.getElementById("almaMapStatus");
    if (!e) return;
    const v = shown(), low = !!v && v.low;
    e.classList.toggle("low05a", low);
    e.classList.toggle("beat05a", low && !W.HZcv.calm());
  }

  /* coming home hurt: Emily names the stove or the bed. The game counts each time a house is entered. */
  function home() {
    let n = 0;
    try { n = Number(W.HZCasa.debug.S().visits[HOME]) || 0 } catch (_) { return }
    if (visits < 0) { visits = n; return }
    if (n <= visits) return;
    visits = n;
    const v = shown();
    if (!v || !v.low || !D.querySelector("#hzr.casa-explore")) return;
    const line = n % 2 ? STOVE : BED;
    try { toast("Emily: " + line[0] + (english() ? " · " + line[1] : "")) } catch (_) {}
    W.HZcv.say(line[0]);
  }

  W.HZcv05a = { K, rank, max, hp, set, fill, start, keep, day, shown };

  function hook() {
    try {
      const hud0 = updHud;
      updHud = function () {
        const r = hud0.apply(this, arguments);
        try { ranks(); mark() } catch (_) {}
        return r;
      };
      const xp0 = gainXP;
      gainXP = function () {
        const r = xp0.apply(this, arguments);
        try { ranks() } catch (_) {}
        return r;
      };
      const open0 = openScreen;
      openScreen = function () {
        const r = open0.apply(this, arguments);
        try { home() } catch (_) {}
        return r;
      };
      home();
      updHud();
    } catch (e) { console.warn("HZcv05a", e) }
  }
  if (D.readyState === "complete") hook(); else W.addEventListener("load", hook);
})();
