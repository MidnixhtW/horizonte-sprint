# rebuild the late steps: pre77 -> deck77 -> polish78 -> copy79 -> checkbuild -> preview copy
$ErrorActionPreference = 'Stop'
$SP = "C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
$W = "C:/Users/Might/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/scratch-workspaces/74a31193-d663-46a7-af88-a07daf155b68/79c45633-cc87-4106-8a74-a7b86763b6e4/scratch-2026-11-24-5926ff"
Set-Location $SP
Copy-Item out/pre77.html cur/emp.html -Force
node tools/deck77.js; if ($LASTEXITCODE) { throw "deck77" }
node tools/polish78.js; if ($LASTEXITCODE) { throw "polish78" }
node tools/copy79.js "$SP/tools/copy79_table.md"; if ($LASTEXITCODE) { throw "copy79" }
node tools/design80.js; if ($LASTEXITCODE) { throw "design80" }
node tools/content81.js; if ($LASTEXITCODE) { throw "content81" }
node tools/ui82.js; if ($LASTEXITCODE) { throw "ui82" }
node tools/fix83.js; if ($LASTEXITCODE) { throw "fix83" }
node tools/hit84.js; if ($LASTEXITCODE) { throw "hit84" }
node tools/bd85.js; if ($LASTEXITCODE) { throw "bd85" }
node tools/voice86.js; if ($LASTEXITCODE) { throw "voice86" }
node tools/fix87.js; if ($LASTEXITCODE) { throw "fix87" }
node tools/rc88.js; if ($LASTEXITCODE) { throw "rc88" }
node tools/tok89.js; if ($LASTEXITCODE) { throw "tok89" }
node tools/br90.js; if ($LASTEXITCODE) { throw "br90" }
node tools/esc91.js; if ($LASTEXITCODE) { throw "esc91" }
node tools/nt92.js; if ($LASTEXITCODE) { throw "nt92" }
node tools/fx93.js; if ($LASTEXITCODE) { throw "fx93" }
node tools/fx94.js; if ($LASTEXITCODE) { throw "fx94" }
node tools/dc95.js; if ($LASTEXITCODE) { throw "dc95" }
node tools/ui96.js; if ($LASTEXITCODE) { throw "ui96" }
node tools/fx97.js; if ($LASTEXITCODE) { throw "fx97" }
node tools/fx98.js; if ($LASTEXITCODE) { throw "fx98" }
node tools/fx99.js; if ($LASTEXITCODE) { throw "fx99" }
node tools/fx100.js; if ($LASTEXITCODE) { throw "fx100" }
node tools/fx101.js; if ($LASTEXITCODE) { throw "fx101" }
node tools/fx102.js; if ($LASTEXITCODE) { throw "fx102" }
node tools/fx103.js; if ($LASTEXITCODE) { throw "fx103" }
node tools/fx104.js; if ($LASTEXITCODE) { throw "fx104" }
node tools/fx105.js; if ($LASTEXITCODE) { throw "fx105" }
node tools/fx106.js; if ($LASTEXITCODE) { throw "fx106" }
node tools/fx107.js; if ($LASTEXITCODE) { throw "fx107" }; node tools/fx108.js; if ($LASTEXITCODE) { throw "fx108" }; node tools/fx110.js; if ($LASTEXITCODE) { throw "fx110" }; node tools/fx112.js; if ($LASTEXITCODE) { throw "fx112" }; node tools/fx113.js; if ($LASTEXITCODE) { throw "fx113" }; node tools/fx114.js; if ($LASTEXITCODE) { throw "fx114" }; node tools/fx115.js; if ($LASTEXITCODE) { throw "fx115" }; node tools/fx116.js; if ($LASTEXITCODE) { throw "fx116" }; node tools/fx117.js; if ($LASTEXITCODE) { throw "fx117" }; node tools/fx118.js; if ($LASTEXITCODE) { throw "fx118" }; node tools/fx119.js; if ($LASTEXITCODE) { throw "fx119" }; node tools/fx120.js; if ($LASTEXITCODE) { throw "fx120" }; node tools/fx121.js; if ($LASTEXITCODE) { throw "fx121" }; node tools/fx122.js; if ($LASTEXITCODE) { throw "fx122" }; node tools/fx124voice.js; if ($LASTEXITCODE) { throw "fx124voice" }; node tools/fx123pics.js; if ($LASTEXITCODE) { throw "fx123pics" }; node tools/fx123.js; if ($LASTEXITCODE) { throw "fx123" }; node tools/fx124camp.js; if ($LASTEXITCODE) { throw "fx124camp" }; node tools/fx125.js; if ($LASTEXITCODE) { throw "fx125" }; node tools/fx126.js; if ($LASTEXITCODE) { throw "fx126" }; node tools/fx126c.js; if ($LASTEXITCODE) { throw "fx126c" }; node tools/fx128c.js; if ($LASTEXITCODE) { throw "fx128c" }; node tools/fx128w.js; if ($LASTEXITCODE) { throw "fx128w" }; node tools/fx129p.js; if ($LASTEXITCODE) { throw "fx129p" }; node tools/fx129f.js; if ($LASTEXITCODE) { throw "fx129f" }; node tools/fx129b.js; if ($LASTEXITCODE) { throw "fx129b" }; node tools/fx129s.js; if ($LASTEXITCODE) { throw "fx129s" }; node tools/fx130pad.js; if ($LASTEXITCODE) { throw "fx130pad" }; node tools/fx131rina.js; if ($LASTEXITCODE) { throw "fx131rina" }; node tools/fx132spice.js; if ($LASTEXITCODE) { throw "fx132spice" }; node tools/fx132shop.js; if ($LASTEXITCODE) { throw "fx132shop" }; node tools/fx132pets.js; if ($LASTEXITCODE) { throw "fx132pets" }; node tools/fx133up.js; if ($LASTEXITCODE) { throw "fx133up" }; node tools/fx134gear.js; if ($LASTEXITCODE) { throw "fx134gear" }; node tools/fx134ui.js; if ($LASTEXITCODE) { throw "fx134ui" }; node tools/fx141ui.js; if ($LASTEXITCODE) { throw "fx141ui" }; node tools/fx145logic.js; if ($LASTEXITCODE) { throw "fx145logic" }; node tools/fx145ui.js; if ($LASTEXITCODE) { throw "fx145ui" }; node tools/fx147ui.js; if ($LASTEXITCODE) { throw "fx147ui" }; node tools/fx147text.js; if ($LASTEXITCODE) { throw "fx147text" }
  node tools/fx150text.js; if ($LASTEXITCODE) { throw "fx150text" }
  node tools/fx150safe.js; if ($LASTEXITCODE) { throw "fx150safe" }; node tools/fx152play.js; if ($LASTEXITCODE) { throw "fx152play" }; node tools/fx153shop.js; if ($LASTEXITCODE) { throw "fx153shop" }; node tools/fx154b.js; if ($LASTEXITCODE) { throw "fx154b" }; node tools/fx154d.js; if ($LASTEXITCODE) { throw "fx154d" }; node tools/fx154c.js; if ($LASTEXITCODE) { throw "fx154c" }; node tools/fx155.js; if ($LASTEXITCODE) { throw "fx155" }; node tools/fx156b.js; if ($LASTEXITCODE) { throw "fx156b" }; node tools/fx156a.js; if ($LASTEXITCODE) { throw "fx156a" }; node tools/fx157b.js; if ($LASTEXITCODE) { throw "fx157b" }; node tools/fx157a.js; if ($LASTEXITCODE) { throw "fx157a" }; node tools/fx157c.js; if ($LASTEXITCODE) { throw "fx157c" }; node tools/fx158a.js; if ($LASTEXITCODE) { throw "fx158a" }; node tools/fx158c.js; if ($LASTEXITCODE) { throw "fx158c" }; node tools/fx158b.js; if ($LASTEXITCODE) { throw "fx158b" }; node tools/fx159a.js; if ($LASTEXITCODE) { throw "fx159a" }; node tools/fx159c.js; if ($LASTEXITCODE) { throw "fx159c" }; node tools/fx159b.js; if ($LASTEXITCODE) { throw "fx159b" }; node tools/fx160a.js; if ($LASTEXITCODE) { throw "fx160a" }; node tools/fx160c.js; if ($LASTEXITCODE) { throw "fx160c" }; node tools/fx160b.js; if ($LASTEXITCODE) { throw "fx160b" }; node tools/fx161a.js; if ($LASTEXITCODE) { throw "fx161a" }; node tools/fx161c.js; if ($LASTEXITCODE) { throw "fx161c" }; node tools/fx161b.js; if ($LASTEXITCODE) { throw "fx161b" }; node tools/fx162a.js; if ($LASTEXITCODE) { throw "fx162a" }; node tools/fx162c.js; if ($LASTEXITCODE) { throw "fx162c" }; node tools/fx163a.js; if ($LASTEXITCODE) { throw "fx163a" }; node tools/fx163b.js; if ($LASTEXITCODE) { throw "fx163b" }; node tools/fx163c.js; if ($LASTEXITCODE) { throw "fx163c" }; node tools/fx164c.js; if ($LASTEXITCODE) { throw "fx164c" }; node tools/fx164a.js; if ($LASTEXITCODE) { throw "fx164a" }; node tools/fx164b.js; if ($LASTEXITCODE) { throw "fx164b" }; node tools/fx164f.js; if ($LASTEXITCODE) { throw "fx164f" }; node tools/fx164d.js; if ($LASTEXITCODE) { throw "fx164d" }; node tools/fx164e1.js; if ($LASTEXITCODE) { throw "fx164e1" }; node tools/fx164e2.js; if ($LASTEXITCODE) { throw "fx164e2" }; node tools/fx165a.js; if ($LASTEXITCODE) { throw "fx165a" }; node tools/fx165b.js; if ($LASTEXITCODE) { throw "fx165b" }; node tools/fx166a.js; if ($LASTEXITCODE) { throw "fx166a" }; node tools/fx166b.js; if ($LASTEXITCODE) { throw "fx166b" }; node tools/fx166c.js; if ($LASTEXITCODE) { throw "fx166c" }; node tools/fx167d.js; if ($LASTEXITCODE) { throw "fx167d" }; node tools/fx167e.js; if ($LASTEXITCODE) { throw "fx167e" }; node tools/fx168f.js; if ($LASTEXITCODE) { throw "fx168f" }; node tools/fx169a.js; if ($LASTEXITCODE) { throw "fx169a" }; node tools/fx169b.js; if ($LASTEXITCODE) { throw "fx169b" }; node tools/fx169c.js; if ($LASTEXITCODE) { throw "fx169c" }; node tools/fx169d.js; if ($LASTEXITCODE) { throw "fx169d" }; node tools/fx169e.js; if ($LASTEXITCODE) { throw "fx169e" }; node tools/fx169f.js; if ($LASTEXITCODE) { throw "fx169f" }; node tools/fx169g.js; if ($LASTEXITCODE) { throw "fx169g" }; node tools/fx171a.js; if ($LASTEXITCODE) { throw "fx171a" }; node tools/fx171b.js; if ($LASTEXITCODE) { throw "fx171b" }; node tools/cr170a.js; if ($LASTEXITCODE) { throw "cr170a" }; node tools/cr170b.js; if ($LASTEXITCODE) { throw "cr170b" }; node tools/tw172a.js; if ($LASTEXITCODE) { throw "tw172a" }; node tools/rb172a.js; if ($LASTEXITCODE) { throw "rb172a" }; node tools/dz172a.js; if ($LASTEXITCODE) { throw "dz172a" }; node tools/un174a.js; if ($LASTEXITCODE) { throw "un174a" }; node tools/un174b.js; if ($LASTEXITCODE) { throw "un174b" }; node tools/un174c.js; if ($LASTEXITCODE) { throw "un174c" }; node tools/un174d.js; if ($LASTEXITCODE) { throw "un174d" }; node tools/ui134_check.js; if ($LASTEXITCODE) { throw "ui134_check" }
node tools/checkbuild.js; if ($LASTEXITCODE) { throw "checkbuild" }
node tools/lint_banned.js; if ($LASTEXITCODE) { throw "lint_banned" }
Copy-Item cur/emp.html "$W/test.html" -Force
"BUILT"





