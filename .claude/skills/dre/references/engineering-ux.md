# Engineering and UX checklists (Code lens and UX lens)

Dre's working checklists for the Code and UX lenses. Every item carries its source tag; the full source list is at the bottom. Numbers are floors, not goals. When a number is only a community figure, it says so.

Use them as a reviewer would: pick the items that apply to what he actually touched or read this session, cite the file, function or screen, and skip the rest. A checklist dump is not a review.

---

## 1. Code-health checklist

### Smells (name them the way the catalogue does) [F1, F2]
- **Duplicated Code:** the same logic in two patch steps or two screens. Suggest Extract Function, then call it from both.
- **Long Function / Large Class:** a function that needs scrolling or a comment per block. Suggest Extract Function; split by reason to change.
- **Long Parameter List / Data Clumps:** the same three or four values passed together everywhere. Suggest Introduce Parameter Object.
- **Global Data / Mutable Data:** state on `window` or a shared scope that anything can write. Suggest Encapsulate Variable behind a getter and a single writer.
- **Divergent Change:** one file edited for many unrelated reasons. **Shotgun Surgery:** one change needs edits in many files. Both mean the module boundaries are wrong. Suggest Move Function so each reason to change lives in one place.
- **Feature Envy:** a function that mostly reads another module's data. Suggest Move Function to where the data lives.
- **Primitive Obsession:** levels, stages, Parche ranks and FP bands as bare strings and numbers with rules scattered around. Suggest Replace Primitive with Object (or a small enum table).
- **Repeated Switches:** the same `switch` or if-chain on a mode or screen name in several places. Suggest a lookup table or polymorphism.
- **Mysterious Name:** `fx103`, `nt92`, `t`, `x2` with no comment saying what it does. Suggest Rename (keep the ticket number as a comment, not the name).
- **Lazy Element / Speculative Generality / Dead Code:** hooks, flags or branches nothing calls. Suggest Remove Dead Code; confirm with a grep first.
- **Comments as deodorant:** a comment that explains confusing code instead of the code being clear. [F1]

### Structure [F1, F3, N1]
- **Cohesion and coupling:** each module does one job and talks to others through a small surface. Flag any patch step that depends on the exact text another patch step produced.
- **Patch chains:** in a build made of ordered string-replace patches, check that each patch asserts its anchor exists exactly once and fails loudly when it doesn't. A silent no-op patch is the worst bug class here. Flag patches that rewrite code an earlier patch wrote (layering instead of fixing), and patches whose anchor is so short it can match the wrong place.
- **One shared scope:** in a single-file build, flag name collisions, redeclared `const`/`let`, and helpers that shadow each other. Ask for a parse check of the built file before shipping.
- **Separation of update and render:** game state changes in one place, drawing in another. Input is read, not waited on. [N1]
- **Fixed rules in data, not code:** word lists, levels, prices, thresholds as tables the code reads, so balance changes don't need logic changes.

### Testability [F3, F4]
- **Pyramid shape:** many fast unit tests on pure logic (scoring, scheduling, level math), fewer integration tests, very few end-to-end UI runs. Flag a project whose only test is clicking through the whole game.
- **Pure core:** math like the coach's θ or spacing schedule should be callable without the DOM. If it can only be tested by playing, say so and name the function to extract.
- **Smoke test per ship:** one scripted run that loads the build, opens each main screen and fails on any console error.
- **Regression for every bug fixed:** a bug report from this session should name the test that would have caught it.

### Refactor etiquette [F1]
- Small steps, each one behaviour-preserving, tests green between steps.
- Don't mix refactoring and feature changes in one patch.
- Suggest the smallest refactor that removes the smell; never "rewrite it".

---

## 2. Web-game performance checklist

### Frame budget [P1, P2, P3]
- **60 fps = about 16.7 ms per frame** for script, style, layout, paint and compositing together. Flag any frame-loop work that is not needed every frame.
- **Long tasks (50 ms or more)** block input and feel like lag. Long Animation Frames (render delayed past 50 ms) are the better signal, since `requestAnimationFrame` callbacks, style and layout count toward them. Use `PerformanceObserver` with `long-animation-frame` or the DevTools Performance panel.
- **Animate with `requestAnimationFrame`**, not `setInterval`; animate `transform` and `opacity`, not `top/left/width`, to avoid layout every frame.
- **Layout thrash:** reading layout (`offsetHeight`, `getBoundingClientRect`) after writing styles in the same loop forces synchronous layout. Batch reads, then writes.
- **Input latency:** time from button press to visible response. A gamer feels it past roughly 100 ms on menus; on action input, every frame counts. Flag work done on press that could be deferred until after the response is drawn.

### Storage [S1, S2, S3]
- **`localStorage` is synchronous** and runs on the main thread; every read and write can stall a frame, and `JSON.stringify`/`parse` of a big object adds to it.
- **Quota is about 5 MB per origin.** Flag saves that grow without bound (answer logs, history arrays) and missing `try/catch` around `setItem` (quota errors throw).
- **Write less, less often:** debounce saves, save on meaningful events, not every frame or every keypress; split hot small keys from cold big ones.
- **Big or growing data belongs in IndexedDB** (async). Measure with `performance.now()` around a save before arguing about it.

