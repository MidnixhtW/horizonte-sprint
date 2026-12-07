# Horizonte Sprint

A Costeño Spanish learning RPG set in Cartagena. One HTML file for the browser, plus a Steam Deck AppImage.

## Play

Download the latest game from the Releases page:

- `Horizonte.Sprint.html`: open in any browser.
- `Horizonte_Sprint-x86_64.AppImage`: Steam Deck and Linux.

## Build

The game is built by a pipeline of patch steps over a base file.

1. Download `pre77.html` from the latest release into `out/`.
2. Run `powershell -ExecutionPolicy Bypass -File tools/build79.ps1`. It writes `cur/emp.html`.
3. Run `node tools/smoke72.js` for the automated checks.
4. Ship scripts (`tools/shipNN.ps1`) build the AppImage and copy the files out.

## Layout

- `tools/`: build steps, checks and ship scripts.
- `cur/`: runtime sections and data.
- `audio/`: recorded voice clips.
- `freq/`, `vocab/`: word lists.