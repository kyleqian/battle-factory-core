#!/usr/bin/env python3
"""mix1 (c): Sing (47) twins of the hyp1 Sleep Powder (79) Chesto / Lum labs, Scene OFF (profile battle-scene-off)."""
import json
from pathlib import Path
LAB = Path(__file__).resolve().parents[2] / "battle-lab"
for berry in ("chesto", "lum"):
    for f in ("", "-f"):
        d = json.load(open(LAB / f"hyp1-spw-{berry}{f}-off.json"))
        for side in d["overrides"]["parties"].values():
            for mon in side:
                mon["moves"] = [47 if m == 79 else m for m in mon["moves"]]
        json.dump(d, open(LAB / f"mix1-sing-{berry}{f}-off.json", "w"))
        print(f"mix1-sing-{berry}{f}-off")
