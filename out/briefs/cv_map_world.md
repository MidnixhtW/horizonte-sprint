# Camino Vivo 6.4 map: world, movement and input

Source: `out/ship_s157.html` (238,048,138 bytes, 1,647 script blocks). Tags: **[read]** = read in the code, **[measured]** = run live, **[guessed]** = inferred, not checked.
Measured in headless Edge 159 on the Windows PC at 1280x800, 60 Hz, with the fake standard pad from `tools/cdp150.js`. Nothing here was measured on a Steam Deck. Frame costs on the Deck will be higher.
All anchors below occur exactly once in the ship file (checked with a count script) unless noted.

## 1. Which block owns what

| Block (id, index) | Owns |
|---|---|
| unnamed core, index 1506 (532 KB) | map, `P`, `tryMove`, `render`, `sizeCanvas`, route finding, the main pad loop (`tick`/`step`), menu focus ring, `rumble` |
| `vector-art-js` 1508, `emp-rt` 1519 | two older `window.camFollow`, run-on-B (`setRun`), `extrasTick`, the performance governor (`GOV`), `rumble58`, zoom |
| `road-js` 1523, `fx116` 1531 | idle/Y-hold polling, RB run (`HZrun116`), LB dance |
| `fx130pad` 1561 | `PD130`: View button (tap = top-bar focus, hold 450 ms = help), fullscreen request, key-text to glyph swap |
| `deck77js` 1497 | `HZDECK` detection (pad id `/28de|steam/`), glyph set `body[data-pad77]` |
| `un174d_boot` 0 | title screen and its pad shim `T174d` |
| `fx176d_rt` 1630 | `G176d`: swallows face buttons for a moment after a question appears |
| `hzr-runtime` 1640 | pad router for every new `#hzr` screen, on-screen keyboard, A/B and X/Y swap |
| `vida-runtime` 1642 | `route()` (the X button), Eco setting, sleep save |
| `casa-runtime` 1643 | rooms (`moveRoom`, `roomPad`, `solidRoom`, room frame loop), `drawWorld` for the painted town, `CasaArt` projection |
| `arte-runtime` 1644 | painted renderer `world()`/room, camera smoothing, walk animation `motion()`, ground cache |

## 2. Movement in the painted town

- **It is step-by-step on a tile grid, not free analog movement.** [read] One press or hold moves one tile at a time; the sprite is tweened between tiles. Anchor: `function tryMove(d){if(stepping&&!dlgOpen&&mode==="world")`.
- Map is 108 x 58 tiles (`MW`,`MH`), logic tile `T`=16. [measured]
- The painted town is only a renderer on top of the old grid: `render()` calls `HZCasa.renderWorld(t)` (= `drawWorld`) and returns if it drew. Anchor: `if(window.HZCasa.renderWorld(t)){window.HZDefFrame=t;requestAnimationFrame(render);return}`. Condition: `canRenderWorld:()=>!!S().iso&&mode==="world"&&!!window.HZArte`. [read] It was active in the test (`HZDefFrame` set). [measured]
- Tween: `window.STEPANIM=function(now){const k=Math.max(0,Math.min(1,(now-t0)/dur))` writes `P.fx/P.fy` (0..1 of a tile), linear, no ease. [read]
- Step time: `VEH={walk:{n:"On foot",price:0,dur:130` then `const dur=Math.max(1,(window.HZrun116?window.HZrun116(vehDur()):vehDur())*(1-(HZShopCore.bonus(st,"speed")||0)))`. [read]
- Measured speeds (held input, straight road):

| Input | ms per tile | tiles/s |
|---|---|---|
| D-pad or stick at 1.0 | 133 to 150 (alternates) | 7.1 |
| Stick at 0.30 | 133 to 150 | 7.1 (same as full tilt) |
| Stick at 0.20 | no movement | dead zone is 0.25 |
| RB held (`HZrun116`, x0.58) | 83 to 100 | 11.3 |
| B held (`setRun`, x0.55, floor 60) | 83 | 11.8 |
| B + RB held together | 50 | 19.2 (the two run systems multiply) |
| X auto-walk | about 183 | 5.5 (slower than walking by hand) |

