#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
# Godot can log script errors without returning a nonzero exit status.
# Require both test suites to reach their success markers.
family_only=0
if [[ "${1:-}" == "--family" ]]; then
  family_only=1
  runner=$(mktemp "${TMPDIR:-/tmp}/horizonte-audit-XXXXXXXX.gd")
  trap 'rm -f -- "$runner"' EXIT
  cat > "$runner" <<'GDSCRIPT'
extends SceneTree
func _initialize():
	var game = load("res://src/game.gd").new()
	game.content = game.Content.new()
	game.profile = game.Profile.new(game.content, true)
	game.family = game.Family.new(game)
	var failed = load("res://tests/audit.gd").new().run(game)
	game.free()
	quit(1 if failed else 0)
GDSCRIPT
  cmd=(./runtime/godot --headless --path "$PWD" --quit-after 1 --script "$runner")
else
  cmd=(bash ./test.sh)
fi
"${cmd[@]}" 2>&1 | awk -v family_only="$family_only" '

  { print; fflush() }
  /SCRIPT ERROR:|^ERROR:|^FAMILY AUDIT: .*[^0-9][1-9][0-9]* failures/ { failed=1 }
  /^FAMILY AUDIT: [1-9][0-9]* calls, [1-9][0-9]* checks, 0 failures$/ { family=1 }
  /^RESULT: [1-9][0-9]* checks; 0 failures$/ { campaign=1 }
  END {
    if (failed || !family || (!campaign && !family_only)) {
      print "Audit failed or did not complete." > "/dev/stderr"
      exit 1
    }
    print "Audit passed."
  }'
