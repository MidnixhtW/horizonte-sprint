## Dre's playtest S2: s127 (2026-12-11)

**One-line take:** "Day 1 of La Campaña finally feels like a game day with a debrief, not a worksheet. Then I hit a 19-line listening wall with nothing to do but press A, and the ear pillar gave me credit for reading."

**Scorecard:** Fun 3 · Clarity 4 · School-feel 3 · Learning yield 3 · Progress visibility 3 · Deck feel 4 · UX quality 3 · Code health 3

- **Fun 3:** the opening, the walk-to-step, the secret and postcard pickups and the Árbol are good. The Escucha block is a dead zone.
- **Clarity 4:** «Siguiente paso» plus the gold Día chip always told me where to go. One button lied about its key (bug 2).
- **School-feel 3:** "¿Lo reconoces? · quick check" and four rounds of the same prompt felt like a quiz. The Árbol recasts, where nobody punishes you, felt like a conversation.
- **Learning yield 3:** 15 new phrases met. Lots moved to stage 3, nothing to stage 4. That's honest for one day.
- **Progress visibility 3:** the Informe del día is excellent. Hackeo's "you can read ~1,200 words" after six answers and the Oído pillar's "de memoria" both run ahead of the truth.
- **Deck feel 4:** the smallest text I measured on Escucha was 12 px, and every screen I opened was readable at 1280x800. I drove it with the keyboard-as-pad, not a real Xbox pad.
- **UX quality 3:** feedback is good, but a toast covered dialogue text, a key hint was wrong, and presses were eaten during audio.
- **Code health 3:** one real scoring bug, plus leftover strings from older steps.

**Side-quest progress:** Last session I could pick -ción cognates and «¿Me regala…?». This session I picked up the rescue lines (¿Me repite? / ¿Me repites? / Más despacio / ¿Cómo así? / Todavía estoy aprendiendo), «¿Y usted?», «mijo», «¡Ajá! ¿Qué más?» and «Me fue bien», all at Understood (3). I still can't read «No entendiste lo que te dijeron» without the English. I answered «¿Cómo estás?» with «Me fue bien», which was wrong. -ción came back easily, but the Hackeo menu showed me the rule right before, so it isn't proof I remembered it.

**Exposure / Retention / Application:** 17 → 32 · 3 → 3 · 0 → 0. Day 1 asks for no speaking, so Application staying flat is expected, not a bug.

**Rank and Brújula:**

| | Game | Dre's record (brujula.js) |
|---|---|---|
| Start | 🎖 Turista · 0 FP | Nivel 1B · θ 0.26 · 0+ · FI 17 |
| Middle | Turista · 4 FP · Oído 4/250 "2 de memoria" | |
| End | Turista · 5 FP · Nivel 1C | Nivel 1D · 25 answers · θ 0.94 · internal 0+ · acc20 95% · not ready · FI 24 |

They agree on the band, and the rank is honest: still Turista, with 0/5 answers from memory. The exception is the Oído pillar. It owns two lines I answered with «Ver texto» (text shown) and a Hackeo ear round I solved by reading the options (`st.p122.pl.oido.own`).

### Session log
1. **0:00 [Player]** Emily's intro with tiny English sub-lines. Warm and fast. «¡De una!» is a great button.
2. **0:01 [UX]** The map toast says «Pulsa X…». s126 changed «pulsa» to «toca» elsewhere, so this one was missed.
3. **0:02 [Player]** On the auto-walk to Emily I picked up Postal 1/10 on the way. Love it.
4. **0:03 [Learner]** Frases: four cards with English, tap to hear. Good input.
5. **0:04 [Learner/Tester]** Check: «No entendiste lo que te dijeron.» four times out of six, always with «Con permiso» and «¿Y usted?» as the wrong options. I solved most of them by elimination.
6. **0:06 [Tester]** On the ✅ card, «🧭 Vamos (X)»: X does nothing, and A closes it to the map without walking. Then I had to press X again.
7. **0:07 [Player]** A secret (egg arepa) and a +$25 phrase stop the auto-walk twice. The discovery is fun, but I have to restart the walk.
8. **0:08 [Learner/UX]** Escucha, 19 lines, each one followed by "Tú dirías". There's no task, so I mashed A. Presses during the audio are dropped with no feedback, and 10 presses moved me forward once.
9. **0:12 [Learner]** Oído y yo: "which pet name did you hear?". With no sound I used «Ver texto», and then it's just matching words. The «ehtá» item shows the example sentence with «está» written out, which gives away the answer.
10. **0:14 [Player/Learner]** Árbol with Rina, Tía Tachi and the cousins: «Casi… la charla sigue igual» when I missed. No punishment, just the right line. This is the best part of the day.
11. **0:16 [Player]** Informe del día: "11 of 14 right first try", lines to hear again, they come back tomorrow. Excellent debrief.
12. **0:17 [UX]** Back on the map, a toast covers the end of Xolo's line («se come lo…»), and the HUD suddenly shows hearts, streak, coins and Mandados.
13. **0:18 [Tester]** «+40 XP» in the Informe and «⭐ XP 2 🎉 · XP 2: $118 in pesos» on the walk. The old XP is still talking.
14. **0:19 [Learner/Tester]** Hackeo 6/6, then «Ya puedes leer ~1,200 palabras». I can't read 1,200 words.

