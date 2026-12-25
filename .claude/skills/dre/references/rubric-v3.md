# Rubric v3 (La escalera by misiones): Dre's reference

Copied from out/briefs/rubric172.md (sections 2-4), s172. Use this when judging progress, ranking a playthrough or reviewing the escalera. Supersedes the v2 seven-proofs rubric (out/briefs/rubric169.md). Code: window.HZrub172 (tools/rb172a_rt.js); table: tools/rb172a_rubric.json. Sources and the validated-vs-designed split are in the brief, section 1.

## 2. Design goal from the user: linear, fun, fast and accurate

The user said: "make sure the progress is linear, fun, and genuinely teaches you spanish quickly and accurately. Not like a school, like a video game that tricks you into learning spanish by having fun."

- **Linear (a badge route).** There is one path: Nivel 1 → 10. Each Nivel is a zone of 4 escalera steps with 3-4 **misiones** (quests). The misiones are the can-dos. There is always **one next goal**, computed in one place (`HZrub172.goal()`). The map header, the ☰ menu, La escalera, «Siguiente paso», the Brújula card and the creature route all read it. Nothing branches and nothing competes.
- **A game, not a school.** No grades, tests, "lessons" or report-card words. A misión reads as a quest («Tu primer pedido», «¿Ya comiste?»). Proof happens inside play: creature fights and catches (audio and picture picks), family talks and kiosco replies (prod), stories, Retos. A Nivel-up is a boss or gym moment (the Sin red jefe) or a celebration, never an exam. «Prueba de nivel» becomes «Reto de nivel».
- **Quick.** Thresholds are small at first (Nivel 1: 4 right on 2 items, on 2 days). Every session shows a visible win: misión pips fill, and «¡Lista por hoy!» appears when a misión only needs another day. Nivel 1 can be done on day 2. Early Niveles take about 2-3 sessions each. Later Niveles take longer because real spacing (2-3 day gaps) is what makes it stick.
- **Accurate.** Credit comes only from independent answers (no help, no "recent", no context hints, no luck), with chance correction and a re-check on a later day. Correct Costeño only: lines are from the family table, and nothing uses the banned forms (lint_banned).

## 3. Rubric v3

### 3.1 Levels → bands → misiones (the table)
Speaking (💬) misiones wait until the Nivel's listening (👂) misión is done. Their evidence still collects. "Proved by" names the in-game content whose answers count. Answers count for a misión when the item belongs to one of its steps (esc91 step patterns). Creature reply invites count through the species' step.

