# Map: Deck app, sound, saving and speed (Horizonte Sprint 6.4, ship_s157)

Every claim is tagged **[read]** (seen in the source), **[measured]** (run on this PC) or **[guessed]** (reasoned, not checked).
All timings come from this PC: Intel Core Ultra 5 226V, Arc 130V, headless Edge 159 at 1280x800 through `tools/cdp150.js`.
**This is not a Steam Deck.** A Deck core is roughly 2 to 2.5 times slower per thread [guessed]; the "4x" rows use Chrome's CPU slow-down as a worst case.
Scripts that produced the numbers: `C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/plan/` (`split.js` first, then `measure.js`, `measure2.js`, `gov30.js`; raw results in `measure_out.json`, `measure2_out.json`).

## 1. What ships

- `out/ship_s157.html`: 238,048,138 bytes, 241 script/style blocks plus 1,494 voice tags [measured].
  - Voices: 1,494 `<script type="text/x-hz-audio" data-f="NAME.mp3">` tags in `<head>`, 192.9 MB of base64 = 144.6 MB of mp3. Clip size: smallest 9 KB, middle 49 KB, largest 1.09 MB [measured].
  - Everything else: 45.1 MB. Biggest blocks: `arte-runtime` 28.9 MB (23 pictures as base64 inside JS), `audio-data` 5.2 MB (music and sound effects), `emp-rt` 1.18 MB, `pics76` style 0.96 MB, `pixart-data` 0.75 MB, `fx134ui` style 0.56 MB [measured].
- The Deck does not load that file. `build_appimage.py` `split_audio()` moves each voice into `audio/NAME.mp3` and leaves an empty tag with `data-src`. Result: `index.html` 45.2 MB + 1,494 files (144.6 MB) [measured with `tools/chkappimg.py` on `Downloads/Horizonte_Sprint-x86_64.AppImage`, 300.3 MB, built 2026-12-28 14:40: "missing files []", loader patched True].
- The builder is started by a scheduled task (`watch.ps1`) and rebuilds from `C:\Users\Might\Downloads\Horizonte Sprint.html`, not from `out/ship_s157.html` [read]. A change to `MAIN_JS` only reaches the Deck after the next rebuild and copy.
- `tools/chkappimg.py` [read]: loads the builder as a module, cuts the image at the fixed offset 944632 (size of `kit/runtime-x86_64`), reads the squashfs, prints page size, audio count, `data-src` count, whether `el.dataset.src` is in the page, flags `HZ45ok`..`HZ81ok`, and any `data-src` with no file. It does not check `main.js`. Takes 3.4 s [measured].

## 2. The wrapper (`C:/Users/Might/Documents/Horizonte AppImage Builder/build_appimage.py`)

Electron 45.5.0 linux-x64 (`kit/electron.zip`, file `version`) [measured]. Anchors: `MAIN_JS = r"""`, `PACKAGE_JSON =`, `APPRUN = """#!/bin/sh`, `def split_audio(html):`, `def vendor_html(html, cache):`.

What `MAIN_JS` does [read]:
- Switches: `ignore-gpu-blocklist`, `enable-gpu-rasterization`, `autoplay-policy=no-user-gesture-required`, `disable-renderer-backgrounding`, `disable-background-timer-throttling`, `disable-backgrounding-occluded-windows`, `disable-features=CalculateNativeWinOcclusion`.
- One window: `new BrowserWindow({ width: 1280, height: 800, fullscreen: true, autoHideMenuBar: true, backgroundColor: '#0B1020', ... webPreferences: { backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } })`, then `win.setMenu(null)` and `win.loadFile(index.html)`.
- After load: `executeJavaScript('window.HZgpu=' + JSON.stringify(app.getGPUFeatureStatus()))` (only the in-game speed readout `pfGpu()` uses it).
- `before-input-event`: F11 toggles fullscreen. Nothing else is handled.
- `app.on('window-all-closed', () => app.quit())`.
- `AppRun`: `exec "$HERE/electron/electron" --no-sandbox "$@"`. `package.json`: name `horizonte-sprint`, productName `Horizonte Sprint`, version `1.0.0`.

Not there at all [read: none of these words appear in `MAIN_JS`]: preload script, IPC, `powerMonitor` (sleep/wake), `requestSingleInstanceLock`, `flushStorageData`, `before-quit`, `render-process-gone` / `unresponsive` handling, `setWindowOpenHandler` / `will-navigate`, zoom limits, any CSS injection, any Steam code.

