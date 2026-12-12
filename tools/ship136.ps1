# ship s136: all-skills review pass overseen by Dre
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s135.html"; Copy-Item "$D/$H" out/dl_before_s136.html -Force; Copy-Item "$D/$A" out/dl_before_s136.AppImage -Force
Need "$G/$A" "out/ship_s135.AppImage"
"Drive matches s135; Downloads copies backed up"
Copy-Item out/ship_s135.html out/ship_before_s136.html -Force
Copy-Item out/ship_s135.AppImage out/ship_before_s136.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s136.html -Force; Copy-Item out/appt.AppImage out/ship_s136.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s136"; $NOTES = "All-skills review pass (UX/accessibility/interaction, video capture + visual craft, Palteca/military/coach learning audit, Costeño advisor, code/feel), fixes applied by Dre: blessing end card no longer traps you in the Libreta, HUD chips no longer cover labels, 12px minimum, clear selected state in Ajustes English option, more UI emoji turned into pixel icons, map fills the screen (no black strip), LB/RB section focus, 150 ms double-press guard; voice speed no longer sticks at 0.75x, attack panel answers on B/X, Repaso re-reviews due phrases first, Parche rank only rises on real evidence, Léela label for lines without audio, Costeño text fixes. Smoke 90 checks + all suites pass.";
Set-Location $SP
git add tools .gitignore; git commit -q -m "$N ship: all-skills review pass, Dre fixes (focus, HUD, map width, voice rate, Repaso, honest rank)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"











