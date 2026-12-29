# Multi-Dre: Horizonte Sprint 6.4 Camino Vivo (2026-12-28)

**Verdict:** The story loop and the guardian fights are the best thing in this game, because reading the Spanish is how you win. But the game hides that behind a worksheet on first launch, and its review and scoring get honest play wrong. Fix the front door and the scorekeeping before adding anything else to sell me.

**What each one said**
- **Tryhard Dre, 3.5/5:** The guardian fight is a real boss tell in Costeño and he couldn't cheese it. Then he spent $755 on attack gear that did nothing.
- **Family Dre, 3.5/5:** Rina's phone call gave him goosebumps. It sits behind the third menu option, while the new shop and pet care never say a word out loud.
- **After-Work Dre, 3.5/5:** Walk, small job, get paid, autosaved: a great 15 minutes. He'd have put the Deck down on first launch, when Emily says "I've got something for you" and it's four phrase cards and a quiz.

**They all agreed**
- The town, the animals and Spanish as the way to win are the good stuff.
- The new shop side is the weak part. Two of them called daily care a quiz, and I passed it by pressing wrong answers until one worked (+$8).
- English help is inconsistent (Family and After-Work). It starts on in the story, but off in Emily's street chat and the shop.
- There are two different screens called La Tienda (Tryhard and After-Work).

**They argued about**
- **Phrase cards:** Family Dre loves them, After-Work Dre quits over them. After-Work wins on order: story first, cards after the first café shift. The cards themselves stay.
- **English:** Tryhard wants none in fights, the other two want help. My call: a line shows English the first time you meet it, then hides it. Y always brings it back.
- **Harder punishment for misses:** Tryhard wants it in Las Tierras. Not yet. Fix the button bug there first.

**Fix first**
1. **First launch.** The top bar says "La invitación", but X takes you to the phrase cards. The story opens only if you back out and press X again, or relaunch. After that, X often needs two presses: the first only marks the route. *Change:* open on Emily's lantern story, and make one X press walk.
2. **Right answers marked wrong.** On "another shot" questions, «¡Hola!» can be wrong because it wanted «¿Qué más?». About half of the greeting retries I saw had two or more good answers; no first-try question did. *Change:* use the first-try answer filter on retries too.
3. **The game's memory of your Spanish is off.** The next day I had 7 items due and Repaso said "nothing to review". Meanwhile, 4 button presses in quiet fishing counted as 4 Spanish answers "without help" and switched off the English hints before my first café order. Quitting between phrase batches also loses the finished one. *Change:* one Repaso that sees everything, no Spanish credit for fishing, save each batch.
4. **Fight rewards.** The goose and lantern cut zero turns off a well-read fight, because damage is capped. All three guardians share three sentences. In Las Tierras, pressing A after a right answer drinks your coffee. *Change:* gear that raises the cap, new lines for each guardian, and A goes to Continue.
5. **Put the family up front and give the shop a voice.** Tachi and Fredo both open with the same «Buenas, ¿cómo va todo?». *Change:* their own first lines, Rina's call on day 1, and pet care you hear and do instead of a quiz.

**Don't touch:** the guardian tells (mashing Attack won 0 of 600 simulated fights), the café job, story autosave, Rina's call and Tachi's "I'll ask you tomorrow", Baye staying on the phone, the painted town, and the buy screen that starts on Cancel.

**Not checked:** how anything sounds, a real Steam Deck or controller, the Las Tierras bosses, creature catching, the later campaign, and investments over many days. I didn't replay Rina's call or the 9-chapter story myself. The vet line, «La veterinaria pide una cita», sounds backwards and needs the Costeño advisor.

---

# Normal Dre's check, claim by claim

Build: `cur/emp.html`, Horizonte Sprint 6.4 Camino Vivo. Headless Edge on a PC at 1280x800 with a simulated Xbox pad and throwaway profiles. No game code and no learning record were changed. Some steps used shortcuts: jumping to a screen, setting money, or moving the clock one day. Those are marked.

