# rubric169: La escalera v2 (developer brief)

Session s169, 2026-12-18. Design only: no game file was changed. This builds on out/briefs/ov169_escalera.md (La escalera is the headline progress again) and replaces the thresholds in C:\Users\Might\Documents\RUBRIC.pdf (build s102) with v2 rules drawn from Duolingo, Babbel and Palteca.

What stays the same for the player: one headline, **Nivel 3C** (level 1 to 10, then a letter A to G for the seven proofs met at that level); the same seven proof names; the same 40 steps in 4 Etapas with checkpoints at 10, 20, 30 and 40; the same four marks (· Por delante, Visto, ✓ Lo entiendes, ★ Lo dominas). What changes is how each of those is earned.

---

## 1. Sources

Primary sources first. "Company" means the company describes its own product; treat those claims as claims.

**Duolingo**
- Settles, B. & Meeder, B. (2016). *A Trainable Spaced Repetition Model for Language Learning.* ACL 2016, 1848-1858. https://aclanthology.org/P16-1174 (PDF: https://preview.aclanthology.org/fix_video/P16-1174.pdf). Peer reviewed.
- Half-life regression code and 13M-trace dataset (MIT): https://github.com/duolingo/halflife-regression
- Duolingo blog, *How we learn how you learn* (HLR in production): https://blog.duolingo.com/how-we-learn-how-you-learn
- Duolingo blog, *Learning how to help you learn: introducing Birdbrain*: https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain
- IEEE Spectrum, *How Duolingo's AI learns what you need to learn* (Birdbrain as a generalised Elo model): https://spectrum.ieee.org/duolingo
- Duolingo blog, *Duolingo Score* (0-160 scale and its CEFR table): https://blog.duolingo.com/duolingo-score/
- Duolingo blog, *How are Duolingo courses evolving* (CEFR-sequenced sections, about 800 words per level, 15-question section quizzes): https://blog.duolingo.com/how-are-duolingo-courses-evolving
- Duolingo blog, new home screen / path (levels, units, personalised practice built into the path): https://blog.duolingo.com/new-duolingo-home-screen-design
- Duolingo blog, *Ways to practice in Duolingo*: https://blog.duolingo.com/ways-to-practice-in-duolingo
- Re-analysis of HLR (independent): Zaidi et al. 2020, https://www.cl.cam.ac.uk/~apc38/pubs/zaidi_et-al_2020.pdf ; mixed-effects HLR, PMLR v339 (2026), https://proceedings.mlr.press/v339/ilidio26a.html

**Babbel**
- Babbel support, *Memorizing vocabulary* (Review intervals): https://support.babbel.com/hc/en-us/articles/360037496932-Memorizing-vocabulary (the fetch tool was blocked on this domain; the interval text was confirmed through search snippets and the next page)
- Babbel, *Spaced repetition* page: https://www.babbel.com/spaced-repetition-language-learning ("next day, then four days, seven days, 14 days, 60 days and then six months")
- Babbel, *Research at Babbel* (CEFR alignment, studies): https://uk.babbel.com/why-babbel-works
- CUNY efficacy study press release (company-commissioned): https://press.babbel.com/en/releases/2016-09-29-Efficacy_Study.html
- Michigan State University study (Loewen et al., Babbel-funded, OPI-measured): https://msutoday.msu.edu/news/2019/new-study-gives-insight-on-effectiveness-of-language-learning-apps
- Third-party summary of the six review levels (not official): https://www.comparably.com/companies/babbel/faqs

**Palteca**
- Method page: https://palteca.com/method
- About page (no punishment, progress over perfection): https://palteca.com/about
- Beginner guide (70-80% understood, 15-30 min daily input, recognition before production, word-count stages): https://palteca.com/how-to-learn-spanish-guide-for-beginners
- Local summary: C:\Users\Might\.claude\skills\palteca-method-auditor\references\palteca-method.md
- Critique of the input hypothesis (acquisition is not passive absorption): https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12577063/

**Background used for the evidence grading**
- Council of Europe, CEFR Companion Volume (can-do descriptors): https://www.coe.int/en/web/common-european-framework-reference-languages
- Spacing and retrieval practice (Cepeda et al. 2006 meta-analysis; Roediger & Karpicke 2006). Well replicated.

---

## 2. What each method contributes

### Duolingo
- **Measures:** progress through a CEFR-sequenced course (Duolingo Score 0-160, rises as units are completed); per-word memory strength (half-life regression); per-learner ability versus exercise difficulty (Birdbrain).
- **How a learner advances:** a linear path of sections, units and levels, each level a few lessons. Personalised practice sits inside the path and pulls due words and past mistakes. Each section ends with a 15-question CEFR quiz. Learners can jump ahead by testing out.
- **Evidence-based:** HLR is peer reviewed (ACL 2016, 45%+ lower recall-prediction error than Leitner/Pimsleur baselines, public data and code). Spacing and retrieval practice behind it are among the best-replicated results in learning science. Birdbrain's A/B gains are company-reported, but the Elo/IRT idea (match item difficulty to ability) is standard psychometrics.
- **Marketing or weak:** the Score's CEFR table is Duolingo's own alignment of course content, not a proficiency test; a Score shows what you finished, not what you can do. Streaks, leagues and hearts drive engagement, partly through loss aversion; the 12% engagement gain from HLR is an engagement number, not a learning number. Duolingo itself says a 15-question quiz is too short to judge one learner.
- **Takes into v2:** path order with clear units (each Nivel = one unit of 4 steps); per-item half-life for "still remembered"; an Elo-style coach estimate for Fluyes; personalised Repaso inside the path; CEFR can-do lines per level band (internal only).

