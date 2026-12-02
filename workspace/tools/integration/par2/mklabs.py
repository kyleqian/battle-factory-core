#!/usr/bin/env python3
"""par2 labs: a SHINY player-side send-in (msp1's SE_SHINY / star hold, player half). python3 tools/integration/par2/mklabs.py  (from workspace/).
pf = forced replacement (foe Seismic Toss KOs the L12 lead, bench slot 1 is the shiny / control mon); pv = voluntary switch (lead L50 -> bench slot 1)."""
import json, sys

SHINY_PID = 1641615500  # msp1's: GET_SHINY_VALUE(anchor TID 416049562, pid) < 8
BASE = json.load(open('tools/battle-lab/pic7-player-faint-send-in-on.json'))


def press(btn, n=2):
    return [{"frames": n, "buttons": [btn]}]


def wait(n):
    return [{"frames": n, "buttons": []}]


def lab(name, scene, shiny, kind, species=19):
    d = json.loads(json.dumps(BASE))
    d['profile'] = 'battle-scene-' + scene
    p = d['overrides']['parties']['player']
    p[1]['species'] = species
    if shiny:
        p[1]['personality'] = SHINY_PID
        p[1]['shiny'] = True
    if kind == 'pf':
        d['trace']['segments'] = d['trace']['segments'][:-1] + wait(500) + press('A') + wait(18) + press('A') + wait(500)  # pic7's trace + one more turn on the replacement
    else:
        p[0]['level'] = 50
        d['trace']['segments'] = press('A') + wait(18) + press('DOWN') + wait(10) + press('RIGHT') + wait(10) + press('A') + wait(150) + press('DOWN') + wait(38) + press('A') + wait(38) + press('A') + wait(1500)
    json.dump(d, open(f'tools/battle-lab/{name}-{scene}.json', 'w'))


for sc in ('on', 'off'):
    for kind in ('pf',):
        lab(f'par2-{kind}-shiny', sc, True, kind)
        lab(f'par2-{kind}-ctl', sc, False, kind)
