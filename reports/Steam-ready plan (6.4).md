# Steam-ready plan for Horizonte Sprint 6.4 "Camino Vivo"

Second pass, written 2026-12-28 against `out/ship_s157.html`. Nothing in the game was changed to write this plan. The section "What changed in this second pass" lists every reviewer finding and what was done about it.

## The plan on one screen

The game today is a good story and good Spanish inside something that still handles like a web page. This plan fixes the seven things you listed in seventeen small builds. Each build can be played by itself. The first two already change how the game looks and how it feels in your hands.

| # | Build | What you will notice | Fixes |
|---|---|---|---|
| 0 | **Cimientos** | Every screen fills the whole 1280x800 screen with its button hints on the bottom edge. The walk-in room picture is bigger. (Under the hood: the build line, the safety checks and the shared helpers every later build uses.) | Deck 5 |
| 1 | **Manos** | The stick walks where you point, in eight directions, and slides along walls. Walking has an even beat. A full tilt runs. Walls push back with a bump in the pad. Rooms start walking at once. | Fun 1, Deck 6 |
| 2 | **Golpe** | Fights are one press per turn on their own buttons. Hits land with a flash, a number, a jolt and rumble. The enemy now talks in the phrases the campaign taught you, and what he says is his next move. Some of them fake it. | Fun 1, Fun 2, Fun 3, Fun 4 |
| 3a | **Letra y medida** | Bigger text everywhere. Bitácora and the shop wardrobe fit the screen. Shop buttons stop reading "Volver / Back / Back". | Deck 5 |
| 3b | **Una sola barra** | One hint bar with the same wording on every screen. The map loses its frame. Fights, houses and the shop open with the pixel wipe. Toasts become a banner. | Deck 5 |
| 3c | **La Campaña en pantalla completa** | The daily phrase pages (the campaign page, the cards, the check) get the same full-screen look as the rest. | Deck 5 |
| 4 | **Puerta** | A new game leads to Emily's story and the café, not the phrase sheet. X always does what the top bar says, on the first press. Repaso always has what you played. A right greeting is never marked wrong. | Fun 2, Fun 4 |
| 5a | **Una vida** | One health bar for the map and the fights. A hit stays until you sleep or cook. Each Rango adds to it, so XP buys something. | Fun 2 |
| 5b | **El monte** | The tall grass pays well and can cost you. What you win there is carried until you get it home. Lose and it is gone. After dark it is harder. | Fun 2, Fun 3 |
| 6 | **Señas** | For lost lanterns the drawn path is gone and so is the visible chest. Tío Jairo tells you where in Spanish («entre la iglesia y la tienda»). If you understand, you walk straight there. | Fun 3, Fun 4 |
| 7 | **Oficios** | In the café you point at the goods with the stick and drop them on the tray. In daily care Emily speaks, the wrong answers are sensible, you send the animal to the right place, and a cared-for animal helps you more that day. | Fun 1, Fun 2, Fun 4 |
| 8 | **Deck en la página** | Sleep, wake and the Steam button pause and bring back the game with sound. The Deck's 30 or 40 fps limit no longer turns the game blurry. The town sound dips under voices. No mouse arrow, no selectable text. | Deck 7 |
| 9 | **Deck: la aplicación** | One copy only, saves forced to disk, reload if the page dies, a plain save file for Steam Cloud, a folder build for Steam. If anything in the new shell fails, it starts the way it does today. | Deck 7 |
| 10 | **Prueba del Deck** | A three-minute check you run on your Deck. It sets text size, stick dead zone, rumble strength and the frame limit for you, shows what it applied, and gives you one short code to read back. | Deck 7 |
| 11 | **Título y menús** | A real main menu. La Tienda in the pause menu. "Menú completo" is gone. B goes back where you came from. | Deck 5, Deck 6 |
| 12 | **Una sola ayuda** | One English switch (Y) that behaves the same in the story, chats, shop and care. A line you have never met shows its English the first time. | Fun 4 |
| 13 | **Ajuste del Deck** | A small tuning build made from the code you read back after your first Deck session. | Deck 7 |

**Three limits said plainly.**
1. The hero still moves on a grid, one square at a time. Build 1 gives the stick eight directions and wall sliding on that grid. True any-angle movement would mean rebuilding the map engine and is not in this plan.
2. Most of the game is still "read, then choose". This plan takes the choosing off lists in the three things you do most (fights, the café, daily care) and makes walking better. Story scenes stay as replies you pick.
3. Nobody here can hold a Deck. Builds 8, 9 and 10 do everything that can be done without one, and build 13 is reserved for what your first session shows.

What stays exactly as it is: reading wins fights and mashing loses, the softer practice rematch after a story loss, the story autosave, the pause menu front page, the café rules, Rina's phone call, Tachi's «Mañana te pregunto», Baye only ever on a phone screen, the painted town, the animals following you, and the purchase confirm that starts on Cancel.

Standing rules kept in every build: no typing, no word tiles, no microphone, no device voice, honest Nivel, correct Costeño, family facts, chance never sold, Spanish first with small English, quiz options in Spanish only, nothing scrolls at 1280x800, no text under 12 px.

New recorded voice: about 1,660 characters of the 6,000 available (48 short lines). Recording order: build 2, build 4, build 6, build 5b, then build 7.

One build waits for your answer before it is written: 5b (questions 3 and 4 at the end). Everything else can start now.

## What changed in this second pass

| Reviewer finding | What changed |
|---|---|
| **Blocker, cv04:** the phrase sheet still wins because of the daily brief and an X press while it is open | cv04 now edits the real cause. The brief is held until the first job is done (`if(a.brief===t)return false;` in `fx118`), its text becomes Emily's offer, and Vida's `route()` answers X while a dialog is open so the campaign's X hook never runs with Vida on. The old intro and 450 ms anchors are dropped: today's intro already walks you to Emily. Two new tests: X and a click on the route button every 500 ms for 6 seconds, and the bar/X check with a dialog open. |
| Chain gates cannot pass; builds sit outside the official chain | `tools/notype.js` is no longer a gate. A read-only typing scan replaces it. Banned-call scans read only the embedded runtime files, never anchors. The decision is written down: `ship_s157.html` was made by the 6.4 folder build and `tools/pack_folder.js`, not by `tools/arte/chain.js`, so the cv chain takes `out/ship_s157.html` as its pinned base and its output becomes the next base. The scrub and the Spanish lint run on the result. **Dry run today on the unmodified page: typing scan, `lint_banned.js` and `zz180scrub.js --check` all exit 0.** |
| cv05 design: no stakes, avoidable, pays 6 | Split into 5a (one health) and 5b (the grass). Grass wins pay 15 by day and 30 at night, carried as «lo del monte» until you walk through a door. A loss takes all of it and leaves you at one third health, never a full heal. Leaving a grass fight costs half. A new game starts at 08:00. Night enemies wait until you have earned them. Two of the six lantern places are inside the grass. Test: a lazy player and a lose-on-purpose player both end the day worse off than one who fights and reads. |
| cv05 technical: activity slot, Menu, wrapper chain, creature loop | No grass fight starts while an activity is pending. A grass fight is never written to the save and is closed as a flee when you leave it, so it can never block the story or reach `endSide` or `progress`, here or in the previous release. The hook moved to the innermost live `wildEncounter` in `emp-rt`, so the creature wrapper, the «Bajo perfil» skip and `fx166b` all run first. 5b waits for your answer on the creature loop. |
| cv06 is decoration | Rebuilt as «Señas». Spots are placed between two named buildings or inside a named grass patch, 3 to 9 tiles from each landmark. The lantern is invisible until you are within 2 tiles, and the rumble starts only there. Only sentences the real map can produce are recorded. Test: a script that follows rumble only needs at least three times the steps of a script that reads the clue. |
| Fun 1 and Deck 6: still a highlight and four directions | Said plainly in the summary. Three real steps added: the stick is eight-way and screen-true with wall sliding (cv01), the café is point-and-drop with no focus ring (cv07), and care's place questions are answered by sending the animal (cv07). The combined test counts "presses that move a highlight or press A on a list" per ten minutes, before and after. |
| Deck 5: the daily learning screens keep the card look | New build cv03c gives the campaign's daily path the full-screen shell. The map bar's "LT · Frases de hoy" prompt appears only when cv03c is in the build. |
| cv01 is two builds and everyone's hidden dependency | Split. cv00 holds the chain, the shared runtime, the voice embedder, the test helpers, the gates and the combined test, plus the one screen change that was already proven live. cv01 is movement only. The governor moved to cv08. |
| Governor swaps one blind spot for another | Now judged by work and by a snapped frame limit: time spent inside frame callbacks against the frame budget, and frame gaps against the nearest known limit (11.1, 16.7, 22.2, 25, 33.3 ms). New tests: steady 40 ms frames with 30 ms of script step down; steady 33.3 ms with 3 ms of script do not. |
| Deck 7 is measurement handed to the user | cv10 applies what it measures (text size, dead zone, rumble level, frame limit) and shows «Aplicado». cv13 is the named follow-up build with the numbers it may change. cv09 fails soft: the page works with no preload, and the app falls back to today's start-up on any error. The old AppImage is kept beside the new one. A launch under real Electron before hand-over needs your permission to download it (question 7). |
| cv02: thin, off-topic Spanish; feints rarely seen; third help layout | Fifteen of the eighteen new lines are campaign phrases spoken by the enemy («Te dice: ¡Dale, de una!»), and the meaning is the move. They enter fights as the campaign teaches them, across days 1 to 10. A misread sends that phrase to the campaign's Repaso. El Farolero feints too. Moves sit on A, B, RB, RT and LT so Y, X and LB keep their meaning on every screen. |
| Four builds write to the map bar | The bar has one owner: `HZcv.bar(slot, html)` in the shared runtime with fixed slots (goal, clue, prompt, extra). The other builds only call it. The combined test measures it at three text sizes with the longest clue and the Frases prompt together. |
| cv03 too big | Split into cv03a, cv03b, cv03c, with the proven layer in cv00. |
| cv07: voice budget and "pick one of three" | Care lines are recorded last. Place questions are a move, not a list. |
| Two Dre findings not carried | The English help is now cv12. Tía Tachi is listed under "Not in this plan" with the reason and a question for you. |
| cv09: two save rules | One rule: the newest save wins by its `savedAt` time, through the loader the game already has (`window.__EMBED_SAVE`), and the losing copy is kept as a file. |

## How the seven issues are answered

| Issue | Root cause found in the maps | Answer |
|---|---|---|
| Fun 1: you mostly read and pick from a list | Walking is uneven and four-way at 45 degrees to the stick, rooms pause 316 ms, fights are two clicks a turn with no feedback, the café is 14 clicks on a list | cv01, cv02, cv07 |
| Fun 2: wide, not deep | Campaign phrases feed nothing, two health numbers, XP buys nothing, care changes nothing, four review stores | cv02 (campaign into fights and back), cv04, cv05a, cv05b, cv06, cv07 |
| Fun 3: no danger or mystery | A reader wins 30/30 with 0 HP lost on three sentences; nothing is ever at risk; every goal has a drawn path | cv02, cv05b, cv06 |
| Fun 4: Spanish sits on top | Three fight sentences; care answered by throwing out absurd options; a correct greeting marked wrong; English help that changes by screen | cv02, cv04, cv06, cv07, cv12 |
| Deck 5: a web page in an app | Three nested centred columns with no height; 58 to 88% of the screen used; 53 to 95% of text under 16 px; a splash, not a menu | cv00, cv03a, cv03b, cv03c, cv11 |
| Deck 6: controller added on top | The stick is read as four grid directions that sit diagonally on the painted town; menu repeat drives room walking; fights are a focus ring; two run systems multiply; X needs two presses | cv01, cv02, cv04, cv07, cv11 |
| Deck 7: never tuned on a Deck | The governor reads a 30 fps limit as a slow machine and saves tier 3; no sleep or wake handling; no pause under the Steam overlay; 62 MB of music decoded at boot; cursor and text selection live | cv08, cv09, cv10, cv13 |

## Rules every build follows

