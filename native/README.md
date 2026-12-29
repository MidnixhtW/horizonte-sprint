# Horizonte Sprint — Horizonte Dorado
## Native Linux / Steam Deck playtest build

Horizonte Dorado upgrades Memoria Viva with 117 additional adaptive language concepts (205 total), 117 controller-only sentence-construction prompts, 195 curated English-to-Spanish substitutions, and four physical expeditions with twelve real landmark clues and collectible passport medals. Three guardian encounters gain optional daily veteran rematches with defensive behavior that reacts to previous player actions. All prior native campaign, shops, farm, companion care, recorded phrase cards and side quests remain. The original HTML and earlier native editions are unchanged.

This is a standalone Godot project, **not a browser wrapper**. The included Linux x86-64 Godot 4.8 distribution runs the project directly.

## Play on Steam Deck

1. Switch to Desktop Mode. Extract the **whole ZIP** into a writable folder, for example `~/Games/HorizonteSprintHorizons`. Do not launch it within the ZIP.
2. In Dolphin, open the extracted project folder. Right-click `launch.sh` > Properties > Permissions and mark it executable if the extractor did not preserve permissions. Also check `runtime/godot`. You can instead open a terminal in the folder:
   ```sh
   chmod +x launch.sh launch-windowed.sh AppRun test.sh runtime/godot
   ./launch.sh
   ```
3. Open Steam in Desktop Mode. Use Add a Non-Steam Game and browse to the extracted `launch.sh`. The start-in directory should be the project folder. Select a **Gamepad** controller layout; do not force Proton because this is a Linux-native project runner.
4. Return to Gaming Mode. The default resolution is 1280×800. In Settings, select 40 or 60 FPS, English assistance, voice, music, vibration or reduced-motion mode. A custom Steam artwork image is included at `assets/scene/title.png` for your shortcut library.
5. Optional: run `./install-desktop-entry.sh` once to add a desktop application entry. It only creates a shortcut in your user's application directory; it does not modify Steam databases. If you move the folder, rerun that script.

If fullscreen fails, use `./launch-windowed.sh` from Desktop Mode. The terminal can show diagnostic errors. Windows and macOS users should open `project.godot` in a compatible Godot 4.8 installation: the included executable is Linux-only.

## Controls

| Steam Deck | Keyboard | Action |
|---|---|---|
| Left stick / D-pad | WASD / arrows | Walk, move selection |
| A | E, Enter, Space | Interact, confirm, attack |
| B | Esc / Backspace | Back, undo a tray ingredient, leave a room, dodge |
| X | X | Toggle route; concentrate in combat |
| Y | Y / Tab | Journal, English hint, or parley in combat |
| LB | Q | Replay matching recorded Spanish |
| RB | Shift | Sprint |
| LT / RT | Z / C | Map / contracts in the world; shop category; LT combat hint |
| Start | F1 | Settings |

## Playing the game

