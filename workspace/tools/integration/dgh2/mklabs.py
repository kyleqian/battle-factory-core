#!/usr/bin/env python3
"""dgh2 labs (tools/battle-lab/dgh2-*-{on,off}.json) and traces (tools/compare/traces/dgh2-*-on.json): a FOE semi-invulnerable digger's ground shadow (SpriteCB_EnemyShadow:
battlerSprite->invisible hides it) through the command menu, the text and the end-turn, on the charge turn and the release turn. Same staging as tools/integration/dgh1/mklabs.py.
The appStage rngSeed is the ROM's gRngValue at lab frame 25 (tools/integration/dgh1/rngat.py).
usage: mklabs.py [name ...]"""
import json, subprocess, sys
from pathlib import Path

HERE = Path(__file__).parent
LAB = HERE.parent.parent / "battle-lab"
TRACES = HERE.parent.parent / "compare" / "traces"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
DIG, FLY, BOUNCE, DIVE, SAT, SPLASH, HAIL = 91, 19, 340, 291, 28, 150, 258
RATTATA, PIKACHU, GEODUDE, PIDGEOTTO, ZUBAT, FEAROW, GOLBAT, GASTLY, PELIPPER = 19, 25, 74, 17, 41, 22, 42, 92, 310


def mon(species, moves, level=50, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


def turn(slot, wait):
    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
    for b in ["UP", "LEFT"] + {0: [], 1: ["RIGHT"], 2: ["DOWN"], 3: ["DOWN", "RIGHT"]}[slot]:
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


# name: (player species, player moves, foe species, foe moves, slots, wait per turn, player item, foe item)
S = {
    "dig-foe": (PIDGEOTTO, [SPLASH], GEODUDE, [DIG], [0, 0, 0], 700, 0, 0),
    "fly-foe": (RATTATA, [SPLASH], FEAROW, [FLY], [0, 0, 0], 700, 0, 0),
    "bounce-foe": (RATTATA, [SPLASH], ZUBAT, [BOUNCE], [0, 0, 0], 700, 0, 0),
    "dive-foe": (RATTATA, [SPLASH], PELIPPER, [DIVE], [0, 0, 0], 700, 0, 0),
}
# End-turn bodies whose attacker is the HIDDEN player digger: name: (player species, player moves, player item, foe species, foe level, foe moves, slots, wait)
SEISMIC, INGRAIN, WISH, FSIGHT, CURSE, PERISH, LEFTOVERS, NINJASK, GENGAR = 69, 275, 273, 248, 174, 195, 200, 302, 94
E = {
    "left-plr": (RATTATA, [SPLASH, BOUNCE], LEFTOVERS, RATTATA, 40, [SEISMIC], [0, 1, 1], 700),
    "ingrain-plr": (RATTATA, [INGRAIN, BOUNCE], 0, RATTATA, 40, [SEISMIC], [0, 1, 1], 700),
    "wish-plr": (RATTATA, [WISH, BOUNCE], 0, RATTATA, 40, [SEISMIC], [0, 1, 1], 700),
    "fsight-plr": (RATTATA, [SPLASH, BOUNCE], 0, RATTATA, 50, [FSIGHT], [0, 0, 1], 700),
    "speedboost-plr": (NINJASK, [SPLASH, BOUNCE], 0, RATTATA, 50, [SPLASH], [0, 1, 1], 700),
    "curse-plr": (RATTATA, [SPLASH, BOUNCE], 0, GENGAR, 50, [CURSE], [0, 1, 1], 700),
    "perish-plr": (RATTATA, [SPLASH, BOUNCE], 0, RATTATA, 50, [PERISH], [0, 1, 1], 700),
}
for k, (ps, pm, pit, fs, fl, fm, slots, wait) in E.items():
    S[k] = (ps, pm, fs, fm, slots, wait, pit, 0, fl)
for name in sys.argv[1:] or list(S):
    ps, pm, fs, fm, slots, wait, pit, fit, *fl = S[name]
    segs = [s for slot in slots for s in turn(slot, wait)]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(ps, pm, item=pit)] * 3, "opponent": [mon(fs, fm, level=fl[0] if fl else 50, item=fit)] * 3}
        lab["trace"]["segments"] = segs
        json.dump(lab, open(LAB / f"dgh2-{name}-{scene}.json", "w"), separators=(",", ":"))
    rng = subprocess.check_output([sys.executable, str(HERE.parent / "dgh1" / "rngat.py"), f"dgh2-{name}-on", "25"], cwd=HERE.parent.parent.parent).decode().strip()
    tr = {"appRoute": "generated-orchestrator", "oracleProfile": "battle-scene-on", "appStage": {"id": "lab", "frame": 0, "rngSeed": int(rng)},
          "oracleBattleLab": {"scenario": f"../../battle-lab/dgh2-{name}-on.json"}, "segments": segs, "captureFrames": [1, 2]}
    json.dump(tr, open(TRACES / f"dgh2-{name}-on.json", "w"), separators=(",", ":"))
    print("dgh2-" + name, rng)
