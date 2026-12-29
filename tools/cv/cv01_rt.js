/* HZcv01: how walking feels. Loaded in <head>; the game's step, pad loop and room code call in here. */
(function () {
  "use strict";
  const W = window, D = document;
  if (W.HZcv01) return;

  const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], upright: [1, -1], upleft: [-1, -1], downright: [1, 1], downleft: [-1, 1] };
  /* a diagonal and the two street steps it is made of */
  const PARTS = { upright: ["up", "right"], upleft: ["up", "left"], downright: ["down", "right"], downleft: ["down", "left"] };
  const FACE = { upright: "right", upleft: "up", downright: "down", downleft: "down" };
  /* The painted tiles are twice as wide as they are tall, so on screen the streets run at 26.6 degrees and the grid
     diagonals run straight across and straight up. Each entry: middle and half width of the sector, halfway to the
     directions beside it. 0 is right, 90 is up. */
  const SECTORS = [
    ["upright", 0, 13.3], ["up", 35.8, 22.5], ["upleft", 90, 31.7], ["left", 144.2, 22.5],
    ["downleft", 180, 13.3], ["down", 215.8, 22.5], ["downright", 270, 31.7], ["right", 324.2, 22.5]
  ];
  const STREET_ANGLE = { up: 26.6, left: 153.4, down: 206.6, right: 333.4 };
  const BUMP = { ms: 90, tile: .12, gap: 260 };
  const CARRY = 40, RUN = { k: .64, floor: 60 }, ROOM_RETRY = 120;

  let endAtCv01 = -1e9, frameCv01 = 0, linkedCv01 = false;
  let bumpAtCv01 = -1e9, roomHitCv01 = -1e9;
  let liveCv01 = false, sectorCv01 = "", axisCv01 = "", angleCv01 = 0, aimCv01 = null, settleCv01 = false, slantCv01 = false;
  let tiltCv01 = false, runCv01 = false, insideCv01 = false;

  const offCv01 = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  const dpadCv01 = pad => { for (let i = 12; i < 16; i++) { const b = pad.buttons[i]; if (b && (b.pressed || b.value > .5)) return true } return false };

  /* eight ways need the painted town, and not the fishing card, which is a list and knows four directions */
  const fishingCv01 = () => !!D.getElementById("s129card");
  function freeCv01() {
    try { return !fishingCv01() && W.HZcv.S().stick !== 0 && W.HZCasa.canRenderWorld() && W.HZVida.enabled() } catch (_) { return false }
  }

  /* ---- the stick ---- */
  function sectorOfCv01(a) {
    const now = SECTORS.find(s => s[0] === sectorCv01);
    if (now && offCv01(a, now[1]) <= now[2] + W.HZcv.K.sectorHold) return sectorCv01;
    let best = SECTORS[0], gap = 1e9;
    for (const s of SECTORS) { const g = offCv01(a, s[1]) - s[2]; if (g < gap) { gap = g; best = s } }
    return best[0];
  }
  /* four ways: the other axis has to lead clearly before the direction changes */
  function axisOfCv01(x, y) {
    const ax = Math.abs(x), ay = Math.abs(y);
    if (!axisCv01) axisCv01 = ay >= ax ? "y" : "x";
    else if (axisCv01 === "x" && ay > ax * 1.3) axisCv01 = "y";
    else if (axisCv01 === "y" && ax > ay * 1.3) axisCv01 = "x";
    return axisCv01 === "y" ? (y < 0 ? "up" : "down") : (x < 0 ? "left" : "right");
  }
  function dirCv01(pad, was) {
    if (dpadCv01(pad)) { liveCv01 = settleCv01 = false; sectorCv01 = axisCv01 = ""; return was }
    const K = W.HZcv.K, x = pad.axes[0] || 0, y = pad.axes[1] || 0, m = Math.hypot(x, y), own = W.HZcv.S().dz;
    const dz = typeof own === "number" ? Math.max(K.dzMin, Math.min(K.dzMax, own)) : K.dzIn;
    liveCv01 = m >= (liveCv01 ? dz - (K.dzIn - K.dzOut) : dz);
    if (!liveCv01) {
      sectorCv01 = axisCv01 = "";
      if (settleCv01 && !stepping) { settleCv01 = false; turnCv01() }
      return null;
    }
    settleCv01 = true;
    angleCv01 = (Math.atan2(-y, x) * 180 / Math.PI + 360) % 360;
    if (!freeCv01()) { sectorCv01 = ""; return axisOfCv01(x, y) }
    axisCv01 = "";
    return sectorCv01 = sectorOfCv01(angleCv01);
  }
  /* what A would act on besides people: a sign, chest, cart, door, the water, a hidden find or the pet */
  function usableCv01(x, y) {
    if ("STCD~".includes(MAP[y][x])) return true;
    if (PETS[st.pets.on] && PET.x === x && PET.y === y) return true;
    const finds = W.HZbarrio129_test;
    return !!(finds && finds.secAt(x, y));
  }
  /* After a diagonal the hero may stand beside someone without facing them. Stopping there turns to that person, but
     not after a street step, and not away from something A can use. */
  function turnCv01() {
    try {
      const at = d => npcAt(P.x + VEC[d][0], P.y + VEC[d][1]);
      if (!slantCv01 || dlgOpen || fishingCv01() || at(P.dir) || usableCv01(P.x + VEC[P.dir][0], P.y + VEC[P.dir][1])) return;
      const d = Object.keys(STREET_ANGLE).filter(k => offCv01(STREET_ANGLE[k], angleCv01) < 90 && at(k))
        .sort((a, b) => offCv01(STREET_ANGLE[a], angleCv01) - offCv01(STREET_ANGLE[b], angleCv01))[0];
      if (d) P.dir = d;
    } catch (_) {}
  }
  function tiltedCv01(pad) {
    if (!pad || dpadCv01(pad) || !freeCv01()) return tiltCv01 = false;
    const m = Math.hypot(pad.axes[0] || 0, pad.axes[1] || 0);
    return tiltCv01 = m > (tiltCv01 ? W.HZcv.K.runOff : W.HZcv.K.runOn);
  }

  /* ---- one step ---- */
  function openCv01(x, y) {
    return !blocked(x, y) || (vehFly() && x > 0 && y > 0 && x < MW - 1 && y < MH - 1 && MAP[y][x] === "#" && !npcAt(x, y));
  }
  /* What a wanted direction becomes on this tile. A closed diagonal slides along whichever street step is open; it
     never ends on a door, and it leaves a door beside it alone while there is another way. Null: nowhere to go. */
  function pickCv01(d) {
    const parts = PARTS[d];
    slantCv01 = !!parts;
    if (!parts) { aimCv01 = null; return d }
    const tile = k => [P.x + VEC[k][0], P.y + VEC[k][1]], who = k => npcAt(...tile(k)), door = k => { const [x, y] = tile(k); return MAP[y] && MAP[y][x] === "D" };
    const ways = parts.filter(k => openCv01(...tile(k)));
    if (ways.length === 2 && openCv01(...tile(d)) && !door(d)) { aimCv01 = null; return d }
    /* the person the stick was pointed at is now right beside the hero: face them instead of walking around */
    const met = parts.find(k => who(k) && (who(k) === aimCv01 || !ways.length));
    if (met) { aimCv01 = null; P.moving = false; return met }
    aimCv01 = who(d) || null;
    if (!ways.length) { bumpCv01(d); return null }
    const lead = k => offCv01(STREET_ANGLE[k], angleCv01) - (k === P.dir ? 1 : 0);
    ways.sort((a, b) => lead(a) - lead(b));
    return ways.find(k => !door(k)) || ways[0];
  }
  /* sprites and "what is in front" know four facings, so a diagonal keeps the one it can */
  function faceCv01(d) { const parts = PARTS[d]; return !parts ? d : parts.includes(P.dir) ? P.dir : FACE[d] }
  /* a diagonal covers the screen as fast as a street step: 40 px across, 20 px up or down, 22.4 px along a street */
  function spanCv01(d) { const v = VEC[d]; return PARTS[d] ? Math.hypot(2 * (v[0] - v[1]), v[0] + v[1]) / Math.sqrt(5) : 1 }

  /* A step ends on the first frame past its time. The next one in the same walk starts from that time, not from the
     frame, so every tile takes the same time. A long hitch or a stop starts fresh. */
  function t0Cv01() {
    const n = performance.now();
    return linkedCv01 && n >= endAtCv01 && n - endAtCv01 < CARRY ? endAtCv01 : n;
  }
  function endCv01(at, frame) {
    endAtCv01 = at; frameCv01 = frame; linkedCv01 = true;
    requestAnimationFrame(() => { linkedCv01 = false });
  }
  /* the first drawing of a carried step already shows the part of the tile covered */
  function firstCv01(t0) { return t0 === endAtCv01 ? Math.max(t0, frameCv01) : t0 }

  /* walking into a wall: a short lean and a tick. It must never take the step lock, or the hero would freeze. */
  function bumpCv01(d) {
    P.moving = false;
    const n = performance.now(), v = VEC[d];
    if (!v || autoWalk || n - bumpAtCv01 < BUMP.gap) return;
    bumpAtCv01 = n;
    W.HZcv.rumble(25, 0, .35);
    if (W.HZcv.calm()) return;
    const size = BUMP.tile / Math.hypot(v[0], v[1]);
    (function lean(t) {
      if (stepping) return;
      const k = mode === "world" ? Math.min(1, Math.max(0, (t - n) / BUMP.ms)) : 1, a = k < 1 ? Math.sin(Math.PI * k) * size : 0;
      P.fx = v[0] * a; P.fy = v[1] * a;
      if (k < 1) requestAnimationFrame(lean);
    })(n);
  }

  /* one run speed, whatever asks for it: 83 ms a tile on foot */
  function fastCv01(d) { return d > RUN.floor ? Math.max(RUN.floor, Math.round(d * RUN.k)) : d }

  /* ---- rooms ---- */
  function inRoomCv01() {
    const c = D.getElementById("casa-scene");
    return !!c && c.getClientRects().length > 0 && !D.getElementById("hzr-keyboard");
  }
  /* rooms pace their own steps, so a held direction is offered every frame; against a wall it is offered less often */
  function roomWaitCv01() { return performance.now() - roomHitCv01 < 10 ? ROOM_RETRY : 0 }
  function roomBumpCv01() {
    const n = performance.now(), fresh = n - roomHitCv01 > ROOM_RETRY + 60;
    roomHitCv01 = n;
    if (fresh) W.HZcv.rumble(25, 0, .35);
  }

  /* ---- settings ---- */
  const ROWS = {
    stick: { name: "Palanca", first: 1, text: ["Clásica", "Libre"], next: [1, 0] },
    rum: { name: "Vibración", first: 1, text: ["Apagada", "Normal", "Fuerte"], next: [1, 2, 0] },
    fx: { name: "Efectos", first: 1, text: ["Suaves", "Completos"], next: [1, 0] }
  };
  function valueCv01(key) { const v = W.HZcv.S()[key], r = ROWS[key]; return r.text[v] ? v : r.first }
  function labelCv01(key) { return ROWS[key].name + ": " + ROWS[key].text[valueCv01(key)] }
  function cycleCv01(key) {
    W.HZcv.S()[key] = ROWS[key].next[valueCv01(key)];
    if (key === "rum") W.HZcv.rumble(70, .4, .6);
  }

  /* the page also buzzes through the browser; "Apagada" stops that as well */
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate = p => W.HZcv.S().rum === 0 ? false : Navigator.prototype.vibrate.call(navigator, p);
  }

  /* ---- talking and doors ---- */
  function wrapCv01(name, tier, tell) {
    const f = W[name];
    if (typeof f !== "function" || f.cv01) return;
    W[name] = function (x) {
      if (insideCv01) return f.apply(this, arguments);
      insideCv01 = true;
      try { W.HZcv.fb(tier); if (tell) W.HZcv.emit(tell, x) } catch (_) {}
      try { return f.apply(this, arguments) } finally { insideCv01 = false }
    };
    W[name].cv01 = true;
  }
  function wrapsCv01() { wrapCv01("talkTo", "s"); wrapCv01("enterBuilding", "m", "door") }
  /* after load, so that the tick sits outside every other layer on these two */
  function bootCv01() { if (D.readyState === "complete") wrapsCv01(); else W.addEventListener("load", () => setTimeout(wrapsCv01, 0)) }

  W.HZcv01 = {
    dir: dirCv01, byStick: () => liveCv01, tilt: tiltedCv01, pick: pickCv01, face: faceCv01, span: spanCv01,
    t0: t0Cv01, end: endCv01, first: firstCv01, bump: bumpCv01,
    run: on => { runCv01 = !!on }, running: () => runCv01, fast: fastCv01,
    inRoom: inRoomCv01, roomWait: roomWaitCv01, roomBump: roomBumpCv01,
    label: labelCv01, cycle: cycleCv01, boot: bootCv01
  };
})();
