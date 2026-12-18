#!/usr/bin/env python3
"""dgh1 labs (tools/battle-lab/dgh1-*-{on,off}.json) and traces (tools/compare/traces/dgh1-*-on.json), from wtl1-rain-player-on.json like mix3/mklabs.py.
A semi-invulnerable Dig / Fly / Bounce user stays hidden through the end-turn general-table bodies (weather continues, trapping damage, Leech Seed drain, poison tick). Both sides dig.
usage: mklabs.py [name ...]"""
import json, sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
TRACES = Path(__file__).parent.parent.parent / "compare" / "traces"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
HAIL, RAIN, SAND, DIG, FLY, BOUNCE, SAT = 258, 240, 201, 91, 19, 340, 28
FIRESPIN, LEECHSEED, TOXIC, WILLOWISP = 83, 73, 92, 261
RATTATA, PIKACHU, GEODUDE, PIDGEOTTO = 19, 25, 74, 17


def mon(species, moves, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


def turn(slot, wait):
    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
    for b in ["UP", "LEFT"] + {0: [], 1: ["RIGHT"], 2: ["DOWN"], 3: ["DOWN", "RIGHT"]}[slot]:
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


# name: (player species, player moves, foe species, foe moves, slots)
S = {
    "hail-plr": (RATTATA, [HAIL, DIG, SAT], PIKACHU, [SAT], [0, 1, 2]),
    "sand-plr": (RATTATA, [SAND, DIG, SAT], PIKACHU, [SAT], [0, 1, 2]),
    "hail-foe": (RATTATA, [HAIL, SAT], GEODUDE, [DIG], [0, 1, 1]),
    "rain-foe-fly": (RATTATA, [RAIN, SAT], PIDGEOTTO, [FLY], [0, 1, 1]),
    "rain-plr-fly": (PIDGEOTTO, [RAIN, FLY, SAT], PIKACHU, [SAT], [0, 1, 2]),
    "sand-foe-bounce": (RATTATA, [SAND, SAT], PIDGEOTTO, [BOUNCE], [0, 1, 1]),
    "firespin-plr": (RATTATA, [SAT, DIG, SAT], PIKACHU, [FIRESPIN], [0, 1, 2]),
    "leechseed-plr": (RATTATA, [SAT, DIG, SAT], PIKACHU, [LEECHSEED], [0, 1, 2]),
    "trapper-plr": (RATTATA, [FIRESPIN, DIG, SAT], PIKACHU, [SAT], [0, 1, 2]),
    "leechowner-plr": (RATTATA, [LEECHSEED, DIG, SAT], PIKACHU, [SAT], [0, 1, 2]),
    "toxic-plr": (RATTATA, [SAT, DIG, SAT], PIKACHU, [TOXIC], [0, 1, 2]),
}
for name in sys.argv[1:] or list(S):
    ps, pm, fs, fm, slots = S[name]
    segs = [s for slot in slots for s in turn(slot, 1700)]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(ps, pm)] * 3, "opponent": [mon(fs, fm)] * 3}
        lab["trace"]["segments"] = segs
        json.dump(lab, open(LAB / f"dgh1-{name}-{scene}.json", "w"), separators=(",", ":"))
    tr = {"appRoute": "generated-orchestrator", "oracleProfile": "battle-scene-on", "appStage": {"id": "lab", "frame": 0, "rngSeed": 1},
          "oracleBattleLab": {"scenario": f"../../battle-lab/dgh1-{name}-on.json"}, "segments": segs, "captureFrames": [1, 2]}
    json.dump(tr, open(TRACES / f"dgh1-{name}-on.json", "w"), separators=(",", ":"))
    print("dgh1-" + name)
