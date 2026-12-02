#!/usr/bin/env python3
"""mix2 lead 8: Overheat / Superpower self-drop SE 245 with a long target bar (foe level), neutral and super-effective. Run from workspace/."""
import json

def variant(src, name, species=None, level=None):
    d = json.load(open(f"tools/battle-lab/{src}.json"))
    o = d["overrides"]["parties"]["opponent"][0]
    if species is not None:
        o["species"] = species
    if level is not None:
        o["level"] = level
    json.dump(d, open(f"tools/battle-lab/{name}.json", "w"))

variant("aud242e-overheat-player-on", "mix2-ovh-lv45-on", level=45)
variant("aud242e-overheat-player-on", "mix2-ovh-bulb35-on", species=1, level=35)
variant("aud242b-superpower-player-on", "mix2-spw-lv35-on", level=35)
