# Game-dev toolkit (from the skills people like, December 2026)

Distilled from the most-used open game-making skills and plugins, in Dre's own words with credit. Sources: gamedev-skills/awesome-gamedev-agent-skills (Apache-2.0), Donchitos/Claude-Code-Game-Studios (MIT), Phaser's official skills (MIT), PlayableIntelligence/game-creator (MIT), fagemx/gstack-game (MIT) and mankidev/codixel (MIT). No code or long text is copied, and none of their scripts or hooks are installed.

**Where this clashes with the user's rules or the priority order (fun first, then consistent and fast learning), the user wins.**

These are my own summaries, with credit. Numbers are the sources' starting points, not laws. Where one clashes with a Horizonte rule (no typing, no mic, Spanish-first, chance rules as currently set), the Horizonte rule wins.

## A. Feel pass: the 4-beat chain and a /14 score (from gstack-game `feel-pass`, MIT, and awesome-gamedev `game-feel`, Apache-2.0)

- For each core action (answer pick, battle hit, catch, coin pickup, door, menu confirm), trace four beats: **anticipation → action → impact → resolution**. Name the channel (visual, audio, rumble, camera) and the timing in ms or frames for each beat. A missing beat or a missing channel is a finding. Example: a correct answer with a flash but no sound reads as hollow.
- **Dead time** (no input and nothing worth watching on screen): under about 5 frames is fine. 15 to 30 frames is suspect. Over 0.5 s, flag it. Over 1 s, escalate, unless it's an authored reveal. Apply this to Horizonte's text reveals, battle transitions and scene loads.
- **Score it out of 14**, 0 to 2 points each: responsiveness, clarity, impact, rhythm, payoff, dead time, overload. After a fix, re-score and show the change per part. If the total drops, warn loudly: the new juice probably broke something else.
- Judge the **50th repetition**, not the first. Narrate in first person what happens after each press. If Dre can't describe the exact response, he hasn't checked the feel.
- **Feedback tiers** (awesome-gamedev): give every event a small, medium or large tier, all fired from one `feedback(tier, pos)` call so effects stay in proportion:
  - small: no hit-stop, 0 to 4 particles, a tick sound (coin, hover);
  - medium: hit-stop about 40 to 60 ms, 6 to 12 particles, a flash (normal hit, correct answer);
  - large: hit-stop about 100 to 150 ms, 20 to 40 particles, flash, zoom or a number pop (boss, rank up).
- Feel gotchas to check in code:
  - Shake comes from a decaying "trauma" value squared, using smooth sines or noise. A fresh random offset every frame looks like static.
  - Shake and UI tweens run on real time during hit-stop, and one owner controls game speed.
  - Two hits 30 ms apart must not end the freeze early.
  - Every effect snaps back to its rest value.
  - Buffer input through freezes and keep freezes under about 0.15 s.
  - Never put juice on collision bodies.
- **Accessibility toggles for juice:** shake strength 0 to 100 %, reduce flashing (no more than 3 big flashes a second, WCAG 2.3.1) and reduce camera motion. With all three turned down and sound muted, the outcome must still be readable.
- Pickup rule (gstack): items that fly to the counter feel like something. Items that teleport feel like nothing.

## B. Player walkthrough with time checkpoints (from gstack-game `player-experience`, MIT)

Dre's playtest mode can use these checkpoints and their auto red flags:
- **0 to 30 s:** what is on screen first, how obvious the first input is, and how long until the player *does* something. Red flags: a text wall before the first input, a load over 5 s with no feedback, no clear start.
- **30 s to 5 min:** how many new ideas in the first 2 min (more than 3 risks overwhelm), when the first "aha" lands, the first failure and recovery, the first real choice. Red flags: a tutorial over 3 min before free play, no aha by 2 min, a failure with no explanation, a choice with one obvious answer.
- **5 to 15 min:** does the core loop vary by the third repeat, has a reward or progress signal appeared within 10 min, do peaks and calm alternate, is there a natural stopping point and a reason to come back.
- Present one phase at a time and log an emotion word at each checkpoint (curious, lost, bored, proud).

## C. Gameplay invariants as smoke tests (from game-creator `game-qa`, MIT)

