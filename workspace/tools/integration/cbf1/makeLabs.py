#!/usr/bin/env python3
"""cbf1: Safeguard -> Charm lab pairs (t2k11 recipe B). Writes tools/battle-lab/cbf1-<name>-{on,off}.json.
Player Snorlax L50 (slower) vs foe Rattata L50 (faster), seed 1. The player holds a Lum Berry so the foe's turn-1 Confuse Ray is cured at once and the turn-2+ Confuse Rays hit Safeguard.
  sg    : foe Confuse Ray x4; player [Safeguard, Charm, Tackle, Growl]: T1 Safeguard, T2 Charm (foe Confuse Ray -> SafeguardProtected first), T3 Growl, T4 Tackle
  ctl   : foe Tail Whip x4 (no blocked print); player [Charm, Growl, Tackle, Safeguard]: T1 Charm, T2 Growl, T3 Tackle (the plain-body control)
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

lab_dir = Path(__file__).resolve().parent.parent.parent / "battle-lab"
A = lambda b=None: [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + ([{"frames": 2, "buttons": [b]}, {"frames": 18, "buttons": []}] if b else []) + [{"frames": 2, "buttons": ["A"]}]
IDLE = {"frames": 1400, "buttons": []}
SPECS = {
    "sg": dict(player=[219, 204, 33, 45], foe=[109] * 4, item=141, turns=[None, "RIGHT", "DOWN", "LEFT"]),
    "ctl": dict(player=[204, 45, 219, 33], foe=[39] * 4, item=0, turns=[None, "RIGHT", "DOWN"]),
}
for name in sys.argv[1:] or SPECS:
    s = SPECS[name]
    for scene in ("on", "off"):
        lab = json.load(open(lab_dir / "wkl1m-wakeup-player-off.json"))
        lab["profile"] = f"battle-scene-{scene}"
        for m in lab["overrides"]["parties"]["player"]:
            m["moves"] = s["player"]; m["item"] = s["item"]
        for m in lab["overrides"]["parties"]["opponent"]:
            m["moves"] = s["foe"]
        segs = []
        for b in s["turns"]:
            segs += A(b) + [IDLE]
        segs[-1] = {"frames": 2000, "buttons": []}
        lab["trace"] = {"segments": segs}
        json.dump(lab, open(lab_dir / f"cbf1-{name}-{scene}.json", "w"))
        print(f"cbf1-{name}-{scene}")
