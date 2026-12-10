## Dre's autonomous playthrough S1: s122 «El Método Parche» (2026-12-10)

Scope was cut by the user mid-run (credits): about 20 minutes on the new s122 parts only (🎖 hub, rank and FP, Hackeo, Detective, Sin red boss 1, the HUD label), one fix-and-rebuild loop, easy advisor text fixes. The older game was not replayed.

**One-line take:** the Detective is the best thing in this build. But the rank ladder was literally unclimbable: every boss had zero turns, because three modules look for a `VMAP` global that only exists inside the game's private scope.

**Scorecard (before → after the fix loop):**

| Axis | Before | After | Why |
|---|---|---|---|
| Fun | 3 | 3 | Detective #01 is a real "aha"; Hackeo is the -ción trick six times in a row (dominant strategy in one round). Bosses now load, but I didn't fight one to the end (no audio in this test rig). |
| Clarity | 3 | 4 | The hub tip no longer sends a Turista to a locked boss; the boss list is readable. Two different "Rango"s still share the HUD (see below). |
| School-feel (5 = none) | 4 | 4 | No grades, misses cost nothing. Hackeo's "Ya puedes leer ~1,200 palabras" after six picks is hype, not homework. |
| Learning yield | 3 | 3 | Two patterns understood (-ción, ¿Me + verb…?), nothing past stage 3. One session can't show retention. |
| Progress visibility | 3 | 3 | FP and pillars are clear and well laid out, but "owned from memory" counts things I saw a minute earlier (see Tester). |
| Deck feel | 3 | 3 | The hub is 2065 px tall at 1280x800 (three screens of scroll); the Enter press right after a pick gets eaten. |
| UX quality | 3 | 4 | Gloss artifact and squashed boss rows fixed; «HACK EXITOSO» label still near-invisible. |
| Code health | 2 | 3 | Three modules depended on a global that isn't there, and the node tests hid it by defining it. Fixed with one fallback each; the test gap is still open. |

**Side-quest progress:** honest S1. I can turn an English "-tion" word into Spanish "-ción" and I get that «¿Me regala…?» is how you ask for stuff. That's it. Both were straight after the game showed me, so they're stage 3, not "mine" yet.
**Exposure / Retention / Application:** 4 → 17 · 3 → 3 · 0 → 0.
**Rank and Brújula:** the game shows 🎖 Turista, 0 → 17 FP (Oído 4, Reflejo 9, Soltura 0, Ritmo 2, Calle 2). Brújula: Nivel 1A → 1B, θ −1.50 → 0.26, internal ILR-like 0 → 0+, FI 0 → 17. They agree on the band. The pillar "owned" counts run ahead: 10 owned vs 0 cold answers in my log.

**Session log:**
- 0:00 [UX] Fresh save. HUD reads «🎖 TuristaTourist»: the auto-gloss layer glued the English straight onto the rank. Confirmed the known issue.
- 0:02 [Player] 🎖 hub: clean bars and readable pillars. «Soltura (Flow)» landed, and nobody giggles about «Flujo» any more.
- 0:03 [Tester] The "💡 Para subir Oído" tip sends a 0-FP Turista to Sin red, where all seven bosses are locked. Dead end on the first click.
- 0:04 [UX] Boss list: each English sub-line is squashed into a one-word-wide column, because `<br>` sits inside the flex `.c108`.
- 0:05 [Player] Hackeo set 1: «celebration → celebración» with the rule shown first. Fun once. By round 5 I'm just picking whichever option ends in «-ción».
- 0:07 [Learner] The "Oído hacker" round is meant to be by ear, but only one option ends in -ción, so I solved it by reading.
- 0:08 [Tester] Pressing A right after a pick does nothing; it only works about 1 s later, when focus reaches Siguiente. An eaten input.
- 0:10 [Player] Detective case #01: three voiced clues with «¿me trae / me vende / me da?» highlighted, then «Tengo una teoría» → order a tinto. This is Baldur's-Gate-tier "figure it out" and the best ten seconds of the session.
- 0:12 [Tester] HZboss122(1): «No hay líneas grabadas para este jefe todavía.» Every boss builds 0 turns, so no rank-up past Turista is possible.
- 0:13 [Code] Cause: `p122_boss.js` VM() reads `VMAP`/`window.VMAP`; the page only exposes `window.HZvm88` (rc88). `p122_dub.js` and `p122_sketch.js` have the same bug. With the fallback, bosses build 6/6/7/7/7/8/8 turns.
- 0:14 [UX] Toast «¡Rango 2! … RARE DROP» from the old player-rank system lands next to the new Parche "rango". Two rank systems, one word.
- 0:16 [Code] 30-day FP sim (below).