Steam-build checklist against what is there:
| Need | Today | Tag |
|---|---|---|
| Clean quit | Menu button `id="exitBtn">Salir</button>` (emp-rt) asks twice, calls `save()` then `window.close()`; window close ends the app. Steam's own "Exit game" kills the process: page handlers `pagehide` do a last save, but nothing forces localStorage to disk | read / guessed (disk flush timing) |
| Focus | No blur or focus handling in main or page (only `shiftRun=false` on blur). Game never pauses when the Steam overlay opens | read |
| Sleep / wake | No handling anywhere. See section 3 "after a sleep" | read / guessed |
| Steam Input | Page reads `navigator.getGamepads()`; `deck77js` sets `window.HZDECK` when the pad id matches `/28de|steam/i`. No Steam API. Should work with Steam Input's virtual pad | read / guessed |
| No cursor | `getComputedStyle(body).cursor` = `auto`; no `cursor:none` rule in the page | measured / read |
| No scrollbars | `html` overflow is `hidden/hidden`, page is 800 px tall on title, map and menu. 5 `::-webkit-scrollbar` rules exist. The store page grows to 996 px (scrolled by script) | measured |
| No text selection | body `user-select` = `auto`. Only `.dpad` and the title card set `user-select:none`. Text and pictures can be selected or dragged with the trackpad or touch | measured |
| No browser zoom / menus | Menu is null, so Ctrl+R, Ctrl+Shift+I and Ctrl +/- have no shortcut; Electron shows no right-click menu by default; pinch zoom is off by default. The page uses `+`/`-` for its own map zoom (`window.HZZOOM`) | read / guessed |
| F11 | Handled | read |
| One copy only | No single-instance lock; two launches share one save | read |
| Crash recovery | None; a dead renderer leaves a blank window | read |
| Runs inside Steam's Linux runtime | AppImage needs FUSE to mount; a Steam depot should ship the unpacked folder and start `electron/electron --no-sandbox` directly | guessed |
| Cloud saves | Save lives in Electron's localStorage database (section 4); no plain save file for Steam Cloud to sync | read / guessed |

Deck detection in the page [read]: unnamed block with `const isDeck=/Steam ?Deck|SteamOS/i.test(UA)||(/Linux/i.test(navigator.platform||UA)&&screen.width===1280&&screen.height===800);` (asks for HTML fullscreen on input), `fx130pad` `function full130()` (same test, up to 4 tries), unnamed block with `document.body.classList.add('deck-mode')` (`/Steam/i` or a wide screen with no touch).

## 3. Sound

Four separate systems share the speakers [read]:
1. **Voices** (`emp-rt`). `const VAUD=(()=>{const keys=new Set([` is a Proxy from file name to URL: `el.dataset.src` in the AppImage, or a blob made with `atob` from the tag text in the one-file page (then `el.remove()`). `VMAP` (exposed as `window.HZvm88`, 2,207 lines [measured]) maps Spanish text to `[file, start, end]`. `function vEl(f){` keeps at most 12 `new Audio(src)` elements with `preload="metadata"` (`while(voiceCacheOrder.length>12)`). `function playLine(t){const e=VMAP[` pauses all others, sets `playbackRate=HZrate()`, plays; exposed as `window.HZplayLine`. `sayES` is wrapped to try `playLine` first and fall back to `speechSynthesis` (`u.lang="es-CO"`). A `MutationObserver` on `#view` auto-plays any leaf `div` whose text is `«…»`. `window.HZvoz` (also in `emp-rt`) is the newer story-voice front end used by `hzr-runtime` (`stopAudio=()=>HZvoz.stop()`). `cr170a_rt` has its own `new Audio(...)` with a fallback path `"audio/v170/"+f` that the builder does not bundle.
2. **Music and sampled effects** (`deck-js`, data in `audio-data`: `window.HZAUDIO={"battle":`). Web Audio on the shared context `actx`. `function load(k){if(BUF[k]||LOADING[k]||!A[k])` fetches the data URL and `decodeAudioData`s it; `function buses(){` makes `sfxBus` (0.55) and `musBus` (`st.musicVol*.6`); `function startTrack(name,fadeIn){` loops with a 3 s crossfade driven by `setTimeout`; `function wantTrack(){if(!st.music||!st.sound||document.hidden||window.HZVida?.usesAmbience?.())return null;`; `setInterval(tickMusic,400);`. `const wake=()=>{` decodes `town`, `battle` and 8 effects on first key/pointer or 1.5 s after boot.
3. **Ambience** (`vida-runtime`): `let ambient=null;const audioSrc="data:audio/mpeg;base64,` played as one looping `new Audio`, volume `.6*musicVol`; `function syncAudio(){if(!audioSrc)return;` is re-run every 1.8 s by `function audioTick(t)` and on every click. On the map `HZVida.usesAmbience()` was true, so this plays and the `deck-js` town track does not [measured].
4. **Beeps** (oscillators): `function tone(f,d=.12,type="square"` in the unnamed core block, plus extra contexts `AC73` and `AC` (with a reverb) in `tierras-js`, `S134.ac` in `fx134gear`, and users of `actx` in `fx116`, `fx169e_rt`.

