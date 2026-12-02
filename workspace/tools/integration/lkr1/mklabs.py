#!/usr/bin/env python3
"""lkr1: locked Rollout / Ice Ball turn right after the foe's faint-replacement send-in (t2k24 lead 1), tools/battle-lab/lkr1-*-{on,off}.json.
player Rattata L100 (fast) locks into the move; the foe lead is a low-level Rattata the first hit KOs, the replacement is Snorlax L100 (Dragon Rage; takes the later locked hits).
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


PRESS = "B"  # B answers the "switch Pokemon?" prompt No; locked turns take no input
MOVES = {"rollout": 205, "iceball": 301}
want = sys.argv[1:]
for mv, mid in MOVES.items():
    for tag, lead_lv in (("a", 3),):
        name = f"lkr1-{mv}-{tag}"
        if want and name not in want:
            continue
        pm = mon(19, 100, [mid])
        opp = [mon(19, lead_lv, [82]), mon(143, 100, [82]), mon(143, 100, [82])]
        for scene in ("on", "off"):
            lab = json.loads(json.dumps(base_on))
            lab["profile"] = f"battle-scene-{scene}"
            lab["overrides"]["parties"] = {"player": [pm] * 3, "opponent": opp}
            seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 400, "buttons": []}]
            seg += [s for _ in range(24) for s in ({"frames": 2, "buttons": [PRESS]}, {"frames": 118, "buttons": []})] + [{"frames": 600, "buttons": []}]
            lab["trace"]["segments"] = seg
            json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
        print(name)

# the foe (Rattata L100, faster) Baton Passes every turn; the player (Snorlax L100) hits the replacement: the first hit after a send-in (t2k24 lead 2, T2V s7770 d59 Scene OFF -8)
for name, mid, foe in (("lkr1-bp-facade", 263, 19), ("lkr1-bp-bodyslam", 34, 19), ("lkr1-bp-kingler", 34, 99)):
    if want and name not in want:
        continue
    pm, fm = mon(143, 100, [mid]), mon(foe, 100, [226])
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [pm] * 3, "opponent": [fm] * 3}
        lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + [s for _ in range(6) for s in ({"frames": 2, "buttons": ["A"]}, {"frames": 400, "buttons": []})]
        json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
    print(name)
