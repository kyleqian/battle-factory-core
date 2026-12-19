#!/usr/bin/env python3
"""slb1 labs (tools/battle-lab/slb1-*-on.json) and traces (tools/compare/traces/slb1-*-on.json): Solar Beam release on the Scene ON oracle, both sides, charge route and sun route.
usage: mklabs.py [name ...]"""
import json, sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
TRACES = Path(__file__).parent.parent.parent / "compare" / "traces"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
SB, SUNNY, HARDEN = 76, 241, 111
GLOOM, CHANSEY, BELLOSSOM = 44, 113, 182


def mon(species, moves, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


def turn(slot, wait, first=False):
    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
    nav = [] if first else ["UP", "LEFT"] + {0: [], 1: ["RIGHT"], 2: ["DOWN"], 3: ["DOWN", "RIGHT"]}[slot]
    for b in nav:
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


# name: (player species, player moves, foe species, foe moves, [(slot, wait)])
S = {
    "charge-plr": (GLOOM, [SB], CHANSEY, [HARDEN], [(0, 1800)]),
    "charge-foe": (CHANSEY, [HARDEN], GLOOM, [SB], [(0, 1000), (0, 1800)]),
    "sun-plr": (GLOOM, [SUNNY, SB], CHANSEY, [HARDEN], [(0, 1200), (1, 1500)]),
    "sun-foe": (BELLOSSOM, [SUNNY, HARDEN], GLOOM, [SB], [(0, 1800)]),
}
for name in sys.argv[1:] or list(S):
    ps, pm, fs, fm, turns = S[name]
    segs = [s for i, (slot, wait) in enumerate(turns) for s in turn(slot, wait, first=i == 0)]
    lab = json.loads(json.dumps(base_on))
    lab["profile"] = "battle-scene-on"
    lab["overrides"]["parties"] = {"player": [mon(ps, pm)] * 3, "opponent": [mon(fs, fm)] * 3}
    lab["trace"]["segments"] = segs
    json.dump(lab, open(LAB / f"slb1-{name}-on.json", "w"), separators=(",", ":"))
    tr = {"appRoute": "generated-orchestrator", "oracleProfile": "battle-scene-on", "appStage": {"id": "lab", "frame": 0, "rngSeed": 1},
          "oracleBattleLab": {"scenario": f"../../battle-lab/slb1-{name}-on.json"}, "segments": segs, "captureFrames": [1, 2]}
    json.dump(tr, open(TRACES / f"slb1-{name}-on.json", "w"), separators=(",", ":"))
    print("slb1-" + name)
