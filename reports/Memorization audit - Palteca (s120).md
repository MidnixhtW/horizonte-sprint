## Palteca audit, memorization lens: Horizonte Sprint (2026-12-10, s120 build `cur/emp.html` + `tools/fx120_rt.js`)

**How this was done.** I read the code only and did not play the game. I searched `cur/emp.html` (127 MB) with small node slices, read `tools/fx120_rt.js`, `tools/e108_rt.js`, `tools/fx118_rt.js`, `tools/br90.js`, `tools/fx93.js` and `tools/fx115.js`, and checked the Dre S7 playtest and the s120 upgrade report. To measure, I ran the game's own FSRS-4.5 and half-life code in node, with the wrapper order copied from the build. I also ran the knowledge-component tagger on 12 real-style lines. I changed no game or tools file.

**Verdict.** Horizonte's memorization is unusually ambitious and mostly points the right way. Review happens in context (NPCs bring back lines you used), it runs on a real forgetting curve, items come in small thematic batches, and nothing bad happens on a miss. The biggest gap is plumbing, not design. Four forgetting models and four badge ladders track the same words, and they disagree. Because of a wrapper-order bug, the new FSRS scheduler rarely starts from a true state for lesson items. Speaking from memory, the strongest kind of recall, never reaches it.

**Score (memorization lens): 24/36.** Input 8/12 · Acquisition 7/9 · Listening 2/3 · Motivation 2/3 · Acceleration 2/3 · Beliefs 2/3 · Practice 1/3

---

### Numbers

| Measure | Value | Source |
|---|---|---|
| CI stories | 36 stories, 3,688 tokens, 274 new words, **7.6 new words per story** | `const CI=` extracted and evaluated |
| Action encounters (e108) | 8 places, 21 beats, 45 woven words, 15 lines eligible for 🎙 | `tools/e108.json` |
| Glossed exposures before a word loses its gloss | 3 (`form108`: `if(o.g<3&&f>1)f=1`) | `e108_rt.js` |
| Voiced lines | about 1,300 | earlier report (not re-counted) |
| Separate stores that hold "how well do you know X" | **12** (see the conflict map) | code |
| Forgetting-curve models | **4**: `st.mem` half-life, `st.fs120` FSRS, `coach73 fs73` FSRS (Ronda), `st.e108.w` per-word half-life | code |
| Badge or stage ladders | **4**: wound boxes, 🔒 Asegurada (locked47), Cazapalabras stages (stage52), Libreta stages (stage108) | code |
| Redefinitions of `record()` | 17 `record=` plus 7 `window.record=` wrappers | regex count |
| Memory proven by answers in the last real playtest | **1 of 28** answers (Dre S7) | `Dre playtest S7 (s112).md` |
| Knowledge-component tagger | 7 of 12 test lines mistagged (6 missed, 1 wrong tag) | `kc.js` run on the fx120 regexes |

### What the simulation measured (the game's own code, wrapper order copied from the build)

| Case | What happens now | What it should be |
|---|---|---|
| A. New lesson item, first answer right | FSRS card S = **0.24 days**, due (R < 0.80) after **14 hours** | Fresh FSRS "Good": S = 3.71 days, due after **8.9 days** |
| B. Five right answers in five minutes (massed) | Half-life h = **10.5 days**. That triggers the "🔒 guardada por una semana" toast and heals the wound. FSRS S = 0.26, R after one day = **0.72** | Massed repeats shouldn't count as a week of memory |
| C. One right answer a day for 6 days | h: 1.6 → 3.8 → 7.5 → 13.4 → 22.9 → **38.2**. FSRS S: 0.24 → 3.5 → 6.6 → 9.5 → 12.2 → **14.9** | The two models drift apart by 2.5x |
| D. Old save: h = 4, last seen 5 days ago, no FSRS card yet | Seed sees **0 elapsed days**, so S after the review = **1.75** | Correct seeding gives **11.65** |
| E. 🎙 "Lo dije" (self-rated) | Rated Easy: first S = **13.8 d** (Good would be 3.7). Three days after a Good, an Easy gives **32.0 d** (Good 12.3) | A self-rated free recall should be Good. "Casi" should be Hard, and right now it isn't recorded at all |

