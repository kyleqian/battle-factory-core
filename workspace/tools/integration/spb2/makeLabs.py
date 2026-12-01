#!/usr/bin/env python3
"""spb2: Speed Boost end-of-turn chain after a head with no hit animation (the foe's missed move). Writes tools/battle-lab/spb2-<case>-<side>-<scene>.json.
`side` = the Ninjask's side. Turn 1: the faster Speed Boost Ninjask (302) digs (charge turn), the foe's move MISSES the digger (print chain, no hit animation), then Speed Boost; turn 2 the Dig strike.
The foe's move is a live-adapter move (T2X s4037 d20: Primeape's Karate Chop 2). usage: makeLabs.py [case=foeMoveId ...] (default kc=2)"""
import json, sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": moves * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


for a in sys.argv[1:] or ["kc=2"]:
    case, mv = a.split("=")
    for side in ("player", "opponent"):
        for scene in ("on", "off"):
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = 1
            n, c = [mon(302, [91])] * 3, [mon(57, [int(mv)])] * 3
            lab["overrides"] = {"parties": {"player": n if side == "player" else c, "opponent": c if side == "player" else n}}
            seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
            if side == "opponent":  # the player is the non-locked Primeape: it picks its move again on turn 2
                seg += [{"frames": 900, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
            lab["trace"] = {"segments": seg + [{"frames": 1800, "buttons": []}]}
            name = f"spb2-{case}-{side}-{scene}"
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
