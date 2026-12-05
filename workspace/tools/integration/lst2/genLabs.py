#!/usr/bin/env python3
"""lst2: Leech Seed end-turn tick (BattleScript_LeechSeedTurnDrain) behind the foe's last action, one lab per predecessor. Run from workspace/ -> tools/battle-lab/lst2-*.json.
The fast player seeds the foe on turn 1 (Growl after); the slower foe repeats one head move; the tick follows it each turn."""
import json, importlib.util, os
spec = importlib.util.spec_from_file_location("sub2gen", os.path.join(os.path.dirname(__file__), "..", "sub2", "genLabs.py"))
src = open(spec.origin).read().split("for n, d in labs.items():")[0]
g = {}
exec(compile(src, spec.origin, "exec"), g)
mon, finish, fill, turns = g["mon"], g["finish"], g["fill"], g["turns"]
RATTATA, SNORLAX = 19, 143
SEED, GROWL = 73, 45
CHESTO = 134
out = {}
def add(name, foe_move, nturns=3, wait=1500, species=RATTATA, foe_item=0, foe_level=40):
    for scene in ("on", "off"):
        out[f"lst2-{name}-{scene}"] = finish(scene, [mon(species, 50, [SEED, GROWL, GROWL, GROWL])] + fill(species, 50, GROWL),
            [mon(species, foe_level, [foe_move], foe_item)] + fill(species, foe_level, foe_move), turns(nturns, wait))
HEADS = dict(spowder=79, ppowder=77, stun=78, twave=86, toxic=92, wisp=261, wish=273, growl=45, lscreen=113, reflect=115)
for k, mv in HEADS.items():
    add(k, mv)
add("rest", 156, nturns=3, foe_item=CHESTO)
add("restn", 156, nturns=3)
add("recoil", 38, species=SNORLAX, nturns=3, wait=1800)
add("hit", 33, nturns=3)
add("scratch", 10, nturns=3)
add("spore", 147, nturns=1)
add("recoil1", 38, species=SNORLAX, nturns=1, wait=1800)
add("hypno", 95, nturns=1)
add("lkiss", 142, nturns=1)
if __name__ == "__main__":
    for n, d in out.items():
        json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
    print(" ".join(out))
