# Horizonte s121: memorization rework

**Built:** 2026-12-10 from three parallel audits in this folder. Each audit report has the full evidence.

**Audits:**
- Memorization audit - Palteca (s120).md: score 24/36.
- Memorization audit - Military ops (s120).md
- Memorization audit - Game design (s120).md

**Lenses used:** the `game-design` skill (fun and learning together), plus the user's rules.

## What the audits agreed on

1. **Recognition passed as memory.**
   - In 8 of 9 beats where a narrated word showed up in an option, picking that option always won.
   - 12 of 16 beats accepted a polite gesture.
   - S7 had 1 cold recall in 28 picks.
2. **About nine memory models disagreed.**
   - Wounds healed "for a week" after 5 answers in 5 minutes.
   - FSRS was seeded from a record the old model had just reset, so a new item's first gap was 14 h instead of 8.9 days.
3. **Grading was dishonest.**
   - A self-rated 🎙 ✅ counted as Easy (about 3.7× the gain of Good).
   - «Casi» was dropped or counted as a miss.
   - Glossed picks earned the Libreta ✋.
4. **Rule breaks.**
   - Battle timers were on by default (bosses 20 s, elites 12 s).
   - «¿Qué dijo?» questions (¿Te acuerdas?, story checks) used English answer options.
   - Badges were taken away on a miss.
5. **The grammar tagger was broken.** JavaScript `\b` ignores accented letters, so «está», «comí» and «ají» never matched, and «vamos» was tagged as past tense.

## What s121 changes

| Area | Change | File |
|---|---|---|
| Recall, not recognition | **💭 Think first** on later-day visits and in every Recuerdo. The NPC line plays first. The narration (where the echo words live) stays hidden until after the pick. Options appear on «Ya lo pensé» (no timer). Correct gestures drop out when a correct spoken line exists. On a 🔥 Reto the line is heard before it is read. | e108_rt.js `render108`, fx118_rt.js `renderRecall`/`order` |
| After-action review | **📋 Informe** at the end of every place: ✅ N of M (from memory or with help), each miss with "Tú" vs "Mejor" and a 🔊 replay of the recorded line, and what happens next. | e108_rt.js end screen |
| One memory truth | FSRS seeding fixed: a one-time snapshot at load, and new items start from FSRS's own first interval. Wounds heal at FSRS stability ≥ 7 days, and the next review date comes from FSRS. 🔒 Asegurada also shows at stability ≥ 21 days. Scene lines count in the Director's backlog. | fx120_rt.js, fx121.js (`heal`, `locked47`), fx118_rt.js `backlog` |
| Honest grades | Miss = Again; right with help or the gloss on screen = Hard; right from memory or said aloud = Good; Easy is never given. «Casi» counts as a Hard review (scene 🎙 and lesson 🎙). Saying a line has its own production card. The Libreta ✋ only counts words picked without their gloss. | fx120_rt.js hook, e108_rt.js `pick108`/`dlr117`, fx121.js |
| Spanish-only questions | Every «¿Qué dijo?» becomes «¿Cuál oíste? · Which one did you hear?» with Spanish options, English after the pick, and each answer feeds FSRS and the listening skill. | fx121.js `HZes121` in `drill47` |
| No penalties | A later-day lookup no longer strips ✋ (still counted as a slip). A miss no longer takes a point off 🔒 Asegurada. | fx121.js |
| Default timers off | New saves start with timers off; saves on the old default move to off once. Relaxed and Normal stay available in the menu. | fx121.js |
| Fun tied to recall | A right answer from memory (cold, audio or 🎙) can roll a care package: 15%, bad-luck protected. The user's other chance rewards are unchanged. | fx120_rt.js |
| Places as memory hooks | The 💭 goes to a neighbour near the place the line belongs to (method of loci). | fx118_rt.js `chooseMessenger` |
| Grammar tags | Accent-aware word edges, a past-tense irregular list plus endings with a stop list. Old tag counts are reset once. Tested: «hablé», «comió», «fueron», «comí», «llegué», «gustó» → past; «vamos» → not past; «está», «ají» → tagged. | fx120_rt.js |

## Tested in the browser (fresh save)

- **Timers** are off by default.
- **First visit:** no think step, Hard grades (stability 1.4 days), the Libreta credits only the unglossed «dos», and the Informe appears.
- **Later-day visit:** think step with no narration or options before «Ya lo pensé», the pick is logged cold, and the cold Informe lists misses with Tú / Mejor / 🔊.
- **Recuerdo:** think step, then options without a correct gesture.
- **Spanish-only questions:** `HZes121` turns English options into Spanish ones.

## Not done yet (from the audits, ranked)

1. **One word ladder (🌱🔎✋⭐) and one level** across the Libreta, Cazapalabras and the coach. This means cutting meters and is a UI decision for you.
2. **🗝 Llaves:** a cold right pick unlocks a find, shortcut or scene on the map, plus return beats where the situation changes. Some lines would need new voice clips.
3. **Oído costeño II** with r/l swap, velar n and mid-word s across 4+ voices: about 144 paid ElevenLabs clips.
4. **Picture keyword cards** («Clave») for words that keep failing.
5. **Opt-in movement recall:** follow spoken directions with the arrow hidden.
