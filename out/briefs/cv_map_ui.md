# cv_map_ui: Screens and look (Horizonte Sprint 6.4, out/ship_s157.html)

Scope: the UI shell, the CSS that makes screens look like web cards, rendered font sizes, map HUD, button-hint bars, toasts, transitions, title, pause menu, menu depth, and the few shared places where a full-screen game look can be applied once.
Every claim is tagged **[read]** (seen in the page source), **[measured]** (headless Edge, 1280x800, DPR 1, fake Xbox pad, fresh save, 2026-12-28) or **[guessed]**.
Tools and pictures are in `C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/plan/` (called PLAN below). Raw numbers: `PLAN/ui_probe.jsonl`.

## 1. How a screen gets on the glass

- DOM skeleton [measured]: `body > div.wrap > (section#world | main#view)`. Exactly one of `#world` / `#view` is shown; the other has the `hidden` attribute. Fixed siblings on body: `canvas#bd85` + `div#bd85w` (blurred backdrop, z -1), `canvas#fx` (z 60), `div.hz-chips` (floating button glyphs, z 990), `#toast126` (z 9000), `#hzTop`, `#obj72`, `#foot72` (all three hidden today), `#title174d` (z 2147483600, boot only).
- Base switch [read], unnamed script that starts with the game core (3rd big unnamed `<script>`, 533 KB):
  - anchor `let screen=null; function openScreen(fn){mode=fn===renderBattle?"battle":"screen";screen=fn;held=null;$("#world").hidden=true;view.hidden=false;fn();window.scrollTo(0,0);`
  - anchor `function toWorld(){navRefresh();mode="world";screen=null;battle=null;view.hidden=true;$("#world").hidden=false;view.innerHTML="";sizeCanvas();updHud();`
  - a screen is just a function that sets `view.innerHTML`. `refresh()` re-runs `screen()`.
- Wrappers stacked on those two [read, counted in source]: `openScreen=function` x4 (emp-rt `_osCIR`, emp-rt `_os59`, unnamed `_openScreen`, road-js), `toWorld=function` x8 (last one is casa-runtime: `toWorld=function(){if(returnPending&&r){returnPending=false;return resumeRoom()}`), `updHud=function` x10, `toast=function` x6. 283 `openScreen(` call sites, 132 `toWorld(`, 474 `innerHTML=`.
- Body state classes [measured]: `hd deckwide nopad pixmode hz-alma hz-casa` always; `hz-screen` + `bd85` while `#view` is shown (`hz-screen` set in emp-rt: `document.body.classList.toggle("hz-screen",!!(view&&!view.hidden))`); `f72` on screens with a pad; `dash70` is added by the old menu hub and **stays on** in later screens (leak, measured); `body[data-input="kb"|"pad"]`, `body[data-pad77="xb"]`.

### The `#hzr` wrapper: five makers, four shells
All new screens write one `<section id="hzr" class="hzr-wrap …">` into `#view`. [read]

| Shell class | Block id | Builder (anchor) | Opened by |
|---|---|---|---|
| (none) "Historias anteriores" | `hzr-runtime` | `function frame(title,body,back="Volver al barrio",extra=""){` writes `<section id="hzr" class="hzr-wrap"` + `header.hzr-head` + `footer.hzr-foot`; `function open2(fn){HZvoz.fresh();openScreen(HZlayer186.tag(fn));` | `HZBarrioRebuild.open()` |
| `alma-shell` (pause menu) | `alma-runtime` | `function show(name){` writes `class="hzr-wrap hz-nogl alma-shell"` + `header.alma-top`, `div.alma-layout` (nav + `aside.alma-hero`), `footer.alma-footer`; `renderMenu=function renderAlmaMenu(){` | `HZAlma.home()`, `#menuBtn`, pad Menu |
| `vida-shell` (story, fights, journal) | `vida-runtime` | `function frame(title,body,actions={},opts={}){` writes `class="hzr-wrap vida-shell hz-nogl"` + `header.vida-header`, body, `footer.vida-footer`; 16 `frame(` calls, pages `result,dialogue,cafe,market,fight,side,journal,learning,review,character,friends,settings,confirm,saves` | `HZVida.open()/settings()/character()/talkInside(id)` |
| `casa-shell casa-panel` (places, shop, chat, cooking, fishing) | `casa-runtime` | `function frame(title,body,actions={},back=resumeRoom,opts={}){` writes `class="hzr-wrap casa-shell casa-panel"` + `pageTitle()`, `div.casa-content`, `footer.casa-footer`; `function panel(title,body,actions={},back=resumeRoom,opts={}){openScreen(()=>frame(title,body,actions,back,opts))}`; 50 `panel(` calls | `HZCasa.places()/openShop()` |
| `casa-shell casa-explore` (room you walk in) | `casa-runtime` `renderRoom` / painted by `arte-runtime` | `div.casa-head`, `div.casa-stage > canvas`, `footer.casa-footer.casa-roomfooter` | `HZCasa.debug.enterRoom('casa_hogar')`, doors |

