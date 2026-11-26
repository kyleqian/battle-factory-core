#!/usr/bin/env python3
"""sac2: damage-free asleep heads. Snorlax (slower) Spores the faster female Jolteon on turn 1 and keeps using Spore; Jolteon uses a status move whose effect script enters
attackcanceler after a different number of instructions (u), so every later turn opens with "is fast asleep!" / the wake-up with no damage roll.
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/sac2-*.json)"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "sac1"))
from makeLabs import lab, mon, filler  # noqa: E402  (sac1's module writes its own labs when imported; same content)

MOVES = {"raindance": 240, "doubleteam": 104, "swordsdance": 14, "growl": 45, "agility": 97, "splash": 150, "harden": 106, "toxic": 92, "taunt": 269, "lightscreen": 113}
for name, move in MOVES.items():
    lab(f"sac2-asleep-{name}-on", [mon(143, [147] * 4)] + filler(), [mon(135, [move] * 4, gender="female")] + filler(), 6, 700)

# Held-item heal after a status-move body (hie5's layout: the player's Seismic Toss first, the foe's MOVE second with Leftovers, one turn; fixed damage, so no damage roll).
import copy  # noqa: E402

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
HEAL_MOVES = {"confuseray": (109, None), "attract": (213, "female"), "taunt": (269, None), "swordsdance": (14, None)}


def heal_mon(level, move, item=0, gender=None):
    m = mon(19, [move] * 4, level)
    m["item"] = item
    m.pop("friendship", None)
    if gender:
        m["gender"] = gender
    return m


heal_base = json.load(open(LAB / "hie1-leftovers-on.json"))
for name, (mv, foe_gender) in HEAL_MOVES.items():
    d = copy.deepcopy(heal_base)
    d["overrides"]["parties"] = {"player": [heal_mon(50, 69, 0, "male" if foe_gender else None)] * 3, "opponent": [heal_mon(40, mv, 200, foe_gender)] * 3}
    d["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
    (LAB / f"sac2-heal-{name}-foe-on.json").write_text(json.dumps(d) + "\n")

# A cure berry on the player cures the confusion the foe's Confuse Ray just inflicted (T2X s3686 d5): the chosen-status berry chain after a status-move body.
for berry, item in (("persim", 140), ("lum", 141)):
    d = copy.deepcopy(heal_base)
    d["overrides"]["parties"] = {"player": [heal_mon(50, 69, item)] * 3, "opponent": [heal_mon(40, 109, 0)] * 3}
    d["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
    (LAB / f"sac2-berry-{berry}-confuseray-foe-on.json").write_text(json.dumps(d) + "\n")
