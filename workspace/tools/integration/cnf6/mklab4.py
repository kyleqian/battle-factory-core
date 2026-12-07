#!/usr/bin/env python3
"""cnf4: derive confusion-end labs from dig2-confend-dig-on.json (foe moves swapped; ROM seed varies the confusion length)."""
import json, sys, pathlib
base = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
src = json.loads((base / "dig2-confend-dig-on.json").read_text())
def make(name, foe_moves, seed, profile="battle-scene-on", foe_level=None):
    lab = json.loads(json.dumps(src))
    lab["seed"] = seed
    lab["profile"] = profile
    for mon in lab["overrides"]["parties"]["opponent"]:
        mon["moves"] = list(foe_moves)
        if foe_level is not None: mon["level"] = foe_level
    (base / f"{name}.json").write_text(json.dumps(lab))
    print("wrote", name)
if __name__ == "__main__":
    name, moves, seed = sys.argv[1], [int(x) for x in sys.argv[2].split(",")], int(sys.argv[3])
    make(name, moves, seed, foe_level=int(sys.argv[4]) if len(sys.argv) > 4 else None)
