# Algorithms in games, language apps and addictive mechanics, applied to Horizonte (s119)

Research run on 2026-12-10. Sources are listed at the end. Each finding is graded the way the game-eras-craft skill does:
- **A** is a primary source (paper, official engineering blog, released code).
- **B** is careful secondary work.
- **C** is folklore or a community wiki without a method.

The last column of each table says what Horizonte already had, what s119 changed, and what is left.

## 1. Algorithms in games

| Algorithm | What it does | Grade | In Horizonte |
|---|---|---|---|
| **AI Director pacing** (Left 4 Dead) | Tracks player intensity and cycles build up → peak → relax. Fewer threats and more supplies when you struggle, more pressure when you dominate. L4D2 exposes the phase timings as script settings (SUSTAIN_PEAK, RELAX). | A for the goal and the existence of phases (Booth GDC 2009, Valve wiki); B for the phase rules | **s119:** El Director now cycles. Two missed Recuerdos → relax (easy lines, calm barks, no new 💭 for 90 s). Three right in a row → peak (one 🔥 Reto with the hardest due line). After a peak → relax for 60 s. |
| **Storyteller points** (RimWorld) | Converts colony wealth and colonists into threat points, capped. Each storyteller sets its own rhythm: Cassandra rises in waves, Randy is random with a fallback. | A/B (RimWorld wiki) | Already the model the Director uses: fluency score → pace target, accuracy → difficulty target. No change. |
| **Dynamic difficulty adjustment** (Hamlet, Hunicke) | Adjusts supply and demand to keep the player in the flow channel, in moderation, so the rubber-band effect isn't visible. | A (Hunicke and Chapman) | Coach target near 85% (Wilson et al. 2019, already in br90) plus the Director's per-pick target (.45 peak, .55 hot, .7 normal, .85 relax). |
| **Pseudo-random distribution** (Warcraft III, Dota 2) | A proc's chance rises by a constant C after each miss and resets on a hit. Same average rate, far fewer droughts and streaks. C for 10% is 0.01475. | A (Liquipedia/wiki values match the closed-form) | **s119:** applied to the critical hit, the drill jackpot chest, Clover and Net Saver. Simulated: rate stays 10.0%, the worst drought drops to about 31 tries. |
| **Pity timers** (gacha) | Soft pity raises the rate near a threshold, hard pity guarantees the drop (Genshin: rate climbs from about 74 pulls, guaranteed at 90). | B (community datasets; the company doesn't publish soft pity) | The care package already guarantees a rare after 7 packages without one. s119 shows it in the Director: "seguro en N paquetes". |
| **Priority-and-condition dialogue** (Hades) | Lines carry a priority and unlock conditions; after an event the high-priority reactive line wins over small talk; lines rest before repeating. | B (developer interviews and reviews) | **s119:** barks are a priority list. Order: 💭 messenger, vehicle earned, cold recall, find, place finished, one mission left, relax, all done, pace, filler. Each line has its own cooldown. |
| **Capture formula** (Pokémon) | Catch rate × ball × HP and status, then shake checks; critical captures scale with the Pokédex. | A/B (Bulbapedia, by generation) | The capture-net battles already use the game's own formula. Not touched here. |
| **Pathfinding** (BFS/A*) | Shortest walkable route. | A | s117 aims the goal arrow along `findPath`, so it leads to the gap in a wall. |

## 2. Algorithms in language-learning apps

| Algorithm | What it does | Grade | In Horizonte |
|---|---|---|---|
| **Half-life regression** (Duolingo, Settles & Meeder 2016) | Each word has a half-life h = 2^(Θ·x) learned from features of your history; recall p = 2^(−Δ/h). It cut prediction error by more than 45% against baselines and raised daily engagement 12%. | A | The encounter words already use a half-life model: a good pick doubles h, a miss halves it, a tap shrinks it (`P108`). The Director picks lines by that p. |
| **FSRS** (Ye; in Anki since 23.10) | Three numbers per item: difficulty D, stability S, retrievability R = (1 + 19/81 · t/S)^−0.5. Schedules each review for a target retention, often 90%, with weights fitted to your own reviews. | A | Already the coach's memory model (coach73, fluency-model.md). |
| **Birdbrain** (Duolingo) | Logistic regression in the IRT family: chance of a right answer from learner ability minus exercise difficulty, and difficulty is the sum of its features (word, exercise type). Updates both after every answer and builds lessons at the right difficulty. A/B tests say learners learn more. | A (Duolingo blog, IEEE Spectrum) | Already the coach's Elo/Rasch θ and per-item b (HZbr90). s117 stopped glossed answers from counting as cold, which was inflating θ. |
| **Knowledge tracing** (BKT, DKT) | Skill-level mastery tracking. On Duolingo data, pairwise feature models beat deep ones ("deep does not help much"). | A/B | No change. The interpretable models the game uses are the right call. |
| **Spacing, retrieval, interleaving** | Spacing g = 0.74 and retrieval practice g = 0.50. Interleaving helps overall (g = 0.42) but was **negative for word material** (g = −0.39). | A (meta-analyses) | The Director spaces lines (one per line per day, older places first) and uses retrieval (no gloss on Recuerdos). It doesn't interleave different word sets on purpose, which matches the evidence. |
| **Comprehension coverage** (Hu & Nation 2000) | Text is understood unaided at about 98% known words. | A | Already the weave (narration density follows per-word comprehension). |
| **Speech recognition for speaking practice** | Offline ASR in the browser: vosk-browser (Kaldi in WebAssembly), with a small Spanish model of about 40 MB. It returns text, so pronunciation scoring has to be built on top. | A for the library; C for the model size | **Not built.** The 🎙 rounds still use self-rating. Adding this needs a model download and a microphone permission: your call. |

## 3. Engagement and "addictive" mechanics

| Mechanic | Evidence | Grade | Horizonte decision |
|---|---|---|---|
| **Variable-ratio rewards** | The strongest schedule for persistent behaviour. 85% of top-grossing mobile games use it. Loot-box spending correlates with problem gambling. | A | **Kept, by your choice** (s118 restored chance rewards). Kept humane: no real money, odds shown in the Director (🎲 Suerte a la vista), droughts capped by PRD and pity. |
| **Near-miss displays** | Near misses light up reward circuitry and raise the urge to keep playing, but only when the player feels in control. On random outcomes they carry no information. | A (Clark et al. 2009) | **Not added.** No "so close!" on random rolls. On skill moments, the near-miss lines (playa/plaza, limones) teach something real, which is the good kind. |
| **Goal-gradient effect** | People speed up as a reward gets close (café loyalty card study). | A (Kivetz et al. 2006) | **s119:** a priority bark fires when one mission is left ("¡Te falta solo una misión hoy!"). The Director chip shows n/total. |
| **Endowed progress** | A card that starts with real progress gets finished more (34% vs 19%). | A (Nunes & Drèze 2006) | **s119:** "🧭 Abriste el plan de hoy" is mission 1 and is ticked when Emily's morning brief plays, so the day starts at 1/4. |
| **Streaks and loss aversion** | Duolingo: streak 7+ learners are 2.4× more likely to return the next day (correlational); slack beats rigid rules. An 859-design review argues missing a day barely affects habits. | A (Duolingo, own data) / B | Days never reset (s114). **s119:** a weekly goal with slack, any 5 of 7 days, counted per calendar week, with no loss message. |
| **Collection** (Pokédex) | Completion drive from a visible, finite set. | B | **s119:** 📒 Álbum de recuerdos. Each place lists its lines, a line counts once you get it right, and a full place earns ⭐. |
| **Dark patterns to avoid** | Energy timers, FOMO events, pay-to-skip, social obligation, persistent worlds that decay while you're away. All are linked to problem play in surveys; gaming disorder is in ICD-11. | A (correlational) | **Not added.** Nothing decays while you're away, and nothing is sold for real money. |

## 4. What s119 changes in the game

1. **Director pacing cycle** (build, peak, relax) driven by your last Recuerdos, with a 🔥 Reto at the peak and a calm stretch after it. The panel shows the current phase.
2. **Priority barks** that react to what just happened (vehicle earned, cold recall, find, place done, one mission left), each with its own cooldown.
3. **Endowed progress:** opening the plan is the first mission.
4. **Weekly slack goal:** any 5 of 7 days, shown in the panel.
5. **Memory album** by place, with ⭐ for a full place.
6. **Bad-luck protection (PRD)** on the four restored chance rolls, plus **odds shown** in the panel (current crit and jackpot chance, care-package pity count).

## 5. Left for you to decide

- **Offline speech recognition** (vosk-browser plus a Spanish model of about 40 MB) to check the 🎙 lines instead of self-rating. It needs a model download and a microphone.
- **New situations on return visits** (the kiosco runs out of eggs, Bazurto raises prices). These need new voiced lines, which means paid ElevenLabs generation.

## Sources

- Settles & Meeder 2016, half-life regression: https://preview.aclanthology.org/fix_video/P16-1174.pdf
- Duolingo, how we learn how you learn: https://blog.duolingo.com/how-we-learn-how-you-learn
- FSRS overview: https://domenic.me/fsrs/ · Anki FAQ: https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm · Implementing FSRS: https://borretti.me/article/implementing-fsrs-in-100-lines
- Duolingo Birdbrain: https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain · IEEE Spectrum: https://spectrum.ieee.org/duolingo
- Knowledge tracing survey: https://arxiv.org/pdf/2105.15106 · Deep factorization machines for KT: https://arxiv.org/pdf/1805.00356
- Booth, The AI Systems of Left 4 Dead (GDC 2009): https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf · L4D2 Director scripts: https://developer.valvesoftware.com/wiki/Left_4_Dead_2/Scripting/Director_Scripts · modl.ai on the Director: https://modl.ai/?p=1984
- RimWorld storytellers: https://rimworldwiki.com/wiki/AI_storyteller · raid points: https://rimworldwiki.com/wiki/Raid_points
- Hunicke & Chapman, Hamlet: https://users.cs.northwestern.edu/~hunicke/pubs/Hamlet.pdf
- Dota 2 pseudo-random distribution: https://liquipedia.net/dota2/Random_Number_Generation · https://dota2.fandom.com/wiki/Pseudo-random_distribution
- Genshin pity analysis: https://www.hoyolab.com/article/497840
- Hades dialogue and narrative: https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death · https://media.gdcvault.com/GDC+2021/Scott+Parker+GDC+Narrative+Review+2021.pdf
- Pokémon catch rate: https://bulbapedia.bulbagarden.net/wiki/Catch_rate
- Interleaving meta-analysis (Brunmair & Richter 2019): https://pubmed.ncbi.nlm.nih.gov/31556629/ · retrieval and spacing evidence: https://pmc.ncbi.nlm.nih.gov/articles/PMC10950551
- Clark et al. 2009, near misses: https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737
- Kivetz, Urminsky & Zheng 2006: https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal · Nunes & Drèze 2006: https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf
- Duolingo streak research: https://blog.duolingo.com/how-duolingo-streak-builds-habit · https://blog.duolingo.com/improving-the-streak · 859 streak designs: https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs
- Dark patterns in games: https://policyreview.info/articles/news/unmasking-dark-patterns-video-games/1739 · DiGRA content analysis: https://dl.digra.org/index.php/dl/article/download/2764/2748/2808 · compulsion loop: https://en.wikipedia.org/wiki/Compulsion_loop
- vosk-browser: https://github.com/ccoreilly/vosk-browser
