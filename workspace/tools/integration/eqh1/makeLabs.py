#!/usr/bin/env python3
"""eqh1: Earthquake hit-all loop labs (two post-hit prints; the faint cry after a super effective result). Writes tools/battle-lab/eqh1-<name>-{on,off}.json.
One A-A turn then idle (engine damage roll: ENGINE_RNG_SEED res-pl 6, res-foe 4, se-pl 1, ko-sef* 1). Slot 0 of each party is the active mon; Frustration (218) is the second action's move.
  res-pl : player Dugtrio L50 Earthquake (faster) -> foe Tangela L50 (not very effective: resultmessage + EMPTYSTRING3), then the foe's Frustration
  res-foe: foe Dugtrio Earthquake -> player Tangela (not very effective), then the player's Frustration (player picks Frustration in slot 0 of the menu)
  se-pl  : player Dugtrio Earthquake -> foe Rhydon L50 (super effective, survives), then the foe's Frustration
  neu-pl : player Dugtrio Earthquake -> foe Snorlax L50 (neutral: no result message), then the foe's Frustration
  ko-sef : foe Rattata L50 Earthquake KOs player Pikachu L12 (super effective), then idle
  ko-sef-pl: player Dugtrio Earthquake KOs foe Arcanine L5 (super effective), then idle
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

lab_dir = Path(__file__).resolve().parent.parent.parent / "battle-lab"
EQ, SECOND = 89, 218
A = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
# (species, level, move) per side; the slot-0 mon is the actor, slots 1-2 are filler
SPECS = {
    "res-pl": dict(player=(51, 50, EQ), foe=(114, 50, SECOND)),
    "res-foe": dict(player=(114, 50, SECOND), foe=(51, 50, EQ)),
    "se-pl": dict(player=(51, 50, EQ), foe=(112, 50, SECOND)),
    "neu-pl": dict(player=(51, 50, EQ), foe=(143, 50, SECOND)),
    "ko-sef": dict(player=(25, 12, SECOND), foe=(19, 50, EQ)),
    "ko-sef-pl": dict(player=(51, 50, EQ), foe=(59, 5, SECOND)),
}
for name in sys.argv[1:] or SPECS:
    s = SPECS[name]
    for scene in ("on", "off"):
        lab = json.load(open(lab_dir / "cbf1-eqko-on.json"))
        lab["profile"] = f"battle-scene-{scene}"
        for side in ("player", "opponent"):
            sp, lv, mv = s["player" if side == "player" else "foe"]
            party = lab["overrides"]["parties"][side]
            for i, m in enumerate(party):
                if i == 0:
                    m["species"], m["level"], m["moves"] = sp, lv, [mv] * 4
                else:
                    m["species"], m["level"], m["moves"] = 19, 50, [SECOND] * 4
        lab["trace"] = {"segments": [dict(x) for x in A]}
        json.dump(lab, open(lab_dir / f"eqh1-{name}-{scene}.json", "w"))
        print(f"eqh1-{name}-{scene}")
