# Memorization audit: the military lens (s120)

Audited 2026-12-10 with the `military-language-ops` skill. Read-only: no game file or `tools/` file was changed.
Sources read: `tools/fx120_rt.js`, `tools/fx118_rt.js`, `tools/e108_rt.js`, `tools/br90.js`, `tools/fx93.js`, `tools/fx115.js`, and slices of `cur/emp.html` (learning-js memory model, `record`, `wound`/`heal`, `due45`, `dirDue`, section 46 Ritmo, section 47 Operaciones `locked47`/`gear47`/`aarHTML47`, section 52 `stage52`/`recallRun53`, section 73 Ronda coach, `mxLog`, mnemonic hooks, battle timers).

Evidence grades follow the skill: A = meta-analytic support, B = solid studies or official program design, C = small or mixed, D = weak or failed replication.

## Mission statement (ILR terms)

Understand Rina, Baye, Fredo, Tari and Tachi at the family table and in the street at ILR 1+ listening, and answer with stock lines at S1. That needs two things the code must do well: hold a few hundred phrases above 90% recall for weeks (spacing plus retrieval), and hear the coastal sound shapes (aspirated s, dropped d, r/l swap, velar n) in many voices.

## Bottom line

The A-grade engine is real and better than most commercial apps: FSRS-4.5 cards, retrieval with recasts and reasons, a Director that serves lines near a 70% recall sweet spot, cold later-day visits with the glosses held back, a structured After-Action Review in battles, and confusion-aware distractors. Four things water it down:

1. **Almost all retrieval is recognition.** Production (the 🎙 lines) is rare, sits at the end of cold visits only, and when it happens the self-rating is scored as FSRS "Easy", the biggest possible stability jump.
2. **About nine memory and mastery models run side by side and disagree.** Wounds heal from the old half-life while review timing reads FSRS. Repaso never sees scene lines. Two knowledge-component tags are mislabelled.
3. **Boss fights run a 20 second timer by default,** and a timeout is recorded as a memory miss. That is unrequested pressure (against the user's rule and the skill's "pressure only after accuracy") and it pollutes the memory model.
4. **The B-grade tools are stubs.** The mnemonic is a toast that says «say it 3 times». Loci has no hook: the 💭 messenger is whoever stands nearest, not someone from the place. HVPT covers 5 lexical pairs with no r/l or velar n.

## Method-by-method table

