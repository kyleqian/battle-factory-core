#!/usr/bin/env python3
"""sbr2: Speed Boost (BattleScript_SpeedBoostActivates) after the foe's last action of the turn, one lab per head. Run from workspace/ -> tools/battle-lab/sbr2-*.json.
Builds on tools/integration/sub3/genLabs.py helpers (player Ninjask Swords Dance x N, the slower foe Rattata uses one move every turn)."""
import json, importlib.util, os
spec = importlib.util.spec_from_file_location("sub2gen", os.path.join(os.path.dirname(__file__), "..", "sub2", "genLabs.py"))
src = open(spec.origin).read().split("for n, d in labs.items():")[0]
g = {}
exec(compile(src, spec.origin, "exec"), g)
mon, finish, fill, turns = g["mon"], g["finish"], g["fill"], g["turns"]
RATTATA, NINJASK = 19, 302
out = {}
def add(name, foe_move, nturns=2, moves=(14,), wait=1000, foe_species=RATTATA, scenes=("on", "off")):
    for scene in scenes:
        out[f"sbr2-{name}-{scene}"] = finish(scene, [mon(NINJASK, 50, list(moves))] + fill(NINJASK, 50, moves[0]),
            [mon(foe_species, 40, [foe_move])] + fill(foe_species, 40, foe_move), turns(nturns, wait))
HEADS = dict(
    absorb=71, giga=202, seed=73, lscreen=113, ingrain=275, protect=182, endure=203,
    spowder=79, stun=78, twave=86, toxic=92, wisp=261, dig=91, yawn=281, sing=47, leer=43, scratch=10,
)
for k, mv in HEADS.items():
    add(k, mv, nturns=2 if k != "dig" else 3, wait=1300)
if __name__ == "__main__":
    for n, d in out.items():
        json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
    print(" ".join(out))