1. **Shape.** Each build is `tools/cv/<id>.js` exporting `{ patch(html, o), anchors, MARK }`, an optional `tools/cv/<id>_rt.js` with the runtime it embeds, and a required `tools/cv/<id>_test.js` that drives the real page through `tools/cdp150.js`. No two builds share a file or an anchor.
2. **Base and chain.** `out/ship_s157.html` was produced by the 6.4 folder build and `tools/pack_folder.js` (see `tools/ship157.ps1`), and `cur/emp.html` is a copy of it. `tools/arte/chain.js` builds from `cur/arte_base.html` and cannot reproduce it, so cv builds do not join that chain. `tools/cv/chain.js` reads `out/ship_s157.html`, refuses any other base (SHA-256 `FFFA08A071CF0D0179221F6943A660DE26870C0E29C18CE899D2674AD8617213`), applies the builds that exist in the order cv00, cv01, cv02, cv03a, cv03b, cv03c, cv04, cv05a, cv05b, cv06, cv07, cv08, cv09, cv10, cv11, cv12, cv13, and writes `out/cv.html`. `--only cv00,cv01` builds a subset so each build can be shown alone. The chain alone owns `</head>`, `</body>`, the three voice anchors and the release string. A build hands the chain its style and script text through `o.style(id, css)`, `o.script(id, code)` and `o.early(id, code)`, and its voice through `o.voice(manifest)`.
3. **Ship step.** When you say ship: `out/cv.html` is copied to `out/ship_s158.html` and `cur/emp.html`, the release string goes from 1.56 to 1.57 (with `tools/fx150safe.js` kept in step), the new file's hash becomes the chain's pinned base, and the AppImage is rebuilt from it. `tools/arte/chain.js` is left as it is.
4. **Exactly once, never twice.** Every source edit goes through `o.rep(html, anchor, replacement, label)`, which throws unless the anchor occurs exactly once. The chain adds `<meta name="cvNN" content="applied">` per build and refuses a page that already carries one.
5. **Gates in the chain** (`tools/cv/gates.js`). All are read-only.
   - Before any edit: the base hash matches, and every listed anchor of every build occurs once. After each build: the anchors of the builds still to come occur once.
   - Banned calls (`Math.random`, `speechSynthesis`, `getUserMedia`, `SpeechRecognition`, `<input`, `<textarea`, `contenteditable`) are searched only in the text of the embedded `*_rt.js` files. Anchors are not searched, because they quote the page as it is. One named exception: `cv08_rt.js` may name `speechSynthesis` in the three lines that switch it off.
   - Typing: the same scan that ends `tools/notype.js` (any `<input` or `<textarea` that is not read-only, file, checkbox, radio, range, hidden or button; any rendered `data-hookedit`), run without writing. `tools/notype.js` itself is not run: it is a one-time patcher and its first anchor no longer exists.
   - Every script block of the result parses. `tools/lint_banned.js` and `tools/zz180scrub.js --check` pass on the result. New clips pass `strip()` from `tools/arte/arteClean.js`. The audio tag form is unchanged, so the AppImage builder's `split_audio()` still works.
   - Dry run on the unmodified `ship_s157.html` today: typing scan exit 0 (2 tags seen, 0 left), `lint_banned.js` exit 0, `zz180scrub.js --check` exit 0. Script: `C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/plan/gate_dry.js`.
6. **Save.** All new save data lives under one new key, `st.cv`, plus extra fields named `cv…` on objects that already exist. Nothing that exists changes type or meaning. A fight in the grass is never written to the save at all.
7. **Names.** Runtime globals are `HZcv` (shared) and `HZcv01` to `HZcv13`, with `HZcv03a`, `HZcv05b` and so on for the lettered ones. Functions and CSS ids carry the build suffix. The map canvas already has `id="cv"`, so no new element id starts with a bare `cv`.
8. **No hint of how it was made** in any shipped comment, name or copy.
9. **Voice.** A build that needs voice ships `audio/cv/<id>.json` in the shape of `audio/v186/manifest.json` and its mp3 files. `tools/cv/voz.js` embeds them with the anchors exported by `tools/fx183w.js`. Every new line goes past the Costeño advisor before it is recorded, is recorded once with `eleven_v4`, and is logged. A sentence that already has a clip is reused.
10. **Tests.** One headless browser per test, closed at the end, one test at a time on this PC. Ports 9600 to 9616. Tests seed a fresh save through `C.load(file, {})`, check `mode==="world"` before walking, close the "Un cuento para ti" screen if it opens, and set `localStorage.hz_title174d="1"` only when the title is under test. Every test ends with: no page errors, fits 1280x800 with no scrollers, smallest text at least 12 px, the save opens in `out/ship_s157.html` with the same number of top-level keys.
11. **Old tests.** `tools/arte/upgrade64_test.js`, `arteUI_test.js`, `arteMenu_test.js`, `arteShop_test.js`, `arteLines_test.js` and `arteLevel_test.js` are re-run on `out/cv.html`. Where a build changes something they pin on purpose, the build's own test states the old assertion and the new one.

## The builds in detail

All anchors were counted in `out/ship_s157.html` on 2026-12-28: 105 anchors, each occurs exactly once, none overlaps another. The counting script is `C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/plan/p2_check.js` and its input is `p2_anchors.json` in the same folder. In the tables below long anchors are shortened with "…"; the appendix has them word for word.

### cv00 Cimientos: the build line, the shared helpers, and every screen full-screen

Size: large. Issues: Deck 5. Depends on: nothing. Voice: none. Game anchors: none (only the six the chain owns).

Files: `tools/cv/chain.js`, `gates.js`, `core_rt.js`, `core_css.js`, `voz.js`, `t.js` (test helpers), `cv00_test.js`, `all_test.js` (the combined test).

What the player sees: every new-style screen (pause menu, dialogue, fight, settings, character, Bitácora, places, shop, room) is 1280x800 edge to edge with its hint bar pinned to the bottom. The walk-in room picture grows from 1078 to about 1200 px wide. The small "HORIZONTE · VIDA" lines above titles are gone.

How:
- The layer the screens map tried live, unchanged: one style with `@layer hzfull{…!important}` on `body.hz-screen .wrap`, `#view:not([hidden])` and `#view>#hzr` (grid `auto minmax(0,1fr) auto`, `min-height:100dvh`). Layered important rules beat all 6,910 `:not(#id)` pads. Never a `display` rule on `#view` or `#world` without `:not([hidden])`. In the trial all nine `#hzr` screens went to 100% of the screen, the map was untouched and there were no errors.
- Shared runtime `HZcv` (`core_rt.js`):

| Call | Does |
|---|---|
| `HZcv.S()` | returns `st.cv`, creating `{v:1}` on first use |
| `HZcv.K` | every tunable number in one table (dead zone, rumble strengths, governor limits, duck level). cv13 changes only this table |
| `HZcv.rumble(ms, strong, weak)` | dual rumble through `window.HZpadM.vibrationActuator`, scaled by `S().rum` (0 off, 1 normal, 2 strong), silent when the last input was not a pad, never throws |
| `HZcv.fb(tier, opts)` | one call for feedback, tier `"s"`, `"m"` or `"l"`: rumble, optional punch on `opts.el`, flash, number pop, hit-stop of at most 150 ms. With `S().fx===0` or reduced motion only the number and the bars remain |
| `HZcv.bar(slot, html)` | the only writer of the map bar's new parts. Fixed slots in a fixed order: `goal`, `clue`, `prompt`, `extra`. Each slot has a maximum width, the clue may wrap to a second line, nothing is ever cut with "…". With no `goal` set the game's own `#almaMapQuest` stays visible |
| `HZcv.keys(page, {pad, dir})` | one dispatcher for buttons and directions on a named page (`fight`, `cafe`, `care`). cv02 and cv01 connect it to the pad router; other builds only register |
| `HZcv.on / emit` | small event bus: `pause`, `resume`, `day`, `door`, `fightEnd` |
| `HZcv.has(id)` | true when that build is in the page |

Other builds call these with a guard (`window.HZcv&&…`), so a missing build never breaks another.

Combined test `all_test.js` (run after every build is added): applies every finished build, plays a scripted ten minutes on a fresh save (intro, Emily, café, walk, fight, shop, care, one campaign day) and checks: no page errors; the map bar at text sizes 0, 1 and 2 with the longest clue and the Frases prompt both present, nothing clipped, hero still walks; `#hzr-keyboard` never appears and no typing box is ever visible; the old save still opens; the new save opens in `ship_s157.html`. It also prints one number before and after: of all presses that change the game, the share that either move a highlight or press A on a highlighted list item.

Test `cv00_test.js` (port 9600): the chain with only cv00 gives a page that differs from the base only by the cv00 meta, style and script; every gate exits 0; applying twice is refused; a wrong base is refused; nine `#hzr` screens measure 0,0,1280,800 with the hint bar's bottom edge at 800; the map canvas is unchanged and the hero walks; the room picture is at least 1200 px wide.

Risks: body classes such as `dash70` leak between screens, so no rule depends on them; old screens that are not `#hzr` only get wider here (cv03a to cv03c finish them); the helpers are used by fifteen builds, so their signatures are frozen once cv00 passes.

### cv01 Manos: the stick, the step, the bump, rooms

Size: large. Issues: Fun 1, Deck 6. Depends on: cv00. Voice: none.

Files: `tools/cv/cv01.js`, `cv01_rt.js`, `cv01_test.js`.

What the player sees: in the painted town the stick walks where it points. Today the four grid directions sit diagonally on the screen, so pushing "up" walks up and to the right. After this build, pointing along a street walks the street, and pointing straight up, down, left or right crosses the grid diagonally in a straight line. Pushing into a wall at an angle slides along it. The D-pad keeps the four street directions exactly as today. Steps have an even beat, a full tilt runs, B and RB give one run speed, a wall gives a nudge and a short rumble, talking and doors give a tick, rooms respond at once, and the X auto-walk moves at walking speed.

| Change | Anchor (block) | Edit |
|---|---|---|
| Eight directions | `const DIRS={up:[0,-1],…right:[1,0]};` (core) | four diagonal entries are added to the table, so every lookup stays defined |
| | `if(stepping\|\|dlgOpen\|\|mode!=="world")return;P.dir=d;` (core) | a diagonal step keeps `P.dir` on one of the four facings (`HZcv01.face(d)`), so sprites and `facing()` are untouched |
| | `if (dir !== worldDir) { if (typeof held !== 'undefined') { … worldDir = dir; }` (core pad loop) | in the world branch only, the direction comes from `HZcv01.dir(pad, dir)`: D-pad as today; stick in eight screen sectors with a round dead zone (0.24 in, 0.18 out) and a 12 degree hold before a sector changes. Menus keep `dirOf` untouched |
| Even steps, speed | `stepping=true;P.moving=true;const t0=performance.now();const dur=Math.max(1,` (core) | `t0` is the previous step's end when it ended less than 40 ms ago, else now; `dur` is multiplied so a diagonal covers the screen at the same speed as a street step (x1.79 across, x0.89 up and down) |
| | `if(k<1)return;window.STEPANIM=null;P.x=nx;P.y=ny;` (core) | records the step's end time |
| Bump and slide | `&&nx<MW-1&&ny<MH-1&&!npcAt(nx,ny))){return}` (core) | `HZcv01.bump(d)`: a 90 ms nudge of 0.12 tile, `rumble(25,0,.35)`, at most once per 260 ms, never while auto-walking, never sets `stepping` |
| Auto-walk speed | `if(Math.random()<.05)save();updHud();if(autoWalk)setTimeout(autoStep,25)}` (core) | the next auto step is queued as a microtask, not a 25 ms timer |
| One run | `function setRun(on){if(on===running)return;running=on;` (emp-rt) | publishes the run state |
| | `window.HZrun116=d=>running()&&inWorld()…Math.round(d*.58):d;` (fx116) | RB gives the same x0.55 and does nothing when B-run is on |
| | `setRun(inWorld&&(runLock\|\|shiftRun\|\|pr(1)));` (emp-rt) | adds "stick past 0.9" (off below 0.8); the D-pad always walks |
| Rooms | `if(d&&(d!==repeat\|\|t>repeatAt)){moveFocus(d);repeatAt=t+(d!==repeat?310:120)}` (hzr-runtime) | `HZcv.keys` gets the direction first; no repeat delay while `#casa-scene` is on screen; menus keep 310/120 |
| | `if(!solidRoom(x,y)){r.fx=r.x;…banter(r.started)}` (casa-runtime) | an `else` that rumbles once on a blocked room step |
| Settings | `+button("guide","Guía del control","","Controller button guide")` and `guide:()=>window.HZAlma.show("controls"),backup:()=>open(savesPage),` (vida-runtime) | three rows: «Palanca: Libre / Clásica», «Vibración: Normal / Fuerte / Apagada», «Efectos: Completos / Suaves» |

Rules of the eight-way step: before a diagonal is tried, `HZcv01.pick` checks the target square and the two squares beside the path. If the diagonal is closed it takes whichever of its two street steps is open (that is the wall slide), and if neither is open it bumps. A diagonal never ends on a door: doors are entered by a street step, so the door code is unchanged. `arrive()` runs once per step as today, so grass counting, the clock and followers need no change. The path finder and the auto-walk stay four-way. With the painted town off, or «Palanca: Clásica», the stick is four-way as today with the new dead zone.

Runtime only: outermost, feedback-only wrappers on `talkTo` and `enterBuilding` give a small and a medium tick and emit `door`. They always pass the call on unchanged.