**Why A and D happen.** The learning-js wrapper is `record = function(id,ok){ memUpdate(id,ok); _record(id,ok) }`. So `memUpdate` stamps `st.mem[id].t = now` and grows `h` first. Only then does the core `record` reach `HZbr90.ans`, and with it fx120. fx120's `cardOf()` finds no card and seeds one from the already-updated `st.mem`, with `t = now`. So R = 1, the review adds no stability, and the FSRS first-answer branch (`W[g-1]`) never runs for any lesson item.

---

### Conflict map: who decides what you "know"

| Store | Model | Fed by | Read by |
|---|---|---|---|
| `st.mem[id]` | half-life, grows ×1.6 even with no spacing | `record()` (learning-js), `HZmemUp93` (🎙 lesson lines) | `heal()` (h ≥ 7), "guardada por una semana" toast (h ≥ 7), `backlog()` key list, FSRS seed |
| `st.fs120[key]` | FSRS-4.5 | `HZbr90.ans` keys `m:`, `e108:`, `ai118:`, `e117:` only | `recallP` → due45, dirDue, gear durability, locked47, coach coverage/retention, Recuerdo choice |
| `coach73 it73` | a second FSRS (`fs73`, same weights) + `elo73` | Ronda / Oído voices (`t:`) | Ronda only |
| `st.e108.w[word]` | per-word half-life (h starts at 3, ×2 on a good pick, ×0.5 on a fumble). **The decay clock resets every time the word is shown** (`F108`: `o.l=Date.now()`) | e108 picks and taps | weave gloss level (`form108`) |
| `st.cz.w` | stage52 ladder (Vista, Reconocida, Atrapada, Dicha) | catches, `said52` | `P108` floor, Cazapalabras |
| `st.e108.used/ud` | stage108 (🌱 🔎 ✋ ⭐) | e108 picks | Libreta |
| `st.ops.lk` | 🔒 Asegurada (2 later-day rights at R ≥ 0.8) | `record()` | badge only; it changes no schedule |
| `st.w` | wound boxes | misses, brain `conf`/`kc` actions | Clínica, quickReview |
| `br90 M.it/th`, `st.ab120`, `st.kc120` | Elo/Rasch, per-skill Elo, PFA counts | `HZbr90.ans` | Brújula, Director |

Answer sources that **never touch FSRS**:
- ☕ ¿Te acuerdas? (`recallRun53`: its `on` only calls `catch52`/`sure54`)
- 🎙 Dilo de memoria for lesson lines (`p:` keys; `keyOf` ignores them, so only `st.mem` moves)
- scene rounds (`s:`), CI checks (`c:`), Ronda and Oído (`t:`, which have their own FSRS)

The daily spaced-recall ritual and the speaking drill are the two strongest retrieval events in the game. Neither one moves the scheduler that decides what comes back.

---

### Check by check (0 to 3)

1. **Comprehensibility: 2.** The per-word weave (`W108`/`form108`) goes English (español) → español (gloss) → tap → plain. That's a textbook path. The gap: on return visits the gloss still often appears just before the choice. Dre S7 said "nothing tested him on something unseen". Percent understood per text was not measured.
2. **Input volume: 2.** 36 stories (3,688 tokens), about 1,300 voiced lines and 8 encounters. That covers weeks with replays, not months.
3. **Spanish-first, English fading: 2.** The weave fades English per word from real evidence. **Breaks the user's rule:** ☕ ¿Te acuerdas? at level 1 (`recallRun53` via `recallLines55`/`dist55`) asks "¿Qué dijo?" with **English answer options** (`opts:[{t:x.en,ok:true}…]`). Level 2+ uses Spanish replies (`reply56`).
4. **Real speakers: 2.** Many ElevenLabs voices fitted to the Costeño accent. They're synthetic, not native recordings. The memory systems replay only existing clips (good).
5. **Spaced repetition: 2.** There is a real scheduler (FSRS-4.5, Director knobs 0.85 to 0.92). Review happens in context: 💭 Recuerdos are NPC lines from places you finished, picked near a target R. Batches are small (quickReview 6 to 10, one Recuerdo at a time). Four things keep it from a 3:
   - the seeding bug (cases A and D);
   - massed answers inflate h, and h still drives healing and the week toast (case B);
   - two of the best recall events don't feed it;
   - `backlog()` counts only lesson items, so scene-line debt is invisible to the knobs.
