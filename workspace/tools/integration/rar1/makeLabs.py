#!/usr/bin/env python3
"""rar1b: second-window labs for the "was dragged out!" press gate. The opponent's Pidgey Roars (all four moves Roar) and drags the player's bench species X
(both bench slots the same species, so the dragged-in name length is fixed). usage: makeLabs.py [phase.json [shift]]
phase.json: {"<lab name>": [first_frame, last_frame]} = mash A (1 frame down, 1 up) over that frame window after the turn's two opening presses; default: no mashing."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
base = json.load(open(ROOT / "tools/battle-lab/cry1-roar-pidgey-opp-on.json"))
phase = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
shift = int(sys.argv[2]) if len(sys.argv) > 2 else 0  # shift 1 = the pulse grid one row later ("b" labs): a pair of grids gives the acceptance row to 1 row
SPECIES = {"onix": 95, "pikachu": 25, "butterfree": 12}
for sp, sid in SPECIES.items():
    for scene in ("on", "off"):
        base_name = f"rar1-roar-{sp}-{scene}"
        name = f"rar1-roar{'b' if shift else ''}-{sp}-{scene}"
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        for p in lab["overrides"]["parties"]["player"][1:]:
            p["species"] = sid
        segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
        total = 1800
        used = 2 + 18 + 2
        if base_name in phase:
            a, b = phase[base_name]
            a, b = a + shift, b + shift
            segs.append({"frames": a - used, "buttons": []})
            n = (b - a) // 2
            for _ in range(n):
                segs += [{"frames": 1, "buttons": ["A"]}, {"frames": 1, "buttons": []}]
            used = a + 2 * n
        segs.append({"frames": total - used, "buttons": []})
        lab["trace"] = {"segments": segs}
        json.dump(lab, open(ROOT / f"tools/battle-lab/{name}.json", "w"))
        print(name)