Test (port 9601), numbers to pass:
- Stick at eight angles: the hero's screen track is within 8 degrees of the stick, and screen speed is the same in all eight within 10%. Pointing along a street changes only one grid coordinate.
- Pushing diagonally into a straight wall moves the hero along it; into a corner, it bumps.
- D-pad up still gives `P.y − 1` per step, exactly as before (every old walking test passes unchanged).
- 20 held street steps at 60 Hz: each 130 ms give or take 9, longest minus shortest at most 17 ms (today 133 and 150).
- 0.20 tilt does not move, 0.30 walks, 1.0 runs at 11 to 12.5 tiles a second, B and RB together at most 12.5 (today 19.2).
- Wall: one rumble call of 40 ms or less on the spy actuator, hero back on the tile within 150 ms, `stepping` false.
- Room: gap between first and second step at most 150 ms (today 316).
- Auto-walk at least 7.0 tiles a second (today 5.5). B and any direction still stop it.
- A build-time list of every read of `held` and `P.dir` in the page, each checked against the four new keys.
- Feel score out of 14 for "one step" and "bump", before and after.

Risks: a stuck `stepping` flag freezes the hero, so the bump never touches it; any code that compares `held` to a fixed direction name must tolerate the new keys (the listing in the test is the guard, and «Clásica» is the escape hatch); a long frame hitch must not carry into the next step (capped at 40 ms); `fx134gear` wraps `HZrun116` again, so the measured speeds are the proof.

### cv02 Golpe: fights you play with your thumbs, in the Spanish you were taught

Size: large. Issues: Fun 1, Fun 2, Fun 3, Fun 4. Depends on: cv00. Voice: 18 Narrador lines.

Files: `tools/cv/cv02.js`, `cv02_rt.js`, `cv02_test.js`, `audio/cv/cv02.json` and clips.

What the player sees: A Atacar, B Esquivar, RB Defender, RT Concentrarse, LT Dialogar. X is still the hint, Y is still English, LB still says the line again, Menu leaves. Each move shows its button. A strong hit freezes for a tenth of a second, the enemy flashes and jolts, the number pops, the bars slide, the pad kicks. A misread shakes the screen and waits for A so the reason can be read. After a good move the next line arrives by itself.

The enemy now talks. Next to the three sentences that exist today, he says phrases from La Campaña, and what the phrase means is what he does:

| He says something that means | He is about to | You |
|---|---|---|
| "go, right now" («¡Dale, de una!», «¡De una!», «Con permiso.») | come at you | Esquivar or Defender |
| "wait, hold on, not sure" («Espérate, no te entendí.», «Más despacio, por favor.», «¿Cómo así?», «Un momentico, déjame pensar.», «Depende.», «Mmm, no sé.») | hold behind his shield | Concentrarse |
| "all calm, friendly" («Tranquilo, no pasa nada.», «¿Qué más?», «¡Ajá! ¿Y entonces?», «Estoy cansado.», «Tienes razón.», «Todo bien por acá.») | drop his guard | Atacar or Dialogar |