| Claim | Who | Result | What I saw |
|---|---|---|---|
| First launch leads to phrase cards while the bar says "La invitación" | After-Work | Confirmed | Fresh save, pad only: X, A, A, then "Frases nuevas, tanda 1 de 2". |
| The story only appears after a relaunch | After-Work | Partly wrong | Backing out twice and pressing X opens the lantern story in the same session. Relaunching also works. |
| X takes two presses | After-Work | Confirmed | After the story scene, one X marked the café and I stood still for 4 s; the second X walked. Same in 5 of 5 resets (route cleared by script). On a fresh save one X walks, because a route is already set. |
| "Te llevo" doesn't take you | After-Work | Confirmed | It set the route and auto-walk stayed off for 6 s. I was already beside Emily, so distance was not tested. |
| A finished phrase batch is lost on relaunch | After-Work | Confirmed | Reached batch 2, relaunched, back at batch 1. Leaving and returning in the same session does resume. |
| A correct greeting is marked wrong | Family | Confirmed | 16 full runs with random picks: 0 of 88 first-try greeting questions offered two greetings; 41 of 80 "another shot" ones did. «¡Hola!» was rejected for «¿Qué más?», «¡Ajá!» and even «Bien, gracias a Dios. ¿Y usted?». |
| Repaso ignores what you learned | Family | Confirmed, with a detail | Clock moved one day: 3 café orders and 4 phrases due, and Practicar > Repaso said "Nada que repasar". A second review inside the Bitácora (Mi español) did show the 3 orders. It reads old lesson items only (`quickReview`, `met51`, `st.seen`). |
| Attack gear does nothing | Tryhard | Confirmed | Strike table for 3 foes, 4 energy levels, +0/+3/+6 attack: one cell changes (El Guardián at 3 energy, 14 to 17). 200 well-read fights per foe: 6.40 / 7.17 / 7.25 turns at every attack level. The copper lantern and Fuerza feed the same capped number. |
| Health gear only helps people who misread | Tryhard | Confirmed | A perfect reader ends at 24/24. A reader who is right about two thirds of the time wins more with 48 health (93/84/72% against 78/63/46%). So health gear is fine. |
| Fights share three sentences | Tryhard | Confirmed | One table of three lines is used by all three foes. |
| The daily loop repeats | Tryhard | Partly checked | The market order is identical on days 1, 2 and 3. Eight café orders exist. I did not re-time the 45-day estimate. |
| Mashing wins the first Las Tierras fight and drinks coffees | Tryhard | Confirmed, and worse | 3 right out of 13, cleared at 100/100. All 3 coffees went, because focus jumps to Tinto after a right answer. A player who answers correctly and presses A to go on loses one too. |
| Fishing counts as Spanish | Tryhard | Confirmed, and worse | 4 quiet-fishing presses gave "Sin ayuda: 4" in Mi español and turned off the automatic English before the first café order. Fishing was opened by script. I did not check whether it moves the Nivel. |
| Daily care is silent and can be brute-forced | Family, After-Work | Confirmed | No clip played during the questions. Wrong picks cost nothing and the round still paid $8. The wrong-pick note even says the base reward is safe, so that part is on purpose. |
| The story isn't about Emily's family | Family | Mostly confirmed | Tachi and Fredo share one greeting; neither is on the Vecinos list. Tachi's phone scene starts from "Más conversaciones". Emily drives the story and Baye is a phone witness. I did not replay all 9 chapters. |
| Tachi's home wobbles | Family | Partly | Several lines do say she is visiting from Florida, and I saw none when I met her in the street. The line «Llevamos quince años viviendo en Cartagena» is in the file under her name; I did not reach it in play. |
| English starts in two different states | Family, After-Work | Confirmed | On in the story, off in Emily's street chat and La Tienda on the same new save. The story turns it off after three assessed tries. |
| Two shops named La Tienda, none in the pause menu | Tryhard, After-Work | Confirmed | The second opens from "Tienda clásica". Personaje also sells three pieces of gear. |
| Shop looks unfinished | After-Work | Confirmed | "Volver / Back / Back" with English on. The balance shows twice. The last clothing row and the bottom buttons fall below 800 px. |
| Health and money don't match between modes | Tryhard | Partly | Las Tierras had its own level, 100/100 health and 0 pesos beside $704. I did not recheck the 27/36 against 24/24 display. |