Unlock rules [read]: `actx` is a shared top-level `let`. It is created or resumed by: pointerdown in the core block; `deck-js` `wake`; `emp-rt` `function sndWake(){` every 2 s (`setInterval(sndWake,2000)`); `emp-rt` `function wake64(){` on key/pointer/touch, on any pad button (`poll64` every frame) and every 5 s when suspended. If a `play()` is refused, `HTMLMediaElement.prototype.play` (patched, anchor `const play64=HTMLMediaElement.prototype.play;`) shows the button `#sound64` "Turn on sound · Activar sonido". With the wrapper's autoplay switch the context was already `running` with no input [measured in headless with the same switch].

Ducking [read]: `window.HZduck=s=>duck(s);function duck(sec){` drops `musBus` to 25% for `sec` seconds. Called for `win`/`rank` effects (2.2 s) and by a later `playLine` wrapper in `emp-rt` (`window.HZduck&&HZduck(d+.2)`, also sets `window.HZvoiceUntil72`). It ducks only the `deck-js` bus. The Vida ambience loop is a plain audio element and is **not** ducked under voices.

Electron-only switch [read]: `const app64=/Electron/i.test(navigator.userAgent);` replaces `AudioContext.prototype.suspend` with a no-op (original kept in `window.HZsus64`). So the `deck-js` line `document.addEventListener("visibilitychange",()=>{if(!actx)return;if(document.hidden)actx.suspend();else actx.resume()});` does nothing in the app. The headless tests never run this path (their user agent has no "Electron").

After a sleep [guessed unless tagged]:
- Nothing listens for sleep or wake [read]. The process is frozen, so no `visibilitychange` fires and no save is forced at that moment (the last ordinary save is at most 5 s old, section 4).
- Self-healing that exists [read]: the 2 s and 5 s timers resume `actx` only if its state is `suspended`; Vida calls `ambient.play()` again every 1.8 s; a voice starts fresh on the next line.
- Not covered: a context that still says `running` but whose output stream died with the sleep stays silent until the app restarts; the music crossfade `setTimeout` can drift from the audio clock for one loop; a voice line cut by the sleep is not replayed.
- A 4 s page freeze and thaw (`Page.setWebLifecycleState`) left `actx` running and voices playing [measured], but that is a much weaker test than a real sleep.

Numbers [measured]:
- Voice start from file: 18 to 80 ms from `play()` to sound, middle 26 ms; 30 of 30 lines started; 12 voice elements alive afterwards (plus the ambience one).
- Decoded music held in memory: town 120 s = 43.9 MB, battle 30 s = 11.0 MB, 8 effects = 7.1 MB; **62 MB** of raw audio, decoded at every boot (town takes 0.27 to 0.49 s on a worker thread) even though the town track is not used on the Vida map.
- Speech fallback: Edge here has 3 system voices; Electron on SteamOS most likely has none, so any line without a recording is silent there [guessed].

## 4. Saving

