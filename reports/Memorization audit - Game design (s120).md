# Memorization audit: game design lens (s120)

Written 2026-12-10. This is a read-only audit: no game file or `tools/` file was changed.

**Lenses used**
- `game-design` skill: principles, learning-games and review checklist (Meier decisions, Koster, SDT, Habgood & Ainsworth intrinsic integration, Dunlosky retrieval and spacing, ethics).
- `game-eras-craft` fun-and-depth: goals at several time scales, knowledge that reopens the world, rewards, and pull versus compulsion.

**Evidence**
- Code: `tools/e108_rt.js` and `tools/e108.json`, `tools/fx118_rt.js`, `tools/fx119.js`, `tools/fx120_rt.js` and `tools/fx116_rt.js`.
- `cur/emp.html`, searched through a copy with the base64 stripped. It covers stage52, recallRun53, locked47 and gear47, the shop, care packages and the PRD.
- Reports: *Dre playtest S7*, *Horizonte craft review S7* and *Horizonte algorithm upgrade (s120)*.

**Grades:** [A] means measured in code or a playtest. [B] means inferred from code. [C] means a design judgment.

---

## Verdict

The memory science underneath the game is now excellent: FSRS-4.5, per-skill Elo, PFA tags, confusion logs and a utility-AI Director.

The problem is the choices on top of it. Most of them can be won without remembering anything:
- **Echo matching:** the key word sits in the narration or the NPC line, so you pick the option that contains it.
- **Social elimination:** you skip the rude or passive option, and a polite gesture is usually also correct.

So the smart scheduler is being fed mostly recognition-by-echo, and it rewards that as if it were recall.

On top of that sit about 15 progress readouts. Several of them use the same icon to mean different things.

The fix is not more systems. It is three things:
1. Make the in-scene choice echo-proof.
2. Make a correct cold recall *open something in the world*.
3. Fold the meters into one word ladder.

---

## 1. Current memorization loop map

| # | Touchpoint | Where | What the player does | Recall type | Feeds |
|---|---|---|---|---|---|
| 1 | Encounter beats (kiosco, casa, Bazurto, Bóvedas, plaza, lancha, regalo) | `e108_rt.js` `render108`/`pick108`, `e108.json` | Reads woven narration, hears the NPC line, picks 1 of 3 (spoken line or Spanish action) | Recognition, usually right after a gloss | `sig108` half-life, `e.used` (Libreta ✋), `catch52`, `HZbr90.ans` (as "recent" or "cold") → FSRS/Elo/KC |
| 2 | Cold visit (later day) | `open108` `r.cold`, `F108` `old117` | The same beats; old words show as a tappable Spanish word with no gloss | Recognition, unglossed | `kind117="cold"` → coach weight 1 |
| 3 | 🎙 Dilo de memoria (on a cold visit) | `dl117`/`dlr117` | Hears the NPC, says the answer aloud, reveals it, rates himself ✅/🟡/💭 | **Production** (self-rated) | `HZbr90.ans(...,"prod")` → FSRS grade 4 on ✅; 🟡 is not logged |
| 4 | 💭 Recuerdo / 🔥 Reto | `fx118_rt.js` `openRecall`/`pickRC` | An NPC with 💭 replays a line from a finished place; you choose what you answered from the same 3 options | Recognition from memory (cross-context) | stamps, album, `HZbr90.ans`, +5 XP, pacing phase |
| 5 | ☕ ¿Te acuerdas? | `recallRun53` | Hears a voice from an earlier day and picks the English gist from 4 | Listening comprehension | `catch52` (Cazapalabras ✋) |
| 6 | Power Drill | Drill Hall, `drill47` | 15 questions, "choices hidden until you call it" | **Recall-first** (best design in the game) | FSRS, Asegurada, gear47 |
| 7 | Ronda / Las Tierras fights / capture | `startRonda73`, `tz-fight` | Fight questions chosen by coach θ | Recognition (some audio) | coach θ, Elo, care packages (every 25 right) |
| 8 | Oído costeño | `VL47` | Many-voice listening: hear and pick | Listening recognition | coach |
| 9 | Review queues | `due45`, `dirDue`, Director knobs | Weak items come back in drills and the direction queue | Spaced | FSRS R |
| 10 | Toys | `fx116_rt.js` | Football, pigeons, dance, drums, postcards | **None** (no Spanish) | none |

### Progress readouts a player can meet

