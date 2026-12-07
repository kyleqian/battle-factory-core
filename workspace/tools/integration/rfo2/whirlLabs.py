#!/usr/bin/env python3
"""rfo2: Whirlwind (18) counterparts of the rfo1 Roar target labs: the player's Pidgey Whirlwinds a foe whose LEAD is SPECIES (bench = the cry1 lab's).
usage: whirlLabs.py SPECIES [MOVE=18]  -> tools/battle-lab/rfo2-ww-tgSPECIES-on.json (rfo1-tg<N>-on built the same way with MOVE 46 for a side-by-side)"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sp, move = int(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 18
lab = json.load(open(ROOT / "tools/battle-lab/cry1-roar-pidgey-player-on.json"))
parties = lab["overrides"]["parties"]
parties["player"][0]["moves"] = [move] * 4
parties["opponent"][0]["species"] = sp
name = f"rfo2-{'ww' if move == 18 else 'rr'}-tg{sp}-on"
json.dump(lab, open(ROOT / f"tools/battle-lab/{name}.json", "w"))
print(name)
