#!/usr/bin/env python3
"""cnf7: foe-side confusion-head labs from cnf6-dig-s1-on.json: the player's Confuse Ray (slot 1) confuses the foe on turn 1, the foe's four moves are FOE_MOVE (a two-turn move).
usage: mkfoe.py NAME FOE_MOVE ROM_SEED [on|off] [second]
  default: the player's slot 0 is Vital Throw (priority -1), so the foe moves first on turns 2 and 3 (the cnf6 shape, no action before the foe's head).
  second: slot 0 is Growl, so the player (faster) acts first and the confused foe's head follows the player's MoveEnd."""
import json, sys, pathlib
base = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
src = json.loads((base / "cnf6-dig-s1-on.json").read_text())
def make(name, foe_move, seed, profile, second):
    lab = json.loads(json.dumps(src))
    lab["seed"] = seed
    lab["profile"] = "battle-scene-on" if profile == "on" else "battle-scene-off"
    for mon in lab["overrides"]["parties"]["player"]:
        mon["moves"] = [45 if second else 233, 109, 45 if second else 233, 45 if second else 233]
    for mon in lab["overrides"]["parties"]["opponent"]:
        mon["moves"] = [foe_move] * 4
    (base / f"{name}.json").write_text(json.dumps(lab))
    print("wrote", name)
if __name__ == "__main__":
    a = sys.argv
    make(a[1], int(a[2]), int(a[3]), a[4] if len(a) > 4 else "on", len(a) > 5 and a[5] == "second")
