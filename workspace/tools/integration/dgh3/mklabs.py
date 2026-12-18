#!/usr/bin/env python3
"""dgh3 labs (tools/battle-lab/dgh3-*-{on,off}.json) and traces: a foe move the PLAYER is immune to ("It doesn't affect"), with and without a Dig strike. Staged like tools/integration/dgh2/mklabs.py.
usage: mklabs.py [name ...]"""
import json, subprocess, sys
from pathlib import Path

HERE = Path(__file__).parent
LAB = HERE.parent.parent / "battle-lab"
TRACES = HERE.parent.parent / "compare" / "traces"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
EARTHQUAKE, DIG, SPLASH = 89, 91, 150
PIDGEOTTO, GEODUDE = 17, 74


def mon(species, moves, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


def turn(slot, wait):
    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
    for b in ["UP", "LEFT"] + {0: [], 1: ["RIGHT"], 2: ["DOWN"], 3: ["DOWN", "RIGHT"]}[slot]:
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


S = {"imm-eq-foe": (PIDGEOTTO, [SPLASH], GEODUDE, [EARTHQUAKE], [0, 0], 700)}
for name in sys.argv[1:] or list(S):
    ps, pm, fs, fm, slots, wait = S[name]
    segs = [s for slot in slots for s in turn(slot, wait)]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(ps, pm)] * 3, "opponent": [mon(fs, fm)] * 3}
        lab["trace"]["segments"] = segs
        json.dump(lab, open(LAB / f"dgh3-{name}-{scene}.json", "w"), separators=(",", ":"))
    rng = subprocess.check_output([sys.executable, str(HERE.parent / "dgh1" / "rngat.py"), f"dgh3-{name}-on", "25"], cwd=HERE.parent.parent.parent).decode().strip()
    tr = {"appRoute": "generated-orchestrator", "oracleProfile": "battle-scene-on", "appStage": {"id": "lab", "frame": 0, "rngSeed": int(rng)},
          "oracleBattleLab": {"scenario": f"../../battle-lab/dgh3-{name}-on.json"}, "segments": segs, "captureFrames": [1, 2]}
    json.dump(tr, open(TRACES / f"dgh3-{name}-on.json", "w"), separators=(",", ":"))
    print("dgh3-" + name, rng)
