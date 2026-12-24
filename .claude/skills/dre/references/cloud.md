# Running Dre in Claude cloud (claude.ai/code)

The Dre skill lives in the game repo at `.claude/skills/dre/`, so any Claude Code session on MidnixhtW/horizonte-sprint can use it: on the desktop, on the web, or in a cloud environment. The learning record (`learning-record.md`) lives here too. Commit it after a session so the next session, local or cloud, sees the same Dre.

## What differs from the Windows desktop

| Need | Desktop (Windows) | Cloud (Linux container) |
|---|---|---|
| Shell | PowerShell; the Bash tool may be broken | bash |
| The built game | `cur/emp.html` from `tools/build79.ps1` (about 10 min) | Not in git (over 100 MB). Download the last release: `gh release download <tag> -R MidnixhtW/horizonte-sprint -p "Horizonte.Sprint.html" -D out/` |
| Late-step rebuild | `tools/chain165.ps1 -Target out/x.html` | `node tools/chain.js --base out/Horizonte.Sprint.html --after fx168f --out out/x.html` applies every late step listed after the named one (see tools/chain.js) |
| Headless browser | Edge, via tools/cdp150.js | Chromium or Chrome: set `HZ_BROWSER=/usr/bin/chromium` (or wherever it is); cdp150 reads it |
| Audio clips | The repo's `audio/` folders | Same (in git) |
| Ship (Downloads, Drive, release) | `tools/shipNNN.ps1` | **Not possible**: there is no Drive and no Downloads. Commit and push the source, and say that the next desktop session ships |

## Cloud session checklist

1. `git pull`, then read this skill's SKILL.md, references/persona.md and learning-record.md.
2. Get the latest release HTML into out/ (as above). If `gh` isn't logged in, ask the user. Never guess tokens.
3. Install a headless browser if none is present (for example `apt-get install -y chromium`, or `npx playwright install chromium`, then point HZ_BROWSER at it).
4. Play and test as usual. Fix only in `tools/` (plus `data/` when a step embeds it) and this skill's record.
5. Run the tests that matter on the rebuilt copy (`node tools/<test>.js out/x.html`).
6. Commit the `tools/` changes and the updated learning record to a branch, push, and say what needs a desktop build and ship.

## Things that stay true everywhere

The user's rules, the save safety (throwaway saves only), the honesty rules for the record, and the "never read code to answer a check" rule.