- One key, `horizonteSprint1`, in `localStorage`. Core function (unnamed block starting `var HZGL = (() => {`): `const save=()=>{if(window.HZDefSave?.restoring)return;st.savedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(st))}` [read]. It is synchronous and writes the whole save.
- `fx150head` (first thing in `<head>`, anchor `var S=window.HZsave150={key:K,release:"1.56"`) patches `Storage.prototype.getItem/setItem`: fills missing fields on read, keeps a daily `.bak`, parks a broken save in `.bad`, and on a full disk quota drops `.bak/.bad/.bad0/.undo` and retries [read]. `hz-definitive-save` (`const api=window.HZDefSave={version:"6.1"`) validates and restores a save, then reloads [read].
- A 250 ms debounce exists (unnamed block starting `var gr=null,gTimer=null;const G_SEC=15;`: `const _save=save; window.save=function(){ if(saveTimer) clearTimeout(saveTimer);`) but **it is dead code for normal callers**: `save` is a top-level `const`, so a bare `save()` reaches the original. `save===window.save` is `false` [measured]. The same block does force a save on `visibilitychange` (hidden) and `pagehide` [read]. `hzr-runtime` (`const save2=()=>{try{save()}`) and `vida-runtime` (`persist()`) also save on hidden and `pagehide` [read].
- Size and time [measured]: new save 16,104 characters; `JSON.stringify(st)` 0.04 ms; one `save()` 0.09 ms (0.9 ms at 4x). A fake long-played save (6,000 extra `st.seen` entries, 404 KB): 2.4 ms (12.7 ms at 4x). Saving is not a speed problem.
- When [measured]: standing still on the map, the save is rewritten every 5 s (4 writes in 20 s, 7 in 30 s). The writer is the daily-challenge timer in the same unnamed block: `c.progress=Math.max(0,prog);` ... `save();` inside `setInterval(function(){ ... }, 5000)`; it saves on every tick while a challenge is open, changed or not.
- In the app the data sits in Electron's profile folder (`~/.config/Horizonte Sprint/Local Storage/leveldb`) [guessed path]. localStorage is written to disk a little after `setItem`, so a hard kill right after a save can lose the last seconds [guessed]. Limit about 5 MB of text; the 404 KB test is far below it.

## 5. Load time and memory (this PC, not a Deck)

| Page | Game usable | Load event | First paint | Main-thread stalls over 50 ms |
|---|---|---|---|---|
| App-shaped page, first open | 1.2 s | 2.2 s | 0.42 s | 9 stalls, 1.23 s total, worst 402 ms |
| App-shaped page, second open | 0.5 s | 1.3 s | 0.10 s | 3 stalls, 0.41 s total, worst 266 ms |
| App-shaped page, 4x slow-down | 1.1 s | 6.1 s | 0.30 s | 19 stalls, 3.98 s total, worst 841 ms |
| One-file page (voices inline) | 3.8 s | 5.4 s | 1.68 s | 17 stalls, 2.37 s total, worst 337 ms |
All [measured]. On a Deck add Electron start and reading 45 MB out of the compressed image; 3 to 6 s to a usable title is a fair guess [guessed].

Memory, private MB per process [measured]:
| State | Page process | Graphics process | Whole browser |
|---|---|---|---|
| Blank tab | 42 | 98 | 207 |
| App-shaped page loaded | 554 | 311 | 988 |
| After 30 voice lines, store art, all 23 pictures decoded | 519 to 538 | 574 to 582 | about 1,250 |
| One-file page loaded | 1,001 | 613 | 1,760 |
- The JavaScript heap is only 26 to 30 MB; the rest is page source text (28.9 MB art script kept as source plus strings), decoded audio (62 MB) and pictures.
- **1,494 voices**: in the app they cost nothing while idle (files on disk, 12 small elements); the page process did not grow after 30 lines. In the one-file page the same voices cost about **450 MB** of page memory, because 193 MB of base64 sits in the document as text.
- Art (`window.HZArteAssets`, block `arte-runtime`): 23 pictures, 27.5 MB as base64, 74 MB once all are decoded. Biggest: `shopPetWalk` 1024x1536 (4.1 MB), `shopGear`, `shopPets` 1536x1024, `shopFeria`, `shopHoodie` 1989x791.
- Page: 2,176 elements at boot, 161 style sheets, 4,123 CSS rules, 6 fonts.

## 6. Frame time and what never stops

Map loop [read]: `function render(t){try{if(mode!=="world"){window.HZrl=0;return}window.HZrlT=performance.now();if(window.HZhalf){` (core block; later layers wrap it, the outermost starts `function(t){let before;try{before=animT}catch(_){}const z=oldRender.ap`). Canvas `#cv` is 2D, 1266x703, `image-rendering: pixelated`, sized by `function sizeCanvas(){const w=$("#stage").clientWidth;dpr=Math.min(2,window.devicePixelRatio||1)*(window.HZres||1);`.