Add these to Dre's Tester lens and to `smoke72`-style tests:
1. Progress can actually be earned (score, coins and the escalera step all move on correct play).
2. The fail state can trigger, and **doing nothing never wins**. Write the no-input test and make it assert the losing or neutral outcome.
3. Every button and pad prompt shows visible text or a glyph.
4. A `render_game_to_text()` style hook returns valid JSON of the live state (scene, HP, coins, current prompt, focus). Tests and Dre then read state instead of guessing from pixels.
5. Restart safety: three restarts give the same state, with no stale listeners, timers or doubled audio.
6. Mute exists and toggles.
7. Audit every collision or interaction handler for one-sided effects (A changes B, but B never changes A).

## D. Browser playtest recipe: before → input → after (from awesome-gamedev `web-game-playtest`, Apache-2.0)

- Pick something observable before, send a real input, check the result after. Example: coins read 40, pick the right answer, coins read 45. Add a failure route, then restart in the same tab and check that one action still counts once.
- **Hold the confirm key on a focused button.** Native key repeat can fire it several times. This matters for a pad that maps A to Enter.
- Wait for real interactive state, not just a canvas on the page. Never edit state to force a pass.
- Capture the opening, active play and the outcome. Look at the whole frame for clipped text, overlaps and a blank renderer. Check a short screen too (1280×800 is the Deck).
- Treat page exceptions, console errors and failed requests as failures. Make sure the state and the screenshot agree.
- Open the standalone HTML **offline** to catch hidden network dependencies.
- Gotcha: a test that passes without the player moving asserted something that was already true.

## E. Pad and Deck UI checklist (from awesome-gamedev `game-ui-ux` and `input-systems`, Apache-2.0, plus Phaser `input` and `scale-and-responsive`, MIT, and Donchitos `ux-review`, MIT)

- Every screen focuses one control as it opens, and again when a screen above it closes. Focus stays trapped inside modals. Focus style differs from hover. Mouse movement never leaves nothing selected.
- Screens work as a **stack**: push for an overlay, pop for back. Only the top screen takes input. Separate booleans like `inSettings` and `confirmOpen` break once a third overlay arrives.
- Use a **radial** stick deadzone (about 0.2) with rescaling past it. Per-axis deadzones snap diagonals.
- Use an input buffer of about 0.1 to 0.2 s for actions, counted in game time, so it doesn't expire during pause or hit-stop.
- Separate the first press from a held button, and ignore key repeat.
- Swap glyphs to the last device used, live. Never show "Press Space" to a pad player. Steam Input can report every pad as an Xbox pad, so don't trust the pad's name.
- Offer toggle or hold, no required chords, and an unbindable way back to the menu.
- Text at least 18 px at 1080p on PC (26 px at 1080p for TV or console), scalable to 200 %. Gameplay text needs 4.5:1 contrast. Never use colour alone (add an icon or shape).
- Pixel art at fractional scale shimmers. Scale by whole numbers. Phaser's way is `pixelArt: true` with mode `NONE` and `MAX_ZOOM`, recalculated when the window resizes.
- Phaser gamepad gotchas: a pad shows up only after a button is pressed, and `CONNECTED` fires only for pads plugged in later, so check `pad1` first. Keys captured by `addKey` can't be typed into HTML inputs. That doesn't matter under the no-typing rule, but it explains stuck keys.
- Some features are pad-only, with no mouse-like precision needed.

## F. Balance with numbers, and "NOT ASSESSED" over fake passes (from Donchitos `balance-check`, MIT, and awesome-gamedev `rpg`, Apache-2.0)

- Every value is checked against a written target. A value with no target is listed as "no target, not judged", never as fine.
- If the data is missing, the verdict is **NOT ASSESSED**, and that counts as a success. A green result from a scan that had nothing to scan proves nothing. This is a good honesty rule for Dre's learning record and rank checks.
- Verdict order: CRITICAL (one dominant strategy, a stall, an economy loop with no sink) > CONCERNS > NOT ASSESSED > HEALTHY.
- Economy: map every faucet and sink with rates and project the totals forward. Check for infinite loops and items never worth buying.
- RPG starting targets:
  - pacing first: about 3 to 5 min per level early, 30 to 60 min near the cap, with the XP table built from minutes;
  - a normal enemy dies in 2 to 4 hits, the player survives 5 to 8 hits, a boss takes 25 to 60;
  - ratio defence `dmg*K/(K+def)` over subtractive defence;
  - about ±10 % variance.
  - Write a script that prints one row per level and fails when a row leaves the targets. Also test that equipping and unequipping returns stats exactly to where they were.
