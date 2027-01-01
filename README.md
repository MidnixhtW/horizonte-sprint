# Horizonte Sprint

A Costeño Spanish learning RPG set in Cartagena. The main game is Horizonte Dorado: Guardianes, a native Godot 4.8 game for the Steam Deck.

## Play

Download `Horizonte-Guardianes-Guias-s163-Linux.zip` from the latest release, extract the whole folder on the Deck and run `launch.sh`. `Horizonte-Guardianes-Guias-s163-x86_64.AppImage` is the same game in one file.

The last web version is 6.4 Camino Vivo, in release `s157`: `Horizonte.Sprint.html` for a browser and `Horizonte_Sprint-x86_64.AppImage` for Linux.

## Guardianes on main

[Play and test Guardianes](native/GUARDIANES.md) for live duels, physical searches and speaking practice. A new game starts at Emily's front door and runs through 14 chapters, each on a building in the barrio: a short brief, a training fight and a boss, ending with the family dinner. The latest release holds the full game built from this source.

## Native game

- `native/src/`: the game code.
- `native/data/`: story, quests, conversations and family calls.
- `native/tests/`: automated checks. Run them with `./test.sh` in the extracted folder.
- `native/assets/audio/`: only the newest clips. The full art, audio and engine are in the release download.

## Web version

It is built by a pipeline of patch steps over a base file.

1. Download `pre77.html` from release `s157` into `out/`.
2. Run `powershell -ExecutionPolicy Bypass -File tools/build79.ps1`. It writes `cur/emp.html`.
3. Run `node tools/smoke72.js` for the automated checks.

- `tools/`: build steps, checks and ship scripts.
- `cur/`: runtime sections and data.
- `audio/`: recorded voice clips.
- `freq/`, `vocab/`: word lists.