| Case [measured] | fps | 95th / worst frame | Main thread busy | Script in frame callbacks |
|---|---|---|---|---|
| Map, standing | 59.9 | 16.8 / 17 ms | 16 to 21% | 1.7 to 2.1 ms per frame (map draw 1.1 to 1.5 ms) |
| Map, walking | 59.8 | 16.8 / 33 ms | 16% | 1.7 ms per frame |
| Menu open | 59.9 | 16.8 / 17 ms | 8% | 0.7 ms per frame |
| Map standing, 4x | 39.7 | 83 / 117 ms | 84% | noisy: the governor switched to tier 1 during the run |
| Map walking, 4x | 53.7 | 33 / 183 ms | 67% | 7.3 ms per frame (map draw 4.3 ms) |
| Menu open, 4x | 57.3 | 17 / 50 ms | 41% | 4 ms per frame |
No layout thrash: 0.1 layouts and 2 to 3 style passes per second on the map [measured].

Always running, in every mode, including menus [measured unless tagged]:
- **29 to 30 endless `requestAnimationFrame` loops**, about 20 callbacks per frame. By cost: map draw, `function tick(t) { try { step(t); }` (pad reader in the core block, 0.3 ms), `function loop() { try { step(now()); }` (`fx130pad`), `extrasTick`, `tick171b`, `tick171a`, the `hzr-runtime` pad `tick`, `tick169b`, `govTick`, `ntTick`, `poll64`, `padW` (`fx128w`), `padS` (`fx129s`), Vida `audioTick`.
- **59 live `setInterval` timers** (delays 90 ms to 5 min; 81 calls a second, about 5 ms of work per second). Costliest: a 1 s `function tick(){try{css();spine();hLv();placeToasts();hideDup(` (1.5 ms each).
- **7.5 `navigator.getGamepads()` calls per frame** plus two 90 ms pollers (`function padPoll()` in `road-js` and one more).
- 108 `MutationObserver`s created; 60 to 64 observer callbacks a second while standing still; 17 to 18 one-shot timers a second.
- The wrapper turns off all background throttling, and the page has no pause, so all of this keeps running under the Steam overlay [read].
- Source counts [measured by search]: 79 `setInterval(` sites, 100 `requestAnimationFrame(` sites, 109 `new MutationObserver(` sites.

One-off stalls [measured]:
| Action | This PC | 4x |
|---|---|---|
| Open the store the first time (`HZCasa` shop entry) | 287 to 388 ms frozen | 831 ms frozen, 1.2 s to next frames |
| Open the store again | 7.5 ms | not run |
| `openScreen(renderMenu)` | 32 ms, no stall | 61 ms, then stalls of 96 + 127 + 103 ms |
| `toWorld()` | 3 to 15 ms | 62 ms, then 96 + 205 ms |
| `talkTo(NPCS[0])` | 2 ms (835 observer callbacks, 136 ms spread out) | 127 ms, then 165 + 143 ms |

The frame governor (`emp-rt`) [read]: `const GOV={tier:0,frames:[],last:0,slow:0,good:0,cool:0};`, `function govApply(t,why){`, `function govTick(now){`, exposed as `window.HZgov={tier:()=>GOV.tier,set:t=>govApply(t,"manual")};`. Every 120 frames it steps a tier up when `avg>25||avg>base*1.3||spikes>.08`. Tier 1 adds `body.hz-lite` (all transitions, animations, shadows and filters off), tier 2 sets `HZres=.75`, tier 3 sets `HZres=.6` and `window.HZhalf` (draw every second frame). The tier is saved in `st.prog.gTier` and applied at next boot.
- **Bug [measured with `gov30.js`]: with frames delivered at a steady 30 a second, as the Deck's own 30 fps limiter does, the governor reaches tier 1 after 10 s, tier 2 after 25 s (canvas 1266x704 becomes 633x355) and tier 3 after 40 s (half rate, so 15 fps), and stores tier 3 in the save.** It reads a frame cap as a slow machine. A 40 fps cap sits exactly on the `avg>25` edge [guessed].
- `window.HZhalf` is also set by the Vida "eco" setting (`eco:()=>{c.eco=!c.eco;window.HZhalf=c.eco;`) [read]. A speed readout exists: `const HZPF={on:false,` / `function pfSet(on){` (fps, worst frame, heap, renderer, `HZgpu`) [read].

## Risks when changing this

