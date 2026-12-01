#!/usr/bin/env python3
"""rdf1 (S11, ISSUES #219): extra player-side Roar labs for the Scene OFF "dragged out" print floor. Same fixture as rdg1/crLabs.py (rar1w-roar-*), more user-name lengths
(3..5 chars: Mew / Muk, Ekans / Zubat / Eevee, Abra). usage: labs.py -> tools/battle-lab/rdf1-roar-<species>-player-<scene>.json"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SPECIES = {"mew": 151, "muk": 89, "abra": 63, "ekans": 23, "zubat": 41, "eevee": 133}
base = json.load(open(ROOT / "tools/battle-lab/cry1-roar-pidgey-player-on.json"))
for sp, sid in SPECIES.items():
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"]["player"][0]["species"] = sid
        json.dump(lab, open(ROOT / f"tools/battle-lab/rdf1-roar-{sp}-player-{scene}.json", "w"))
        print(f"rdf1-roar-{sp}-player-{scene}")

# phase-shift labs: the foe's Seismic Toss damage (= its level) changes the hp bar drain, so everything after it (the Roar print, the drag, the cry) moves in absolute lab frames
for sp, sid in (("pidgey", 16), ("aron", 382)):
    for level in (4, 8, 16, 20, 24, 28, 32, 40):
        lab = json.loads(json.dumps(base))
        lab["profile"] = "battle-scene-off"
        lab["overrides"]["parties"]["player"][0]["species"] = sid
        lab["overrides"]["parties"]["opponent"][0]["level"] = level
        json.dump(lab, open(ROOT / f"tools/battle-lab/rdf1-roar-{sp}-l{level}-player-off.json", "w"))
        print(f"rdf1-roar-{sp}-l{level}-player-off")
