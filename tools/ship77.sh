#!/bin/sh
# ship deck77: check shipped copies, back up, build AppImage, check, copy, byte-check
set -e
SP="C:/Users/Might/AppData/Local/Temp/claude/20e4e27076418e2c/cbb80735-5ba4-4f9b-9388-c3fc7db25123/scratchpad"
D="C:/Users/Might/Downloads"; G="G:/My Drive/Horizonte Sprint"
H="Horizonte Sprint.html"; A="Horizonte_Sprint-x86_64.AppImage"
cd "$SP"
cmp "$D/$H" "$G/$H"; cmp "$D/$H" out/ship_pics76.html
cmp "$D/$A" "$G/$A"; cmp "$D/$A" out/ship_pics76.AppImage
echo "shipped copies match pics76"
cp out/ship_pics76.html out/ship_before_deck77.html; cp out/ship_pics76.AppImage out/ship_before_deck77.AppImage
cd "C:/Users/Might/Documents/Horizonte AppImage Builder"
C:/Python314/python.exe -I build_appimage.py "$SP/cur/emp.html" "$SP/out/appt.AppImage" | tail -2
C:/Python314/python.exe -I "$SP/tools/chkappimg.py" "$SP/out/appt.AppImage" | tail -3
cd "$SP"
cp cur/emp.html out/ship_deck77.html; cp out/appt.AppImage out/ship_deck77.AppImage
for T in "$D" "$G"; do cp cur/emp.html "$T/$H"; cp out/appt.AppImage "$T/$A"; cmp cur/emp.html "$T/$H"; cmp out/appt.AppImage "$T/$A"; done
ls -la "$D/$H" "$D/$A" "$G/$H" "$G/$A"
echo SHIPPED
