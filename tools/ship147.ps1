# ship s147: Dre round 5 fixes (fx161a/b/c) + s148 engagement audit (fx162a/c, campana rhythm)
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s146.html"; Copy-Item "$D/$H" out/dl_before_s147.html -Force; Copy-Item "$D/$A" out/dl_before_s147.AppImage -Force
Need "$G/$A" "out/ship_s146.AppImage"
"Drive matches s146; Downloads copies backed up"
Copy-Item out/ship_s146.html out/ship_before_s147.html -Force
Copy-Item out/ship_s146.AppImage out/ship_before_s147.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s147.html -Force; Copy-Item out/appt.AppImage out/ship_s147.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"

# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s147"; $NOTES = "Engagement audit and Dre round 5. Feel: answers you knew from memory get a gold De memoria stamp, recent ones a small Bien; a Hoy count of memory answers (resets daily, no streak); boss wins and rank-ups get a full banner and fanfare. Campaign rhythm: weeks 2-4 add a weekly step (barrio revisit with Tachi and the primos, a 3-heart family table challenge, a rehearsal station); after 2+ days away a La ultima vez recap; the day recap teases tomorrow; Mision real comes earlier with Lo hice / Todavia no. One headline score (rank + FP) on the menu, others under Mas detalles, SIELE claim removed; local-only Mis sesiones log and an optional Vuelves manana question. Dre round 5: Friends page Spanish first and civilian; Conversacion scenes Spanish first; stop card works on the pad; exam asks before quitting; about 1,300 why and memory-aid lines Spanish first; item fixes (no vosotros/vos, Rina and Baye never as a couple, no double-correct options); battle HUD fixes.";
Set-Location $SP
git add tools .gitignore cur/bosses_rt.js data/mi_espanol.json; git commit -q -m "$N ship: engagement audit (feedback tiers, campaign rhythm, one score) + Dre round 5" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"