My screenshots: `C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/normal/` (temporary folder).

**Standing rules:** the Tachi "fifteen years in Cartagena" line breaks the family facts and should go. The shop running past 800 px breaks the fits-on-screen rule. Nobody asked for typing, tiles or a microphone.

**Spanish, honestly:** my script picked many of the answers, and the English was often on. Nothing here counts as learned, and the learning record was not touched.

---

# The three raw reviews

Written without seeing each other. Kept as they came in, including claims corrected above.

## Tryhard Dre: 3.5/5

The guardian fight makes me read Spanish to live, and I couldn't cheese it. But the new attack gear does almost nothing, and the endgame is the same four errands every day.

**Best moment:** First fight with El Guardián. There's no English unless you ask for it: just «Se prepara para embestir.» and five moves. I dodged the charge, focused behind the shield, and unloaded on «Baja la guardia y queda expuesto.» for −17. I won in 8 turns with 24/24 health. The sentence IS the telegraph. That's an Elden Ring tell in Costeño and it rules.

**Where he'd put it down:** Right after maxing Paco the goose and the Guardian lantern: $755 for +6 attack. I went back to El Farolero and hit for −14, the exact number I hit for with no gear. I got mugged by a goose. Close second: day 2, when Camilo wanted the same two breads, two waters and a mango as day 1.

**Findings**

1. **Attack gear is basically fake. Paco the goose and the Guardian lantern sell +1 damage per level, but a correct hit is capped at half the enemy's health (a fifth when energy is low), and a player with no gear already reaches that cap.** (high, seen)
   - Evidence: Real pad fight against El Farolero with both items at level 3 (goose $305 + lantern $450 = $755, +6 attack): −14 per full strike, same as the pad fight with no gear. I then ran the game's own fight function on all 3 foes, energy 1-4, attack +0 to +6. The only change was El Guardián at exactly 3 energy (14 up to 17). Average fight length was identical at +0, +3 and +6 (6.57 / 7.35 / 7.29 turns). By the code, the copper lantern ($60) and the Fuerza talent feed the same capped number, but I didn't buy those. Shortcut used: money was set by script. Shot: gearfight1.jpg.
   - Fix: Let attack raise the cap, or make it change a decision: full power at 2 energy, a dodge counter that hits harder, or a bonus for striking on the first opening. Add a test that every attack item lowers the turns to win.

2. **The story fights run out of Spanish. There are three enemy sentences in total, shared by all three guardians. Once I know them, I never lose again and never get hit.** (high, seen)
   - Evidence: All three fights I played by pad (Guardián, Farolero, Guardián again) ended at 24/24 health. In simulation, reading correctly won 100% against all 3 foes with zero damage taken. The whole 9-chapter story has one fight. So health gear only helps people who misread, and one point of persuasion is all you ever need (peace wins drop from about 10-11 turns to 7, then nothing more from +2 to +4).
   - Fix: Give each guardian its own lines, 4-6 ways to say each tell, and one new tell per foe (a feint, a double hit, a grab). Bring in new wording after each win so the fight keeps teaching.

3. **The daily loop repeats itself by day 2, and sleeping is free, so the endgame is the same four errands on fast-forward.** (high, seen)
   - Evidence: I played day 1's four side jobs and three of day 2's with the pad. The market order was identical both days, and the code holds only one side order. The café has 8 orders and serves 4 a shift. The jobs show $41 + $30 + $35 + $43, about $149 a day before level-up gifts. All 27 items plus training cost $7,745. I had $704 when the story ended and $1,018 after day 1, so call it about 45 in-game days, a bit fewer with investments. «Descansar hasta mañana» has no cost or limit in the code. Shortcuts used: jobs were accepted and days skipped by script.
   - Fix: Shuffle the market list, amounts and budget every day, and add far more café orders. Give the big purchases something to unlock, like a tougher guardian, a new customer or a new errand, instead of only +3 pesos.