| Method (grade) | Status | Evidence from code | Verdict |
|---|---|---|---|
| Retrieval practice with feedback (A) | **Present, recognition-heavy** | Every answer flows through `record()` → `HZbr90.ans` → fx120 hook. e108 `pick108` gives a spoken recast plus `re.why`. Recuerdo (`renderRecall`) replays the NPC line and asks «¿Qué le dijiste?» with no translation, and a miss shows the recast and 💡 why. fx93 and e117 add 🎙 say-from-memory with a self-rating (`dlr117`). | Works. But nearly every item is multiple choice. Real recall (generation) only shows up in 🎙, which appears only on cold revisits (`r.cold&&dlq117(E).length`) and in fx93 lesson lines. |
| Spacing, adaptive per item (A) | **Present, split** | fx120 `review()` is correct FSRS-4.5 with default W. `recallP` returns FSRS R. `due45` and `dirDue` read `HZK120.due/dirMax/zpd`. The Director's `pickRecall` uses a Gaussian utility around the 0.45 to 0.85 target. | Strong core. Gaps: `due45`/Repaso and `backlog()` loop over `st.mem` keys only, so scene and Recuerdo cards (`b:` keys) are never in Repaso and never count in the backlog. Las Tierras runs its own FSRS (`fs73`, `Z.co.it`). |
| After-action review (A) | **Partial** | `aarHTML47` (battles): goal, result, skill chips, up to 5 misses showing what you picked, the right answer and why, then a «Siguiente» line. This is close to the Tannenbaum and Cerasoli structure. | Battles only. The e108 end screen (`render108` phase "end") shows narration, XP, wallet and bag, but none of the fumbles you made in that place. Recuerdos have no session wrap. The fx114 stopping card debriefs only the last pick. |
| HVPT, many voices (A) | **Partial** | fx115 `HZoidoC`: two-way choice «¿Oíste pa' o para?» with pairs pa'/para, vamo'/vamos, lo'/los, pelaos/pelados, cansao/cansado. Lines come from `earLines56()` over `VMAP` (existing clips), shuffled across speakers, 8 rounds, with feedback and a tip. | Right task shape (identification plus feedback). Weak on the moderators that matter: talker count isn't controlled (it takes whatever voices recorded those words), it covers 5 lexical forms only (no r/l swap, no velar n, no mid-word s aspiration as in *ehto*), it doesn't adapt, and nothing checks transfer to a new voice. Whether ElevenLabs actually aspirated the s in clips whose text says «vamos» is not verified. |
| Overlearning (B) | **Present, duplicated** | `locked47`: two more right answers on later days with recall at 0.8 or above earn «🔒 Asegurada… Overlearned». Review continues after locking because `due45` still pulls items under 0.8. | Good design. But «mastered» has five other definitions: `mx` lock-in (2 days, `MXGOAL=2`), Libreta ⭐ (`stage108`: 3 right on 2 days), stage52 «Dicha», a healed wound (old `m.h>=7`), and the album ⭐. They disagree, and none reads FSRS stability. |
| DLI sequence interpretive → interpersonal → presentational (B) | **Present** | Scenes and stories first (input), e108 action choices (interpersonal), 🎙 Dilo (presentational). Placement test removed (br90). | Works. Presentational is the thin layer (see retrieval). |
| Bridge or review ops (B) | **Present** | `bridgeRun47` «Operación Puente»: every 5 cleared rooms opens a review-only op. | Works. Bridges cover lesson items only, not scene lines. |
| Rapport/Headstart2 mission phrase packs (B) | **Partial** | The e108 places (kiosco, casa, Bazurto, Bóvedas, plaza, lancha) are survival situations with goals (`E.goal`) and a Libreta. | The places act as packs, but no pack shows a completion or «ready» state built from its own lines' memory. The album counts right picks, not current recall. |
| Keyword mnemonic (B) | **Stub** | Lessons carry 91 `mn` rule mnemonics («The boot: everyone but nosotros changes»). For slipped words, the wrapper on `wound` toasts «💡 Say "X" out loud 3 times…» once `st.seen[id].w>=2`. | No keyword links at word level, and the toast is English-only. The Director's `conf` and `kc` actions call `wound()` without any miss, so they can trigger that toast too. |
| Method of loci (B) | **Missing (accidental partial)** | `MEM112` gives place-bound greetings («¡Volviste, mi llave!»). Recuerdo text says «¿Te acuerdas de [place]?». | `chooseMessenger()` picks the NPC nearest to the player, not one tied to the line's place, so the place cue never works as a memory route. There is no «route» review. |
| Shadowing (C) | **Missing** | Only a tip card exists: «Sombra (shadowing)… say it with the speaker». | Cheap to add as an optional replay mode. |
| Stress inoculation / pressure (C) | **Present but backwards** | Boss `qtime:20+fx().time`, elite 12 s, enrage −5 s, Insomnio 12 s, «El Simulacro» 12 s. `st.timerMode` defaults to `"normal"`. A timeout calls `answer(-1)`, which goes to `record(id,false)`, which runs `memUpdate`, wound, FSRS lapse, Elo and the KC fail count. Ritmo's speed challenge, by contrast, is offered. | Pressure is on by default and isn't gated on accuracy. Running out of time is scored as forgetting. This breaks the «no default timers» rule and the skill's pressure rule, and it corrupts the scheduler. |
| Kim's game (D) | Missing | Hallazgos (`FIND112`) is a find-it side activity, not a what's-missing drill. | Fine. Low value, don't prioritize. |
| Context-dependent memory (D) | Not relied on | n/a | Correct. |

## Conflicts and duplication

