# Dre project board

Dre has been project lead since 2026-12-24. He stays on until the user says stop, and on 2026-12-24 the user confirmed "take over the project to completion". The latest ship is **s148** (2026-12-18, commit defd88c).

**Priority (user, 2026-12-24):**
1. Fun.
2. Consistent, and the quickest way to learn.
3. Everything else.

**Standing direction (2026-12-24):**
- Progress is linear, fun, and teaches fast and accurately by stealth, like a video game, never like school.
- One partner creature, with new catches worth switching to.
- The Nivel stays honest. When old saves move to the new rubric it may drop; the user said "Yes, keep it honest".

**Done means:** the creature game is complete and fun (catch, one deep partner, evolve, gyms, Elite Four, post-game). Every screen passes the Deck UX bar, the full suite is green, and Dre's scorecard is at par with real evidence.

## Now (2026-12-24)
- **s149 candidate:** build180 = s148 + fx169a–g + fx171a/b + cr170a/b. The build is green (parses, no ILR, LINT OK) and suite180 is running.
  - Failing so far: fx169a, fx169c, fx169e (crash), fx171a, fx165a, fx164c, fx164d X1, fx164e2, fx164f, fx163c, fx162a and fx161a.
  - Next: rerun these with the fixed test browser (cdp150/smoke72 now pass --disable-extensions). Then update the tests that check old behaviour on purpose, and fix real regressions.
- **One partner** (the cr170 agent is reworking cr170a/b): no in-fight relevo, deep creature kits, catch-up levels, shared XP, and gyms that telegraph their type.
- **tw172a twists** (agent): rare encounters, mid-fight events, route events, gym and rival twists, branching evolutions.
- **rb172a rubric v3: DONE** in out/r172.html (19/19).
  - 10 linear Niveles, each with quest-style misiones anchored to CEFR/ACTFL can-do bands. Band names never appear in the UI.
  - Honest evidence: 2+ days, no assisted, recent or luck credit.
  - One source of truth, HZrub172, which fixes the map/menu step bug.
  - Still to do: fix fx169c D7 and fx171b M1 to use next0(), and mark fx169f L1/L5–L7/L12 as replaced.

## Next
1. Ship s149 when green: RELEASE → s149, write ship149.ps1, then auto-delete old out/ copies.
2. Integrate s150 in this order: fx171b → cr170a/b (one partner) → tw172a → rb172a. Then a full build, the suite, and Dre's playtest with screenshots for the user.
3. Voice re-records:
   - Emily's opening «¡Bienvenido a Cartagena! ¿Estás listo?» (Luna; V_intro clip 16.63–19.59 s).
   - b_pme «Comimos pescado frito y patacones.» / «Sí, me encantó. Nadamos en el mar.»
   - boss_14 «Se rio».
   - The 8 s148 lines.
   - The twists lines, after the advisor checks them.
4. Creature phase 2: more routes and leaders, the rest of the 24 creatures, palabras vivas.
5. Leftovers:
   - the lesson-0 countdown premise;
   - the 21 «means?» cards;
   - the blank letter chips on the campaign answer buttons;
   - «👂 En la casa» on lines with no known speaker;
   - the team and Barriodex screens' empty lower half.

## Decided by Dre (the user said "ask dre", 2026-12-24)
- **Shop:**
  - Crates go on the shelves for pesos: cosmetics and consumables only, odds shown up front, a pity guarantee, no near-miss animation.
  - No scratch cards.
  - A knockout no longer takes back the fight's pesos.
- **Rina and Tachi in Cartagena** happens during their visit, with an unvoiced framing line on each scene.
- **The «señor» in the parents scene** is the neighbour hosting the lunch, never Baye.
- **Falso Amigo** gets a real false friend, «¡Qué pena con usted!», with a new clip and new reply options. The advisor is checking it.
- dz172a (agent) builds the shop, knockout and framing changes.

- **2026-12-25, dz172a follow-ups (Dre):**
  - Remove Baye's rounds (and Fredo's «con mi papá») from scenes with Rina.
  - ci2: remove «Él vive en otra casa».
  - Re-record «la casa de la señorita Rina» (ci2) and «la casa de Tía Tachi» (ev_novena) with visit-framed text.
  - Hide «Raspa y gana».
  - Keep withholding XP after a KO.
- **La escalera v3 polish (Dre's look):** it still reads a bit like a report card («aciertos», the «Pasos» list). Cut it down to the next goal plus the misiones as quests.

## Blocked / waiting on the user
- Nothing right now.

## Done
- 2026-12-24:
  - The Dre skill moved into the repo with the gamedev toolkit.
  - fx169d learning loop (voiced cards, prompts that match their answers, bigger screens).
  - fx171a/b declutter (one next-step card, slate bubbles, a route that matches the goal).
  - cr170a/b creature slice (fills the Deck screen, the first catch is new, honest catch odds, every answer teaches, catch juice).
  - 12 v170 clips recorded, advisor-checked, and embedded in the HTML.
  - Rubric v3.
  - Found the cause of years of flaky pad tests: machine-wide Edge extensions opening tabs.
- 2026-12-18: s148 shipped.

## 2026-12-25 s150 shipped
- Done: s150 console-indie pass shipped (59/59 tests).
- Now: s151 workflow (Islas fx175a, fx176a-d), algorithm workflow (fx177*).
- Next: title card wordmark «Horizonte Sprint» missing in the live build (un174d); creature hub unreachable from the menu until fx176a lands.