4. **In Las Tierras, mashing A wins the first fight, and it also drinks your coffees. After a correct hit, a spare A press lands on the Tinto button.** (medium, seen)
   - Evidence: I mashed A from start to finish on Calle de la Media Luna: 3 right out of 9, and I still cleared it at 100/100 with +30 pesos. Health jumped back to 100 after each of the 3 correct hits. The first time, a coffee was burned to heal 6 health: the counter reads Tinto x2, down from 3. Shot: mash3.jpg. Only this one encounter was tested.
   - Fix: Never put focus on Tinto after an answer, and ignore A until the next question appears. Make a miss cost more than 6 of 100 health, or heal the foe a little like the guardian does.

5. **There are two shops both called La Tienda, spending the same pesos, plus separate health and money for different fights. I can't tell what my gear works on.** (medium, seen)
   - Evidence: The new shop has 27 items. Its «Tienda clásica» button opens another «La Tienda» with five stalls on page 1 of 2. The top bar said 27/36 health while the story fight said 24/24. After buying +6 health the fight showed 30/30 but the bar stayed 27/36. Las Tierras has its own Nivel 1, 100/100 health and 0 pesos while I was holding $704. Shots: u_shop186.jpg, gearfight1.jpg, region.jpg.
   - Fix: Rename the old one (Los puestos), and put «sirve en: desafíos del barrio» on every combat item. Longer term, one health bar and one wallet.

6. **Quiet fishing gives Spanish credit for pressing one button. It also pays XP and fish with no limit that I hit.** (low, seen)
   - Evidence: On the fishing screen I moved to «Pesca tranquila» and only pressed A. The first press gave +3 XP and a fish, and the save recorded «casa-pescar» as right with no help. Focus then jumps to the timed cast, so pure mashing slows down: 60 presses made 10 XP and 3 fish. Small farm, but the learning record is lying for me. Shortcut used: I opened the fishing screen by script. I didn't check whether this record moves the Nivel shown.
   - Fix: Stop logging fishing as a Spanish answer, or make the catch depend on a line I have to understand. Cap the XP per day.

**Don't touch**
- The guardian fight's anti-cheese. In 40 simulated fights per foe, every one-button mash, random play and a fixed dodge-focus-strike cycle won 0%, and random and that cycle still won 0% with maxed gear or full retry help. Mashing A on the real pad lost too.
- The text-only tell, with English on Y and a hint on X. Reading is the skill, and the way out is one button.
- The retry that softens damage after a loss without letting mashers through.
- Scratch cards paying back a bit less than they cost ($16.75 on a $20 card, by the listed odds). It's a toy, not a money printer.
- The X button that walks you to the next story step, and the painted city. No dead travel.
- The six animals' art. Paco is a fraud in a fight but he's a beautiful goose.

**Not reached**
- Las Tierras past the first encounter, including the seven bosses
- The creature catching and partner battles: I didn't find them from the menus I opened, and didn't search hard
- The old shop's fight upgrades and whether they stack into something broken
- La campaña, La Torre, La Aduana and the daily op
- Selling fish and the old shop's crates as money loops
- The barrio investments over many days: payback is worked out from prices only (cooperative about 12 days, café partnership about 29)
- Real audio, a real controller and a real Steam Deck

**What he played:** Fresh save, headless PC browser at 1280x800, simulated Xbox pad. I scripted the pad presses and used the game's own state to pick the right answers, so none of this is evidence that I know the Spanish. I played the opening, one story with its questions, and all 9 story chapters to the end, including El Guardián. Then day 1's four side jobs, three more on day 2, a rematch with maxed attack gear, a pure A-mash of a guardian fight, and one A-mashed fight in Las Tierras. Daily care was brute-forced four days running with scripted clicks and paid $6-12 a day without reading. I also ran the game's fight rules through 13 play styles, 40 fights per foe. Money, day skips and some screens were set by script where noted. No script errors showed up in any run, no repo files changed, and the browser is closed.

## Family Dre: 3.5/5

The real family Spanish in here is the best stuff I've ever had on a Deck, but it's hidden behind a third-option menu button. The shiny new front door is a silent shop and a mystery starring people who aren't Emily's family.

