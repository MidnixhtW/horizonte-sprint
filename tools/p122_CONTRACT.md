# Método Parche (s122) module contract

Every Método Parche mechanic is ONE self-contained runtime file `tools/p122_<id>.js`. The core build step (`tools/fx122.js`, written by the lead) injects all of them into `cur/emp.html` as `<script>` blocks at the end of `<body>`, AFTER fx121. So at load time all of these globals already exist.

## Never do
- Don't edit any file except your own `tools/p122_<id>.js` (and an optional `tools/p122_<id>_test.js` node test).
- Don't open the game in a browser (another agent owns it). Test with node only: `node -e "new Function(require('fs').readFileSync('tools/p122_<id>.js','utf8'))"` must parse. Pure logic can be unit-tested in node by stubbing globals.
- Never Read `cur/emp.html` whole: it is about 127 MB of embedded audio. Use Grep or node one-liners that print a slice around `indexOf`.
- No typing input, no word tiles, no microphone or speech recognition, never `speechSynthesis` or device TTS, no default timers, no worse outcome for a miss (a miss gets the right line plus a reason and the same progress), no loss-framed streaks.
- Answer options are Spanish-only (English may appear AFTER a pick, or as a small sub-line under Spanish narration).
- Don't use the word "ILR" anywhere; levels are now Parche ranks (see below).

## Globals you can use (all exist at load)
- `st` (save object), `save()`, `today()` → "YYYY-MM-DD", `esc(text)`, `toast(text)`, `confetti()`, `gainXP(n)`, `sfx.ok(1)` / `sfx.tap()` / `sfx.rank()`.
- Screens: `openScreen(renderFn)` (renderFn writes `view.innerHTML`), `view` (the screen element), `toWorld()`, `mode` ("world" | "screen").
- Audio: `window.HZplaySeq([line, line2])` plays RECORDED clips only. A line can be played only if `VMAP[line]` exists (`VMAP` is a global object whose keys are exact Spanish line texts). Always check `VMAP[t]` before offering a line.
- Content:
  - `window.HZd108()` → `{words:{es:[en,prior]}, enc:{key:{title,goal,beats:[{who,say,nar,w:[words],ch:[{say|act,ic,en,ok,re:{who,say,nar,why}}]}]}}}`: the action-encounter scenes (kiosco, casa, bendicion, bazurto, bovedas, plaza, lancha, regalo), all voiced.
  - `window.HZs108()` → scene save (`.done[key]=date`, `.used`, `.ud`, `.w`).
  - `window.HZch108(choice)` → HTML for a choice.
  - `ITEMS` / `IBY[id]` lesson items `{id,q,a,wrong,kind,ch}`.
  - `vizFind58(text)` → picture hint card or null.
- Memory and learner model:
  - `window.HZfsrs120`: `.card(key)`, `.Rnow(key)`, `.grade(key, g)` (g = 1 Again, 2 Hard, 3 Good).
  - `HZskills120()` → `[{k:"escuchar"|"leer"|"usar"|"decir",th,se,n}]`.
  - `HZkc120()`, `HZtags120(id)`.
  - `HZprd(key, p)` → bool (bad-luck-protected chance); `openCare()` → care package `{t, rare}`.
- Director: `window.HZdirector118()`, `window.HZbrain120()`, `window.HZK120` knobs.

## How to report learning (required)
1. Every graded answer: `HZbr90.ans(id, L, ok, kind, nOptions)` where
   - `id` is prefixed by module (`hk:`, `dj:`, `dt:`, `bc:`, `sr:`) followed by a stable item id;
   - `L` is 1–5 difficulty band;
   - `kind` is `"cold"` (from memory, nothing shown), `"audio"` (heard, no text), `"prod"` (said aloud from memory, self-rated), `"recent"` (shown or glossed in the last few minutes), or `"help"`.
   This one call feeds FSRS, skills, tags and the event bus.
2. Pillar evidence for the Fluidez Parche score: `HZbus.emit("p122", {mod:"<id>", pillar, ok, ms, chunk, dialect, said})` where
   - `pillar` ∈ `"oido"|"reflejo"|"flujo"|"ritmo"|"calle"`;
   - `ms` is response time in ms or null;
   - `chunk` is the Spanish phrase or null;
   - `dialect` ∈ `"costeno"|"bogota"|"paisa"|null`;
   - `said` is true when spoken aloud and self-rated.
3. Bosses only: `HZbus.emit("p122boss", {rank, won})`.

## Registering your module (required)
```js
window.HZparcheMods = window.HZparcheMods || [];
HZparcheMods.push({ id:"<id>", icon:"🔓", es:"Nombre en español", en:"English sub-line", rank:0,
  available:()=>true, badge:()=>"" /* short status like "3 nuevos" */, open:()=>openScreen(myRender) });
```
The hub (built by the lead) lists modules, and El Director may call `open()`. Keep your state in `st.p122 = st.p122 || {}; st.p122.<id> = …` and call `save()` after changes.

## UI conventions (match the game)
- Screen markup: `<div class="stack e108"> <div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Title</h1><button class="btn sm" id="…">◀ Volver</button></div> <div class="win stack">…</div></div>`.
- Choices: `<div class="opts"><button class="opt" data-…><span class="k">A</span><span class="c108">…</span></button></div>`.
- Primary button: `btn gold wide`. Labels: `lbl`. Muted: `small muted`. Add `hz-nogl` on containers with English so the auto-gloss layer leaves them alone.
- Controller and keyboard: focus the first actionable button after render; support keys a/b/c/d for options and Enter on the focused button; Escape or the ◀ button returns (`toWorld()` or the hub).
- Text must be readable at 1280×800 (≥ 14 px body). Spanish first, a small English line under it.

## Parche ranks (for the `rank` field and boss gating)
| # | Rank | FP band |
|---|---|---|
| 0 | Turista | 0–49 |
| 1 | Recién llegado | 50–199 (s126: 50 FP, 5 memory answers any day, boss same day OK) |
| 2 | Mochilero | 200–299 |
| 3 | Mi llave | 300–449 |
| 4 | De la casa | 450–599 |
| 5 | Costeño adoptivo | 600–749 |
| 6 | Mamador de gallo | 750–899 |
| 7 | Hijo de La Heroica | 900–1000 |

Content levels L1–L5 map to Recién llegado (L1), Mi llave (L2), Costeño adoptivo (L3), Mamador de gallo (L4) and Hijo de La Heroica (L5): the same names fx122 writes over the old level labels. (The pillar key stays `flujo`; its on-screen name is «Soltura».)

## Return to the lead
- A summary under 300 words: what the module does and how it plays;
- the globals you relied on, and any you could not find;
- a test hook (e.g. `window.HZp122_<id>_test`);
- known gaps, such as content that would need new paid voice clips.
