#!/usr/bin/env python3
"""rsb1 labs: the foe's Recover on the turn its Substitute was broken (T2R s5211). From workspace/ (writes tools/battle-lab/rsb1-foe-psy<TAG>-{on,off}.json):
  RSB1_SEED=1 RSB1_TAG=-s1 python3 tools/integration/rsb1/mklabs.py                 # player's turn-2 move Psychic (the d11 shape)
  RSB1_SEED=1 RSB1_TAG=-sw-s1 RSB1_P2=211 python3 tools/integration/rsb1/mklabs.py  # Steel Wing (the d13 / d17 / d21 shape: its stat chain follows the fade)
Xatu L50 (faster) hits twice: turn 1 Tackle, turn 2 the strong move; Cradily L50 uses Substitute, then Recover (the foe AI picks randomly among
its moves: seed 1 with [Substitute, Substitute, Recover, Recover] gives the Substitute on turn 1 and the Recover on turn 2; engine seed 15 matches the ROM's hp)."""
import json
import os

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
    for n, slot in enumerate(turns):
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
        for _ in range(slot):
            segs += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 18, "buttons": []}]
        segs += [{"frames": 2, "buttons": ["A"]}]
        if n == len(turns) - 1 and PRESS:  # the "substitute faded" print waits for a press (subp1m)
            at = 2
            for t in PRESS:  # absolute frames after the final A press
                segs += [{"frames": t - at, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
                at = t + 2
            segs += [{"frames": 1500 - at, "buttons": []}]
        else:
            segs += [{"frames": 1500, "buttons": []}]
    d['trace'] = {"segments": segs}
    json.dump(d, open(f'tools/battle-lab/{name}-{scene}.json', 'w'))


PRESS = [int(x) for x in os.environ.get('RSB1_PRESS', '430,620').split(',') if x]
SEED = int(os.environ.get('RSB1_SEED', '1'))
XATU, CRADILY = 178, 389  # corpus species (T2R s5211)
SUB, RECOVER, TACKLE, PSYCHIC, STEEL_WING, SPLASH = 164, 105, 33, 94, 211, 150
FOE_MOVES = [int(x) for x in os.environ.get('RSB1_FOE_MOVES', f'{SUB},{SUB},{RECOVER},{RECOVER}').split(',')]
TAG = os.environ.get('RSB1_TAG', '')
for sc in ('on', 'off'):
    # the foe's Substitute, then the player's strong move breaks it and the foe's Recover follows
    lab('rsb1-foe-psy' + TAG, sc, [mon(XATU, 50, [TACKLE, int(os.environ.get('RSB1_P2', PSYCHIC)), STEEL_WING, TACKLE]), mon(XATU, 50, [2] * 4), mon(XATU, 50, [2] * 4)],
        [mon(CRADILY, 50, FOE_MOVES, 0), mon(CRADILY, 50, [2] * 4), mon(CRADILY, 50, [2] * 4)], [0, 1], SEED)
