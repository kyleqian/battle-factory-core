#!/usr/bin/env python3
"""spw1: Superpower labs (copy of tools/integration/sdn2/makeLabs.py, prefix spw1) from pml1-sb-phit-on / pml1-sb-ohit-on with the Baltoy's Shadow Ball swapped for MOVE_ID and the Seismic Toss mon (Crobat) optionally swapped to TARGET_SPECIES (19 Rattata for a Ground move).
names sdn2-<tag>-<phit|ohit>-s<seed>-<on|off>. usage: makeLabs.py TAG MOVE_ID TARGET_SPECIES SEED [SEED ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
tag, move, target = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
SHADOW_BALL, CROBAT = 247, 169
for seed in (int(x) for x in sys.argv[4:]):
    for side, src in (("phit", "pml1-sb-phit-on"), ("ohit", "pml1-sb-ohit-on")):
        for scene in ("on",):
            lab = json.load(open(LAB / f"{src}.json"))
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = seed
            for party in lab["overrides"]["parties"].values():
                mon = party[0]
                if mon["moves"][0] == SHADOW_BALL:
                    mon["moves"] = [move] * 4
                elif mon["species"] == CROBAT:
                    mon["species"] = target
                else:
                    raise SystemExit(f"unexpected lead {mon['species']}")
            lab["trace"]["segments"][-1]["frames"] = 1400
            json.dump(lab, open(LAB / f"spw1-{tag}-{side}-s{seed}-{scene}.json", "w"))
        print(f"spw1-{tag}-{side}-s{seed}")
