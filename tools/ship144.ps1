# ship s144: Dre autonomous playthrough fixes (fx158a/b/c)
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s143.html"; Copy-Item "$D/$H" out/dl_before_s144.html -Force; Copy-Item "$D/$A" out/dl_before_s144.AppImage -Force
Need "$G/$A" "out/ship_s143.AppImage"
"Drive matches s143; Downloads copies backed up"
Copy-Item out/ship_s143.html out/ship_before_s144.html -Force
Copy-Item out/ship_s143.AppImage out/ship_before_s144.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s144.html -Force; Copy-Item out/appt.AppImage out/ship_s144.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s144"; $NOTES = "Dre playthrough fixes. Campaign and scenes: Arbol and calls never mark a fitting reply wrong; Escucha says Le entendi; HUD buttons stay on screen; Cazapalabras pictures fixed; Remember-it hints match their answers; Spanish-first toasts; Tia Tachi serves the first plate. Battles and hub: the Golpe strike bar waits for you (no timer) and any press helps; boss replies no longer give the answer away by length; battle end screens fit; Sin red boss bar moves on hits; net that cannot catch is disabled; COMBO chip only in battles; mic icon replaced. Menus: Ajustes, Esta semana, Domino and many menu screens Spanish first; backup code box no longer scrolls; Next step line readable; streak note no longer loss-framed.";
Set-Location $SP
git add tools .gitignore cur/bosses_rt.js data/mi_espanol.json; git commit -q -m "$N ship: Dre playthrough fixes (campaign, battles, hub, menus)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"











