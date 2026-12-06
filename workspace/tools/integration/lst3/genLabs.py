#!/usr/bin/env python3
"""lst3: Leech Seed end-turn tick behind a weather tick (Rain / Sun continues or ends) and behind a Wish heal (wishrec: the seeded Snorlax casts Wish, then Double-Edge recoil against a Battle Armor Kabutops (no crit roll), then the heal and the tick). Run from workspace/ -> tools/battle-lab/lst3-*.json.
Same shape as lst2: the fast player seeds the foe on turn 1 (Growl after); the slower foe repeats one head move (Rain Dance / Sunny Day: weather turns 1..4 continue, turn 5 ends)."""
import json, importlib.util, os
spec = importlib.util.spec_from_file_location("lst2gen", os.path.join(os.path.dirname(__file__), "..", "lst2", "genLabs.py"))
src = open(spec.origin).read().split('if __name__ == "__main__":')[0]
g = {"__file__": spec.origin}
exec(compile(src, spec.origin, "exec"), g)
mon, finish, fill, SEED, GROWL, RATTATA = (g[k] for k in ("mon", "finish", "fill", "SEED", "GROWL", "RATTATA"))
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
NAV = {0: [], 1: ["RIGHT"], 2: ["LEFT", "DOWN"], 3: ["RIGHT"], 4: []}
def turns(n, wait):
    out = []
    for i in range(n):
        out += [seg(2, "A"), seg(18)]
        for b in NAV[i]: out += [seg(2, b), seg(10)]
        out += [seg(2, "A"), seg(wait)]
    return out
out = {}
def add(name, foe_move, nturns, wait=1500):
    for scene in ("on", "off"):
        out[f"lst3-{name}-{scene}"] = finish(scene, [mon(RATTATA, 50, [SEED, GROWL, GROWL, GROWL])] + fill(RATTATA, 50, GROWL),
            [mon(RATTATA, 40, [foe_move])] + fill(RATTATA, 40, foe_move), turns(nturns, wait))
def add_wish(name, wisher_move2, nturns=3, wait=1800):
    SNORLAX, KABUTOPS, WISH = 143, 141, 273
    for scene in ("on", "off"):
        out[f"lst3-{name}-{scene}"] = finish(scene, [mon(SNORLAX, 50, [WISH, wisher_move2, wisher_move2, wisher_move2])] + fill(SNORLAX, 50, GROWL),
            [mon(KABUTOPS, 60, [SEED], 0, 1)] + fill(KABUTOPS, 60, SEED, 0, 1), turns(nturns, wait))
add("rain5", 240, 5)
add("sun5", 241, 5)
add_wish("wishrec", 38)
if __name__ == "__main__":
    for n, d in out.items():
        json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
    print(" ".join(out))
