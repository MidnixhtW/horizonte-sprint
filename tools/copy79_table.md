# Horizonte Sprint: English UI copy review

Source: `cur/emp.html` (read-only). Line numbers are from the page with base64 blobs stripped, so they are close to, but not exactly, the raw file's lines. Every old string below was matched in the built page. In the table, `\|` stands for a literal pipe character. None of the old strings contain one.

Order: the most visible strings come first (first-run tutorial, map signs, controller help, battle, then menus and side screens).

| exact old string | new string | where |
|---|---|---|
| `Step 1: Walk around with the arrow keys or D-pad.` | `Step 1: Walk around with the left stick or D-pad.` | First-run goal in the HUD (`ftueGoal`, ~l.5624). The pad hint rewriter (`padText`) does not catch this line, so Deck players see keyboard keys. |
| `Step 2: Talk to someone nearby. Walk up and press A / Enter.` | `Step 2: Talk to someone nearby. Walk up and press A.` | First-run goal, step 2 (~l.5625). Enter is a keyboard key. |
| `MANGA · A1.` | `MANGA · ILR 0+.` | Map sign (~l.7680). This is a CEFR label. The road sign at l.7682 already says "Manga (ILR 0+)". |
| `CIUDAD AMURALLADA · A2.` | `CIUDAD AMURALLADA.` | Map sign (~l.7680). CEFR label. The district's buildings span ILR 0+ (Catedral, Torre) and ILR 1 (Bóvedas), so one tag would be wrong. |
| `BOCAGRANDE · B1.` | `BOCAGRANDE · ILR 1+.` | Map sign (~l.7681). CEFR label. The road sign at l.7682 says "the beach (ILR 1+)". |
| `LA POPA · B2.` | `LA POPA.` | Map sign (~l.7681). CEFR label. Add the ILR tag after checking the buildings' `BLV` level. |
| `DISTRITO CULTURAL · C1.` | `DISTRITO CULTURAL · ILR 2+.` | Map sign (~l.7848). CEFR label. `BLV` sets ct_teatro and ct_claustro to 5, which is ILR 2+. |
| `No new buildings here: at ILR 2+ the whole city talks to you at full speed, costeño and all.` | `At ILR 2+ the Distrito Cultural opens, and the whole city talks to you at full speed, costeño and all.` | Barrios/travel menu, ILR 2+ row (~l.7646). This contradicts the Distrito Cultural, which opens at ILR 2+. |
| `Run (bosses ask twice)` | `Run or Retreat (bosses ask twice)` | Controller help, Battle table (~l.4155). The battle button says Retreat on bosses. On the map, Run means sprint, so the same word means two things. |
| `Reach bets, partner and items, then ` | `Reach Sure / Think so / Guess, your partner and items, then ` | Controller help, Battle table (~l.4155). "Bets" reads as gambling. The game calls these confidence picks. |
| `${st.cal.s[1]} bets)` | `${st.cal.s[1]} picks)` | Confidence calibration card, "you're right X of the time (N bets)" (~l.3107). Same gambling wording. |
| `Run on or off (walking); English line (in dialogue, from Etapa 3)` | `Toggle running (on the map); show the English line (in dialogue, from Etapa 3)` | Controller help, On the map, left-stick click (~l.4153). The old wording is unclear. |
| `bind the back grips to keys: T opens Las Tierras, N is the next step, M is Mandados, X hears the line again.` | `bind the back grips to these keyboard keys: T opens Las Tierras, N is the next step, M opens Mandados, and the X key hears the line again.` | Controller help, Back grips (~l.4155). "X" could mean the pad's X button, which does something else on the map (Next move). |
| `Tap Retreat again to leave. The boss keeps its HP reset.` | `Tap Retreat again to leave. The boss heals to full.` | Boss battle toast after the first Retreat press (~l.2598). The second sentence is broken. Keep the "Tap Retreat again" prefix because `padText` rewrites it. |
| `Right answers in a row, across everything. 5 in a row: XP x1.2. 10: x1.5. 25: x2. One miss resets it.` | `Right answers in a row, across everything. One miss resets it.` | Hot streak card in the menu (~l.2400). This is stale: `hotMult` always returns 1 (section 48), so streaks no longer multiply XP. |
| `Hot streak XP bonuses start at 3 in a row instead of 5.` | `Retired: hot streaks no longer boost XP.` | "Lucky Streak" Mod in La Tienda (~l.3145). The shop sells a mod that does nothing. Better fix: remove it from the shop. |
| `Typed recall answers earn 3x bonus XP, and every Mirror question you beat pays $5.` | `Every Mirror question you beat pays $5.` | "Scholar's Lens" Mod in La Tienda (~l.3124). Typing was removed (`st.recall=false`, l.3940), and the rule is never to ask the player to type. |
| `Write it in Spanish: <b>` | `Build it in Spanish: <b>` | Level exam, Writing part (~l.7735). The answer is built from word tiles, so "Write" suggests typing. |
| `DELE style: listening, reading and writing.` | `DELE style: listening, reading and sentence building.` | Level exam intro (~l.7722). Same reason. |
| `${synthOK?`<button class="btn sm" id="dr">Read it to me</button>`:""}` | (empty string) | Library, cheat sheet card (~l.2902). Pressing it calls `speechSynthesis.speak` directly, which breaks the no-device-TTS rule. Elsewhere `sayES` is already disabled. |
| `Cash out a Bodega 13 run at 4.0x or higher` | `Get 6 right in a row in one Bodega 13 run` | Medal "Medalla del Carnaval" (~l.1793). This is stale. Bodega 13 has no multiplier now: `st.gaunt.big` is set at 6 right answers. "Cash out" is betting language. |
| `Cash out $300 or more in Bodega 13` | `Bank $300 or more in one Bodega 13 run` | Title "Tiburón de la Bodega" (~l.1888). "Cash out" is betting language (the betting game was removed on 2026-12-01). |
| `Gold plus a Agüero.` | `Gold plus an Agüero.` | Spire map, Elite node tooltip (~l.3238). Grammar fix. |
| `The La Tertulia next door will score you.` | `La Tertulia next door will score you.` | Chapel screen, teach-back tip (~l.3936). Double article. |
| `Game-changing upgrades at La Tienda.` | `Upgrades at La Tienda that change how battles play.` | Menu, Mods row (~l.2426). Hype wording (AI tell). |
| `t.opts2[CH.pick].t+' — '+t.why` | `t.opts2[CH.pick].t+': '+t.why` | Charla conversation feedback after a wrong pick (~l.10926). Em dash. |
| `"what\'s up?" — not "what else?". Use it with friends.` | `"what\'s up?", not "what else?". Use it with friends.` | Cultura note "¿Qué más?" (~l.10943). Em dash. The contrast stays because it corrects a real misreading. |
| `'💡 Mnemonic: "'+w+'" — say it out loud 3 times, then use it in a sentence today.'` | `'💡 Say "'+w+'" out loud 3 times, then use it in a sentence today.'` | Toast after a second miss on a word (~l.10981). Em dash, and the "Mnemonic" label is wrong because no mnemonic follows. |
| `Note: pillar scores are estimates until enough data is collected. Comprehensibility needs trackCI wired into scenes (in progress).` | `These scores are estimates. They get more accurate as you play.` | Palteca progress screen, footer note (~l.11184). Developer text: a function name and "in progress". |
| `Core beliefs: no punishment, no translation reliance, real speakers, learn what you want, daily input.` | `How Horizonte teaches: no penalties, less English over time, real voices, topics you choose, and a little Spanish every day.` | Palteca progress screen footer (~l.11132). This is method-audit wording, not player copy. |
| `📖 Input bajo hoy: '+(d.minutes\|\|0).toFixed(0)+' min. Palteca: mínimo 10 min/día.` | `📖 Hoy llevas '+(d.minutes\|\|0).toFixed(0)+' min de español. Meta: 10 min al día.` | Toast that repeats every 5 min (`checkDailyInputFloor`, ~l.11080). "Input" and "Palteca" are internal jargon. |
| `'🎯 Palteca'` | `'🎯 Tu progreso'` | Extra menu button row (~l.10860). The internal method name is shown to the player. Also rename the heading `>Palteca progress</h1>` to `>Tu progreso · Progress</h1>`. |
| `>New wounds</h2>` | `>New echoes</h2>` | Battle results screen (~l.2709). One thing has two names: Dra. Valencia and the toasts call missed questions "echoes", but other screens say "wounds". |
| `Heal 10 wounds` | `Heal 10 echoes` | Title "Cliente del Café" (~l.1887). Same naming fix. |
| `A wound comes back right before you'd forget it, and heals once you'd remember it for about a week.` | `An echo comes back right before you'd forget it, and heals once you'd remember it for about a week.` | El Café (clinic) intro (~l.2734). Same naming fix. |
| `Dra. Valencia also treats your wounds: every question you missed lands here until you get it right on three different days.` | `Dra. Valencia also treats your echoes: every question you missed comes back here right before you'd forget it.` | El Café building description (~l.1928). Naming fix. Also, "three different days" contradicts the memory-clock rule at l.2734. |
| `Echoes heal when you get the question right three times on different days.` | `Each one comes back right before you'd forget it, and heals once you'd remember it for about a week.` | Dra. Valencia NPC line (~l.1950). Same contradiction with l.2734. Check which rule the code uses before shipping. |
| `" LV "+lv` | `" Lv "+lv` | Pet cards in La Tienda (~l.2796). The Dex and toasts use "Lv". Also change `" LV "+pLv(k)` in the Locker pets list (~l.2866). |
| `don't read the neighbours' mail` | `don't read the neighbors' mail` | Baye's story reward line (~l.9934). British spelling. The rest of the game uses American spelling ("Neighbor of the Year", "I'm the neighbor"). Also change `A new neighbour every time` (Ronda del barrio card, ~l.11884). |
| `Hit a 15 answer hot streak` | `Get 15 right in a row` | Bounty option (~l.1861). Missing hyphen. Also change `Hit a 25 answer hot streak` (title "On Fire", ~l.1887) to `Get 25 right in a row`. |

