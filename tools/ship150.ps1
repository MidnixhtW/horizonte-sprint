# ship s150: console-indie pass (quiet slate chrome, pixel icons, keycaps, human copy, title card, transitions, fight feel)
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s149.html"; Copy-Item "$D/$H" out/dl_before_s150.html -Force; Copy-Item "$D/$A" out/dl_before_s150.AppImage -Force
Need "$G/$A" "out/ship_s149.AppImage"
"Drive matches s149; Downloads copies backed up"
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s150.html -Force; Copy-Item out/appt.AppImage out/ship_s150.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"

# GitHub: source push + release with the 3 big files
$N = "s150"; $NOTES = "Console-indie pass: a pixel title card of Cartagena at dusk, quiet slate menus with hairlines instead of glows and gradients, a new type pairing (Atkinson Hyperlegible for reading, Pixelify Sans for titles), one hand-drawn pixel icon set in place of emoji, every pad prompt as the same keycap, about 60 system lines rewritten so they read like a game and not a chatbot, fades and a dither wipe into fights, hitstop, screen shake on big hits, pixel damage numbers and a catch card. Fixes: creature voice clips found again in the page head, damage numbers in the pixel font, larger-text screens fit the Deck again, a quest line and a practice note now Spanish first.";
Set-Location $SP
git add tools data/un174c_copy.json .claude/skills/dre "reports/Dre project board.md"; git reset -q -- "tools/fx175a*" "tools/fx176*" "tools/fx177*" "data/fx175a*" "data/fx177*"; git commit -q -m "$N ship: console-indie pass (quiet slate chrome, pixel icons, keycaps, human copy, title card, transitions, fight feel)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"