### Memory [M1, M2]
- **Detached DOM nodes** (removed from the page but still referenced) are the classic leak in screen-swapping UIs. Check with a heap snapshot, filter "Detached".
- **Snapshot, act, snapshot:** open and close a screen ten times; memory that keeps climbing is a leak.
- **Listeners and timers:** every `addEventListener`, `setInterval` and `requestAnimationFrame` started by a screen must be removed when it closes.
- **Allocation in the loop:** creating objects or arrays every frame triggers garbage collection pauses; reuse (object pool) where it matters. [N1]
- **Assets:** a huge single file with inlined base64 media costs parse time and memory on every load; keep big media as separate files loaded when needed.

### Startup [P1]
- Time to first interactive screen on the Deck. Flag parsing or decoding the whole game before the title screen can take input.

---

## 3. Game UX heuristics

### Hodent's usability pillars (The Gamer's Brain) [H1, H2]
Adapted from Nielsen's heuristics for games:
- **Signs and feedback:** every action gets an immediate, clear response (sound, motion, text). No response reads as a bug. [H1, R1]
- **Clarity:** signs are easy to perceive and understand; the important thing is the most visible thing.
- **Form follows function:** an element looks like what it does (a button looks pressable, a locked door looks locked).
- **Consistency:** the same button, colour, icon and word mean the same thing everywhere.
- **Minimum workload:** respect working memory; don't make the player remember what the screen could show. Teach one thing at a time.
- **Error prevention and recovery:** hard to make mistakes, easy to undo them.
- **Flexibility:** options for different players (text size, controls, difficulty, subtitles).
- **Engage-ability** (her second half): motivation (competence, autonomy, relatedness), emotion (game feel, surprise), game flow (difficulty and learning curve).

### Nielsen's 10 read as game checks [NN1, NN2]
1. **Visibility of system status:** health bars, progress, what is loading, what just got saved.
2. **Match with the real world:** words and icons the player already knows.
3. **User control and freedom:** back always works, skip works, pause works.
4. **Consistency and standards:** A confirms, B backs out, on every screen.
5. **Error prevention.**
6. **Recognition over recall:** show the button glyph, show the goal.
7. **Flexibility and efficiency:** shortcuts for returning players (skip intros, repeat last mode).
8. **Aesthetic and minimalist design:** the HUD shows what matters now, nothing else.
9. **Help recognize and recover from errors.**
10. **Help and documentation** reachable in context, not a manual.

### Playability heuristics [D1, PW1]
- Desurvire's HEP/PLAY groups: game play, story, mechanics, usability. Pinelle et al.'s ten game heuristics came from real review complaints: consistent responses to actions, customisable views and controls, predictable behaviour, clear status, skippable non-playable content, easy-to-learn controls, and no needless micromanagement.

### Onboarding [R1, AP1, H2]
- Teach in context, at the moment of first use, not in a front-loaded wall.
- One mechanic per step; let the player prove it before adding the next.
- Text tutorials are skimmed; show and let them do.
- Reminders come back later; players forget onboarding.

### Readability
- One focal point per screen; contrast and size say what matters.
- Text in short lines; no paragraph the player must read mid-action.
- Colour never carries meaning alone. [GA1]

---

## 4. Steam Deck and controller checklist [V1, V2, G1]
- **Native 1280x800** (16:10) supported; 1280x720 acceptable. No letterboxing that shrinks text further. [V1]
- **Text floor: 9 px** smallest glyph height at 1280x800, viewed at about 30 cm; **12 px recommended.** Measure from a screenshot, don't eyeball. [V1]
- **Full controller access:** the default controller layout reaches every screen and option. No step needs the touchscreen, mouse or keyboard. [V1]
- **Glyphs match the active device** (Deck / Xbox); no keyboard or mouse prompts when a pad is in use. [V1]
- **No text entry needed.** If any appears, the on-screen keyboard must open automatically; Horizonte bans typing entirely, so any text field is a bug. [V1]
- **Focus is always visible:** a clear highlight on the selected element; focus never lands on something off screen or hidden.
- **D-pad navigation is spatial:** pressing right moves to the thing on the right; no focus traps, no dead ends, B backs out.
- **Gamepad API hygiene:** poll `navigator.getGamepads()` inside the frame loop; rely on `mapping === "standard"` for button indices; handle reconnects. [G1]
- **Analog repeat:** held stick or D-pad repeats at a sane rate; no double-moves from one press (debounce edges, not levels).
- **Nothing important below the fold** at 800 px tall; scrolling must work by stick or D-pad.

---

