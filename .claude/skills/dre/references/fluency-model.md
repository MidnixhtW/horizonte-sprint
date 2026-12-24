# Brújula: the Horizonte fluency equation

One model, used in two places:
- **In the game:** the Brújula coach (`tools/br90.js`). It reads every answer in every mode.
- **In Dre's record:** `scripts/brujula.js` reads his answer log.

The constants match in both places. If you change one, change the other.

**Display note (s122, 2026-12-10):** the game no longer shows ILR labels to the player; it shows the Parche rank (Turista to Hijo de la tierra) and Fluidez Parche (FP, 0 to 1000, five pillars). The math below still estimates an ILR-like band internally and is kept as is. Dre presents its result next to the Parche rank the game shows. Where this file says a band is "shown", read it as internal.

## Research it rests on

| Idea | Source | Used for |
|---|---|---|
| Elo / Rasch for learners: one ability number, one difficulty per item, update by surprise | Pelánek 2016, *Applications of the Elo rating system in adaptive educational systems* | θ and b updates |
| Guessing floor on choice items | 3PL item response theory (Birnbaum) | g = 1/options |
| Best learning near 85% success | Wilson, Shenhav, Straccia & Cohen 2019, *The Eighty Five Percent Rule* | the coach's target |
| Retrievability from stability | FSRS-4.5 (Ye 2023), R = (1 + 19/81 · t/S)^-0.5 | memory health |
| Text is understood without help at about 98% known words (95% with support) | Hu & Nation 2000; Laufer & Ravenhorst-Kalovski 2010 | coverage term |
| Input slightly above level (i+1) | Krashen 1985 (contested; used only as a pacing rule) | promotion at about 50% on next-level items |
| Assisted answers carry less evidence | Retrieval practice research (Roediger & Karpicke 2006) | evidence weights |
| ILR bands, not CEFR | user rule | the levels shown |

## Levels and item difficulty

| Game level L | ILR | Prior difficulty b0(L) (logits) |
|---|---|---|
| 1 | 0+ | −1.0 |
| 2 | 1 | 0.2 |
| 3 | 1+ | 1.4 |
| 4 | 2 | 2.6 |
| 5 | 2+ | 3.8 |

There are 1.2 logits between bands. An item starts at b0 of its level and then learns its own difficulty.

## Per answer

```
p     = σ(θ − b_i)                    chance he really knows it
p_obs = g + (1 − g) · p               g = 1/options (0.05 for open recall, such as speaking from memory)
o     = 1 if right, else 0
w     = evidence weight (table below)
θ    += w · Kθ · (o − p_obs)          Kθ = 0.4 + 1.2 / (1 + 0.05 n)
b_i  −= w · Kb · (o − p_obs)          Kb = 0.6 / (1 + 0.1 n_i)
The θ step is capped at ±0.6 for the first 20 answers (fast placement), then ±0.15 (stable).
θ is clamped to [−3, 6]. n counts answers with w ≥ 0.5.
```

| Answer kind | w |
|---|---|
| Cold, unassisted choice | 1.0 |
| Audio only (no text) | 1.1 |
| Production (speaking from memory, 🎙 Sombra on a later day) | 1.2 |
| Shown it under 2 minutes ago | 0.5 |
| Used help (tap gloss, English on, hint) | 0.35 |
| Pure luck (tester only) | 0 |

Help never lowers θ. It only makes that answer count for less. This is the no-penalty rule written as math.

## Readouts

- **Handles level L** when σ(θ − b0(L)) ≥ 0.7, that is θ ≥ b0(L) + 0.85.
- **ILR estimate:** the highest level he handles (below that, "0"), capped at the level he has actually been promoted to. θ alone runs ahead when most answers are just-shown (s93 fix: the game chip said ILR 1 while Nivel said ILR 0+).
- **Recent accuracy:** acc20 is the share right over the last 20 answers with w ≥ 0.5. acc8 is the same over the last 8.
- **Coverage, Cov_L:** of the items at his current level, the share he owns. An item is owned when its last answer was right and its retrievability R ≥ 0.8.
- **Memory health, Ret:** mean R over the items he has met.
- **Fluency Index (0 to 100):**
  ```
  FI = 100 · (0.6 · A + 0.25 · Cov_L + 0.15 · Ret)
  A  = clamp((θ + 1.5) / (b0(5) + 0.85 + 1.5), 0, 1)
  ```
  A true zero starts near FI 0. Handling ILR 2+ with full coverage and good memory reaches 100.

## Coach rules (balance)

| Rule | Condition | Action |
|---|---|---|
| Promotion offer | n_L ≥ 15 answers at his level, acc20 ≥ 0.8, θ ≥ b0(L+1) (about 50% on next-level items: i+1), answers from 2 or more days in the last 40, and 8 or more cold ones (w ≥ 1) among them (added s93: one long first session can no longer promote) | Offer the next level. The player chooses; nothing is forced. |
| Struggle support | acc8 < 0.55 with 8 answers | English and slower audio switch on; a calm note. Ends when acc8 ≥ 0.75. |
| Success target | 0.85 | Shared with Ritmo and the Tierras coach: pick items where p_obs is near 0.85. |
| English fade (auto) | Shown while θ < b0(3) + 0.85 (not yet handling ILR 1+), hidden after | The player can always override. |
| Just shown | an item first met under 20 minutes ago | The game scores a cold or audio answer to it as recent (w = 0.5). Dre marks recent himself in the Answer log. |
| Opening test | removed | Everyone starts at L1. The first 15 to 20 answers place the player faster than a test would, because Kθ is large early. |