6. **Small batches, thematic, distinctive: 3.** 7.6 new words per story is inside Miller's 5 to 9. Encounters are thematic scenes (kiosco, Bazurto, muelle), not semantic lists. 💡 notes flag the odd ones out ("One letter apart").
7. **Visual and elaborative mnemonics: 2.** pics75/pics76 put picture cues on lines. The Libreta and the Cazapalabras word list show word + English with no picture and no "where you met it" hook. `CZ.w[w].h` stores the place but isn't shown as a memory cue.
8. **Minimal pairs: 2.** Oído fino and Oído costeño (pa'/para, vamo'/vamos, dropped d) use real clips. They aren't scheduled: the contrasts don't come back on a forgetting curve.
9. **Motivation and habits: 2.** Learning for Emily's family, Recuerdos from neighbours, album, stamps: memory as a social reward. Two loss-tinged bits: the pace bark ("Día N de 30. Un recuerdo más y te pones al día" / "A little behind") and the badge demotions in check 11.
10. **Grammar as a short boost: 2.** 💡 one-liners after misses and short lesson hooks. KC repair picks a line from your weakest tag, but the tagger is broken (fix 4).
11. **Mistakes never punished: 2.** Recasts give the same outcome, and "No pasa nada" plus the stamp count either way. Small demotions remain:
   - a later-day miss clears ✋ Atrapada (`o.c=null`, `_rc52`);
   - a miss takes a point off 🔒 Asegurada (`k.n-1`), so the lock can disappear;
   - the review box is called a "wound".
12. **Speaking and functional progress: 1.** 🎙 Dilo de memoria exists (fx93 lessons, dl117 places), but:
   - Application was 0 for seven Dre sessions;
   - "Casi" is never recorded (`if(v!==1)`);
   - "Lo dije" is rated Easy;
   - lesson 🎙 never reaches FSRS;
   - "🗣️ Dicha" via Sombra is credited on a **timer** after a button click (`said52` in a `setTimeout`), with no self-rating at all.

---

### Keep (works, matches Palteca and the user's rules)

1. **💭 Recuerdos** (`fx118_rt.js pickRecall`): NPCs bring back lines you used, picked by FSRS R near a target (Gaussian, σ 0.15) and boosted for weak tags, with cold lines first. Context-rich, social, no penalty. This is the best memorization mechanic in the game.
2. **Per-word comprehension weave** (`e108_rt.js W108/form108`): three glossed exposures, then Spanish-first, then tap-only. English fades from evidence, not from the level number.
3. **Cold return visits + 🎙 Dilo de memoria** (`dl117`): later-day visits drop the gloss and offer say-it-from-memory with recorded clips and a self-rating. No mic, no typing.
4. **Confusion-aware distractors** (fx120 `makeQ` wrap): the option you actually confused comes back. That's retrieval aimed at your own errors.
5. **FSRS-4.5 core and the Director knobs**: the formulas are right (checked against 4.5, not 5), and a lapse shrinks stability instead of wiping it. Keep the engine and fix what feeds it.

### Problems (with evidence)

