#!/usr/bin/env python3
"""chn1 lead 4: ywn1-psn-pf with the Yawned foe hit by the player's Water Pulse in turn 2 (confusion chain -> Yawn sleep print -> the player's poison tick).
CHN1_FOE_WP=1: the foe (Water Pulse only) confuses the player; the player Yawns in turn 1 and Toxics in turn 2.
usage: CHN1_SEED=n [CHN1_MOVE=352] [CHN1_PLAYER=species CHN1_PLEVEL=n CHN1_TAG=x] mkwp.py   -> tools/battle-lab/chn1-wp<tag>-s<seed>-{on,off}.json"""
import json
import os
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
src = {s: json.load(open(LAB / f"ywn1-psn-pf-{s}.json")) for s in ("on", "off")}
seed = int(os.environ.get("CHN1_SEED", "1"))
move = int(os.environ.get("CHN1_MOVE", "352"))
tag = os.environ.get("CHN1_TAG", "")
for scene, base in src.items():
    lab = json.loads(json.dumps(base))
    lab["seed"] = seed
    lab["overrides"]["parties"]["player"] = [dict(m, moves=[281, move, 281, 281], **({"species": int(os.environ["CHN1_PLAYER"]), "level": int(os.environ["CHN1_PLEVEL"])} if "CHN1_PLAYER" in os.environ else {})) for m in lab["overrides"]["parties"]["player"]]
    if os.environ.get("CHN1_FOE_WP"):
        lab["overrides"]["parties"]["player"] = [dict(m, moves=[281, 92, 281, 281]) for m in lab["overrides"]["parties"]["player"]]
        lab["overrides"]["parties"]["opponent"] = [dict(m, moves=[move] * 4, **({"species": int(os.environ["CHN1_FOESP"])} if "CHN1_FOESP" in os.environ else {})) for m in lab["overrides"]["parties"]["opponent"]]
    seg = []
    for slot in (0, 1):
        if slot and seg:
            seg[-1]["frames"] += 300
        seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
        if slot:
            seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
        seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1500 if scene == "on" else 1200, "buttons": []}]
    lab["trace"]["segments"] = seg
    json.dump(lab, open(LAB / f"chn1-wp{tag}-s{seed}-{scene}.json", "w"))
print(f"chn1-wp{tag}-s{seed}")
