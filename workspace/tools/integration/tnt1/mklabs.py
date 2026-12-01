#!/usr/bin/env python3
"""tnt1 labs: a Taunt-blocked STATUS move (BattleScript_MoveUsedIsTaunted). python3 tools/integration/tnt1/mklabs.py  (run from workspace/; writes tools/battle-lab/tnt1-*.json).
sand-foe: player (faster) Sandstorm, then Taunt; the foe's Harden is blocked with the weather ticking (the T2X s6687 d7 shape). plr: the foe (faster) Taunts, the player's Harden is blocked."""
import json

BASE = json.load(open('tools/battle-lab/etp1-taunt-on.json'))
STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")


def mon(sp, lv, moves, nature=0):
    return {"species": sp, "level": lv, "nature": nature, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}


def lab(name, scene, player, opp, turns):
    d = {k: v for k, v in BASE.items() if k not in ('overrides', 'trace')}
    d['profile'] = 'battle-scene-' + scene
    d['overrides'] = {"parties": {"player": player, "opponent": opp}}
    segs = []
    for slot in turns:
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
        if slot:
            segs += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 18, "buttons": []}]
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
    d['trace'] = {"segments": segs}
    json.dump(d, open(f'tools/battle-lab/{name}-{scene}.json', 'w'))


R = 19
JOLLY = 13
for sc in ('on', 'off'):
    lab('tnt1-taunt-sand-foe', sc, [mon(R, 50, [201, 269, 269, 269], JOLLY), mon(R, 50, [2] * 4), mon(R, 50, [2] * 4)],
        [mon(R, 50, [112] * 4), mon(R, 50, [112] * 4), mon(R, 50, [112] * 4)], [0, 1, 1])
    lab('tnt1-taunt-plr', sc, [mon(R, 50, [112] * 4), mon(R, 50, [2] * 4), mon(R, 50, [2] * 4)],
        [mon(R, 50, [269] * 4, JOLLY), mon(R, 50, [269] * 4, JOLLY), mon(R, 50, [269] * 4, JOLLY)], [0, 0, 0])