**Best moment:** Tía Tachi tells me my phone is ringing, and it's señorita Rina: «¿Aló? ¿Hablo con el novio de Emily?». Out loud, by phone, with a wrong answer that is only wrong because I tú'd her («¿Cómo estás?»). The game says why, brings the line back at the end, and tells me straight: 2 of 4 on the first try. Then Tachi says «Mañana te pregunto». I moved the clock one day and she did it: «Ayer te enseñé una palabra. ¿Qué significa "aló"?» I had goosebumps, and I still blew it. That's the whole game right there. Runner-up: Doña Rosa's café with the English switched off. «Café con leche y un poquito de azúcar» and I built it from the Spanish.

**Where he'd put it down:** Day 2. I come back proud. Yesterday I missed one of Rina's lines, met four new phrases and worked a café shift. I open Repaso and it says «Nada que repasar todavía. Play a step first.» Bro, I PLAYED. That's where I'd set it down.

**Findings**

1. **The phrase check marks a correct greeting wrong. Three greetings sit on screen, only one counts, and the game tells me to look harder.** (high, seen)
   - Evidence: La Campaña, Día 1, Frases nuevas, the 'Otra oportunidad' question. Prompt: «Llega alguien de la familia a la casa. ¿Qué le dices?» Options: «¡Ajá! ¿Y entonces?», «¿Qué más?», «¡Hola!». I picked «¡Ajá! ¿Y entonces?» and got «Era esta: ¿Qué más? Fíjate en lo que te piden». In my earlier run that exact prompt accepted «¡Ajá! ¿Y entonces?», and the game teaches both as 'what's up'. It rejected «¡Ajá! ¿Y entonces?» on that prompt in two separate runs. Screenshot: C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/Family-Dre/77-hola.jpg
   - Fix: Either accept any phrase with the same job (greeting) when the prompt is only a situation, or never put two greetings in one question. The second-chance questions need the same filter as the first ones. Test: for every situation-only question, no wrong option may share the right answer's function.

2. **Repaso ignores what I actually learned. Both menu doors to it say there is nothing to review the next day.** (high, seen)
   - Evidence: Day 1: missed Rina's «con él habla», finished 4 campaign phrases, 3 café orders and 3 daily care prompts. I shifted the test clock one day and loaded that save. Menú > Practicar > Repaso and Mis palabras > Repaso both say «Nada que repasar todavía. Juega un paso y vuelve». The code agrees: that review only reads the old lesson items (`st.seen`), which was empty after all that. The campaign does offer its own «¿Te acuerdas?», and Tachi did ask me «aló», so the memory exists; the Repaso button just can't see it. Screenshot: C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/Family-Dre/72.jpg
   - Fix: When the old pool is empty, have Repaso open the campaign's «¿Te acuerdas?» and scene misses. Feed it Rina's missed lines first. At the very least, point me there instead of telling me I haven't played.

3. **The new daily care and La Tienda are silent. Daily care is a reading quiz, and I can pass it by throwing out the ridiculous answers.** (high, seen)
   - Evidence: I logged audio the whole time. Every person I talked to played a voice clip; browsing, buying Luna and all 3 care questions played none, and there is no Escuchar button. The wrong answers do the work for you: «Nos metemos en el tráfico», «Pongo hielo en el suelo», «Le cierro la puerta». The Spanish is generic too: «recipiente», «Compruebo la puerta». One is backwards: «La veterinaria pide una cita para mañana» has the vet asking ME for an appointment. Pressing A on the wrong answer over and over just says «Casi» and keeps the base pay. Screenshot: C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/Family-Dre/25-care.jpg
   - Fix: Voice the prompts and let Emily or Fredo say them: «Amor, Luna tiene sed, dale agua». Make the wrong answers sane things you'd also do for a pet, so I have to catch «sed» versus «hambre». Fix the vet line to «Llamas a la veterinaria para pedir una cita». Put a shopkeeper with a voice at the counter.

