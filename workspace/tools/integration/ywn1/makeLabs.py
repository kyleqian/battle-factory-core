#!/usr/bin/env python3
"""ywn1: Yawn sleep onset followed by the other battler's poison tick (tools/battle-lab/ywn1-*-{on,off}.json), from wtl1-rain-player-on.json like etk1bMakeLabs.py.
Per scenario: player (species, level, moves), foe (species, level, moves), move slot per turn. The (faster) Yawned mon falls asleep at the end of turn 2, then the slower, Toxic-poisoned mon ticks.
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (player species, level, moves, foe species, level, moves, slot per turn)  Toxic 92, Yawn 281, Will-O-Wisp 261, Dragon Rage 82
S = {
    # the faster player Toxics the foe and is Yawned back; turn 2 Dragon Rage leaves the Level 20 foe at 5 hp; end of turn 2: player asleep, then the foe's tick kills it
    "ko-fp": (19, 50, [92, 82], 19, 20, [281], [0, 1]),
    # the faster foe Toxics the player and is Yawned back; end of turn 2: foe asleep, then the player's tick
    "psn-pf": (19, 20, [281], 19, 50, [92], [0, 0]),
    # the same with Will-O-Wisp: the burn tick follows the Yawn onset
    "brn-pf": (19, 20, [281], 19, 50, [261], [0, 0]),
    # Skill Swap (s9708 d57): the foe's Ember hits the Color Change Kecleon (the ability prints), then Kecleon's Skill Swap
    "cc-ss": (352, 20, [285], 4, 50, [52], [0]),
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
            if slot and seg:
                seg[-1]["frames"] += 300
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1500 if scene == "on" else 1200, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"ywn1-{name}-{scene}.json", "w"))
    print("ywn1-" + name)
