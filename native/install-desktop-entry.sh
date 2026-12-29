#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
python3 - "$HERE" <<'PY'
import pathlib, os, sys
root=pathlib.Path(sys.argv[1])
target=pathlib.Path(os.environ.get("XDG_DATA_HOME", pathlib.Path.home()/".local/share"))/"applications"/"horizonte-sprint-dorado.desktop"
target.parent.mkdir(parents=True,exist_ok=True)
def esc(s):
    v=str(s)
    for a,b in [(chr(92),chr(92)*2),(chr(34),chr(92)+chr(34)),(chr(96),chr(92)+chr(96)),('$',chr(92)+'$'),('%','%%')]:v=v.replace(a,b)
    return chr(34)+v+chr(34)
target.write_text("[Desktop Entry]\nType=Application\nName=Horizonte Sprint: Horizonte Dorado\nComment=Spanish-learning adventure RPG\nExec="+esc(root/"launch.sh")+"\nPath="+str(root)+"\nIcon="+str(root/"horizonte-sprint.png")+"\nCategories=Game;RolePlaying;\nTerminal=false\n")
print("Created desktop launcher:",target)
print("In Steam Desktop Mode, choose Add non-Steam game and select Horizonte Sprint.")
PY