- Press to first visible movement: 30 to 32 ms (2 frames). [measured]
- Release: the hero always finishes the tile. Overrun 0.57 to 1.0 tile, stop 30 to 106 ms after release. [measured]
- Why 133/150 and not 130: a step ends on the first frame at or past 130 ms, and the next step starts with `t0=performance.now()`, so the overshoot is thrown away every tile. Result is an uneven 8-frame / 9-frame rhythm. [read + measured]
- Stick is 4-way only: `if (Math.hypot(x, y) < 0.25) return null;` then the larger axis wins, vertical on a tie. No hysteresis: stick (0.70, 0.69) walks right, (0.69, 0.70) walks down. [measured]
- Input buffer: up to 3 queued directions during a step (`if(q.length<3)q.push(d)`, `window.Q110`). Two taps inside one step gave 2 tiles. [measured]
- Collision: `function blocked(x,y){if(x<0||y<0||x>=MW||y>=MH)return true` = solid tile (`"#BSCTFW~"`) or an NPC. Doors `D` are walkable and open the building on arrival. Walking into a wall: the hero turns, nothing else happens (no offset, no rumble). [measured] NPCs step aside on the second push within 4 s (`npcYield`). [read]
- Tall grass `,` counts steps to a wild encounter (12, or `HZK120.enc`). [read]
- Keyboard: arrows/WASD set `held`; anchor `document.addEventListener("keydown",e=>{if(mode==="world"){const d=KEYD[e.key]`. [read]

### Camera and drawing in the painted town
- `drawWorld` draws into a logical 640-wide space: `g.setTransform(cv.width/640,0,0,cv.height/hh,0,0)`, `hh` clamped 320..500. Canvas was 1266 x 708, so the scale is 1.978 (not a whole number). [measured]
- Projection: `CasaArt` `TW=40,TH=20` (half sizes `HW`=20, `HH`=10). One tile step moves the hero about 44 px on screen. [read]
- Camera: `let next={x:w*.5-(player.x-player.y)*HW,y:h*.55-(player.x+player.y)*HH}` then `const k=1-Math.exp(-gap/31)` (exponential follow, 31 ms time constant, frame gap clamped to 64 ms, snaps if more than 130 px away, rounded to half pixels). No look-ahead, no dead zone. [read]
- The core still computes `window.camFollow` every frame (spring camera `FEEL67.cam` omega 9, look-ahead 1.15 tiles) but the painted renderer ignores the result. Changing `camFollow` changes nothing in the painted town. [read]
- Walk animation: `function motion(place,a,t,P){` advances feet by ground covered (`m.gone+=d*2.3`), not by time. Followers (`a.comp`) chase with `Math.max(4,d*5.5)*dt/1000`. [read]
- Ground is cached as a bitmap with a 120 px margin and rebuilt when the camera leaves it (`renderStats.groundBuilds`). [read]

## 3. Movement inside rooms

- Rooms are an `#hzr` screen (`casa-shell casa-explore`) with their own canvas `#casa-scene` and their own frame loop inside `renderRoom`. [read] Canvas backing 1280 x 720, shown at 1078 x 606 CSS px (scaled down to 0.84). [measured]
- Also a tile grid (casa_hogar is 10 x 8). `moveRoom(dir)` moves one tile; self-throttle `if(r.started&&performance.now()-r.started<105)return true`; tween `let f=r.started?Math.min(1,(t-r.started)/110):1`. Collision `function solidRoom(x,y,room=r?.room)` = walls, actors, objects without `pass`. [read]
- Room walking is driven by the menu router, not by a movement loop: `function moveFocus(dir){if(!kb&&window.HZCasa?.moveRoom?.(dir))return`. So it inherits the menu key-repeat: `if(d&&(d!==repeat||t>repeatAt)){moveFocus(d);repeatAt=t+(d!==repeat?310:120)}`. [read]
- Measured with the d-pad held: steps at 15, 331, 465, 598, 731 ms. **A 316 ms pause after the first step every time you start walking**, then 133 ms per tile (7.5 tiles/s). [measured]
- No run in rooms (B leaves the room). Room buttons via `function handlePad(i){if(!kb&&window.HZCasa?.roomPad?.(i))return`: A interact, B or Menu leave, X hint, Y places, LB say the name. [read]
- Room loop under Eco/tier 3: `if(!D.hidden&&(!window.HZhalf||t-lastFrame>=30))`, canvas scale 0.65. [read]

## 4. How the gamepad is read