Measured from the code and the S7 HUD [A]:
1. Libreta 🌱🔎✋⭐
2. Cazapalabras 👁🔎✋🗣️
3. 🔒 Asegurada
4. 🛡️ Equipo durability
5. 📒 Album 💭/⭐ per place
6. Sellos de recuerdo
7. Brújula Nivel 1A to 10G, plus θ, ILR and FI
8. La escalera
9. Director pace ("meta de hoy Nivel 1C")
10. 30-day dots
11. 5-of-7 week
12. Missions 0/4
13. Hoy card «0/58 pasos»
14. Elo skill bars ± uncertainty
15. KC chips with %

That is before XP, Rango, cash, pesos, Confianza, Finds and Postales are counted.

---

## 2. Fun or busywork: every touchpoint judged as a mechanic

A decision is interesting when:
- the options have real tradeoffs,
- the player has enough information to reason,
- the outcome matters (Meier).

For a learning game, the extra test is this: is the *Spanish* the thing being decided (Habgood & Ainsworth)?

### Works: keep these

1. **Encounters as actions with consequences** [A]. Ordering arepas, haggling «doce mil los cinco» and buying the mochila make the Spanish the verb, not a quiz bolted on.
   - Dre's most-retold moments are all language moments: haggling, «¿La playa? No, usted busca la plaza».
   - This is intrinsic integration done right.
2. **Near-miss distractors with a spoken recast and a 💡 joke, and the same outcome as a right pick** [A].
   - Playa/plaza, derecho/derecha, limones/limonada, caliente/tengo calor and tres/dos are a real test of the meaning difference.
   - A miss teaches, never punishes.
   - Dre read the 💡 lines "as an NPC teasing you".
   - This is the best feedback design in the game.
3. **Cross-system memory lines** [A]. The vendor asks whether the señora liked the mangos. Here the world remembers *you*: relatedness, plus a natural re-exposure of the words in a new context.
4. **Power Drill's "choices hidden until you call it"** [B]. This is a true recall-first pause, the cheapest way to turn multiple choice into retrieval. It is the right mechanic, sitting in a building Dre never visits.
5. **🎙 Dilo de memoria and the Director's honesty about evidence** [B].
   - 🎙 is the only *production* loop that respects the rules (no mic, no typing).
   - s117 made the coach weight glossed picks at 0.5 and cold picks at 1.

### Busywork, or a decision without a decision

1. **Encounter beats are mostly solved by echo or etiquette** [A, measured from `e108.json`]. There are 21 beats:
   - 5 have no wrong option at all.
   - 12 of the other 16 have 2 right answers out of 3, so a blind guess scores about 58%.
   - 12 of the 16 accept a gesture or action as correct, such as «Muestras cinco dedos» or «Dices que sí con la cabeza».
   - Only 4 beats need a spoken line to be right: kiosco B0, Bazurto B2, Bóvedas B2 and plaza B1.
   - In 9 beats a narrated key word appears in an option. In 8 of those, *every* option that contains it is correct.
   - So Dre's 27/28 measures reading the line above, not memory. The craft review saw it: 1 of 28 was cold.
2. **A cold visit removes the English but not the echo** [B]. `F108` renders an old word as a tappable Spanish button inside the narration («She wants to know about the **calor**»). The option «tengo mucho calor» still string-matches. A player who knows *zero* meaning can match letters.
   - This is the dominant strategy, still standing after s117.
