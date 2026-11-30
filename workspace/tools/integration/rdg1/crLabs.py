#!/usr/bin/env python3
"""rar1 (S11, ISSUES #219): Roar cry-wait labs. The Roar user X (all four moves Roar) is the player's or the opponent's first mon; the other side leads a Rattata with
Seismic Toss; both benches are Rattata (Scratch-free: Roar only). usage: crLabs.py  -> tools/battle-lab/rar1w-roar-<species>-<side>-<scene>.json"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
BASE = {"player": "cry1-roar-pidgey-player-on", "opp": "cry1-roar-pidgey-opp-on"}
SPECIES = {"pidgey": 16, "aron": 382, "growlithe": 58, "charizard": 6, "vaporeon": 134, "ninetales": 38, "wailmer": 313, "steelix": 208, "wailord": 314, "jynx": 124, "houndour": 228, "zangoose": 380}
for side, base_name in BASE.items():
    base = json.load(open(ROOT / f"tools/battle-lab/{base_name}.json"))
    for sp, sid in SPECIES.items():
        for scene in ("on", "off"):
            lab = json.loads(json.dumps(base))
            lab["profile"] = f"battle-scene-{scene}"
            lab["overrides"]["parties"]["player" if side == "player" else "opponent"][0]["species"] = sid
            json.dump(lab, open(ROOT / f"tools/battle-lab/rar1w-roar-{sp}-{side}-{scene}.json", "w"))
            print(f"rar1w-roar-{sp}-{side}-{scene}")