### The three wrappers around `navigator.getGamepads` (inner to outer) [read]
1. `T174d` (`un174d_boot`): while the title is up every button and axis reads as off; after it closes, buttons still held read as off until released.
2. `G176d` (`fx176d_rt`): face buttons 0 to 3 read as off for a short window after a question or reveal appears (`function want176d(i){if(W176d.HZBarrioRebuild?.exclusive?.())return false`).
3. `hzr-runtime`: applies the A/B and X/Y swap from `st.vida.config`, and returns an all-zero pad to every older layer while an `#hzr` screen or the on-screen keyboard is up (`function exclusive(){return (screen2()||!!kb)&&!window.T174d?.on}`), plus a "gate" that holds until everything is released. Confirmed live: old layers saw 0 pressed buttons while the journal was open. [measured]
All three copy `vibrationActuator` through.

### Polling loops
- About 20 `requestAnimationFrame` callbacks run every frame in the world, and `getGamepads` is called 9.5 times per frame. [measured] 62 `setInterval` timers are registered at boot (three at 90 ms that poll the pad). [measured]
- Cost on the PC: all rAF callbacks together 1.66 ms per frame in the world, of which `render` 1.0 ms and the core pad `tick` 0.33 ms. [measured] Deck cost unknown. [guessed: 3 to 4 times higher]
- Core loop: `function tick(t)` / `function step(t)` at the end of block 1506. Merges all pads into `window.HZpadM` (`mergePads`, `normPad` also maps non-standard "xpad" layouts). Sets `body[data-input]` to `pad` or `kb`.
- World branch anchor: `if (dir !== worldDir) { if (typeof held !== 'undefined') { if (dir) { held = dir; autoWalk = false; if (!dlgOpen) tryMove(dir); }`.
- World buttons [read]: A `interact()`; B advance dialog, hold = run, tap under 250 ms with a route = click `#navloc`; X click `#hudNext`; Y click `#hudOrd`; View tap = top-bar focus mode, hold 450 ms = help (`const pd130HOLD = 450`); Menu `#menuBtn`; LT `#cp124chip`; RT `#p122chip`; L3 toggles run lock and also clicks `#tzBtn`; R3 zoom reset; right stick Y zoom (350 ms repeat); RB hold = run; LB dance. Holding A or B over 380 ms fast-forwards dialog every 110 ms (`extrasTick`).
- "Menu mode" is decided by `const overlayUp = () => { const cv = document.getElementById('cv')`: it asks `elementFromPoint` at the centre of the map canvas. Anything covering that point that is not inside `#stage` turns walking off. [read]

### Repeat rates
| Where | First repeat | Then | Notes |
|---|---|---|---|
| Old screens, focus ring (`move(dir)`, class `hz-pf`) | 380 ms | 150 ms, 85 ms when the stick is past 0.92 | anchor `repeatAt = t + (dir !== lastDir ? 380 : (Math.hypot(pad.axes[0] || 0, pad.axes[1] || 0) > .92 ? 85 : 150))` [read] |
| Top-bar focus (`PD130.world`) | 380 ms | 150 ms | [read] |
| New `#hzr` screens (`nextFocus`, class `hzr-focus`) | 310 ms | 120 ms | measured 317 then 133 ms; stick threshold 0.32 [measured] |
| Rooms | 310 ms | 120 ms | same router, see section 3 |

### Title screen shim `T174d`
- Anchor `var T=W.T174d={on:false,had:had,ready:false`. Full-screen `#title174d` (z-index 2147483600) that blocks all keys and pointer events. [read]
- Starts on A or Menu only: `if(p&&!T.prev[id]&&!T.first&&(k===0||k===9))a=true`; also Enter, Space, click. A press before the game is ready is buffered (`T.pend`). Ready = page complete and `HZ81ok`, or 6 s after complete. Fires `hz:title174d`. [read]
- Skipped when the user agent contains "Headless" unless `localStorage.hz_title174d==="1"`. It was skipped in every test here, so the title screen itself was not exercised. [measured]

## 5. The X "Ruta" auto-walk

