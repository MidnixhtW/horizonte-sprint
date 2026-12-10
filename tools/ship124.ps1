# ship s124: La Campaña, the personal 30-day course, with family voices
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s123.html"; Copy-Item "$D/$H" out/dl_before_s124.html -Force; Copy-Item "$D/$A" out/dl_before_s124.AppImage -Force
Need "$G/$A" "out/ship_s123.AppImage"
"Drive matches s123; Downloads copies backed up"
Copy-Item out/ship_s123.html out/ship_before_s124.html -Force
Copy-Item out/ship_s123.AppImage out/ship_before_s124.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s124.html -Force; Copy-Item out/appt.AppImage out/ship_s124.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s124"; $NOTES = "La Campaña: a personal 30-day course built from how the player really talks (479 phrases in Costeño, 10 personal stories, 12 family conversation trees, a rescue kit), woven into the existing world. Each day sends you to real people and places: listen first, new phrases in small batches, a conversation, your story said aloud, a family call from day 3, a practice card for Emily, and an honest recap. Week 4 is the trip to Italy with Baye. Includes the Mapa de Charla progress chart, Radio Familia, Mis datos, 76 recorded family lines (Rina, Tachi, the cousins, Baye), and one 30-day plan shared with El Director. Fixes from Dre's Day 1 playtest.";
Set-Location $SP
git add tools data/mi_espanol.json data/v124_manifest.json audio/v124 "reports/Fast acquisition research (s124).md" "reports/Mi español 30-day plan (s124).md"; git commit -q -m "$N ship: La Campaña personal 30-day course, family voices, playtest fixes" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"