### Player lens
The loop is right: walk, do one step, debrief, more map. The Árbol is Baldur's Gate in miniature: family lines, three replies, and a recast instead of a fail. Secrets and postcards on the walk give the overworld a reason to exist. The weak link is Escucha: 19 passive lines in a row is a cutscene with no skip and no verb. Pokémon would make me *do* something with each line.

### Learner lens
- **Taught, then tested fairly:** the Frases cards, then the check. The Árbol gives real comprehensible input with a recast.
- **School moments:** "¿Lo reconoces? · quick check" and the repeated «No entendiste» prompt felt like a quiz. Escucha felt like a lecture.
- **Progress shown:** the Informe del día is honest («⭐ 0 tuyas · owned»). The Hackeo word count and the Oído "de memoria" count aren't.

### Tester lens / bugs
1. **Ver texto counts as remembered by ear.** Oído y yo → press «👁 Ver texto» → pick «mijo» → El Parche shows «Oído 4/250 · 2 de memoria», and `st.p122.pl.oido.own` holds both mijo lines.
   - Expected: answers made with the text shown count as assisted and own nothing.
   - Cause: `tools/p122_campana.js:pickCheck` (line 558) uses `const kind=q.line&&!K.eye?"audio":"cold"`. With the eye on, the answer is reported as **cold**, the strongest "from memory" kind.
   - Test: in `p122_campana_test.js`, answer an oid item with `chk.eye=true` and assert the reported kind is `assisted` and the Oído pillar's `own` is unchanged.
2. **«Vamos (X)» ignores X.** Finish a step → on the ✅ card press X → nothing happens. Press A and the card closes to the map, but there's no walk.
   - Expected: X (or A on the focused button) walks there.
   - Cause (suspected): the overlay's key handler doesn't route X to `data-cp="go"`.
   - Test: a smoke step that presses X on the done card and asserts auto-walk started.
3. **Same check prompt four times.** Every rescue line uses one situation text, so the frases check repeats «No entendiste lo que te dijeron» with the same two distractors.
   - Cause: `FNSIT.rescue` is a single string, and distractors are drawn from the same small day pool.
   - Test: assert that no situation text appears more than twice per check.
4. **The ear-drill example leaks the answer.** «En la Costa oyes «ehtá». ¿Qué es?» shows «¿Y allá cómo está el clima?» as plain text.
   - Expected: the example is audio first, or the target word is masked.
5. **Old XP strings remain:** «+40 XP» in the Informe, and «⭐ XP 2 🎉 · XP 2: $118 in pesos» as a toast.
6. **«Pulsa X y te llevo hasta allá»** (`tools/fx123.js:7` writes it) is not «toca».
7. **The area label reads «CENTRO COSTEÑO ADOPTIVO · YA CONVERSAS»** on a Turista's first walk. It uses a rank name (rank 5) as a place label, which reads like a rank claim.
8. **Not checked this session:** a battle, a story, the menu, Day 17 (the new Maronite lines, which need saved dates moved forward), and a real Xbox pad.

### UX lens
- **Escucha → Hodent, engage-ability (no meaningful action) and feedback.** Dropped presses during audio feel like lag. Fix: one tiny verb per line (tap the picture it matches, or "did they ask or tell?"), cap a block at 8 lines, and buffer one A press.
- **Map toast over dialogue → Nielsen #1, visibility.** Xolo's text was clipped by the «Ruta lista…» toast. Fix: keep toasts out of the dialogue box rectangle, or queue them until it closes.
- **Key hint mismatch → Nielsen #4, consistency.** «(X)» on a button that X doesn't trigger.
- **Measured:** the smallest visible text on Escucha was 12 px at 1280x800. I found no contrast failures on the screens I read.
- **HUD jump after Day 1:** hearts, streak (🔥 0), coins, Mandados, Tierras and Viajar all appear at once. That's a lot to hold. Stage them over Day 2–3.

### Code lens
- **must-fix: `p122_campana.js:pickCheck`.** Assisted answers are reported as `cold`, which inflates the Oído pillar and the coach's θ. Smallest fix: `kind = K.eye ? "assisted" : (q.line ? "audio" : "cold")`, plus the test in bug 1.
- **should-fix: `p122_hack.js` (line 154, `reachN`).** It shows "~200 words per answer" as fact. Make it a range tied to the rules unlocked ("this rule opens about 1,000 words"), not to answers given.
- **should-fix: data, `FNSIT` in `p122_campana.js`.** Situation prompts belong per phrase in `mi_espanol.json` (a `sit` field), not one per function. That's Replace Conditional with Data.
- **nit: string leftovers across steps** (`fx123.js` «Pulsa X», the XP toasts). Each fixer patched its own screens. A one-line grep test in `checkbuild` for «Pulsa », «XP » and old area labels would lock it in.
- **Health:** the Campaña module is well tested (30 days walked by the test), but its tests check the data, not the scoring kinds. The riskiest step is `p122_campana.js`, because every pillar and rank reads what it reports.

### Top 5 fixes, ranked
1. **Report «Ver texto» answers as assisted** (bug 1). The rank and FP must stay honest, or the whole Parche system means nothing.
2. **Give Escucha a verb and a cap of 8 lines.** That turns the dead zone into input he actually engages with.
3. **Vary the check situations and distractors** (bug 3), so recognition is real, not elimination.
4. **Wire X on the «Vamos (X)» card, and keep toasts off the dialogue box.**
5. **Sweep leftovers:** the XP strings, «Pulsa X», the rank-named area label, the «ehtá» example leak and the Hackeo word count.
