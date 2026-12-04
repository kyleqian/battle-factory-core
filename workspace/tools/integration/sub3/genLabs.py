#!/usr/bin/env python3
"""sub3: Speed Boost / stat-change animations behind a Substitute, head variants. Run from workspace/ -> tools/battle-lab/sub3-*.json. Builds on tools/integration/sub2/genLabs.py (same helpers)."""
import json, importlib.util, sys, os
spec = importlib.util.spec_from_file_location("sub2gen", os.path.join(os.path.dirname(__file__), "..", "sub2", "genLabs.py"))
src = open(spec.origin).read().split("for n, d in labs.items():")[0]
g = {}
exec(compile(src, spec.origin, "exec"), g)
mon, finish, fill, turns, labs = g["mon"], g["finish"], g["fill"], g["turns"], g["labs"]
RATTATA, CHANSEY, NINJASK = 19, 113, 302
SUBSTITUTE, TACKLE, TELEPORT, GROWL, SPLASH = 164, 33, 100, 45, 150
out = {}
def add(name, moves, foe_move, foe_species=RATTATA, nturns=3, species=NINJASK, level=50, item=0, wait=900):
    for scene in ("on", "off"):
        out[f"sub3-{name}-{scene}"] = finish(scene, [mon(species, level, moves, item)] + fill(species, level, moves[0]),
            [mon(foe_species, 40, [foe_move])] + fill(foe_species, 40, foe_move), turns(nturns, wait))
add("spbn", [14], TELEPORT, nturns=2)          # no doll, failed head (foe Teleport), Speed Boost
add("spbt", [SUBSTITUTE, SUBSTITUTE], TELEPORT)    # doll, failed head (foe Teleport)
if __name__ == "__main__":
    for n, d in out.items():
        json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
    print(" ".join(out))