Older screens (everything reached through "Menú completo", old battles, drills, campaign, creature screens `#cr170root`) write `.stack` / `.win` / `.btn` markup straight into `#view` with no `#hzr`. The old hub is `#m164` (`window.HZmenu164`, panes `.p164[data-p=top|hoy|mapa|pal|moch|alb|aj|mas]`).

## 2. Why screens look like web cards (measured at 1280x800)

Container chain on a screen: `.wrap` (centred column) > `#view` > `#hzr` (centred column again) > bordered rounded panels. Nothing has a height, so every screen is top-aligned and the rest of the 800 px is empty page background.

| Screen (picture in PLAN) | Shell | Main box x,y,w,h | Side gutters | Empty below | Screen area used | Page height |
|---|---|---|---|---|---|---|
| shot_world.png | map | 6,4,1268,782 | 6 / 6 | 10 | ~97% | 800 |
| shot_menu.png (pause) | alma | 78,26,1124,738 | 78 / 78 | 37 | 81% | 800 |
| shot_vida_scene.png (dialogue) | vida | 72,16,1136,635 | 72 / 72 | 149 | 70% | 800 |
| shot_vida_fight.png | vida | 72,16,1136,559 | 72 / 72 | 225 | 62% | 800 |
| shot_vida_settings.png | vida | 72,16,1136,519 | 72 / 72 | 265 | 58% | 800 |
| shot_vida_character.png | vida | 72,16,1136,562 | 72 / 72 | 222 | 62% | 800 |
| shot_vida_journal.png (Bitácora) | vida | 72,16,1136,797 | 72 / 72 | 0 | 88% | **829-839 (scrolls; hint bar at y 793-822 is cut off)** |
| shot_casa_places.png | casa-panel | 100,16,1080,558 | 100 / 100 | 226 | 59% | 800 |
| shot_shop.png (Vestuario) | casa-panel | 100,16,1080,976 | 100 / 100 | 0 | 84% | **996 (scrolls)** |
| shot_casa_room.png | casa-explore | 88,0,1104,755 (canvas 1078x606) | 88 / 88 | 45 | 81% (room picture = 64%) | 800 |
| shot_hzr_journal.png | plain hzr | 94,16,1092,655 | 94 / 94 | 129 | 70% | 800 |
| shot_legacy_menu.png (`#m164` hub) | legacy | 80,4,1120,636 | 80 / 80 | 160 | 70% | 800 |
| shot_legacy_settings.png | legacy | 80,4,1120,732 | 80 / 80 | 64 | 80% | 800 |
| Mochila pane (no picture) | legacy | 80,4,1120,277 | 80 / 80 | 519 | **30%** | 800 |
| shot_title.png | `#title174d` | 0,0,1280,800 | 0 | 0 | 100% | 800 |