### Babbel
- **Measures:** completion of CEFR-aligned courses (A1 up to B2/C1 depending on language); per-item Review stage.
- **How a learner advances:** short themed lessons in a fixed course order; every finished lesson adds its words to the Review Manager; Review moves an item up a stage on each right answer at the intervals next day, 4, 7, 14, 60 days, then 6 months; a mistake brings the item back the next day.
- **Evidence-based:** the expanding-interval schedule follows standard spacing research. The schedule is fixed, not learned, which is simple and predictable (good for a small game).
- **Marketing or weak:** the efficacy studies (CUNY 2016, MSU 2019, Yale) are company-funded or company-linked, have no control groups or small ones, and the MSU study found most learners still at Novice on the OPI after 12 weeks. The six named stages are mostly described by third parties.
- **Takes into v2:** the fixed six-stage review ladder for "Lo dominas" and Recuerdas; "lesson done adds items to review"; a miss means "see it again tomorrow", not a penalty.

### Palteca
- **Measures:** the method page states no progress metric. The beginner guide sets functional milestones (a 5-minute chat about your day, following a video), a 70-80% understood target, 15-30 minutes of daily input, and word-count stages (300-500 survival, 1,000-1,500 basic, about 3,000 comfortable).
- **How a learner advances:** comprehensible input first (stories, real speakers), listening with minimal pairs, spaced repetition with pictures, short grammar tips, speaking from early on but understanding first; mistakes never punished.
- **Evidence-based:** spaced repetition, picture mnemonics, thematic (not semantic) clustering (Tinkham 1997), high-variability listening training (Lively, Logan & Pisoni 1993), and brief explicit grammar (Norris & Ortega 2000; Spada & Tomita 2010) all have research support. Frequency coverage (top 1,000 words about 80% of talk) is well documented.
- **Marketing or contested:** "learn like a child" and Krashen's input hypothesis as the whole story are contested (PMC12577063: interaction, output and retrieval matter too). No independent study of the Palteca app exists. The affective-filter idea is plausible but weakly tested.
- **Takes into v2:** input-first proof order (Escuchas, Reconoces, Entiendes and Oyes before Usas and Fluyes); minutes of Spanish as a proof; a comprehension band of 70-85% for pacing new material; no-punishment rules; functional can-do milestones tied to the family.

### What v2 rejects from all three
Loss-framed streaks, hearts/lives, leagues, typing and word-tile exercises, speech recognition, device TTS, default timers, and any single test that can lower a level.

---

## 3. Rubric v2

