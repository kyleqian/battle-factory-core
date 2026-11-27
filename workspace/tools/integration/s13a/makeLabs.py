#!/usr/bin/env python3
"""s13a: ROM labs for the player's turn-opening asleep / wake-up head inside the foe's locked Dig strike turn (tools/battle-lab/s13a-*-{on,off}.json).
From wtl1-rain-player-on.json like lfh1/makeLabs.py. The foe (a slow Snorlax, Dig only) charges on turns 1 / 3 / 5 and strikes on turns 2 / 4 / 6 (the locked continuation); the faster Espeon acts first: Calm Mind on turns 1 / 2, Rest on turn 3 (hurt by turn 2's Dig; turn 1 / 2 Rest would fail at full HP), "is fast asleep" on turn 4 / 5, "woke up" on turn 6.
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (player species, level, moves, foe species, level, moves, slot per turn)
S = {
    "sleepdig": (196, 50, [156, 347], 143, 50, [91], [1, 1, 0, 1, 1, 1, 1]),
}
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ts, tl, tm, slots = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um)] * 3, "opponent": [mon(ts, tl, tm)] * 3}
        seg = []
        for slot in slots:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["RIGHT" if slot else "LEFT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"s13a-{name}-{scene}.json", "w"))
    print("s13a-" + name)