The width fight on `.wrap` (all rules match the same element; found with `PLAN/who_inject.js`) [measured]:
- `hz-ui`: `.wrap{max-width:560px}` then `body.hd .wrap{max-width:620px}`; `visual-polish`: `#view,.wrap{max-width:720px}`; `aventura59`: `.wrap{max-width:1180px}`
- unnamed: `body.deckwide .wrap{max-width:none!important}`, `body.deckwide .wrap:has(#world[hidden]){max-width:880px!important}`, `body.nopad .wrap{max-width:none!important;padding:4px 6px!important}`
- `fx126css`: `html body:not(#z126):not(#y126).hz-screen .wrap{max-width:1140px!important}` and `html body:not(#z126):not(#y126) #view{max-width:1120px!important}` (both inside `@media(min-width:1000px)`) **<- today's winner for legacy, casa and plain-hzr screens**
- `fx169c`: `html body:not(#z169c):not(#y169c) .wrap{max-width:1140px}`
- `vida-style` / `alma-style`: `html body.hz-alma:not(#a0)…:not(#a8):has(#hzr.vida-shell) .wrap{max-width:1180px!important;padding:16px 22px!important}` (alma: `padding:clamp(12px,2vw,28px) clamp(14px,2.2vw,30px)`), same prefix sets `#view{max-width:none!important;padding:0!important}`
- `casa-style`: `.casa-shell{max-width:1080px!important;margin:auto!important;padding:clamp(10px,2vw,24px)!important}`, `#view:has(.casa-shell){padding:0!important}`
- `arte-style`: `html body.hz-casa:has(#hzr.casa-explore) .wrap{max-width:1360px!important}` + `#hzr.casa-explore{max-width:1280px!important}` **loses** to the fx126css rule (fewer ids), so the walk-in room is 1080 px wide instead of the ~1256 px Arte intended. Real bug.
- `hzr-style`: `#hzr{…max-width:1180px;margin:0 auto;padding:12px 16px 16px;…}`

Card look ingredients [measured]: 1 px light borders + 7-16 px radius on almost every block (`.win` r16, `.vida-panel` r10, `.hzr-hero` r10, `.alma-hero` r12, buttons r7-14, `#stage` r10, `.hud.win` r16), panels nested up to 2 deep, 26 bordered boxes + 22 buttons on the old hub, box shadows, flat #0f1216 page behind. Header strip on every shell repeats a small brand line ("HORIZONTE · VIDA", "HORIZONTE SPRINT · ARTE", "HORIZONTE SPRINT") above an `h1`, like a web app title bar.

Whole-page weight [read, counted]: 146 `<style>` blocks, 3,274 `!important`, 6,910 `:not(#id)` specificity pads, 551 `:has(`. `.btn` alone is restyled by 60+ matching rules from 12 blocks (hz-ui, palette58, ui71, pal72, fx101, fx126css, fx141ui, fx169a, un174a …).

## 3. Font sizes actually rendered [measured]

Fonts: body `"Atkinson Hyperlegible"` (97-100% of characters); `"Chakra Petch"` for a few numerals; title wordmark is drawn on a canvas (`Pixelify Sans`). `hzr-style` asks for `"Pixelify Sans"` h1 but `arteUI` forces Atkinson on `#hzr :is(h1,h2,h3)`.

| Screen | Share of visible characters under 16 px | Smallest | Most common sizes (px:chars) |
|---|---|---|---|
| Map HUD | 60-100% | 12 | 16:131 12:103 15:44 13:25 |
| Pause menu (alma) | 68% | 12 | 14:130 24:42 13:31 12:26 |
| Vida dialogue | 37% | 12 | 13:177 17.9:143 25:132 18:73 |
| Vida fight | 66% | 12 | 13:168 14:45 18:42 20:31 |
| Vida journal | 73% | 12 | 15:177 13:167 16:106 |
| Vida settings | 71% | 12 | 13:399 16:164 |
| Vida character | 74% | 12 | 12:207 15:182 18:96 |
| Casa places | 53% | 12.8 | 16:140 14:90 12.8:70 |
| Shop | 33% | 12 | 17:105 16:43 13:34 |
| Room | 75% | 12 | 12:64 14:28 16:21 |
| Old hub `#m164` | **95%** | 12 | 13:424 12:395 14:106 |
| Old settings | **94%** | 12 | 13:483 12:393 |

