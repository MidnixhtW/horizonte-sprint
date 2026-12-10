# ship s118: s117 S7 fixes + El Director AI + fluency-gated vehicles + chance rewards back
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s116.html"; Copy-Item "$D/$H" out/dl_before_s118.html -Force; Copy-Item "$D/$A" out/dl_before_s118.AppImage -Force
Need "$G/$A" "out/ship_s116.AppImage"
"Drive matches s116; Downloads copies backed up"
Copy-Item out/ship_s116.html out/ship_before_s118.html -Force
Copy-Item out/ship_s116.AppImage out/ship_before_s118.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s118.html -Force; Copy-Item out/appt.AppImage out/ship_s118.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s118"; $NOTES = "Includes s117 (fixes from the S7 playtest and craft review): one next step everywhere (X, N and Siguiente paso follow the map goal), the stale route chip clears when you arrive so the orange goal arrow comes back, replays give no free items, XP or coins, plaza and boat answers count in the Libreta, Libreta Volver returns to your scene, the stopping card opens right away and names every place you finished, story popups take one press, find cards stay 4 seconds, coins show as a coin icon, later-day visits hide translations for words you already know and add a say-it-from-memory round, and the coach only counts unglossed picks as cold. New in s118: El Director, a free offline AI that runs the barrio for a 30-day plan (neighbours bring back lines you met, picked near your sweet spot, encouraging barks, three daily missions, pace and milestones). Free family vehicles now unlock by fluency level instead of XP. Chance rewards are back: rolled care packages with rare drops, scratch cards, lotteries, mystery crates and the jackpot chest.";
Set-Location $SP
git add tools; git commit -q -m "$N ship: S7 fixes, El Director AI, fluency vehicles, chance rewards back" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"