3. **💭 Recuerdo reuses the original 3 options, rude ones included** [B]. `renderRecall` shows `b.ch` (the beat's choices), so «Sigues caminando» and «Dices que no con la cabeza» come back as distractors.
   - "What did you answer?" is answered by "not the rude one".
   - A gesture answer earns «¡Te acordaste!» and an album entry, with no Spanish recalled.
   - The s120 confusion-aware distractors work only in `makeQ` (lessons and fights), not in Recuerdos.
4. **The ☕ ¿Te acuerdas? answer is English** [B]. You pick the English gist: decent listening comprehension, but it competes with Recuerdo for the same job under a different name and meter (Cazapalabras ✋ instead of the album).
5. **The toys teach nothing** [A]. The drums' copy-the-rhythm round, the dance cheers and the goalkeeper are pure play with no Spanish verb in them. That is fine as a palate cleanser and a missed chance to "trick the brain".
6. **Power Drill, Ronda and the fights are a separate study wing** [B]. They hold the best recall mechanics, but the S7 route never sent Dre there. Recall that lives outside the main path gets skipped (learning-games rule: bring weak items back *inside normal play*).

---

## 3. Dominant strategies (ranked by damage)

| # | Strategy | Where it wins | Why it hurts | Evidence |
|---|---|---|---|---|
| D1 | **Pick the option containing the word in the narration or NPC line** | 8 of 9 matchable beats; cold visits too (the Spanish word is still shown) | Turns retrieval into letter matching; FSRS logs it as success | `e108.json` scan; S7: 27/28 by gloss |
| D2 | **Pick the polite gesture** | 12 of 16 beats accept a gesture; Recuerdo counts it as remembering | Skips Spanish entirely, yet the album ⭐ fills | `e108.json`; `pickRC` has no say/act check |
| D3 | **Rule out the rude or passive option** | Almost every beat (Sigues caminando, Dices que no, Te quedas de pie) | Raises the guess rate to 100% on 2-of-3 beats | `e108.json` |
| D4 | **Replay for XP or cash** (mostly fixed) | s117: only +10 XP once per day on a cold visit | Fine now; keep it | `finish108` |
| D5 | **Self-rate ✅ on 🎙** | 🎙 Dilo de memoria | Honour system; ✅ is FSRS grade 4 (Easy), the biggest stability jump | `fx120_rt.js` wrapper: `kind==="prod"?4` |

**Honest-signal bugs that come from these strategies** [B]:

1. **Glossed picks still grade FSRS as "Good".** In the `HZbr90.ans` wrapper the grade is `!ok?1:kind==="help"?2:kind==="prod"?4:3`. A "recent" (glossed) right pick gets grade 3, so the line's stability grows and it comes back *later*, though nothing was retrieved. The 0.5 weight applies only to Elo.
2. **The Libreta ✋ counts glossed picks.** `pick108` adds to `e.used` whatever `r.gl` holds. ⭐ needs "3 right on 2 days", which still allows 2 glossed days plus 1 echo-matched day.
3. **The Libreta misses words.** Plaza B0 («Para dos») has `w:["mesero","mesa"]`, so «dos» gets no credit. This is S7 bug 4, and it is structural: the credit words come from `b.w`, not from the chosen line.
4. **Wrong 💡 text.** Kiosco B2's wrong option «Le das dos mil» has the 💡 for «mi llave». It is a copy-paste slip in `e108.json`.

---

## 4. Meter overload

**The same icon means different things** [A]:

| Icon | Cazapalabras (stage52) | Libreta (stage108) |
|---|---|---|
| 🔎 | "Reconocida": a tap or seen on 2 days | "seen again" |
| ✋ | "Atrapada": right **without help on a later day** | "you picked it right" (glossed counts) |

So the same word can be ✋ in one book and not in the other. Dre's S7 "Libreta doesn't count my plaza picks" complaint comes from this.

**Five ways to say "you know this":** ✋ Atrapada, ⭐ Libreta, 🔒 Asegurada, ⭐ Album, and the FSRS R (shown as "Repaso cuando tu memoria baja de 90%").

**Four ways to say "your level":** Brújula Nivel, La escalera, Director pace Nivel, and Elo skill bars. Plus θ, ILR and FI.

**Why it matters:**
- Usable before engaging (Hodent): when meters disagree, the player trusts none of them.
- "Fewer, deeper systems" (principle 13).
- The competence need is served only by progress the player *believes*. S7's Hoy card said 0/58 pasos after seven scenes.

**Keep, merge and hide**

| Keep visible | Merge into it | Hide behind "🧠 Para curiosos" |
|---|---|---|
| **Libreta word ladder** (one per word) | Cazapalabras stages, Asegurada, gear47 durability, Album (as "by place" tab), Sellos | FSRS R, Elo bars, KC chips, knob values, θ/ILR/FI |
| **One Nivel** (La escalera letter) | Brújula Nivel, Director pace target | Pace target vs day |
| **Hoy: 3 missions + week 5/7** | 30-day dots (keep as calendar inside the Director) | — |
| **Pesos 👛** on the map | game cash $ (only inside shop/fights) | — |

---

## 5. A proposed unified loop: «Palabras que abren puertas» (words that open doors)

**Experience goal:** *"I understood something in Spanish without help, and the barrio opened up because of it."*

Fun-and-depth's "knowledge that reopens the world" (Outer Wilds, Tunic) is the model: progress *is* what you understand.

**The five-step loop**

1. **Oír (meet):** the first visit stays exactly as now, comprehension first, with glosses woven in. Picks here are "met", not "known". FSRS treats them as exposure, not as a success.
2. **Volver (return, a later day):** the place has *changed* (the kiosco is out of huevo, the price went up, the boat is late in the rain, the waiter brings the wrong drink). The need is spoken only: the recorded clip plays, with the text behind a free 👁 button. **Every option contains the heard key word**, so only the meaning decides. The gloss comes *after* the pick.
3. **Abrir (reward = access):** a right cold pick turns that word into a **🗝 llave**, and each llave opens one placed, deterministic thing on the map:
   - a find,
   - a shortcut gate,
   - a new memory line elsewhere,
   - a costume piece,
   - a side scene.

   A miss gives the same recast and 💡, and the door stays where it is for next time. Nothing is lost.
4. **Decir (optional 🎙):** on that same visit, "say it from memory" polishes the llave to ⭐ and lights its icon on the map.
5. **Traer de vuelta (the Director):** 💭 Recuerdos and 🔥 Retos pull llaves whose FSRS R has dropped. A Reto right adds a chance bonus (PRD, shown odds). The world then shows *which doors your Spanish opened* as the only big progress view.

**One meter per word:**
- 🌱 oída (met)
- 🔎 entendida (picked right, glossed, or tapped)
- 🗝 llave (right *cold* on a later day, unglossed, echo-proof)
- ⭐ dicha (🎙 ✅ on a llave)

FSRS stays as the engine; the player sees only this ladder plus the doors.

**Why this loop**

| What it does | Basis |
|---|---|
| Recall becomes the action that changes the world | Intrinsic integration |
| The reward is access, not a counter | Competence and autonomy |
| Spacing is built in (a llave needs a later day) | Dunlosky |
| A second ring gives an hour-scale goal | Craft review §10 |
| Echo matching is defeated by construction | Meier |

---

## 6. Ranked fixes, with file- and function-level direction

### 1. Echo-proof every graded choice
**Files:** `e108.json`; `render108`, `F108` and `pick108` in `tools/e108_rt.js`.

- **Author distractors.** In each beat with a wrong option, make **at least 2 options contain the key word**, so they differ only on the meaning bit:
  - «Tengo calor» / «Estoy caliente» / «No tengo calor, gracias»
  - «Dos limonadas de coco» / «Dos limones de coco» / «Una limonada de coco»
  - Bazurto B2's «doce mil los tres» is already this pattern; extend it everywhere.
- **On `r.cold`:**
  - `F108` should replace an old key word in the narration with its *picture or emoji cue* (pics75/76), or drop it ("She asks about the heat" becomes "She fans herself and looks at your shirt"), not show the Spanish string.
  - Move the gloss to the answer phase (`r.rh`).
- **Hide gesture options on cold beats.** Keep them on first visits, where they protect beginners. Add a flag such as `c.cold:false` and filter in `beats108`/`render108`.
- **Metric:** share of right picks that were cold and echo-proof. S7: 1 of 28. Target above 30% on return days.

### 2. Return beats that change the situation, and llaves that open the map
**Files:** `e108.json` (a new `ret:[...]` per encounter); `open108` (when `r.cold`, use `ret` beats); `MEM112`; `FIND112`/`HZarr112`; the `bOpen` gate.

- Each llave unlocks one placed find, line or shortcut. Rewards stay deterministic.
- 🎙 lines need recorded clips. **New spoken lines need paid ElevenLabs generation.** List them in `unrecorded-answer-lines.md`; never use device TTS.

### 3. Honest grading end to end
**Files:** the `HZbr90.ans` wrapper in `tools/fx120_rt.js`; `pick108`; `dlr117`; `stage108`.

- **FSRS grade:**
  - glossed or "recent" right: exposure only, either no `review()` call or grade 2 with no stability gain;
  - cold right: 3;
  - 🎙 ✅: 3, not 4 (it is self-reported);
  - 🎙 🟡 Casi: log it as 2 (today it is dropped).
- **Libreta ✋/⭐** count only words that were *not* in `r.gl`.
- **Credit words** are taken from the chosen line (`c.w` or `has117` over all `D108.words`), not only from `b.w`. This fixes the «dos» and «Para dos» bug.
- **Fix the wrong 💡** in kiosco B2.

### 4. Recuerdo and Reto as listening-first, with real distractors
**File:** `renderRecall` and `pickRC` in `tools/fx118_rt.js`.

- Show only `c.say` options. Drop gestures and rude choices.
- Fill the distractors from:
  - the confusion log (`st.lm.conf`; reuse the fx120 confusion-distractor logic),
  - the beat's authored near-misses.
- **On 🔥 Reto:** play the clip with the NPC text hidden behind a free «👁 Ver texto» button (no penalty, no timer).
- Album and stamps only on a spoken-line right.

### 5. One word ladder, one Nivel, one money
**Files:** `lib108` and `stage108` (the ladder); `stage52`/`catch52` toasts point to the Libreta, and «✋ ¡Atrapada!» becomes «🗝 ¡Llave!»; `locked47` toasts are removed (⭐ covers overlearning); `renderDir` folds the Brain, θ and KC into a «🧠 Para curiosos» section; the HUD hides `$` cash on the map.

- Distinct icons per stage, with no reuse of 🔎 or ✋ across systems.
- The Album becomes the "por lugar" tab of the Libreta.

### 6. Point chance at real recall
**Files:** `fx119.js` call sites; the `CARE_EVERY` counter; `HZprd("crit")`.

- **Crit, care package and jackpot** count only cold, 🎙 or Reto rights, not echo-matched picks. That makes the variable reward land on actual retrieval, which is the "trick my brain" lever the user asked for.
- **Scratch cards:** see the ethics section.

### 7. Movement and toys as recall (no typing, no mic)
**Files:** `HZmap112` (arrow suppression flag); `fx116_rt.js`.

- **«Sigue las indicaciones»** (opt-in): after the policía's «Siga derecho tres cuadras y luego a la izquierda», the orange arrow hides for that leg. Walking it *is* the answer, and the 🌺 flor waits at the end. A «🧭 Flecha» button brings the arrow back at any time, free. This also fixes Dre missing the flor.
- **Dance or drum "Simón dice"** with recorded «¡izquierda! ¡derecha! ¡derecho! ¡dos veces!» calls: listening recall as movement. **This needs new ElevenLabs clips** (flag).

**Quick wins:**
- the kiosco B2 💡 text,
- glossed picks no longer grow FSRS stability,
- 🟡 Casi gets logged,
- the plaza «dos» credit.

**Test next (S8 on a real day-two save):**
- The cold-share of right picks.
- How often the "contains the narrated word" option wins: **target close to chance (about 33 to 50%)**, down from 89% now.
- Whether Dre *wants* to revisit places to open llaves.
- Whether he can name his level after one glance at the Libreta.

---

## 7. Ethics check

| Item | Status | Note |
|---|---|---|
| Loss-framed streaks | **Clean** | 30-day dots and the 5-of-7 week say "missing a day costs nothing" |
| Worse outcome for a miss | **Clean** | Same outcome, a recast and a 💡; Recuerdo says «No pasa nada» |
| Timers | **Clean** | None by default; keep 🔥 Reto untimed |
| Shown odds and PRD for chance rewards | **Good** | The «Suerte a la vista» panel shows the current odds; PRD prevents droughts |
| **Scratch cards and lottery bought with game cash** | **Flag** | `BOOSTS.scratch` ($30 for 0 to 150), Silver, Gold and the Diamond tiers (`zscr*`) are back on the shelves (s118, "the user asked for them back"). This is *buying chance*, which the game-design skill marks as the gambling-linked pattern. The money is soft in-game cash, never real, and the user allows chance rewards, so this is the user's call. The lowest-risk version keeps chance as a *reward for recall* (care package, crit), and sells no tickets. The basic card's expected value (≈$34 for a $30 card) also makes it a small cash farm. |
| Self-rating honour system | **OK** | No stake on it, so there is no incentive to lie; just don't grade it as Easy |
| Data and privacy | **OK** | Everything stays in local saves |

---

## Unverified

- I did not hear whether every `b.say` used by Recuerdo or Reto has a recorded clip. A listening-first Reto needs one for each.
- The 58% guess baseline and the 89% echo-win rate come from a static scan of `e108.json` with a simple word regex, not from play. The plaza B1 plural slipped past the regex, so the real echo rate is a little higher.
- The "llave opens the map" loop is a design proposal (grade C). Prototype it on one place (Bóvedas, then the flor walk) before rolling it out.
