Add-Type -AssemblyName System.Drawing
$d = Split-Path $PSScriptRoot -Parent
$spr = Join-Path $d 'spr'
$out = Join-Path $d 'art'
New-Item -ItemType Directory -Force $out | Out-Null
$C = { param($h) [System.Drawing.ColorTranslator]::FromHtml($h) }
$me = [System.Drawing.Image]::FromFile("$spr\me_f.png")
$em = [System.Drawing.Image]::FromFile("$spr\em_f.png")
$ep = [System.Drawing.Image]::FromFile("$spr\ep_f.png")

function Draw-Scene($W, $H, $file, $title, $layout) {
  $bmp = New-Object System.Drawing.Bitmap $W, $H
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'None'; $g.InterpolationMode = 'NearestNeighbor'; $g.PixelOffsetMode = 'Half'
  # sunset sky in pixel bands
  $bands = '#2B1B4A','#4A2460','#7A2E6A','#B23A5E','#E0584A','#F38A3C','#F8B44A','#FCD77A'
  $sky = [int]($H * 0.62); $bh = [math]::Ceiling($sky / $bands.Count)
  for ($i = 0; $i -lt $bands.Count; $i++) { $g.FillRectangle((New-Object System.Drawing.SolidBrush (& $C $bands[$i])), 0, $i * $bh, $W, $bh + 1) }
  # sun
  $u = [math]::Max(4, [int]($H / 90))
  $sx = [int]($W * 0.72); $sy = [int]($sky * 0.78); $sr = [int]($H * 0.16)
  $g.FillEllipse((New-Object System.Drawing.SolidBrush (& $C '#FFE9A8')), $sx - $sr, $sy - $sr, 2 * $sr, 2 * $sr)
  # La Popa hill and convent
  $hill = [System.Drawing.Point[]]@((New-Object System.Drawing.Point ([int]($W*0.55)), $sky), (New-Object System.Drawing.Point ([int]($W*0.70)), ([int]($sky*0.70))), (New-Object System.Drawing.Point ([int]($W*0.86)), ([int]($sky*0.68))), (New-Object System.Drawing.Point ([int]($W*1.0)), $sky))
  $g.FillPolygon((New-Object System.Drawing.SolidBrush (& $C '#3B2350')), $hill)
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (& $C '#3B2350')), [int]($W*0.74), [int]($sky*0.62), [int]($W*0.08), [int]($sky*0.08))
  # walled city skyline
  $wall = & $C '#24163A'; $wb = New-Object System.Drawing.SolidBrush $wall
  $base = [int]($H * 0.70)
  $g.FillRectangle($wb, 0, $base - [int]($H*0.10), $W, [int]($H*0.10) + 2)
  for ($x = 0; $x -lt $W; $x += 6 * $u) { $g.FillRectangle($wb, $x, $base - [int]($H*0.10) - 2*$u, 3*$u, 2*$u) }
  # clock tower
  $tx = [int]($W * 0.18); $tw = [int]($H * 0.11)
  $g.FillRectangle($wb, $tx, $base - [int]($H*0.42), $tw, [int]($H*0.42))
  $g.FillRectangle($wb, $tx + [int]($tw*0.2), $base - [int]($H*0.50), [int]($tw*0.6), [int]($H*0.09))
  $g.FillEllipse((New-Object System.Drawing.SolidBrush (& $C '#FCD77A')), $tx + [int]($tw*0.25), $base - [int]($H*0.37), [int]($tw*0.5), [int]($tw*0.5))
  # church dome with cross
  $cx0 = [int]($W * 0.40); $cw = [int]($H * 0.16)
  $g.FillRectangle($wb, $cx0, $base - [int]($H*0.24), $cw, [int]($H*0.24))
  $g.FillEllipse($wb, $cx0 + [int]($cw*0.1), $base - [int]($H*0.33), [int]($cw*0.8), [int]($H*0.18))
  $g.FillRectangle($wb, $cx0 + [int]($cw*0.47), $base - [int]($H*0.40), [int]($cw*0.06)+1, [int]($H*0.08))
  $g.FillRectangle($wb, $cx0 + [int]($cw*0.36), $base - [int]($H*0.375), [int]($cw*0.28), [int]($cw*0.06)+1)
  # sea with pixel glints
  $g.FillRectangle((New-Object System.Drawing.SolidBrush (& $C '#163A6B')), 0, $base, $W, $H - $base)
  $gl = New-Object System.Drawing.SolidBrush (& $C '#F8B44A')
  for ($i = 0; $i -lt 40; $i++) { $gx = ($i * 137) % $W; $gy = $base + (($i * 53) % ($H - $base)); $g.FillRectangle($gl, $gx, $gy, 4*$u, $u) }
  & $layout $g $W $H $u $base
  if ($title) {
    # pixel title: draw small, scale up with hard edges
    $tsW = [int]($W / 5); $tsH = [int]($H / 5)
    $tb = New-Object System.Drawing.Bitmap $tsW, $tsH
    $tg = [System.Drawing.Graphics]::FromImage($tb); $tg.TextRenderingHint = 'SingleBitPerPixelGridFit'
    $fs = 60; do { $fs--; $f = New-Object System.Drawing.Font 'Arial Black', $fs, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel); $sz = $tg.MeasureString($title, $f) } while (($sz.Width -gt $tsW * 0.88 -or $sz.Height -gt $tsH * 0.40) -and $fs -gt 6); $tx2 = [int](($tsW - $sz.Width) / 2); $ty2 = [int]($tsH * 0.08)
    $ob = New-Object System.Drawing.SolidBrush (& $C '#1b1726')
    foreach ($o in @(@(-1,0),@(1,0),@(0,-1),@(0,1),@(1,1),@(-1,1),@(1,-1),@(-1,-1),@(0,2),@(1,2),@(-1,2))) { $tg.DrawString($title, $f, $ob, $tx2 + $o[0], $ty2 + $o[1]) }
    $tg.DrawString($title, $f, (New-Object System.Drawing.SolidBrush (& $C '#FCD116')), $tx2, $ty2)
    $g.DrawImage($tb, 0, 0, $W, $H); $tg.Dispose(); $tb.Dispose()
  }
  $bmp.Save((Join-Path $out $file), [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
}
function Put($g, $img, $x, $y, $s) { $g.DrawImage($img, [int]$x, [int]$y, [int](10*$s), [int](24*$s)) }
$trio = { param($g,$W,$H,$u,$base) $s = [math]::Floor([math]::Min($H * 0.34, $W * 0.55) / 24); $y = $base - 24*$s + [int](3*$s); $mid = [int]($W*0.5)
  Put $g $em ($mid - 10.5*$s) $y $s; Put $g $me ($mid + 0.5*$s) $y $s }
$duo = { param($g,$W,$H,$u,$base) $s = [math]::Floor($H * 0.55 / 24); $y = $base - 24*$s + [int](4*$s); $mid = [int]($W*0.5)
  Put $g $em ($mid - 10.5*$s) $y $s; Put $g $me ($mid + 0.5*$s) $y $s }
$heroL = { param($g,$W,$H,$u,$base) $s = [math]::Floor($H * 0.48 / 24); $y = $base - 24*$s + [int](3*$s); $x0 = [int]($W*0.60)
  Put $g $em $x0 $y $s; Put $g $me ($x0 + 11*$s) $y $s }
Draw-Scene 600 900 'steam_capsule_600x900.png' "HORIZONTE`nSPRINT" $trio
Draw-Scene 920 430 'steam_wide_920x430.png' 'HORIZONTE SPRINT' $trio
Draw-Scene 1920 620 'steam_hero_1920x620.png' $null $heroL
Draw-Scene 256 256 'icon_256.png' $null $duo
# transparent logo for Steam's logo slot
$lw=1280;$lh=360;$lb=New-Object System.Drawing.Bitmap 256,72;$lg=[System.Drawing.Graphics]::FromImage($lb);$lg.TextRenderingHint='SingleBitPerPixelGridFit'
$f=New-Object System.Drawing.Font 'Arial Black',22,([System.Drawing.FontStyle]::Regular),([System.Drawing.GraphicsUnit]::Pixel)
$t='HORIZONTE SPRINT';$sz=$lg.MeasureString($t,$f);$x=[int]((256-$sz.Width)/2);$y=[int]((72-$sz.Height)/2)
foreach($o in @(@(-1,0),@(1,0),@(0,-1),@(0,1),@(1,1),@(-1,1),@(1,-1),@(-1,-1),@(0,2),@(1,2),@(-1,2))){$lg.DrawString($t,$f,(New-Object System.Drawing.SolidBrush (& $C '#1b1726')),$x+$o[0],$y+$o[1])}
$lg.DrawString($t,$f,(New-Object System.Drawing.SolidBrush (& $C '#FCD116')),$x,$y)
$big=New-Object System.Drawing.Bitmap $lw,$lh;$bg=[System.Drawing.Graphics]::FromImage($big);$bg.InterpolationMode='NearestNeighbor';$bg.PixelOffsetMode='Half';$bg.DrawImage($lb,0,0,$lw,$lh)
$big.Save((Join-Path $out 'steam_logo_1280x360.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$me.Dispose();$em.Dispose();$ep.Dispose()
Get-ChildItem $out | Select-Object Name, Length