- Start with Emily. The original nine-chapter Lantern Night campaign remains playable. NPCs with a gold ! offer available additional side contracts. Follow the Spanish clue to an actual landmark; locate the requested item and return to the giver. The Encargos screen offers an optional English clue and route.
- El Huerto opens after the second story chapter is completed; El Sendero after the fifth; La Costa after the finale. Map colors and gate signs show the locked districts. Eleven additional one-time errands and twelve discoverable landmarks are distributed across the four districts.
- The three additional guardians have distinct health, damage, respect thresholds and sequence patterns. Read the Spanish intentions before choosing strike, dodge, concentration or parley. Build energy and combos; higher guardian and speaker skills affect the fight. A defeated player can retry or leave.
- Use your journal for skill upgrades, shopping, daily companion care, review, map, memories and settings. XP grants one initial point plus one per 100 XP, to a total of 12 spendable points. Skill ranks cap at four.
- The farm is in El Huerto. Plant maize, tomato or cilantro for five pesos. A new seed is watered once on planting; return another day to water a second time and harvest on a later day. Sell surplus crops or cook maize and tomato for a temporary battle-health bonus. Home/garden and purchased gear increase yields or bonuses.
- A daily greeting can increase an NPC's relationship rank; deeper friendships unlock friendlier greetings and occasional gifts. Daily companion care increases pet affinity, which improves the currently equipped animal's existing bonus at rank five.
- Time advances during active exploration, stops in overlays and while paused, and rolls over at midnight. Resting begins a new day. Rain occurs on recurring deterministic days. Reduced motion disables rain streak animation and camera smoothing; music setting also controls the rain ambience.
- **Adaptive memory:** 205 related language concepts connect narrative decisions, café and material orders, optional conversations, physical errands, guardian combat, care, home activities and the journal. A missed interpretation becomes due after two more answered opportunities, a short elapsed delay or a new game day. Independent successes expand spacing through five levels; higher consolidation requires varied examples and different contexts. Seeing an English hint or retrying the same task never counts as independent recall. Opening menus never advances the schedule. Review cards retain their phrase-level scheduling as well.
- **Progressive immersion:** 195 curated English-to-Spanish substitutions activate according to independent concept recall; familiar phrases appear in Spanish within English support captions, while unfamiliar phrases remain English. Controller action labels transition as the story advances. The English assistance setting or Y/LT hint gives full English. The adaptive immersion toggle lets you disable phrase substitution and automatic first-encounter scaffolding.
- **Every NPC:** All 17 NPCs use their character roles, current relationship, story needs and weak/due language to select from 205 adaptive conversation prompts, while keeping their original service and story functions. Conversations are authored, offline and rule-based, not a generative AI chatbot. Some new prompts lack matching recordings; LB replays lines with recorded audio.
- **Repeatable practice:** nine recurring physical errands become available after chapter 2 at unlocked landmarks (maximum three per day). Café and market jobs recur after their story chapters. Dedicated practice is optional, not a prerequisite for advancing the story.
- The journal shows acquired concepts, due recall, concepts independently recalled in different gameplay contexts and consolidated concepts. These are learning indicators, not a formal fluency score.

## Horizonte Dorado additions

- **Expediciones** (Journal → Expeditions): four geographically gated routes. Start one, read its clue, walk to the indicated landmark and examine it with A. At each stop, construct the Spanish sentence with the controller. Each completed three-stop expedition earns a permanent passport medal, experience and pesos. RT brings back the clue while a route is active; an optional English clue and route marker are available. Repeatable the following day; the first completion pays a larger clean-response bonus. Expeditions and regular contracts cannot run simultaneously, and progress—including current landmark, hint use and recall tickets—is saved.
- **Construir frases** (Journal → Speak in sentences): select shuffled phrase tiles with D-pad/left stick, add with A, undo with B, submit with X, display the reference with Y. If B is pressed while no tiles are selected, the player returns to the world. Exact authored tile order is checked; this is structured sentence production, not general free-form conversational AI. The same concepts occur in role-specific NPC conversation. Due concepts learned through recognition may return as construction tasks. Incorrect attempts and displayed references are not treated as independent mastery.
- **Guardian veteran rematches**: return to a previously defeated guardian to challenge a tougher opponent. The enemy can change defensive intentions based on prior action counts, while every actual intent remains telegraphed. Rank increases after repeat wins, capped at three; the new reward is once per guardian per game day. The original story and side-boss completion record stay intact.
- The expedition screen includes an original panoramic illustration of the four biomes. Controller footer spacing adjusts to text length. The phrase substitution engine caches its compiled phrase matcher per learning state; repeated recorded lines reuse the most recently loaded audio stream.
- Optional **system Spanish speech** (Settings): recordings remain the preferred source, with a system-provided Spanish text-to-speech voice as an opt-in fallback for unrecorded lines if SteamOS/Linux has a compatible voice installed. This is not custom recorded voice acting and the package does not install or download a system voice; availability and quality depend on the device. Most new curriculum prompts are text-only without that optional voice.


## Fixes in this copy

- **The family calls.** Journal → Llamar a la familia: señorita Rina, Tía Tachi, Baye, Tari and Fredo, fifteen short talks with recorded voices, one a day with each person. None of them stands on the map.
- **Baye's part of chapter 6 is a phone call.** Talk to Andrés and Abuela Carmen on the map, then call Baye from the journal.
- **Fights can be paused and left** with Start. Leaving costs nothing.
- **Start over:** Settings → Empezar de nuevo. It asks first, keeps your settings and leaves a copy of the old game next to the save (`camino_barrio_anterior.json`).
- B in Settings returns to the title when you came from there. Leaving a café or market order asks for a second press.
- Wrong answers in conversations are now sensible sentences that do not fit. Review answers are in Spanish.
- Story, quest, expedition, market and fight lines have recordings. Most of the everyday conversation prompts are still text only.
- Wording changed to Cartagena usage (derecho, tazón, vueltas, canasta, letrero).

