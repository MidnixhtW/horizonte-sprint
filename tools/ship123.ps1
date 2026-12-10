# ship s123: barrio NPC generator, luck games, memory pictures, review fixes
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s122.html"; Copy-Item "$D/$H" out/dl_before_s123.html -Force; Copy-Item "$D/$A" out/dl_before_s123.AppImage -Force
Need "$G/$A" "out/ship_s122.AppImage"
"Drive matches s122; Downloads copies backed up"
Copy-Item out/ship_s122.html out/ship_before_s123.html -Force
Copy-Item out/ship_s122.AppImage out/ship_before_s123.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s123.html -Force; Copy-Item out/appt.AppImage out/ship_s123.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s123"; $NOTES = "La gente del barrio: an offline generator mixes random people (names, jobs, personalities, quirks, pixel portraits, rare shiny ones), each marked 🎲 «al azar» with their trait recipe, each with a job (rides, chance tickets, tips, frases de la casa), branching Costeño street chats and friendships. La suerte costeña: El chance daily lottery, raspa y gana, dominoes with bets against Baye, and random street surprises, coins only with honest odds. 60 new pixel memory pictures (48 words, 12 sentence scenes) next to Spanish options and in the Libreta, plus a picture game. Fixes from two code reviews and playtests: same-day boss lockout, double-counted score, Escape/B back, no-reset combo, X walks you to your goal, keyboard after the opening, Boceto count, boss counter, a 🌱 count for phrases planted today.";
Set-Location $SP
git add tools pics123src/sheet1.png pics123src/sheet2.png pics123src/sheet3.png pics123src/sheet4.png pics123src/sheet5.png .claude/launch.json; git commit -q -m "$N ship: barrio NPC generator, luck games, memory pictures, review fixes" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"











