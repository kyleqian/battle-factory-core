#!/usr/bin/env python3
"""dit1 / cnp1 labs: a Disabled-blocked move (BattleScript_MoveUsedIsDisabled). python3 tools/integration/dit1/mklabs.py  (run from workspace/; writes tools/battle-lab/dit1-*.json).
dis-plr: the faster foe uses Disable x4 (turn 1 fails: the player has no last move; turn 2 Disables the player's Tackle after it was selected, so the player's Tackle is blocked)."""
import json
import os

BASE = json.load(open('tools/battle-lab/etp1-taunt-on.json'))
STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")


def mon(sp, lv, moves, nature=0):
    return {"species": sp, "level": lv, "nature": nature, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}


def lab(name, scene, player, opp, turns):
    d = {k: v for k, v in BASE.items() if k not in ('overrides', 'trace')}
    d['seed'] = SEED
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


SEED = int(os.environ.get('DIT1_SEED', '3'))
R = 19
JOLLY = 13
TACKLE = 33
DISABLE = 50
for sc in ('on', 'off'):
    lab('dit1-dis-plr', sc, [mon(R, 50, [TACKLE] * 4), mon(R, 50, [2] * 4), mon(R, 50, [2] * 4)],
        [mon(R, 50, [DISABLE] * 4, JOLLY), mon(R, 50, [DISABLE] * 4, JOLLY), mon(R, 50, [DISABLE] * 4, JOLLY)], [0, 0])
# cnp1: the player's Sandstorm is the move that gets Disabled (turn 2) and a third turn (slot 1: Sandstorm is disabled) presses the \p box away, so the weather tick after the press is measurable
SAND = 201
for sc in ('on', 'off'):
    lab('dit1-dis-sand-plr', sc, [mon(R, 50, [SAND, TACKLE, TACKLE, TACKLE]), mon(R, 50, [2] * 4), mon(R, 50, [2] * 4)],
        [mon(R, 50, [DISABLE] * 4, JOLLY), mon(R, 50, [DISABLE] * 4, JOLLY), mon(R, 50, [DISABLE] * 4, JOLLY)], [0, 0, 1])
# cnp1: Imprison (STRINGID_PKMNCANTUSEMOVESEALED), ROM-only (the engine cannot stage it): the faster player Sandstorms (turn 1), Imprisons (turn 2, slot 1) so the foe's sealed Tackle is blocked with the weather ticking; turn 3 presses the \p box away
IMPRISON = 286
if os.environ.get('CNP1_IMPRISON'):
    for sc in ('on', 'off'):
        lab('cnp1-imprison-sand-foe', sc, [mon(R, 50, [SAND, IMPRISON, TACKLE, TACKLE], JOLLY), mon(R, 50, [2] * 4), mon(R, 50, [2] * 4)],
            [mon(R, 50, [TACKLE] * 4), mon(R, 50, [TACKLE] * 4), mon(R, 50, [TACKLE] * 4)], [0, 1, 0])