- Show displayed numbers from the same rounded value the combat code uses.

## G. Scored improve pass (from game-creator `improve-game`, MIT)

Dre's autonomous mode can use this exact loop:
1. Read everything.
2. Score each area 1 to 5: feel, visuals, UI, audio, code, restart safety, performance, player experience, input, invariants, entity size, tests.
3. List the top 5 to 8 fixes ranked by player impact, with the files each touches.
4. Fix them one at a time, building after each.
5. Report the total score before and after.

Run it again and the next pass finds the next tier of fixes. Also: characters should be big enough to read (game-creator suggests about 12 to 15 % of screen width for character-led games).

## H. Level and pacing rules (from awesome-gamedev `level-design`, Apache-2.0)

- Make sure the layout plays before adding art.
- Teach a hazard safely before testing it.
- Alternate intensity with calm, and put a rest and a save before a climax.
- Guide players with sightlines, lights and landmarks, not walls.
- Signpost one-way moves.
- Check the order that keys and gates open, not just that everything connects. A flood fill says every room connects while the key still sits behind its own door.

## I. Audio checks for a browser game (from awesome-gamedev `audio-design`, Apache-2.0, and Phaser `audio-and-sound`, MIT)

- Use buses (Music, a duck bus, SFX, UI, Voice). Square the 0..1 slider before converting it to dB. Duck music on a separate bus so the player's slider survives.
- Loudness targets: about -18 LUFS for handheld (Deck) and -24 LUFS for TV, with true peak at or below -1 dBTP. Measure with `ffmpeg ebur128`. Streaming's -14 LUFS is not a game target.
- Vary repeated SFX with small pitch and volume offsets. Cap how many sounds play at once.
- Browser checks: is the AudioContext suspended until the first input, is there silence after switching tabs, does audio double after a restart.
- A test-only `AnalyserNode` after the master gain can prove a cue made sound and that mute silenced it.

## J. Pixel-art craft and self-review (from codixel, MIT)

- Build colour ramps with **hue shifts**: darker steps go cooler, lighter steps go warmer, saturation drops a little at both ends. A ramp that only changes lightness looks dead.
- Keep colours as flat bands and dither only a thin strip where two bands meet. No full-area dither, no smooth gradients.
- Use 1 px pixel-perfect lines with no L-corners, one ramp step darker than their surroundings.
- Selective outlines take colours from the sprite's own ramp, not black.
- Self-check before showing anything:
  - view it at 1x on a plain background next to the zoom;
  - count the pixels each step changed (zero changes means the step failed);
  - name the reason for every tone patch;
  - check light direction across all parts;
  - put the previous version beside the new one so a fix doesn't lose something good.
- When the user says "too much", change it by about half, not all the way.
- Start from a reference image rather than drawing complex subjects from imagination.

## K. Performance and soak (from awesome-gamedev `performance-optimization`, Apache-2.0, and Donchitos `soak-test` and `perf-profile`, MIT)

- Read frame time in ms, not FPS. Set per-system budgets, or slow decline goes unnoticed.
- First-use hitches (an effect or sprite appearing for the first time) often vanish on the second run. Preload or warm them.
- Do a long session on the Deck: compare minute 1 with minute 30 for heap growth, listener count and work that piles up each round.
- Never claim "headroom" without real profiler data.

## L. Report hygiene (from Donchitos `playtest-report`, MIT)

- Sort findings into four buckets: **design**, **balance**, **bugs** (crash, softlock, frame drop), **polish**. Defects go in the bug table, not under pain points.
- The report header records the build, input method (pad), session type (first time, returning, targeted) and duration. It ends with the top 3 priorities.
- Flag any observation that contradicts the design doc.

## Don't take

- The full studio templates (Donchitos with 49 agents, BMad, gstack's pipeline). They're too process-heavy for one HTML game and one person, and Dre already has project-lead mode.
- gstack's monetization language (whales, D1/D7 churn targets). It clashes with the anti-exploit stance in Dre's game-engagement rules.
- game-creator's deploy, viral and monetize skills (outward-facing publishing, email login, Play.fun ads).
- The "AskUserQuestion after every phase" pattern, which would stall Dre's autonomous playthroughs.