**Memory models running at once.** Each line below is an independent store that gets updated on answers:
1. `st.mem` half-life (`memUpdate`, still called first in the wrapped `record`)
2. `st.fs120` FSRS-4.5 (fx120) for `m:` and `b:` keys
3. `Z.co.it` FSRS (section 73, Las Tierras voice lines, its own W73 copy)
4. `st.e108.w[k].h` per-word half-life (`sig108`: good doubles h, fumble halves it, slow ×0.8)
5. `CZ.w` word stages (`stage52`)
6. `st.w` Leitner wounds (`wound`/`heal`, with `heal` redefined to read the old `m.h>=7`)
7. `O47.lk` locks
8. `st.mx` lock-in ring
9. `st.hist` last-3 readiness

On top of these, ability models run in parallel: br90 θ, fx120 per-skill θ, elo73, and LM46.

Concrete disagreements:
- **Wounds heal from the wrong model.** `heal()` uses old `m.h>=7`, while `due45` and `dirDue` schedule from FSRS R. An item can be «healed» while FSRS says it is due, or the reverse.
- **Repaso never sees scene lines.** `due45`, `quickReview` and `backlog()` iterate `st.mem`. Scene and Recuerdo cards exist only in `fs120`, so the main review and the Director's backlog knob are blind to them. Only the 💭 Recuerdo stream reviews them.
- **One card for two skills.** e108 picks, Recuerdos and 🎙 lines share one card (`keyOf` maps all three to `b:key:i`). Recognizing a line and saying it from memory are separate skills (FSI/DLI rate them separately), but here a recognition success pushes the production review out.
- **Self-rating scored as Easy.** fx120 maps `kind==="prod"` and a ✅ self-rating to FSRS grade 4 (Easy, with the ×2.87 easy bonus `W[16]`). A self-report should be grade 3 (Good) at most.
- **Mislabelled knowledge-component tags (tested with node).** In `KC` in fx120:
  - `pasado`: `/\b\w+(é|…|ó|í…)\b/` never matches accented preterites, because `\w` and `\b` are ASCII. «hablé», «comió» and «fueron» are all missed. Present-tense «vamos» and «estamos» do match.
  - `preguntas`: matches the plain «que» in «creo que sí» and «dijo que viene».

  The Director's `kc` repair action therefore chases noise.
- **Director wounds without a miss.** Its `conf` and `kc` actions call `wound()`. That lowers the Leitner box without a miss and can fire the «say it 3 times» toast.
- **Losses after a miss.** `mxLog`: a miss clears today's day and keeps at most one earlier day, and the lock flips off. `locked47`: a miss takes one off the lock count. Both are small «worse outcome after a miss» effects on progress the player can see.
- **Rule conflicts to verify** (probably hidden by later UI passes; check that they are not reachable):
  - `gear47` is a 3-slot phrase loadout, which conflicts with «no card/loadout systems».
  - `recallRun53` «¿Te acuerdas?» uses English answer options, which conflicts with «quiz options Spanish-only».

## Ranked fixes (retention gain × fun)

### 1. Dilo primero: say it before you pick (A, low cost, no new audio)
Generation before recognition turns most of the game's retrieval into recall without typing or a mic.
- **Recuerdo.** In `fx118_rt.js` `renderRecall`, when `R.phase==="q"`, show the NPC line and one button, «🗣️ Ya lo dije · Muéstrame», before the options. Clicking it reveals the options. Then add one self-rating row («✅ Lo dije / 🟡 Casi / 💭 No salió») after the pick.
- **e108 cold visits.** Do the same in `render108` when `r.cold`: hold the options until the player taps.
- **Opt-out.** Keep it as a toggle in options (default on for cold lines only), so nothing is forced.
- **Separate production cards.** In `fx120_rt.js` `keyOf`, map `e117:` and any self-rated say step to `b:key:i:say`, a separate card from recognition.
- **Grade fix.** Change the grade map to `prod ok → 3`, `Casi → 2`, `No salió → 1`. Never use 4 for self-report.

