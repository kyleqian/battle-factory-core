#!/usr/bin/env python3
"""fps2 lab generator (psnko = poison-tick KO of the foe lead, tgtko = damage KO of the foe lead, pfaintK = player KANGASKHAN KO; e0/e1 = mash press-train parity, 17pN = period-17 train shifted N): python3 tools/integration/fps2/mklabs.py  (run from workspace/; writes tools/battle-lab/fps2-*.json)."""
import json

BASE = json.load(open('tools/battle-lab/fcr1-conf-foe-s1-on.json'))
STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")


def mon(sp, lv, moves):
    return {"species": sp, "level": lv, "nature": 0, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}


def lab(name, scene, player, opp, period, n, seed=1, tail=600, on=2, phase=0, pre=420):
    d = {k: v for k, v in BASE.items() if k not in ('overrides', 'trace')}
    d['profile'] = 'battle-scene-' + scene
    d['seed'] = seed
    d['overrides'] = {"parties": {"player": player, "opponent": opp}}
    segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": pre, "buttons": []}]
    if phase:
        segs.append({"frames": phase, "buttons": []})
    for _ in range(n):
        segs += [{"frames": on, "buttons": ["A"]}, {"frames": period - on, "buttons": []}]
    segs.append({"frames": tail, "buttons": []})
    d['trace'] = {"segments": segs}
    json.dump(d, open(f'tools/battle-lab/{name}-{scene}.json', 'w'))


HARDEN = [112] * 4
TOXIC = [92] * 4
RATTATA = 19
foe = [mon(RATTATA, 5, HARDEN), mon(RATTATA, 5, HARDEN), mon(RATTATA, 5, HARDEN)]
plr = [mon(RATTATA, 50, TOXIC), mon(RATTATA, 50, [2] * 4), mon(RATTATA, 50, [2] * 4)]
for sc in ('on', 'off'):
    lab('fps2-psnko-foe', sc, plr, foe, 40, 150)
    lab('fps2-psnko-foe17', sc, plr, foe, 17, 350)

WG = [55] * 4
plr2 = [mon(RATTATA, 50, WG), mon(RATTATA, 50, [2] * 4), mon(RATTATA, 50, [2] * 4)]
for sc in ('on', 'off'):
    lab('fps2-tgtko-17', sc, plr2, foe, 17, 120)

for ph in (4, 9, 13):
    for sc in ('on', 'off'):
        lab(f'fps2-tgtko-17p{ph}', sc, plr2, foe, 17, 120, phase=ph)

KANGA = 115
plr3 = [mon(KANGA, 5, HARDEN), mon(RATTATA, 50, [2] * 4), mon(RATTATA, 50, [2] * 4)]
foe3 = [mon(RATTATA, 50, WG), mon(RATTATA, 50, WG), mon(RATTATA, 50, WG)]
for ph in (0, 1):
    for sc in ('on', 'off'):
        lab(f'fps2-tgtko-e{ph}', sc, plr2, foe, 2, 800, on=1, phase=ph, pre=200)
        lab(f'fps2-pfaintK-e{ph}', sc, plr3, foe3, 2, 800, on=1, phase=ph, pre=200)