- X -> `#hudNext` click -> capture handler in `hzr-runtime` -> `window.HZnext()` -> `function route(){if(window.HZCasa?.isInteriorSession?.())window.HZCasa.exitForRoute()` (vida). [read]
- **First X only draws the route** (`setNav` sets `autoWalk=false`): `st.nav` set to "Meet Emily", path of 12 tiles, hero did not move, no message on screen. **Second X starts walking** (`function nextMove(){if(st.nav){autoWalk=!autoWalk`). [measured]
- Path: `findPath` is a breadth-first search over the grid, avoiding tall grass first. Walking: `function autoStep(){if(!autoWalk||mode!=="world"||dlgOpen||stepping||!st.nav)return`, re-armed from `arrive()` by `if(autoWalk)setTimeout(autoStep,25)`. That 25 ms timer plus frame rounding is why auto-walk is 5.5 tiles/s against 7.1 by hand. [measured]
- Stops on: any direction input, B (pill text "Te llevo · N pasos · B para"), a dialog, a blocked path, arrival (then it faces the target and presses A for you after 120 ms if an NPC is there). [read; B stop measured]
- In a room, X is "hint", not route. `route()` can leave the room first (`exitForRoute`) when called from elsewhere. [read]

## 6. Frame loop and the performance governor

- World loop: `function render(t){try{if(mode!=="world"){window.HZrl=0;return}`. It stops when a screen opens and is restarted by `toWorld()` (guard `HZrl`/`HZrlT`, restart if stale over 500 ms). [read] Steady 16.7 ms frames on the PC, p95 16.8, occasional 33 to 67 ms hitch while running. [measured]
- Governor (`emp-rt`): `function govApply(t,why){t=Math.max(0,Math.min(3,t))`, `function govTick(now){requestAnimationFrame(govTick)`, exposed as `window.HZgov={tier:()=>GOV.tier,set:t=>govApply(t,"manual")}`. [read]
  - Samples 120 frame gaps while `mode` is world or battle (ignores gaps over 1000 ms and hidden pages).
  - Goes down a tier after 2 slow windows in a row: `if(avg>25||avg>base*1.3||spikes>.08)`. Goes up after 6 good windows: avg under 18.5 ms.
  - Tier 1: `HZlite` + `body.hz-lite` (no transitions, shadows, filters). Tier 2: `HZres` 0.75. Tier 3: `HZres` 0.6 and `HZhalf` (world draws every other frame).
  - The tier is saved in `st.prog.gTier` and reapplied at boot.
- 6.4 Eco switch (vida settings "Rendimiento"): `eco:()=>{c.eco=!c.eco;window.HZhalf=c.eco`, read by arte as `const saving=()=>!!window.HZhalf` (drops light motes) and by the room loop. `govApply` also ORs Eco into `HZhalf`. [read]
- Stayed at tier 0 for the whole test on the PC. [measured]
- `sizeCanvas` uses `dpr=min(2,devicePixelRatio)*HZres`, so tiers 2 and 3 make the painted town blurrier, not just cheaper. [read]

## 7. Rumble

- `vibrationActuator` is used in two places only (`playEffect(` appears twice in the file):
  1. `function rumble(ms, strong, weak) { const a = lastPad && lastPad.vibrationActuator` in the core pad module (private to that closure). Callers: quiz answer `battle.lastOk ? rumble(90, .15, .45) : rumble(260, .8, .5)` and timing hit `b._hit && b._hit(); rumble(70, .5, .3)`.
  2. `function rumble58(ms,strong,weak)` in `emp-rt`: combo of 5 or more, and strikes.
- Both are old-battle only. **Zero rumble calls** while walking, bumping a wall, starting or stopping auto-walk, entering a room and walking in it. [measured with a spy actuator]
- No `hapticActuators` use, no `navigator.vibrate`. [read]
- Whether Steam Input passes dual-rumble through to Chromium in the AppImage was not tested. [guessed: yes, as the virtual Xbox 360 pad]

## 8. Sleep and resume (visibilitychange / pagehide)

Handlers found [read]; effects checked by faking `document.hidden` [measured]:
- `hzr-runtime`: `D.addEventListener("visibilitychange",()=>{if(D.hidden){try{held=null;autoWalk=false;save2()}catch(_){}stopAudio()}})` and `pagehide` -> `save2`.
- `vida-runtime`: on hide `persist()`, clear `held`/`autoWalk`, pause ambience; on show `syncAudio()`; `pagehide` -> `persist`.
- Block 1520: flush the debounced save on hide and on `pagehide`.
- `deck-js`: `if(document.hidden)actx.suspend();else actx.resume()`.
- Core 1506: on show `checkIn(); lifeTick(); updHud()`. `fx162c`: play-session timing.
- Measured: on hide the save was written, `held` and `autoWalk` cleared, audio context "suspended"; the step in progress finished (1 tile); on show audio went back to "running", tier unchanged, walking worked again after re-pressing.
- Nothing resets pad edge state on resume, and there is no handler for `freeze`/`resume`/`pageshow`. `gamepaddisconnected` only switches the prompt mode to keyboard. [read]
- The Electron wrapper (`build_appimage.py`, `MAIN_JS`) sets `backgroundThrottling: false` plus `disable-renderer-backgrounding`, and has no `powerMonitor` code. [read] So on the Deck these handlers may never fire when the Deck sleeps or the Steam overlay opens. [guessed, needs a Deck check]
- A reload re-saves through `pagehide`, so clearing `localStorage` and reloading does not give a fresh save. [measured]

