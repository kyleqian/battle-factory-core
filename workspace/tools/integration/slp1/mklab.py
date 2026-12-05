#!/usr/bin/env python3
"""slp1: labs for the pre-move asleep / woke-up head after a first mover (hbt1-asleep-foe-on shape: the player's lead is faster
and uses MOVE on turns 2..4, the foe Rested on turn 1 and is asleep on turns 2 / 3 and wakes on turn 4)."""
import json, sys, os
base = json.load(open("tools/battle-lab/hbt1-asleep-foe-on.json"))
MOVES = {"strength": 70, "confuseray": 109, "swordsdance": 14, "curse": 174, "focuspunch": 264, "dreameater": 138, "splash": 150, "attract": 213, "encore": 227}
def make(name, move, scene="on"):
    d = json.loads(json.dumps(base))
    d["profile"] = "battle-scene-on" if scene == "on" else "battle-scene-off"
    for mon in d["overrides"]["parties"]["player"]:
        mon["moves"] = [33, move, 33, 33]
    turn = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    segs = d["trace"]["segments"]
    d["trace"]["segments"] = segs + turn
    return d
for scene in ("on", "off"):
    for name, mv in MOVES.items():
        out = f"tools/battle-lab/slp1-asleep-{name}-{scene}.json"
        if len(sys.argv) > 1 and name not in sys.argv[1:]: continue
        json.dump(make(name, mv, scene), open(out, "w"))
        print(out)
