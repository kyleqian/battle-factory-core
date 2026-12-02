#!/usr/bin/env python3
"""fsk1 labs: the T2X s7778 d4 foe bench (Nidorino lead, Sudowoodo + Drowzee bench) on a damage KO vs a Future Sight KO. python3 tools/integration/fsk1/mklabs.py  (run from workspace/; writes tools/battle-lab/fsk1-*.json).
Press train = the fps2 period-17 mash after the first turn's menu A / A."""
import json

BASE = json.load(open('tools/battle-lab/fcr1-conf-foe-s1-on.json'))
STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")


def mon(sp, lv, moves, nature=0):
    return {"species": sp, "level": lv, "nature": nature, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}


def lab(name, scene, player, opp, period=17, n=200, seed=1, tail=600, on=2, pre=420):
    d = {k: v for k, v in BASE.items() if k not in ('overrides', 'trace')}
    d['profile'] = 'battle-scene-' + scene
    d['seed'] = seed
    d['overrides'] = {"parties": {"player": player, "opponent": opp}}
    segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": pre, "buttons": []}]
    for _ in range(n):
        segs += [{"frames": on, "buttons": ["A"]}, {"frames": period - on, "buttons": []}]
    segs.append({"frames": tail, "buttons": []})
    d['trace'] = {"segments": segs}
    json.dump(d, open(f'tools/battle-lab/{name}-{scene}.json', 'w'))


KADABRA, NIDORINO, SUDOWOODO, DROWZEE = 64, 33, 185, 96
HARDEN = [112] * 4
foe = lambda lead_lv: [mon(NIDORINO, lead_lv, HARDEN), mon(SUDOWOODO, 50, [157, 185, 201, 335]), mon(DROWZEE, 50, [93, 29, 50, 112])]
bench_plr = [mon(19, 50, [2] * 4), mon(19, 50, [2] * 4)]
for sc in ('on', 'off'):
    lab('fsk1-tgt', sc, [mon(KADABRA, 50, [93] * 4)] + bench_plr, foe(5), n=120)
    lab('fsk1-fs', sc, [mon(KADABRA, 50, [248, 112, 112, 112])] + bench_plr, foe(5), n=200)

# end-turn tick KOs of a Rattata lead (Nidorino is Poison: immune to Toxic) with the same bench: Toxic, Will-O-Wisp, Leech Seed
RATTATA = 19
foe_r = [mon(RATTATA, 5, HARDEN), mon(SUDOWOODO, 50, [157, 185, 201, 335]), mon(DROWZEE, 50, [93, 29, 50, 112])]
for sc in ('on', 'off'):
    for name, mv in (('psn', 92), ('brn', 261), ('leech', 73)):
        lab(f'fsk1-{name}', sc, [mon(KADABRA, 50, [mv] * 4)] + bench_plr, foe_r, n=420)
