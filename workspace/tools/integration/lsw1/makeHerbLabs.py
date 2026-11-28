#!/usr/bin/env python3
"""lsw1 item (7): White Herb after an Overheat (SAtkDown2) from the player; ko = foe Lv5 (faint-kill; the ROM probe stops at the faint print), nonko = Lv50 Shuckle (resists fire, survives: control).
usage: makeHerbLabs.py ko|nonko [SCENE] -> tools/battle-lab/lsw1-herb-<kind>-<scene>.json"""
import json, sys
from pathlib import Path
LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
kind, scene = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "on")
lab = json.load(open(LAB / "aud242e-overheat-player-on.json"))
lab["profile"] = f"battle-scene-{scene}"
P = lab["overrides"]["parties"]
for m in P["player"]:
    m["moves"] = [315] * 4
    m["item"] = 180
for m in P["opponent"]:
    m["level"] = 5 if kind == "ko" else 50
    if kind != "ko": m["species"] = 213
    m["moves"] = [2] * 4
go = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 900, "buttons": []}]
lab["trace"]["segments"] = go
json.dump(lab, open(LAB / f"lsw1-herb-{kind}-{scene}.json", "w"))
print(f"lsw1-herb-{kind}-{scene}")