1. **The FSRS seed runs after the half-life update** (learning-js `record` wrapper, then fx120 `cardOf`). First interval: 14 h instead of 8.9 d. Old saves lose their real gap (S 1.75 vs 11.65).
2. **Massed answers inflate the half-life:** `memUpdate` does ×1.6 per right answer even seconds apart. Five quick rights heal a wound and toast "guardada por una semana" while FSRS says 72% recall tomorrow. Three different 🔒/"locked in" messages come from three models: the h ≥ 7 toast, Asegurada, and `heal` "New word locked in". Asegurada's "it will fade slower" changes no schedule.
3. **The strongest recalls don't count:** ☕ ¿Te acuerdas?, lesson 🎙 (`p:`), scene rounds and CI checks never update FSRS. Self-ratings are miswired ("Casi" dropped, "Lo dije" = Easy). fx120 also ignores `brHelp()`, so an answer given with English showing is graded Good.
4. **The knowledge-component tagger misses accented endings.** JS `\b` without the `u` flag treats á/é/í/ó as non-letters. So "está", "comí", "habló", "gustó", "llegué", "ají" and "ajá" get no tag, and "Vamos a la playa" is tagged **pasado**. The Director's "weakest tag" repair works on this bad data.
5. **Too many ladders, and some demote.** stage52, stage108, Asegurada and wound boxes each show a different "you know it" state for the same word. Two of them take progress away on a miss. Level-1 ¿Te acuerdas? breaks the Spanish-only answer rule.

---

### Fixes ranked by impact on retention and fun

All fixes respect: no typing, no tiles, no mic or STT, no device TTS, no worse outcome for a miss, Spanish-only answer choices, no default timers.

1. **Fix the FSRS seed order (fx120, about 10 lines). Highest impact, invisible to the player.**
   - In `fx120_rt.js`, wrap `window.HZmemUp93`/`memUpdate`'s caller so it snapshots `st.mem[id]` *before* the update. The simplest way: in the fx120 IIFE, wrap `record` *outermost* as `record=function(id,ok){PRE120[id]=st.mem[id]?{h:st.mem[id].h,t:st.mem[id].t}:null;return r0.apply(this,arguments)}`.
   - In `cardOf`, seed from `PRE120[k]` when it exists. If there's no prior `st.mem`, return `null` so the `W[g-1]` first-answer branch runs.
   - Migrate existing seeded cards once: `seed:1` cards with `n<=2` get re-seeded from the snapshot, or reset to `null`.
2. **One memory truth: FSRS drives every badge, toast and heal (learning-js heal, `_recD`, locked47, stage108).**
   - `heal()`: graduate when `HZfsrs120.card(id).S >= 7` *and* the last review was on an earlier day, instead of `m.h >= 7`.
   - "guardada por una semana" toast: fire when S crosses 7 (`_recD` reads `HZfsrs120.card`).
   - 🔒 Asegurada: make it a *view* of S ≥ 21 days, so it never changes on a miss. Change the toast to honest copy ("aguanta 3 semanas · holds ~3 weeks").
   - Keep `memUpdate` only as a legacy fallback, and cap same-day growth: `if(gap<0.5)m.h=Math.max(m.h, m.h*1.1)`.
3. **Make every recall count, with correct grades (fx120 `keyOf`, `recallRun53`, dl117, fx93).**
   - `keyOf`: map `p:ID` → `ID` (lesson 🎙). Add scene-line keys (`s:` round → `"l:"+hash(es)`) so ¿Te acuerdas? lines get cards.
   - In `recallRun53`/`reply56`, set `on:ok=>{HZbr90.ans("s:"+x.k+":"+idx,1,ok,"cold",4); …}`.
   - Grades: dl117 and fx93 "Lo dije" → g = 3 (`kind:"prod"` maps to 3, not 4). "Casi" → `HZbr90.ans(...,true,"help")`, which is g = 2. "No me salió" → g = 1.
   - In the fx120 wrapper, use `kind = (brHelp-equivalent) ? "help" : kind`. Export `brHelp` from br90 as `HZbr90.help()`.
   - *Fun:* the Director's album and stamps then grow from real recall everywhere.