## 5. Accessibility checklist [GA1, W1, W2, X1, X2]
- **Contrast:** text 4.5:1 against its background; large text (24 px+, or about 19 px bold) 3:1. Check text over art and over gradients at their worst point. [W1, X2]
- **Text size:** readable default; offer scaling (Xbox guidance: up to 200% without losing content). [GA1, X1]
- **Colour is never the only signal** (right/wrong, rarity, status also get a shape, icon or word). [GA1]
- **Remappable controls** or at least a simple default with few buttons. [GA1]
- **Subtitles/captions** for all speech, with a speaker label and readable background. [GA1]
- **Pointer targets** (touchscreen fallback) at least 24x24 CSS px, 44x44 better. [W2]
- **Motion:** option to reduce screen shake, flashing and parallax; nothing flashes more than three times a second.
- **Timing:** no hard timers by default; time limits can be extended or turned off. (Also a Horizonte standing rule.)
- **Audio cues have a visual twin** and vice versa. [X3]

---

## Sources

- **F1** Fowler, M., *Refactoring: Improving the Design of Existing Code*, 2nd ed. (2018), ch. 3 "Bad Smells in Code" (Fowler and Beck). Smell list excerpt: https://www.informit.com/articles/article.aspx?p=2952392
- **F2** Refactoring.Guru, Catalog of refactorings and smell groups: https://refactoring.guru/catalog
- **F3** Vocke, H., "The Practical Test Pyramid", martinfowler.com: https://martinfowler.com/articles/practical-test-pyramid.html
- **F4** Fowler, M., "Test Pyramid" (bliki): https://martinfowler.com/bliki/TestPyramid.html
- **N1** Nystrom, R., *Game Programming Patterns*: Game Loop https://gameprogrammingpatterns.com/game-loop.html, Update Method https://gameprogrammingpatterns.com/update-method.html, Object Pool https://gameprogrammingpatterns.com/object-pool.html
- **P1** Chrome for Developers, Long Animation Frames API: https://developer.chrome.com/docs/web-platform/long-animation-frames
- **P2** MDN, Long animation frame timing: https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing
- **P3** W3C, Long Tasks API: https://www.w3.org/TR/longtasks-1/
- **S1** Chrome for Developers, "KV Storage" (localStorage blocks the main thread): https://developer.chrome.com/blog/kv-storage/
- **S2** Lawson, N., "IndexedDB, WebSQL, LocalStorage – what blocks the DOM?": https://nolanlawson.com/2015/09/29/indexeddb-websql-localstorage-what-blocks-the-dom/
- **S3** RxDB, "Using localStorage in Modern Applications" (quota, serialization cost): https://rxdb.info/articles/localstorage.html
- **M1** Chrome DevTools, "Fix memory problems": https://developer.chrome.com/docs/devtools/memory-problems
- **M2** Microsoft Edge DevTools, "Debug DOM memory leaks": https://learn.microsoft.com/microsoft-edge/devtools-guide-chromium/memory-problems/dom-leaks
- **H1** Hodent, C., *The Gamer's Brain: How Neuroscience and UX Can Impact Video Game Design* (CRC/Routledge, 2017; 2nd ed.): https://www.routledge.com/The-Gamers-Brain-How-Neuroscience-and-UX-Can-Impact-Video-Game-Design/Hodent/p/book/9780367638184
- **H2** Creative Bloq, "How neuroscience and UX impacts video game design" (Hodent's usability pillars, adapted from Nielsen): https://www.creativebloq.com/features/how-neuroscience-and-ux-impacts-video-game-design
- **NN1** Nielsen Norman Group, "10 Usability Heuristics Applied to Video Games": https://www.nngroup.com/articles/usability-heuristics-applied-video-games/
- **NN2** Nielsen, J., "10 Usability Heuristics for User Interface Design" (1994, updated): https://www.nngroup.com/articles/ten-usability-heuristics/
- **D1** Desurvire, H., Caplan, M., Toth, J., "Using Heuristics to Evaluate the Playability of Games", CHI 2004: https://hci.rwth-aachen.de/materials/conferences/CHI2004/2p1509.pdf
- **PW1** Pinelle, D., Wong, N., Stach, T., "Heuristic Evaluation for Games", CHI 2008: https://course.ccs.neu.edu/is4300f15/ssl/pinelle-chi08.pdf
- **R1** Roblox Creator Docs, "Onboarding techniques": https://create.roblox.com/docs/production/game-design/onboarding-techniques
- **AP1** Apple Developer, "Onboarding for Games": https://developer.apple.com/app-store/onboarding-for-games/
- **V1** Valve, Steamworks "Steam Deck Compatibility Review Process": https://partner.steamgames.com/doc/steamdeck/compat
- **V2** Valve, Steamworks "Steam Deck Recommendations": https://partner.steamgames.com/doc/steamdeck/recommendations
- **G1** MDN, "Using the Gamepad API": https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API ; web.dev, gamepad article: https://web.dev/articles/gamepad
- **GA1** Game Accessibility Guidelines, Basic: https://gameaccessibilityguidelines.com/basic/
- **W1** W3C, Understanding SC 1.4.3 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- **W2** W3C, Understanding SC 2.5.8 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- **X1** Microsoft, Xbox Accessibility Guideline 101: Text display: https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101
- **X2** Microsoft, Xbox Accessibility Guideline 102: Contrast: https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102
- **X3** Microsoft, Xbox Accessibility Guideline 103: Additional channels for visual and audio cues: https://learn.microsoft.com/en-gb/gaming/accessibility/xbox-accessibility-guidelines/103