1. The whole page is one shared scope. `save`, `actx`, `st`, `mode`, `sfx` are top-level `const`/`let`; assigning `window.save=` or `window.actx=` changes nothing for existing callers. Hook `Storage.prototype.setItem` (as `fx150head` does) or edit the definition in place. New names must be unique; parse-check before shipping.
2. Do not close and rebuild `actx`: `deck-js` keeps `sfxBus`, `musBus` and decoded buffers bound to the first context in a closure. To restart sound after a sleep, call the saved original `HZsus64.call(actx)` then `actx.resume()`, and re-run `ambient.play()`.
3. `HTMLMediaElement.prototype.play`, `AudioContext.prototype.suspend`, `Storage.prototype.getItem/setItem` and `console.error` are already patched. Wrap them, do not replace them.
4. Voices start from a `MutationObserver` that looks for `«…»` text in `#view`, and from wrapped `sayES`. Changing how lines are drawn can silence or double them.
5. The governor reacts to any change in frame pacing: a frame cap, a new per-frame loop or a pause can push it to tier 3 and it stays there through the save. Fix the governor before adding a frame limiter or pause.
6. Removing the no-throttling switches from `MAIN_JS` brings back the reason they were added (sound stopping in Game Mode). Add an explicit pause instead.
7. `split_audio()` matches the exact tag form `<script type="text/x-hz-audio" data-f="...">`; `chkappimg.py` assumes offset 944632 and the page flags `HZ45ok`..`HZ81ok`. Any change to the tag or the runtime file breaks them silently.
8. The headless tests do not look like Electron (no `app64` path, system speech voices present, no real sleep). Anything in `MAIN_JS` can only be proven on the Deck or under real Electron.
9. The builder reads `Downloads/Horizonte Sprint.html` and is triggered by a file watcher; `build_appimage.py` has three older copies beside it. Edit the live one and confirm `build.log` shows a new build.
10. A second save location (file for Steam Cloud) must stay in step with localStorage and with the `HZsave150` backup/repair logic, or the two will disagree after a restore.

## Cheapest high-impact changes

1. **Fix the governor for capped frame rates** (`emp-rt`, `function govTick(now){`): judge slowness by missed frames against the measured base interval, not by `avg>25`; clear a stored `st.prog.gTier` once on upgrade. A few lines; removes a 15 fps trap for anyone using the Deck's 30 fps limit.
2. **Harden `MAIN_JS`** (one string in `build_appimage.py`): single-instance lock; `before-quit` and a timer calling `session.defaultSession.flushStorageData()`; `powerMonitor` `suspend`/`resume` messages to the page (save on suspend; on resume kick the audio and reset governor timing); reload on `render-process-gone`; deny new windows and navigation; `webContents.insertCSS` for `*{user-select:none;-webkit-user-drag:none}` and `cursor:none` while the pad is the active input; fix zoom at 1.
3. **Stop decoding music that is not played** (`deck-js` `const wake=()=>{` and `function load(k)`): decode `town`/`battle` only when `wantTrack()` asks for them, or play them as looping audio elements. Saves up to 55 MB and 0.3 to 0.5 s of decode at each boot.
4. **Warm the store art while idle** (decode the five `shop*` pictures in `HZArteAssets` with `img.decode()` a few seconds after boot): removes the 0.3 s freeze on first store open (about 0.8 s at 4x).
5. **Duck the Vida ambience under voices** (`vida-runtime` `function syncAudio()`): lower `ambient.volume` while `performance.now() < window.HZvoiceUntil72`. The value is already published; this is a two-line change and helps every spoken line.
6. **Stop the idle save loop**: in the 5 s daily-challenge timer, call `save()` only when `c.progress` or `c.done` changed. Ends a disk write every 5 s.
7. **One pad read per frame**: the core pad loop already publishes `window.HZpadM`; point `extrasTick`, `ntTick`, `poll64`, `sndPadTick`, `padPoll` and the 90 ms pollers at it. Then gate the other endless loops on `mode` so menus and story screens idle near zero.
8. **Ship the unpacked app folder to Steam** instead of the AppImage, and bundle or remove the `audio/v170/` fallback path in `cr170a_rt`.
9. **Plain save file for Steam Cloud**: a small preload plus IPC that mirrors the `horizonteSprint1` string to `userData/save.json` on each write and restores it when localStorage is empty. Larger than the rest; do it after 2.
10. **Hide the speech fallback on the Deck**: where a line has no recording and `speechSynthesis.getVoices()` is empty, show the existing "no recording" state (`mute65`) instead of a play button that makes no sound.