Fun: it is the «I actually knew it» moment, and the existing 🔥 Reto peak phase can require it.

### 2. One memory truth (A engine correctness, medium cost)
Make `fs120` the only scheduler, and make every other model read from it.
- **Wounds.** Redefine `heal()` (learning-js section 1) to heal when `HZfsrs120.card(id).S >= 7`.
- **Repaso.** Make `due45` and `backlog()` iterate `Object.keys(st.fs120)`, so scene lines enter Repaso. Map `b:` keys to a replay of the beat through a small adapter that builds a `makeQ`-like question from `HZd108().enc[key].beats[i]`.
- **Locks.** Set `locked47`, the `mx` lock and Libreta ⭐ all to one rule: `S >= 21` days and at least 2 cold successes. Show one name: «🔒 Asegurada». Drop the miss decrements, since FSRS already handles lapses.
- **Word weave.** Retire the separate half-life in `sig108` (e108). Keep `o.u` and `o.g` for the weave, and derive the decay from the mean FSRS R of the beats that contain the word.
- **Director wounds.** In fx118, replace the `wound()` calls in `ACTS.conf` and `ACTS.kc` with a non-wound «bring forward» flag (for example `st.fwd120[id]=today()`, read by `due45`).
- **KC regexes.** Make them Unicode-aware with `/u` and explicit letter classes:
  - `pasado` becomes `(?<![\p{L}])\p{L}+(é|aste|ó|aron|iste|ió|ieron)(?![\p{L}])` plus an irregular list (fue, fueron, dijo, hizo, tuvo, estuvo, vino, fui). Drop `amos`/`imos`, which are ambiguous.
  - `preguntas` should require `¿` or the accented interrogatives only.

### 3. Informe del lugar: AAR after every place and every Recuerdo run (A, low cost, no new audio)
- **Track picks.** In `e108_rt.js` `pick108`, push `{i, pick:k, ok, re}` into `R108.log`.
- **Show the Informe.** In the `phase==="end"` branch, render a compact Informe before the rewards:
  - Objetivo: `E.goal`.
  - Resultado: X of N on the first try.
  - Por qué: each fumbled beat's line, your pick crossed out, the right line, `re.why`, and a 🔊 button on the recast clip that already exists.
  - Siguiente: «vuelven en tu próxima visita, sin traducción».
- **Recuerdos.** Show the same block after 3 Recuerdos in a day (fx118 `pickRC`, when `d.rc` reaches the mission count).

The AAR evidence (d ≈ 0.67 to 0.79) is strongest when the review shows the player's own objective misses, which is exactly this data.

### 4. Timers off by default, Simulacro as an opt-in drill (rule fix, plus C-grade pressure done right)
- **Default off.** Change the default `st.timerMode` to `"off"` (the line `if(!st.timerMode)st.timerMode="normal"`). Migrate old saves once.
- **Timeouts aren't misses.** In `answer(-1)` from a timeout, call a `recordSlow` path: no `record(id,false)` and no FSRS lapse. Log it as slow and move the question to the back of the queue.
- **Simulacro.** Offer «⏱️ Simulacro» only for items with FSRS R ≥ 0.9 or 🔒 Asegurada, with graduated levels: 20 s, then 12 s, then 12 s with a market noise layer. The fixed XP reward stays. The bosses Insomnio and Elite keep their timer only inside Simulacro.

### 5. Real HVPT: Oído costeño II (A, needs new ElevenLabs lines)
- **More contrasts.** Extend `EARP56` (fx115) with:
  - r/l at the end of a syllable (*polque/porque*, *Caltagena/Cartagena*, *amol/amor*)
  - velar final n (*pan, ven, también* vs. a plain n)
  - s aspirated mid-word (*ehto/esto*, *mihmo/mismo*)
  - the d dropped from *-ado* and *-ada* across more verbs
