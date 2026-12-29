# Map: fights, story and jobs (6.4 "Camino Vivo", out/ship_s157.html)

Tags: [R] read in the page source, [M] measured live in headless Edge at 1280x800 on a fresh save, [G] guessed.
Measurement scripts and raw results: C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/plan/play_measure.js, play_measure2.js, play_measure.json, play_measure2.json. Script blocks split out (base64 stripped) in .../plan/play_blocks/ (NNN_id.js; NNN is the block's order in the page).
"Clicks" below are A presses on a button. D-pad moves to reach the button are extra and were not counted.

## 0. Which system answers when (the routing that decides everything)

- Build: tools/arte/chain.js patches cur/arte_base.html with string replaces (arteUI, arteArt, arteLevel, arteLines, arteVoice, arteFix, arteMenu, arteShop, arteClean, arteRelease). Every anchor below is a string a `patch(s)` can hook. [R]
- Three story engines sit on top of each other, each wrapping `talkTo`, `npcHere`, `interact`, `window.HZnext` (X) and `updHud`:
  1. `HZBarrioRebuild` (script `hzr-runtime`): older story "Una carta sin nombre", 6 chapters x 3 scenes, 3 duels. Anchor `const CHAPTERS = [`. [R]
  2. `HZVida` (script `vida-runtime`): the default story "La noche de los faroles", 9 steps. Anchor `const QUESTS_V=[`. Wraps later, so it wins while `st.vida.enabled` is true (fresh save: true). [R][M]
  3. `HZCasa` (script `casa-runtime`): rooms, shop, daily care, cooking, fishing, chats. Its `talkTo` sends non-story people to `openChat`; story people (`HZVida.isStoryNPC`) go to Vida. [R]
- La Campaña (script `p122_campana`, `window.HZcampana124`) is a fourth track with its own route flag `st.nav.cp124`. [R]
- The older story is only reachable from Vida's journal button `classic` ("Historias anteriores"), which sets `st.vida.enabled=false`. With Vida off, talking to Emily opens scene 1 of "Una carta sin nombre" (81 words, 3 replies). [R][M]
- Shared helpers: `openScreen(HZlayer186.tag(fn))`, `HZvoz.page/replay/fresh` (voice), `HZlv186.*` (reports answers to the ladder through `HZbr90.ans`), `gainCash`, `gainXP`, `sfx.ok/no/cash/win`, `save()`. [R]
- `gainCash(100)` adds exactly 100 and `gainXP(100)` adds exactly 100 on a fresh save (no hidden multiplier at the start; `fx().cash`, `hhMult()`, `st.boost` can raise it later). [M][R]

## 1. First launch and "La invitación"

- Intro is the old `window.HZintro` (script `emp-rt`, anchor `window.HZintro=function(){`): 5 A presses reach the map. [M]
- Vida tries to open its own opening 450 ms after load (anchor `setTimeout(()=>{try{const s=S();if(s.enabled&&!s.started&&s.step===0&&mode==="world"&&!dlgOpen&&!held)`) but `HZintro` is on screen, so it never fires on a first launch. `st.vida.started` stays false. [R][M]
- After the intro a dialog says "¡Día 1 de 30, mi amor! Hoy en La Campaña empiezas con Frases nuevas" and the route is set to `{npc:"boone",cp124:"frases",cpd:1}`. The HUD still reads "La invitación · Meet Emily" (from `HZVida.objective()`). [M]
- First X walks the whole way to Emily (pos 17,25 to 18,12 in 2.5 s). Talking to her says «¡Mi amor! Ven, que tengo algo para ti.» and opens Frases nuevas, not Vida's `intro(n)`. Anchor for the campaign hook: `{cp124:s,cpd:n}` and `if(nv&&nv.cp124&&b&&nv.b===b.id)`. [M][R]
- "La invitación" itself (`function intro(n)`) is one line of 26 Spanish words with two replies, both accepted. 113 words on screen with English on, 2 clicks, pays 12 pesos and 12 XP by `progress(title,cash=12,xp=12)`. [R][M]

## 2. Vida story engine (script `vida-runtime`, global `HZVida`, save `st.vida`)

- State: `fresh()` gives `{step,minute,day,weather,points,rep,affinity,mem,clues,spots,perks,gear,equipped,medals,side,sideDay,activity,autoSlots,config}`. `S()` validates on every first read; an unknown `activity.kind` is set to null (anchor `if(!good)s.activity=null`). [R]
- Steps and what each one is (function, pay as written): [R]
  - 0 `intro` talk, 12. 1 `startCafe()` three orders, tips + 10. 2 `jairo` talk, 12. 3 `collect("lantern")` walk to a spot and press A, 30. 4 `startMarket()` basket, 20 + unspent budget. 5 `witness` x3 talks, 6 each + 12. 6 `report` talk, 28 or 18. 7 `startFight()` El Guardián, 45. 8 `finale` talk, 80.
- Whole story played right, start to end: 50 clicks, 745 pesos, 280 XP, level 1 to 4, 18 voice clips, about 1,800 words put on screen. The story's own pay adds up to about 295; the other 450 came from older systems firing underneath: "2 corazones: $40" nine times (friend hearts via `frAct` in `favor()`) and a "Paquetes de provisiones +$130" at the end. [M]
- Six of the nine steps are a single reply with no wrong answer (2 clicks each). Only the café, the market and the fight ask anything. [R][M]
- Autosave: every action calls `persist()`; café, market and fight resume mid-activity from `st.vida.activity` through `routeResume()`. [R]
- Help rule: `autoEnglish()` shows English until 3 assessed attempts are logged (`return attempts<3`), then hides it without notice. Y toggles (`all.english`), X is the hint, LB replays the voice. [R]
- Memory: `remember(id,success,helped)` keeps Leitner boxes 0-5 in `st.vida.mem` with gaps `[0.02,0.25,1,3,7,21]` days. After a full story run every item sat in box 0 or 1 because English was on. [R][M]
- Clock: each step walked adds 1 minute (`arrive` wrapper, `advanceTime(1)`); a day is 1,440 steps or the "Descansar hasta mañana" button / the bed. The whole story ran inside day 1 (16:00 to 16:15). [R][M]
- Random favour: `eventTick()` can start a carry-this-to-that errand after step 2, at most every 35 steps, paying 15 pesos and 12 XP. [R]

## 3. Vida fights: El Vigía, El Farolero, El Guardián

- Data: `const FOES=[` (hp 21/27/34, power 5/6/7), `const INTENTS={charge:...,guard:...,open:...}`, `const FIGHT_OK={charge:["guard","dodge"],guard:["focus"],open:["strike","parley"]}`. Functions `startFight`, `intent`, `resolve`, `fightPage`, `fightEnd`. [R]
- The whole Spanish content of every fight is three fixed sentences: «Se prepara para embestir.» «Se protege detrás de su escudo.» «Baja la guardia y queda expuesto.» Nothing else is ever asked. Tell mix over 360 turns per foe: charge 35-37%, guard 28-39%, open 25-35%. [R][M]
- Moves: Atacar (strike), Defender (guard), Esquivar (dodge), Concentrarse (focus), Dialogar (parley). No face-button shortcuts: `handlePad` maps A to click, B back, X hint, Y English, LB listen. Focus starts on Atacar (measured on turn 1; `focusFirst` picks the gold button after each redraw). [R][M]
- Numbers (as written): player 24 HP (`maxHealth()` = 24 + 4/Vigor level + boots 4 + meal buff + shop "hp" bonus); energy 0-4; strike damage `min(ceil(foeHP/(full?2:5)), 5+2*fuerza+charm+shopAttack+3*energy)`; dodge does 2 and +2 energy; focus +2 energy and +3 HP; a misread costs `max(2, power(+2 on a charge) - retry)` HP, wipes energy and heals the foe `ceil(hp/5)` (`/8` in practice). Peace ends the fight at morale 6 through parley. [R]
- Outcomes on the game's own rules, 30 seeded fights each: [M]
  - Reading the tell every turn: wins 30/30 on all three, 6.1 / 7.3 / 7.3 turns, 0 HP lost. There is no risk left once the three sentences are known.
  - Atacar every turn: loses 30/30 on all three in 4-5 turns; still loses 30/30 in practice mode (retry 3) in 5.5-9.6 turns.
  - Varied but unread moves: loses 30/30. Talking it out: peace 30/30 in 9.5-11.2 turns, 0 HP lost.
- A real run of El Guardián through the page: 7 turns, 15 clicks, 24/24 HP left, about 75-81 words on screen per turn, 9 buttons. Two clicks per turn: the move, then `next` ("Siguiente turno"). [M]
- Feedback on a hit or a miss: a text box (`.vida-feedback ok|no`), the HP bars redraw, `sfx.ok(1)` or `sfx.no()`. The only animation running is the idle bob `vida-float`. No shake, flash, hitstop, damage number pop or pad rumble. A miss calls `navigator.vibrate` once, which does nothing on a Deck pad. Click to redraw: 18 ms. The tell was voiced once in a 7-turn fight; LB replays it. [M][R]
- Practice mode: a loss adds 1 to `st.vida.fightRetries` (max 3) and restarts at once (`fightEnd`, anchor `S().fightRetries=Math.min(3,`). It cuts incoming damage only. It is off in immersion mode. [R]
- Pay: story fight 45 pesos + 45 XP; side "Desafío del vigía" 34 pesos + 30 XP + shop "job" bonus, once per in-game day, foe = `day % 3`. A side run measured 7 turns and +34. Medals "El defensor" / "El pacificador". [R][M]
- Ties: shop bonuses `hp`, `attack`, `calm` and the cooked-meal buff (`HZCasa.mealBonus`, used up on a win) feed the fight. The old `st.hp` / `maxHP()` bar on the map (27 rising to 36 with level) does not; the two health numbers are unrelated. Campaign phrases, creature partners and old gear do not feed it either. [R][M]

## 4. Older fights

- Story duels in `hzr-runtime`: `const DUEL_QUESTIONS=[` (11 questions), `const MOVES={strike:...,guard:...,focus:...}`, `resolveFight`, `duelPage`. Pick a move, then answer a 3-option Spanish question; the enemy's next attack is shown as a number ("Intención enemiga: ataque fuerte · 7 daño"). Golpe every turn loses 20/20 even with every answer right; guarding the strong attacks wins 20/20 in 4-6 turns losing 8-12 of 22 HP. Only reachable with Vida switched off. [R][M]
- Tall-grass battle (unnamed block 1506, `function startBattle(cfg)`, `function wildEncounter()`): every 12th step on a "," tile (anchor `(st.enc113=(st.enc113||0)+1)>=`). 108 of 6,264 map tiles are grass. Opens "El potrero · Etapa 1", 3 questions, four answers on A/B/X/Y, 85-95 words, plus Pista/Truco/Tinto/Xolo items and "¿Hablamos?". A wrong answer plays `shake`, `missflash`, `hurt84` and 3 vibrate calls; `rumble58` does real pad rumble on crits and combos. This is the only fight with juice, and it is live on the default map. [R][M]
- Creature fights and catches (script `cr170a_rt`, `CR170DATA`, `fight170a`, `end170a`): type chart of six "registers", catch chance by rarity 0.45 to 0.08 times a reply multiplier (natural 1.6, stiff 1.2, wrong 0.7), pay 8 wild / 40 rival / 150 leader, with `hs170` hitstop, `crflash`, `crshake` and damage pops. It replaces the wild battle only after a starter is chosen (`started170a()`); a fresh save has none, and nothing in Vida, Casa or La Tienda leads to choosing one. [R][M]
- The six animals sold in La Tienda are a separate system from these creatures. [R]

## 5. Café job (in `vida-runtime`)

- `const ORDERS=[` (8 orders, 6-9 Spanish words each), `startCafe(side)`, `cafePage`, `endCafe`. Story shift = 3 orders (always the first three), side shift = 4 (due ones first). [R]
- Play: read or hear the order, press the items onto the tray (6 item buttons), `serve`, `next`. Story shift measured 14 clicks and 275 words across three screens. First focus is `item-tinto`. [M]
- Success = the tray equals the order (order of pressing does not matter). Words that decide it: sin, con, solo, dos, ni, nada más. Right pays `8 + 2*oficio + shop "tip" bonus`; wrong pays 1 and shows «Casi. Mira el pedido. Era: Tinto, Arepa.» with no second try. [R][M]
- Feedback: `.vida-feedback`, `sfx.ok(1)`/`sfx.no()`, the customer line is voiced. No picture of the drink; icons are ☕ 🥛 ▣ ◉ ◈ 🥖. [R][M]
- Pay: story shift 34 by its own rules (3x8 + 10) and 25 XP; side shift tips + 8 and 20 XP. Also reachable from the café counter in the room (`obj("counter",1,1,"Pedidos","cafe"`, `HZVida.localJob`). [R]
- Market job (`startMarket`, `marketPage`): one spoken request with quantities and a budget; a polite haggle line gives -2 per item. 5-6 clicks, 113-140 words, pays 20 + unspent (24 measured by its own rules). [R][M]

## 6. La Campaña, "Frases nuevas", phrase checks, Repaso

- Script `p122_campana`. Entry `window.HZcampana124=function(n){return open(n)}`; `HZcampana124.today()` returns the day record. Pause menu > Aventura > La campaña (`alma-runtime`, `campaign:()=>call(window.HZcampana124,"camp")`). [R]
- Campaign page: 232 words and 14 buttons on one screen (steps, "te llevo X", Día mínimo, Mapa de Charla, Historias, Kit de rescate, Radio Familia, Mis datos). Day 1 part 1 lists Frases nuevas, Escucha, Oído y yo, Árbol, Tarjeta. Step table anchor `const STEP={`; order anchor `function stepsFor(n)`. [M][R]
- Frases nuevas (`function renderFrases()`): day 1 is 2 batches ("tanda 1 de 2") of 4 cards; a card plays its voice when picked (1 clip measured); then `renderChk` asks "¿Qué dirías?" with 3 options (20 words on screen, English behind Y). A wrong pick shows the right one with a reason («Casi. Cambia "gracias" por "hola".») and adds an "Otra oportunidad" question (count went 1/3 to 1/4). [M][R]
- Check pay: `gainXP(2)` per answer right or wrong (1 for ear items), `sfx.ok(1)` or `sfx.tap()`; no pesos. Day done (`function dayDone(n)`): 40 XP + $20 (day 1: 20 + $10 per part), confetti, a free luck ticket; a repeat day gives 10 XP. The pesos are added straight to `st.cash`, not through `gainCash`. [R][M]
- The batch number is held in the page variable `CP.bi`, not in the save (anchor `if(!CP.bs){CP.bs=batches(n);CP.bi=0}`), which is why a relaunch restarts tanda 1. [R]
- Four separate review stores that do not see each other: [R][M]
  - Menu > Practicar > Repaso = `window.HZrepaso=quickReview` (in `emp-rt`), reads only `st.seen` (old lesson items). After the full Vida story, café, market and a fight it still said "Nada que repasar todavía" (`st.seen` had 0 keys).
  - Vida journal > Mi español > Repasar = `nextReview()` over `st.vida.mem` (8 orders, 2 market lines, 3 tells), 65 words, 3 options. It worked and had items.
  - Older story "Recuerdos" = `recallPage()` over `st.barrioRebuild.memory`.
  - Campaign "Repaso" step = its own queue (`c.queue`, `repasoPlan(n)`), from day 2.
- The ladder (La escalera / Nivel) does hear all of them: `HZlv186.cafe/market/intent/scene/duel/recipe` call `HZbr90.ans` with a level per item (table `const T={"cafe":{` in `arteLevel_rt`). [R]

## 7. La Tienda and daily care (`hz-comercio-core` = `HZShopCore`, pages in `casa-runtime`)

- Catalogue `const items=[`: 26 priced things in 5 tabs. Full price list 5,630 pesos plus 2,115 for all training levels. Effects: `tip`, `hp`, `attack`, `calm`, `job`, `speed`, `meal`; an animal's effect counts only while it walks with you (`bonus()`). [R]
- Daily care: `const CARE=Object.freeze([` (18 prompts), `careQuestion`, `careAction`, pages `shopCareEntry`, `shopCarePage`. Needs an animal out; once per Vida day; 3 questions picked by day and animal. [R]
- Play: 5 clicks in total from the shop (tab, Empezar, 3 answers), about 47 words per question, 3 options. Pay `6 + 2 per clean first try` = 12 at most (measured 12). A wrong pick only says «Casi. Lee la frase otra vez.» and can be repeated until right; the base 6 is never lost. [M][R]
- Feedback: `sfx.ok()`/`sfx.no()`, a notice line, the same still picture of the animal. No voice clip played during care (8 sound plays, 0 voice). The animal does not react, grow or change with care; `careDays` and `careUnaided` are counters shown as text only. [M][R]
- Two of three wrong answers are absurd («Nos metemos en el tráfico», «¡Vete de aquí!»), so the right one is found without reading the prompt. [M]
- Other money sinks: Vida gear `const GEAR_V=[` (35/45/60, in Personaje), pantry items 2-9, house decor 10-20, the classic shop (`fx132shop`/`fx153shop`, button `classic` "Tienda clásica"). Other small earners: cooking 10 XP, fishing 3-7 XP (no pesos), chats 8 XP, favours $18-22, keepsakes, three hidden chests $25-35. [R]
- Income against prices: one story run left about 805 pesos (60 start + 745). Per in-game day the four side jobs and care pay roughly 150-160 by their own rules. [M][G]

## 8. What feeds what

Feeds: shop and meal bonuses into Vida fights and café tips; every assessed answer into the ladder; Vida talks into friend hearts (and their $40 gifts); Vida day into care, garden harvest and side-job resets.
Does not feed: campaign phrases into any fight, job or care prompt; Vida/café/care results into the menu Repaso; care into the animal; old HP into Vida fights; creatures into Vida; XP into anything you can spend (it raises Rango, opens old buildings, raises the old HP bar). Talent points (`s.points`, 6 by story end) buy `PERKS` only.

## Risks when changing this

1. Wrapper order. `talkTo`, `interact`, `HZnext`, `updHud`, `toWorld`, `enterBuilding`, `render` are each wrapped 3-5 times. A new wrapper added in the wrong place silently loses to Vida or Casa. Patch inside the owning function instead.
2. `HZVida.debug.resolve/intent/startFight` are copies of closure functions. Replacing them on the object changes nothing in play; the source text must be patched (anchors above), and every anchor must match exactly once or the patch module should throw.
3. `S()` in Vida nulls any `activity` it does not recognise, and `fresh()` fills only missing keys. New fight fields need defaults that survive an old save mid-fight (`b.seed==null` style guards already exist).
4. `HZShopCore` is frozen, revision-checked and rolls back on a failed save. Pay care rewards only through `careAction`; a direct `st.cash+=` bypasses the rollback and the `revision` check.
5. `sfx.ok/no/win` are replaced at run time by `fx169e_rt` (`wrapSfx169e`) [R]; counters I hooked onto them at load never fired while the miss vibration did [M], so hooks placed on `sfx` at load are lost. Call a new feedback function from `resolve`/`serve` instead.
6. Friend-heart gifts ($40 each) and level-up parcels fire from inside Vida's `favor()` and `award()`. Re-tuning story pay without looking at them misses 60% of the money.
7. `autoEnglish()`'s `attempts<3` rule and `assisted()` decide whether an answer counts as "cold" on the ladder. Any new screen that shows English without calling `HZlv186.see` inflates the Nivel.
8. The campaign owns `st.nav.cp124`; Vida owns `st.nav.vida`; the older story owns `st.nav.hzr`. `route()` in Vida returns early when another nav exists, which is the source of the "X points at the wrong thing" reports.
9. House rules that bind here: no typing or word tiles, no microphone, no chance mechanics in new code unless asked, no AI tells in copy, unique names in the shared scope, big data kept out of `<body>`, voices only eleven_v4 with the cast IDs.
10. Tests that already pin this area: tools/arte/arteLines_test.js, arteShop_test.js, arteLevel_test.js, upgrade64_test.js. A change to pay, order ids or care text will trip them, as intended.

## Cheapest high-impact changes

1. Give the Vida fight the feedback the old battle already has. In `resolve()` after `b.last={...}`: a damage number pop, a short shake on a misread, a flash on a full-strength hit, and real pad rumble (reuse `rumble58(ms,strong,weak)` and the `hitstop`/`shake` CSS from the old arena). All presentation, no rule change.
2. Put the four answers on face buttons in `fightPage` (as the old battle does) or keep focus on the last move used, and auto-advance after a good move so a turn is one press, not two.
3. Make the tells real Spanish practice: 3-4 voiced wordings per intent drawn from phrases the campaign has taught, instead of three fixed sentences. `INTENTS[k]` becomes a list; `HZlv186.intent` already takes the text. Risk stays at zero for a reader only because there is nothing new to read.
4. Add risk for the reader: let a misread on El Guardián matter more, or add a fourth intent, so 0 HP lost in 30/30 fights is no longer the norm. Tune with the same simulation (play_measure.js, section fightSim).
5. First launch: after `HZintro`, open `intro(npc("boone"))` and let the campaign set its route only after step 0. One guard on the `cp124` nav plus calling the existing opening.
6. Point the menu Repaso at what was played: when `st.seen` is empty, open Vida's `nextReview()` (and the campaign queue when it has items) instead of "Nada que repasar todavía".
7. Save `CP.bi` in the campaign day record so Frases nuevas resumes on the right batch.
8. Daily care: voice the prompt (pass `line:q.prompt` to `panel`, add the clips), replace the absurd wrong answers with plausible ones, and show the animal reacting. Text and one option on an existing call.
9. Show where the pesos came from: Vida's result page prints the story reward while the heart gift arrives as a separate toast. One line on `finish()` listing both makes the money legible.
10. Give XP an outlet or stop showing it: either convert level-ups into Vida talent points or drop the "+XP" numbers from screens where it buys nothing.