A phrase only appears in a fight after the campaign has shown it to you (`HZcampana124.met(id)`), and phrases the campaign says are due come first (`HZcampana124.due()`). So day 1 adds six across the three enemies (three of them El Vigía's), day 2 three more, and the rest arrive on days 6, 7 and 10. Each enemy has his own five phrases. A misread of a phrase sends it to the campaign's Repaso (`HZcampana124.queue(id)`), and every read is reported to the ladder with the sentence that was shown. From the second fight on a save, El Farolero and El Guardián can feint: a calm phrase followed by «Pero no te quita el ojo.» or «Pero aprieta el puño.» means he is not open. The rules the reviews praised do not change: reading wins, mashing loses, a story loss gives the softer rematch.

| Change | Anchor (block) | Edit |
|---|---|---|
| Fourth intent | `const FIGHT_OK={charge:["guard","dodge"],guard:["focus"],open:["strike","parley"]},` (vida-runtime) | adds `feint:["guard","dodge"]` |
| | `open:{es:"Baja la guardia y queda expuesto.",…}};` | adds the `feint` entry with its hint |
| | `b.trail=(past+k[0]).slice(-4);b.planned=b.turn;return b.intent=k` | `HZcv02.plan(b,k)` may mark the turn as a feint with `b.cvF=b.turn`. `b.intent` stays `"open"`, so the previous release still understands the save |
| | `const s=S(),f=FOES[b.foe],i=intent(b),good=FIGHT_OK[i].includes(move),full=b.energy>2;` | `i` goes through `HZcv02.eff(b, …)` |
| | `else{msg="Se te fue la oportunidad.";tr="You missed your chance."}` | adds the feint miss: «¡Era una finta! Te golpea.» |
| Wordings | `session=b;const f=FOES[b.foe],i=INTENTS[intent(b)],result=b.finished;` | `i` comes from `HZcv02.tell(b, …)`, which picks the sentence by a fixed hash of the fight seed and turn and stores it in `b.cvT` |
| | `HZlv186.intent(i,INTENTS[i].es,move,used,b.last&&b.last.ok);` | the ladder is told the sentence that was shown |
| Feedback | `remember("intent-"+i,good,used);try{if(good)sfx.ok(1);else sfx.no()}catch(_){}persist()}` | `HZcv02.hit(b,move,i,good)` records what to play and queues a missed phrase for Repaso |
| | `frame(f.name,body,a,{line:i.es,redraw:fightPage,back:world,page:"fight"})` | `HZcv02.draw(b)` runs after each redraw: glyphs on the moves, no focus ring with a pad, the effect for the last move, bars tweened from their old values |
| | `button("next","Siguiente turno","gold")` | reads «Entendido» after a misread |
| Buttons | `function handlePad(i){if(!kb&&window.HZCasa?.roomPad?.(i))return;` (hzr-runtime) | `HZcv.keys` gets the press first; cv02 registers the `fight` page |
| | `for(const i of [0,1,2,3,4,5,9])if(b[i]&&!prev[i]){handlePad(i);break}` (hzr-runtime) | adds 6 and 7 (LT, RT) |

Rules of the new parts: the first fight on a save uses only the three sentences that exist today and has no feint. At least half the turns use a campaign phrase once three of that enemy's are met. A feint can only replace an "open" turn, never the first open of a fight, about one open in three by a fixed hash. The first feint ever seen shows its hint by itself and counts as helped. Feedback tiers: a full-strength strike is large (110 ms stop, `rumble(120,.8,.5)`), other good moves are medium (60 ms, `rumble(50,.3,.5)`), a misread is a 220 ms decaying shake with `rumble(220,.9,.4)`. One press is kept through a stop. Auto-advance waits 650 ms after a good move and A skips it.

Honest limit: a player who understands every sentence shown is safe, as the reviews asked. The danger is in phrases that are met but not yet solid, in feints, and in what you carry (cv05a, cv05b).

Voice, Narrador (`SsO7anq9lnFq4QW8bfch`), about 440 characters. Each phrase is a campaign phrase word for word.
1. «Te dice: ¡Dale, de una!» (El Vigía)
2. «Te dice: Espérate, no te entendí.» (El Vigía)
3. «Te dice: Más despacio, por favor.» (El Vigía)
4. «Te dice: Tranquilo, no pasa nada.» (El Vigía)
5. «Te dice: ¿Qué más?» (El Vigía)
6. «Te dice: ¡De una!» (El Farolero)
7. «Te dice: ¿Cómo así?» (El Farolero)
8. «Te dice: Un momentico, déjame pensar.» (El Farolero)
9. «Te dice: ¡Ajá! ¿Y entonces?» (El Farolero)
10. «Te dice: Estoy cansado.» (El Farolero)
11. «Te dice: Con permiso.» (El Guardián)
12. «Te dice: Depende.» (El Guardián)
13. «Te dice: Mmm, no sé.» (El Guardián)
14. «Te dice: Tienes razón.» (El Guardián)
15. «Te dice: Todo bien por acá.» (El Guardián)
16. «Pero no te quita el ojo.»
17. «Pero aprieta el puño.»
18. «¡Era una finta! Te golpea.»

Test (port 9602), on the game's own rules through `HZVida.debug`:
- A reader who knows every sentence shown wins at least 27 of 30 against each enemy at full health. Atacar every turn loses 30 of 30. No input for 60 seconds changes nothing.
- A "three-sentence" player (knows only today's three sentences and guesses the rest by a fixed hash) wins fewer than 40% against El Farolero once his five phrases are met.
- A reader who treats a feint as an opening loses HP on every feint.
- With no campaign phrase met, only the three old sentences appear. With day 1 done, El Vigía's three day-1 phrases all appear within three fights against him, and none that is not met ever appears.
- A phrase misread appears in `HZcampana124.due()` afterwards.
- A, B, RB, RT, LT each make their own move (read back from `activity.moves`). X shows the hint, Y the English, LB replays the clip, Menu leaves and a story fight resumes later. The A/B and X/Y swap setting still applies.
- A presses equal turns plus misreads. Every resolved move fires the spy actuator with its tier. No stop is longer than 150 ms. A press during a stop is kept.
- The sentence on screen, the sentence sent to the ladder and the clip played are the same. After a reload mid-fight the same sentence is shown.
- A save taken on a feint turn opens the fight in `out/ship_s157.html` with no error.

Risks: B stops meaning "back" inside a fight, so every move shows its button and Menu always leaves (question 1); a phrase standing for a move must feel fair, so the three meanings are shown once on the first fight's result page («Si dice vamos, viene. Si dice espera, se cubre. Si está tranquilo, es tu momento.»); `HZVida.debug.resolve` is a copy, so the source text is what gets patched.

### cv03a Letra y medida: text you can read in the hand, nothing off the bottom

Size: medium. Issues: Deck 5. Depends on: cv00. Voice: none.

Files: `tools/cv/cv03a.js`, `cv03a_rt.js` (style text), `cv03a_test.js`.

What the player sees: no visible text under 15 px on the new screens and the map bar (14 px on the old hub). Bitácora's seven tiles sit four across and its hint bar is no longer cut off. The shop's Vestuario shows all its rows without scrolling. The balance shows once. Shop buttons stop reading "Volver / Back / Back".

How: in the cv00 layer's style of its own: middle rows stretch (`.vida-dialogue`, `.vida-fight`, `.vida-journal`, `.vida-split`, `.vida-settings`, `.casa-content`, `.alma-layout`, `.hzr-journal`); Bitácora and Vestuario four across; a 15 px floor for `#hzr` and `#world .hud`, 14 px for `#m164`; nested panel borders and radii removed so each screen has one surface. One source edit: `'<section id="hzr" class="hzr-wrap casa-shell casa-panel">'` (casa-runtime) gains `hz-nogl`, which the Vida shell already has, so the older gloss pass stops writing inside shop buttons.

Test (port 9603): on fourteen screens (pause menu, dialogue, fight, Vida settings, character, Bitácora, places, shop five tabs, room, older journal) smallest visible text at least 15 px, share of characters under 16 px at most 25% (today 53 to 95%); Bitácora 800 px tall with its hint bar's bottom at 800 (today 829 to 839); Vestuario 800 px tall (today 996); text sizes 1 and 2 still fit; no button reads the same word twice. Old assertion that changes: `upgrade64_test` expects `scrollY>0` on the last wardrobe row; new assertion: the last wardrobe row is visible with `scrollY` 0.

Risks: 319 inline font sizes and about 520 small-size rules exist, so the floor is set with layered rules on the shells and checked by measuring, not by reading the code; a longer line can push a button off screen, which the fourteen-screen sweep catches.

### cv03b Una sola barra: one hint bar, no frame on the map, wipes and banners

Size: medium. Issues: Deck 5. Depends on: cv00. Voice: none.

Files: `tools/cv/cv03b.js`, `cv03b_rt.js`, `cv03b_test.js`.

What the player sees: the same hint bar on every screen, Spanish first, same glyphs. The map has no frame and no margins, and its top strip is slim with its parts always in the same order. Entering a fight, a house or the shop gets the pixel wipe that only old battles had. Toasts become a banner at the top centre.

| Anchor (block) | Edit |
|---|---|
| `'<footer class="vida-footer"><span><kbd>LS / ↑↓</kbd> '` (vida-runtime) | footer built by `HZcv03b.bar("vida", opts)` |
| `'<span><kbd>A</kbd> Confirm · <kbd>B</kbd> Back · <kbd>Y</kbd> English</span></footer></section>'` (casa-runtime) | same helper |
| `<footer class="alma-footer"><div><kbd>↑ ↓</kbd> '` (alma-runtime) | same helper |
| `'<footer class="hzr-foot"><span><kbd>↑ ↓ ← →</kbd> Mover</span>…<kbd>B</kbd> Volver</span>'` (hzr-runtime) | same helper |
| `if(c.id==="cr170root"){try{s+=":"+W174d.HZcr170.state().scr}catch(_){}}return s}` (un174d_rt) | the screen signature gains `:battle` for a Vida fight and `:place` for a room or shop entered from the street |
| `const bat174d=s=>/(^\|\.)bt(\.\|$)\|:battle$/.test(s\|\|"");` (un174d_rt) | also matches `:place` |

Style: `#stage` border, radius and the 6 px margins removed; `.hud` children ordered with CSS `order` (their DOM order changes between loads); the floating `.hz-chips` and the dead `#foot72` hidden; `#toast126>.toast` restyled. Every `#hzr`, shell class and `data-hzr` name stays, because focus, voice replay, portraits and the tests depend on them. The bar's own layout belongs to `HZcv.bar` in cv00; this build only styles the strip around it.

Test (port 9613): the hint bar's words and glyphs are identical in kind across the four shells and its bottom edge is at 800; map canvas at least 1276x720; the hero still walks with a toast up (the `overlayUp()` centre test stays false); map strip order identical over five reloads; `HZfx174d.wipes` goes up on entering a fight, a house and the shop, and not between a room and a panel inside the same house.

Risks: anything new that covers the centre of the map canvas silently stops walking; the six old hint systems are hidden, not removed, so a screen this build missed shows no hints at all, which the sweep in cv03a's test list is repeated here to catch.

### cv03c La Campaña en pantalla completa

Size: medium. Issues: Deck 5. Depends on: cv00, cv03b (hint bar helper). Voice: none.

Files: `tools/cv/cv03c.js`, `cv03c_rt.js`, `cv03c_test.js`.

What the player sees: the screens you reach with LT from the map (the campaign's day page, the Frases nuevas cards, the «¿Qué dirías?» check and its second chance, the "¡Listo!" page and the day report) fill the screen like the rest: a title strip with Volver at the top, the content in the middle with cards four across and answers as three wide rows, the shared hint bar at the bottom, and text at 15 px or more with Spanish lines at 22 px.

How: every campaign page is `head(title)` plus one `.win.stack` inside `#cpRoot`, and the body carries the class `cp124on` while one is open. So one style in the cv00 layer, keyed on `body.cp124on`, does the layout: `.wrap` full width, `#view:not([hidden])` as a three-row grid of full height, the `.win` loses its card border and radius, `.cpCards` four across, options 56 px tall. One source edit: `if(f&&f.focus)f.focus()}catch(_){}hudSync();chipUpd()}` (p122_campana, end of `wire()`) also calls `HZcv03c.wire()`, which adds the hint bar after `#cpRoot` on every redraw. These pages keep their own focus and keys; they do not become `#hzr` screens, because the `#hzr` router would take their controls.

Test (port 9614): from the map, LT opens the day page; day page, cards, check, second chance, "¡Listo!", report each measure 0,0,1280,800 with no scrollers and the hint bar's bottom at 800; smallest text 15 px; A still picks the focused card and B still goes back; the pager still pages; leaving returns to the map with `cp124on` removed. The cv00 combined test's screen sweep is extended to these six screens.

Risks: the campaign has about twenty page kinds and this build measures the six on the daily path; the others get the same layout by rule and are spot-checked, not swept; the old hub and the old quiz battle are not touched (see "Not in this plan").

### cv04 Puerta: the first ten minutes, X, Repaso

Size: medium. Issues: Fun 2, Fun 4. Depends on: cv00 (bar). Voice: 1 Emily line.

Files: `tools/cv/cv04.js`, `cv04_rt.js`, `cv04_test.js`, `audio/cv/cv04.json` and clip.

What the player sees: a new game walks you to Emily, she opens «La invitación», and the café is the first thing you do. No "Día 1 de 30" pop-up arrives in the middle of that. After the first job Emily says she has kept some phrases for you, and the top bar shows "LT · Frases de hoy" until they are done. X always does what the bar says, on the first press, and with a dialog open X simply continues it. «Te llevo» walks. Leaving Frases nuevas in the middle comes back on the same tanda. Repaso never says "nothing to review" after you have played. A correct greeting is never marked wrong.

What was found live (reviewer's run, `rv_live_out.json`): the intro already sets the route to Emily and starts walking. About 1.3 seconds later `brief()` in `fx118` opens "¡Día 1 de 30, mi amor! Hoy en La Campaña empiezas con Frases nuevas". With that dialog open Vida's `route()` returns false, so X falls through to the campaign's own X hook, which replaces the route with `{npc:"boone",cp124:"frases"}`. That is the worksheet.

| Change | Anchor (block) | Edit |
|---|---|---|
| Brief held | `if(a.brief===t)return false;` (fx118, start of `brief()`) | followed by `if(window.HZcv04&&HZcv04.hold())return false;`. `hold()` is true while Vida is on and its story step is below 2 (the first job not yet done). The brief is not marked as shown, so it arrives later the same day |
| Brief text | `"Hoy en La Campaña empiezas con "+sp.es+"."` (fx118) | with Vida on, the dialog is Emily's offer line (voiced) and the bar's `prompt` slot is set |
| X with a dialog open | `if(!S().enabled\|\|mode!=="world"\|\|dlgOpen)return false;` (vida-runtime, `route()`) | with Vida on and a dialog open, `route()` calls the game's own `advanceDlg()` and returns true, so no inner X hook ever runs. The other two conditions are unchanged |
| X walks | `else if(o.npc){setNav({vida:true,npc:o.npc},o.subtitle)}else{open(journal);return true}return true}` (vida-runtime) | after a route is set, `nextMove()` starts the walk in the same press |
| Bar and X agree | `const q=E("almaMapQuest");if(!q)return;const o=objective(),line=o?` (vida-runtime) | the goal goes through `HZcv.bar("goal", …)`; when a route that is not Vida's is set, the bar shows that route's label |
| Te llevo | `{cp124:s,cpd:n}),l.place)}catch(_){return openScreenSafe(()=>openStep(n,s))}` (p122_campana) | starts the walk after the route is set |
| Tanda saved | `if(!CP.bs){CP.bs=batches(n);CP.bi=0}` and `if(s==="frases"&&CP.bi+1<(CP.bs\|\|[]).length){CP.bi++;…return render()}` (p122_campana) | the batch number is kept in the day record as `cvBi` and read back |
| Repaso | ``if(items.length<3){openScreen(()=>{view.innerHTML=`<div class="stack" …>Nada que repasar todavía</h1>`` (emp-rt) | before the empty page, `HZcv04.review()` opens the campaign's due questions if there are any, else Vida's review |
| | `route,state:()=>copy(S()),debug:{S,ORDERS,QUESTS_V,FOES,INTENTS,` (vida-runtime) | exports `review:()=>open(nextReview)` |
| | `window.HZcampana124=function(n){return open(n)};` (p122_campana) | adds `.repaso()` that opens today's Repaso step when its queue has items |
| Greeting | `return mk("sit",dd,{cue:null,hide:false,sit:m==="sit"?sitAlt(p,q.sit):sitFor(p)})}` (p122_campana) | a situation-only question drops any wrong option with the same job (`fn`) as the answer, refills from other jobs, and is skipped if fewer than two remain |
| | `if(!dd\|\|dd.length<2)dd=(diff.length>=2?diff:fresh(pool)).slice(0,2);` (p122_campana) | the first-chance fallback gets the same filter |

The "LT · Frases de hoy" prompt is shown only when cv03c is in the build, so the bar never leads into a screen that still looks like a card.

Voice, Emily (`ZBwnRDv8bTJaHNXcXHiA`), 63 characters: «Mi amor, te guardé unas frases para hoy. Cuando quieras, vamos.»

Test (port 9604):
- Fresh save, intro, then for 6 seconds a pad X every 500 ms; a second run with a click on the route button every 500 ms; a third with `HZnext()` called directly every 500 ms. In all three `st.nav.cp124` is never set while the story step is below 2, the hero reaches Emily, and «La invitación» opens.
- The same three runs on a build with only cv04's listed anchors applied (no other build), to prove the fix does not lean on anything else.
- No brief dialog before the café is finished; exactly one offer afterwards, with its clip.
- In six states (fresh, after step 0, with a campaign route, with a side job, with a favour, story done) the bar's title matches what one X press does. Each state is repeated with a dialog open: X advances the dialog and the route is unchanged.
- From the map with no route, one X changes `st.pos` within 1 second. «Te llevo» does the same.
- Finish tanda 1, reload with that save: "tanda 2 de 2". The same save in `out/ship_s157.html` opens with no error.
- After only a café shift, Repaso shows a question.
- Sweep of days 1 to 30, 200 seeded draws each, first and second chance: no situation-only question has a wrong option that shares the answer's job.

Risks: `HZnext` is wrapped several times, so both edits are inside the owning functions, not one more wrapper; other pop-ups on the same 2-second timer (`ret162`, `vehicles`, `milestones`) can still open a dialog in the first minutes, which is why X with a dialog open is fixed at the root and not only the brief; a player who ignores LT never starts the campaign, which is why Emily says it out loud; the campaign's day count (`c.d0`) is not touched.

### cv05a Una vida: one health bar that remembers

Size: medium. Issues: Fun 2. Depends on: cv00. Voice: none.

Files: `tools/cv/cv05a.js`, `cv05a_rt.js`, `cv05a_test.js`.

What the player sees: the health bar on the map is the one you fight with. What a fight leaves you with stays. Sleeping in your bed, cooking a meal or rising a Rango fills it. Each Rango adds 1 to the maximum, up to 8, so XP buys something. A story or side-job fight never starts below half, and its practice rematch after a loss starts full, exactly as today. Below 60% the bar pulses, and at home Emily's existing lines point you to the stove and the bed.

| Change | Anchor (block) | Edit |
|---|---|---|
| Carried health | `hp:f.hp,hero:maxHealth(),maxHero:maxHealth(),` (vida-runtime) | a fight starts at the carried value (story and side fights: never below half; a rematch: full) |
| | `S().fightRetries=0;window.HZCasa?.consumeMeal?.();S().outcome=result;` | a win or peace stores what is left in `st.cv.hp` |
| Rango | `function maxHealth(){const s=S();return 24+4*(s.perks.vigor\|\|0)+` | plus `min(8, level − 1)` |
| | `window.HZVida={version:"4.1",usesAmbience,` | exports a small `cv` handle (`maxHealth`, `startFight`, `award`, `finish`, `persist`) for the map bar and for cv05b |
| Map and menu show it | `const c=objective();let hp=0,mh=1,cash=0,lv=1;try{hp=st.hp;…}catch(_){}` and `let lv=1,hp=0,mh=1,cash=0;try{lv=level(st.xp);…}catch(_){}` (alma-runtime) | with Vida on, both read the carried health |
| Healing | `s.minute-=DAY;s.day++;s.weather=(s.day*7+2)%3;` (vida-runtime) | a new day emits `day`; sleeping in the bed fills health |
| | `reward(10,0);selected=[];frame("¡Buen provecho!",` (casa-runtime) | a cooked meal fills health; the existing meal bonus stays |

Old `st.hp` is not touched and still serves the old screens.

Test (port 9605): fight start health equals the carried value with a floor of half for story and side fights; the map bar shows the same number as the end of the fight; bed, meal and Rango-up each fill it; Rango-up adds 1 to the maximum; a story loss gives the practice rematch exactly as before (`fightRetries` plus 1, full health); balance table from 30 seeded fights per row (full health with one misread in seven turns wins at least 95%; half health with one misread wins at least 80%; half health with two misreads loses at least 70%), and if a row misses, the floor moves between 50 and 60% until it passes.

Risks: a player who never sleeps or cooks starts every fight at half, hence the pulse and the pointers at home; the old hub still prints the old health number until cv11 removes its entry points.

### cv05b El monte: money worth the risk, and a reason to fear the dark

Size: large. Issues: Fun 2, Fun 3. Depends on: cv00, cv05a, cv02 (feints at night, optional). Voice: 3 lines. **Waits for your answers to questions 3 and 4.**

Files: `tools/cv/cv05b.js`, `cv05b_rt.js`, `cv05b_test.js`, `audio/cv/cv05b.json` and clips.

What the player sees: on a save without a creature, the tall grass starts word-duels in the Vida fight screen. A win pays 15 pesos by day and 30 at night, up to four wins a day. That money is «lo del monte»: it rides in the top bar next to your health and becomes yours when you walk through any door. Lose a grass fight and all of it is gone, and you come round at your own door with one third of your health. Leave a grass fight with Menu and you keep your health as it stands but drop half of what you carry. By day the enemy is El Vigía. At night (20:00 to 06:00) it is El Farolero, who feints, but only after you have won your first story fight or three clean grass fights. At dusk Emily warns you. A new game starts at 08:00, so the first day is a calm one.

Measured on the live map: 108 grass tiles in 7 patches out of 6,264. One 30-tile patch starts 3 tiles from where a new game begins. The path finder goes round grass, so the grass is a choice, and this build gives the reason to make it: the pay, and two of the six lantern places in cv06.

| Change | Anchor (block) | Edit |
|---|---|---|
| The hook, inside the chain | `wildEncounter=function(){sfx.enc();` (emp-rt, the innermost live version) | begins with `if(window.HZcv05b&&HZcv05b.wild())return;`. Every existing wrapper runs first: with a creature starter the creature fight opens (`cr170a`), «Bajo perfil» still skips (`fx132shop`), `fx166b` still stamps |
| Enemy | `const i=side?s.day%FOES.length:2,f=FOES[i];s.fights=(s.fights\|\|0)+1;` (vida-runtime, `startFight`) | a grass fight names its enemy (El Vigía by day, El Farolero at night once earned) |
| The end | `if(S().activity!==b\|\|!["victory","peace","loss"].includes(b.finished))return;` (vida-runtime, `fightEnd`) | followed by `if(b.cvW&&window.HZcv05b)return HZcv05b.end(b);`, so a grass fight never reaches `endSide` or `progress` |
| A full first day | `function fresh(){return {v:1,enabled:true,step:0,minute:16*60,` (vida-runtime) | new saves start at `8*60`. Existing saves are not changed |

Rules:
- `HZcv05b.wild()` returns false, and the old encounter runs as today, unless Vida is on, no creature starter exists, no activity is pending (`st.vida.activity` is empty), fewer than four grass wins today, and carried health is at least one third. Below one third the grass lets you pass with «Estás muy golpeado. Ve a descansar.»
- A grass fight is marked `cvW` in memory and given a `toJSON` that writes it to the save as "no activity". So the save never holds one, the previous release can never resolve one as a story fight, and startCafe, startMarket and the story fight are never blocked by one.
- If the fight page is left (Menu, B on the result, a reload, sleep), an outermost wrapper on `toWorld` closes it after the fact as a flee: health as it stood on the last turn (kept in `st.cv.gf`), half of «lo del monte» dropped, no pay. The same check runs at boot.
- A win adds to `st.cv.bot`. The `door` event from cv01 (or a room entry seen by this build's own check when cv01 is absent) moves it into `st.cash` through `gainCash` with a coin pop. A loss sets it to 0, puts the hero on the tile outside «Mi casa», sets carried health to a third, advances the clock two hours, and plays Emily's line. Nothing else is taken.
- Night grass gives El Vigía until `st.vida.step` has passed the first story fight or `st.cv.gw` (clean grass wins) reaches 3.
- The bar's `extra` slot shows `+$45` while you carry something and a small moon at night.

Voice, about 112 characters: Emily «¡Ay, mi amor! Te traje a la casa. Descansa un rato.»; Emily «Ya va a oscurecer. Ojo con el monte.»; Narrador «Algo se mueve en el monte.»

Test (port 9615):
- Thirteen grass steps by day open a Vida fight page (not the old `.bt` battle) against El Vigía. After four wins, 40 more grass steps open nothing. At 21:00 on a save that has not earned it the enemy is still El Vigía; after three clean wins it is El Farolero.
- Café mid-order, then 13 grass steps: no fight, the café order is still pending and resumes at Doña Rosa.
- Grass fight, Menu, X, talk to Doña Rosa: the café starts. `st.vida.activity` in the saved JSON was never a grass fight at any point (the test reads localStorage after every turn).
- Side trial already done today, then grass: the grass fight pays through `HZcv05b.end`, `endSide` is never called (spy), the story step is unchanged.
- With «Bajo perfil» active the encounter is skipped by the shop's own code. With a creature starter the creature fight opens.
- Win 15, win 15, walk through a door: cash +30. Win 15, lose: cash unchanged, health one third, hero outside «Mi casa», `st.cv.bot` 0. Win 30, Menu: `st.cv.bot` 15.
- Three scripted players over one game day from the same save: "lazy" (jobs only, never enters grass), "loser" (jobs, enters grass, loses on purpose), "reader" (jobs, four grass fights read correctly, banks at a door). Reader ends with more cash than lazy; loser ends with the same cash as lazy and less health; both are asserted.
- A new save starts at 08:00 and the first 700 steps are not night. An old save keeps its clock.
- The save made in the middle of a grass fight opens in `out/ship_s157.html` with no pending activity and no error.

Risks: this takes the grass on creature-less saves away from the old quiz battle, which is the question about the creature loop (question 4); losing money is a real penalty, allowed by your rule of 2026-12-11 but new for this game (question 3); the grass must be readable in the painted town at night (checked with a screenshot in the test); `toJSON` on a live object is unusual, so the test reads the saved text after every turn.

### cv06 Señas: understand where, or keep looking

Size: medium. Issues: Fun 3, Fun 4. Depends on: cv00 (bar, rumble), cv04 (owns the rest of `route()`). Voice: 6 Tío Jairo lines.

Files: `tools/cv/cv06.js`, `cv06_rt.js`, `cv06_test.js`, `audio/cv/cv06.json` and clips.

What the player sees: for the whole lantern chapter of the story («La luz perdida») and for the daily «Faroles extraviados», no path is drawn, X does not walk you there, and the lantern is not on the map as a chest. Tío Jairo says where: «Hay uno entre la iglesia y la tienda.» The sentence stays on the top bar and X says it again. When you are within two squares the lantern glints into view and the pad purrs. Hold X for the English (it counts as helped). After 150 steps of searching X adds the English by itself; after 300 the path comes back, with no loss of pay.

Where the lanterns are, from the door positions measured on the live map (La Plaza 30,5; La Iglesia 13,5; La Tienda 11,10; El Taller 31,28; Mi casa 14,30; El Muelle 21,30; grass patches at 29-34,11-15 and 37-42,23-28):

| Lantern | Places it can be (changes with the day) | Sentence |
|---|---|---|
| Story lantern | half way between La Plaza and La Iglesia | «El farol está entre la plaza y la iglesia.» |
| Farol rojo | half way between La Plaza and La Iglesia; or inside the grass below La Plaza | «Hay uno entre la plaza y la iglesia.» / «Hay uno en el monte, cerca de la plaza.» |
| Farol amarillo | half way between La Iglesia and La Tienda | «Hay uno entre la iglesia y la tienda.» |
| Farol azul | half way between El Taller and El Muelle; or inside the grass beside El Taller | «Hay uno entre el taller y el muelle.» / «Hay uno en el monte, al lado del taller.» |

Jairo's existing opening line («Hay tres faroles por ahí: cerca de la plaza, de la iglesia y del taller…», clip `A186_315.mp3`) stays true and is reused. No sentence uses "in front of" or "behind", which the slanted town makes ambiguous.

| Change | Anchor (block) | Edit |
|---|---|---|
| Placement | `if(p&&validSpot(p.x,p.y)){}else{` (vida-runtime, `ensureSpots`) | `HZcv06.place(id, s)` chooses the square from the table above for the day; the old nearest-to-the-door search remains as the fallback |
| Hidden until near | `if(!CHESTS.some(c=>c.id==="vida_"+id)){CHESTS.push(` (vida-runtime) | skipped while `HZcv06.veil(id)` is true; the runtime adds the chest when the hero is within 2 squares |
| No path | `if(!p){toast("Explora cerca de la plaza.");return true}` (vida-runtime, inside `route()`) | followed by `if(window.HZcv06&&HZcv06.clue(o,p))return true;`, which says the clue and sets the bar's `clue` slot instead of setting a route |
| The bar carries the clue | `subtitle:spot?say("Encuentra un farol","Find a lost lantern"):say("Habla con "+npc(side.npc)?.n,…),` | the Spanish clue replaces "Find a lost lantern" |
| | `{title:"La luz perdida",en:"The missing lantern",spot:"lantern",task:"Encuentra el farol",…},` | `task` and `taskEn` become getters that return the clue |
| Found | `if(s.side?.id==="hunt"&&id.startsWith("hunt")&&!s.side.found.includes(id)){s.side.found.push(id);` | a large feedback tick |

Nearness runs from an outermost, feedback-only wrapper on `arrive`: within 2 squares the lantern is revealed with `rumble(60,.5,.6)` and a glint; there is no signal farther out.

Voice, Tío Jairo (`Y4HwpMNrBWN5dFKi5Lw8`), about 230 characters:
1. «El farol está entre la plaza y la iglesia.»
2. «Hay uno entre la plaza y la iglesia.»
3. «Hay uno en el monte, cerca de la plaza.»
4. «Hay uno entre la iglesia y la tienda.»
5. «Hay uno entre el taller y el muelle.»
6. «Hay uno en el monte, al lado del taller.»

Test (port 9606):
- For every row of the table on the live map: the chosen square is 3 to 9 squares from each named door and inside the box between them (or is a grass square whose nearest building is the named one), and the hero can reach it.
- On the story chapter and on a hunt, X leaves `st.nav` empty and plays Jairo's clip; the bar shows the Spanish clue; no chest is drawn until the hero is within 2 squares.
- Two scripted players from Jairo's side: one walks to the place the sentence names and searches a radius of 3; one ignores the sentence and sweeps the town until the rumble fires. The second needs at least three times the steps of the first, for every row.
- A on the lantern pays exactly what it pays today.
- Holding X shows the English and the ladder is told the answer was helped. After 300 steps `st.nav.vidaSpot` is set.
- Two different days give a different set of places. People goals still walk on one X (the cv04 test still passes).

Risks: a lantern in the grass is only worth it with cv05b in the build, so without cv05b the two grass rows are left out; a hidden lantern must never be blocked or unreachable, so every row is path-checked on the live map at build time and falls back to the old spot if a check fails; three buildings make the hunt learnable in a few days, which is fine for a learner because the sentences are then known.

### cv07 Oficios: the café and daily care are things you do

Size: large. Issues: Fun 1, Fun 2, Fun 4. Depends on: cv00; cv01 and cv02 for the pad hooks (without them the café keeps today's buttons). Voice: 20 Emily lines, recorded last.

Files: `tools/cv/cv07.js`, `cv07_rt.js`, `cv07_test.js`, `audio/cv/cv07.json` and clips.

What the player sees:
- **Café.** The six goods sit in a ring as small drawn pictures. The stick points straight at one (no stepping through a list), A drops it on the tray with a hop, RT takes the last one back, RB serves. D-pad left and right step round the ring for those who prefer it. X, Y, LB and B mean what they mean everywhere. A right tray pays with a coin pop and a tick in the pad. The rules do not change: three orders, a wrong tray pays 1 and shows the right one.
- **Daily care.** Emily says each prompt out loud and LB repeats it. All three choices are sensible things to do for an animal, so you have to catch the word that matters. For the three "where" questions the choices are three places drawn in the picture (shade, sun, indoors and so on): tilt the stick and the animal trots there, A stays. The animal hops and a heart pops when you are right and shakes its head when you are not. A wrong choice greys out. There is one English control (Y), and it covers Emily's sentence. A cared-for animal gives one and a half times its bonus until tomorrow, and its card says so.

| Change | Anchor (block) | Edit |
|---|---|---|
| Ring | `'<div class="vida-items">'+["tinto","leche","azucar","arepa","agua","pan"].map(` (vida-runtime, `cafePage`) | the same six buttons get ring positions and their pictures; `HZcv07.cafe()` registers the `cafe` page with `HZcv.keys` |
| | `button("undo","Quitar último","ghost",sub("Remove last"),!b.tray.length)` | shows its RT glyph; «Servir» shows RB |
| Pictures | `tinto:{es:"Tinto",en:"Black coffee",icon:"☕",cost:3},leche:{es:"Leche",…},` (vida-runtime, `GOODS`) | the six café icons become small inline drawings |
| Café feedback | `remember(o.id,ok,used);favor("marsh",ok?2:1);try{ok?sfx.ok(1):sfx.no()}catch(_){}persist();cafePage()}` | `HZcv07.tray(ok)` after the page is redrawn |
| Prompts | from `const CARE=Object.freeze([` to `].map(q=>Object.freeze(q)));` (hz-comercio-core) | the 18 rows are replaced: same shape, same order, right answer still first; three rows carry `place:true` |
| Spoken | `</div><h2 lang="es">'+esc(q.prompt)+'</h2>';` and `a,back,{page:"shop",focus:finished?"done":focus,redraw:()=>shopCarePage(notice,focus)});` (casa-runtime) | the prompt is passed as the screen's `line`, so it is voiced and LB works |
| One English control | `b("hint","Pista en inglés",en()?"English hint":"",false,c.hint);` (casa-runtime) | the second button goes; Y shows the English of the prompt and still goes through `careAction(st,"hint",…)`, so it counts as helped |
| Reaction, place move | `shopCarePage(result.right?"¡Muy bien!":"Casi. Lee la frase otra vez.",result.right?undefined:id)` | `HZcv07.care(result.right, id)` plays the reaction, greys the wrong choice, and draws the place scene for `place` rows; the notice reads «Casi. Escucha otra vez.» |
| Care matters | `if(x.effect!==key\|\|(x.cat==="pets"&&s.pet!==id))continue;` (hz-comercio-core, `bonus`) | an animal whose care is complete today counts 1.5 times, rounded up; the 0.35 speed cap stays |

Pay rules do not change: care pays 6 plus 2 per clean first try.

Voice, Emily, about 815 characters. Draft wording, to pass the Costeño advisor before recording. Each has two sensible wrong answers. Rows 2, 7 and 13 are the place questions.
1. «Amor, tiene sed. ¿Qué le das?» (agua fresca / su comida / un baño)
2. «Hace mucho calor. ¿Dónde descansa mejor?» (a la sombra / al sol / adentro, con la puerta cerrada)
3. «Tiene hambre. ¿Qué le sirves?» (su comida / agua fresca / un baño)
4. «Tiene barro en las patas. ¿Qué buscas?» (un paño limpio / el plato de comida / la correa)
5. «Vamos a salir a caminar. ¿Qué te falta?» (la correa / el paño / la manta)
6. «Ya no puede más de tanto caminar. ¿Qué hacen?» (descansamos un rato / corremos más rápido / seguimos hasta la playa)
7. «Viene un aguacero. ¿Para dónde van?» (para la casa, bajo techo / para la playa / para el parque)
8. «Llama a la veterinaria y pide una cita. ¿Qué le preguntas?» (¿A qué hora podemos ir? / ¿Cuánto cuesta la comida? / ¿Dónde venden correas?)
9. «La vecina pregunta cómo se llama. ¿Qué le dices?» (su nombre / cuántos años tiene / qué come)
10. «Le dan miedo los truenos. ¿Qué le dices?» (Ya pasó, aquí estoy. / ¡Vamos a jugar! / ¡A bañarse!)
11. «Vamos a salir y se queda en casa. ¿Qué le dejas?» (agua y comida / la correa puesta / la puerta abierta)
12. «La veterinaria dice que necesita un lugar limpio. ¿Qué haces?» (limpio su rincón / le cambio el agua / le doy más comida)
13. «Ya es tarde. ¿Para dónde van?» (para la casa / para la playa / para la calle, a jugar)
14. «Necesitas algo para darle agua. ¿Qué buscas?» (un tazón / un paño / una correa)
15. «Un vecino te ayuda a cargar la comida. ¿Qué le dices?» (Muchas gracias, vecino. / Con mucho gusto. / Buenas noches.)
16. «Tiene frío esta noche. ¿Qué le pones?» (una manta / agua fresca / la correa)
17. «No quiere comer y está sin ánimo. ¿A quién llamas?» (a la veterinaria / a la vecina / a la tienda)
18. «Ya comió, tomó agua y descansó. ¿Cómo está?» (Está de lo más bien. / Tiene sed. / Tiene hambre.)
19. «¡Eso! Mira cómo se alegra.»
20. «Casi, mi amor. Escucha otra vez.»

The lines avoid the animal's name and gender on purpose, so 18 clips serve all six animals. The vet line now has the player calling the vet.

Test (port 9607):
- Café: with the stick at each of six angles the pointed good is the one at that angle, with no intermediate highlight; three orders are finished with no D-pad or stick "next item" press at all; A, RT, RB do add, take back, serve; a wrong tray still pays 1 and shows the right tray; presses for three orders at most 11 (today 14) and none of them is "move a highlight".
- Care: each question plays one clip and LB replays it; for all 18 rows both wrong answers are on a written list of real care actions, and in at least 14 rows the right answer shares no content word with the prompt; on the three place rows a stick tilt moves the animal and A answers; a wrong choice is disabled afterwards; pay is 6 plus 2 per clean first try, 12 at most; Y shows English and marks the answer as helped; there is no second English button.
- `HZShopCore.bonus(st,"tip")` with care complete is 1.5 times the value without, rounded up, and back to normal the next day.
- The revision and rollback checks in `arteShop_test` still pass. The care-text assertions it pins are listed as changed.

Risks: `HZShopCore` is frozen and revision-checked, so only its source text is edited and pay still goes through `careAction`; the ring needs the direction hook from cv01 and the button hook from cv02, and without them it falls back to today's buttons; a line changed after recording costs credits, so the advisor's pass comes first and these lines are recorded after every other build's.

### cv08 Deck en la página: pause, sleep, sound, frame pacing

Size: large. Issues: Deck 7. Depends on: cv00. Voice: none.

Files: `tools/cv/cv08.js`, `cv08_rt.js`, `cv08_test.js`.

What the player sees: press the Steam button or the power button and the game pauses itself: walking stops, the sound fades out, the save is written. Come back and the sound is there within a second, nothing is stuck, nothing has slowed down. A 30, 40 or 45 fps limit set in the Deck's quick menu no longer makes the game drop its resolution, and a game that really is struggling still steps down. The town sound dips under every spoken line. No mouse arrow while you use the pad, and text and pictures cannot be selected or dragged. The first visit to the shop no longer freezes. A line with no recording is silent, never read by a device voice.

**The governor, judged by work.** Today it compares frame gaps with a fixed 25 ms and with a baseline taken from the same window, so a 30 fps limit looks slow and an evenly slow machine looks fine. New rule, with the numbers in `HZcv.K`:
- One wrapper round `requestAnimationFrame` (the same one that slows frames while paused) adds up the time spent inside frame callbacks each frame. That is the work, `W`.
- The frame limit `C` is the smallest of 11.1, 16.7, 22.2, 25 and 33.3 ms that is at least 93% of the window's 10th-percentile gap, or 33.3 if none is. If cv10 has stored a limit in `st.cv.cap`, that is used instead.
- Slow means: average `W` above 60% of `C`, or average gap above `C` times 1.15, or more than 8% of gaps above `C` times 1.8. Two slow windows in a row step down a tier, as today.
- Good means: average `W` below 35% of `C`, average gap within 8% of `C`, spikes under 2%. Six good windows step back up, as today.
- A saved tier boots at tier 1 at most, and the runtime clears a stored tier 3 once.

| Change | Anchor (block) | Edit |
|---|---|---|
| Pause and wake | `if(document.hidden\|\|d>1000\|\|d<1\|\|typeof mode==="undefined"\|\|(mode!=="world"&&mode!=="battle"))return;GOV.frames.push(d);` (emp-rt) | a gap over 1 second clears the samples and calls `HZcv08.gap(d)`; nothing is sampled while paused; the work figure is stored beside each gap |
| Governor | `if(avg>25\|\|avg>base*1.3\|\|spikes>.08){GOV.good=0;` (emp-rt) | the slow test becomes `HZcv08.slow(f, base)` as above |
| | `else if(avg<18.5&&avg<base*1.08&&spikes<.02){GOV.slow=0;` (emp-rt) | the good test becomes `HZcv08.good(f, base)` |
| | `govApply(st.prog.gTier\|\|0);requestAnimationFrame(t=>{GOV.last=t;requestAnimationFrame(govTick)});` (emp-rt) | boots at tier 1 at most |
| Music | `const wake=()=>{…if(st.music){load("town");load("battle")}SAMPLED.forEach(load)};` (deck-js) | town and battle music are decoded when first wanted, not at every boot |
| Ducking | `if(!ambient){ambient=new Audio(audioSrc);ambient.loop=true;ambient.volume=.32}` (vida-runtime) | the ambience element is published so it can be ducked and paused |
| Idle saves | `c.progress=Math.max(0,prog);` (daily-challenge timer) | the 5-second timer saves only when the progress changed |

Runtime: `pause()` on a hidden page, on a host message (cv09) or on window blur inside the app; it clears `held` and `autoWalk`, saves, pauses the ambience, suspends the audio context through the kept original (`HZsus64`), and slows every frame loop to four a second. `resume()` on show, on a host message, or on a frame gap over 2 seconds; it resumes the context without ever rebuilding it, restarts the ambience, and if the audio clock has not moved after 600 ms it shows the existing "Activar sonido" button and counts the failure for cv10. Voices are detected by one more wrapper around `HTMLMediaElement.prototype.play` (wrapped, not replaced) and duck the ambience to 35%. A small style sets `user-select:none`, no dragging, and `cursor:none` while the pad is the active input. The five shop pictures are decoded one at a time when the map has been idle for 4 seconds. `speechSynthesis.speak` becomes a no-op that still fires `onend`.

Test (port 9608):
- Governor, each for 60 seconds with faked frames (method of `gov30.js`) and a busy-wait callback for work: steady 33.3 ms with 3 ms of work stays at tier 0 with the canvas 1266 wide; steady 25 ms with 3 ms stays at tier 0; steady 40 ms with 30 ms of work steps down; steady 40 ms with 3 ms of work steps down (gap rule); 16.7 ms with 40% of frames at 50 ms steps down; 33.3 ms with 25 ms of work steps down; after stepping down, 60 seconds of 33.3 ms with 3 ms of work climbs back. A save with `st.prog.gTier=3` boots at tier 1 or lower.
- Faked hidden page: save written, `held` and `autoWalk` cleared, at most 6 frame callbacks a second, tier unchanged after 60 seconds paused.
- A 5-second page freeze through `Page.setWebLifecycleState`: `resume()` fires from the gap, the context is running, the ambience plays. A hand-sent `hz:host` suspend and resume does the same.
- Ambience volume at most 40% of normal during a voice line and back within 700 ms.
- Idle map for 30 seconds: at most 1 write of the save (today 7). Audio decoded before the first battle: at most 8 MB (today 62). First shop open after warm-up: no task over 120 ms (today 287 to 388).
- `user-select` is `none`; the cursor is `none` with the pad.
- Ten-minute scripted loop: heap grows less than 10 MB.

Risks: the frame wrapper sits under about 20 loops, so it adds one time read per callback and nothing else, and the test checks script time per frame does not rise by more than 0.1 ms; window blur is used only inside the app; the audio context is never rebuilt because the music buses are bound to the first one; the app-only audio path cannot run in these tests and is proved by cv10 on the Deck; the 29 always-on loops and 59 timers keep running during play and are only slowed while paused.

### cv09 Deck: la aplicación

Size: medium. Issues: Deck 7. Depends on: cv08 for the pause and wake reactions. Voice: none.

Files: `tools/cv/cv09.js` (page side), `cv09_main.js`, `cv09_preload.js`, `cv09_builder.js`, `cv09_test.js`. The builder script edits `C:/Users/Might/Documents/Horizonte AppImage Builder/build_appimage.py`, which is outside the repo, and keeps `build_appimage.py.before_cv` beside it (question 6).

What the player sees on the Deck: only one copy can run. Sleep, wake, focus lost and focus back are told to the game. Steam's "Exit game" saves and forces the save to disk first. If the page ever dies it reloads instead of leaving a blank window. No stray zoom, links or second windows. The save also exists as a plain file that Steam Cloud can sync.

**Fails soft.** The app's entry script becomes three lines: try the new main script, and on any error log it and run today's `MAIN_JS`, kept word for word as `main_base.js`. The page never needs the preload: every use of `window.HZhost` is guarded, and with none the game behaves as it does today. If the page has not said "ready" 15 seconds after the new main script opened it, the window is reopened once with today's options. The current AppImage is kept beside the new one as `Horizonte_Sprint-x86_64.s157.AppImage`.

Builder anchors, each counted once in `build_appimage.py`: `MAIN_JS = r"""const { app, BrowserWindow } = require('electron');`, `webPreferences: { backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' }`, `win.loadFile(path.join(__dirname, 'index.html'));`, `app.on('window-all-closed', () => app.quit());`, `PACKAGE_JSON = '{"name":"%s",…`, `def main(html_path, out_path):`.

What the new main script does: `requestSingleInstanceLock`; `powerMonitor` suspend, resume, lock and unlock, plus window blur and focus, each sent to the page as an `hz:host` event through the preload; on `before-quit` the page is asked to save (800 ms limit) and `session.flushStorageData()` runs, and it also runs every 30 seconds and on blur; `render-process-gone` and a 10-second `unresponsive` reload the page, at most three times; new windows denied; navigation away from the game file blocked; zoom fixed at 1. The four no-throttling switches stay, because removing them brings back the sound cut they were added for.

**Save file, one rule: the newest save wins.** The game's own loader already takes `window.__EMBED_SAVE` when its `savedAt` is later than the local save's (one place in the core script, counted once). So at start, before any game script runs, the preload reads `save/horizonte.json`, checks it with the same test as `HZDefSave.valid`, and sets it as `window.__EMBED_SAVE`. The loader then picks the newer of the two by itself, and nothing fights the repair logic. Whichever copy loses is kept: the page hands the losing local save to the app as `save/horizonte.local.json`, and the app keeps the previous file as `save/horizonte.prev.json` on every write. While playing, the page side wraps `Storage.prototype.setItem` for the key `horizonteSprint1` (the way `fx150head` already does) and, two seconds after the last write, hands the text to the app, which writes it by temp file and rename.

Folder build: `build_appimage.py --dir <folder>` writes the unpacked app with a `run.sh`, which is what a Steam depot wants. The AppImage build stays for sideloading.

Test (port 9609): `node --check` on the three scripts; a list of the nine handlers each found once; the builder script run against a temp copy of `build_appimage.py` gives a file that compiles and holds one `MAIN_JS`; a main script with a planted error starts through `main_base.js` (run under plain node with a stub `electron` module); in the headless page with a fake `window.HZhost`: a burst of saves makes one mirror call with the exact save text, a hand-sent suspend reaches `HZcv08`, a newer fake file save is the one in `st` after load with no "bad save" flag and the older local save is handed back, an older fake file save is ignored, a broken fake file is ignored; with no `window.HZhost` at all the page raises no error; `tools/chkappimg.py` on a rebuilt image reports no missing files. If you allow Electron to be downloaded (question 7), the unpacked folder is also launched once on this PC with a self-test flag: window opens, preload loaded, second launch exits, mirror file written, a sent `suspend` reaches the page, a killed page reloads.

Risks: `HZsave150` guards the save against rollbacks, so the "newer file wins" case is in the test with that guard live, and if it objects the fallback is one call to `HZDefSave.restore` after boot; the live builder is started by a file watcher and builds from `Downloads/Horizonte Sprint.html`, so installing the new builder and making a build is a ship step done with your say-so; without question 7 the new main script and preload have only been syntax-checked and stub-run before they reach your Deck, which is why they fail soft.

### cv10 Prueba del Deck: measure, apply, read back

Size: medium. Issues: Deck 7. Depends on: cv00; reads cv01, cv08 and cv09 if they are there. Voice: none (reuses Emily's existing «¡Hola, mi amor! ¿Cómo estás?», file `E182_25.mp3`).

Files: `tools/cv/cv10.js`, `cv10_rt.js`, `cv10_test.js`.

What the player sees: Menú, Ajustes, «Prueba del Deck». Seven steps, about three minutes, A for yes and B for no, text at 16 px or more. The last screen lists what the game has set for you, each with its old and new value and the word «Aplicado», one «Deshacer» button, and a code such as `HS64 · P40 · F2 · M1 · V11 · S1 · Z1 · G1`. The result is kept in the save and, with cv09, written to `save/deck-check.txt`.

| Step | You do | The game reports | The game applies |
|---|---|---|---|
| 1 Pantalla | pick the smallest sample line you read comfortably | window size, pixel ratio, full screen or not, graphics status | the game's text size (0, 1 or 2) |
| 2 Ritmo | nothing; the hero walks a loop for 10 seconds | frame limit seen, late frames, worst frame, work per frame, governor tier, and the same from your last ten minutes of play | `st.cv.cap` (the frame limit the governor trusts) |
| 3 Mando | press each button, roll the stick, let go | every button seen, stick circle, drift at rest, delay from pad update to the next frame | `st.cv.dz` (dead zone = drift + 0.08, between 0.12 and 0.35) |
| 4 Vibración | feel three pulses, answer felt or not | strong motor, weak motor, both | `st.cv.rum` (Fuerte if only the strong one was felt, Apagada with on-screen cues if none) |
| 5 Sonido | listen | Emily's line and a left and right tone: heard or not, audio state | nothing; a "no" is in the code |
| 6 Suspender | press power, wait ten seconds, wake | the gap it measured, frames back, audio clock moving, pad answering, save unchanged, host messages received or not | if no host message arrived, the gap-based wake is marked as the only one to trust |
| 7 Guardado | nothing | save written, forced to disk, mirror file time | nothing |

Anchors (alma-runtime): `row("saves","Partida guardada","Export & restore","save"),` gets a row after it, and `language:()=>show("language"), controls:()=>show("controls"),` gets the action.

The play recorder is one frame callback that keeps frame gaps and work in a ring while the map or a fight is up and stores a summary of under 1 KB in `st.cv.perf`.

Test (port 9610): every step is reachable with A and B only; with frames faked at 30 a second the code says P30, `st.cv.cap` is 33.3 and the governor stays at tier 0; a faked stick drift of 0.12 sets `st.cv.dz` to 0.20 and cv01's stick then ignores a 0.15 tilt; answering "not felt" to the weak pulse sets «Vibración: Fuerte»; with no actuator it says the pad does not vibrate; a faked 6-second freeze passes step 6 with a gap between 5 and 7 seconds; «Deshacer» restores all four values; the code parses back into the same facts; the result survives a reload.

Risks: it measures what the game can see, not what the screen shows, so it says "retraso mando a cuadro", not "input lag"; under headless the sleep step is only faked; rumble through Steam Input may differ from the browser's report, which is why step 4 asks you instead of trusting the pad.

### cv11 Título y menús

Size: medium. Issues: Deck 5, Deck 6. Depends on: cv00. Voice: none.

Files: `tools/cv/cv11.js`, `cv11_rt.js`, `cv11_test.js`.

What the player sees: the game opens on a main menu over the painted town: Continuar (Empezar on a new game), Ajustes, Salir. Up, down and A. Salir asks once. The pause menu has La Tienda. "Menú completo" is gone from both settings lists. B returns to the screen that opened the page. The control guide lists the real buttons, including the stick, the fight buttons and the café ring.

| Change | Anchor (block) | Edit |
|---|---|---|
| Menu rows | `function prompt174d(){var pr=el.querySelector(".pr");if(!pr)return;var es=T.had?"Continuar":"Empezar",…` (un174d_boot) | draws three rows |
| Pad | `if(T.on){if(p&&!T.prev[id]&&!T.first&&(k===0\|\|k===9))a=true}else if(T.held[id]&&!p)delete T.held[id];T.prev[id]=p}}` | up and down move, A picks, Menu continues |
| Keys | `if(e.type==="keydown"){down174d[e.code]=1;if(GO174d[e.key]&&!e.repeat)go174d("key")}}` | arrows move, Enter picks |
| Pointer | `if(e.type==="pointerup"\|\|e.type==="click"){T.eatClick=true;go174d("click")}return}` | a tap picks the row under it |
| La Tienda | `row("settings","Ajustes","Settings & save","settings")]},` and `story:openStory, casa:()=>window.HZCasa?.places(),` (alma-runtime) | a row and its action |
| Menú completo | `row("classic","Menú completo","Every original feature","settings")]},` (alma-runtime) and `+button("classic","Menú completo","","Original game options")` (vida-runtime) | removed; Salir takes the place in Ajustes |
| Back | `function back(){if(activePage==="home"){toWorld();return}` (alma-runtime) | returns to the opener that the runtime remembered |
| Guide | `function controllerGuide(){return '<dl class="alma-guide"><dt>LS / D-pad</dt><dd>Caminar · Move / select</dd>` (alma-runtime) | the real button list |

The title's code-drawn skyline fades into `PIXART.bg_casa_menu`, the picture the pause menu already uses, once the page is ready. The quit button (`id="exitBtn"`) stays and the new rows call the same save-then-close.

Test (port 9611, with `localStorage.hz_title174d="1"`): three rows; down, down, A on Salir asks, B cancels; A on Continuar enters within 300 ms and the held A does not leak into the game; with no save the first row is Empezar; Ajustes lands on the settings page; the pause menu opens the shop; no "classic" button in either settings list; B from Personaje opened from the pause menu returns to the pause menu; changed assertions of `arteMenu_test` listed.

Risks: the title is skipped under a headless browser unless seeded; the pause menu falls back to the old hub when `#m164` is in the view, and an observer re-adds its return link, so both are handled; features reachable only through "Menú completo" keep a row of their own (Sonido y pantalla, Mapa completo, Mochila with Vida off).

### cv12 Una sola ayuda: one English switch

Size: small. Issues: Fun 4. Depends on: cv00. Voice: none.

Files: `tools/cv/cv12.js`, `cv12_rt.js`, `cv12_test.js`.

What the player sees: Y turns the small English on or off, and the choice is the same in the story, street chats, the shop and daily care, and it is remembered between sessions. Left alone, a sentence you have never met shows its English the first time and not after. The English no longer vanishes without a word after your third answer, and the shop no longer starts bare. Answers you are being tested on stay Spanish only, as now.

| Anchor (block) | Edit |
|---|---|
| `return attempts<3;` (vida-runtime, end of `autoEnglish`) | becomes "this line has not been met before" (`HZcv12.first(key)`), with the old rule as the fallback |
| `const english=()=>translated===null?autoEnglish():translated;` (vida-runtime) | reads the shared switch in `st.cv.en` first |
| `all.english=()=>{assistSeen=true;translated=!english();opts.redraw()};` (vida-runtime) | also stores the choice in `st.cv.en` |
| `const en=()=>S().help\|\|G()?.assist?.()==="full";` (casa-runtime) | reads the same switch, so the shop and care agree with the story |

Lines met are kept as short hashes in `st.cv.met`, capped at 600. "Helped" is still recorded whenever English was on screen for an assessed answer, so the Nivel stays honest.

Test (port 9612): fresh save, Y never pressed: the story scene, Emily's street chat and the shop's first visit all show English for lines never met, and the same line a second time does not; Y off in the café is still off in the shop, in care and after a reload; no English appears under any option of an assessed question; after ten assessed answers English is still shown for a new line (today it stops after three).

Risks: the older story engine (reachable only with Vida off) keeps its own switch and is left alone; more English on first sight could make answers easier, so "helped" is asserted in the test for every such answer.

### cv13 Ajuste del Deck: tuning from your first session

Size: small. Issues: Deck 7. Depends on: cv10, and one session by you on the Deck. Voice: none.

Files: `tools/cv/cv13.js`, `cv13_test.js`. No game anchors: it changes only the numbers in `HZcv.K` through one early script.

What the player sees: defaults that fit a real Deck for anyone who has not run the check: the default dead zone, the three rumble strengths and the default rumble level, the default text size for new saves, the governor's three limits (60% work, 1.15 gap, 8% spikes), the level the town sound drops to under voices, and how fast frames tick while paused. If your code reports a failure it also sets which wake signal the game trusts and whether the "Activar sonido" button shows at once after wake.

Inputs: the code and `deck-check.txt` from cv10, and your notes on three things no code can tell: was the text comfortable, did the rumble feel right, did the sound come back.

Test (port 9616): every changed number is inside its allowed range; the cv01, cv02, cv08 and cv10 tests pass again with the new table; a save made before cv13 behaves the same except for the defaults.

Risks: one Deck is one sample (LCD or OLED, one pad layout), so anything changed here stays adjustable in Ajustes.

## Order, and what can run side by side

1. **cv00 alone, first.** Nothing else can be built until the chain, the helpers and the gates exist. It is also the first thing to show: every screen full-screen.
2. **cv01**, with **cv08, cv09 and cv10** started at the same time. Show cv00 plus cv01 together: that is the "first two" sitting. The three Deck builds start this early because their proof needs your Deck, which is the slowest loop in the plan. The first Deck build you get should already contain cv10.
3. **cv02 and cv04** side by side. Second showing.
4. **cv03a, cv03b, cv03c, cv12, cv05a, cv11** side by side (cv03c after cv03b).
5. **cv06 and cv07**, then **cv05b** once questions 3 and 4 are answered.
6. **cv13** after your first Deck session.

Builds inside one step share no file and no anchor. The chain applies them in the fixed order of rule 2 whatever order they were written in, and `all_test.js` is re-run each time one is added.

## Not in this plan, said plainly

- **Any-angle movement.** The hero stays on the grid; cv01 gives eight directions on it.
- **Story scenes as replies.** Six of the nine story steps stay one reply each. This plan does not rewrite them.
- **The real Deck.** Rumble strength, text size in the hand, sleep and wake, sound after wake, heat and battery can only be judged on your Deck. Every number here is from this PC.
- **The Steam side.** App ID, depot upload, the default Steam Input layout, the Cloud path setting and the Deck compatibility review need a Steamworks account and are yours to do. The folder build and the plain save file are prepared for them.
- **True input delay to the screen** needs a camera or hardware. cv10 reports only the delay the game can see.
- **Running the app shell here.** This PC has no Linux and no Electron. Without question 7 the app-side scripts are syntax-checked and stub-run only.
- **The old hub and the old quiz battle** keep their look. After cv05b and cv11 neither is on the default path: the hub is reached only from its own rows in Ajustes, and the quiz battle only with a creature starter or with Vida off.
- **The creature loop** stays asleep on a fresh save. cv05b does not wake it and does not remove it (question 4).
- **The story being about neighbours more than Emily's family** (Family Dre's fourth finding) is a writing job, not one of the seven issues.
- **Tía Tachi** (usted then tú in one visit; Florida or Cartagena). Fixing it means new lines in her recorded voice and a family fact only you can give (question 8). Her «Mañana te pregunto» is on the do-not-touch list, so it is left alone until you say how she should speak to you.
- **Loudness** against the handheld target was not measured; it needs `ffmpeg`.
- **The 29 always-running loops and 59 timers** are slowed only while paused.

## Answers from the player (2026-12-28)

- Question 3, danger in the grass: yes, as written. Losing takes only what was won in the grass on that trip and leaves the player at their door on one third health; leaving a fight costs half of it. Saved money, items and progress are never touched. cv05b can be built.
- Question 6 and 7: editing the AppImage builder (backup kept) and downloading Electron to this PC are approved. The Steamworks question is still open.
- Question 8: Tía Tachi is visiting from Florida and says tú to the player. The player still says usted to her. Lines where she says usted to the player need a text change, and a new clip if they are already recorded.

## Questions for you

1. Fight buttons: A Atacar, B Esquivar, RB Defender, RT Concentrarse, LT Dialogar, with X, Y and LB keeping their usual help and Menu to leave. Good, or would you rather have the four main moves on the D-pad?
2. Should the stick be free eight-way by default (D-pad stays as it is), and should a full tilt run?
3. Losing in the grass takes the money you were carrying from the grass and leaves you at one third health at your door. Leaving a fight costs half of it. Is that the kind of danger you want?
4. The creature loop: on saves without a creature, the grass becomes word-duels (this plan). Saves with a creature keep creature fights. Or do you want the creature loop woken instead and the grass left to it?
5. With a save already there, should the title offer "Nueva partida"? The plan leaves it out to protect your save.
6. May the AppImage builder in Documents be edited (a backup is kept), and do you have a Steamworks app for this yet?
7. May Electron (the official package, about 100 MB) be downloaded into the scratch folder on this PC, so the app shell can be launched once before it reaches your Deck?
8. Tía Tachi: is she visiting from Florida or living in Cartagena, and should she say tú or usted to you?

## Checked today, for the record

- 105 anchors, each exactly once in `out/ship_s157.html`, none overlapping; six more exactly once in `build_appimage.py` (counted in the first pass).
- Gate dry run on the unmodified page: typing scan, `lint_banned.js`, `zz180scrub.js --check` all exit 0. `HZsave150={key:K,release:"1.56"` occurs once. `__EMBED_SAVE` occurs once, in the loader, with the "newer `savedAt` wins" test already there. `tools/notype.js`'s first anchor occurs 0 times, which is why it is not a gate.
- Read in the page for this pass: `brief()` and its 2-second timer in `fx118`; Vida's `route()`, `talk()`, `startFight()`, `fightEnd()`, `fresh()`, `phase()`, `ensureSpots()`; the three `wildEncounter` wrappers and the innermost live version; the pad loop's world branch and `tryMove()`; `cafePage()`; the campaign's `head()`, `wire()`, `renderFrases()` and its exports (`met`, `due`, `queue` exist today); `govTick()`; `autoEnglish()` and the shop's `en()`; `HZDefSave`.
- Read in the campaign data: 490 phrases with a job each; the fifteen used in cv02 are all there word for word, from days 1, 2, 6, 7 and 10.
- From the earlier live sessions (no browser was opened in this pass): the door and grass positions, the lantern spots, `window.HZpadM` carrying the rumble actuator, and the reviewer's two first-launch runs.
- Not checked: the eight-way step in the running game, the campaign shell on screen, anything on a Deck, anything under Electron.

## Appendix: every anchor, word for word

One anchor per line, exactly as it stands in `out/ship_s157.html`. Total: 105, each found exactly once, none overlapping. cv00, cv09 and cv13 have no page anchors of their own; cv09's six are in `build_appimage.py` and are listed in its section.

**chain (owned by tools/cv/chain.js and voz.js, written in cv00)**: 6

````text
</body>
</head>
const VAUD=(()=>{const keys=new Set([
});window.HZvm88=VMAP;const vEls={};
"FV": {
HZsave150={key:K,release:"1.56"
````

**cv01**: 14

````text
stepping=true;P.moving=true;const t0=performance.now();const dur=Math.max(1,
if(k<1)return;window.STEPANIM=null;P.x=nx;P.y=ny;
&&nx<MW-1&&ny<MH-1&&!npcAt(nx,ny))){return}
if(Math.random()<.05)save();updHud();if(autoWalk)setTimeout(autoStep,25)}
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
if(stepping||dlgOpen||mode!=="world")return;P.dir=d;
if (dir !== worldDir) { if (typeof held !== 'undefined') { if (dir) { held = dir; autoWalk = false; if (!dlgOpen) tryMove(dir); } else if (held === worldDir) held = null; } worldDir = dir; }
function setRun(on){if(on===running)return;running=on;
window.HZrun116=d=>running()&&inWorld()&&typeof d==="number"?Math.round(d*.58):d;
setRun(inWorld&&(runLock||shiftRun||pr(1)));
if(d&&(d!==repeat||t>repeatAt)){moveFocus(d);repeatAt=t+(d!==repeat?310:120)}
if(!solidRoom(x,y)){r.fx=r.x;r.fy=r.y;r.last={x:r.x,y:r.y};r.x=x;r.y=y;r.started=performance.now();S().walk++;banter(r.started)}
+button("guide","Guía del control","","Controller button guide")
guide:()=>window.HZAlma.show("controls"),backup:()=>open(savesPage),
````

**cv02**: 12

````text
const FIGHT_OK={charge:["guard","dodge"],guard:["focus"],open:["strike","parley"]},
open:{es:"Baja la guardia y queda expuesto.",en:"It lowers its guard and is exposed.",hint:"Atacar is strongest while it is exposed."}};
const s=S(),f=FOES[b.foe],i=intent(b),good=FIGHT_OK[i].includes(move),full=b.energy>2;
else{msg="Se te fue la oportunidad.";tr="You missed your chance."}
remember("intent-"+i,good,used);try{if(good)sfx.ok(1);else sfx.no()}catch(_){}persist()}
HZlv186.intent(i,INTENTS[i].es,move,used,b.last&&b.last.ok);
session=b;const f=FOES[b.foe],i=INTENTS[intent(b)],result=b.finished;
frame(f.name,body,a,{line:i.es,redraw:fightPage,back:world,page:"fight"})
function handlePad(i){if(!kb&&window.HZCasa?.roomPad?.(i))return;
for(const i of [0,1,2,3,4,5,9])if(b[i]&&!prev[i]){handlePad(i);break}
b.trail=(past+k[0]).slice(-4);b.planned=b.turn;return b.intent=k
button("next","Siguiente turno","gold")
````

**cv03a**: 1

````text
'<section id="hzr" class="hzr-wrap casa-shell casa-panel">'
````

**cv03b**: 6

````text
'<footer class="vida-footer"><span><kbd>LS / ↑↓</kbd> '
'<span><kbd>A</kbd> Confirm · <kbd>B</kbd> Back · <kbd>Y</kbd> English</span></footer></section>'
<footer class="alma-footer"><div><kbd>↑ ↓</kbd> '
'<footer class="hzr-foot"><span><kbd>↑ ↓ ← →</kbd> Mover</span><span><kbd>A</kbd> Elegir</span><span><kbd>B</kbd> Volver</span>'
if(c.id==="cr170root"){try{s+=":"+W174d.HZcr170.state().scr}catch(_){}}return s}
const bat174d=s=>/(^|\.)bt(\.|$)|:battle$/.test(s||"");
````

**cv03c**: 1

````text
if(f&&f.focus)f.focus()}catch(_){}hudSync();chipUpd()}
````

**cv04**: 13

````text
if(a.brief===t)return false;
"Hoy en La Campaña empiezas con "+sp.es+"."
if(!S().enabled||mode!=="world"||dlgOpen)return false;
else if(o.npc){setNav({vida:true,npc:o.npc},o.subtitle)}else{open(journal);return true}return true}
if(!CP.bs){CP.bs=batches(n);CP.bi=0}
if(s==="frases"&&CP.bi+1<(CP.bs||[]).length){CP.bi++;CP.ph="cards";CP.chk=null;return render()}
if(items.length<3){openScreen(()=>{view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:15px">Nada que repasar todavía</h1>
return mk("sit",dd,{cue:null,hide:false,sit:m==="sit"?sitAlt(p,q.sit):sitFor(p)})}
if(!dd||dd.length<2)dd=(diff.length>=2?diff:fresh(pool)).slice(0,2);
{cp124:s,cpd:n}),l.place)}catch(_){return openScreenSafe(()=>openStep(n,s))}
const q=E("almaMapQuest");if(!q)return;const o=objective(),line=o?
route,state:()=>copy(S()),debug:{S,ORDERS,QUESTS_V,FOES,INTENTS,
window.HZcampana124=function(n){return open(n)};
````

**cv05a**: 8

````text
hp:f.hp,hero:maxHealth(),maxHero:maxHealth(),
S().fightRetries=0;window.HZCasa?.consumeMeal?.();S().outcome=result;
function maxHealth(){const s=S();return 24+4*(s.perks.vigor||0)+
window.HZVida={version:"4.1",usesAmbience,
const c=objective();let hp=0,mh=1,cash=0,lv=1;try{hp=st.hp;mh=maxHP();cash=st.cash;lv=level(st.xp)}catch(_){}
let lv=1,hp=0,mh=1,cash=0;try{lv=level(st.xp);hp=st.hp;mh=maxHP();cash=st.cash}catch(_){}
s.minute-=DAY;s.day++;s.weather=(s.day*7+2)%3;
reward(10,0);selected=[];frame("¡Buen provecho!",
````

**cv05b**: 4

````text
wildEncounter=function(){sfx.enc();
const i=side?s.day%FOES.length:2,f=FOES[i];s.fights=(s.fights||0)+1;
if(S().activity!==b||!["victory","peace","loss"].includes(b.finished))return;
function fresh(){return {v:1,enabled:true,step:0,minute:16*60,
````

**cv06**: 6

````text
if(!p){toast("Explora cerca de la plaza.");return true}
subtitle:spot?say("Encuentra un farol","Find a lost lantern"):say("Habla con "+npc(side.npc)?.n,"Meet "+npc(side.npc)?.n),
{title:"La luz perdida",en:"The missing lantern",spot:"lantern",task:"Encuentra el farol",taskEn:"Find the missing lantern",art:"bg_plaza"},
if(s.side?.id==="hunt"&&id.startsWith("hunt")&&!s.side.found.includes(id)){s.side.found.push(id);
if(p&&validSpot(p.x,p.y)){}else{
if(!CHESTS.some(c=>c.id==="vida_"+id)){CHESTS.push(
````

**cv07**: 11

````text
const CARE=Object.freeze([
].map(q=>Object.freeze(q)));
</div><h2 lang="es">'+esc(q.prompt)+'</h2>';
shopCarePage(result.right?"¡Muy bien!":"Casi. Lee la frase otra vez.",result.right?undefined:id)
a,back,{page:"shop",focus:finished?"done":focus,redraw:()=>shopCarePage(notice,focus)});
if(x.effect!==key||(x.cat==="pets"&&s.pet!==id))continue;
tinto:{es:"Tinto",en:"Black coffee",icon:"☕",cost:3},leche:{es:"Leche",en:"Milk",icon:"🥛",cost:3},
remember(o.id,ok,used);favor("marsh",ok?2:1);try{ok?sfx.ok(1):sfx.no()}catch(_){}persist();cafePage()}
b("hint","Pista en inglés",en()?"English hint":"",false,c.hint);
'<div class="vida-items">'+["tinto","leche","azucar","arepa","agua","pan"].map(
button("undo","Quitar último","ghost",sub("Remove last"),!b.tray.length)
````

**cv08**: 7

````text
if(document.hidden||d>1000||d<1||typeof mode==="undefined"||(mode!=="world"&&mode!=="battle"))return;GOV.frames.push(d);
if(avg>25||avg>base*1.3||spikes>.08){GOV.good=0;
else if(avg<18.5&&avg<base*1.08&&spikes<.02){GOV.slow=0;
govApply(st.prog.gTier||0);requestAnimationFrame(t=>{GOV.last=t;requestAnimationFrame(govTick)});
const wake=()=>{const c=ctx();if(c&&c.state==="suspended")c.resume();if(st.music){load("town");load("battle")}SAMPLED.forEach(load)};
if(!ambient){ambient=new Audio(audioSrc);ambient.loop=true;ambient.volume=.32}
c.progress=Math.max(0,prog);
````

**cv10**: 2

````text
row("saves","Partida guardada","Export & restore","save"),
language:()=>show("language"), controls:()=>show("controls"),
````

**cv11**: 10

````text
row("settings","Ajustes","Settings & save","settings")]},
row("classic","Menú completo","Every original feature","settings")]},
+button("classic","Menú completo","","Original game options")
function prompt174d(){var pr=el.querySelector(".pr");if(!pr)return;var es=T.had?"Continuar":"Empezar",en=T.had?"Continue":"Start";
if(T.on){if(p&&!T.prev[id]&&!T.first&&(k===0||k===9))a=true}else if(T.held[id]&&!p)delete T.held[id];T.prev[id]=p}}
if(e.type==="keydown"){down174d[e.code]=1;if(GO174d[e.key]&&!e.repeat)go174d("key")}}
if(e.type==="pointerup"||e.type==="click"){T.eatClick=true;go174d("click")}return}
function back(){if(activePage==="home"){toWorld();return}
function controllerGuide(){return '<dl class="alma-guide"><dt>LS / D-pad</dt><dd>Caminar · Move / select</dd>
story:openStory, casa:()=>window.HZCasa?.places(),
````

**cv12**: 4

````text
return attempts<3;
const english=()=>translated===null?autoEnglish():translated;
all.english=()=>{assistSeen=true;translated=!english();opts.redraw()};
const en=()=>S().help||G()?.assist?.()==="full";
````
