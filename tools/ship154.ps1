# ship s154: the last 109 silent lines voiced
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s153.html"; Copy-Item "$D/$H" out/dl_before_s154.html -Force; Copy-Item "$D/$A" out/dl_before_s154.AppImage -Force
Need "$G/$A" "out/ship_s153.AppImage"
"Drive matches s153; Downloads copies backed up"
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s154.html -Force; Copy-Item out/appt.AppImage out/ship_s154.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"

# GitHub: source push + release with the 3 big files
$N = "s154"; $NOTES = "The last 109 lines on the recording list now have voices: map characters, the Amigos page, picó shouts, Jairo at the dominó table, El Director's barks, your replies in twists and visits, and the shop freebies. Tía Tachi now speaks the Islas greeting. The old question about Emily's parents now asks about Emily's family.";
Set-Location $SP
git add tools audio/v181 audio/v182 audio/v183 audio/v184 data/un174c_copy.json data/fx175a_islas.json data/fx177g_bank.json data/fx177h_acc.json data/mi_espanol.json data/creatures170.json data/twists172.json .claude/skills/dre "reports/Dre project board.md"; git commit -q -m "$N ship: the last 109 silent lines voiced" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"

