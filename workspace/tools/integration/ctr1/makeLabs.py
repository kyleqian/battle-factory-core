#!/usr/bin/env python3
"""ctr1: Counter labs whose countered move HAS a live body adapter (the mass 71 / 94 labs counter Pound / Tackle, whose ROM body SE the engine never plays).
Writes tools/battle-lab/ctr1-counter-{qa,gol-qa}-on.json: the two labs with the opponent's four moves replaced by Quick Attack (98)."""
import json, os
LAB = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
for src, dst, scene in (("mechanic-fixed-damage-counter-hit", "ctr1-counter-qa-on", "battle-scene-on"), ("prep11-audit-golem-physical2c-counter-player", "ctr1-counter-gol-qa-on", "battle-scene-on")):
    d = json.load(open(f"{LAB}/{src}.json"))
    d["profile"] = scene
    d["overrides"]["parties"]["opponent"][0]["moves"] = [98, 98, 98, 98]
    json.dump(d, open(f"{LAB}/{dst}.json", "w"), indent=2)
    open(f"{LAB}/{dst}.json", "a").write("\n")
