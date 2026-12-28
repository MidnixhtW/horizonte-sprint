# ship s156: the Arte build becomes the official game. Expects out/ship_s156.html and out/ship_s156.AppImage, built and tested.
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$D = "C:/Users/Might/Downloads"; $G = "G:/My Drive/Horizonte Sprint"; $N = "s156"; $P = "s155"
$H = "Horizonte Sprint.html"; $A = "Horizonte_Sprint-x86_64.AppImage"
function Same($a, $b) { (Get-FileHash -LiteralPath $a).Hash -eq (Get-FileHash -LiteralPath $b).Hash }
function Need($a, $b) { if (-not (Same $a $b)) { throw "DIFFER: $a vs $b" } }
Set-Location $SP
foreach ($T in @($D, $G)) { Need "$T/$H" "out/ship_$P.html"; Need "$T/$A" "out/ship_$P.AppImage" }
"All four copies are plain $P"
foreach ($T in @($D, $G)) {
  Copy-Item "out/ship_$N.html" "$T/$H" -Force; Copy-Item "out/ship_$N.AppImage" "$T/$A" -Force
  Need "out/ship_$N.html" "$T/$H"; Need "out/ship_$N.AppImage" "$T/$A"; "replaced in $T"
}
Copy-Item "out/ship_$N.html" cur/emp.html -Force
"SHIPPED"
