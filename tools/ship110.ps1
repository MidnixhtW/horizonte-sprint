# ship s110: fixes from Dre playtest S4
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s109.html"; Copy-Item "$D/$H" out/dl_before_s110.html -Force; Copy-Item "$D/$A" out/dl_before_s110.AppImage -Force
Need "$G/$A" "out/ship_s109.AppImage"
"Drive matches s109; Downloads copies backed up"
Copy-Item out/ship_s109.html out/ship_before_s110.html -Force
Copy-Item out/ship_s109.AppImage out/ship_before_s110.AppImage -Force
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s110.html -Force; Copy-Item out/appt.AppImage out/ship_s110.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"



# GitHub: every ship also goes to the repo (source push + release with the 3 big files)
$N = "s110"; $NOTES = "Fixes from the S4 playtest. Choice text no longer wraps one word per line. A double press can no longer skip a beat or log an answer you never saw; each pick is acknowledged on the next beat. Woven narration gives its one new-word slot to the word the beat hinges on (calor, nueve, derecho). Recasts explain the slip in one line (caliente vs tengo calor, derecho vs derecha, mi llave). Libreta counts only words used right, shows stages from your own evidence, a peso wallet and your bag, and is in the Status menu. Purchases spend pesos (Emily covers if you run short). New short scene Regalos para la senora Rina uses the mangos and the Wayuu bag. Quick d-pad taps on the map are buffered instead of dropped."
Set-Location $SP
git add tools; git commit -q -m "$N ship: S4 playtest fixes (choice wrap, double press, weave priority, Libreta, wallet, gifts, map taps)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"