- **Voices and adaptivity.** Require at least 4 distinct voices per contrast and hold one voice out as a transfer test. Make it adaptive: serve the contrast with the lowest accuracy in `I56.ear`.
- **Perk.** Passing 80% on the held-out voice unlocks a visible perk: «👂 Oído de la costa», where lines with that sound play in the faster variant in scenes.
- **New voiced lines (paid).** About 6 contrasts × 2 forms × 4 voices × 3 carrier phrases ≈ 144 short clips, using eleven_v4 and the cast voices plus 2 to 3 new Costeño voices. Check each clip by ear (or with `creative_transcribe_audio`) to confirm that the aspiration or swap is actually audible.

### 6. Clave: picture keywords for leech items (B, low cost, art only)
- **Trigger.** Replace the «say it 3 times» `wound` wrapper with: when an FSRS card has `l>=3` lapses, offer «🔑 Clave».
- **Choose, don't type.** Show 2 to 3 sound-alike keyword picture cards (reuse the `pics75`/`pics76` sprite sheets), each with a one-line Spanish-first link, and the player picks one. Choosing is the generation step, with no typing.
- **Reuse.** Show the chosen Clave the next time that item fails, and in the Informe.
- **Content.** Author keywords for about 40 non-cognate core words (vaina, pelao, mondá, bacano, cachaco, tinto, chévere, mijo, ahorita, regalar, «me regala», and so on). No new audio.

### 7. Ruta de recuerdos: loci built on the map (B, low to medium cost)
- **Place-bound messenger.** In fx118 `chooseMessenger()`, prefer an NPC standing within about 6 tiles of the building of the line's place (`ORD112` maps keys to building ids). The 💭 then sits at the place where the line was learned. Draw the place's name in the Recuerdo header.
- **Optional route.** Add an optional «🗺️ Ruta de recuerdos» in the 🧭 panel. It sets a nav route kiosco → Bazurto → Bóvedas → plaza → muelle, and at each door 1 to 2 due `b:` lines play as Recuerdos. Walking the route is the review.

Fun: it turns review into a walk through Cartagena, with no new screens.

### Also worth doing (smaller)
- **Repite (shadowing, C).** After a beat's recast plays, show a 🔁 «Repite con ella» button that replays the clip twice with a gap for the player's voice. No grading, no mic.
- **Pack readiness (Rapport, B).** On each place row in the album, show «Listo» when every line in that place has R ≥ 0.9 (from fs120), not when it has been picked right once.
- **Messenger and missions.** Keep the 70% Recuerdo target. Soften the pace bark «Un recuerdo más y te pones al día», which reads as catch-up pressure, to a neutral progress line.

## How to verify each fix

| Fix | Measure |
|---|---|
| 1 Dilo primero | Next-day recall on Recuerdo lines that had the say step vs. lines without it (FSRS R at review, first-pick accuracy) |
| 2 One truth | Unit-check that `heal`, `locked47`, `mx` and Libreta agree for 50 random cards. Repaso contains `b:` keys. KC regex tests (hablé, comió, fueron → pasado; «creo que sí» → not preguntas) |
| 3 Informe | Share of Informe misses answered right on the next visit (target above 70%) |
| 4 Timers | No `record(...,false)` on a timeout. Simulacro only offers items with R ≥ 0.9 |
| 5 HVPT | ID accuracy on the held-out voice, before and after 4 sessions |
| 6 Clave | Lapse rate on leech items after a Clave is chosen vs. before |
| 7 Ruta | Recall on lines served at their place vs. elsewhere (if there's no difference, keep it for fun only; the loci evidence is about deliberate imagery training) |

## New voiced lines needed
- Fix 5 only: about 144 short clips (6 contrasts × 2 forms × 4 voices × 3 carriers). Paid ElevenLabs generation, eleven_v4, and each clip needs a listening check.
- Fixes 1, 2, 3, 4, 6, 7 and Repite reuse existing clips.

## Honest limits
Military methods make each minute count; they don't remove the hours. FSI puts Spanish at about 600 to 1,100 class hours for professional level. The fixes above sharpen retention per minute. They do not shorten the road to ILR 2.
