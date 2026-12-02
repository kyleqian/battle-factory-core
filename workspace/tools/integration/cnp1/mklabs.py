#!/usr/bin/env python3
"""cnp1 labs (run from workspace/; writes tools/battle-lab/cnp1-*.json). python3 tools/integration/cnp1/mklabs.py [SEED]
flinch-foe: the faster player Fake Outs (turn 1), the foe's Harden is blocked by BattleScript_MoveUsedFlinched (the fsk1 Left 3 shape, Rattata pair so the engine and ROM roll the same hit)."""
import json, sys

BASE = json.load(open('tools/battle-lab/etp1-taunt-on.json'))
STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")


def mon(sp, lv, moves, nature=0):
    return {"species": sp, "level": lv, "nature": nature, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}


def lab(name, scene, player, opp, turns, seed):
    d = {k: v for k, v in BASE.items() if k not in ('overrides', 'trace')}
    d['seed'] = seed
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


R, JOLLY, FAKE_OUT, HARDEN, SAND = 19, 13, 252, 112, 201
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1
for sc in ('on', 'off'):
    lab('cnp1-flinch-foe', sc, [mon(R, 50, [FAKE_OUT] * 4, JOLLY), mon(R, 50, [2] * 4), mon(R, 50, [2] * 4)],
        [mon(R, 50, [HARDEN] * 4), mon(R, 50, [HARDEN] * 4), mon(R, 50, [HARDEN] * 4)], [0, 0], seed)