4. **The main story isn't about Emily's family. Emily says «Mi familia habla español. ¿Empezamos?» and then introduces me to strangers.** (high, seen)
   - Evidence: The 9 chapters run on Doña Rosa, Tío Jairo, Primo Camilo, Padre Juan, Andrés and Abuela Carmen. In the story and home code, Rina, Tachi, Tari and Fredo appear zero times by name; Baye gets one witness call. In town, Tachi and Fredo greet me with the identical line «Buenas, ¿cómo va todo?», and Fredo never says «hermano» there. The good stuff, Rina's call and «¡Ay, mijo! Está flaquito. ¿Ya comió?», sits behind the third option, «Más conversaciones». Screenshots: C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/Family-Dre/33-fredo.jpg and C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/Family-Dre/36.jpg
   - Fix: When a family member has something waiting (a call, a promised question, a scene), open that first and skip the generic hello. Give Fredo, Tari and Tachi one opening line each in their own voice. Make Rina's call a real story beat on day 1.

5. **The English help starts in two different states, so on day one I understand the story and then get lost talking to my own girlfriend.** (medium, seen)
   - Evidence: Fresh save, Y never pressed. The story scene shows English under everything. Then Emily's street chat opens in Spanish only with five options, including «Me gustaría cocinar algo contigo» and «¿Me acompañas?». Later, pressing Y in the café did not carry over the same way to every screen. Screenshots: C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/Family-Dre/06.jpg and C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/Family-Dre/08.jpg
   - Fix: One shared English switch for story, chats, shop and daily care. Same starting state everywhere, and it remembers.

6. **Tía Tachi's home and her manners both wobble. She lives in Florida, but she's standing in the Cartagena street on day 1 with nobody saying she's visiting.** (medium, seen)
   - Evidence: She's on the map from the first day. The campaign does explain that Rina came from Florida; I found no such line for Tachi in what I played. Another line in the game has her calling «desde Florida», and one number exercise has Tachi say «Llevamos quince años viviendo en Cartagena» (that one I found by searching the file, I didn't reach it in play). In one visit she goes from usted («Conteste», «Está flaquito») to tú («Te enseño una palabra», «Mañana te pregunto»), right after the game tells me to stick to usted. Screenshot: C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/Family-Dre/34-tachi2.jpg
   - Fix: Give her one line, «Vine de Florida a visitarlos», give the fifteen-years line to someone else, and pick one way for her to address me: «Le enseño una palabra. Mañana le pregunto».

**Don't touch**
- Rina's phone call: the voice, the usted trap, the reason for each miss, the missed line coming back, and the honest '2 de 4 a la primera'.
- Tachi's «Mañana te pregunto» and actually asking the next day.
- Baye always on a phone screen («En llamada»), never placed anywhere.
- The café order with English off: listen or read, build the tray, get told what it was.
- The campaign's promise: 'Fluency comes after, at the real table'. That's the truth and I respect it.
- The family phrases taught by who says them («¡Ajá! ¿Y entonces?» from the cousins, «gracias a Dios, ¿y usted?» for Rina) before I'm asked.
- The painted town, and Luna trotting along behind me.

**Not reached**
- Story chapters 3 to 9 (I read parts of the script but did not play them), including the fights and the party finale.
- The campaign's Escucha, Oído y yo and Árbol steps, Part 2, and playing through «¿Te acuerdas?».
- The other five animals, training levels, gear, home furnishings and barrio investments beyond seeing the shelves.
- The house interior, cooking, fishing and favours.
- Tari: I never found him on the map list.
- How the voices sound. I could only confirm clips play, not hear them.
- A real Steam Deck or a real controller in hand.

**What he played:** Fresh throwaway save at 1280x800 with a simulated Xbox pad: Emily's opening, La invitación, Emily's street chat, and the full café shift (one tray wrong on purpose: 2 tintos and 4 waters earned «Casi» and a $1 tip, lol). Then La Tienda, buying Luna, one full daily care, talks with Tachi, Baye and Fredo, Rina's whole call, and campaign Día 1 Frases nuevas. After that, a second session with the clock moved one day. No crashes or page errors. 

Shortcuts I used: clicked some buttons by script instead of the D-pad, opened people's talks directly instead of walking, and shifted the clock, so I'm not judging walking or pacing. 

