#!/usr/bin/env python3
"""etk1 labs (tools/battle-lab/etk1-*-{on,off}.json): the foe's Truant loaf head before the player's Earthquake (T2E s2466 d1/d3/d9/d11, T2J s9724 d9/d11).
Player Snorlax L50 Earthquake x4 (speed EV 252); foe Slaking L50 (Truant, speed EV 0, faster) Harden x4: turns 2 and 4 open with the foe's loaf message.
usage: mklabs.py [NAME ...] (all when none); NAME is KIND-SEED-SCENE, e.g. tru-1-on"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "hds1"))
import json, mklabs as h
EARTHQUAKE, SLAKING = 89, 366
SHADOW_BALL = 247
KINDS = {"tru": ([EARTHQUAKE] * 4, [0, 0, 0], (h.HARDEN,) * 4, SLAKING, None),
         "trs": ([EARTHQUAKE] * 4, [0, 0, 0], (SHADOW_BALL,) * 4, SLAKING, None)}
if __name__ == "__main__":
    for name in sys.argv[1:] or [f"tru-1-{sc}" for sc in ("on", "off")]:
        kind, seed, scene = name.split("-")
        moves, picks, foe_moves, foe_species, foe_level = KINDS[kind]
        out = h.BATTLE_LAB / f"etk1-{name}.json"
        out.write_text(json.dumps(h.make(moves, picks, scene, int(seed), foe_moves=foe_moves, foe_species=foe_species, foe_level=foe_level)))
        print(out)
