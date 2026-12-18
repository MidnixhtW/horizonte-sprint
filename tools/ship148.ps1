# ship s148: six-lens review rework (fx163-fx165) + Dre full playthrough fixes (fx166-fx168)
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s147.html"; Copy-Item "$D/$H" out/dl_before_s148.html -Force; Copy-Item "$D/$A" out/dl_before_s148.AppImage -Force
Need "$G/$A" "out/ship_s147.AppImage"
"Drive matches s147; Downloads copies backed up"
Copy-Item out/ship_s147.html out/ship_before_s148.html -Force
Copy-Item out/ship_s147.AppImage out/ship_before_s148.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s148.html -Force; Copy-Item out/appt.AppImage out/ship_s148.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"

# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s148"; $NOTES = "Big rework from six reviews (UI, game and fun, text, Spanish learning, learning algorithms, Dre) plus Dre's full playthrough. Battles: misses cost Vida (eased in week 1), KO screen with retry, relics fixed, gear as sidegrades, smaller pay. Learning: words count as yours only on a later day, helped answers never own, honest FP that can adjust, one recall target, smaller Repaso (6), new-phrase throttle so La Campana can run past 30 days, bosses you must hear, Hackeo you must read. Warm wood look everywhere, no neon. Hub: one Siguiente paso, 8 menu doors, modules unlocked by rank, city learning spots with NPCs on the map. Family: hermano for Tari and Fredo, senorita Rina and Tia Tachi call from Florida, Rina in person only as a visit. Welcome-back after 3+ days with a short recall. Spanish first in menus, Pensar and the daily challenge; about 200 line fixes from the Costeno advisor. Many pad and fit fixes at all text sizes.";
Set-Location $SP
git add tools .gitignore cur/bosses_rt.js data/mi_espanol.json; git commit -q -m "$N ship: six-review rework (battles with stakes, honest learning math, warm UI, family facts) + Dre full playthrough fixes" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"