| Nivel | Band (UI) | Internal band | Misiones (👂 by ear, 👀 you get it, 💬 you answer) | Evidence needed per misión | Proved by |
|---|---|---|---|---|---|
| 1 | Primeros pasos | Pre-A1 (ACTFL Novice Low/Mid): recognises very short, slow, everyday words with picture support | 👂 Colores y números al oído (st 1-2) · 👀 Letreros del mercado (3-4) · 💬 Tu primer pedido (1-4) | 4 right, 2 items, 2 days, 20 h, cc ≥ 0.50 | creature fights and catches on the first route, market picture picks, kiosco «¿Qué vas a querer?» |
| 2 | Primeros pasos | A1 low (NM-NH): familiar words and very basic phrases about self, family and surroundings | 👂 ¿Dónde está? (5-6) · 👀 Quién es quién (7) · 👀 El cuerpo y la ropa (8) · 💬 Saludas a la familia (5-8) | 4 / 2 / 2 days / 20 h / 0.50 | house talks with Rina, family photos, creature picks |
| 3 | Ya te defiendes | A1 (NH): short simple questions and statements on immediate needs, spoken slowly | 👂 ¿Ya comiste? (9) · 👀 Tengo que, puedo (11-12) · 💬 Pides en el kiosco (9, 12) | 5 / 3 / 2 / 20 h / 0.50 | lunch scene, kiosco order, plan talks |
| 4 | Ya te defiendes | A2 low (Intermediate Low): phrases and frequent words on very familiar topics (plans, time, weather) | 👂 Los planes de mañana (14-15) · 👀 El día de la casa (13, 16) · 💬 Cuentas tu día (13, 14, 16) | 5 / 3 / 2 / 20 h / 0.55 | Baye's plans, weather barks, daily-routine stories |
| 5 | Ya conversas | A2 (IL-IM): the main point of short, clear everyday exchanges | 👂 Gustos y dolores (17) · 👀 Mejor y peor (18-19) · 💬 Dices qué te gusta (17, 19) | 6 / 3 / 2 / 20 h / 0.55 | terrace talk, dominoes, pharmacy |
| 6 | Ya conversas | A2+ (IM): short narratives and descriptions of past events, clearly spoken | 👂 Lo que hizo Tachi (22-23) · 👀 Cartagena antes (21, 24) · 💬 Lo que hiciste ayer (21-22) | 6 / 3 / 2 / **44 h** / 0.60 | Tachi's stories, Baye's old-Cartagena tales |
| 7 | Hablas con soltura | B1 low (IM-IH): main points of clear talk on familiar matters, short connected stories | 👂 ¡Ven, mira! (26) · 👀 Un cuento con partes (25, 28) · 💬 Dámelo, se lo di (26-27) | 7 / 4 / 2 / 44 h / 0.60 | quick barks in the barrio, multi-part stories |
| 8 | Hablas con soltura | B1 (IH): opinions, wishes and advice in familiar talk | 👂 Quiero que vengas (31) · 👀 Consejos (32) · 💬 La cosa que… (29) | 7 / 4 / **3 days** / 44 h / 0.60 | Emily's invitations, family advice, explain-around-a-word talks |
| 9 | Como en casa | B1+ low (IH-AL): plans and hypotheticals at the table, with details | 👂 Si tuviera… (33-34) · 👀 Se me cayó (35-36) · 💬 Qué harías tú (33-34) | 8 / 4 / 3 / **68 h** / 0.65 | dinner-table scenes |
| 10 | Como en casa | B1+ (AL): everyday family talk with fillers and sayings, at near-normal speed | 👂 Ajá, eche, o sea (37) · 👀 Dichos (38) · 💬 Tu opinión (39) | 8 / 4 / 3 / 68 h / 0.65 | native-speed scenes, sayings, opinion talks |

💬 misiones need ceil(0.75 × N) right (fewer replies are on offer). The full Spanish can-do line for every misión, with its English sub-line, is in `tools/rb172a_rubric.json` (for example «Entiendes cuando Rina te pregunta si ya comiste y qué quieres tomar.»).

**Honest ceiling.** Nivel 10 = B1+ comprehension of the game's Costeño family talk. The game never claims B2, C1 or fluency, and never shows a band code.

### 3.2 The evidence rule (one misión)
From `HZbr90.ans(id, L, ok, kind, opts)`. The kind is already resolved by fx169f's logger: help mode, glossing or showing English in the last 20 s makes it `help`. An item first seen less than 20 min ago, or last asked less than 2 min ago, makes it `recent`.

