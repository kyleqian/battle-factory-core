#!/usr/bin/env python3
"""btn2: clone the btp1 foe Baton Pass labs with the player's lead moving Body Slam (34) instead of Tackle (no live body adapter),
so the next action after the replacement's switch-in is a presented body.   usage: cloneLabs.py"""
import json
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
SRC = ["s10a-baton-opponent-jolteon-player-golbat", "s10a-baton-opponent-onix-player-golbat", "prep27-baton-opponent-ninjask-player-golem",
       "prep27-baton-opponent-ninjask-repl-golem", "prep27-baton-opponent-ninjask-repl-sableye", "prep27-baton-opponent-ninjask-repl-shuckle"]
for name in SRC:
    for scene in ("on", "off"):
        lab = json.load(open(LAB / f"{name}.json"))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"]["player"][0]["moves"] = [34, 34, 34, 34]
        out = f"btn2-slam-{name.replace('s10a-baton-opponent-', 's10a-').replace('prep27-baton-opponent-ninjask-', 'p27-')}-{scene}"
        json.dump(lab, open(LAB / f"{out}.json", "w"))
        print(out)
