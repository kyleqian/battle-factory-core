#!/usr/bin/env python3
"""sse1 item (b): Scene OFF / ON labs where the faster mon's Thunder Wave (86) paralyses the slower one, which then (25% roll) "can't move" in the same turn:
the full-paralysis head after another action (prz2's OFF note). Seeds are scanned on the ROM; usage: makePrzLabs.py SIDE SCENE SEED...   (SIDE = side of the fast Thunder Wave user)"""
import json, sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": EV, "moves": [moves] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


side, scene, seeds = sys.argv[1], sys.argv[2], sys.argv[3:]
fast, slow = [mon(302, 86)] * 3, [mon(113, 33)] * 3
for seed in seeds:
    lab = dict(base)
    lab["profile"] = f"battle-scene-{scene}"
    lab["seed"] = int(seed)
    lab["overrides"] = {"parties": {"player": fast if side == "player" else slow, "opponent": slow if side == "player" else fast}}
    lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1000, "buttons": []}]}
    name = f"sse1-prz-{side}-s{seed}-{scene}"
    (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
    print(name)
