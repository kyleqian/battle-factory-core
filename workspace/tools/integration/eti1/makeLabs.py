#!/usr/bin/env python3
"""eti1: ROM labs for the end-turn Leech Seed drain / poison tick after another end-turn row (t2t1 "Next" item 1, shared (a)).
Rattata Lv50 vs Rattata Lv50, one side faster (252 Speed EVs). Turn 1 the statuses land (Leech Seed + Toxic), turns 2 - 3 the player Hardens: the end-turn order is the faster battler's effects, then the slower's.
td = the first battler ticks (poison) then the second drains (seeded); dt = the first drains then the second ticks.
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
LEECH_SEED, TOXIC, HARDEN, POISON_POWDER, TACKLE = 73, 92, 106, 77, 33


def mon(species, level, moves, fast, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (player moves, foe moves, player fast)
S = {
    # player poisoned by the foe's Toxic, foe seeded by the player: the player's tick, then the foe's drain
    "td-pf": ([LEECH_SEED, HARDEN], [TOXIC], True),
    # foe faster, the foe poisoned by the player's Toxic and the player seeded by the foe: the foe's tick, then the player's drain
    "td-ff": ([TOXIC, HARDEN], [LEECH_SEED], False),
    # player seeded by the foe, foe poisoned by the player: the player's drain, then the foe's tick
    "dt-pf": ([TOXIC, HARDEN], [LEECH_SEED], True),
    # foe faster, foe seeded by the player, player poisoned by the foe: the foe's drain, then the player's tick
    "dt-ff": ([LEECH_SEED, HARDEN], [TOXIC], False),
}
TURNS = [0, 1, 1, 1]
want = sys.argv[1:] or list(S)
for name in want:
    pm, fm, pfast = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(19, 50, pm, pfast)] * 3, "opponent": [mon(19, 50, fm, not pfast)] * 3}
        seg = []
        for slot in TURNS:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1450, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"eti1-{name}-{scene}.json", "w"))
    print("eti1-" + name)