What I can honestly claim. Knew it: hola, gracias. Worked it out: «Café con leche y un poquito de azúcar», «Solo un agua y un pan», «Volvemos a casa». Just shown it: «¡Ajá! ¿Y entonces?», «Bien, gracias a Dios. ¿Y usted?», «¿Me escucha ahora?». Missed: «con él habla» the first time, and «aló» the next day (I pressed the first option). What I can say tonight that I couldn't an hour ago: «Sí, señorita Rina, con él habla. ¿Cómo está?» I read it off a list, I didn't pull it from memory, so call it understood, not learned. I changed nothing in the repo, including the learning record.

## After-Work Dre: 3.5/5

The story loop (X, walk, small job, paid, autosaved) is the best 15-minute game this has ever been. But the first real thing it hands a tired man is a phrase sheet and a quiz, and the button I live on, X, looks dead half the time.

**Best moment:** The fight with El Farolero. The tell is a line of Spanish. My test script mashed Atacar into «Se protege detrás de su escudo» and got flattened, 24 HP to 0. On the rematch I read the tells: embestir = Esquivar, escudo = Concentrarse, «baja la guardia» = Atacar. I won it 24/24, untouched, in 7 moves (Practice mode was on after the loss, so less damage was coming in). The Spanish WAS the dodge button. Runner-up: spending my last $300 on Mateo the donkey and seeing him stand next to me on the map.

**Where he'd put it down:** First launch, about five presses in. Emily says «Ven, que tengo algo para ti», I walk over like a good boyfriend, and what she's got is four phrase cards and then «¿Qué dirías? 1/3». It's a worksheet with a girlfriend on it. If I back out with B, I land on the campaign page: five steps, a two-language mission statement and Página 1/2. That's where I go quiet and the Deck goes on the nightstand. The missing-lantern story was right there, and I only saw it because I quit and relaunched.

**Findings**

1. **The first launch sends you to the worksheet and hides the good story until the second launch. The top bar says «La invitación · Meet Emily», but X walks you to Emily and opens «Frases nuevas · Día 1» instead.** (high, seen)
   - Evidence: Seen on two fresh saves by the same route: 3 A presses to the map, X, A, then phrase cards (07.jpg) and a multiple-choice check (08.jpg). Quitting and relaunching opened Emily's lantern story by itself, both times I looked right after a relaunch (12_resume.jpg). One X walk later I was serving tintos, which was fun.
   - Fix: On a new save, make Emily's first scene «La invitación» and let the café job be the first activity. Offer Frases nuevas after the first win, or feed those greetings into the story scenes. The bar and X must always point at the same thing.