## Balance checks (run `node scripts/brujula.js --sim`)

1. A pure guesser (33% on 3-option items) is never offered promotion in 300 answers.
2. A true ILR 1 learner who plays at L1 is offered L2 within about 40 answers.
3. Heavy help use (all w = 0.35) still moves θ, only more slowly. No penalty.
4. A slump (10 misses in a row) triggers struggle support and θ falls by at most 1.5 logits (about one band).
5. One long first day (200 answers, one session) never offers promotion.
6. Answers that are all just shown (recent) never offer promotion.

Last run (2026-12-07, s93): all six pass (guesser never offered; ILR 1 learner offered at answer 21, the first answer of day two; all-help θ rose from −1.5 to 0.48; slump drop 1.50; one long day never offered; all recent never offered).

## Niveles 1 to 10, subniveles A to G (added 2026-12-06)

The player sees **Nivel n + letter** (for example Nivel 3C), with the ILR band as a second label. The scale is the user's design, refined against the research below.

### Levels

| Nivel | ILR band (game level) | Half | Ladder steps (La escalera) |
|---|---|---|---|
| 1, 2 | 0+ (1) | lower, upper | 1 to 4, 5 to 8 |
| 3, 4 | 1 (2) | lower, upper | 9 to 12, 13 to 16 |
| 5, 6 | 1+ (3) | lower, upper | 17 to 20, 21 to 24 |
| 7, 8 | 2 (4) | lower, upper | 25 to 28, 29 to 32 |
| 9, 10 | 2+ (5) | lower, upper | 33 to 36, 37 to 40 |

Splitting each ILR band into lower and upper halves follows ACTFL's Low/Mid/High sublevels. Finer steps keep progress visible (the goal-gradient effect, Kivetz, Urminsky & Zheng 2006), and the ILR band stays the honest anchor. The ladder is the user's 40-step syllabus (progressive scaffolding: comprehensible input plus Thinking Method word building), Colombianized.

### Sublevels are kinds of evidence, not slices of θ

**Refinement:** 70 equal slices of θ would be about 0.1 logits each. The standard error of θ is roughly 2/√n logits (about 0.2 after 100 answers), so θ slices would bounce up and down from noise, and a drop would read as punishment. Instead, the 7 sublevels are 7 kinds of evidence, ordered from receptive to productive to automatic. The letter counts how many are met (A = none yet, G = six), and the seventh moves you to the next level. Met evidence stays met (no penalty). Review still schedules lapsed items.

| # | Name | Evidence (lower half / upper half) | Research |
|---|---|---|---|
| 1 | Escuchas | distinct items met at the band: 15 / 40 | input before output (Krashen; Palteca input volume); Nation's word-knowledge path starts with exposure |
| 2 | Reconoces | recognition accuracy (EWMA) ≥ 0.80 over 10 / 20 answers | retrieval practice with feedback (Roediger & Karpicke 2006); the 85% band (Wilson et al. 2019) |
| 3 | Entiendes | 2 / 3 of the level's 4 ladder steps understood (3+ right each; checkpoints read θ) | comprehension in context; scaffolded steps |
| 4 | Oyes | listening accuracy (stories, Las Tierras) ≥ 0.75 over 6 / 12 | listening is a separate skill; high variability phonetic training (Logan, Lively & Pisoni 1991) |
| 5 | Recuerdas | items answered right on a later day than first met, with R ≥ 0.8: 6 / 15 (s93: half-life alone ticked on day one) | spacing and retention (Cepeda et al. 2006; FSRS) |
| 6 | Usas | scene, family talk, conversation and 🎙 Dilo de memoria accuracy ≥ 0.70 over 5 / 10, not counting just-shown (recent) answers | output hypothesis (Swain 1985); receptive vs productive knowledge (Nation 2013) |
| 7 | Fluyes | θ ≥ b0(L) + 0.25 / + 0.85, plus 8+ cold answers in the last 40 over 2+ days (same gate as promotion) | skill acquisition to automaticity (DeKeyser 2007; Segalowitz 2010) |

Help answers (tapped gloss, English shown) don't count toward sublevels; they still count, lightly, in θ.

### Moving up a game level

A promotion is offered when both halves of the band are complete (Nivel > 2L) and the coach rule above agrees (2+ days, 8+ cold answers), or by that coach rule alone for players who already know Spanish. Offers hide during struggle support. Levels below the current game level count as complete.

### Rubric rules taken from the syllabus

- Niveles 1 and 2 (ILR 0+) are listening only: drills use only ILR 0+ lines (the syllabus: no grammar drills before lesson 11).
- Each step has Escuchar (a story using it) and, from step 11, Practicar (a drill on its items).
- Step 40 points outside the game (native-speed input, real conversations).
- Speaking steps (29, 30, 39) use choices and 🎙 Sombra; the game has no word tiles (removed in s92) and never asks for typing.

## Update (December 2026): La escalera v2 is the headline
The game's headline progress is La escalera v2 again (out/briefs/rubric169.md in the repo): Nivel 1-10 plus a letter A-G for the seven proofs, 40 steps, and the four marks. Parche rank and FP are internal at most. The Brújula maths here stays the same, and its readout goes next to the game's Nivel. «ILR» and «CEFR» never appear in the UI.
