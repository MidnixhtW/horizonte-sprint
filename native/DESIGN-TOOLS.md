# Design tools

The project enables Horizonte Studio and GUT 9.5.0 in the Godot editor.

Horizonte Studio adds a catalog review dock with category counts, duplicate ID checks, missing artwork checks, and companion perk checks. Select **Review catalog** to refresh its report.

GUT runs the collection design tests in `tests/gut`. From the project folder, run

```text
godot --headless -s addons/gut/gut_cmdln.gd -gdir=res://tests/gut -gexit
```

The existing full-game checks remain available with `godot --headless -- --self-test`.
The editor plugins are development tools and are excluded from the Windows runtime package.