2. **X «Ruta» often takes two presses and never says so. The first press only sets the route; the second one walks. The campaign button «te llevo» (I'll take you) has the same problem: it drops you on the map and you stand there.** (high, seen)
   - Evidence: After leaving the café, the first X left me standing in 5 of 5 tries, whether I waited 0.3 or 3.5 s, and the second X worked every time. State check: X1 sets st.nav with autoWalk=false. After the opening story scene I waited 5 s at the same spot; the only change was a dotted trail and a small arrow at the screen edge (16.jpg). «Frases nuevas, te llevo» then 6 s: no movement until I pressed X (78.jpg). On a fresh save one X does walk, because the route is already set, so the button behaves two ways.
   - Fix: One X = set the route and start walking. A second X or B stops. nextMove() already toggles the walk; have the story route() and «te llevo» start it too. Test: from the map with st.nav null, one X must change st.pos within a second.

3. **Quitting in the middle of Frases nuevas throws away the finished batch. The story saves to the exact move; the phrase set doesn't.** (high, seen)
   - Evidence: Finished tanda 1 of 2, reached tanda 2, relaunched, went back in: «tanda 1 de 2» again. Happened 2 of 2 times. Compare: the café came back on order 2 of 3 with the same tray, and the fight came back with the enemy still at 25/27.
   - Fix: Save the batch number when a batch is finished, and reopen there. Add a relaunch check for it beside the café one.

4. **Too many shops and gear lists, and the new one is not in the pause menu. There are two different screens both titled «La Tienda», plus a third gear list under Personaje.** (medium, seen)
   - Evidence: Pause menu rows: Continuar, Aventura, Personaje, Practicar, Ajustes (26_menu.jpg), and I found no shop there or in Aventura's four rows. From the map it's Y, Down, Down, Right, A, inside the Bitácora. Personaje sells three pieces of gear (42.jpg), La Tienda has its own Equipo tab (47.jpg), and its «Tienda clásica» button opens another «La Tienda» with five stalls on page 1 of 2 (77.jpg). B from Personaje also goes to the Bitácora, not the pause menu I came from.
   - Fix: Put La Tienda in the pause menu. Sell the Personaje gear only in the shop, rename the old one («Los puestos») and make it a tab. B should go back to the screen that opened the page.

5. **English help is not consistent. In the story it turns itself off after about three tries, with no word about it. In the shop it starts off, so tabs and goods are bare Spanish on a first visit.** (medium, seen)
   - Evidence: I never pressed Y. English was on for café orders 1 to 3, then gone, and Tío Jairo's brand-new three-sentence line came up bare with a single reply to click. The code shows a rule of attempts<3. First shop visit: «Vestuario / Compañeros / Inversiones / Elige tu próximo objetivo» with no English (44.jpg); Y fixes it. In Cuidado diario the button says «Ocultar inglés», but the actual question stays Spanish and there's a second «Pista en inglés» button (55.jpg).
   - Fix: Fade English per line: a line I've never met keeps its English the first time. Start the shop with English on for new players. One English control per screen, and it should cover the main sentence.

6. **The new shop and pet care look unfinished up close, and pet care is a three-question quiz with a donkey picture.** (medium, seen)
   - Evidence: With English on, the back button reads «Volver / Back / Back» (50.jpg, 54.jpg). After buying, «Dejar en casa / Mándalo pa' la casa / Send home» is stacked in one button (54.jpg). The balance shows twice at the top, and the third wardrobe row runs off the bottom with no hint (44.jpg). In the café, arepa is ◉, sugar is ▣ and water is ◈ (18.jpg), in a game that teaches with pictures. In Cuidado diario the picture never changes, and I got question 1 by matching «a la sombra» to «a la sombra». It paid $10.
   - Fix: Stop the older gloss pass from adding text inside the new shop's buttons. Show one balance and draw real food pictures. Make care a thing you do: show shade, sun and stove, hear the line, send Mateo there.

**Don't touch**
- The Spanish tells in the Vida fights: mashing loses, reading wins, and a loss gives you a softer practice rematch instead of a punishment
- Story autosave: it resumes the café mid-order and the fight mid-turn, and a relaunch took about 1 to 2 seconds here on the PC
- The pause menu front page: big rows, one gold button, readable from the couch, «Your progress autosaves»
- The café job: three short orders, a wrong one still shows you the right tray, done in a couple of minutes
- The painted town and the animals. Mateo following me around is worth every peso
- The purchase confirm: it starts on Cancel and shows what you'll have left

**Not reached**
- Any sound: headless browser, so every listening item is unjudged
- A real Steam Deck: size, heat, battery, thumbs
- Story chapters from «El trato justo» on, and whether the 9-chapter arc lands
- Pet training past level 1, day-2 daily care, investments, buying home furnishings, and the shop's own Equipo items
- The old creature loop, the later campaign steps, and the 3-minute «Día mínimo»
- The insides of the settings pages: I only checked that the list is easy to find

**What he played:** One long run from a fresh save with pad presses at 1280x800, plus two more fresh starts to re-check the opening. Route: Emily's opening, Frases nuevas batch 1, relaunch, «La invitación», the café (3 orders, one served wrong on purpose), Tío Jairo, the lantern, the Bitácora, La Tienda, bought Mateo for $300, daily care, relaunched mid-fight, lost to and then beat El Farolero, then settings, the campaign page and the classic shop. Money was earned, not set. Shortcuts: a script pressed the pad for the fights and one phrase check, and I opened the classic shop with a code hook. No page errors showed up when I checked. Spanish, honestly: knew «hola»; phrase answers were just shown to me; café orders had English on; daily care was 1 by word matching, 1 by cognates («tormenta», «refugio»), and 1 missed first («limpio», right on the second try). The fight tells had English shown. Nothing here counts as remembered. Screenshots: C:/Users/Might/AppData/Local/Temp/claude/s/409758563617/scratchpad/multidre/After-Work-Dre/
