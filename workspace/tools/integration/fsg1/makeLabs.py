#!/usr/bin/env python3
"""fsg1: ROM labs for the Future Sight landing (BattleScript_MonTookFutureAttack -> FutureAttackAnimate -> DoFutureAttackHit) after another end-turn step (weather damage, Yawn's sleep, Wish's heal).
Rattata Lv50 vs Rattata Lv50 (252 Speed EVs on the fast side). Names fsg1-<shape>-s<seed>-{on,off}; the lab seed decides the ROM's Future Sight accuracy roll.
usage: makeLabs.py shape seed [seed ...]   (shape: sand sandi-fo sandi-pl yawn wish)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
FUTURE_SIGHT, HARDEN, SCRATCH, SANDSTORM, WISH, YAWN, HAIL = 248, 106, 10, 201, 273, 281, 258


def mon(species, level, moves, fast, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


RATTATA, GEODUDE, SNORLAX = 19, 74, 143
# shape: (player moves, foe moves, player fast, turns [slot per turn], player species, foe species)
S = {
    "sand": ([FUTURE_SIGHT, HARDEN], [SANDSTORM], True, [0, 1, 1, 1], RATTATA, RATTATA),
    "sandi-fo": ([FUTURE_SIGHT, HARDEN], [SANDSTORM], True, [0, 1, 1, 1], RATTATA, GEODUDE),
    "sandi-pl": ([FUTURE_SIGHT, HARDEN], [SANDSTORM], True, [0, 1, 1, 1], GEODUDE, RATTATA),
    "yawn": ([FUTURE_SIGHT, YAWN], [HARDEN], True, [0, 1, 1, 1], RATTATA, RATTATA),
    "wish": ([FUTURE_SIGHT, WISH], [SCRATCH], True, [0, 1, 1, 1], SNORLAX, RATTATA),
}
shape, seeds = sys.argv[1], [int(x) for x in sys.argv[2:]]
for seed in seeds:
    pm, fm, pfast, turns, plsp, fosp = S[shape]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": [mon(plsp, 50, pm, pfast)] * 3, "opponent": [mon(fosp, 50, fm, not pfast)] * 3}
        seg = []
        for slot in turns:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1450, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"fsg1-{shape}-s{seed}-{scene}.json", "w"))
    print(f"fsg1-{shape}-s{seed}")