**Tester lens / bugs:**
1. **must-fix (fixed) Bosses empty, rank ladder dead.** Steps: fresh save → 🎖 → Sin red → any boss → ¡A pelear! Result: "No hay líneas grabadas". Expected: 6–8 turns. Cause: `VMAP` isn't a page global. Test: `p122_boss_test.js` defined `VMAP` on globalThis, which hid this; it now exposes only `HZvm88`, like the page.
2. **must-fix (fixed) Doblaje/Boceto audio** silently off for the same reason (`djHas`, `vmapLine`, `playLine`).
3. **should-fix (fixed) HUD «TuristaTourist».** `#hLv` wasn't `hz-nogl`.
4. **should-fix (fixed) Suggestion points at a locked boss.**
5. **should-fix (lead fixed onP after my build; not re-tested by me) Reflejo/Oído inflation.** `fx122_rt.js:onAns` treats an id never seen before (`age()` = 1e12) as "from memory", so the first-ever pick of a cognate becomes "owned". Pillar FP moves on recent answers. Suggested fix: need `age(id)` to be known and over 20 min (first exposure doesn't count), or have Hackeo send `kind:"recent"` for rounds within a set that opened with a demo.
6. **nit (open) Enter eaten after a pick** in Hackeo (the focus move is delayed).
7. **nit (open) Two "Rango"s:** the old player rank («Rango 0», «¡Rango 2! RARE DROP») and the Parche rank. Rename the old one «Nivel de jugador» or similar.
8. **nit (open) Doblaje shows as disabled on a fresh save with no reason given** (it needs a finished place). Add a badge like «Juega un lugar primero».

**UX lens:** hub smallest text 12 px (5 nodes), most muted text 13 px. That passes the floor, but the muted grey on brown is low contrast. «HACK EXITOSO» is close to invisible (fails 4.5:1 by eye; not measured). The hub at 2065 px tall means the ranks and the 30-day arc sit three screens down; collapse them into `<details>` like the 30 days. Controller: the hub, Hackeo and Detective all focus a button on open; keys a–d work.

**Code lens:** `p122_boss.js/p122_dub.js/p122_sketch.js` relied on an assumed global (fixed with an `HZvm88` fallback; better: one shared `HZhasClip(t)` in the core, Extract Function). `p122_CONTRACT.md` said VMAP is a global and listed old rank names (Parcero, Hijo de la tierra); both corrected in the doc. Riskiest step: fx122's regex rewrite of every «ILR n» in the 127 MB file. It works (ILR labels: 0), but it also renamed a world sign to «Recien llegado» (the pixel font drops the accent). Overall: the modules are well isolated and tested, but the tests mock the one thing that was wrong.

**FP tuning (30-day sim, `fx122_rt.js` formula, per-day new owned items; Reflejo also gets FSRS cards with S ≥ 7 from day 10):**

| Profile (owned/day: oído, reflejo, soltura, ritmo, calle, cards) | Day 7 | Day 14 | Day 30 |
|---|---|---|---|
| light (3,4,1,2,3,3) | 157 | 297 | 533 (De la casa) |
| mid (5,6,2,3,4,4) | 241 | 431 | 696 (Costeño adoptivo) |
| heavy (8,9,3,5,6,6) | 353 | 588 | 833 (Mamador de gallo) |

Measured: 10 owned items in about 10 minutes with two modules, so a 20-minute day sits near "mid". The K constants put typical daily play at Costeño adoptivo by day 30, so **left unchanged**. Caveat: if bug 5 is fixed (first exposure stops counting), real rates drop toward "light"; then lower Reflejo K 150 → 120 and Oído K 120 → 100 to keep ~600.

**Top 5 fixes, ranked:** (1) bosses load (done); (2) stop first-exposure "owned" credit (bug 5); (3) vary Hackeo distractors and mix the exploits inside a set, so the dominant pick disappears; (4) collapse the hub's lower half; (5) rename the old "Rango".

**Fixes I made:**
| # | File | What changed | Why (axis, finding) | Evidence (before → after) |
|---|---|---|---|---|
| 1 | tools/p122_boss.js | `VM()` falls back to `window.HZvm88` | Fun/Code, bug 1 | rebuilt page: build(r) per boss 0/0/0/0/0/0/0 → 6/6/7/7/7/8/8; boss 1 fight opens on «El mesero», «Texto oculto», ▶ otra vez / 👁 Ver opciones |
| 2 | tools/p122_dub.js | `djHas` via `djVM()` with the `HZvm88` fallback | Code, bug 2 | node test passes; on a fresh save Doblaje stays locked until a place is done (by design) |
| 3 | tools/p122_sketch.js | `vmapLine`/`playLine` via `skVM()` | Code, bug 2 | node test passes |
| 4 | tools/p122_boss.js | `.c108` in the boss rows gets `display:block` | UX, squashed sub-lines | one-word English column → `.c108` block layout in the rebuilt page |
| 5 | tools/fx122_rt.js | `#hLv` gets `hz-nogl`; its title shows the English | UX, «TuristaTourist» | rebuilt page: `#hLv` text «🎖 Turista», title «Tourist · 0 FP · Fluidez Parche» |
| 6 | tools/fx122_rt.js | `suggest()` skips the boss module unless a boss is ready | Clarity, dead-end tip | rebuilt page, 0 FP: «💡 Para subir Oído: 🔓 Hackeo de cognados» (was «🎧 Sin red») |
| 7 | tools/fx118_rt.js | Recuerdo: «¿Te acuerdas **del** kiosco de arepas? **El** vendedor de la playa te dijo…» (place table + article helper) | advisor #2 | text only |
| 8 | tools/fx118_rt.js | «70% de chance» → «70% de probabilidad»; «punto dulce» → «punto justo» (×2); «vamos suave» → «que no hay afán»; «Poquito a poquito se llega lejos» → «Poco a poco se va lejos» | advisor #5, #24, #25, #26 | text only (barks aren't voiced) |
| 9 | tools/e108.json + tools/fx110_data.js | «Estoy caliente» why-note now says what it really means (fx110_data overrides e108.json, so both changed) | advisor #1 | text only |
| 10 | tools/e108.json | mochila gloss "bag" → "woven shoulder bag" | advisor #27 | text only |
| 12 | tools/p122_boss_test.js | test hands the module `window.HZvm88` instead of a global `VMAP` (lead's request) | Code, test hid bug 1 | passes on the rebuilt file («all checks passed») |
| 11 | tools/p122_CONTRACT.md | rank table: Mi llave, Hijo de La Heroica; flujo key shows as «Soltura» | Code, stale doc | — |

**Still below par:** Fun 3 (Hackeo repetition; bosses unplayed to the end in this rig), Learning yield 3 (one session; no production available on a fresh save), Deck feel 3 (hub length, eaten Enter), Progress visibility 3 (bug 5). The user limited the run to one loop; these need design calls or more play.

**Needs your call or paid voice:**
- Bug 5: the lead changed `fx122_rt.js` onP (module events need the chunk to have been seen 20+ min earlier). `onAns` (graded answers with a never-seen id) still counts first sight as memory; and if the FP pace drops toward the "light" profile, re-tune K (see FP tuning).
- Advisor re-record items, unchanged: #3 lancha price (80 mil → ~150 mil + muelle tax; lancheró, lancha), #4 «Traje arepas de huevo para todos» (Rina's casa line, player voice), #9 artesana opener history lesson → «¡A la orden, mi amor! ¿Qué está buscando?», #10 «de vuelta» → «su devuelta» (kiosco vendor), #11 Bazurto vendor «no tengo devuelta pa' eso, ¿no tiene sencillo?», #12 «¿En cuánto me los deja…?», #14 «Está tejida a mano», #15 «¿En qué le puedo colaborar?», #17 blessing «Cristo Dios nuestro…» (your call, it's your prayer), #19 «¡Ay, mi amor, volvió!» (MEM112), #20 «¡Ay, usted por aquí otra vez!».
- Not folded (not "easy text" or a taste call): #4 goal text, #13 tourist-price nar, #16 walk distance, #18 «Un regalo de la casa» goal, #21–23 fact cards, #28 «fuego» → oil, #29 «¡Qué nota!» swap, «Fluidez Parche» → «Fluidez costeña» (#8), and Detective's «Truco costeño» label on «¿Me regala…?» (it's national Colombian).

**Changed files:** tools/p122_boss.js, tools/p122_boss_test.js, tools/p122_dub.js, tools/p122_sketch.js, tools/fx122_rt.js, tools/fx118_rt.js, tools/e108.json, tools/fx110_data.js, tools/p122_CONTRACT.md; skill file learning-record.md. Build log: out/build_dre.log (BUILT · runtime parses OK · ILR labels: 0). Save: the backup (2 keys, a fresh save) was restored exactly; preview server stopped.
