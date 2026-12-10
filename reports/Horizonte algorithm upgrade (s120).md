# Horizonte s120: algorithm upgrades and a Director that runs them

Built on 2026-12-10 from a research pass and a review of the pasted analysis of the s119 code.

## The pasted analysis, checked against the code

| Claim | Verdict |
|---|---|
| Memory is one half-life per item, `recallP = 2^(−Δ/h)` | **True** (learning-js section 1, based on Settles & Meeder 2016). |
| Review pulls items under 0.80; the direction queue keeps items under 0.75, sorted by distance to 0.55; wild fights every 12 steps | **True.** All four were hard-coded. |
| Confusions are logged in `LM46.conf` but don't shape the choices | **True.** The log lives in `st.lm.conf`. |
| Suggested FSRS weights are FSRS-4.5 | **True.** They match the published defaults. |
| Its initial-difficulty line `w4 − e^(w5·(g−1)) + 1` | **Wrong for 4.5.** That is the FSRS-5 formula. FSRS-4.5 uses `w4 − (g−3)·w5`, with mean reversion to w4. s120 uses the 4.5 formula throughout. |
| Replace monkey-patching with an event bus | **Partly done.** An answer bus now exists (`HZbus`); the older wrappers stay, because rewriting 100 build steps would risk everything for little gain. |

## What s120 adds

### Algorithms (tools/fx120_rt.js)

1. **FSRS-4.5 memory.** One card per item tracks difficulty, stability and retrievability. It covers lessons, scenes, Recuerdos and 🎙 lines. `recallP` now returns FSRS R. Old half-life records seed the new cards (S = 0.152·h, the 90% point), so existing saves carry over.
   - Simulated: R is 0.900 when t = S.
   - On-time reviews grow stability 14 → 47 → 140 → 377 days.
   - A lapse shrinks stability (to about 17 days) instead of wiping it.
2. **Per-skill ability with uncertainty.** Four skills: escuchar, leer, usar and decir. Each is an Elo/Rasch estimate whose step size shrinks with evidence but never reaches zero, so it can still follow real change. Uncertainty is ±1/√(information).
3. **Knowledge components.** 14 tags (numbers, usted, ser, estar, tener, por/para, questions, past tense, gustar, costeño, food, directions, money, greetings) are tagged by rules from the Spanish. Success and failure are counted per tag, PFA-style.
4. **Confusion-aware distractors.** If you picked a wrong option before, that option stays in the choices for that item. That is retrieval practice aimed at your own mistakes. Tested: present 10 of 10 times.
5. **Event bus.** Every answer emits one `answer` event with its kind, skill, tags and FSRS state.

### The Director's brain (tools/fx118_rt.js)

- **Knobs it turns every tick** (the old fixed values are the defaults):
  - **Retention target:** 0.85 with a big backlog (more than 40 due), 0.92 with a small one (fewer than 10), else 0.90.
  - **Review threshold:** the retention target minus 0.10. The direction queue uses the target minus 0.15.
  - **Sweet spot for the direction queue:** 0.70 relax, 0.45 peak, otherwise 0.50 / 0.55 / 0.65 by accuracy.
  - **Wild-fight interval:** 18 relax, 8 peak, otherwise 12 steps.
- **Repair actions**, scored with multiplied considerations and Dave Mark's compensation factor. It runs the best one above 0.35, at most one every 20 s:
  - Bring back an item you mixed up at least twice.
  - Put a line from your weakest grammar or vocabulary tag into review: the weakest one you've met, else a new one.
  - Nudge speaking when 🎙 lags reading.
  - Suggest a break after 25+ minutes with falling accuracy.
- **Recuerdo choice** uses the line's FSRS R and boosts lines with weak tags.
- **The 🧭 panel shows its thinking:**
  - a bar and ± uncertainty for each skill;
  - the current knob values and backlog;
  - the tags to strengthen;
  - the last decisions, each with its reason in Spanish and English.

## Tested in the browser (fresh save)

- Modules load, and answers through the real `record()` create FSRS cards, update leer ability and its uncertainty, and tag grammar.
- In the relax phase the brain set the sweet spot to 70%, a fight every 18 steps and 92% retention.
- It brought back a line confused 3 times and logged why.
- When reading was far ahead of speaking, it logged a speaking nudge, which drives a 🎙 bark.
- When accuracy fell, it retuned to a 65% sweet spot and logged it.
- The Director waits while a dialogue or the stopping card is open.

## Sources

- FSRS algorithm and formulas: https://expertium.github.io/Algorithm.html · https://borretti.me/article/implementing-fsrs-in-100-lines · benchmark: https://expertium.github.io/Benchmark.html
- Pelánek 2016, Elo in adaptive learning: https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf · dynamic K: https://research.tilburguniversity.edu/en/publications/balancing-stability-and-flexibility-investigating-a-dynamic-k-val/
- Performance factors analysis: https://digitalcommons.memphis.edu/facpubs/8350 · https://arxiv.org/pdf/1501.02732.pdf
- Utility AI and response curves: https://en.wikipedia.org/wiki/Utility_system · https://carloslab-ai.github.io/UtilityIntelligence/UtilityIntelligence/considerations/
- ZPD bandits (considered, not used: with a single learner and few activities, a deterministic utility score is clearer): https://arxiv.org/pdf/1310.3174
