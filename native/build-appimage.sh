#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
TOOL="${APPIMAGETOOL:-appimagetool}"
if ! command -v "$TOOL" >/dev/null 2>&1 && ! test -x "$TOOL"; then
    echo 'AppImage packaging requires appimagetool. Set APPIMAGETOOL to the full path of the x86-64 appimagetool executable.' >&2
    echo 'The native game is already playable through launch.sh; this script never downloads tools.' >&2
    exit 2
fi
OUT="${1:-$HERE/../Horizonte-Sprint-Horizonte-Dorado-x86_64.AppImage}"
TMP="$(mktemp -d)"
trap 'rm -rf -- "$TMP"' EXIT
APP="$TMP/HorizonteSprint.AppDir"
mkdir -p "$APP"
cp -a "$HERE/." "$APP/"
rm -rf "$APP/.godot"
chmod +x "$APP/AppRun" "$APP/launch.sh" "$APP/runtime/godot"
ARCH=x86_64 APPIMAGE_EXTRACT_AND_RUN=1 "$TOOL" "$APP" "$OUT"
test -s "$OUT"
printf 'Created %s\n' "$OUT"
