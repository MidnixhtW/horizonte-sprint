# ship s134: Don Ruperto cacharrería, indie UI polish with embedded fonts, Dre readiness fixes
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s133.html"; Copy-Item "$D/$H" out/dl_before_s134.html -Force; Copy-Item "$D/$A" out/dl_before_s134.AppImage -Force
Need "$G/$A" "out/ship_s133.AppImage"
"Drive matches s133; Downloads copies backed up"
Copy-Item out/ship_s133.html out/ship_before_s134.html -Force
Copy-Item out/ship_s133.AppImage out/ship_before_s134.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s134.html -Force; Copy-Item out/appt.AppImage out/ship_s134.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s134"; $NOTES = "Don Ruperto's cacharrería (11 gadgets that change play: bici, mototaxi, ajíes, silbato, parlante, cámara, mapa, dominó), indie UI polish (embedded Pixelify Sans + Atkinson Hyperlegible fonts, pixel focus ring, wood card frames, pixel icons, press flash), and a Dre readiness pass: leave battles by pad, fixed doubled battle badges and layout, X auto-walk past dialogues, Escucha resumes, Ruperto level 3 reachable, bus fare only on buses, no pet Cariño from ¡Pa' fuera!, fairer shop replies, Costeño text fixes.";
Set-Location $SP
git add tools .gitignore; git commit -q -m "$N ship: Ruperto cacharrería, indie UI polish + fonts, Dre readiness fixes" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"