## Save compatibility

The new edition uses its own Godot data directory (`HorizonteSprintHorizons`, normally `~/.local/share/HorizonteSprintHorizons` on Linux) and never writes into the original HTML or the prior edition's save directory. On first launch it attempts to copy a valid Memoria Viva JSON save from `HorizonteSprintMemoria`, falling back to `HorizonteSprintV2` and `HorizonteSprintNative`. The new save directory is independent. Old phrase familiarity is conservatively migrated without awarding unproven cross-context mastery. The game creates verified temporary JSON saves, atomically replaces the main save, and preserves a valid previous backup. Cafe and market jobs can resume; other interiors and overlays restore a safe exterior.

To import a compatible legacy browser export, first back up the new edition's save. The import supports core funds, XP, chapter/day, witness clues and shop fields, not the entire legacy game curriculum or subsystem state.
```sh
./launch.sh -- --import-save "/absolute/path/to/legacy-save.json"
```

## Optional AppImage export

The package includes an executable AppRun, desktop metadata, icon and offline `build-appimage.sh` packager. To actually create an AppImage, supply a working x86-64 appimagetool on the machine where you build:
```sh
chmod +x build-appimage.sh AppRun
APPIMAGETOOL=/path/to/appimagetool ./build-appimage.sh
```
The script refuses to pretend an AppImage exists if the required tool is missing. The available environment did not include appimagetool or Godot export templates. This release is the working native Linux project-runner ZIP, with an AppImage build path, **not a prebuilt AppImage or a standalone Godot template export**.

## Verification and limitations

Run `./test.sh` to replay the automated native engine tests. TEST-RESULTS.txt records the exact regression result. Checks cover scripted campaign traversal, both original battle outcomes, all eleven physical errand paths, the three district thresholds, new encounters, shop purchases and upgrades, skill points and caps, farm watering/harvest/sale/cooking, companion care, scheduling and all 50 phrase/voice references, atlas regions, audio loading, migrated and corrupted-save recovery, data validation controller action mappings, actual synthetic joypad button/trigger routing, spaced cross-context recall, English fallback, all NPC roles, phrase substitutions, repeatable quests and recall-ticket persistence, all 117 authored construction puzzles, four full physical expeditions, twelve reachable landmarks, daily guardian rematches and the new artwork decode. The checks include many asset-reference assertions, not thousands of separately playtested features.

The edition retains the original title illustration, generated rain ambience, upgraded typography and day-night/weather rendering from the prior native version. Most in-world sprites and interior art are the original user-supplied artwork; several newly written narrative lines are text-only because there is no matching original recording. The entire HTML curriculum and all of its systems have not been ported. All original extracted audio and art remain included.

**Graphical validation:** twelve actual 1280×800 screens were rendered through Godot's OpenGL compatibility renderer using Mesa llvmpipe, inspected, and captured. The screenshots in `preview/` are from the running game, not concept mockups. **Actual Steam Deck hardware, GPU frame pacing, battery draw, audio playback through speakers, sleep/wake and Steam Input/Gaming Mode behavior could not be tested here.** The test machine also lacked a system speech-dispatcher library; optional Spanish OS speech could not be exercised. Scripted and software-rendered checks are not a substitute for physical-device or independent human fun testing. Use the included hardware test checklist to validate on-device. No Steam certification or commercial-release guarantee is implied.

Godot and its dependencies are licensed separately; see runtime/THIRD-PARTY-NOTICES.txt. Included Inter and Fraunces fonts have their respective OFL notices in assets/fonts. The art and recorded audio from your supplied project remain your existing content. Review rights for commercial distribution.


## Open textbook

Seven practice topics (numbers and time, daily routine, the body, comparing, what happened, favours, plans and wishes) use topics and vocabulary adapted from *Libro Libre: Beginning Spanish* by Erin Huebener (2018), CC BY-NC-SA 4.0. The adapted lines carry the same licence and may not be sold.
