# ship s113: one shared next goal, whole-number pixel scale, kiosco line follows your pick, no dice in wild fights
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s112.html"; Copy-Item "$D/$H" out/dl_before_s113.html -Force; Copy-Item "$D/$A" out/dl_before_s113.AppImage -Force
Need "$G/$A" "out/ship_s112.AppImage"
"Drive matches s112; Downloads copies backed up"
Copy-Item out/ship_s112.html out/ship_before_s113.html -Force
Copy-Item out/ship_s112.AppImage out/ship_before_s113.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s113.html -Force; Copy-Item out/appt.AppImage out/ship_s113.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s113"; $NOTES = "From the game-eras-craft audit. One next goal: Siguiente paso, the X button and the coach card all point to the same map scene while one is waiting, and X walks you there. Whole-number pixel scale: every art pixel is the same size on screen (5x on the Steam Deck, 16 tiles across), so edges stop shimmering when the camera moves. The kiosco vendor remembers how you took your arepas: with a little ají, without, or just two arepas again (3 new eleven_v4 clips). No dice in wild fights: a fight starts on every 12th step in tall grass, and enemy hits are a fixed amount."
Set-Location $SP
git add tools; git commit -q -m "$N ship: one shared next goal, whole-number pixel scale, kiosco memory follows your pick, no dice in wild fights" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"











