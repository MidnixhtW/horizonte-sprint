# ship s149: creature core (one buddy), twists, rubric v3, dark-slate declutter, learning loop, shop crates
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
Need "$G/$H" "out/ship_s148.html"; Copy-Item "$D/$H" out/dl_before_s149.html -Force; Copy-Item "$D/$A" out/dl_before_s149.AppImage -Force
Need "$G/$A" "out/ship_s148.AppImage"
"Drive matches s148; Downloads copies backed up"
Set-Location "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | Select-Object -Last 2
if ($LASTEXITCODE -ne 0) { throw "build failed" }
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw "chkappimg failed" }
Set-Location $SP
Copy-Item cur/emp.html out/ship_s149.html -Force; Copy-Item out/appt.AppImage out/ship_s149.AppImage -Force
foreach ($T in @($D, $G)) {
  Copy-Item cur/emp.html "$T/$H" -Force; Copy-Item out/appt.AppImage "$T/$A" -Force
  Need cur/emp.html "$T/$H"; Need out/appt.AppImage "$T/$A"
}
Get-Item "$D/$H", "$D/$A", "$G/$H", "$G/$A" | ForEach-Object { "{0}  {1}" -f $_.Length, $_.FullName }
"SHIPPED"

# GitHub: source push + release with the 3 big files
$N = "s149"; $NOTES = "The creature game is now the core: pick one buddy (Tu llave) on El monte de La Popa, catch creatures by answering them in Spanish, deep kits (Frase, Truco, Rasgo, Firma), new catches arrive near your buddy's level and the whole corral shares XP, gym leaders telegraph their type. Twists: festival-colour variants, mid-fight events (aguacero, se fue la luz, el pico), route visitors with a Luego button, Don Eusebio's secret Hicotea, a night Caimancito, El Pelao comes back and becomes your ally, branching evolutions. La escalera v3: 10 linear Niveles with quest-style misiones anchored to proven can-do levels, honest two-day evidence, one source of truth for the next step, quest-screen look. Dark slate look with a decluttered map (one next-step pill), Emily's opening card, voiced Day-1 cards and scenes that only ask what they showed. Shop: Sena Tona's crates for pesos with shown odds and a pity guarantee, no scratch cards; a knockout keeps your pesos. Family: Rina and Tachi scenes framed as visits from Florida, Baye removed from Rina's meals. 15 new voice clips. Test browser now runs without extensions (fixes flaky pad tests).";
Set-Location $SP
git add tools data/creatures170.json data/twists172.json audio/v170 .gitignore .claude/skills/dre "reports/Dre project board.md"; git commit -q -m "$N ship: creature core with one buddy, twists, La escalera v3, slate declutter, learning loop, shop crates" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>$null; git push -q
$R = "$SP/out/rel_$N"; New-Item -ItemType Directory -Force $R | Out-Null
Copy-Item "out/ship_$N.html" "$R/Horizonte.Sprint.html" -Force; Copy-Item "out/ship_$N.AppImage" "$R/Horizonte_Sprint-x86_64.AppImage" -Force; Copy-Item out/pre77.html "$R/pre77.html" -Force
$ErrorActionPreference = "Continue"; gh release view $N -R MidnixhtW/horizonte-sprint *> $null
if ($LASTEXITCODE -ne 0) { gh release create $N -R MidnixhtW/horizonte-sprint --target main --title $N --notes $NOTES "$R/Horizonte.Sprint.html" "$R/Horizonte_Sprint-x86_64.AppImage" "$R/pre77.html"; if ($LASTEXITCODE -ne 0) { throw "release failed" } }
"PUSHED TO GITHUB"
