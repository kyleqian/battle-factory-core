#!/usr/bin/env python3
"""rcp11a labs (tools/battle-lab/rcp11-refresh-*-{on,off}.json), from aud261-refresh-{opponent,player}-on.json.
A Refresh user (lvl 50 Pikachu, move 287) behind a statusing move (Toxic 92 / Will-O-Wisp 261 / Thunder Wave 86) from the slower lvl 12 side, so the
Refresh user acts first each turn; turn 1 the status lands (end-turn tick for poison / burn), turn 2 the cure, turn 3 the failed Refresh.
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
SRC = {"foe": "aud261-refresh-opponent-on", "plr": "aud261-refresh-player-on"}
STATUS = {"psn": 92, "brn": 261, "par": 86}
want = sys.argv[1:] or [f"refresh-{s}-{w}" for s in STATUS for w in SRC]
for name in want:
    _, st, who = name.split("-")
    for scene in ("on", "off"):
        lab = json.load(open(LAB / f"{SRC[who]}.json"))
        lab["profile"] = f"battle-scene-{scene}"
        parties = lab["overrides"]["parties"]
        statuser = parties["player" if who == "foe" else "opponent"][0]
        statuser["moves"] = [STATUS[st]] * 4
        turn = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1000, "buttons": []}]
        lab["trace"]["segments"] = turn * 3
        json.dump(lab, open(LAB / f"rcp11-{name}-{scene}.json", "w"))
    print("rcp11-" + name)
