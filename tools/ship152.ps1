# ship s152: Emily now speaks in Iris My Love, former Iris roles in Claudia Isabel, Tía Tachi's Easter line back in her own voice
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s151.html"; Copy-Item "$D/$H" out/dl_before_s152.html -Force; Copy-Item "$D/$A" out/dl_before_s152.AppImage -Force
Need "$G/$A" "out/ship_s151.AppImage"
"Drive matches s151; Downloads copies backed up"
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s152.html -Force; Copy-Item out/appt.AppImage out/ship_s152.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"

# GitHub: source push + release with the 3 big files
$N = "s152"; $NOTES = "New voices: Emily now speaks with Iris My Love in every recorded line. The nurse, doctor, guides, lectora, street barks and rumours that used Iris now use Claudia Isabel. Tía Tachi's Easter greeting is back, in her own voice, in the Pascua scene and the Oído costeño ear drill.";
Set-Location $SP
git add tools audio/v181 audio/v182 data/un174c_copy.json data/fx175a_islas.json data/fx177g_bank.json data/fx177h_acc.json data/mi_espanol.json data/creatures170.json data/twists172.json .claude/skills/dre "reports/Dre project board.md"; git commit -q -m "$N ship: Emily in Iris My Love, Iris roles in Claudia Isabel, Tía Tachi's Easter line in her own voice" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"

