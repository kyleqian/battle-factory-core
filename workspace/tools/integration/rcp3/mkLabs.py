#!/usr/bin/env python3
"""rcp3 labs: the holder (foe, faster) acts first, then the player's weak contact hit lands LAST in the turn (its MoveEnd runs the silent contact-ability
check against a Poison-type attacker), then the end-turn Wrap-family tick: the SE-gated TURN_TRAP launch right after a silent ApplySecondaryEffect.
usage: mkLabs.py NAME SEED [PLAYER_LEVEL] [HIT_MOVE] [FOE_SPECIES] [FOE_MOVE] [WRAP_MOVE]   (writes tools/battle-lab/NAME-{on,off}.json; base cab1 / etp1-whirlpool)"""
import copy, json, sys
sys.path.insert(0, "tools/integration/cab1")
from mklabs import lab, ROOT

if __name__ == "__main__":
    name, seed = sys.argv[1], int(sys.argv[2])
    plevel = int(sys.argv[3]) if len(sys.argv) > 3 else 40
    hit = int(sys.argv[4]) if len(sys.argv) > 4 else 1
    foe = int(sys.argv[5]) if len(sys.argv) > 5 else 31
    foe_move = int(sys.argv[6]) if len(sys.argv) > 6 else 111
    wrap = int(sys.argv[7]) if len(sys.argv) > 7 else 250
    d = lab(110, foe, seed, foe_level=100, wrap=wrap, hit=hit, plevel=plevel, foe_move=foe_move)
    for scene in ("on", "off"):
        e = copy.deepcopy(d)
        e["profile"] = "battle-scene-" + scene
        json.dump(e, open(f"{ROOT}{name}-{scene}.json", "w"))
