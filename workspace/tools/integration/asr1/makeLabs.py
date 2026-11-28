#!/usr/bin/env python3
"""asr1: write the foe-AI-switch-behind-Substitute labs (tools/battle-lab/asr1-*.json) from ais5-ai-only-{on,off}.json (same trace, parties replaced).
usage: python3 tools/integration/asr1/makeLabs.py   (run from workspace/)
Labs: asr1-sub-ai-switch-{on,off}: player Altaria Perish Song x4 vs foe Golem Substitute x4 + two Jolteon (the foe AI switches at perish count 1 behind its Substitute: T2V s3878 d3's shape);
      asr1-nosub-ai-switch-{on,off}: the same with the foe's four moves Double Team (no Substitute: the control, recall 2 rows after DoSwitchOut)."""
import json, copy, sys
MOVES = {"sub": 164, "nosub": 104}
def mon(species, moves, gender="male"):
    return {"species": species, "level": 50, "nature": 15, "ivs": {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")},
            "evs": {k: 0 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}, "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0,
            "abilitySlot": 0, "friendship": 70, "gender": gender, "shiny": False}
SEEDS = [int(a) for a in sys.argv[1:]] or [1]  # extra seeds write asr1-<tag>-ai-switch-s<N>-<scene>.json (seed 1 keeps the plain name)
for scene in ("on", "off"):
    base = json.load(open(f"tools/battle-lab/ais5-ai-only-{scene}.json"))
    for seed, (tag, mv) in ((sd, t) for sd in SEEDS for t in MOVES.items()):
        d = copy.deepcopy(base)
        d["seed"] = seed
        d["overrides"]["parties"]["player"][0] = mon(334, [195] * 4)
        d["overrides"]["parties"]["opponent"] = [mon(76, [mv] * 4), mon(135, [85] * 4), mon(135, [85] * 4)]
        json.dump(d, open(path := f"tools/battle-lab/asr1-{tag}-ai-switch{'' if seed == 1 else f'-s{seed}'}-{scene}.json", "w"))
        print("wrote", path)