## Also seen, not in the table

- Missing hyphens: `A 3 minute shift` (La Cafetería, l.2971), `A five minute break` (Emily, l.7938), `two phase boss` (Las Tierras intro, l.12146).
- AI-writing tells, lower priority:
  - `everything here is a bonus, never a chore.` (Extras note, l.7606). Clipped negative tail. Suggested: `everything here is optional bonus play.`
  - `«Le agradecería que...» is a superpower.` (l.7841). Suggested: `«Le agradecería que...» gets results.`
  - `You own these, not just the wording.` (Mirror result, l.2688). Suggested: `You know these facts, however they're worded.`
  - Litotes "Not bad" twice: l.7457 and l.7826.
- Confusing names:
  - **El Café vs La Cafetería.** El Café is Dra. Valencia's clinic and review place. La Cafetería is Doña Rosa's counter shift. Consider renaming one of them (for example, "El Mostrador").
  - **Mandados vs Bounties.** One screen shows both "Mandados" and a "Bounties" set ("Finish all 3 bounties"). Pick one family of names.
  - **Help says Menu = "Run" in battle.** The battle button is "Run", "Retreat" or "Leave" depending on the mode.
- Spanish: the "🗣️ ¡Dicha!" toast (l.9261/9316) reads as "joy!" to a native speaker, and it stays singular even when several words are counted. It is a regex key at l.9595, so change both places together if you change it.
- Gambling copy: the scratch cards and lottery strings are still in the code (l.1755, l.2204–2206, l.3836–3838), but section 45a/`CHANCE` removes them from the shelves. They are not visible, so they are not listed. Deleting them would be cleaner.
- No "undefined", "NaN", lorem or placeholder strings were found in player-facing text. No "vosotros" appears except in deliberate wrong answers.