### 3.1 Inputs: the answer log
Each graded answer `a` has: `item`, `lvl` (item level 1-10), `ok` (bool), `kind`, `opts` (number of options shown), `t` (ms timestamp). Kinds in the build today: `cold`, `audio`, `recent`, `help` (this brief's "assisted"), `context`, `prod`, `luck`. Treat `earned` as an alias of `cold`, `assisted` of `help`.

**Weights by kind** (w = weight toward proofs and stages):

| kind | Visto | proofs (Reconoces, Oyes, Usas) | Entiendes / step marks | review stage moves | minutes |
|---|---|---|---|---|---|
| cold / earned | yes | 1 | 1 | yes | yes |
| audio | yes | 1 (also counts for Oyes) | 1 | yes | yes |
| prod (reply chosen in a scene or talk) | yes | 1 for Usas only | 1 | yes | yes |
| context (meaning helped by the scene) | yes | 0 | 0.5 | no | yes |
| recent | yes | 0 | 0 | no | yes |
| help / assisted | yes | 0 | 0 | no (miss still schedules) | yes |
| luck | yes | 0 | 0 | no | no |

Recent (unchanged from s164): an answer is recent if the item was first seen less than 20 minutes ago, or was last asked less than 2 minutes ago.

**Chance correction (new).** A right pick from 2 options is worth less than a right pick from 4. For any set of answers with weights, use

    acc  = sum(w*ok) / sum(w)
    g    = sum(w * 1/opts) / sum(w)            # expected accuracy from guessing
    cc   = (acc - g) / (1 - g)                 # 0 = guessing, 1 = perfect

Answers with `opts < 2` are not graded. An answer from 2 options counts 0.5 toward any "N answers" count; 3+ options count 1.
Rough raw equivalents: cc 0.60 is 73% right with 3 options or 70% with 4; cc 0.70 is 80% / 78%; cc 0.75 is 83% / 81%.

**Minutes of Spanish (new, from timestamps only).** Sort answers by `t`. For each answer, `dt = min(t - t_prev, 60 s)`; if `t - t_prev > 5 min`, use 20 s (new session). Exclude luck. Sum `dt` over answers whose item level is within one of the level being judged (`|lvl - L| <= 1`, the i+1 zone). If the game also logs story or clip playback seconds, add them for clips tagged at those levels. This is a floor on real input time, never a timer: nothing is shown counting down and speed is never graded.

**Rolling window.** Proof accuracies use the last 40 qualifying answers at that level (all of them if fewer), so old slow starts stop dragging and one bad session cannot undo a met proof (met proofs are permanent anyway).

### 3.2 Levels, names and can-do lines
Each level is one **unidad** of 4 steps (Duolingo unit). Pairs of levels share the old band name. The CEFR column is internal and for this doc only; the UI shows Nivel, the band name and the can-do line (Spanish first, English sub-line), never «CEFR» or «ILR».

| Nivel | Band name (UI) | Steps | CEFR (internal) | Can-do line (UI, Spanish first / English sub-line) |
|---|---|---|---|---|
| 1 | Primeros pasos · First steps | 1-4 | Pre-A1 | Reconoces cosas, colores y números cuando Tari te los señala en el mercado. / You recognise things, colours and numbers when Tari points them out at the market. |
| 2 | Primeros pasos · First steps | 5-8 | A1.1 | Sabes quién es quién en la familia de Emily y dónde queda cada cosa en la casa. / You know who is who in Emily's family and where things are in the house. |
| 3 | Ya te defiendes · You get by | 9-12 | A1.2 | Entiendes a Rina cuando dice qué hay de comer y qué tienes que comprar. / You follow Rina when she says what's for lunch and what you need to buy. |
| 4 | Ya te defiendes · You get by | 13-16 | A2.1 | Sigues los planes del día: qué va a hacer Baye mañana, a qué hora y si va a llover. / You follow the day's plans: what Baye will do tomorrow, at what time, and if it will rain. |
| 5 | Ya conversas · You hold a conversation | 17-20 | A2.2 | En la terraza entiendes qué le gusta a Fredo, qué le duele a alguien y qué es mejor. / On the terrace you understand what Fredo likes, what hurts, and what is better. |
| 6 | Ya conversas · You hold a conversation | 21-24 | B1.1 | Sigues un cuento corto en pasado: qué hizo Tachi ayer y cómo era Cartagena antes. / You follow a short story in the past: what Tachi did yesterday and what Cartagena used to be like. |
| 7 | Hablas con soltura · You speak with ease | 25-28 | B1.2 | Sigues un cuento con varias partes y respondes bien a un «¡ven, mira!» rápido. / You follow a story with several parts and react well to a quick "come, look!". |
| 8 | Hablas con soltura · You speak with ease | 29-32 | B2.1 (low) | Cuentas tus propias historias eligiendo bien qué decir, y entiendes un «quiero que vengas». / You tell your own stories by choosing what to say, and you get "I want you to come". |
| 9 | Como en casa · Right at home | 33-36 | B2.1 | En la mesa entiendes planes, «si tuviera…» y el «se me cayó» sin perderte. / At the table you follow plans, "if I had…" and "I dropped it" without getting lost. |
| 10 | Como en casa · Right at home | 37-40 | B2.2 | Sigues a la familia a velocidad normal, con ajá, eche y dichos, y das tu opinión. / You follow the family at normal speed, with ajá, eche and sayings, and give your opinion. |

Why these bands: Duolingo puts basic past-tense storytelling around high A2 to B1 and opinions/hypotheticals in B1-B2; Babbel's course ladder follows the same CEFR order. The 40 escalera steps already follow that order, so the mapping needs no step moves. Honest ceiling: the escalera tops out around B2 comprehension; it does not certify C-level fluency, and the game never claims a CEFR level to the player.

### 3.3 The seven proofs, in input-first order
The letter is the number of proofs met at the current level: A = 0, B = 1 … G = 6. All seven met moves you to the next level (the letter resets to A for the new level; nothing is lost). **A proof once met stays met.**

Input-first gate (Palteca): **Usas** and **Fluyes** cannot be marked met until **Escuchas** and **Oyes** are met at that level. Their evidence still collects in the background, so nothing the player did is wasted.

| # | Proof | Shown as (UI) | What counts |
|---|---|---|---|
| 1 | Escuchas | Escuchaste el español de este nivel · You heard this level's Spanish | Minutes of Spanish in the i+1 zone (3.1) **and** distinct items of this level met (any kind but luck). |
| 2 | Reconoces | Lo reconoces · You recognise it | N weighted cold/audio answers on this level's items with cc at or above the bar. |
| 3 | Entiendes | Sus pasos tienen sentido · Its steps make sense | Steps of this level at ✓ Lo entiendes or better (of 4). |
| 4 | Oyes | Lo pescas de oído · You catch it by ear | N weighted `audio` answers (words hidden) on this level's items with cc at or above the bar. |
| 5 | Recuerdas | Sigue ahí días después · Still there days later | Items of this level at review stage 2+ (right on a later day) and stage 3+ (right after a 4-day gap). |
| 6 | Usas | Lo eliges en escenas y charlas · You choose it in scenes and talks | N weighted `prod` answers (replies chosen) with cc at or above the bar. Gated by 1 and 4. |
| 7 | Fluyes | El entrenador dice que lo manejas · The coach says you handle it | Coach (Elo, 3.6) predicts at least p of a right cold answer on a median unseen item of this level, with play on 2+ calendar days and 8+ cold answers at this level. Gated by 1 and 4. |

**Thresholds per level.** Odd levels (first unit of a band) ask for less than even levels, as in v1, and the bar rises slowly.

| Nivel | Escuchas: min / items | Reconoces: N @ cc | Entiendes: steps | Oyes: N @ cc | Recuerdas: stage 2+ / stage 3+ | Usas: N @ cc | Fluyes: p |
|---|---|---|---|---|---|---|---|
| 1 | 20 / 15 | 10 @ 0.60 | 2 of 4 | 6 @ 0.50 | 6 / 0 | 5 @ 0.50 | 0.70 |
| 2 | 40 / 40 | 20 @ 0.65 | 3 of 4 | 12 @ 0.55 | 12 / 3 | 10 @ 0.55 | 0.75 |
| 3 | 45 / 20 | 12 @ 0.65 | 2 of 4 | 8 @ 0.55 | 8 / 2 | 6 @ 0.55 | 0.70 |
| 4 | 60 / 45 | 24 @ 0.70 | 3 of 4 | 15 @ 0.60 | 15 / 5 | 12 @ 0.60 | 0.75 |
| 5 | 60 / 25 | 15 @ 0.70 | 2 of 4 | 10 @ 0.60 | 10 / 3 | 8 @ 0.60 | 0.70 |
| 6 | 90 / 50 | 30 @ 0.70 | 3 of 4 | 18 @ 0.65 | 18 / 6 | 14 @ 0.60 | 0.75 |
| 7 | 90 / 30 | 18 @ 0.70 | 2 of 4 | 12 @ 0.65 | 12 / 4 | 10 @ 0.65 | 0.70 |
| 8 | 120 / 55 | 35 @ 0.75 | 3 of 4 | 20 @ 0.70 | 20 / 8 | 16 @ 0.65 | 0.75 |
| 9 | 120 / 35 | 20 @ 0.75 | 2 of 4 | 14 @ 0.70 | 14 / 5 | 12 @ 0.70 | 0.75 |
| 10 | 180 / 60 | 40 @ 0.75 | 3 of 4 | 24 @ 0.70 | 24 / 10 | 18 @ 0.70 | 0.80 |

Notes for the developer:
- If a level has fewer authored items than an "items" or "Recuerdas" count, cap the count at 80% of the authored items for that level (round down, minimum 3). Log a content warning so the gap gets filled; never block the player on missing content.
- Minutes: at 15-30 minutes a day (Palteca's floor) Nivel 1 takes one or two sessions and Nivel 10 about a week of listening, before the other proofs. Recuerdas sets the real floor: stage 3 needs about 5 calendar days from first sight, so even levels take at least a week. That is the honest pace and is shown as "next review" dates, never as a countdown.
- A miss never un-meets a proof, never lowers the level, and never removes a mark.

### 3.4 Steps and path order (Duolingo path)
The 40 steps are unchanged (titles, order, Nivel and Etapa; list in 5.3). Reasons for keeping them: they already follow the same order as Duolingo's and Babbel's CEFR sequences (concrete nouns, then present-tense verbs, then past, then mood and nuance); old saves store marks by step index, so moving steps would shuffle saved progress; and the user asked for "the same progress". Two content notes rather than moves:
- **Step 37 «O sea, pues, ajá, eche»** stays at Nivel 10 as a *graded* step, but its fillers appear in all scene audio from Nivel 1 as input (Palteca: real speakers early). Early answers on those items still mark it Visto, ahead of time.
- **Speaking steps 29, 30 and 39** are judged by replies chosen (`prod`), never by voice or typing.

Path order:
1. Next step (Siguiente paso, the Brújula card) = the lowest-numbered step of the current Nivel that is not yet ✓ Lo entiendes; if all four are, the lowest step of the level not yet ★, else the first step of the next Nivel.
2. A step stays · Por delante until the step before it is at least Visto (progressive order from ov169). Exception: incidental evidence (an item heard in a scene) can mark a later step Visto early; it never hides anything.
3. Each step plays as Escuchar (story using it) → Practicar (choice drill on its items, from Etapa 2) → the unit's Repaso (3.6).
4. New items per step session: at most 7 (Miller, Palteca), thematic not semantic (Tinkham).
5. Pacing band (Palteca 70-80%, Birdbrain "not too easy, not too hard"): if the rolling cc over the last 20 answers on new material is below 0.55, the next session introduces no new items and replays the step's story with pictures; above 0.85, it may add one extra new item. This only changes what content comes next; it never changes marks or level.

### 3.5 Step marks (exact rules)
Let `A(s)` be the step's answers (items matched by the step's pattern in esc91, or tagged with its step id), weighted as in 3.1.

| Mark | Rule |
|---|---|
| · Por delante | None of the rules below hold. |
| Visto (eyes icon) | 1+ answer of any kind except luck on an item of the step, **or** a finished story that uses the step. |
| ✓ Lo entiendes | Weighted right answers in `A(s)` (cold, audio, prod at 1, context at 0.5) ≥ 3, on ≥ 2 distinct items, **and** cc over the last 10 such answers ≥ 0.50. |
| ★ Lo dominas | ✓ already, **and** ≥ 3 distinct items of the step at review stage 3+ (right after a 4-day-or-longer gap), **and** ≥ 5 weighted right answers on the step on ≥ 2 calendar days. For steps with fewer than 3 items, all of them at stage 3+. |

Marks only go up. If the half-life model says a ★ step is fading (median recall p < 0.5, 3.6), the step keeps ★ and gets a small «Para repasar» (time to review) leaf on the escalera screen, which offers the step's Repaso. It is an invitation, not a warning: no red, no lost stars, no "you're losing it" text.

**Checkpoint steps (10, 20, 30, 40)** have no items of their own:
- Visto: the checkpoint scene was started.
- ✓ Lo entiendes: the checkpoint scene (picture stories / describe a busy scene / your own stories / native speed) was finished with cc ≥ 0.60 on its questions, **and** ≥ 6 of the Etapa's 9 other steps are ✓ or better. A missed question replays the line with pictures; the scene can be replayed any time, never failed.
- ★ Lo dominas: ✓, and ≥ 6 of the Etapa's 9 other steps are ★.

### 3.6 Review and spaced repetition
**Per-item review stage (Babbel ladder).** Every item enters review the first time a step session that introduced it ends.

| stage | meaning | next review after a right answer |
|---|---|---|
| 0 | new, not yet answered right outside "recent" | next day |
| 1 | right once (non-recent) | 1 day |
| 2 | right on a later day | 4 days |
| 3 | right after a 4-day gap | 7 days |
| 4 | right after a 7-day gap | 14 days |
| 5 | right after a 14-day gap | 60 days |
| 6 | right after a 60-day gap | 180 days |

- An answer moves the stage only if it is cold, audio or prod, `ok`, and at least 80% of the current interval has passed since the last stage move (early right answers count as practice and for proofs, not for the stage).
- Stage 2 also needs the right answer on a different calendar day from the stage-1 answer and at least 20 hours later.
- **A miss never lowers the stage** (the shown, saved `stage` is the best reached). A miss only sets the item's *next review* to tomorrow (Babbel) and halves its half-life (below). This keeps the "no lost progress" rule while still bringing weak items back.
- Help, recent, context and luck answers never move the stage. A miss on a help answer still schedules the item for tomorrow.

**Half-life for "still remembered" (Duolingo HLR, simplified, no training needed).**

    h0 = 1 day at first sight
    right (cold/audio/prod, not recent):  h = min(h * 2.5, 365)
    wrong (any graded kind but luck):     h = max(h / 2, 0.5)
    recall now:  p = 2 ^ ( -(now - t_last) / h )

This drives the order of Repaso (lowest p first, mixed so about 80% of picks are predicted right, Birdbrain's "not too hard, not too easy") and the «Para repasar» leaf. It never lowers marks, proofs or level. If the build later fits real HLR weights on its own log, swap the formula without changing any rule above.

**Repaso (personalised practice in the path).** Each unit shows one Repaso node after its 4 steps, and the hub shows "Repaso de hoy" when items are due. It holds up to 12 due items (p lowest first), never a timer, never required. Due counts are shown as a friendly number ("8 para repasar"), never as overdue or lost.

**Coach for Fluyes (Elo, as coach73).** Keep the existing Elo skill. Fluyes reads the coach's predicted p for a median unseen item of the level, using only cold answers. It also needs 2+ calendar days of play and 8+ cold answers at that level (v1's band-offer rule), and it waits while the game is giving extra support (help mode on).

**Days, not streaks.** The game may show "Días con español: 23" as a running total that only goes up. No streak counter, no freeze items, no "you'll lose your streak" text.

### 3.7 The one headline
The HUD, hub meter, menus and Progreso show only **Nivel 3C · Ya te defiendes** plus the current step name. The escalera screen shows the 40 steps with marks, the seven proofs with plain progress ("Oyes: 9 de 15"), and the level's can-do line. No second score (no FP, no word count, no percentage headline). The internal CEFR label is never rendered.

---

## 4. Old-save mapping
Run once on load when `save.rubric !== 2`, then set `save.rubric = 2`. Idempotent.

1. **Level:** `nivel_v2 = nivel_v1`. Never lower it.
2. **Proofs:** every proof flagged met in v1 at the current level stays met (same seven ids). All levels below the current one count as fully met. If the save has no per-proof flags but has `nivel` and `letter`, mark the first `letter_index` proofs in v1 order (Escuchas, Reconoces, Entiendes, Oyes, Recuerdas, Usas, Fluyes) as met. The input-first gate does not un-meet anything migrated.
3. **Step marks:** keep each v1 mark (visto, entiendes, dominas) and set `mark_v2 = max(mark_v1, mark computed by v2 from the log)`. If package d's chunk stages exist: New = Por delante, Seen = Visto, Practiced = Lo entiendes, Solid = Lo dominas, again taking the max.
4. **Review stages:** replay the full answer log in time order through 3.6 to compute `stage`, `h` and `t_last` per item. Items that counted toward a v1 ★ step and replay below stage 3 get `stage = 3`. Take the max with any stage already saved.
5. **Rank / FP saves (s122-s168):** use the rank-to-level mapping in tools/p122_CONTRACT.md (rank 1 becomes Nivel 2), then steps 2-4. FP stays internal.
6. **Answer-log kinds:** map `help` to assisted and `earned` to cold when reading; never rewrite stored kinds.
7. After migration, recompute proofs for the current level with v2 thresholds. Any proof v2 says is met becomes met; none becomes un-met.

---

## 5. Data tables (JSON)
One file the game can load, e.g. `data/rubric_v2.json`. UI strings are `es` / `en`; fields starting with `_` are internal and must never be rendered.

```json
{
  "version": 2,
  "kinds": {
    "cold":    {"alias": ["earned"],   "visto": true, "proof": 1, "entiende": 1,   "stage": true,  "minutes": true},
    "audio":   {"alias": [],           "visto": true, "proof": 1, "entiende": 1,   "stage": true,  "minutes": true},
    "prod":    {"alias": [],           "visto": true, "proof": 1, "entiende": 1,   "stage": true,  "minutes": true, "only_proofs": ["usas"]},
    "context": {"alias": [],           "visto": true, "proof": 0, "entiende": 0.5, "stage": false, "minutes": true},
    "recent":  {"alias": [],           "visto": true, "proof": 0, "entiende": 0,   "stage": false, "minutes": true},
    "help":    {"alias": ["assisted"], "visto": true, "proof": 0, "entiende": 0,   "stage": false, "minutes": true},
    "luck":    {"alias": [],           "visto": true, "proof": 0, "entiende": 0,   "stage": false, "minutes": false}
  },
  "rules": {
    "recent_first_seen_ms": 1200000,
    "recent_last_asked_ms": 120000,
    "two_option_count": 0.5,
    "min_opts": 2,
    "window": 40,
    "minutes_gap_cap_s": 60,
    "minutes_new_session_after_s": 300,
    "minutes_new_session_credit_s": 20,
    "minutes_level_span": 1,
    "content_cap_share": 0.8,
    "content_cap_min": 3,
    "new_items_per_session": 7,
    "pacing_low_cc": 0.55,
    "pacing_high_cc": 0.85,
    "pacing_window": 20,
    "input_gate": {"usas": ["escuchas", "oyes"], "fluyes": ["escuchas", "oyes"]}
  },
  "proofs": [
    {"id": "escuchas",  "n": 1, "es": "Escuchas",  "en": "You listen",     "es_line": "Escuchaste el español de este nivel", "en_line": "You heard this level's Spanish", "measure": "minutes+items"},
    {"id": "reconoces", "n": 2, "es": "Reconoces", "en": "You recognise",  "es_line": "Lo reconoces",                        "en_line": "You recognise it",              "measure": "cc", "kinds": ["cold", "audio"]},
    {"id": "entiendes", "n": 3, "es": "Entiendes", "en": "You understand", "es_line": "Sus pasos tienen sentido",            "en_line": "Its steps make sense",          "measure": "steps_entiendes"},
    {"id": "oyes",      "n": 4, "es": "Oyes",      "en": "You hear",       "es_line": "Lo pescas de oído",                   "en_line": "You catch it by ear",           "measure": "cc", "kinds": ["audio"]},
    {"id": "recuerdas", "n": 5, "es": "Recuerdas", "en": "You remember",   "es_line": "Sigue ahí días después",              "en_line": "Still there days later",        "measure": "stages"},
    {"id": "usas",      "n": 6, "es": "Usas",      "en": "You use it",     "es_line": "Lo eliges en escenas y charlas",      "en_line": "You choose it in scenes and talks", "measure": "cc", "kinds": ["prod"]},
    {"id": "fluyes",    "n": 7, "es": "Fluyes",    "en": "You flow",       "es_line": "El entrenador dice que lo manejas",   "en_line": "The coach says you handle it",  "measure": "coach", "min_days": 2, "min_cold": 8}
  ],
  "levels": [
    {"nivel": 1,  "steps": [1, 4],   "band_es": "Primeros pasos",    "band_en": "First steps",            "_cefr": "Pre-A1",
     "can_es": "Reconoces cosas, colores y números cuando Tari te los señala en el mercado.",
     "can_en": "You recognise things, colours and numbers when Tari points them out at the market.",
     "need": {"escuchas": {"min": 20,  "items": 15}, "reconoces": {"n": 10, "cc": 0.60}, "entiendes": {"steps": 2}, "oyes": {"n": 6,  "cc": 0.50}, "recuerdas": {"s2": 6,  "s3": 0},  "usas": {"n": 5,  "cc": 0.50}, "fluyes": {"p": 0.70}}},
    {"nivel": 2,  "steps": [5, 8],   "band_es": "Primeros pasos",    "band_en": "First steps",            "_cefr": "A1.1",
     "can_es": "Sabes quién es quién en la familia de Emily y dónde queda cada cosa en la casa.",
     "can_en": "You know who is who in Emily's family and where things are in the house.",
     "need": {"escuchas": {"min": 40,  "items": 40}, "reconoces": {"n": 20, "cc": 0.65}, "entiendes": {"steps": 3}, "oyes": {"n": 12, "cc": 0.55}, "recuerdas": {"s2": 12, "s3": 3},  "usas": {"n": 10, "cc": 0.55}, "fluyes": {"p": 0.75}}},
    {"nivel": 3,  "steps": [9, 12],  "band_es": "Ya te defiendes",   "band_en": "You get by",             "_cefr": "A1.2",
     "can_es": "Entiendes a Rina cuando dice qué hay de comer y qué tienes que comprar.",
     "can_en": "You follow Rina when she says what's for lunch and what you need to buy.",
     "need": {"escuchas": {"min": 45,  "items": 20}, "reconoces": {"n": 12, "cc": 0.65}, "entiendes": {"steps": 2}, "oyes": {"n": 8,  "cc": 0.55}, "recuerdas": {"s2": 8,  "s3": 2},  "usas": {"n": 6,  "cc": 0.55}, "fluyes": {"p": 0.70}}},
    {"nivel": 4,  "steps": [13, 16], "band_es": "Ya te defiendes",   "band_en": "You get by",             "_cefr": "A2.1",
     "can_es": "Sigues los planes del día: qué va a hacer Baye mañana, a qué hora y si va a llover.",
     "can_en": "You follow the day's plans: what Baye will do tomorrow, at what time, and if it will rain.",
     "need": {"escuchas": {"min": 60,  "items": 45}, "reconoces": {"n": 24, "cc": 0.70}, "entiendes": {"steps": 3}, "oyes": {"n": 15, "cc": 0.60}, "recuerdas": {"s2": 15, "s3": 5},  "usas": {"n": 12, "cc": 0.60}, "fluyes": {"p": 0.75}}},
    {"nivel": 5,  "steps": [17, 20], "band_es": "Ya conversas",      "band_en": "You hold a conversation", "_cefr": "A2.2",
     "can_es": "En la terraza entiendes qué le gusta a Fredo, qué le duele a alguien y qué es mejor.",
     "can_en": "On the terrace you understand what Fredo likes, what hurts, and what is better.",
     "need": {"escuchas": {"min": 60,  "items": 25}, "reconoces": {"n": 15, "cc": 0.70}, "entiendes": {"steps": 2}, "oyes": {"n": 10, "cc": 0.60}, "recuerdas": {"s2": 10, "s3": 3},  "usas": {"n": 8,  "cc": 0.60}, "fluyes": {"p": 0.70}}},
    {"nivel": 6,  "steps": [21, 24], "band_es": "Ya conversas",      "band_en": "You hold a conversation", "_cefr": "B1.1",
     "can_es": "Sigues un cuento corto en pasado: qué hizo Tachi ayer y cómo era Cartagena antes.",
     "can_en": "You follow a short story in the past: what Tachi did yesterday and what Cartagena used to be like.",
     "need": {"escuchas": {"min": 90,  "items": 50}, "reconoces": {"n": 30, "cc": 0.70}, "entiendes": {"steps": 3}, "oyes": {"n": 18, "cc": 0.65}, "recuerdas": {"s2": 18, "s3": 6},  "usas": {"n": 14, "cc": 0.60}, "fluyes": {"p": 0.75}}},
    {"nivel": 7,  "steps": [25, 28], "band_es": "Hablas con soltura", "band_en": "You speak with ease",   "_cefr": "B1.2",
     "can_es": "Sigues un cuento con varias partes y respondes bien a un «¡ven, mira!» rápido.",
     "can_en": "You follow a story with several parts and react well to a quick \"come, look!\".",
     "need": {"escuchas": {"min": 90,  "items": 30}, "reconoces": {"n": 18, "cc": 0.70}, "entiendes": {"steps": 2}, "oyes": {"n": 12, "cc": 0.65}, "recuerdas": {"s2": 12, "s3": 4},  "usas": {"n": 10, "cc": 0.65}, "fluyes": {"p": 0.70}}},
    {"nivel": 8,  "steps": [29, 32], "band_es": "Hablas con soltura", "band_en": "You speak with ease",   "_cefr": "B2.1-low",
     "can_es": "Cuentas tus propias historias eligiendo bien qué decir, y entiendes un «quiero que vengas».",
     "can_en": "You tell your own stories by choosing what to say, and you get \"I want you to come\".",
     "need": {"escuchas": {"min": 120, "items": 55}, "reconoces": {"n": 35, "cc": 0.75}, "entiendes": {"steps": 3}, "oyes": {"n": 20, "cc": 0.70}, "recuerdas": {"s2": 20, "s3": 8},  "usas": {"n": 16, "cc": 0.65}, "fluyes": {"p": 0.75}}},
    {"nivel": 9,  "steps": [33, 36], "band_es": "Como en casa",      "band_en": "Right at home",          "_cefr": "B2.1",
     "can_es": "En la mesa entiendes planes, «si tuviera…» y el «se me cayó» sin perderte.",
     "can_en": "At the table you follow plans, \"if I had…\" and \"I dropped it\" without getting lost.",
     "need": {"escuchas": {"min": 120, "items": 35}, "reconoces": {"n": 20, "cc": 0.75}, "entiendes": {"steps": 2}, "oyes": {"n": 14, "cc": 0.70}, "recuerdas": {"s2": 14, "s3": 5},  "usas": {"n": 12, "cc": 0.70}, "fluyes": {"p": 0.75}}},
    {"nivel": 10, "steps": [37, 40], "band_es": "Como en casa",      "band_en": "Right at home",          "_cefr": "B2.2",
     "can_es": "Sigues a la familia a velocidad normal, con ajá, eche y dichos, y das tu opinión.",
     "can_en": "You follow the family at normal speed, with ajá, eche and sayings, and give your opinion.",
     "need": {"escuchas": {"min": 180, "items": 60}, "reconoces": {"n": 40, "cc": 0.75}, "entiendes": {"steps": 3}, "oyes": {"n": 24, "cc": 0.70}, "recuerdas": {"s2": 24, "s3": 10}, "usas": {"n": 18, "cc": 0.70}, "fluyes": {"p": 0.80}}}
  ],
  "etapas": [
    {"n": 1, "steps": [1, 10],  "es": "El mundo que se ve",        "en": "The concrete, visual world", "ends_es": "Cuentos con dibujos",  "ends_en": "Picture stories"},
    {"n": 2, "steps": [11, 20], "es": "El motor: los verbos",      "en": "The engine: verbs",         "ends_es": "Describir la escena",  "ends_en": "Describe a busy scene"},
    {"n": 3, "steps": [21, 30], "es": "El tiempo: pasado y cuentos", "en": "Time: the past and stories", "ends_es": "Tus propios cuentos", "ends_en": "Your own stories"},
    {"n": 4, "steps": [31, 40], "es": "Opiniones y matices",       "en": "Opinions and nuance",       "ends_es": "A velocidad nativa",   "ends_en": "Native speed, real people"}
  ],
  "steps": [
    {"n": 1,  "nivel": 1,  "etapa": 1, "es": "Colores y cosas",                 "en": "Colors and things: el carro rojo, la casa blanca"},
    {"n": 2,  "nivel": 1,  "etapa": 1, "es": "Números y ¿cuántos hay?",         "en": "Numbers 1 to 20, plurals"},
    {"n": 3,  "nivel": 1,  "etapa": 1, "es": "Grande, pequeño y opuestos",      "en": "Sizes and opposites"},
    {"n": 4,  "nivel": 1,  "etapa": 1, "es": "Palabras gemelas",                "en": "Cognates: -tion is -ción, -ty is -dad"},
    {"n": 5,  "nivel": 2,  "etapa": 1, "es": "¿Dónde está? ¿Dónde queda?",      "en": "Where things are"},
    {"n": 6,  "nivel": 2,  "etapa": 1, "es": "Es y está",                       "en": "What it is, where and how it is"},
    {"n": 7,  "nivel": 2,  "etapa": 1, "es": "La familia y la gente",           "en": "Family and people"},
    {"n": 8,  "nivel": 2,  "etapa": 1, "es": "El cuerpo y la ropa",             "en": "Body and clothes"},
    {"n": 9,  "nivel": 3,  "etapa": 1, "es": "Comer, tomar, tener, querer",     "en": "Food, drink and first verbs"},
    {"n": 10, "nivel": 3,  "etapa": 1, "es": "Cuentos con dibujos",             "en": "Checkpoint: picture stories", "checkpoint": true},
    {"n": 11, "nivel": 3,  "etapa": 2, "es": "La forma base",                   "en": "Infinitives: hablar, comer, vivir"},
    {"n": 12, "nivel": 3,  "etapa": 2, "es": "Quiero, puedo, tengo que",        "en": "Power verbs plus a base verb"},
    {"n": 13, "nivel": 4,  "etapa": 2, "es": "Yo, tú, ellos, nosotros",         "en": "Who does it: hablo, hablas, hablan, hablamos"},
    {"n": 14, "nivel": 4,  "etapa": 2, "es": "Voy a...",                        "en": "The instant future: ir a plus a verb"},
    {"n": 15, "nivel": 4,  "etapa": 2, "es": "Hoy, mañana y el clima",          "en": "Time, days and weather"},
    {"n": 16, "nivel": 4,  "etapa": 2, "es": "Tu día",                          "en": "Daily routine"},
    {"n": 17, "nivel": 5,  "etapa": 2, "es": "Me gusta, me encanta, me duele",  "en": "Likes and reactions"},
    {"n": 18, "nivel": 5,  "etapa": 2, "es": "Verlo, hacerlo",                  "en": "Pronouns stuck on the verb"},
    {"n": 19, "nivel": 5,  "etapa": 2, "es": "Más que, mejor, peor",            "en": "Comparing"},
    {"n": 20, "nivel": 5,  "etapa": 2, "es": "Describir la escena",             "en": "Checkpoint: describe a busy scene", "checkpoint": true},
    {"n": 21, "nivel": 6,  "etapa": 3, "es": "He comido",                       "en": "The have done past"},
    {"n": 22, "nivel": 6,  "etapa": 3, "es": "Ayer compré",                     "en": "The completed past"},
    {"n": 23, "nivel": 6,  "etapa": 3, "es": "Fui, tuve, hice, dije, pude",     "en": "The big five story verbs"},
    {"n": 24, "nivel": 6,  "etapa": 3, "es": "Cuando era niño",                 "en": "Background and used to"},
    {"n": 25, "nivel": 7,  "etapa": 3, "es": "Caminaba cuando vi",              "en": "Mixing the two pasts"},
    {"n": 26, "nivel": 7,  "etapa": 3, "es": "¡Mira! ¡Ven! ¡Dime!",             "en": "Commands"},
    {"n": 27, "nivel": 7,  "etapa": 3, "es": "Se lo di",                        "en": "Double pronouns"},
    {"n": 28, "nivel": 7,  "etapa": 3, "es": "Entonces, por eso, aunque",       "en": "Conversation glue"},
    {"n": 29, "nivel": 8,  "etapa": 3, "es": "La cosa que...",                  "en": "Explaining around a word", "judged_by": "prod"},
    {"n": 30, "nivel": 8,  "etapa": 3, "es": "Tus propios cuentos",             "en": "Checkpoint: your own stories", "checkpoint": true, "judged_by": "prod"},
    {"n": 31, "nivel": 8,  "etapa": 4, "es": "Quiero que vengas",               "en": "The mood switch"},
    {"n": 32, "nivel": 8,  "etapa": 4, "es": "Es importante que, no creo que",  "en": "Advice and reactions"},
    {"n": 33, "nivel": 9,  "etapa": 4, "es": "Hablaré, hablaría",               "en": "Future and would"},
    {"n": 34, "nivel": 9,  "etapa": 4, "es": "Si tuviera...",                   "en": "What if"},
    {"n": 35, "nivel": 9,  "etapa": 4, "es": "Se me cayó",                      "en": "The no blame se"},
    {"n": 36, "nivel": 9,  "etapa": 4, "es": "Aquí se habla español",           "en": "The general se"},
    {"n": 37, "nivel": 10, "etapa": 4, "es": "O sea, pues, ajá, eche",          "en": "Fillers and coastal rhythm", "input_from_nivel": 1},
    {"n": 38, "nivel": 10, "etapa": 4, "es": "Tener ganas, extrañar, dar papaya", "en": "Idioms and everyday metaphors"},
    {"n": 39, "nivel": 10, "etapa": 4, "es": "Creo que, no estoy de acuerdo",   "en": "Opinions and debate", "judged_by": "prod"},
    {"n": 40, "nivel": 10, "etapa": 4, "es": "A velocidad nativa",              "en": "Checkpoint: native speed, real people", "checkpoint": true}
  ],
  "marks": [
    {"id": "delante",   "rank": 0, "glyph": "·", "es": "Por delante",  "en": "Ahead of you"},
    {"id": "visto",     "rank": 1, "glyph": "eyes", "es": "Visto",     "en": "Seen",
     "rule": {"any_answer_not_luck": 1, "or_story_finished": true}},
    {"id": "entiendes", "rank": 2, "glyph": "✓", "es": "Lo entiendes", "en": "You understand it",
     "rule": {"weighted_right": 3, "distinct_items": 2, "cc_last": 10, "cc": 0.50},
     "checkpoint_rule": {"scene_cc": 0.60, "etapa_steps_at_least_entiendes": 6}},
    {"id": "dominas",   "rank": 3, "glyph": "★", "es": "Lo dominas",   "en": "You own it",
     "rule": {"requires": "entiendes", "items_stage_3": 3, "weighted_right": 5, "calendar_days": 2, "small_step": "all_items_stage_3"},
     "checkpoint_rule": {"requires": "entiendes", "etapa_steps_dominas": 6},
     "fading": {"p_below": 0.5, "show_es": "Para repasar", "show_en": "Time to review", "keeps_mark": true}}
  ],
  "review": {
    "stages": [
      {"stage": 0, "next_days": 1},
      {"stage": 1, "next_days": 1},
      {"stage": 2, "next_days": 4},
      {"stage": 3, "next_days": 7},
      {"stage": 4, "next_days": 14},
      {"stage": 5, "next_days": 60},
      {"stage": 6, "next_days": 180}
    ],
    "move_kinds": ["cold", "audio", "prod"],
    "move_after_share_of_interval": 0.8,
    "stage2_min_hours": 20,
    "stage2_new_calendar_day": true,
    "miss": {"stage": "keep", "next_days": 1, "half_life": "halve"},
    "half_life": {"h0_days": 1, "right_mult": 2.5, "wrong_div": 2, "min_days": 0.5, "max_days": 365},
    "repaso": {"max_items": 12, "target_p_right": 0.8, "order": "lowest_p_first"}
  },
  "headline": {"format": "Nivel {nivel}{letter} · {band_es}", "letters": "ABCDEFG", "second_number": false, "streak": false, "days_total": true}
}
```

### Developer checklist
- Load `rubric_v2.json`; compute everything from the answer log plus saved `stage`, `h`, `t_last` per item.
- Never render fields starting with `_`. Add «CEFR» to tools/lint_banned next to «ILR».
- Unit test (extend fx162a_test.js style): a miss after ★ keeps ★; a 2-option right answer counts 0.5; Usas cannot be met before Oyes; recent and help answers never move a stage; migration of a v1 save at Nivel 4D keeps four proofs met and Nivel 4.
- tools/notype.js must still pass: nothing in v2 asks for typing, word tiles, a mic or device TTS.
