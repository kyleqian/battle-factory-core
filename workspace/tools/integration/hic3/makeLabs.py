#!/usr/bin/env python3
"""hic3: a stat berry's chain after a short-bar hit on its holder (tools/battle-lab/hic3-stq-liechi-{on,off}.json), from hic2-bsfoe-sitrus-s2-on.json (T2R s1333 d12: Bite -> Liechi).
The player's Level 26 Dunsparce (Tail Whip, Liechi) moves first, the foe's Level 20 Slowpoke Seismic Toss (20 hp) is the turn's last action, so the berry fires at that hit's MoveEnd (4 turns).
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "hic2-bsfoe-sitrus-s2-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (player species, level, moves, foe species, level, moves, foe item, turns)  Seismic Toss 69, Tail Whip 39; Liechi 168, Petaya 171, Sitrus 142
S = {
    "stq-liechi": (206, 26, [39], 79, 20, [69], 168, 4),
    "rw-liechi": (206, 26, [39], 79, 40, [13], 168, 4),  # Razor Wind 13: the charge turn, then the hit that wakes the Liechi (T2 s3738)
}
HOLDER_PLAYER = {"stq-liechi", "rw-liechi"}
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ts, tl, tm, item, turns = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = ({"player": [mon(us, ul, um, item)] * 3, "opponent": [mon(ts, tl, tm)] * 3} if name in HOLDER_PLAYER
                                       else {"player": [mon(us, ul, um)] * 3, "opponent": [mon(ts, tl, tm, item)] * 3})
        seg = []
        for _ in range(turns):
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 900 if scene == "on" else 700, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"hic3-{name}-{scene}.json", "w"))
    print("hic3-" + name)
