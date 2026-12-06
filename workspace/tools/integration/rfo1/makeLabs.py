#!/usr/bin/env python3
"""rfo1 labs: the "X was dragged out!" press gate after a player Roar (the foe's trainer bench mon is named with the "Foe " prefix).
usage: makeLabs.py NAME SPECIES SIDE SCENE [FIRST LAST [CAD]]   -> tools/battle-lab/NAME.json
SIDE pl = the player's Pidgey Roars and drags the foe bench species; opp = the foe's Pidgey Roars and drags the player bench species.
FIRST LAST: mash A (1 frame down, 1 up) over that frame window after the turn's two opening presses (default: none).
CAD (T2 harness cadence): instead of a dense mash, A is pulsed 1 frame down / CAD-1 up (default 17) from FIRST to LAST."""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
name, sp, side, scene = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
first = int(sys.argv[5]) if len(sys.argv) > 5 else None
last = int(sys.argv[6]) if len(sys.argv) > 6 else None
cad = int(sys.argv[7]) if len(sys.argv) > 7 else None
base = json.load(open(ROOT / f"tools/battle-lab/cry1-roar-pidgey-{'player' if side == 'pl' else 'opp'}-on.json"))
base["profile"] = f"battle-scene-{scene}"
if os.environ.get("USER_SPECIES"):  # the Roar / Whirlwind user's species (the cry / animation length varies with it)
    base["overrides"]["parties"]["player" if side == "pl" else "opponent"][0]["species"] = int(os.environ["USER_SPECIES"])
    base["overrides"]["parties"]["player" if side == "pl" else "opponent"][0]["abilitySlot"] = int(os.environ.get("USER_ABILITY", "0"))
for p in base["overrides"]["parties"]["opponent" if side == "pl" else "player"][1:]:
    p["species"] = sp
if os.environ.get("TARGET_SPECIES"):  # the dragged side's LEAD (the Roar target)
    base["overrides"]["parties"]["opponent" if side == "pl" else "player"][0]["species"] = int(os.environ["TARGET_SPECIES"])
segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
total = 1800
used = 22
if first is not None:
    segs.append({"frames": first - used, "buttons": []})
    t = first
    if cad:
        while t < last:
            segs += [{"frames": 1, "buttons": ["A"]}, {"frames": cad - 1, "buttons": []}]
            t += cad
    else:
        n = (last - first) // 2
        for _ in range(n):
            segs += [{"frames": 1, "buttons": ["A"]}, {"frames": 1, "buttons": []}]
        t = first + 2 * n
    used = t
segs.append({"frames": total - used, "buttons": []})
base["trace"] = {"segments": segs}
json.dump(base, open(ROOT / f"tools/battle-lab/{name}.json", "w"))
print(name)