4. **Fix the knowledge-component tagger (fx120 `KC`).**
   - Build each regex as `new RegExp("(?<![\\p{L}])(?:"+alts+")(?![\\p{L}])","iu")`.
   - For `pasado`, drop `amos` (it's present-tense ambiguous) and use a list of common preterites (fue, fui, comí, habló, llegué, dijo, hizo, tuve, estuve…) plus `-aron/-ieron/-aste/-iste`.
   - Clear the `TC` cache. Re-tag `st.kc120` from scratch, or halve old counts.
   - Effect: the Director's "reforzar X" repair targets the real weak spot.
5. **Think first, then choose, on cold visits (e108 `render108`, `F108`). Biggest learning win from the S7 evidence.**
   - On a cold visit (`R108.cold`), show the NPC line with its clip and a "💭 Piensa tu respuesta… (A)" card. The choices (Spanish only, as now) appear on the next press, and words at stage ≥ 1 aren't glossed until after the pick.
   - That's the generation effect without typing or mic, and no timer: it waits for a button.
   - Grade a pick made this way as `cold`. Keep the same outcome and recast on a miss.
   - *Fun:* it reads as a beat of tension before the reply, like a JRPG dialogue choice.
6. **¿Te acuerdas? follows the rules and joins the scheduler (`recallRun53` level-1 branch, `dist55`).**
   - Level 1: replace the English options with Spanish picks. Use `reply56` when the scene round has a `wrong` list, else picture options from pics75/pics76 (picture = meaning, no English).
   - Order the lines by FSRS R (lowest first, near the Director target), not by `shuffle`.
7. **One ladder, no demotions (Libreta `lib108` + Cazapalabras + stage52).**
   - Derive one 4-step ladder from the card: 🌱 seen · 🔎 S ≥ 1 d · ✋ caught cold (a later-day right with no gloss) · ⭐ S ≥ 21 d.
   - A miss never lowers the icon. Show a small "↻ repasar pronto" tag instead: in `_rc52` remove `o.c=null`; in locked47 remove `k.n-1`.
   - Libreta rows: add the pics76 picture and "📍 donde la oíste: Bazurto" (already in `CZ.w[w].h`). That's an elaborative and visual hook at zero cost.
   - "Dicha" via Sombra: replace the timer credit with the dl117 A/B/C self-rating.

Also worth doing (smaller):
- `backlog()` should count FSRS `b:`/`l:` cards too, so the knobs see scene debt.
- Put Oído costeño contrasts on FSRS (key `o:`+pair) so pa'/para comes back on a curve.
- Soften the pace bark to gain-only copy ("Hoy: un recuerdo más y sumas otro día al plan").
- Eventually fold `fs73` into `fs120`. Two FSRS copies with the same weights is pure duplication.

### By design (the user chose these)

- No typing, tiles, mic or STT, so production can only be self-rated. That's fine. The fix is to wire the ratings correctly, not to add checks.
- English sub-lines on screen help a zero-level learner and fade by evidence. Only quiz answers must be Spanish-only (fix 6).
- Chance rewards are back, and they're kept separate from memory rewards. Recuerdo stamps are fixed and earned (correct).
- Pacing doesn't matter to the user, so the Director's pacing knobs aren't judged here.

### Paid voice generation

- **Fixes 1 to 7 need none.** They reuse existing clips (NPC lines, choice lines, recasts).
- Optional: a short spoken prompt for the "💭 Piensa tu respuesta" beat (for example, the vendor saying "¿Entonces?"). It would need about 8 new clips, one per place, in the existing NPC voices. The beat works silently without them.
- Optional: picture options for level-1 ¿Te acuerdas? need art, not voice.

### Caveats

- Code read only, no live play. The simulation copies the build's wrapper order. The browser test in the s120 report used fresh saves and would not show cases A and D, because FSRS ran fine on `e108` keys, which have no `st.mem` entry.
- Percent understood per text, minutes of input per day, and top-1k coverage were not measured in this pass.
- FSRS default weights are fitted to Anki flashcard users, not to in-context game recall. Treat the target R values as starting guesses.
- Palteca's claims are marketing. The spacing, retrieval-practice and generation-effect evidence behind fixes 2, 3 and 5 is far stronger than the input hypothesis.