Spanish lines are fine (18-25 px). English sub-lines, labels, hints and every old-menu string sit at 12-14 px, which is small on a 7-inch 1280x800 panel [guessed: Valve's own guidance is 9 pt minimum, 12 pt recommended at Deck distance, roughly 16-18 px here]. Hint bars: `.vida-footer` 13 px, `.casa-footer` / `.alma-footer` / `.hzr-foot` 14 px, `kbd` 20-24 px tall. `hz-definitive-style` already bumps `.vida-line` to `clamp(19px,2vw,25px)` and `.vida-footer` to 14 px inside `@media(min-width:720px) and (max-height:900px)` (the footer bump is not winning: measured 13 px).

## 4. Map HUD [measured]

- `#world` children: `div.hud.win` (6,4,1268x67; 1 px border, radius 16, bg rgb(22,26,32), padding 10px 14px, flex gap 18) then `div#stage.stage` (6,81,1268x711; 1 px border rgb(78,101,100), radius 10, overflow hidden) holding `canvas#cv` 1266x709 (bitmap = CSS size, `image-rendering:pixelated`), `#tint99`, `#loc` chip (86x30, 14 px), `#dlg` talk box (1242x88-100, 16 px, radius 10), `#navloc`, `#pill169b`.
- HUD contents left to right: `button#nv169b` (Nivel chip 13 px, title 15 px, English 12 px, "Peldaño" 15/12 px, 532 px wide), `#almaMapStatus` ("RANGO 1" 12 px, 62x7 health bar, "27/27" 13 px, "$60" 15 px), `#almaMapQuest` (13 px + 12 px, 155 px wide, text clipped "Despej…"), `.row` with `#hudNext` "Ruta · X", `#hudOrd` "Bitácora · Y", `#menuBtn` "Menú ☰" (38 px tall; real label font-size is 0, visible text comes from pseudo-elements).
- `#almaMapStatus` and `#almaMapQuest` are injected by `alma-runtime` `function mapUI(){` via the `updHud` wrapper (`hud.insertBefore(label,hud.firstChild)`). **Order is not stable**: one load shows Nivel first, another RANGO first (compare shot_world.png and shot_first_boot.png).
- So the map itself is close to full screen already; what reads as "web" is the rounded 1 px frame around the canvas, the 6 px page margin, and a 67 px toolbar of 12-15 px text and three web buttons.
- `#hudOrd` opens the Vida journal; `#hudNext` starts route guidance (`#navloc` shows "> Meet Emily · 29 pasos · B cancela").
- Old HUD bars still in the DOM but hidden: `#hzTop`, `#obj72`, `.pad` (touch pad + "Readiness 25 %" text), `#nr164e2`.

## 5. Button-hint bars: six systems [read + measured]

1. `footer.vida-footer` (static HTML in vida `frame()`): "LS / ↑↓ Mover Move · A Elegir Select · B Volver Back (· Y English · LB Escuchar)". Uses `buttonName('A')`.
2. `footer.casa-footer` (casa `frame()`): real buttons "Volver / Mostrar inglés / Escuchar" + `<kbd>A</kbd> Confirm · <kbd>B</kbd> Back · <kbd>Y</kbd> English`; 63 px tall. Room variant `.casa-roomfooter`: Interactuar / Pista / Lugares / Salir + "LS / D-pad · Caminar / Move".
3. `footer.alma-footer`: "↑ ↓ Select · A Confirm · B Back" + "Your progress autosaves."
4. `footer.hzr-foot` (hzr `frame()`): "↑ ↓ ← → Mover · A Elegir · B Volver".
5. `div.hz-chips > .hz-chip` (fx145ui era): floating glyph chips pinned on the focused/back/tab buttons of **old** screens (A, B, LB, RB) and on the three HUD buttons (class `hud145`); hidden on vida screens.
6. `#foot72` (road-js `function foot(){const pad=document.body.dataset.input==="pad"`, polled every 400 ms, toggles `body.f72`): still built, never visible now. Plus `.hzi-keys` text row in the first-run chat (`.stack.sc171a`) and `#title174d .row` on the title.
Wording, glyph style, language order (Spanish/English) and position differ in each. On Bitácora the bar is below the fold.

## 6. Toasts [read + measured]

- Core: `function toast(t){const d=document.createElement("div");d.className="toast";d.setAttribute("role","status");` (removed after a timeout). Wrapped 6 times: emp-rt `_toast51` (drops "Today in Horizonte:" for new players), unnamed `_toast`, road-js (queues while walking, flushes on a 300 ms poll), others.
- `fx126` adopts every `.toast` into `div#toast126` (`function toastBox()`, `adoptToast`, `placeToasts`): fixed right 16 / bottom 16, column, max-width `min(400px,100% - 32px)`, z 9000; moves up above `#dlg` (`.up126`, `--dlg126`).
- A toast is a small web card: 14 px text, 1 px border, radius 12, padding 10px 14px, bg rgb(22,26,32), no entry animation (animation-name none).
- `#toast126` gets class `hs171a` (`.hs171a{display:none!important}`, fx171a) during the first-run flow: measured `display:none` on a Vida screen with a toast inside it, so early toasts are silently lost. A test toast fired on the map never appeared either (filtered/queued by the wrappers). 288 `toast(` call sites.
- Other popups: `.pop` floating "+$" text (950 ms), `#cc174d` centre catch card, `.overlay` / `[role=dialog]` modals (17 `className="overlay"` makers), `#hzr-keyboard` (z 2147483500, on-screen keyboard; conflicts with the no-typing rule if still reachable).

## 7. Transitions [read + measured]

- `openScreen` adds class `vin` to `#view`, but `un174d` cancels it: `html body:not(#z174d) #view.vin{animation:none}` (computed animation: none).
- Actual motion is in `un174d_rt` (`window.HZfx174d`), driven by MutationObservers: `function enter174d(el,kind)` = 200 ms fade + 6 px rise (`cubic-bezier(.2,.7,.2,1)`) on `#view` when its signature changes; `ovAdd174d` / `ovGone174d` = 200 ms in, 120 ms ghost-out for overlays; `function wipe174d(into)` = 300 ms dithered pixel wipe on `canvas#wp174d`, only when the signature matches the **old** battle (`bat174d`: `.bt` or `cr170 :battle`).
- Measured in a session with a Vida fight, shop, room, menus: `HZfx174d.enters` = 3, `wipes` = 0. So entering a fight, a house or the shop is an instant DOM swap; world -> screen has no cover frame at all. Boot shows a layout jump (stage 651 px tall, then 711 px ~3 s later).

## 8. Title screen [read + measured]

- Block `un174d_boot` (first script in the page): `var T=W.T174d={on:false,had:had,…}`, element `el.id="title174d"` (`role="dialog"`), style id `un174d_title`. Skipped when the UA says Headless (`show=force||!/Headless/i.test(UA)`); force it with `localStorage.hz_title174d="1"`.
- Full screen 1280x800, fixed, z 2147483600; two 320x200 canvases (`canvas.bg` code-drawn skyline, `canvas.wm` wordmark) scaled up; prompt `div.pr` at y 694: gold `kbd.k` "A" 28 px + "Continuar" 18 px + "Continue" 13 px; "Cargando" 14 px while loading. Seen at 270 ms, ready at ~1.5 s. Fades out in 120 ms; swallows pad/keys while up (wraps `navigator.getGamepads`).
- It is a splash, not a menu: one action. No New game / Continue choice, no Options, no Quit, no save info, no version. Its flat 320x200 pixel art does not match the painted town behind it.
- Quit exists only as "Salir del juego" (`#exitBtn`, emp-rt, calls `window.close()`) inside the old settings pane: Menú > Ajustes > Sonido y pantalla.
- Electron wrapper [read, `build_appimage.py` `MAIN_JS`]: `new BrowserWindow({width:1280,height:800,fullscreen:true,autoHideMenuBar:true,backgroundColor:'#0B1020'…})`, no zoom factor, F11 toggles full screen. Page background is rgb(15,18,22), so a colour flash at start is possible [guessed].

## 9. Pause menu and menus inside menus [read + measured]

`alma-runtime` `const pages={home,adventure,character,practice,settings,language,controls}`, actions in `const actions={`:
- **Menú** (5 rows): Continuar · Aventura · Personaje · Practicar · Ajustes. Right side `aside.alma-hero` 677x585 (art + chapter + Rango/Vida/Pesos). 81% of the screen, rows 408x77, good focus ring.
  - **Aventura** (4): Historias del barrio -> Vida journal · La campaña -> old campaign screen · Lugares del barrio -> casa places (10 cards) · Mapa completo -> old hub pane `mapa` (20 buttons)
  - **Personaje**: goes to Vida character when Vida is on; otherwise Mochila / Colecciones / Progreso -> old panes `moch`, `alb`, `mas`
  - **Practicar** (3): Repaso · Mis palabras -> old pane `pal` · Mandados -> `renderOrders`
  - **Ajustes** (5): Ajustes de Vida -> Vida settings · Idioma (3 rows) · Sonido y pantalla -> old pane `aj` (27 buttons) · Partida guardada -> `renderBackup` · **Menú completo -> old hub `#m164`**
- Old hub `#m164` [measured]: 8 panes, visible buttons top 23, hoy 13, mapa 20, pal 14, moch 9, alb 7, aj 27, mas 45 = **158 buttons**; it has its own "Menú principal" link back (`#almaHomeReturn`).
- Vida journal "Bitácora" is a second hub (7 tiles): Encargos del barrio · Mi español · Personaje · La Tienda · Vecinos · Historias anteriores (-> plain-hzr journal, a third hub with its own `settings()` and `controls()`) · Ajustes de Vida.
- Counts: 3 hubs (Alma, Bitácora, `#m164`), 4 settings screens (Alma Ajustes, Vida `settings`, hzr `settings`, old `aj`) + Idioma + Controles, 3 journals (Vida `journal`, hzr `journal`, old `renderOrders`), 2 character screens, 2 shops (La Tienda in casa `shopMenu`; old fx132shop/fx153shop still in the page).
- Deepest path seen: Menú > Ajustes > Menú completo > Mochila > Casillero > item = 5 screens below the pause menu. Shop: Tienda > 5 department tabs > item detail (`shopDetail`) > confirm (`shopConfirm`).
- Back is not uniform: `alma-runtime` `function back()`, vida `opts.back||world`, casa `back=resumeRoom`, old `[data-back]` -> `toWorld`.

## 10. Smallest set of shared choke points

1. **`.wrap`, `#view`, `#hzr`** (3 selectors) decide width, gutters and height of every screen. One new `<style>` wins against all 146 older blocks without a specificity race if it uses a cascade layer: important rules in an `@layer` beat un-layered important rules. **Tried live** (`PLAN/ui_trial.js`, style injected in the running page only):
   `@layer hzfull{ body.hz-screen .wrap{max-width:none!important;margin:0!important;padding:0!important} body.hz-screen #view:not([hidden]){max-width:none!important;margin:0!important;padding:0!important} body.hz-screen #view:not([hidden])>#hzr{max-width:none!important;margin:0!important;box-sizing:border-box!important;min-height:100dvh!important;padding:18px 40px 14px!important;display:grid!important;grid-template-rows:auto minmax(0,1fr) auto!important} }`
   Result [measured]: all nine `#hzr` screens went to 0,0,1280x800 = 100% (from 58-88%), hint bar pinned at y 723-757, map untouched, no page errors. Pictures: `PLAN/trial_vida_fight.png`, `trial_casa_room.png`, `trial_casa_places.png`, `trial_alma.png`. Still to do per shell: the middle row does not stretch its panels (`.vida-fight`, `.vida-dialogue`, `.casa-content` keep their own min-heights), Shop Vestuario (988) and Bitácora (839) still scroll, old screens only reach 80%.
2. **The three `frame()` functions + `alma show()`** (hzr-runtime, vida-runtime, casa-runtime, alma-runtime) emit every header and hint bar. One shared `HZhints(list)` + one header helper called from those 4 places unifies systems 1-4 of section 5.
3. **`openScreen` / `toWorld`** (base script; wrap once more at the end of the page, or extend `un174d_rt` `enter174d` / `wipe174d` and its `bat174d` test) = one place for screen transitions.
4. **`un174a` tokens** (`--un-bg,--un-s1..3,--un-line,--un-t1..3,--un-gold,--un-r-ctl:8px,--un-r-card:12px,--un-r-panel:16px,--un-ui`) feed the old screens; **`#hzr{--hzr-paper,--hzr-muted,--hzr-surface,--hzr-line,--hzr-gold,--hzr-green}`** (hzr-style) feed the new ones. Two palettes; a full restyle must set both.
5. **`#world .hud` + `#stage`** (2 selectors) and `alma-runtime mapUI()` for the map chrome.
6. **`#toast126`** (one container, fx126) for toast look and position.
7. **`un174d_boot`** for the title; **`alma-runtime pages/actions`** for menu structure.
8. Build hook: `tools/arte/chain.js` runs patch modules in order `arteUI, arteArt, arteLevel, arteLines, arteVoice, arteFix, arteMenu, arteShop, arteClean, arteRelease` over `cur/arte_base.html`; each exports `patch(s,o)`. A new module placed before `arteClean` is where a final style/script layer belongs.

## Risks when changing this

- Specificity: ordinary rules lose to the `:not(#id)` chains (fx126css, vida/alma 9-id prefix). Use `@layer` + `!important`, or the change silently does nothing (this already happened to Arte's 1360 px room rule).
- `[hidden]` on `#view` / `#world` is the screen switch. Any `display:…!important` on them shows both at once; always scope with `:not([hidden])` and `body.hz-screen`.
- Height: `#hzr{min-height:100dvh}` assumes `.wrap` and `#view` have zero padding. Old (non-`#hzr`) screens rely on page scroll with the pad (`upgrade64_test` expects `scrollY>0` on the last wardrobe row); `overflow:hidden` on body would trap focus off-screen.
- `HZfx174d` keys transitions on the first child's id/classes; `HZBarrioRebuild.focus`, `HZvoz.page(v,…)` and `HZArte.paintPortraits()` run after every `frame()`. Renaming `#hzr`, shell classes or `data-hzr` attributes breaks focus, voice replay and portraits. `data-hzr` values are also what the tests click (`tools/arte/*_test.js`).
- `renderAlmaMenu` falls back to the old menu when `#m164` exists in `#view`; a MutationObserver re-adds `#almaHomeReturn`. Removing "Menú completo" needs both handled.
- `dash70` and other body classes leak between screens; selectors that depend on them will behave differently depending on what the player opened before.
- HUD child order varies per load; do not style by `:first-child` / `:nth-child`.
- Canvas sizing: `sizeCanvas()` reads the stage box on `toWorld()` and on resize; changing HUD height or stage margins needs a `sizeCanvas()` call, and the room canvas is capped by `max-height:calc(100dvh - 131px)` (arte-style).
- The title is skipped under headless browsers, so title changes are untested unless `hz_title174d=1` is set; it also intercepts the gamepad before the test pad shim.
- Device emulation in CDP resets when a session detaches; measure with the override re-applied on every attach (see `PLAN/ui_cdp.js`), otherwise numbers come from a 1250x705 window.
- Memory rules that apply here: keep big embeds out of `<body>`, no mousemove mode switch with a pad, unique names in the shared scope, no AI tells in shipped code or copy, bump RELEASE on ship.

## Cheapest high-impact changes (in order)

1. **Full-bleed shell layer** (section 10.1, ~10 lines of CSS, proven live): every `#hzr` screen fills 1280x800 with the hint bar on the bottom edge. Add `align-content`/row-stretch rules for `.vida-dialogue`, `.vida-fight`, `.vida-journal`, `.vida-split`, `.vida-settings`, `.casa-content`, `.alma-layout`, `.hzr-journal` so the middle row uses the freed 150-265 px (bigger art, bigger text).
2. **Fix the two real overflows**: Bitácora (829-839 px; hint bar cut off) and Shop Vestuario (996 px): make the middle row the scroller (`minmax(0,1fr)` + `overflow:auto`) or cut a row.
3. **Fix the room width bug**: let `#hzr.casa-explore` win (comes free with change 1); the room canvas grows from 1078x606 to about 1200x637 (measured in the trial).
4. **Text floor**: one layer rule lifting 12-14 px text in `#hzr`, `#world .hud` and `#m164` to 15-16 px minimum (`small`, `.en154`, `.hz-gl`, `.vida-muted`, footers, HUD English lines). Affects 53-95% of characters on menu screens.
5. **One hint bar**: a shared helper used by the 4 frame builders, same glyphs, same order, Spanish first, fixed to the bottom edge; hide `.hz-chips` on `#hzr` screens (already) and delete the dead `#foot72` poll.
6. **Map chrome**: drop the stage border/radius and 6 px margins, make `.hud` an overlay strip on the canvas (or flat edge-to-edge bar), fix HUD order in `mapUI()`, give `#almaMapQuest` room (text is clipped at 155 px).
7. **Transitions**: extend `bat174d` (or wrap `openScreen`) so Vida fights, rooms and the shop get the existing 300 ms `wipe174d`; today `wipes` = 0.
8. **Title into a real main menu**: Continuar / Nueva partida / Ajustes / Salir on `#title174d` (Salir is 3 levels deep today), with art that matches the painted town (`PIXART.bg_casa_menu` is already used by the pause menu).
9. **Flatten menus**: remove "Menú completo" from Ajustes and point each Alma row at one destination; merge the 4 settings screens into Alma Ajustes; pick one journal.
10. **Toasts**: restyle `#toast126 > .toast` as a game banner (top-centre, 16 px, short slide), and stop `hs171a` from swallowing them.
