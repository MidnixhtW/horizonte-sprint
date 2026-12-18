# chain165: rebuild only the late steps on a copy, without a full build.
# usage: powershell -NoProfile -ExecutionPolicy Bypass -File tools/chain165.ps1 out/tXXX.html
# base = out/base_pre164.html (s147 ship + fx163a/b/c), then the fx164 chain, then any fx165 steps that exist.
param([Parameter(Mandatory=$true)][string]$Target)
$ErrorActionPreference = 'Stop'
Copy-Item out/base_pre164.html $Target -Force
$steps = 'fx164c','fx164a','fx164b','fx164f','fx164d','fx164e1','fx164e2','fx165a','fx165b','fx165c','fx166a','fx166b','fx166c','fx167d','fx167e','fx168f'
foreach ($s in $steps) {
  if (-not (Test-Path "tools/$s.js")) { continue }
  node "tools/$s.js" $Target
  if ($LASTEXITCODE) { throw "step $s failed" }
}
"chain165 OK -> $Target"
