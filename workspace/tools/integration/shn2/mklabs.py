#!/usr/bin/env python3
"""shn2 labs: SHINY bench mons reached by a forced drag-in or a Baton Pass. python3 tools/integration/shn2/mklabs.py  (from workspace/).
rpl = the foe's Roar drags the player's bench mon in (cry1-roar-pidgey-opp); rfo = the player's Roar drags the foe's bench mon in (cry1-roar-pidgey-player);
bp = the player's Baton Pass (btp3-bp-pl-swd-s1) hands to a bench slot. Every bench mon of the dragged / passed side is the shiny / control mon (the target is random for Roar)."""
import json

SHINY_PID = 1641615500  # msp1's: GET_SHINY_VALUE(anchor TID 416049562, pid) < 8
SRC = {'rpl': 'cry1-roar-pidgey-opp-on', 'rfo': 'cry1-roar-pidgey-player-on', 'bp': 'btp3-bp-pl-swd-s1-on'}
SIDE = {'rpl': 'player', 'rfo': 'opponent', 'bp': 'player'}


def lab(kind, scene, shiny):
    d = json.load(open(f'tools/battle-lab/{SRC[kind]}.json'))
    d['profile'] = 'battle-scene-' + scene
    for mon in d['overrides']['parties'][SIDE[kind]][1:]:
        mon['nature'] = 0
        if shiny:
            mon['personality'] = SHINY_PID
            mon['shiny'] = True
    name = f'shn2-{kind}-{"shiny" if shiny else "ctl"}-{scene}'
    json.dump(d, open(f'tools/battle-lab/{name}.json', 'w'))
    print(name)


for kind in SRC:
    for scene in ('on', 'off'):
        lab(kind, scene, True)
        lab(kind, scene, False)