1. **Counts:** `audio` for 👂; `cold` (alias earned) or `audio` for 👀; `prod` for 💬. **Never counts:** `recent`, `help` (assisted), `context`, `luck`. Answers with fewer than 2 options are not graded. A right pick from 2 options counts 0.5.
2. **Ticked when all hold:** weighted right ≥ N; distinct right items ≥ K (capped at the step's authored items, minimum 1); right answers on **≥ D different calendar days**; the last right answer is at least **gap_h** after the first (the spaced re-check); guess-corrected accuracy `cc = (acc − g)/(1 − g)` over the last 12 counted answers (g = mean 1/opts) ≥ the bar.
3. A ticked misión **stays ticked**. Misses never untick anything, never lower a Nivel and never cost progress.
4. A misión whose steps have no authored items yet shows «Pronto · coming soon». It does not block the Nivel, it is listed as a content warning (`HZrub172.warnings()`), and it is never shown as done.

### 3.3 Nivel, the next goal, the boss
- **Nivel** = the first Nivel whose misiones are not all done. A Nivel can only follow the one before it.
- **Boss Niveles** (2, 3, 4, 5, 6, 8, 10, the Sin red ranks 1-7): with the misiones done, the Reto opens: «⚔ Reto: gana a <jefe> y abres Nivel n+1». Winning is the Nivel-up (fx162a's banner). Niveles 7 and 9 open with the misión, plus a celebration card. A boss already won also works as a test-out floor: the Niveles below it count as passed (an audio-only, no-help win is real evidence).
- **Next goal** (`HZrub172.goal()`), in this order: the boss when it is open; else the first open, ungated misión of the Nivel, at its first step that is below ✓ and not locked (else its first step below ★, else its first step); else the first step of the next Nivel. `next()` is that step number, 1-based; `next0()` is 0-based. Every screen reads these two.
- **Step marks** (· 👀 ✓ ★) are kept exactly as v2 computes them (cr170's evolution gate reads `HZescalera.mark`, unchanged). They are a per-step view, not the headline.

### 3.4 The one headline
**Nivel 3 · Ya te defiendes**, then its misiones (✓ done, pips «3 de 5 · día 1 de 2» for open ones) and the one next goal. No letters, no seven proofs, no FP, no percentage. The Parche rank stays internal (derived from the Nivel; fx122 already never lowers an unlocked rank).

### 3.5 Old saves (v2 → v3), without inflating
Runs once (`st.rb172r.mig`) and never touches anything outside `st.rb172r`. The v2 data stays.
- For every misión that has a step at v2 ✓ or better, and for every misión of a Nivel below the v2 Nivel: **one day of evidence**, dated the migration day. That means the count (N), the v2 right items of its steps (up to K) and the v2 answer window. It still needs a right answer on another day after the gap, so **no misión ticks from migration alone**.
- Sin red bosses already won are kept as the test-out floor (3.3).
- The Nivel shown may be lower than the old «Nivel 3C». A one-time card explains: «La escalera ahora va por misiones. Lo que ya hiciste cuenta: las misiones a medias se cierran otro día.» Content gating (`L`) keeps the higher of the old and new band, so nothing the player could open gets locked again.

### 3.6 One source of truth (code)
`window.HZrub172`: `state()`, `goal()`, `next()`, `next0()`, `mark(n)`, `misiones(nivel)`, `warnings()`, `z` (0-based adapters for fx169c), `_t` (test hooks). The rb172a anchors make every older entry point read it:
- fx169f `nivel169f()` is wrapped, so `HZnivel()`, `HZlabel169f`, `HZnv169f`, `HZnext169f`, `HZescalera.next/mark/steps`, `HZstep169f`, `HZbossReady169f`, `HZrankOf169f`, the HUD chip and the «Siguiente paso» card all carry v3 values.
- `HZesc91.next` (the map header, «Peldaño N») → `HZrub172.next0()`.
- fx169c `fn169c` (☰ menu) → `HZrub172.z` (0-based mark/next), and its proof chips show the misiones.
- La escalera (`HZescalera()`, `.open`, `.openLevel`, fx169f's own `openEsc169f`) → the v3 screen. The El Parche hub boxes and the menu headline (`HZhubFix169f`, `HZheadH169f`) are v3 too.
- Text: «siete pruebas» → «misiones», «Prueba de nivel» → «Reto de nivel».

## 4. What is validated vs designed here
- **Validated (borrowed):** that each band is described by can-dos in this order (CEFR CV, ACTFL), comprehension before production, spaced re-checks over days (spacing and retrieval research), and chance correction for multiple choice (classical test theory).
- **Designed by us (not validated):** splitting Pre-A1…B1+ into 10 Niveles; the Costeño misión wording; N, K, D, gap and cc values; treating game picks as can-do evidence; the boss as test-out. These are the knobs to tune from play data (Dre playtests, then the answer log).
