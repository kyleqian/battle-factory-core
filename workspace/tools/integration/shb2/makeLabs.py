#!/usr/bin/env python3
"""shb2: ROM labs for the Shell Bell chain after a paralysis secondary (T2V s2746 d5 / s5090 d7, T2Y s4287 d15, T2 s1914 d4: engine +3 late) (tools/battle-lab/shb2-*.json).
usage (from workspace/): makeLabs.py NAME SEED [SEED...]   -> tools/battle-lab/shb2-NAME-sSEED-{on,off}.json
Names: bslp / dbrp (the Shell Bell holder is the player: Dragonite Body Slam / Dragon Breath), bslf / dbrf (the holder is the foe). The other side is a faster Zapdos (no Intimidate: the engine lab stage does not run it) with Dragon Rage (fixed 40), which hurts the holder first so the Shell Bell has hp to heal."""
import json, sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, fast=False):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


SHELL_BELL, DRAGON_RAGE, BODY_SLAM, DRAGON_BREATH, THUNDERBOLT = 219, 82, 34, 225, 85
TAUROS, SNORLAX, DRAGONITE, ZAPDOS = 128, 143, 149, 145
S = {
    "bslp": (DRAGONITE, BODY_SLAM, True),
    "bslf": (DRAGONITE, BODY_SLAM, False),
    "dbrp": (DRAGONITE, DRAGON_BREATH, True),
    "dbrf": (DRAGONITE, DRAGON_BREATH, False),
}
name, *seeds = sys.argv[1:]
hs, mv, hp_ = S[name]
for seed in seeds:
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = int(seed)
        holder = mon(hs, 50, [mv], SHELL_BELL)
        other = mon(ZAPDOS, 50, [DRAGON_RAGE])
        lab["overrides"]["parties"] = {"player": [holder if hp_ else other] * 3, "opponent": [other if hp_ else holder] * 3}
        lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        json.dump(lab, open(LAB / f"shb2-{name}-s{seed}-{scene}.json", "w"))
    print(f"shb2-{name}-s{seed}")
