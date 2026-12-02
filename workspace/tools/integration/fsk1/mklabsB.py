#!/usr/bin/env python3
"""fsk1 lead B labs: tnt1-taunt-sand-foe's turn layout with the foe's action-transition print swapped (confused / paralyzed). python3 tools/integration/fsk1/mklabsB.py  (from workspace/)."""
import json, sys

BASE = json.load(open('tools/battle-lab/tnt1-taunt-sand-foe-on.json'))


def lab(name, scene, plr_moves, foe_moves, seed, plr_sp=None, foe_sp=None):
    d = json.loads(json.dumps(BASE))
    d['profile'] = 'battle-scene-' + scene
    d['seed'] = seed
    p = d['overrides']['parties']
    p['player'][0]['moves'] = plr_moves
    if plr_sp:
        p['player'][0]['species'] = plr_sp
    for m in p['opponent']:
        m['moves'] = foe_moves
        if foe_sp:
            m['species'] = foe_sp
    json.dump(d, open(f'tools/battle-lab/{name}-{scene}.json', 'w'))


seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1
for sc in ('on', 'off'):
    lab('fsk1-cnf-sand-foe', sc, [201, 109, 109, 109], [112] * 4, seed)
    lab('fsk1-par-sand-foe', sc, [201, 86, 86, 86], [112] * 4, seed)