## Risks when changing this

1. **Governor vs. a Deck frame limit.** With the Deck capped to 30 fps the average gap is 33 ms, which is over the fixed `avg>25` limit, so the game would walk itself down to tier 3 (0.6 resolution, world at half rate) and save that tier. At a 40 fps cap the average sits right on 25 ms. It can only climb back under 18.5 ms, which a capped Deck never reaches. [read; not reproduced on a Deck]
2. `overlayUp()` decides walking by what is under the canvas centre. Any new banner, toast or card placed over the middle of the map silently stops movement.
3. Unprompted screens replace the world. In the test a "Un cuento para ti" screen opened by itself after the opening dialog, and the d-pad then moved menu focus instead of the hero. Movement tests must check `mode==="world"` first.
4. Three stacked `getGamepads` wrappers and about ten separate edge detectors (`prev`, `prevB`, `T.prev`, ...). A new reader placed before or after `hzr-runtime` sees different data (zeroed or not, swapped or not). Use `window.HZpadM` in the world and `raw()` semantics inside `#hzr` screens.
5. `held`, `stepping`, `autoWalk`, `navPath`, `P` are shared top-level bindings touched by many layers (vida, casa, arteFix `HZlayer186`, fx164e2, arteLines). `stepping` stuck true freezes the hero.
6. Run speed is applied in two places (`VEH[*].dur` rewritten by `setRun`, and `HZrun116` wrapped again by `fx134gear`). Changing the base `dur` changes vehicles, shop speed bonus and auto-walk at once.
7. Room walking shares the menu router. Changing `310`/`120` changes every `#hzr` menu too.
8. `render` stops when `mode!=="world"`; anything that leaves `HZrl` set without a live loop gives a frozen map until the 500 ms stale check.
9. The title shim is skipped in headless runs, so automated tests never cover it unless `hz_title174d=1` is seeded.
10. Function names are shared in one scope across blocks (project rule: unique names, parse-check before shipping).

## Cheapest high-impact changes

1. **Fix the governor for capped displays**: drop the fixed `avg>25` test and judge only against the measured baseline (`base`) and spikes; cap the saved tier at 1 on boot. One line each in `govTick`/`govApply`.
2. **Remove the 316 ms start pause in rooms**: in the `hzr-runtime` tick, when `HZCasa.isInteriorSession()` and the room page is showing, call `moveRoom` every frame while a direction is held (it already throttles itself at 105 ms).
3. **Add world rumble** (there is none): a small helper using `window.HZpadM.vibrationActuator`, called on wall bump (in `tryMove` where `blocked` returns), on talk, on door enter, on arrival of auto-walk, and on a blocked `moveRoom`. Keep pulses short (20 to 40 ms, weak motor).
4. **Even out walking**: start the next step from the previous step's end time instead of `performance.now()` so the overshoot carries over (true 130 ms per tile, no 133/150 stutter).
5. **Make X one press**: start auto-walk on the first X (or show "X otra vez para caminar"), and replace `setTimeout(autoStep,25)` with a direct call so auto-walk matches walking speed.
6. **Stop run stacking**: let B-hold and RB-hold be the same run, not x0.55 times x0.58 (19 tiles/s today).
7. **Stick feel**: add hysteresis to `dirOf` so a diagonal push does not flip between axes; optionally raise the dead zone slightly for worn Deck sticks.
8. **Real sleep handling**: treat a frame gap over about 2 s as a resume (clear `held`/`worldDir`/edge state, save, resume audio), and add `powerMonitor` suspend/resume in `MAIN_JS` to call the same page function.
9. Later, larger: one shared pad snapshot per frame instead of 9.5 `getGamepads` calls and 20 rAF callbacks.
