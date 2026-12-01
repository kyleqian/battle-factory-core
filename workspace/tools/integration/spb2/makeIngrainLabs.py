#!/usr/bin/env python3
"""spb2 lead 6 (t2k20: Ingrain heal after a low-HP hit, SE 142 -4 on the corpus). Writes tools/battle-lab/spb2-ing-<case>-<scene>.json: a slow Lileep (345) uses Ingrain (275) while the faster foe Machamp (68)
hits it with the live-adapter move (so the Ingrain user is at low HP when BattleScript_IngrainTurnHeal runs). usage: makeIngrainLabs.py [case=foeMoveId ...] (default kc=2; cc=238 Cross Chop and bb=280 Brick Break have no live adapter in the ROM order and were dropped)"""
import json, sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
mon = lambda species, moves: {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": EV, "moves": moves * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}
for a in sys.argv[1:] or ["kc=2"]:
    case, mv = a.split("=")
    for scene in ("on", "off"):
        lab = dict(base)
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = 1
        lab["overrides"] = {"parties": {"player": [mon(345, [275])] * 3, "opponent": [mon(68, [int(mv)])] * 3}}
        lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]}
        name = f"spb2-ing-{case}-{scene}"
        (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
        print(name)
