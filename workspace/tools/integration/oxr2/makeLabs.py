#!/usr/bin/env python3
"""oxr2: write the Scene OFF / ON labs tools/battle-lab/oxr2-<case>-<side>-<scene>.json (a charging move's forced second turn after an end-of-turn weather hit):
  dig-sand: a level-50 Golem (slower than the other side's Chansey) uses Dig; the Chansey uses Sandstorm every turn: turn 1 sets the weather and hides the Golem, the Sandstorm hurts the Chansey at the turn end,
the forced Dig turn opens with the Chansey's "But it failed!" (weather already active), then the Dig hit.
  dig-sandslow: the same with a Slowpoke (slower than the Golem, so the Dig hit comes first).
  fly-sand / bounce-sand: the same with a Pidgeot's (Chansey is slower: its failed Sandstorm sits after the Pidgeot's hit) Fly (19) / Bounce (340) (move ids set directly).
`side` = the side of the Dig user. usage: makeLabs.py"""
import json
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": moves, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


CASES = {
    "dig-sand": (mon(76, [91] * 4), mon(113, [201] * 4)),
    "dig-sandslow": (mon(76, [91] * 4), mon(79, [201] * 4)),
    "fly-sand": (mon(18, [19] * 4), mon(113, [201] * 4)),
    "bounce-sand": (mon(18, [340] * 4), mon(113, [201] * 4)),
}
for case, (user, other) in CASES.items():
    for side in ("player", "opponent"):
        for scene in ("on", "off"):
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = 1
            u, o = [user] * 3, [other] * 3
            lab["overrides"] = {"parties": {"player": u if side == "player" else o, "opponent": o if side == "player" else u}}
            lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1800, "buttons": []}]}
            name = f"oxr2-{case}-{side}-{scene}"
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
