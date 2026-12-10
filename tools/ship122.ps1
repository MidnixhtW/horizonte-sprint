# ship s122: El Método Parche (Parche ranks + Fluidez Parche replace ILR), s120 algorithm upgrade, s121 memorization rework
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s119.html"; Copy-Item "$D/$H" out/dl_before_s122.html -Force; Copy-Item "$D/$A" out/dl_before_s122.AppImage -Force
Need "$G/$A" "out/ship_s119.AppImage"
"Drive matches s119; Downloads copies backed up"
Copy-Item out/ship_s119.html out/ship_before_s122.html -Force
Copy-Item out/ship_s119.AppImage out/ship_before_s122.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s122.html -Force; Copy-Item out/appt.AppImage out/ship_s122.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s122"; $NOTES = "El Método Parche: ILR labels are gone. Your level is now a Parche rank (Turista, Recién llegado, Mochilero, Mi llave, De la casa, Costeño adoptivo, Mamador de gallo, Hijo de La Heroica) with a Fluidez Parche score from 0 to 1000 across five pillars (Oído, Reflejo, Soltura, Ritmo, Calle). The 🎖 hub shows your rank, what the next rank needs, the 30-day plan with Colombian phrases, and five new games: Hackeo de cognados, Doblaje, Detective de patrones, Boceto (draw to remember) and Sin red rank bosses played by ear. Also in: s120 FSRS memory, per-skill estimates and the Director knobs; s121 think-first recall, the end-of-place report, and battle timers off by default. Costeño advisor text fixes and Dre playtest fixes are included.";
Set-Location $SP
git add tools "reports/Horizonte algorithm upgrade (s120).md" "reports/Memorization audit - Game design (s120).md" "reports/Memorization audit - Military ops (s120).md" "reports/Memorization audit - Palteca (s120).md" "reports/Memorization rework (s121).md" "reports/Costeño advisor review (s122).md" "reports/Dre autonomous S1 (s122).md"; git commit -q -m "$N ship: Método Parche ranks and FP replace ILR, five Parche games, FSRS memory, think-first recall" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"











