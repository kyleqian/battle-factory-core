#!/usr/bin/env python3
"""sac2: damage-free asleep heads. Snorlax (slower) Spores the faster female Jolteon on turn 1 and keeps using Spore; Jolteon uses a status move whose effect script enters
attackcanceler after a different number of instructions (u), so every later turn opens with "is fast asleep!" / the wake-up with no damage roll.
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/sac2-*.json)"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "sac1"))
from makeLabs import lab, mon, filler  # noqa: E402  (sac1's module writes its own labs when imported; same content)

MOVES = {"raindance": 240, "doubleteam": 104, "swordsdance": 14, "growl": 45, "agility": 97, "splash": 150, "harden": 106, "toxic": 92, "taunt": 269, "lightscreen": 113}
for name, move in MOVES.items():
    lab(f"sac2-asleep-{name}-on", [mon(143, [147] * 4)] + filler(), [mon(135, [move] * 4, gender="female")] + filler(), 6, 700)
