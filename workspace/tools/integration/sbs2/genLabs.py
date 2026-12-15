#!/usr/bin/env python3
"""sbs2: the turn shape of score9 T2J ON seeds 4456 res19 / 3431 res1: the faster Speed Boost foe (Ninjask) acts first, then the player's Dig charge turn
("dug a hole"), then the foe's end-of-turn Speed Boost (BattleScript_SpeedBoostActivates). Run from workspace/ -> tools/battle-lab/sbs2-*.json.
Helpers from tools/integration/sub2/genLabs.py (as sbr2): the Dig user is the player's slower Rattata, the foe Ninjask uses Slash every turn."""
import importlib.util, json, os
spec = importlib.util.spec_from_file_location("sub2gen", os.path.join(os.path.dirname(__file__), "..", "sub2", "genLabs.py"))
g = {}
exec(compile(open(spec.origin).read().split("for n, d in labs.items():")[0], spec.origin, "exec"), g)
mon, finish, fill, turns = g["mon"], g["finish"], g["fill"], g["turns"]
RATTATA, NINJASK, DIG, SLASH = 19, 302, 91, 163
out = {}
for scene in ("on", "off"):
    out[f"sbs2-digfoefirst-speedboost-{scene}"] = finish(scene, [mon(RATTATA, 40, [DIG])] + fill(RATTATA, 40, DIG),
        [mon(NINJASK, 50, [SLASH])] + fill(NINJASK, 50, SLASH), turns(2, 1300))
if __name__ == "__main__":
    for n, d in out.items():
        json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
    print(" ".join(out))
