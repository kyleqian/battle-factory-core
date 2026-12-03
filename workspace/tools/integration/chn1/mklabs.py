#!/usr/bin/env python3
"""chn1 labs (from workspace/): Xatu L50 (faster) uses a move, Cradily L50 (all four moves = one move, no AI choice) answers.
  CHN1_TAG=-abs-rec CHN1_P1=71 CHN1_FOE=105 python3 tools/integration/chn1/mklabs.py     # Absorb -> Recover (T2R s5211 d20)
Writes tools/battle-lab/chn1<TAG>-{on,off}.json."""
import json
import os

BASE = json.load(open('tools/battle-lab/etp1-taunt-on.json'))
STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")


def mon(sp, lv, moves, nature=0, item=0):
    return {"species": sp, "level": lv, "nature": nature, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": moves, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}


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
        if n == len(turns) - 1 and PRESS:  # press frames after the final A (a print that waits for a press)
            at = 2
            for t in PRESS:
                segs += [{"frames": t - at, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
                at = t + 2
            segs += [{"frames": int(os.environ.get('CHN1_WAIT', '1500')) - at, "buttons": []}]
        else:
            segs += [{"frames": int(os.environ.get('CHN1_WAIT', '1500')), "buttons": []}]
    d['trace'] = {"segments": segs}
    json.dump(d, open(f'tools/battle-lab/{name}-{scene}.json', 'w'))


PRESS = [int(x) for x in os.environ.get('CHN1_PRESS', '').split(',') if x]
XATU = 178
CRADILY = int(os.environ.get('CHN1_FOE_SPECIES', '389'))
SEED = int(os.environ.get('CHN1_SEED', '1'))
P = [int(x) for x in os.environ.get('CHN1_P', '71,33,33,33').split(',')]
FOE = [int(x) for x in os.environ.get('CHN1_FOE', '105').split(',')]
FOE = (FOE * 4)[:4] if len(FOE) == 1 else FOE
TURNS = [int(x) for x in os.environ.get('CHN1_TURNS', '0,0').split(',')]
TAG = os.environ.get('CHN1_TAG', '-abs-rec')
for sc in ('on', 'off'):
    lab('chn1' + TAG, sc, [mon(XATU, 50, P, 0, int(os.environ.get('CHN1_ITEM', '0'))), mon(XATU, 50, [2] * 4), mon(XATU, 50, [2] * 4)],
        [mon(CRADILY, 50, FOE, 0), mon(CRADILY, 50, [2] * 4), mon(CRADILY, 50, [2] * 4)], TURNS, SEED)
