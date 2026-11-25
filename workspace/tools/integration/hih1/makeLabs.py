#!/usr/bin/env python3
"""hih1: held-item heal after a status icon / an end-turn print (ISSUES #219). Writes tools/battle-lab/hih1-<name>-{on,off}.json from hic1-yawn-leftovers.
  chesto: foe Yawn x4 + Leftovers (Lv40), player Sonic Boom x4 + Chesto Berry: the Yawn sleep is cured at once (BerryCureSlpRet status icon), then the foe's Leftovers (ItemHealHP_End2)
  leech : foe Leech Seed x4 + Leftovers, player Sonic Boom x4: the tick's print (LeechSeedTurnPrintAndUpdateHp, end2), then the foe's Leftovers
  cheri : from hie1-cheri-{on,off}: foe (Lv50, faster) Thunder Wave x4, player (Lv40) Cheri Berry + Rain Dance x4: the berry cure (BerryCureChosenStatusRet status icon), then the player's Rain Dance used print (T2 ON s8612 d1)
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

lab_dir = Path(__file__).resolve().parent.parent.parent / "battle-lab"
SPECS = {"chesto": dict(player_item=134, foe=[281] * 4), "leech": dict(player_item=0, foe=[73] * 4)}
for name in sys.argv[1:] or SPECS:
    if name == "cheri":
        for scene in ("on", "off"):
            lab = json.load(open(lab_dir / f"hie1-cheri-{scene}.json"))
            for m in lab["overrides"]["parties"]["player"]:
                m["moves"] = [240] * 4
                m["level"] = 40
            for m in lab["overrides"]["parties"]["opponent"]:
                m["moves"] = [86] * 4
                m["level"] = 50
            json.dump(lab, open(lab_dir / f"hih1-cheri-{scene}.json", "w"))
            print(f"hih1-cheri-{scene}")
        continue
    s = SPECS[name]
    for scene in ("on", "off"):
        lab = json.load(open(lab_dir / f"hic1-yawn-leftovers-{scene}.json"))
        for m in lab["overrides"]["parties"]["player"]:
            m["item"] = s["player_item"]
        for m in lab["overrides"]["parties"]["opponent"]:
            m["moves"] = s["foe"]
        json.dump(lab, open(lab_dir / f"hih1-{name}-{scene}.json", "w"))
        print(f"hih1-{name}-{scene}")
